// src/types/m2CrashedCentreTypes.ts
// Authoritative M2 Crashed Centre Type Definitions
// Central Failure Identification, Tracking, Classification & Self-Healing Telemetry

export type M2ComponentLevel =
  | 'MODULE'
  | 'SECTION'
  | 'SUBSECTION'
  | 'FEATURE'
  | 'FUNCTION'
  | 'ROUTE'
  | 'DEPENDENCY'
  | 'API'
  | 'SERVICE';

export type M2ProblemSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'FATAL';

export type M2RecoveryStatus =
  | 'DETECTED'
  | 'ISOLATING'
  | 'VALIDATING'
  | 'RECOVERING'
  | 'RESTARTING'
  | 'AUTHENTICATION REQUIRED'
  | 'BOOTSTRAPPING'
  | 'SAFE MODE'
  | 'RECOVERED'
  | 'QUARANTINED'
  | 'FAILED'
  | 'ANALYZING'
  | 'ISOLATED'
  | 'RECOVERY FAILED'
  | 'REQUIRES ATTENTION';

export interface M2SafeRecoveryModeState {
  isActive: boolean;
  activatedAt?: string;
  activationReason?: string;
  allowedModules: string[];
  quarantinedCount: number;
  coreHealthPassed: boolean;
  registryPassed: boolean;
  dependencyPassed: boolean;
  securityPassed: boolean;
  recoveryStatePassed: boolean;
}

export interface M2CrashLoopRecord {
  componentId: string;
  timestamps: number[];
  recoveryAttempts: number;
  quarantined: boolean;
  patternDetected: boolean;
}

export type AuthoritativeFailureClassification =
  | 'MODULE_FAILURE'
  | 'ROUTING_FAILURE'
  | 'REGISTRY_FAILURE'
  | 'SHARED_RENDERER_FAILURE'
  | 'PERMISSION_FAILURE';

export type M2FailureCategory =
  | AuthoritativeFailureClassification
  | 'RENDER_EXCEPTION'
  | 'NETWORK_FAILURE'
  | 'API_TIMEOUT'
  | 'HARDWARE_DISCONNECT'
  | 'STATE_CORRUPTION'
  | 'UNHANDLED_PROMISE'
  | 'CIRCULAR_DEPENDENCY'
  | 'RESOURCE_EXHAUSTION'
  | 'PERMISSION_DENIED'
  | 'HEAVY_MODULE_CRASH'
  | 'INTEGRATION_FAULT'
  | 'MEMORY_LEAK_SPIKE';

export interface M2CrashHistoryEvent {
  id: string;
  problemId: string;
  timestamp: string;
  componentId: string;
  componentType: M2ComponentLevel;
  parentModule: string;
  severity: M2ProblemSeverity;
  status: M2RecoveryStatus;
  recoveryResult: string;
  details: string;
  actionTaken: string;
  occurredAtMillis: number;
}

export interface M2QuarantineRecord {
  id: string;
  componentId: string;
  componentName: string;
  componentType: M2ComponentLevel;
  parentModule: string;
  quarantinedAt: string;
  reason: string;
  crashLoopCount: number;
  unquarantineApprovedBy?: string;
  autoReopenPrevented: boolean;
  isolationScope: 'FULL_MODULE' | 'SUBSYSTEM_ONLY' | 'ROUTE_ONLY' | 'PERIPHERAL_ONLY';
}

export interface M2RecommendedAction {
  id: string;
  title: string;
  riskLevel: 'SAFE' | 'MEDIUM' | 'HIGH_RISK_MANUAL_ONLY';
  description: string;
  requiresAdminApproval: boolean;
  autoExecutable: boolean;
  executionCategory: 'RELOAD_SAFE_STATE' | 'PURGE_CORRUPT_CACHE' | 'RESET_PERIPHERAL' | 'ROLLBACK_CONFIG' | 'ISOLATE_ROUTE';
}

export interface M2CrashAiAnalysis {
  problemId: string;
  analyzedAt: string;
  summary: string;
  probableCauses: string[];
  correlatedFailures: string[];
  affectedDependencies: string[];
  recommendedActions: M2RecommendedAction[];
  confidenceScore: number;
  safetyRestrictionsApplied: boolean;
}

