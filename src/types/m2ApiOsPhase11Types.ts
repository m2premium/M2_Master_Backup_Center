// src/types/m2ApiOsPhase11Types.ts
/**
 * ============================================================================
 * M2 UNIVERSAL API OPERATING SYSTEM (API-OS)
 * PHASE 11: UNIVERSAL API-OS FINAL ARCHITECTURE FREEZE TYPES
 * 
 * Defines authoritative data structures, contracts, 20-component freeze records,
 * 12-step simulated future provider test schemas, registry integrity audit models,
 * and the final Architecture Freeze Report format.
 * ============================================================================
 */

export type Phase11FrozenComponentKey =
  | 'API_KERNEL'
  | 'API_REGISTRY'
  | 'PROVIDER_REGISTRY'
  | 'CAPABILITY_REGISTRY'
  | 'MODULE_ACCESS_GATEWAY'
  | 'UNIVERSAL_API_CONNECTION_ENGINE'
  | 'UNIVERSAL_ADAPTER_ENGINE'
  | 'API_ALLOCATION_REGISTRY'
  | 'ALLOCATION_GUARD'
  | 'AUTH_HOOKS'
  | 'CREDENTIAL_VAULT'
  | 'NORMALIZATION_LAYER'
  | 'CACHE_LAYER'
  | 'RATE_LIMIT_CONTROL'
  | 'HEALTH_MONITORING'
  | 'FALLBACK_FAILOVER'
  | 'VERSION_COMPATIBILITY_MANAGER'
  | 'AUDIT_LAYER'
  | 'API_LIFECYCLE_MANAGER'
  | 'BACKUP_RECOVERY_INTEGRATION';

export type Phase11TestState = 'PASS' | 'FAIL' | 'BLOCKED' | 'REVIEW' | 'UNRESOLVED';

export interface Phase11FrozenComponentRecord {
  number: number;
  key: Phase11FrozenComponentKey;
  name: string;
  sourceFile: string;
  frozenVersion: string;
  sha256Hash: string;
  status: 'FROZEN_VERIFIED' | 'REVIEW' | 'BLOCKED';
  evidenceLog: string[];
  responsibilities: string[];
}

export type FutureProviderPipelineStepKey =
  | 'DISCOVER'
  | 'VERIFY'
  | 'REGISTER'
  | 'CLASSIFY'
  | 'CAPABILITY_DISCOVERY'
  | 'MODULE_FUNCTION_MATCH'
  | 'SECURITY'
  | 'AUTHORIZE'
  | 'ALLOCATE'
  | 'TEST'
  | 'ACTIVATE'
  | 'MONITOR';

export interface FutureProviderSimulationStepResult {
  stepNumber: number;
  stepKey: FutureProviderPipelineStepKey;
  name: string;
  status: Phase11TestState;
  evidence: string;
  durationMs: number;
  invariantsVerified: string[];
}

export interface FutureProviderSimulationReport {
  simulationId: string;
  providerId: string;
  providerName: string;
  simulationMode: 'DRY_RUN_SYNTHETIC';
  timestamp: string;
  steps: FutureProviderSimulationStepResult[];
  allStepsPassed: boolean;
  moduleLogicRewritten: boolean; // Must be false!
  osirisRemainsProviderOne: boolean; // Must be true!
  osirisNonExclusive: boolean; // Must be true!
  durationMs: number;
}

export interface ModuleDiscoveryRuleCheck {
  providerApi: string;
  capabilityProvided: string;
  targetModuleId: string;
  targetFunctionName: string;
  modulePermissionAllowed: boolean;
  allocationValid: boolean;
  verdict: 'APPROVE' | 'BLOCK' | 'REVIEW';
  certaintyScorePct: number;
  reason: string;
}

export interface Phase11RegistryAuditRecord {
  registryName: string;
  totalEntries: number;
  duplicatesFound: number;
  orphansFound: number;
  staleAllocationsFound: number;
  brokenReferencesFound: number;
  verdict: 'PASS' | 'REVIEW' | 'BLOCKED';
  details: string[];
}

export interface Phase11ArchitectureFreezeReport {
  reportId: string;
  phase: 'PHASE_11_UNIVERSAL_API_OS_FINAL_ARCHITECTURE_FREEZE';
  environment: 'DEVELOPMENT/ALPHA';
  timestamp: string;
  suiteTitle: string;
  finalStatusText: 'M2 UNIVERSAL API-OS ARCHITECTURE FROZEN: ALPHA READY FOR MODULE CAPABILITY INTEGRATION' | 'FREEZE_BLOCKED';
  isFrozen: boolean;
  nextActivityInstruction: 'MODULE CAPABILITY INTEGRATION using the frozen API-OS architecture';

  // 20 Authoritative Frozen Components
  frozenComponents: Phase11FrozenComponentRecord[];
  all20ComponentsFrozen: boolean;

  // 12-Step Future Provider Simulation
  futureProviderSimulation: FutureProviderSimulationReport;

  // Module Discovery Rule Verification
  discoveryRuleChecks: ModuleDiscoveryRuleCheck[];

  // Multi-Provider Rules & Independence
  providerIndependence: {
    osirisProviderNumber: 1;
    osirisMandatory: false;
    osirisExclusive: false;
    multiCompatibleProvidersPerCapabilitySupported: boolean;
    multiCapabilitiesPerModuleSupported: boolean;
    providerReplacementRequiresModuleRewrite: false;
  };

  // Registry Integrity Audit
  registryAudits: Phase11RegistryAuditRecord[];
  registryIntegrityPassed: boolean;

  // Security Verification
  securityInvariants: {
    modulesCannotBypassApiOs: boolean;
    modulesCannotAccessCredentialsDirectly: boolean;
    modulesCannotCallProtectedApisDirectly: boolean;
    allocationGuardMandatory: boolean;
    authorizationEnforced: boolean;
    secretsRedactedInOrdinaryLogsAndUI: boolean;
  };

  // Gateway Verification
  gatewayInvariants: {
    domainPreserved: 'api.m2master.com';
    singleUnifiedGatewayPreserved: boolean;
    secondaryGatewayCreated: false;
    wafTlsZeroTrustPreserved: boolean;
    reverseProxyRoutingPreserved: boolean;
    serviceIsolationPreserved: boolean;
  };

  // Self-Healing Verification
  selfHealingInvariants: {
    bootstrapIntegrated: boolean;
    selfHealingIntegrated: boolean;
    crashedCentreIntegrated: boolean;
    backupRecoveryIntegrated: boolean;
    apiOsFailureIsolatedFromOtherModules: boolean;
  };

  // Final Evaluation
  passedChecksCount: number;
  failedChecksCount: number;
  blockedChecksCount: number;
  reviewChecksCount: number;
  totalExecutionDurationMs: number;
}
