// src/services/knowledge/m2KnowledgeIndexService.ts
/**
 * M2 KNOWLEDGE INDEX & HYBRID SEARCH SERVICE
 * Module ID: MOD-M2-KNOWLEDGE
 * 
 * Provides:
 * 1. Inverted Keyword Index (BM25/TF-IDF weighted token lookup)
 * 2. Dense Semantic Vector Index (M2 Neural Intelligence Embedding & Cosine Similarity)
 * 3. Near-Duplicate & Exact Duplicate Detection
 * 4. Relationship Graph (Notes, Documents, Projects, Modules, Topics)
 * 5. Permission & Access-Level Gated Search Filtering
 */

import {
  KnowledgeIndexEntry,
  KnowledgeSearchFilter,
  KnowledgeSearchResult,
  KnowledgeRelationship,
  KnowledgeCallerContext,
  KnowledgeFreshnessReport,
  KnowledgeContradictionFinding,
  KnowledgeGraphQueryResult,
  normalizeTrustStatus,
} from '../../types/m2KnowledgeEngineTypes';
import { m2EmbeddingEngine } from '../neural/m2EmbeddingEngine';
import { m2TokenizationEngine } from '../neural/m2TokenizationEngine';
import { m2KnowledgeProvenanceAndAuditVault } from './m2KnowledgeProvenanceAndAuditVault';

export class M2KnowledgeIndexService {
  // Inverted index: term -> Map<itemId, termFrequency>
  private invertedIndex: Map<string, Map<string, number>> = new Map();
  // Vector index: itemId -> number[] (32-dim dense embedding)
  private vectorIndex: Map<string, number[]> = new Map();
  // Document frequency: term -> number of items containing term
  private documentFrequency: Map<string, number> = new Map();
  // Relationship graph: itemId -> KnowledgeRelationship[]
  private relationshipGraph: Map<string, KnowledgeRelationship[]> = new Map();

  constructor() {
    this.rebuildIndices();
  }

  /**
   * Rebuild inverted and vector indices from all items in vault
   */
  public rebuildIndices() {
    this.invertedIndex.clear();
    this.vectorIndex.clear();
    this.documentFrequency.clear();
    this.relationshipGraph.clear();

    const items = m2KnowledgeProvenanceAndAuditVault.getAllItems(false);
    items.forEach((item) => {
      this.indexItem(item);
    });
  }

  /**
   * Add or update an item in both inverted and vector indices
   */
  public indexItem(item: KnowledgeIndexEntry) {
    if (item.isTombstoned) {
      this.unindexItem(item.id);
      return;
    }

    // 1. Inverted keyword indexing
    const terms = this.extractSearchTerms(item);
    const termCounts = new Map<string, number>();

    terms.forEach((t) => {
      termCounts.set(t, (termCounts.get(t) || 0) + 1);
    });

    termCounts.forEach((count, term) => {
      if (!this.invertedIndex.has(term)) {
        this.invertedIndex.set(term, new Map());
      }
      this.invertedIndex.get(term)!.set(item.id, count);
      this.documentFrequency.set(term, (this.documentFrequency.get(term) || 0) + 1);
    });

    // 2. Dense Semantic Vector Indexing
    const vector = this.generateEmbedding(item);
    item.embeddingVector = vector;
    this.vectorIndex.set(item.id, vector);

    // 3. Relationship Graph Indexing
    if (item.relationships && item.relationships.length > 0) {
      this.relationshipGraph.set(item.id, [...item.relationships]);
    }
  }

  /**
   * Remove an item from the search indices
   */
  public unindexItem(itemId: string) {
    this.vectorIndex.delete(itemId);
    this.relationshipGraph.delete(itemId);

    this.invertedIndex.forEach((postings, term) => {
      if (postings.has(itemId)) {
        postings.delete(itemId);
        const currentDf = this.documentFrequency.get(term) || 1;
        if (currentDf <= 1) {
          this.documentFrequency.delete(term);
        } else {
          this.documentFrequency.set(term, currentDf - 1);
        }
      }
    });
  }