export interface M2ProblemRecord {
  problemId: string;
  componentId: string;
  componentName: string;
  componentType: M2ComponentLevel;
  parentModule: string;
  section: string;
  subsection: string;
  functionName: string;
  route: string;
  severity: M2ProblemSeverity;
  status: M2RecoveryStatus;
  crashCount: number;
  firstDetected: string;
  lastDetected: string;
  recoveryAttempts: number;
  recoveryResult: string;
  quarantineStatus: boolean;
  errorMessage: string;
  sanitizedStackTrace: string;
  failureCategory: M2FailureCategory;
  relatedDependencies: string[];
  currentState: string;
  isIsolated: boolean;
  recoveryActionTaken: string;
  history: M2CrashHistoryEvent[];
  aiAnalysis?: M2CrashAiAnalysis;
}

export interface M2CrashedCentreAuditRecord {
  id: string;
  timestamp: string;
  action: 'PROBLEM_CREATED' | 'PROBLEM_UPDATED' | 'RECOVERY_ATTEMPTED' | 'RECOVERY_RESULT' | 'QUARANTINE_APPLIED' | 'QUARANTINE_RELEASED' | 'MANUAL_INTERVENTION' | 'AI_ANALYSIS_EXECUTED' | 'CRASH_LOOP_BLOCKED';
  problemId: string;
  componentId: string;
  performedBy: string;
  details: string;
  status: 'SUCCESS' | 'WARNING' | 'CRITICAL';
}

export interface M2CrashedCentreStats {
  totalProblems: number;
  activeProblems: number;
  criticalProblems: number;
  recovered: number;
  quarantined: number;
  recoveryFailed: number;
  recoverySuccessRate: number;
  lastUpdated: string;
}

export interface M2CrashedCentreFilterState {
  searchQuery: string;
  selectedModule: string;
  selectedSeverity: string;
  selectedStatus: string;
  selectedComponentType: string;
  dateRange: 'ALL' | '1H' | '24H' | '7D' | '30D';
}

export type CrashedCentreSectionTab =
  | 'DASHBOARD'
  | 'INTELLIGENT_RECOVERY'
  | 'AFFECTED_ITEMS'
  | 'PROBLEM_CARDS'
  | 'RECOVERY_STATUS'
  | 'QUARANTINED'
  | 'CRASH_HISTORY'
  | 'AI_ANALYSIS'
  | 'DEVICE_REPAIR_SENTINEL'
  | 'SIMULATOR'
  | 'AUDIT_LEDGER'
  | 'TEST_SUITE';

// =========================================================================
// M2-CRASH-ALPHA-INTELLIGENT-RECOVERY-001 — Universal Failure Detection,
// Alpha Root-Cause & Repair Advisory, Pre-Recovery Checkpoints & Verification
// =========================================================================

export type MonitoringScopeDomain =
  | 'A_MODULES_SUBMODULES'
  | 'B_FUNCTIONS_CAPABILITIES'
  | 'C_SECTIONS_SUBSECTIONS'
  | 'D_ARCHITECTURE_LAYERS'
  | 'E_MODULE000_CHANNEL000'
  | 'F_ENGINES_WORKERS'
  | 'G_BACKEND_SERVICES'
  | 'H_APIS_ENDPOINTS'
  | 'I_DATABASE_QUERIES'
  | 'J_AUTH_AUTHZ'
  | 'K_EVENT_BUS_COMM'
  | 'L_SYNC_ENGINES'
  | 'M_JOBS_QUEUES'
  | 'N_EXTERNAL_CONNECTORS'
  | 'O_APP_LIFECYCLE'
  | 'P_REGISTRY_CONFIG'
  | 'Q_RESOURCE_MANAGEMENT'
  | 'R_UPDATE_BACKUP_RECOVERY';

