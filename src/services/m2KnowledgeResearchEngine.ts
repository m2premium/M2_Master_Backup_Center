// src/services/m2KnowledgeResearchEngine.ts
/**
 * M2 KNOWLEDGE / RESEARCH ENGINE — CORE INFRASTRUCTURE FACADE
 * Module ID: MOD-M2-KNOWLEDGE
 * 
 * Centralized intelligence and knowledge layer for collecting, organizing,
 * indexing, analyzing, verifying, and retrieving authorized information
 * for M2 AI, M2 Alpha, and authorized M2 modules.
 * 
 * CORE PIPELINE IMPLEMENTATION:
 * SOURCE → INGEST → EXTRACT → INDEX → ANALYZE → VERIFY → STORE → RETRIEVE → REASON → CITE/TRACE
 * 
 * Respects Zero-Trust permissions, offline autonomy, duplicate prevention,
 * strict AI quarantine verification, and immutable provenance.
 */

import {
  KnowledgeIndexEntry,
  KnowledgeSourceType,
  KnowledgeSearchFilter,
  KnowledgeSearchResult,
  ResearchReport,
  ProvenanceTrace,
  KnowledgeAuditRecord,
  KnowledgeCallerContext,
  KnowledgeEngineStats,
  KnowledgeRelationshipType,
  AuthoritativeTrustStatus,
  AuthorizedKnowledgeQueryRequest,
  AuthorizedKnowledgeQueryResponse,
  KnowledgeAccessLevel,
  normalizeTrustStatus,
  KnowledgeFreshnessReport,
  KnowledgeContradictionFinding,
  KnowledgeGraphQueryResult,
} from '../types/m2KnowledgeEngineTypes';
import { m2KnowledgeProvenanceAndAuditVault } from './knowledge/m2KnowledgeProvenanceAndAuditVault';
import { m2KnowledgeExtractionService } from './knowledge/m2KnowledgeExtractionService';
import { m2KnowledgeIndexService } from './knowledge/m2KnowledgeIndexService';
import { m2KnowledgeVerificationGate, VerificationDecision } from './knowledge/m2KnowledgeVerificationGate';
import { m2ResearchWorkflowCoordinator, DeepResearchOptions } from './knowledge/m2ResearchWorkflowCoordinator';
import { m2KnowledgeOfflineSyncManager } from './knowledge/m2KnowledgeOfflineSyncManager';
import { m2NeuralIntelligenceEngine } from './m2NeuralIntelligenceEngine';
import {
  CrossLanguageTranslationResult,
  GlobalIntelligenceReport,
  GlobalIntelligenceRequest,
  GlobalKnowledgeDomain,
  GlobalSourceConnector,
  MemoryPartitionId,
  WorldLanguageSpec,
} from '../types/m2GlobalIntelligenceTypes';
import { m2GlobalKnowledgeRegistry } from '../data/m2GlobalKnowledgeRegistries';

export class M2KnowledgeResearchEngine {
  private isInitialized = false;

  constructor() {
    this.bootstrapSeedKnowledge();
  }