  /**
   * Extract unified searchable tokens from title, abstract, keywords, and topics
   */
  private extractSearchTerms(item: KnowledgeIndexEntry): string[] {
    const text = `${item.title} ${item.abstract} ${item.keywords.join(' ')} ${item.topics.join(' ')} ${item.entities.map((e) => e.name).join(' ')}`;
    return text
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2);
  }

  /**
   * Generate high-quality 32-dim semantic vector for the entry
   */
  public generateEmbedding(item: KnowledgeIndexEntry): number[] {
    const sampleText = `${item.title} ${item.abstract} ${item.topics.join(' ')} ${item.keywords.slice(0, 5).join(' ')}`;
    const tokenResult = m2TokenizationEngine.tokenize(sampleText);
    const tokenIds = tokenResult.tokenIds.slice(0, 32);

    if (tokenIds.length === 0) {
      return new Array(32).fill(0);
    }

    const { tokenVectors } = m2EmbeddingEngine.embedTokenSequence(tokenIds);

    // Mean-pooling across token vectors
    const dim = 32;
    const pooled = new Array(dim).fill(0);

    tokenVectors.forEach((vec) => {
      for (let i = 0; i < dim; i++) {
        pooled[i] += (vec[i] || 0) / tokenVectors.length;
      }
    });

    // Unit normalize
    let sumSq = 0;
    for (let i = 0; i < dim; i++) {
      sumSq += pooled[i] * pooled[i];
    }
    const norm = Math.sqrt(sumSq) || 1;
    return pooled.map((v) => parseFloat((v / norm).toFixed(4)));
  }

  /**
   * Check for exact or near-duplicate documents
   */
  public detectDuplicates(
    candidate: KnowledgeIndexEntry,
    candidateVector?: number[]
  ): {
    isExactDuplicate: boolean;
    isNearDuplicate: boolean;
    matchedEntryId?: string;
    similarityScore: number;
  } {
    // 1. Exact duplicate check by content checksum
    const exact = m2KnowledgeProvenanceAndAuditVault.findItemByChecksum(candidate.provenance.contentChecksum);
    if (exact && exact.id !== candidate.id) {
      return {
        isExactDuplicate: true,
        isNearDuplicate: true,
        matchedEntryId: exact.id,
        similarityScore: 1.0,
      };
    }

    // 2. Near duplicate check by semantic vector cosine similarity
    const vec = candidateVector || this.generateEmbedding(candidate);
    let maxSimilarity = 0;
    let mostSimilarId: string | undefined;

    this.vectorIndex.forEach((existingVec, itemId) => {
      if (itemId !== candidate.id) {
        const sim = m2EmbeddingEngine.cosineSimilarity(vec, existingVec);
        if (sim > maxSimilarity) {
          maxSimilarity = sim;
          mostSimilarId = itemId;
        }
      }
    });

    // Semantic threshold for near-duplicate: cosine similarity >= 0.96
    const isNearDuplicate = maxSimilarity >= 0.96;

    return {
      isExactDuplicate: false,
      isNearDuplicate,
      matchedEntryId: mostSimilarId,
      similarityScore: maxSimilarity,
    };
  }

  /**
   * Execute hybrid search combining keyword TF-IDF and dense vector cosine similarity
   */
  public search(
    filter: KnowledgeSearchFilter,
    caller?: KnowledgeCallerContext
  ): KnowledgeSearchResult[] {
    const rawQuery = (filter.query || '').trim();
    if (!rawQuery) return [];

    const queryTerms = rawQuery
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2);

    // Compute query semantic vector
    const queryTokens = m2TokenizationEngine.tokenize(rawQuery).tokenIds.slice(0, 32);
    const { tokenVectors } = m2EmbeddingEngine.embedTokenSequence(queryTokens);
    const dim = 32;
    const queryVector = new Array(dim).fill(0);
    if (tokenVectors.length > 0) {
      tokenVectors.forEach((v) => {
        for (let i = 0; i < dim; i++) {
          queryVector[i] += (v[i] || 0) / tokenVectors.length;
        }
      });
      const norm = Math.sqrt(queryVector.reduce((a, b) => a + b * b, 0)) || 1;
      for (let i = 0; i < dim; i++) queryVector[i] /= norm;
    }

    const allItems = m2KnowledgeProvenanceAndAuditVault.getAllItems(filter.includeTombstoned || false);
    const semanticWeight = filter.semanticWeight !== undefined ? filter.semanticWeight : 0.5;
    const keywordWeight = 1.0 - semanticWeight;

    const results: KnowledgeSearchResult[] = [];

    for (const item of allItems) {
      // 1. Access Level & Permission Filtering (Strict Security Check)
      if (!this.canCallerAccess(item, caller)) {
        continue;
      }

      // 2. Metadata filtering
      if (filter.verificationStatuses && !filter.verificationStatuses.includes(item.verificationStatus)) {
        continue;
      }
      if (filter.sourceTypes && !filter.sourceTypes.includes(item.sourceType)) {
        continue;
      }
      if (filter.topics && filter.topics.length > 0) {
        const hasTopic = filter.topics.some((t) => item.topics.includes(t));
        if (!hasTopic) continue;
      }
      if (filter.memoryPartitions && filter.memoryPartitions.length > 0) {
        const p = m2KnowledgeProvenanceAndAuditVault.resolvePartitionForEntry(item);
        if (!filter.memoryPartitions.includes(p)) continue;
      }
      if (filter.domainIds && filter.domainIds.length > 0) {
        if (!item.domainId || !filter.domainIds.includes(item.domainId)) continue;
      }
      if (filter.minConfidence && item.provenance.confidenceScore < filter.minConfidence) {
        continue;
      }

      // 3. Keyword Scoring
      let keywordScore = 0;
      const matchedExcerpts: string[] = [];

      queryTerms.forEach((qt) => {
        const postings = this.invertedIndex.get(qt);
        if (postings && postings.has(item.id)) {
          const tf = postings.get(item.id)!;
          const df = this.documentFrequency.get(qt) || 1;
          const idf = Math.log(1 + allItems.length / df);
          keywordScore += (tf * idf);

          // Find excerpt
          if (item.abstract.toLowerCase().includes(qt)) {
            matchedExcerpts.push(`Abstract matches '${qt}'`);
          } else if (item.title.toLowerCase().includes(qt)) {
            matchedExcerpts.push(`Title matches '${qt}'`);
          }
        }
      });

      // Normalize keyword score (sigmoid approximation)
      const normKeywordScore = keywordScore > 0 ? keywordScore / (keywordScore + 3) : 0;

      // 4. Semantic Scoring
      const itemVec = this.vectorIndex.get(item.id) || this.generateEmbedding(item);
      const semanticScore = Math.max(0, m2EmbeddingEngine.cosineSimilarity(queryVector, itemVec));

      // 5. Hybrid Combined Score
      const totalScore = parseFloat(
        (normKeywordScore * keywordWeight + semanticScore * semanticWeight).toFixed(4)
      );

      // Only include if there is some relevance
      if (totalScore > 0.08 || normKeywordScore > 0.1 || semanticScore > 0.35) {
        let matchType: KnowledgeSearchResult['matchType'] = 'HYBRID';
        if (normKeywordScore > 0 && semanticScore < 0.2) matchType = 'KEYWORD';
        else if (semanticScore >= 0.5 && normKeywordScore === 0) matchType = 'SEMANTIC';

        results.push({
          item,
          score: totalScore,
          matchType,
          matchedExcerpts: matchedExcerpts.slice(0, 3),
          citation: `[${item.title}] (${item.provenance.sourceUri})`,
        });
      }
    }

    // Sort descending by score
    results.sort((a, b) => b.score - a.score);

    const limit = filter.limit || 20;
    return results.slice(0, limit);
  }

  /**
   * Verify caller permission against item access level
   */
  private canCallerAccess(item: KnowledgeIndexEntry, caller?: KnowledgeCallerContext): boolean {
    if (item.accessLevel === 'PUBLIC') return true;
    if (!caller) return false;

    // Super admins and architects can access all
    if (caller.role === 'SUPER_ADMIN' || caller.role === 'ARCHITECT') return true;

    switch (item.accessLevel) {
      case 'INTERNAL':
        return caller.tier >= 1;
      case 'RESTRICTED':
        return caller.tier >= 2 && caller.grantedPermissions.includes('PERM_KNOWLEDGE_RESTRICTED');
      case 'CONFIDENTIAL_VAULT':
        return caller.tier >= 3 && caller.grantedPermissions.includes('PERM_KNOWLEDGE_CONFIDENTIAL');
      default:
        return false;
    }
  }

  /**
   * Retrieve direct and indirect relationships for an item
   */
  public getItemRelationships(itemId: string): KnowledgeRelationship[] {
    return this.relationshipGraph.get(itemId) || [];
  }

  /**
   * Link two items together in the relationship graph
   */
  public linkItems(
    sourceId: string,
    targetId: string,
    relationType: KnowledgeRelationship['relationType'],
    confidence = 0.9,
    justification = ''
  ): boolean {
    const sourceItem = m2KnowledgeProvenanceAndAuditVault.getItem(sourceId);
    const targetItem = m2KnowledgeProvenanceAndAuditVault.getItem(targetId);
    if (!sourceItem || !targetItem) return false;

    const sourceRels = this.relationshipGraph.get(sourceId) || [];
    const exists = sourceRels.some((r) => r.targetId === targetId && r.relationType === relationType);

    if (!exists) {
      const rel: KnowledgeRelationship = {
        targetId,
        targetTitle: targetItem.title,
        relationType,
        confidence,
        justification,
      };
      sourceRels.push(rel);
      this.relationshipGraph.set(sourceId, sourceRels);
      sourceItem.relationships = sourceRels;
      m2KnowledgeProvenanceAndAuditVault.saveItem(sourceItem, 'SYSTEM', 'UPDATE', `Linked to '${targetItem.title}' as ${relationType}`);
    }

    return true;
  }

  /**
   * Retrieve graph adjacency list
   */
  public getFullRelationshipGraph(): Record<string, KnowledgeRelationship[]> {
    const graph: Record<string, KnowledgeRelationship[]> = {};
    this.relationshipGraph.forEach((rels, id) => {
      graph[id] = rels;
    });
    return graph;
  }

  /**
   * Query knowledge graph with nodes and directed edges
   */
  public queryKnowledgeGraph(rootItemId?: string, maxDepth: number = 2): KnowledgeGraphQueryResult {
    const allItems = m2KnowledgeProvenanceAndAuditVault.getAllItems(false);
    const itemMap = new Map<string, KnowledgeIndexEntry>();
    allItems.forEach((it) => itemMap.set(it.id, it));

    const visitedNodeIds = new Set<string>();
    const edges: KnowledgeGraphQueryResult['edges'] = [];

    if (rootItemId && itemMap.has(rootItemId)) {
      // Traverse starting from rootItemId
      const queue: Array<{ id: string; depth: number }> = [{ id: rootItemId, depth: 0 }];
      visitedNodeIds.add(rootItemId);

      while (queue.length > 0) {
        const { id, depth } = queue.shift()!;
        if (depth >= maxDepth) continue;

        const rels = this.relationshipGraph.get(id) || [];
        rels.forEach((rel) => {
          edges.push({
            sourceId: id,
            targetId: rel.targetId,
            relationType: rel.relationType,
            confidence: rel.confidence,
            justification: rel.justification,
          });

          if (!visitedNodeIds.has(rel.targetId) && itemMap.has(rel.targetId)) {
            visitedNodeIds.add(rel.targetId);
            queue.push({ id: rel.targetId, depth: depth + 1 });
          }
        });
      }
    } else {
      // Return all connected components or top 30 nodes
      allItems.slice(0, 30).forEach((it) => visitedNodeIds.add(it.id));
      this.relationshipGraph.forEach((rels, sourceId) => {
        if (visitedNodeIds.has(sourceId)) {
          rels.forEach((rel) => {
            edges.push({
              sourceId,
              targetId: rel.targetId,
              relationType: rel.relationType,
              confidence: rel.confidence,
              justification: rel.justification,
            });
            if (itemMap.has(rel.targetId)) {
              visitedNodeIds.add(rel.targetId);
            }
          });
        }
      });
    }

    const nodes: KnowledgeGraphQueryResult['nodes'] = [];
    visitedNodeIds.forEach((id) => {
      const it = itemMap.get(id);
      if (it) {
        nodes.push({
          id: it.id,
          title: it.title,
          itemType: it.itemType,
          sourceType: it.sourceType,
          trustStatus: normalizeTrustStatus(it.verificationStatus),
          topics: it.topics,
        });
      }
    });

    return {
      nodes,
      edges,
      totalNodes: nodes.length,
      totalEdges: edges.length,
    };
  }

  /**
   * Detect contradictions between a candidate knowledge item and existing knowledge
   */
  public detectContradictions(candidate: KnowledgeIndexEntry): KnowledgeContradictionFinding[] {
    const findings: KnowledgeContradictionFinding[] = [];
    const allItems = m2KnowledgeProvenanceAndAuditVault.getAllItems(false);
    const candidateText = `${candidate.title} ${candidate.abstract}`.toLowerCase();

    for (const existing of allItems) {
      if (existing.id === candidate.id) continue;

      // 1. Check explicit CONTRADICTS relationship
      const rels = this.relationshipGraph.get(existing.id) || [];
      const hasExplicitContradiction = rels.some(
        (r) => r.targetId === candidate.id && r.relationType === 'CONTRADICTS'
      );

      // 2. Check semantic conflict on shared topics
      const sharedTopics = existing.topics.filter((t) => candidate.topics.includes(t));
      if (sharedTopics.length > 0 || hasExplicitContradiction) {
        const existingText = `${existing.title} ${existing.abstract}`.toLowerCase();

        // Check for negation / conflicting patterns (e.g. prohibited vs required, safe vs vulnerable)
        const conflictPairs = [
          { pos: 'required', neg: 'optional' },
          { pos: 'prohibited', neg: 'permitted' },
          { pos: 'forbidden', neg: 'allowed' },
          { pos: 'verified', neg: 'vulnerable' },
          { pos: 'isolated', neg: 'shared' },
          { pos: 'immutable', neg: 'mutable' },
        ];

        const detectedContradictions: Array<{ newClaim: string; existingClaim: string; dimension: string }> = [];

        for (const pair of conflictPairs) {
          if (
            (candidateText.includes(pair.pos) && existingText.includes(pair.neg)) ||
            (candidateText.includes(pair.neg) && existingText.includes(pair.pos))
          ) {
            detectedContradictions.push({
              newClaim: `Statement implies '${candidateText.includes(pair.pos) ? pair.pos : pair.neg}'`,
              existingClaim: `Existing verified documentation specifies '${existingText.includes(pair.pos) ? pair.pos : pair.neg}'`,
              dimension: sharedTopics[0] || 'POLICY_SPECIFICATION',
            });
          }
        }

        if (hasExplicitContradiction || detectedContradictions.length > 0) {
          findings.push({
            newItemId: candidate.id,
            existingItemId: existing.id,
            existingTitle: existing.title,
            contradictoryClaims: detectedContradictions.length > 0
              ? detectedContradictions
              : [
                  {
                    newClaim: candidate.abstract.substring(0, 120),
                    existingClaim: existing.abstract.substring(0, 120),
                    dimension: sharedTopics[0] || 'TOPIC_CONSISTENCY',
                  },
                ],
            severity: hasExplicitContradiction ? 'HIGH' : 'MEDIUM',
            resolutionRecommendation: `Review claim alignment against authoritative documentation '${existing.title}'. Require architectural evaluation before promotion.`,
          });
        }
      }
    }

    return findings;
  }

  /**
   * Check freshness of indexed knowledge entries (detect items older than maxAgeDays or superseded)
   */
  public checkKnowledgeFreshness(maxAgeDays = 90): KnowledgeFreshnessReport[] {
    const allItems = m2KnowledgeProvenanceAndAuditVault.getAllItems(false);
    const now = Date.now();
    const msPerDay = 1000 * 60 * 60 * 24;
    const reports: KnowledgeFreshnessReport[] = [];

    // Map of items that have replaced other items
    const supersededItemIds = new Set<string>();
    allItems.forEach((it) => {
      (it.relationships || []).forEach((rel) => {
        if (rel.relationType === 'REPLACES') {
          supersededItemIds.add(rel.targetId);
        }
      });
    });

    for (const item of allItems) {
      const verifiedTimestamp = item.updatedAt || item.provenance.ingestedAt || item.createdAt;
      const verifiedDate = new Date(verifiedTimestamp).getTime();
      const daysSinceVerified = Math.max(0, Math.floor((now - verifiedDate) / msPerDay));
      const isOutdated = daysSinceVerified > maxAgeDays || item.verificationStatus === 'OUTDATED' || supersededItemIds.has(item.id);

      let recommendedAction: KnowledgeFreshnessReport['recommendedAction'] = 'NONE';
      if (supersededItemIds.has(item.id)) {
        recommendedAction = 'SUPERSEDE';
      } else if (daysSinceVerified > maxAgeDays) {
        recommendedAction = 'REVERIFY';
      }

      reports.push({
        itemId: item.id,
        title: item.title,
        isFresh: !isOutdated,
        isOutdated,
        daysSinceVerified,
        lastVerifiedAt: verifiedTimestamp,
        recommendedAction,
      });
    }

    return reports;
  }
}

export const m2KnowledgeIndexService = new M2KnowledgeIndexService();