export type GenuineFailureType =
  | 'RUNTIME_EXCEPTION'
  | 'UNHANDLED_PROMISE'
  | 'APPLICATION_CRASH'
  | 'SERVICE_TERMINATION'
  | 'WORKER_FAILURE'
  | 'API_TIMEOUT'
  | 'HTTP_ERROR'
  | 'DB_CONNECTION_FAILURE'
  | 'DB_QUERY_FAILURE'
  | 'DEADLOCK'
  | 'MEMORY_EXHAUSTION'
  | 'CPU_SATURATION'
  | 'RESOURCE_EXHAUSTION'
  | 'EVENT_PROCESSING_FAILURE'
  | 'SYNC_FAILURE'
  | 'BROKEN_DEPENDENCY'
  | 'AUTH_SERVICE_FAILURE'
  | 'PERMISSION_VIOLATION'
  | 'INVALID_CONFIGURATION'
  | 'MODULE_COMM_FAILURE'
  | 'INFINITE_LOOP_TIMEOUT'
  | 'UNRESPONSIVE_SERVICE'
  | 'UNEXPECTED_TERMINATION';

export type SignalNoiseDisposition =
  | 'GENUINE_CRASH'
  | 'IGNORED_CLIENT_VALIDATION'
  | 'IGNORED_EXPECTED_AUTH_REJECTION'
  | 'TRANSIENT_JITTER_WATCHING';

export type CrashSeverityLevel =
  | 'LEVEL_1_LOW'
  | 'LEVEL_2_MODERATE'
  | 'LEVEL_3_HIGH'
  | 'LEVEL_4_CRITICAL'
  | 'LEVEL_5_SYSTEM_EMERGENCY';

export type CrashLifecycleStatus =
  | 'DETECTED'
  | 'INVESTIGATING'
  | 'REPAIR_PROPOSED'
  | 'AWAITING_APPROVAL'
  | 'RECOVERING'
  | 'RECOVERED'
  | 'RECOVERY_FAILED'
  | 'MONITORING'
  | 'CLOSED';

export type RecoveryPipelineStage =
  | 'DETECT'
  | 'CLASSIFY'
  | 'DIAGNOSE'
  | 'REQUEST_ALPHA_ANALYSIS'
  | 'RECEIVE_REPAIR_PLAN'
  | 'ASSESS_RISK'
  | 'AUTHORIZE'
  | 'BACKUP'
  | 'EXECUTE_RECOVERY'
  | 'VERIFY'
  | 'RECORD'
  | 'MONITOR';

export type RecoveryPermissionLevel =
  | 'LEVEL_A_SAFE_AUTO'
  | 'LEVEL_B_CONTROLLED'
  | 'LEVEL_C_CRITICAL';

export interface CrashMonitoringProfile {
  componentId: string;
  componentName: string;
  domain: MonitoringScopeDomain;
  owningModuleId: string;
  owningServiceId: string;
  registered: boolean;
  monitoringStatus:
    | 'MONITORED_HEALTHY'
    | 'MONITORED_DEGRADED'
    | 'MONITORED_CRITICAL'
    | 'NOT_MONITORED_UNREGISTERED';
  lastHeartbeatAt: string | null;
  lastCheckedAt: string;
  healthLatencyMs: number;
  errorRatePct: number;
  dependencies: string[];
  dependents: string[];
}

export interface AlphaDiagnosticPackage {
  packageId: string;
  incidentId: string;
  generatedAt: string;
  componentId: string;
  moduleName: string;
  functionOrServiceName: string;
  failureCategory: GenuineFailureType;
  severityLevel: CrashSeverityLevel;
  redactedErrorLogs: string[];
  sanitizedStackTrace: string | null;
  executionHistory: string[];
  componentMetadata: {
    registered: boolean;
    domain: MonitoringScopeDomain;
    owningModuleId: string;
    owningServiceId: string;
    architectureLayer?: string;
  };
  dependencyInfo: {
    dependencies: string[];
    dependents: string[];
    brokenDependencies: string[];
  };
  recentConfigChanges: string[];
  recentUpdates: string[];
  healthMetrics: {
    heapUsedMb: number;
    rssMb: number;
    activeIncidentsCount: number;
    componentErrorCount: number;
  };
  previousSimilarIncidents: string[];
  evidenceCompleteness: 'SUFFICIENT' | 'PARTIAL_INSUFFICIENT';
}

