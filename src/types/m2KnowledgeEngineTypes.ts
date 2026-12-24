// src/types/m2KnowledgeEngineTypes.ts
/**
 * M2 KNOWLEDGE / RESEARCH ENGINE — CORE INFRASTRUCTURE TYPES
 * Module ID: MOD-M2-KNOWLEDGE
 * 
 * Centralized intelligence and knowledge layer for collecting, organizing,
 * indexing, analyzing, verifying, and retrieving authorized information
 * for M2 AI, M2 Alpha, and authorized M2 modules.
 * 
 * Pipeline:
 * SOURCE → INGEST → EXTRACT → INDEX → ANALYZE → VERIFY → STORE → RETRIEVE → REASON → CITE/TRACE
 */

import type {
  EvidenceClassification9,
  MemoryPartitionId,
} from './m2GlobalIntelligenceTypes';

export type KnowledgeSourceType =
  | 'LOCAL_NOTE'
  | 'LOCAL_FILE'
  | 'PROJECT_CODE'
  | 'BROWSER_PAGE'
  | 'MODULE_DATA'
  | 'AUTHORIZED_ONLINE'
  | 'USER_INPUT'
  | 'AI_GENERATED';

export type KnowledgeItemType =
  | 'DOCUMENT'
  | 'NOTE_REF'
  | 'FACT'
  | 'SUMMARY'
  | 'TIMELINE_EVENT'
  | 'COMPARISON'
  | 'RESEARCH_REPORT';

export type AuthoritativeTrustStatus =
  | 'VERIFIED'
  | 'SOURCE-SUPPORTED'
  | 'M2-DOCUMENTED'
  | 'USER-PROVIDED'
  | 'INFERRED'
  | 'UNVERIFIED'
  | 'OUTDATED'
  | 'CONFLICTING';

export type KnowledgeVerificationStatus =
  | AuthoritativeTrustStatus
  | 'SOURCE_SUPPORTED'
  | 'M2_DOCUMENTED'
  | 'USER_PROVIDED'
  | 'AI_GENERATED_PENDING'  // Alias for INFERRED (Quarantined)
  | 'NEURAL_VALIDATED'      // Passed M2 Neural Intelligence evaluation gate
  | 'VERIFIED_TRUSTED'      // Alias for VERIFIED
  | 'FLAGGED_OR_DISPUTED';  // Alias for CONFLICTING

/**
 * Normalizes any internal verification status to the canonical SERIAL 004 Trust Model
 */
export function normalizeTrustStatus(status?: KnowledgeVerificationStatus | string): AuthoritativeTrustStatus {
  if (!status) return 'UNVERIFIED';
  const s = status.toString().trim().toUpperCase().replace(/_/g, '-');
  if (s === 'VERIFIED' || s === 'VERIFIED-TRUSTED') return 'VERIFIED';
  if (s === 'SOURCE-SUPPORTED') return 'SOURCE-SUPPORTED';
  if (s === 'M2-DOCUMENTED') return 'M2-DOCUMENTED';
  if (s === 'USER-PROVIDED') return 'USER-PROVIDED';
  if (s === 'INFERRED' || s === 'AI-GENERATED-PENDING' || s === 'NEURAL-VALIDATED') return 'INFERRED';
  if (s === 'OUTDATED') return 'OUTDATED';
  if (s === 'CONFLICTING' || s === 'FLAGGED-OR-DISPUTED') return 'CONFLICTING';
  return 'UNVERIFIED';
}

export type KnowledgeAccessLevel =
  | 'PUBLIC'                // Accessible to all modules
  | 'INTERNAL'              // Standard module access
  | 'RESTRICTED'            // Requires elevated role/permission
  | 'CONFIDENTIAL_VAULT';   // Super-admin / Architect only

export type KnowledgeRelationshipType =
  | 'REFERENCES'
  | 'SUPPORTS'
  | 'CONTRADICTS'
  | 'DERIVED_FROM'
  | 'PART_OF'
  | 'REPLACES';

