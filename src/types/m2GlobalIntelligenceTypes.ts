// src/types/m2GlobalIntelligenceTypes.ts
/**
 * M2 GLOBAL KNOWLEDGE & INTELLIGENCE SYSTEM TYPES
 * Version: 1.0.0 Foundation
 * Extends M2 Alpha (MOD-M2-ALPHA) and M2 Knowledge (MOD-M2-KNOWLEDGE) without duplication.
 */

export type GlobalDomainProfileId =
  | 'HEALTH'
  | 'LEGAL_SHARIA'
  | 'GOVERNMENT'
  | 'POLITICAL'
  | 'SECURITY'
  | 'SCIENTIFIC'
  | 'HUMAN_LIFE';

export type SourceConnectorCategory =
  | 'HEALTH'
  | 'SCIENCE'
  | 'INTERNATIONAL_GOV'
  | 'LEGAL'
  | 'RELIGION'
  | 'GENERAL_KNOWLEDGE';

export type UniversalResearchMode =
  | 'QUICK'
  | 'DEEP'
  | 'COMPARATIVE'
  | 'HISTORICAL'
  | 'SCIENTIFIC'
  | 'LEGAL'
  | 'INVESTIGATIVE'
  | 'TECHNICAL'
  | 'MULTIDISCIPLINARY';

export type ResearchDepthLevel = 'STANDARD' | 'DEEP' | 'EXHAUSTIVE';

export type ExplanationLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';

export type EvidenceClassification9 =
  | 'VERIFIED_OFFICIAL_INFORMATION'
  | 'PEER_REVIEWED_RESEARCH'
  | 'MULTIPLE_SOURCE_CORROBORATION'
  | 'SINGLE_SOURCE_INFORMATION'
  | 'HISTORICAL_INFORMATION'
  | 'EXPERT_INTERPRETATION'
  | 'UNVERIFIED_CLAIMS'
  | 'CONFLICTING_EVIDENCE'
  | 'AI_GENERATED_INFERENCE';

export type MemoryPartitionId =
  | 'A_PERMANENT_REFERENCE'
  | 'B_TEMPORARY_RESEARCH'
  | 'C_USER_CONVERSATION_MEMORY'
  | 'D_UPLOADED_DOCUMENTS'
  | 'E_OFFICIAL_EXTERNAL_RECORDS';

export type ConnectorExecutionStatus =
  | 'LIVE_VERIFIED'
  | 'TIMEOUT'
  | 'RATE_LIMITED'
  | 'OFFLINE'
  | 'BLOCKED'
  | 'UNAVAILABLE'
  | 'NOT_QUERIED';

export type LanguageFluencyLevel =
  | 'FULL_VERIFIED'
  | 'SUPPORTED_STANDARD'
  | 'PARTIAL_TRANSLATION'
  | 'EXPERIMENTAL_CATALOGED';

export interface DomainSafetyPolicy {
  requiresDisclaimer: boolean;
  disclaimerText: string;
  prohibitedActions: string[];
  jurisdictionSensitive: boolean;
  requiresDateCheck: boolean;
  neutralityRequired?: boolean;
  defensiveOnly?: boolean;
}

export interface GlobalKnowledgeDomain {
  domainNumber: number;
  domainId: string;
  name: string;
  profileId: GlobalDomainProfileId;
  specializedInstructions: string;
  approvedSources: string[];
  connectorIds: string[];
  verificationRules: string[];
  safetyPolicy: DomainSafetyPolicy;
  answerFormattingRules: string[];
  keywords: string[];
  isCustomRegistered?: boolean;
}

export interface DomainIntelligenceProfile {
  profileId: GlobalDomainProfileId;
  title: string;
  description: string;
  keyRules: string[];
  requiredDisclaimer: string;
  defaultExplanationSections: string[];
}

export interface GlobalSourceConnector {
  connectorId: string;
  name: string;
  category: SourceConnectorCategory;
  hostname: string;
  baseUrl: string;
  protocol: 'HTTPS';
  enabled: boolean;
  requiresKey: boolean;
  isLiveAdapterImplemented: boolean;
  rateLimitPerMinute: number;
  timeoutMs: number;
  maxRetries: number;
  trustTier: EvidenceClassification9;
  description: string;
}

export interface ConnectorCitationRecord {
  citationId: string;
  connectorId: string;
  connectorName: string;
  title: string;
  url: string;
  publishedDate?: string;
  authorsOrOrganization?: string;
  doiOrIdentifier?: string;
  excerpt: string;
  evidenceCategory: EvidenceClassification9;
  freshnessStatus: 'CURRENT' | 'HISTORICAL' | 'DATE_UNKNOWN' | 'POTENTIALLY_OUTDATED';
  retrievedAt: string;
}

