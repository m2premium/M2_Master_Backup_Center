// src/types/m2UniversalApiDiscoveryTypes.ts
/**
 * M2 UNIVERSAL API DISCOVERY & ONBOARDING LAYER TYPES
 * Shared, reusable infrastructure for M2 Master and Alpha
 */

import {
  ApiCapabilityCategory,
  ApiProtocol,
  ApiAuthMethod,
  ApiEndpointDefinition,
  ApiHealthStatus,
  ApiRegistryEntry,
} from './m2UniversalApiEngineTypes';

export type ApiDiscoverySource =
  | 'PUBLIC_DIRECTORY'
  | 'OFFICIAL_DOCS'
  | 'OPENAPI_SPEC'
  | 'SWAGGER'
  | 'USER_SPECIFICATION'
  | 'AUTHORIZED_WEB_SEARCH'
  | 'INTERNAL_CATALOG'
  | 'COMMUNITY_REGISTRY';

export type ApiVerificationStatus =
  | 'PENDING'
  | 'VERIFIED'
  | 'FAILED'
  | 'SUSPICIOUS'
  | 'DEPRECATED'
  | 'INCONSISTENT';

export type ApiSecurityRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type ApiPermissionType =
  | 'READ'
  | 'WRITE'
  | 'NETWORK'
  | 'DATA ACCESS'
  | 'DEVICE'
  | 'ADMIN'
  | 'EXPORT'
  | 'EXECUTE';

export type ApiLifecycleStage =
  | 'DISCOVER'
  | 'VERIFY'
  | 'APPROVE'
  | 'REGISTER'
  | 'CONFIGURE'
  | 'TEST'
  | 'ENABLE'
  | 'MONITOR'
  | 'UPDATE_REVERIFY'
  | 'DISABLE_REMOVE';

export type ApiLifecycleState =
  | 'DISCOVERED'
  | 'VERIFIED'
  | 'APPROVED'
  | 'REGISTERED'
  | 'CONFIGURED'
  | 'TESTING'
  | 'READY'
  | 'ACTIVE'
  | 'DEGRADED'
  | 'REVERIFYING'
  | 'QUARANTINED'
  | 'DISABLED'
  | 'REMOVED';

export interface ApiDiscoveryCandidate {
  candidateId: string;
  providerId: string;
  providerName: string;
  apiName: string;
  version: string;
  description: string;
  source: ApiDiscoverySource;
  sourceUrl?: string;
  docsUrl?: string;
  specUrl?: string;
  protocol: ApiProtocol;
  capabilities: ApiCapabilityCategory[];
  baseUrl: string;
  endpoints: ApiEndpointDefinition[];
  authMethod: ApiAuthMethod;
  requiredPermissions: ApiPermissionType[];
  discoveredAt: string;
  intentMatchScore: number; // 0.0 - 1.0
  tags: string[];
  rawSpecSnippet?: string;
}

export interface ApiVerificationCheckItem {
  checkId: string;
  name: string;
  passed: boolean;
  score: number; // 0.0 - 1.0
  details: string;
}

export interface ApiVerificationReport {
  candidateId: string;
  status: ApiVerificationStatus;
  verifiedAt: string;
  overallScore: number; // 0.0 - 1.0
  isOfficialSource: boolean;
  documentationValid: boolean;
  endpointStructureValid: boolean;
  versionRecognized: boolean;
  authMethodSupported: boolean;
  httpsCompliant: boolean;
  isAvailable: boolean;
  isDeprecated: boolean;
  inconsistenciesDetected: string[];
  checks: ApiVerificationCheckItem[];
  verificationDetails: string;
}

export interface ApiSecurityEvaluation {
  candidateId: string;
  riskLevel: ApiSecurityRiskLevel;
  evaluatedAt: string;
  providerIdentityVerified: boolean;
  domainAuthenticityScore: number; // 0.0 - 1.0
  dataRequested: string[];
  dataReturned: string[];
  privacyImplications: string[];
  networkRequirements: string[];
  potentialRisks: string[];
  excessivePermissions: boolean;
  suspiciousRedirects: boolean;
  requiresManualSuperAdminApproval: boolean;
  approvedBy?: string;
  approvedAt?: string;
  comments?: string;
}