export interface ProvenanceTrace {
  sourceId: string;
  sourceType: KnowledgeSourceType;
  sourceUri: string;
  sourceTitle: string;
  moduleOrigin: string;
  ingestedAt: string;
  contentChecksum: string;
  extractedBy: string;
  confidenceScore: number; // 0.0 to 1.0
  evidencePointers: Array<{
    excerpt: string;
    startOffset?: number;
    endOffset?: number;
    lineNumber?: number;
    section?: string;
  }>;
  auditTrail: Array<{
    timestamp: string;
    actor: string;
    action: string;
    notes?: string;
  }>;
}

export interface ExtractedEntity {
  name: string;
  type: 'CONCEPT' | 'TECHNOLOGY' | 'MODULE' | 'PERSON' | 'ORGANIZATION' | 'FILE' | 'METRIC';
  salience: number; // 0.0 to 1.0
}

export interface ExtractedFact {
  id: string;
  claim: string;
  entities: string[];
  confidence: number;
  verificationStatus: KnowledgeVerificationStatus;
  sourceTrace: ProvenanceTrace;
  contradictionRisk: number; // 0.0 to 1.0
  verifiedByRule?: string;
  createdAt: string;
}

export interface TimelineEvent {
  id: string;
  timestampIso: string;
  eventLabel: string;
  description: string;
  sourceId: string;
  entities: string[];
  relativeOrder?: number;
}

export interface KnowledgeRelationship {
  targetId: string;
  targetTitle: string;
  relationType: KnowledgeRelationshipType;
  confidence: number;
  justification?: string;
}

export interface KnowledgeIndexEntry {
  id: string;
  title: string;
  abstract: string;
  itemType: KnowledgeItemType;
  sourceType: KnowledgeSourceType;
  keywords: string[];
  topics: string[];
  entities: ExtractedEntity[];
  embeddingVector?: number[]; // Dense 32-dim vector for semantic search
  tokensCount: number;
  relationships: KnowledgeRelationship[];
  provenance: ProvenanceTrace;
  accessLevel: KnowledgeAccessLevel;
  verificationStatus: KnowledgeVerificationStatus;
  version: number;
  previousVersionId?: string;
  createdAt: string;
  updatedAt: string;
  isTombstoned: boolean; // Soft delete
  memoryPartition?: MemoryPartitionId;
  domainId?: string;
  evidenceCategory9?: EvidenceClassification9;
  languageCode?: string;
  jurisdiction?: string;
  metadata: Record<string, any>;
}

export interface ComparisonMatrix {
  id: string;
  query: string;
  topics: string[];
  dimensions: string[];
  matrix: Record<string, Record<string, string>>;
  synthesis: string;
  provenance: ProvenanceTrace[];
}

export interface ResearchCitation {
  citationIndex: number;
  citationId: string;
  sourceTitle: string;
  sourceUri: string;
  sourceType: KnowledgeSourceType;
  excerpt: string;
  confidence: number;
  verificationStatus: KnowledgeVerificationStatus;
}

export interface ResearchReport {
  id: string;
  query: string;
  status: 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  summary: string;
  facts: ExtractedFact[];
  citations: ResearchCitation[];
  timeline: TimelineEvent[];
  comparisons?: ComparisonMatrix;
  confidenceScore: number;
  verificationStatus: KnowledgeVerificationStatus;
  generatedBy: string;
  durationMs: number;
  createdAt: string;
  verifiedAt?: string;
}

export interface KnowledgeSearchFilter {
  query: string;
  verificationStatuses?: KnowledgeVerificationStatus[];
  sourceTypes?: KnowledgeSourceType[];
  accessLevel?: KnowledgeAccessLevel;
  topics?: string[];
  memoryPartitions?: MemoryPartitionId[];
  domainIds?: string[];
  minConfidence?: number;
  semanticWeight?: number; // 0.0 (keyword only) to 1.0 (semantic only), default 0.5
  includeTombstoned?: boolean;
  limit?: number;
}