export interface AlphaAlternativeStrategy {
  strategyId: string;
  title: string;
  permissionLevel: RecoveryPermissionLevel;
  riskScore: number;
  reversible: boolean;
  summary: string;
  tradeoffs: string;
}

export interface AlphaIntelligentRepairPlan {
  planId: string;
  incidentId: string;
  packageId: string;
  generatedAt: string;
  analyzedBy: 'M2-ALPHA-AI';
  evidenceCompleteness: 'SUFFICIENT' | 'PARTIAL_INSUFFICIENT';
  missingDiagnosticsRequested: string[];
  whatFailed: string;
  whereOriginated: string;
  whyHappened: string;
  contributingDependencies: string[];
  affectedModules: string[];
  isolationScope: 'ISOLATED' | 'SYSTEMIC';
  incidentSummary: string;
  confirmedRootCauses: string[];
  suspectedRootCauses: string[];
  supportingEvidence: string[];
  affectedComponents: string[];
  recommendedRepair: string;
  alternativeRepairMethods: AlphaAlternativeStrategy[];
  requiredFilesOrServices: string[];
  stepByStepRepairInstructions: string[];
  dependenciesAndPrerequisites: string[];
  expectedResult: string;
  potentialRisks: string[];
  rollbackStrategy: string;
  verificationTests: string[];
  preventionRecommendations: string[];
  permissionLevel: RecoveryPermissionLevel;
  requiresAdminApproval: boolean;
  estimatedRiskScore: number;
}

export interface PreRecoveryCheckpoint {
  checkpointId: string;
  incidentId: string;
  componentId: string;
  capturedAt: string;
  backupVaultRef: string;
  configVersionSnapshot: Record<string, unknown>;
  dependentServicesSnapshot: string[];
  potentialDataLossAssessment: 'NONE' | 'LOW_REVERSIBLE' | 'HIGH_REQUIRES_BACKUP';
  rollbackInstructions: string;
  verifiedValid: boolean;
  rolledBackAt?: string;
  rolledBackBy?: string;
}

export interface RecoveryVerificationReport {
  verificationId: string;
  incidentId: string;
  verifiedAt: string;
  passed: boolean;
  checks: {
    serviceAvailability: boolean;
    endpointResponses: boolean;
    workerExecution: boolean;
    databaseConnectivity: boolean;
    dataIntegrity: boolean;
    moduleFunctionality: boolean;
    dependencyHealth: boolean;
    eventProcessing: boolean;
    syncStatus: boolean;
    errorRecurrenceClear: boolean;
  };
  failureReasons: string[];
  reopenedForAlpha: boolean;
}

export interface CrossModuleImpactReport {
  owningModuleId: string;
  dependentFunctions: string[];
  dependentServices: string[];
  affectedModules: string[];
  part1DataAffected: boolean;
  part2DataAffected: boolean;
  sharedRegistryAffected: boolean;
  globalCommAffected: boolean;
  backgroundWorkersAffected: string[];
  gracefulDegradationApplied: boolean;
  isolationSummary: string;
}

export interface CrashIncidentRecord {
  incidentId: string;
  correlationId: string;
  componentId: string;
  moduleName: string;
  functionOrServiceName: string;
  domain: MonitoringScopeDomain;
  failureCategory: GenuineFailureType;
  severityLevel: CrashSeverityLevel;
  detectionTimestamp: string;
  lastUpdatedAt: string;
  occurrenceCount: number;
  errorMessage: string;
  stackTrace: string | null;
  relatedDependencies: string[];
  impactedModules: string[];
  currentSystemState: string;
  recoveryStatus: CrashLifecycleStatus;
  pipelineStage: RecoveryPipelineStage;
  permissionLevel: RecoveryPermissionLevel;
  recoveryActionType: string;
  impactReport: CrossModuleImpactReport;
  diagnosticPackage?: AlphaDiagnosticPackage;
  alphaRepairPlan?: AlphaIntelligentRepairPlan;
  checkpoint?: PreRecoveryCheckpoint;
  verificationReport?: RecoveryVerificationReport;
  approvedBy?: string;
  approvedAt?: string;
  timeline: Array<{
    timestamp: string;
    stage: RecoveryPipelineStage;
    actor: string;
    message: string;
  }>;
}

