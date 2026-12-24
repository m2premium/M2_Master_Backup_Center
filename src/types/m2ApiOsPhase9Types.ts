// src/types/m2ApiOsPhase9Types.ts
/**
 * ============================================================================
 * M2 UNIVERSAL API OPERATING SYSTEM (API-OS)
 * PHASE 9: UNIVERSAL MULTI-PROVIDER END-TO-END SYSTEM TESTING TYPES
 * 
 * Defines formal data structures, test contracts, and verification report
 * schemas for Phase 9 end-to-end multi-provider runtime verification.
 * ============================================================================
 */

export type Phase9CategoryLetter =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L'
  | 'M'
  | 'N'
  | 'O'
  | 'P'
  | 'Q'
  | 'R'
  | 'S'
  | 'T'
  | 'U';

export type Phase9CategoryKey =
  | 'A_FOUNDATION'
  | 'B_PROVIDER_REGISTRY'
  | 'C_CAPABILITY_REGISTRY'
  | 'D_MODULE_ALLOCATION'
  | 'E_ALLOCATION_GUARD'
  | 'F_UNIVERSAL_ADAPTER'
  | 'G_PROVIDER_SELECTION'
  | 'H_MULTI_PROVIDER'
  | 'I_MULTI_MODULE'
  | 'J_NORMALIZATION'
  | 'K_CACHE'
  | 'L_RATE_LIMIT'
  | 'M_AUTHORIZATION_SECURITY'
  | 'N_FAILURE_FALLBACK'
  | 'O_MODULE_ISOLATION'
  | 'P_STARTUP_VERIFICATION'
  | 'Q_VERSION_COMPATIBILITY'
  | 'R_AUDIT'
  | 'S_BACKUP_RECOVERY'
  | 'T_SELF_HEALING'
  | 'U_END_TO_END_INTEGRATION';

export type Phase9TestState = 'PASS' | 'FAIL' | 'BLOCKED' | 'REVIEW' | 'NOT_APPLICABLE';

export interface Phase9TestEvidence {
  inputs?: Record<string, any>;
  observedOutputs?: Record<string, any>;
  actualComponent?: string;
  verifiableMetrics?: Record<string, number | string | boolean>;
  contractSchemaMatched?: boolean;
  isolationProof?: string;
  auditRecordId?: string;
  stackOrDiagnostic?: string;
}

export interface Phase9TestResult {
  testId: string;
  categoryLetter: Phase9CategoryLetter;
  categoryKey: Phase9CategoryKey;
  categoryTitle: string;
  name: string;
  state: Phase9TestState;
  isCritical: boolean;
  score: number; // 0 - 100
  details: string;
  executionTimeMs: number;
  evidence: Phase9TestEvidence;
  errorReason?: string;
  recommendedCorrection?: string;
}

export interface Phase9CategorySummary {
  letter: Phase9CategoryLetter;
  categoryKey: Phase9CategoryKey;
  name: string;
  totalTests: number;
  passCount: number;
  failCount: number;
  blockedCount: number;
  reviewCount: number;
  naCount: number;
  complianceRatePct: number;
  status: Phase9TestState;
}

export interface Phase9PipelineStatus {
  moduleToClient: Phase9TestState;
  clientToGuard: Phase9TestState;
  guardToCapabilityRegistry: Phase9TestState;
  capabilityToProviderSelector: Phase9TestState;
  selectorToUniversalAdapter: Phase9TestState;
  adapterToRegisteredProvider: Phase9TestState;
  responseNormalization: Phase9TestState;
  cacheAndRateLimit: Phase9TestState;
  returnToModule: Phase9TestState;
  pipelineLatencyAvgMs: number;
  endToEndIntegrityScore: number;
}

export interface Phase9VerificationReport {
  reportId: string;
  phase: string;
  environment: 'DEVELOPMENT/ALPHA';
  timestamp: string;
  suiteTitle: string;
  overallSystemStatus: 'CERTIFIED' | 'REVIEW_REQUIRED' | 'FAILED';
  finalCertificationStatus: 'CERTIFIED_ALPHA' | 'CONDITIONAL_REVIEW' | 'FAILED';
  certificationRuleMet: boolean;
  
  // High level metrics
  totalTests: number;
  passedCount: number;
  failedCount: number;
  blockedCount: number;
  reviewCount: number;
  notApplicableCount: number;
  passRatePct: number;
  totalExecutionDurationMs: number;

  // Domain Status Blocks
  providerVerificationStatus: {
    status: Phase9TestState;
    totalRegisteredProviders: number;
    osirisRole: 'PROVIDER_#1_NON_EXCLUSIVE';
    independentFallbacksCount: number;
    equalTreatmentVerified: boolean;
  };
  capabilityVerificationStatus: {
    status: Phase9TestState;
    totalRegisteredCapabilities: number;
    multiProviderSupportedCount: number;
    canonicalContractCompliant: boolean;
  };
  moduleAllocationStatus: {
    status: Phase9TestState;
    totalApprovedAllocations: number;
    activeModulesAllocated: number;
    zeroDirectExternalAccess: boolean;
    zeroTrustProtected: boolean;
  };
  endToEndPipelineStatus: Phase9PipelineStatus;
  securityStatus: {
    status: Phase9TestState;
    credentialIsolationVerified: boolean;
    directUrlBypassBlocked: boolean;
    childTrackerProhibitedVerified: boolean;
    unauthorizedCallBlocked: boolean;
  };
  failureFallbackStatus: {
    status: Phase9TestState;
    providerTimeoutHandled: boolean;
    unavailableProviderHandled: boolean;
    malformedResponseHandled: boolean;
    safeFallbackOnlyVerified: boolean;
    zeroModuleCorruptionOnFailure: boolean;
  };
  isolationStatus: {
    status: Phase9TestState;
    serviceBulkheadOperational: boolean;
    zeroCascadingFailures: boolean;
    moduleCacheIsolated: boolean;
  };
  selfHealingStatus: {
    status: Phase9TestState;
    crashedCentreIntegrationActive: boolean;
    zeroAutoReopenFailedModule: boolean;
    safeStateRestored: boolean;
  };
  backupRecoveryStatus: {
    status: Phase9TestState;
    snapshotCreatedAndVerified: boolean;
    configurationRollbackVerified: boolean;
  };
  gatewayCompatibilityStatus: {
    status: Phase9TestState;
    singleExistingGatewayPreserved: boolean; // api.m2master.com
    duplicateGatewayDetected: false;
  };
  duplicateDetectionStatus: {
    duplicateGatewaysFound: number;
    duplicateRegistriesFound: number;
    duplicateSecurityLayersFound: number;
    verdict: 'ZERO_DUPLICATES_VERIFIED';
  };
  registryIntegrityStatus: {
    status: Phase9TestState;
    authoritativeModulesMatched: boolean;
    mismatchedAllocationsCaught: boolean;
  };
  architectureIntegrityStatus: {
    status: Phase9TestState;
    noHardcodedExternalDependenciesInModules: boolean;
    futureProviderExtensibilityVerified: boolean;
  };

  // Detailed lists
  failedTests: Phase9TestResult[];
  blockedTests: Phase9TestResult[];
  reviewItems: Phase9TestResult[];
  recommendedCorrections: string[];
  categorySummaries: Phase9CategorySummary[];
  results: Phase9TestResult[];
}