export interface KnowledgeSearchResult {
  item: KnowledgeIndexEntry;
  score: number;
  matchType: 'EXACT' | 'KEYWORD' | 'SEMANTIC' | 'HYBRID';
  matchedExcerpts: string[];
  citation: string;
}

export interface KnowledgeAuditRecord {
  id: string;
  action:
    | 'INGEST'
    | 'UPDATE'
    | 'PROMOTE_TO_VERIFIED'
    | 'REJECT'
    | 'DISPUTE'
    | 'REINDEX'
    | 'TOMBSTONE'
    | 'RESTORE'
    | 'SYNC'
    | 'RESEARCH_RUN'
    | 'SEARCH'
    | 'VERIFY_GATE';
  itemId: string;
  itemTitle?: string;
  actor: string;
  timestamp: string;
  details: string;
  previousChecksum?: string;
  newChecksum?: string;
  changes?: Record<string, { before: any; after: any }>;
}

export interface KnowledgeCallerContext {
  moduleId: string;
  role: string;
  tier?: number;
  grantedPermissions?: string[];
  sessionId?: string;
}

export interface OfflineSyncQueueItem {
  queueId: string;
  operation: 'ONLINE_RESEARCH' | 'METADATA_SYNC' | 'EXTERNAL_INDEX';
  payload: any;
  queuedAt: string;
  attempts: number;
  status: 'QUEUED' | 'SYNCING' | 'COMPLETED' | 'FAILED';
  lastError?: string;
}

export interface AuthorizedKnowledgeQueryRequest {
  caller: KnowledgeCallerContext;
  query: string;
  scope?: 'ALL' | 'VERIFIED_ONLY' | 'ARCHITECTURE_ONLY' | 'EXTERNAL_INCLUDED';
  limit?: number;
  minConfidence?: number;
}

export interface AuthorizedKnowledgeQueryResponse {
  authorized: boolean;
  denialReason?: string;
  query: string;
  verifiedContext: string;
  results: KnowledgeSearchResult[];
  citations: Array<{
    citationIndex: number;
    sourceTitle: string;
    sourceUri: string;
    trustStatus: AuthoritativeTrustStatus;
    excerpt: string;
    confidence: number;
  }>;
  provenanceHash: string;
  retrievedAt: string;
}

export interface KnowledgeEngineStats {
  totalIndexedItems: number;
  verifiedCount: number;
  sourceSupportedCount: number;
  m2DocumentedCount: number;
  userProvidedCount: number;
  inferredCount: number;
  unverifiedCount: number;
  outdatedCount: number;
  conflictingCount: number;
  // Aliases for compatibility
  verifiedItemsCount: number;
  aiPendingCount: number;
  flaggedCount: number;
  totalFactsExtracted: number;
  totalRelationships: number;
  totalAuditEntries: number;
  offlineQueueLength: number;
  isOnline: boolean;
  lastSyncTimestamp?: string;
}

export interface KnowledgeFreshnessReport {
  itemId: string;
  title: string;
  isFresh: boolean;
  isOutdated: boolean;
  daysSinceVerified: number;
  lastVerifiedAt: string;
  recommendedAction: 'NONE' | 'REVERIFY' | 'ARCHIVE' | 'SUPERSEDE';
}

export interface KnowledgeContradictionFinding {
  newItemId: string;
  existingItemId: string;
  existingTitle: string;
  contradictoryClaims: Array<{
    newClaim: string;
    existingClaim: string;
    dimension: string;
  }>;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  resolutionRecommendation: string;
}

export interface KnowledgeGraphNode {
  id: string;
  title: string;
  itemType: KnowledgeItemType;
  sourceType: KnowledgeSourceType;
  trustStatus: AuthoritativeTrustStatus;
  topics: string[];
}

export interface KnowledgeGraphEdge {
  sourceId: string;
  targetId: string;
  relationType: KnowledgeRelationshipType;
  confidence: number;
  justification?: string;
}

export interface KnowledgeGraphQueryResult {
  nodes: KnowledgeGraphNode[];
  edges: KnowledgeGraphEdge[];
  totalNodes: number;
  totalEdges: number;
}

