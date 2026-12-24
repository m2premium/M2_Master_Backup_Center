// src/types/m2ApiOsPhase10Types.ts
/**
 * ============================================================================
 * M2 UNIVERSAL API OPERATING SYSTEM (API-OS)
 * PHASE 10: UNIVERSAL API-OS OPERATIONAL HARDENING & RELIABILITY TYPES
 * 
 * Defines data structures, contracts, chaos simulation definitions,
 * registry audit schemas, and hardening report formats for Phase 10.
 * ============================================================================
 */

export type Phase10PillarKey =
  | 'SECURITY_HARDENING'
  | 'FAILURE_ISOLATION'
  | 'FAILOVER_RECOVERY'
  | 'SELF_HEALING'
  | 'RATE_LIMIT_PROTECTION'
  | 'CACHE_RELIABILITY'
  | 'REGISTRY_INTEGRITY'
  | 'VERSION_COMPATIBILITY'
  | 'NORMALIZATION_RELIABILITY'
  | 'GATEWAY_INTEGRITY'
  | 'AUDIT_MONITORING'
  | 'BACKUP_RECOVERY'
  | 'CHAOS_SIMULATION'
  | 'FUTURE_PROVIDER_READINESS'
  | 'MODULE_PROTECTION'
  | 'FINAL_CERTIFICATION';

export type Phase10TestState = 'PASS' | 'FAIL' | 'BLOCKED' | 'REVIEW' | 'UNRESOLVED';

export interface Phase10CheckResult {
  id: string;
  pillar: Phase10PillarKey;
  name: string;
  description: string;
  state: Phase10TestState;
  evidence: {
    input?: any;
    output?: any;
    verificationLog: string[];
    timestamp: string;
    metrics?: Record<string, any>;
  };
  durationMs: number;
  failureReason?: string;
  recommendedCorrection?: string;
}

export type ChaosSimulationType =
  | 'PROVIDER_FAILURE'
  | 'API_TIMEOUT'
  | 'NETWORK_INTERRUPTION'
  | 'RATE_LIMIT_EXHAUSTION'
  | 'INVALID_CREDENTIALS'
  | 'INVALID_ALLOCATION'
  | 'MISSING_CAPABILITY'
  | 'ADAPTER_FAILURE'
  | 'NORMALIZATION_FAILURE'
  | 'CACHE_FAILURE'
  | 'REGISTRY_INCONSISTENCY'
  | 'MODULE_INTEGRATION_FAILURE';

export interface ChaosSimulationResult {
  simulationId: string;
  name: string;
  failureType: ChaosSimulationType;
  detected: boolean;
  isolated: boolean;
  recovered: boolean;
  fallbackUsed: boolean;
  blocked: boolean;
  unresolved: boolean;
  status: Phase10TestState;
  evidence: string;
  durationMs: number;
  containmentBoundary: string;
}

export interface RegistryAuditRecord {
  registryName: string;
  totalEntries: number;
  duplicatesFound: number;
  orphansFound: number;
  invalidReferences: number;
  staleAllocations: number;
  conflictingPermissions: number;
  verdict: 'PASS' | 'REVIEW' | 'BLOCKED';
  details: string[];
}

export interface Phase10HardeningReport {
  reportId: string;
  phase: 'PHASE_10_OPERATIONAL_HARDENING';
  environment: 'DEVELOPMENT/ALPHA';
  timestamp: string;
  suiteTitle: string;
  phase10Status: 'CERTIFIED' | 'REVIEW_REQUIRED' | 'FAILED';
  finalCertificationStatus: 'CERTIFIED_ALPHA' | 'CONDITIONAL_REVIEW' | 'FAILED';
  certificationRuleMet: boolean;

  // 16 Pillar Domain Statuses
  securityStatus: Phase10TestState;
  reliabilityStatus: Phase10TestState;
  failureIsolationStatus: Phase10TestState;
  failoverStatus: Phase10TestState;
  selfHealingStatus: Phase10TestState;
  cacheStatus: Phase10TestState;
  rateLimitStatus: Phase10TestState;
  registryStatus: Phase10TestState;
  versionCompatibilityStatus: Phase10TestState;
  normalizationStatus: Phase10TestState;
  gatewayStatus: Phase10TestState;
  auditStatus: Phase10TestState;
  backupRecoveryStatus: Phase10TestState;
  chaosTestStatus: Phase10TestState;
  futureProviderReadiness: Phase10TestState;
  moduleProtectionStatus: Phase10TestState;

  // Counts & Summaries
  totalChecks: number;
  passedCount: number;
  failedCount: number;
  blockedCount: number;
  reviewCount: number;
  unresolvedCount: number;
  passRatePct: number;
  totalExecutionDurationMs: number;

  // Specialized Collections
  chaosSimulations: ChaosSimulationResult[];
  registryAudits: RegistryAuditRecord[];
  checks: Phase10CheckResult[];
  
  // Guard Invariants
  invariants: {
    singleGatewayPreserved: boolean;
    osirisNonExclusive: boolean;
    zeroDirectExternalAccess: boolean;
    secretRedactionEnforced: boolean;
    crashedCentreIntegrated: boolean;
    noDuplicateInfrastructure: boolean;
  };
}