export interface ProviderScoreBreakdown {
  capabilityScore: number;      // weight 0.15
  reliabilityScore: number;     // weight 0.12
  securityScore: number;        // weight 0.15
  availabilityScore: number;    // weight 0.10
  documentationScore: number;   // weight 0.08
  compatibilityScore: number;   // weight 0.08
  latencyScore: number;         // weight 0.08
  rateLimitScore: number;       // weight 0.06
  quotaScore: number;           // weight 0.05
  costScore: number;            // weight 0.05
  dataQualityScore: number;     // weight 0.05
  providerTrustScore: number;   // weight 0.03
  totalWeightedScore: number;   // 0.0 - 100.0
}

export interface ProviderSelectionResult {
  selectedCandidate: ApiDiscoveryCandidate;
  score: ProviderScoreBreakdown;
  rationale: string;
  alternativesConsidered: {
    candidateId: string;
    providerName: string;
    totalScore: number;
  }[];
}

export interface ApiCredentialRequirement {
  type: ApiAuthMethod;
  credentialKey: string;
  label: string;
  description: string;
  isConfigured: boolean;
  maskedValue?: string;
  instructionsUrl?: string;
}

export type ApiOnboardingTestStage =
  | 'CONNECTIVITY'
  | 'AUTHENTICATION'
  | 'PERMISSION'
  | 'REQUEST'
  | 'RESPONSE_VALIDATION'
  | 'ERROR_HANDLING'
  | 'RATE_LIMIT'
  | 'SECURITY_VALIDATION'
  | 'FINAL_APPROVAL';

export interface ApiOnboardingTestItem {
  stage: ApiOnboardingTestStage;
  name: string;
  passed: boolean;
  latencyMs: number;
  details: string;
  error?: string;
}

export interface ApiOnboardingTestReport {
  providerId: string;
  testedAt: string;
  allPassed: boolean;
  passedCount: number;
  totalStages: number;
  stages: ApiOnboardingTestItem[];
  finalApprovalGranted: boolean;
}

export interface ApiReverificationEvent {
  eventId: string;
  providerId: string;
  timestamp: string;
  trigger:
    | 'SCHEDULED'
    | 'VERSION_CHANGE'
    | 'DEPRECATION_NOTICE'
    | 'AUTH_CHANGE'
    | 'SECURITY_ALERT'
    | 'MANUAL';
  outcome: 'HEALTHY' | 'WARNING' | 'QUARANTINED' | 'DISABLED';
  changesDetected: string[];
  actionTaken: string;
}

export interface OnboardedApiRecord {
  providerId: string;
  candidate: ApiDiscoveryCandidate;
  registryEntry: ApiRegistryEntry;
  verification: ApiVerificationReport;
  security: ApiSecurityEvaluation;
  credentials: ApiCredentialRequirement[];
  testReport?: ApiOnboardingTestReport;
  lifecycleState: ApiLifecycleState;
  reverificationHistory: ApiReverificationEvent[];
  quarantineReason?: string;
  onboardedAt: string;
  lastReverifiedAt: string;
  callerAccessCount: number;
}

export interface AgentApiResolutionRequest {
  userIntent: string;
  requiredCapability: ApiCapabilityCategory;
  callerModuleId: string;
  callerRole: string;
  allowAutoDiscovery?: boolean;
  preferredProviderId?: string;
}

export interface AgentApiResolutionResult {
  found: boolean;
  alreadyRegistered: boolean;
  providerId: string;
  apiName: string;
  status: 'READY' | 'DISCOVERED_AND_ONBOARDED' | 'FAILED' | 'PENDING_APPROVAL' | 'MISSING_CREDENTIALS';
  message: string;
  registryEntry?: ApiRegistryEntry;
  resolutionTrace: string[];
}

export interface UniversalApiDiscoveryMetrics {
  totalDiscovered: number;
  totalVerified: number;
  totalRegistered: number;
  totalActive: number;
  totalQuarantined: number;
  totalRejectedSecurity: number;
  autoOnboardedCount: number;
  reverificationsCompleted: number;
  averageOnboardingDurationMs: number;
}