export interface ConnectorQueryResult {
  connectorId: string;
  connectorName: string;
  category: SourceConnectorCategory;
  status: ConnectorExecutionStatus;
  httpStatus?: number;
  latencyMs: number;
  cached: boolean;
  errorMessage?: string;
  citations: ConnectorCitationRecord[];
}

export interface WorldwideContextInput {
  country?: string;
  stateOrProvince?: string;
  region?: string;
  targetYearOrDate?: string;
  languageCode?: string;
}

export interface ContextDisambiguationResult {
  requiresClarification: boolean;
  detectedDomainsRequiringContext: string[];
  inferredJurisdiction?: string;
  missingFields: Array<'country' | 'stateOrProvince' | 'dateOrPeriod'>;
  clarificationPrompts: string[];
  safeGlobalFallbackNote: string;
}

export interface WorldLanguageSpec {
  code: string; // ISO 639-1/2/3
  name: string;
  nativeName: string;
  region: string;
  script: 'Latin' | 'Arabic' | 'CJK' | 'Devanagari' | 'Cyrillic' | 'Other';
  rtl: boolean;
  endangeredOrRegional: boolean;
  fluencyStatus: LanguageFluencyLevel;
  testedInM2: boolean;
  technicalTermPreservationNote: string;
}

export interface LanguageDetectionResult {
  detectedCode: string;
  languageName: string;
  fluencyStatus: LanguageFluencyLevel;
  rtl: boolean;
  basis: string;
}

export interface CrossLanguageTranslationResult {
  sourceCode: string;
  targetCode: string;
  sourceText: string;
  translatedText: string;
  preservedTechnicalTerms: string[];
  fluencyStatus: LanguageFluencyLevel;
  honestDisclosure: string;
}

export interface ResearchStepTrace {
  stepNumber: number; // 1..15
  stageKey:
    | 'UNDERSTAND_QUESTION'
    | 'IDENTIFY_DOMAINS'
    | 'DETECT_JURISDICTION_TIME'
    | 'CHECK_CURRENT_INFO_NEED'
    | 'PLAN_STRATEGY'
    | 'SEARCH_SOURCES'
    | 'RETRIEVE_EVIDENCE'
    | 'EXTRACT_FACTS'
    | 'COMPARE_PERSPECTIVES'
    | 'DETECT_CONTRADICTIONS'
    | 'EVALUATE_DATES_CREDIBILITY'
    | 'SYNTHESIZE_EVIDENCE'
    | 'GENERATE_CLEAR_ANSWER'
    | 'PROVIDE_CITATIONS'
    | 'STATE_LIMITATIONS';
  label: string;
  status: 'COMPLETED' | 'SKIPPED' | 'WARNING' | 'FAILED';
  detail: string;
  durationMs: number;
}

export interface ClassifiedEvidenceClaim {
  claimId: string;
  statement: string;
  category: EvidenceClassification9;
  isOpinionOrInterpretation: boolean;
  publishedDate?: string;
  citationIds: string[];
  sourceUrls: string[];
  notes?: string;
}

export interface ContradictionPair {
  topic: string;
  perspectiveA: string;
  sourceA: string;
  perspectiveB: string;
  sourceB: string;
  resolutionNote: string;
}

export interface GlobalStructuredAnswer {
  directSummary: string;
  detailedExplanation: string;
  keyEvidenceAndFacts: string[];
  multiplePerspectives: string[];
  jurisdictionAndDateContext: string;
  limitationsAndUncertainty: string;
  safetyDisclaimer?: string;
  citationsSummary: string[];
}

export interface GlobalIntelligenceRequest {
  requestId?: string;
  query: string;
  mode: UniversalResearchMode;
  depth?: ResearchDepthLevel;
  explanationLevel: ExplanationLevel;
  domainIds?: string[];
  context?: WorldwideContextInput;
  languageCode?: string;
  includeLiveConnectors?: boolean;
  includeLocalVault?: boolean;
  uploadedDocumentExcerpt?: string;
  targetMemoryPartition?: MemoryPartitionId;
  callerModuleId?: string;
}

export interface GlobalIntelligenceReport {
  reportId: string;
  query: string;
  mode: UniversalResearchMode;
  explanationLevel: ExplanationLevel;
  detectedDomains: GlobalKnowledgeDomain[];
  activeProfiles: DomainIntelligenceProfile[];
  languageDetection: LanguageDetectionResult;
  worldwideContext: ContextDisambiguationResult;
  steps: ResearchStepTrace[]; // All 15 steps
  connectorResults: ConnectorQueryResult[];
  citations: ConnectorCitationRecord[];
  classifiedClaims: ClassifiedEvidenceClaim[];
  contradictions: ContradictionPair[];
  unverifiableStatements: string[];
  memoryPartitionStored: MemoryPartitionId;
  structuredAnswer: GlobalStructuredAnswer;
  aiSynthesisModel?: string;
  aiSynthesisDisclaimer: string;
  totalDurationMs: number;
  generatedAt: string;
}