export interface FailurePatternInsight {
  patternId: string;
  patternType:
    | 'RECURRING_CRASH'
    | 'UNSTABLE_DEPENDENCY'
    | 'RESOURCE_TREND'
    | 'CONFIG_DRIFT'
    | 'REPEATED_API_ERROR'
    | 'UNHEALTHY_WORKER'
    | 'CONTRACT_VIOLATION';
  targetComponentId: string;
  occurrences: number;
  severity: CrashSeverityLevel;
  detectedAt: string;
  summary: string;
}

export interface PreventionRecommendation {
  recommendationId: string;
  patternId: string;
  targetComponentId: string;
  title: string;
  recommendedChange: string;
  rationale: string;
  permissionLevel: RecoveryPermissionLevel;
  status: 'PROPOSED' | 'APPROVED_APPLIED' | 'REJECTED';
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface AlphaIncidentKnowledgeRecord {
  knowledgeId: string;
  incidentId: string;
  componentId: string;
  failureCategory: GenuineFailureType;
  rootCauseSummary: string;
  verifiedResolution: string;
  preventionSummary: string;
  learnedAt: string;
  weightTrainingProhibited: true;
  redacted: true;
}

export interface CrashRecoveryAuditRecord {
  auditId: string;
  timestamp: string;
  incidentId: string;
  componentId: string;
  actorId: string;
  actorRole: string;
  action: string;
  permissionLevel?: RecoveryPermissionLevel;
  outcome: 'SUCCESS' | 'DENIED' | 'FAILED' | 'RECOVERED' | 'ROLLED_BACK';
  details: string;
}

export interface CrashRecoveryWorkerJob {
  jobId: string;
  idempotencyKey: string;
  jobType:
    | 'UNIVERSAL_HEALTH_SWEEP'
    | 'ALPHA_INCIDENT_DIAGNOSIS'
    | 'RECOVERY_EXECUTION_AND_VERIFY'
    | 'PREVENTION_PATTERN_SCAN';
  incidentId?: string;
  status: 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'RETRY_WAIT' | 'DEAD_LETTER';
  attempts: number;
  maxAttempts: number;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  lastError: string | null;
}

export interface PersistedCrashAlphaState {
  schemaVersion: '1.0.0';
  lastSweepAt: string | null;
  recoveryRestartCount: number;
  monitoringProfiles: CrashMonitoringProfile[];
  incidents: CrashIncidentRecord[];
  checkpoints: PreRecoveryCheckpoint[];
  patterns: FailurePatternInsight[];
  preventionRecommendations: PreventionRecommendation[];
  alphaKnowledgeBase: AlphaIncidentKnowledgeRecord[];
  jobs: CrashRecoveryWorkerJob[];
  auditLedger: CrashRecoveryAuditRecord[];
  ignoredNoiseCount: number;
}

export interface CrashAlphaDashboardOverview {
  engineStatus: 'RUNNING' | 'STOPPED' | 'DEGRADED';
  crashAuthorityId: string;
  alphaAdvisorId: string;
  lastSweepAt: string | null;
  recoveryRestartCount: number;
  globalHealthScore: number;
  totalMonitoredComponents: number;
  healthyComponentsCount: number;
  degradedComponentsCount: number;
  criticalComponentsCount: number;
  unregisteredSkippedCount: number;
  activeIncidentsCount: number;
  criticalOrEmergencyCount: number;
  awaitingApprovalCount: number;
  recoveredCount: number;
  recoveryFailedCount: number;
  ignoredNoiseCount: number;
  domainCoverage: Array<{
    domain: MonitoringScopeDomain;
    monitored: number;
    healthy: number;
    degraded: number;
  }>;
  monitoringProfiles: CrashMonitoringProfile[];
  incidents: CrashIncidentRecord[];
  patterns: FailurePatternInsight[];
  preventionRecommendations: PreventionRecommendation[];
  alphaKnowledgeBase: AlphaIncidentKnowledgeRecord[];
  auditLedger: CrashRecoveryAuditRecord[];
  resourceUsage: {
    heapUsedMb: number;
    rssMb: number;
    lastSweepDurationMs: number;
    activeWorkers: number;
    queueDepth: number;
  };
}