  /**
   * Bootstrap foundational system knowledge entries so the engine starts
   * populated with core architectural knowledge immediately.
   */
  private bootstrapSeedKnowledge() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    const existing = m2KnowledgeProvenanceAndAuditVault.getAllItems(true);
    if (existing.length === 0) {
      this.seedInitialArchitectureKnowledge();
    }
  }

  private seedInitialArchitectureKnowledge() {
    const seedDocs = [
      {
        title: 'M2 Platform Core Kernel Architecture',
        content: `The M2 Master platform operates on an independent kernel and authoritative registry. 
All real modules are registered in the Authoritative Module Registry with zero-trust RBAC permissions.
Core subsystems include M2 Alpha Sentinel Assistant, M2 Neural Intelligence Engine (NIE), M2 Automation Workflow Engine,
M2 Browser Engine, and M2 Note Service. All inter-module communication requires cryptographically verifiable permissions.`,
        topics: ['SYSTEM_ARCHITECTURE', 'SECURITY_POLICY'],
        sourceUri: 'm2://architecture/core-kernel',
        moduleOrigin: 'KM-001-CORE-KERNEL',
      },
      {
        title: 'M2 Neural Intelligence Engine Transformer Pipeline',
        content: `M2 Neural Intelligence Engine (MOD-M2-NIE) is a local neural engine implementing Multi-Head Attention,
learned and sinusoidal positional encodings, Adam optimization, and autonomous regression evaluation.
It powers real-time self-repair, pattern detection, code evaluation, and diagnostic telemetry without external dependencies.`,
        topics: ['NEURAL_AI', 'SYSTEM_ARCHITECTURE'],
        sourceUri: 'm2://architecture/neural-intelligence',
        moduleOrigin: 'MOD-M2-NIE',
      },
      {
        title: 'M2 Zero-Trust Security & Policy Boundaries',
        content: `Every M2 operation enforces zero-trust boundaries: strict requester identification, minimum role tiers,
prohibition of arbitrary database alterations or SQL drops, and separation of verified knowledge from AI-generated outputs.
AI-generated content is never treated as verified knowledge automatically and must pass formal evaluation gates.`,
        topics: ['SECURITY_POLICY'],
        sourceUri: 'm2://policy/zero-trust-guidelines',
        moduleOrigin: 'MOD-M2-KNOWLEDGE',
      },
    ];

    seedDocs.forEach((doc) => {
      const { entry, facts } = m2KnowledgeExtractionService.extractFromText(
        doc.content,
        'LOCAL_FILE',
        'DOCUMENT',
        {
          title: doc.title,
          sourceUri: doc.sourceUri,
          moduleOrigin: doc.moduleOrigin,
          topics: doc.topics,
          initialVerificationStatus: 'M2-DOCUMENTED',
          actor: 'M2_BOOTSTRAP',
        }
      );

      m2KnowledgeProvenanceAndAuditVault.saveItem(entry, 'M2_BOOTSTRAP', 'INGEST', 'Seeded core architecture document');
      m2KnowledgeIndexService.indexItem(entry);
    });
  }

  // =========================================================================
  // 1. INGESTION PIPELINE (SOURCE → INGEST → EXTRACT → INDEX)
  // =========================================================================

  /**
   * Ingest a local note from M2 Note Service
   */
  public async ingestNote(
    _noteId: string,
    _caller?: KnowledgeCallerContext
  ): Promise<{ success: boolean; entry?: KnowledgeIndexEntry; error?: string }> {
    return {
      success: false,
      error: 'M2 Note standalone module was permanently removed from the Parent Platform (M2-PARENT-ARCHITECTURE-028).',
    };
  }

  /**
   * Ingest raw document content (Markdown, text, code, JSON)
   */
  public ingestDocument(
    title: string,
    content: string,
    options: {
      sourceType?: KnowledgeSourceType;
      sourceUri?: string;
      moduleOrigin?: string;
      topics?: string[];
      accessLevel?: KnowledgeIndexEntry['accessLevel'];
      initialVerificationStatus?: AuthoritativeTrustStatus;
      actor?: string;
    } = {}
  ): { entry: KnowledgeIndexEntry; isDuplicate: boolean; duplicateOfId?: string } {
    const { entry } = m2KnowledgeExtractionService.extractFromText(
      content,
      options.sourceType || 'LOCAL_FILE',
      'DOCUMENT',
      {
        title,
        sourceUri: options.sourceUri,
        moduleOrigin: options.moduleOrigin,
        topics: options.topics,
        accessLevel: options.accessLevel || 'INTERNAL',
        initialVerificationStatus: options.initialVerificationStatus,
        actor: options.actor || 'INGEST_USER',
      }
    );

    const dup = m2KnowledgeIndexService.detectDuplicates(entry);
    if (dup.isExactDuplicate && dup.matchedEntryId) {
      return {
        entry: m2KnowledgeProvenanceAndAuditVault.getItem(dup.matchedEntryId)!,
        isDuplicate: true,
        duplicateOfId: dup.matchedEntryId,
      };
    }

    m2KnowledgeProvenanceAndAuditVault.saveItem(entry, options.actor || 'SYSTEM', 'INGEST', `Ingested document '${title}'`);
    m2KnowledgeIndexService.indexItem(entry);

    return { entry, isDuplicate: false };
  }

  /**
   * Ingest active browser tab content from M2 Browser
   */
  public ingestActiveBrowserTab(_caller?: KnowledgeCallerContext): {
    success: boolean;
    entry?: KnowledgeIndexEntry;
    error?: string;
  } {
    return {
      success: false,
      error: 'M2 Browser standalone module was permanently removed from the Parent Platform (M2-PARENT-ARCHITECTURE-028).',
    };
  }

  /**
   * Ingest an uploaded file (text, markdown, json, code, pdf text)
   * Usability pattern: supports both drag-and-drop and file input.
   */
  public ingestUploadedFile(
    file: { name: string; size: number; type: string; content: string },
    options: {
      topics?: string[];
      accessLevel?: KnowledgeAccessLevel;
      actor?: string;
      moduleOrigin?: string;
    } = {}
  ): { entry: KnowledgeIndexEntry; isDuplicate: boolean; duplicateOfId?: string } {
    const rawContent = file.content || '';
    const checksum = m2KnowledgeProvenanceAndAuditVault.computeChecksum(rawContent);

    // Duplicate detection
    const existing = m2KnowledgeProvenanceAndAuditVault.findItemByChecksum(checksum);
    if (existing) {
      return { entry: existing, isDuplicate: true, duplicateOfId: existing.id };
    }

    const fileTopics = options.topics && options.topics.length > 0
      ? options.topics
      : ['UPLOADED_FILE', file.name.split('.').pop()?.toUpperCase() || 'DOC'];

    const { entry } = m2KnowledgeExtractionService.extractFromText(
      rawContent,
      'LOCAL_FILE',
      'DOCUMENT',
      {
        title: file.name,
        sourceUri: `upload://${encodeURIComponent(file.name)}`,
        moduleOrigin: options.moduleOrigin || 'MOD-M2-KNOWLEDGE',
        topics: fileTopics,
        accessLevel: options.accessLevel || 'INTERNAL',
        initialVerificationStatus: 'SOURCE-SUPPORTED',
        actor: options.actor || 'USER_UPLOAD',
        metadata: {
          originalFileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
        },
      }
    );

    m2KnowledgeProvenanceAndAuditVault.saveItem(
      entry,
      options.actor || 'USER_UPLOAD',
      'INGEST',
      `Ingested uploaded file: ${file.name} (${file.size} bytes)`
    );
    m2KnowledgeIndexService.indexItem(entry);

    return { entry, isDuplicate: false };
  }

  // =========================================================================
  // 2. RETRIEVAL & SEARCH (RETRIEVE)
  // =========================================================================

  /**
   * Hybrid semantic & keyword search with permission filtering
   */
  public searchKnowledge(
    filter: KnowledgeSearchFilter,
    caller?: KnowledgeCallerContext
  ): KnowledgeSearchResult[] {
    return m2KnowledgeIndexService.search(filter, caller);
  }

  /**
   * Dedicated Authoritative Knowledge Query Gateway for M2 modules.
   * Enforces Zero-Trust Permission & Policy:
   * Caller must have PERM_KNOWLEDGE_READ or belong to an authorized module whitelist.
   * Returns verified context, structured citations, and cryptographic provenance hash.
   */
  public queryAuthorizedContext(
    request: AuthorizedKnowledgeQueryRequest
  ): AuthorizedKnowledgeQueryResponse {
    const { caller, query, scope = 'ALL', limit = 5, minConfidence = 0.5 } = request;
    const nowIso = new Date().toISOString();

    // 1. Zero-Trust Access Authorization Check
    const authorizedModules = [
      'MOD-M2-ACADEMY',
      'MOD-M2-ALPHA',
      'MOD-M2-DEV-ENGINE',
      'MOD-M2-CYBER',
      'MOD-M2-BROWSER',
      'MOD-M2-VERIFY',
      'MOD-M2-TRADING',
      'MOD-M2-NOTE',
      'KM-001-CORE-KERNEL',
    ];

    const isAuthorizedModule = caller?.moduleId && authorizedModules.includes(caller.moduleId);
    const hasReadPermission =
      caller?.grantedPermissions?.includes('PERM_KNOWLEDGE_READ') ||
      caller?.role === 'SUPER_ADMIN' ||
      caller?.role === 'ARCHITECT' ||
      caller?.role === 'DEVELOPER' ||
      caller?.role === 'VIEWER';

    if (!isAuthorizedModule && !hasReadPermission) {
      return {
        authorized: false,
        denialReason: `ACCESS DENIED: Module '${caller?.moduleId || 'UNKNOWN'}' lacking PERM_KNOWLEDGE_READ or authorized registration.`,
        query,
        verifiedContext: '',
        results: [],
        citations: [],
        provenanceHash: '',
        retrievedAt: nowIso,
      };
    }

    // 2. Query Knowledge Index with scope filters
    let targetStatuses: AuthoritativeTrustStatus[] | undefined = undefined;
    if (scope === 'VERIFIED_ONLY') {
      targetStatuses = ['VERIFIED', 'SOURCE-SUPPORTED', 'M2-DOCUMENTED'];
    } else if (scope === 'ARCHITECTURE_ONLY') {
      targetStatuses = ['M2-DOCUMENTED'];
    }

    const searchResults = m2KnowledgeIndexService.search(
      {
        query,
        limit,
        verificationStatuses: targetStatuses as any,
      },
      caller
    );

    // 3. Filter by minimum confidence
    const filteredResults = searchResults.filter(
      (r) => (r.item.provenance.confidenceScore || 0.8) >= minConfidence
    );

    // 4. Build Structured Citations & Context Grounding
    const citations: AuthorizedKnowledgeQueryResponse['citations'] = [];
    const contextLines: string[] = [
      `### AUTHORITATIVE M2 KNOWLEDGE GROUNDING [QUERY: "${query}"]`,
      `*Scope: ${scope} | Retrieved At: ${nowIso} | Results: ${filteredResults.length}*`,
      '',
    ];

    filteredResults.forEach((res, idx) => {
      const item = res.item;
      const canonicalStatus = normalizeTrustStatus(item.verificationStatus);
      const excerpt = res.matchedExcerpts.length > 0 ? res.matchedExcerpts[0] : item.abstract;
      const citationIndex = idx + 1;

      citations.push({
        citationIndex,
        sourceTitle: item.title,
        sourceUri: item.provenance.sourceUri,
        trustStatus: canonicalStatus,
        excerpt,
        confidence: item.provenance.confidenceScore || 0.9,
      });

      contextLines.push(
        `[${citationIndex}] **${item.title}** [TRUST: ${canonicalStatus}] (Score: ${(
          (item.provenance.confidenceScore || 0.9) * 100
        ).toFixed(0)}%)`
      );
      contextLines.push(`*Source: ${item.provenance.sourceUri} | Type: ${item.sourceType}*`);
      contextLines.push(`> ${excerpt}`);
      contextLines.push('');
    });

    if (filteredResults.length === 0) {
      contextLines.push('*(No corroborated knowledge items matched this query within authorized scope)*');
    }

    const verifiedContext = contextLines.join('\n');
    const provenanceHash = m2KnowledgeProvenanceAndAuditVault.computeChecksum(verifiedContext);

    // 5. Immutable Audit logging of the query event
    m2KnowledgeProvenanceAndAuditVault.logAuditRecord({
      itemId: `QUERY-${Date.now()}`,
      itemTitle: `Query: ${query.slice(0, 40)}`,
      actor: caller?.moduleId || caller?.role || 'AUTHORIZED_MODULE',
      action: 'SEARCH',
      details: `Authorized query by ${caller?.moduleId || caller?.role}: "${query}" (${filteredResults.length} matches)`,
      previousChecksum: provenanceHash,
      newChecksum: provenanceHash,
    });

    return {
      authorized: true,
      query,
      verifiedContext,
      results: filteredResults,
      citations,
      provenanceHash,
      retrievedAt: nowIso,
    };
  }

  // =========================================================================
  // 3. RESEARCH & REASONING (REASON → CITE/TRACE)
  // =========================================================================

  /**
   * Perform structured deep research workflow
   */
  public async performDeepResearch(
    query: string,
    options: DeepResearchOptions = {},
    caller?: KnowledgeCallerContext
  ): Promise<ResearchReport> {
    return await m2ResearchWorkflowCoordinator.conductResearch(query, options, caller);
  }

  // =========================================================================
  // 4. VERIFICATION & PROMOTION (VERIFY → STORE)
  // =========================================================================

  /**
   * Run verification gate on an existing knowledge item
   */
  public async verifyItem(itemId: string, actor = 'M2NeuralVerificationGate'): Promise<VerificationDecision> {
    const item = m2KnowledgeProvenanceAndAuditVault.getItem(itemId);
    if (!item) {
      throw new Error(`Knowledge item '${itemId}' not found in vault.`);
    }
    return await m2KnowledgeVerificationGate.evaluateKnowledgeCandidate(item, actor);
  }

  /**
   * Manually promote item with authorization check
   */
  public promoteToVerified(
    itemId: string,
    justification: string,
    caller: KnowledgeCallerContext,
    targetStatus: AuthoritativeTrustStatus = 'VERIFIED'
  ): { success: boolean; item?: KnowledgeIndexEntry; error?: string } {
    return m2KnowledgeVerificationGate.promoteItem(itemId, justification, caller, targetStatus);
  }

  /**
   * Dispute or flag knowledge item (sets CONFLICTING)
   */
  public disputeItem(
    itemId: string,
    reason: string,
    caller: KnowledgeCallerContext
  ): { success: boolean; item?: KnowledgeIndexEntry; error?: string } {
    return m2KnowledgeVerificationGate.disputeItem(itemId, reason, caller);
  }

  /**
   * Mark knowledge item as OUTDATED
   */
  public markOutdated(
    itemId: string,
    reason: string,
    caller: KnowledgeCallerContext
  ): { success: boolean; item?: KnowledgeIndexEntry; error?: string } {
    return m2KnowledgeVerificationGate.markOutdated(itemId, reason, caller);
  }

  /**
   * Update trust status across canonical 8 tiers
   */
  public updateTrustStatus(
    itemId: string,
    newStatus: AuthoritativeTrustStatus,
    reason: string,
    caller: KnowledgeCallerContext
  ): { success: boolean; item?: KnowledgeIndexEntry; error?: string } {
    return m2KnowledgeVerificationGate.updateTrustStatus(itemId, newStatus, reason, caller);
  }

  // =========================================================================
  // 5. TRACEABILITY, AUDIT & VERSIONING (CITE/TRACE)
  // =========================================================================

  /**
   * Get immutable provenance trace for an item
   */
  public traceProvenance(itemId: string): ProvenanceTrace | null {
    return m2KnowledgeProvenanceAndAuditVault.getProvenance(itemId);
  }

  /**
   * Get version history for an item
   */
  public getVersionHistory(itemId: string): KnowledgeIndexEntry[] {
    return m2KnowledgeProvenanceAndAuditVault.getVersionHistory(itemId);
  }

  /**
   * Rollback item to an earlier version
   */
  public rollbackItemVersion(
    itemId: string,
    targetVersion: number,
    caller: KnowledgeCallerContext
  ): KnowledgeIndexEntry | null {
    return m2KnowledgeProvenanceAndAuditVault.rollbackItemToVersion(
      itemId,
      targetVersion,
      caller.moduleId || caller.role
    );
  }

  /**
   * Soft delete (tombstone)
   */
  public tombstoneItem(
    itemId: string,
    reason: string,
    caller: KnowledgeCallerContext
  ): boolean {
    const success = m2KnowledgeProvenanceAndAuditVault.tombstoneItem(
      itemId,
      caller.moduleId || caller.role,
      reason
    );
    if (success) {
      m2KnowledgeIndexService.unindexItem(itemId);
    }
    return success;
  }

  /**
   * Restore soft-deleted item
   */
  public restoreItem(itemId: string, caller: KnowledgeCallerContext): boolean {
    const success = m2KnowledgeProvenanceAndAuditVault.restoreItem(
      itemId,
      caller.moduleId || caller.role
    );
    if (success) {
      const restored = m2KnowledgeProvenanceAndAuditVault.getItem(itemId);
      if (restored) {
        m2KnowledgeIndexService.indexItem(restored);
      }
    }
    return success;
  }

  /**
   * Link two knowledge items in the relationship graph
   */
  public linkKnowledge(
    sourceId: string,
    targetId: string,
    relationType: KnowledgeRelationshipType,
    confidence = 0.9,
    justification = ''
  ): boolean {
    return m2KnowledgeIndexService.linkItems(sourceId, targetId, relationType, confidence, justification);
  }

  /**
   * Retrieve graph
   */
  public getKnowledgeGraph() {
    return m2KnowledgeIndexService.getFullRelationshipGraph();
  }

  /**
   * Query structured knowledge graph with nodes and edges
   */
  public queryKnowledgeGraph(rootItemId?: string, maxDepth: number = 2): KnowledgeGraphQueryResult {
    return m2KnowledgeIndexService.queryKnowledgeGraph(rootItemId, maxDepth);
  }

  /**
   * Detect contradictions against existing authoritative knowledge
   */
  public detectContradictions(candidate: KnowledgeIndexEntry): KnowledgeContradictionFinding[] {
    return m2KnowledgeIndexService.detectContradictions(candidate);
  }

  /**
   * Check freshness across all indexed knowledge
   */
  public checkFreshness(maxAgeDays: number = 90): KnowledgeFreshnessReport[] {
    return m2KnowledgeIndexService.checkKnowledgeFreshness(maxAgeDays);
  }

  /**
   * Check for exact and near duplicates
   */
  public detectDuplicates(candidate: KnowledgeIndexEntry) {
    return m2KnowledgeIndexService.detectDuplicates(candidate);
  }

  /**
   * Get audit ledger
   */
  public getAuditHistory(limit = 100): KnowledgeAuditRecord[] {
    return m2KnowledgeProvenanceAndAuditVault.getAuditLedger(limit);
  }

  /**
   * Synchronize online metadata safely
   */
  public async syncOnlineState(actor?: string) {
    return await m2KnowledgeOfflineSyncManager.synchronizeApprovedMetadata(actor);
  }

  /**
   * Get engine telemetry & stats
   */
  public getEngineStats(): KnowledgeEngineStats {
    const all = m2KnowledgeProvenanceAndAuditVault.getAllItems(false);
    let verifiedCount = 0;
    let sourceSupportedCount = 0;
    let m2DocumentedCount = 0;
    let userProvidedCount = 0;
    let inferredCount = 0;
    let unverifiedCount = 0;
    let outdatedCount = 0;
    let conflictingCount = 0;

    all.forEach((item) => {
      const canonical = normalizeTrustStatus(item.verificationStatus);
      switch (canonical) {
        case 'VERIFIED':
          verifiedCount++;
          break;
        case 'SOURCE-SUPPORTED':
          sourceSupportedCount++;
          break;
        case 'M2-DOCUMENTED':
          m2DocumentedCount++;
          break;
        case 'USER-PROVIDED':
          userProvidedCount++;
          break;
        case 'INFERRED':
          inferredCount++;
          break;
        case 'UNVERIFIED':
          unverifiedCount++;
          break;
        case 'OUTDATED':
          outdatedCount++;
          break;
        case 'CONFLICTING':
          conflictingCount++;
          break;
      }
    });

    const graph = m2KnowledgeIndexService.getFullRelationshipGraph();
    let relCount = 0;
    Object.values(graph).forEach((rels) => {
      relCount += rels.length;
    });

    return {
      totalIndexedItems: all.length,
      verifiedCount,
      sourceSupportedCount,
      m2DocumentedCount,
      userProvidedCount,
      inferredCount,
      unverifiedCount,
      outdatedCount,
      conflictingCount,
      // Backwards-compatible aliases
      verifiedItemsCount: verifiedCount + sourceSupportedCount + m2DocumentedCount,
      aiPendingCount: inferredCount,
      flaggedCount: conflictingCount,
      totalFactsExtracted: all.reduce((acc, i) => acc + (i.metadata?.factsCount || 3), 0),
      totalRelationships: relCount,
      totalAuditEntries: m2KnowledgeProvenanceAndAuditVault.getAuditLedger(500).length,
      offlineQueueLength: m2KnowledgeOfflineSyncManager.getQueue().length,
      isOnline: m2KnowledgeOfflineSyncManager.getOnlineStatus(),
      lastSyncTimestamp: new Date().toISOString(),
    };
  }

  /**
   * Re-index all entries
   */
  public reindexAll() {
    m2KnowledgeIndexService.rebuildIndices();
  }

  // =========================================================================
  // M2 GLOBAL KNOWLEDGE & INTELLIGENCE SYSTEM (v1.0.0 EXTENSION)
  // =========================================================================

  public async conductUniversalResearch(
    request: GlobalIntelligenceRequest
  ): Promise<GlobalIntelligenceReport> {
    return m2ResearchWorkflowCoordinator.conductUniversalResearch(request);
  }

  public listGlobalDomains(): GlobalKnowledgeDomain[] {
    return m2GlobalKnowledgeRegistry.listDomains();
  }

  public listGlobalConnectors(): GlobalSourceConnector[] {
    return m2GlobalKnowledgeRegistry.listConnectors();
  }

  public listWorldLanguages(): WorldLanguageSpec[] {
    return m2GlobalKnowledgeRegistry.listLanguages();
  }

  public getPartitionCounts(): Record<MemoryPartitionId, number> {
    return m2KnowledgeProvenanceAndAuditVault.getPartitionCounts();
  }

  public getItemsByPartition(partition: MemoryPartitionId): KnowledgeIndexEntry[] {
    return m2KnowledgeProvenanceAndAuditVault.getItemsByPartition(partition);
  }

  public purgeTemporaryResearchPartition(actor = 'MOD-M2-KNOWLEDGE'): number {
    const purged = m2KnowledgeProvenanceAndAuditVault.purgeTemporaryResearchPartition(actor);
    if (purged > 0) this.reindexAll();
    return purged;
  }
}

export const m2KnowledgeResearchEngine = new M2KnowledgeResearchEngine();
