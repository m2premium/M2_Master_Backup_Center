// src/types/m2SystemExplorerTypes.ts
// Authoritative TypeScript definitions for M2 Advanced & System Universal Inventory & Component Detail Cards
// Specification: CMD 8 — System Advanced Settings Complete Upgrade

export type SystemExplorerCategory =
  | 'All'
  | 'Modules'
  | 'Capabilities'
  | 'Functions'
  | 'Rules & Policies'
  | 'Core Services'
  | 'Integrations'
  | 'Workflows'
  | 'Configuration'
  | 'Registries'
  | 'Architecture'
  | 'Security'
  | 'Diagnostics'
  | 'Runtime'
  | 'Other'
  | 'Features'; // Kept for backward compatibility

export type SystemExplorerStatusVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral';

/**
 * Authoritative distinction between component verification & registration states
 * Requirement 2:
 * - Registered and verified
 * - Discovered but not formally registered
 * - Inactive or disabled
 * - Missing dependencies
 * - Unavailable or unverified metadata
 */
export type ComponentRegistrationStatus =
  | 'REGISTERED_AND_VERIFIED'
  | 'DISCOVERED'
  | 'INACTIVE'
  | 'MISSING_DEPENDENCIES'
  | 'METADATA_UNAVAILABLE';

export interface SystemExplorerAction {
  id: string;
  label: string;
  actionType:
    | 'NAVIGATE'
    | 'TOGGLE'
    | 'TEST'
    | 'COPY_JSON'
    | 'RESET'
    | 'TRIGGER_DIAGNOSTIC'
    | 'OPEN_DEEP_TAB'
    | 'CUSTOM';
  targetTab?: string;
  payload?: any;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  handler?: () => void | Promise<any>;
}

export interface UniversalComponentDetails {
  // Description & Responsibilities
  fullDescription?: string;
  purpose?: string;
  responsibilities?: string[];
  userFacingFunctionality?: string[];
  operationalScope?: string;

  // Status & Diagnostics
  operationalStatus?: string;
  diagnosticHealth?: 'HEALTHY' | 'DEGRADED' | 'WARNING' | 'FAULT' | 'STANDBY' | 'UNKNOWN';
  lastSuccessfulOperation?: string;
  lastError?: string;
  remediation?: string;

  // Dependencies & Services
  requiredDependencies?: string[];
  dependentComponents?: string[];
  sharedServicesUsed?: string[];
  missingOrIncompatibleDependencies?: string[];

  // Configuration
  configParams?: Record<string, any>;
  configValidationStatus?: 'VALID' | 'DEFAULT' | 'CUSTOM' | 'INVALID' | 'UNCONFIGURED';
  safeConfigurationControls?: string[];

  // Integration & Interfaces
  registeredInterfaces?: string[];
  apiEndpoints?: string[];
  serviceConnections?: string[];
  integrationHealth?: 'HEALTHY' | 'DISCONNECTED' | 'DEGRADED' | 'UNCHECKED';

  // Operations & Recovery
  supportedUserActions?: string[];
  operationHistory?: Array<{ timestamp: string; action: string; status: string }>;
  backupRecoveryInfo?: string;
  diagnosticsInfo?: string;

  // Governance & Policy
  owningServiceOrModule?: string;
  owningModuleId?: string;
  owningServiceId?: string;
  architectureLayer?: string;
  registryReference?: string;
  permissionRequirements?: string[];
  configurationReferences?: string[];
  apiContractStatus?: 'VERIFIED' | 'UNSPECIFIED' | 'INVALID' | 'METADATA_UNAVAILABLE';
  governingRule?: string;
  applicablePolicies?: string[];
  visibilityPolicyIntegration?: string;
  compatibilityRequirements?: string;
  upgradeMaintenanceInfo?: string;
  securityRole?: string;
  layer?: string;
  pathOrRoute?: string;

  // Hierarchy, Functions, Subsystems, Notes
  hierarchyPath?: string[];
  functions?: string[];
  subsystems?: string[];
  technicalNotes?: string[];
  rawItemData?: any;
  metadataUnavailableReason?: string;
}

export type GovernanceLifecycleStatus =
  | 'REGISTERED'
  | 'PENDING_INTEGRATION'
  | 'INTEGRATED'
  | 'NON_COMPLIANT'
  | 'DEGRADED'
  | 'DISABLED'
  | 'MAINTENANCE'
  | 'RETIRED';

export type ComponentHierarchyLevel =
  | 'M2_MASTER'
  | 'ARCHITECTURE'
  | 'KERNEL'
  | 'CHANNEL'
  | 'MODULE'
  | 'SUBMODULE'
  | 'SECTION'
  | 'SUBSECTION'
  | 'FUNCTION'
  | 'ACTION'
  | 'SERVICE'
  | 'API'
  | 'DEPENDENCY';

export type ComponentMetadataAvailability = 'VERIFIED' | 'PARTIAL' | 'METADATA_UNAVAILABLE';

export interface SystemExplorerObject {
  id: string;
  name: string;
  type: string;
  category: SystemExplorerCategory;
  summary: string;
  status: string;
  statusVariant: SystemExplorerStatusVariant;
  registrationStatus?: ComponentRegistrationStatus;
  parentModuleOrService?: string;
  owner?: string;
  version?: string;
  tags: string[];
  dependencies?: string[];
  dependents?: string[];
  sharedServices?: string[];
  missingDependencies?: string[];
  relatedComponents?: string[];
  metrics?: Record<string, string | number | boolean>;
  deepTabId?: string;
  // Universal Governance Metadata Extensions
  hierarchyPath?: string[];
  hierarchyLevel?: ComponentHierarchyLevel;
  owningModuleId?: string;
  owningServiceId?: string;
  architectureLayer?: string;
  registryReference?: string;
  apiContractStatus?: 'VERIFIED' | 'UNSPECIFIED' | 'INVALID' | 'METADATA_UNAVAILABLE';
  permissionRequirements?: string[];
  configurationReferences?: string[];
  governanceLifecycleStatus?: GovernanceLifecycleStatus;
  compatibilityStatus?: 'COMPATIBLE' | 'ALIAS_DRIFT' | 'MISSING_TARGET' | 'UNVERIFIED';
  healthStatus?: 'HEALTHY' | 'DEGRADED' | 'FAULT' | 'QUARANTINED' | 'MAINTENANCE' | 'UNKNOWN';
  visibilityPolicyState?: string;
  metadataAvailability?: ComponentMetadataAvailability;
  complianceScore?: number;
  details?: UniversalComponentDetails;
  supportedActions?: SystemExplorerAction[];
}

/**
 * Documented Integration Contract for Future Component Registration
 */
export interface M2ComponentRegistrationContract {
  id: string;
  displayName: string;
  componentType:
    | 'MODULE'
    | 'SUBMODULE'
    | 'SECTION'
    | 'SUBSECTION'
    | 'CAPABILITY'
    | 'FUNCTION'
    | 'ACTION'
    | 'RULE'
    | 'CORE_SERVICE'
    | 'INTEGRATION'
    | 'API_CONNECTOR'
    | 'WORKFLOW'
    | 'CONFIGURATION_GROUP'
    | 'REGISTRY'
    | 'CHANNEL'
    | 'OTHER';
  ownerOrParent: string;
  owningServiceId?: string;
  owningModuleId?: string;
  architectureLayer?: string;
  registryReference?: string;
  purpose: string;
  version?: string;
  dependencies?: string[];
  operationalCapabilities?: string[];
  apiContract?: {
    protocol?: string;
    endpoints?: string[];
    authRequired?: boolean;
  };
  permissionRequirements?: string[];
  configurationMetadata?: Record<string, any>;
  applicablePolicies?: string[];
  supportedDetailSections?: Array<'IDENTITY' | 'DESCRIPTION' | 'STATUS' | 'DEPENDENCIES' | 'CONFIGURATION' | 'INTEGRATION' | 'OPERATIONS' | 'GOVERNANCE'>;
  status?: string;
  governanceStatus?: GovernanceLifecycleStatus;
  isRegistered?: boolean;
}

// ============================================================================
// M2-ADVANCED-SYSTEM-UNIVERSAL-GOVERNANCE-001 — GOVERNED ARCHITECTURE TYPES
// ============================================================================

export type UniversalGovernanceSectionId =
  | 'A' // Global Architecture Overview
  | 'B' // Module Explorer
  | 'C' // Function & Capability Explorer
  | 'D' // Section & Subsection Explorer
  | 'E' // Module 000 / Channel 000 Explorer
  | 'F' // Service Registry Explorer
  | 'G' // Dependency Graph & Validator
  | 'H' // API & Connector Explorer
  | 'I' // Configuration Explorer
  | 'J' // Permission & Security Governance
  | 'K' // Visibility Engine Management
  | 'L' // Lifecycle & Version Management
  | 'M' // Runtime & Health Monitoring
  | 'N' // Architecture Compliance Center
  | 'O' // Diagnostic & Error Center
  | 'P' // Change History & Audit Center
  | 'Q'; // System Lock & Recovery Management

export type GovernanceAdminRole = 'SUPER_ADMIN' | 'ARCHITECT' | 'DEVELOPER' | 'OPERATOR' | 'VIEWER';

export interface GovernanceActorContext {
  actorId: string;
  role: GovernanceAdminRole;
  reason?: string;
}

export type IntegrationProtocolStepId =
  | 'DISCOVER'
  | 'REGISTER'
  | 'IDENTIFY'
  | 'ASSIGN_OWNER'
  | 'MAP_DEPENDENCIES'
  | 'VALIDATE_CONTRACTS'
  | 'VALIDATE_SECURITY'
  | 'VALIDATE_GOVERNANCE'
  | 'TEST_INTEGRATION'
  | 'APPROVE'
  | 'ACTIVATE'
  | 'MONITOR';

export interface IntegrationProtocolStepStatus {
  stepNumber: number;
  stepId: IntegrationProtocolStepId;
  label: string;
  status: 'PASSED' | 'FAILED' | 'PENDING' | 'SKIPPED';
  details: string;
}

export interface ComponentOnboardingResult {
  success: boolean;
  componentId: string;
  finalLifecycleStatus: GovernanceLifecycleStatus;
  completedSteps: IntegrationProtocolStepStatus[];
  failedStep?: IntegrationProtocolStepId;
  violations: GovernanceViolationRecord[];
  message: string;
}

export interface ServiceOwnershipEntry {
  componentId: string;
  componentName: string;
  componentType: string;
  hierarchyLevel: ComponentHierarchyLevel;
  owningModuleId: string | null;
  owningServiceId: string | null;
  registryReference: string | null;
  ownershipStatus: 'OWNED' | 'ORPHAN' | 'DUPLICATE_OWNER' | 'METADATA_UNAVAILABLE';
  conflictDetails?: string;
}

export interface DependencyEdge {
  edgeId: string;
  sourceId: string;
  targetId: string;
  rawReference: string;
  resolvedTargetId: string | null;
  resolutionStatus: 'RESOLVED' | 'ALIAS_MISMATCH' | 'MISSING_UNREGISTERED' | 'EXTERNAL_PACKAGE';
  edgeType: 'RUNTIME_DEP' | 'API_PROVIDER' | 'KERNEL_LINK' | 'CHANNEL_ROUTE';
}

export interface DependencyValidationReport {
  checkedAt: string;
  totalNodes: number;
  totalEdges: number;
  circularChains: string[][];
  orphanFunctions: string[];
  missingDependencies: Array<{ componentId: string; dependencyRef: string; reason: string }>;
  aliasMismatches: Array<{ componentId: string; declaredId: string; actualCanonicalId: string }>;
  duplicateOwnership: Array<{ key: string; owners: string[] }>;
  invalidContracts: Array<{ componentId: string; reason: string }>;
  obsoleteComponents: string[];
  kernelBoundaryLeaks: Array<{ nodeId: string; violation: string }>;
  passedValidation: boolean;
}

export interface Module000BoundaryReport {
  inspectedAt: string;
  canonicalLayerName: string;
  kernelModuleCount: number;
  globalRegistryCount: number;
  bootPhaseCount: number;
  businessLogicLeakCount: number;
  businessLogicLeakFindings: Array<{ kernelId: string; status: string; notes: string }>;
  protectedBoundaries: string[];
  allowedConsumers: string[];
  kernelModules: Array<{
    id: string;
    name: string;
    layer: string;
    status: string;
    dependencies: string[];
  }>;
  isolationCompliant: boolean;
}

export interface Channel000BoundaryReport {
  inspectedAt: string;
  channelModuleId: string;
  channelServiceName: string;
  authoritativeFatherId: string;
  activePoliciesCount: number;
  registeredChildChannels: number;
  connectedInternalAdapters: string[];
  replayProtectionActive: boolean;
  offlineSpoolQueueDepth: number;
  routingIsolationBoundaries: string[];
  distinctFromModule000: true;
  channelHealth: 'OPERATIONAL' | 'DEGRADED' | 'ISOLATED';
}

export interface GovernanceViolationRecord {
  violationId: string;
  componentId: string;
  componentName: string;
  policyCode: string;
  category:
    | 'OWNERSHIP'
    | 'CIRCULAR_DEPENDENCY'
    | 'MISSING_DEPENDENCY'
    | 'ALIAS_DRIFT'
    | 'ORPHAN_FUNCTION'
    | 'API_CONTRACT'
    | 'KERNEL_BOUNDARY'
    | 'SECURITY_RBAC'
    | 'METADATA_MISSING';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  recommendedAction: string;
  autoRepairSafe: boolean;
  requiresSuperAdminApproval: boolean;
  exceptionId?: string | null;
  detectedAt: string;
}

export interface GovernancePolicyException {
  exceptionId: string;
  version: number;
  targetComponentId: string;
  policyCode: string;
  scope: string;
  rationale: string;
  approvedBy: string;
  actorRole: GovernanceAdminRole;
  createdAt: string;
  expiresAt: string | null;
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  revokedAt?: string;
  revokedBy?: string;
}

export interface GovernanceAuditEntry {
  auditId: string;
  timestamp: string;
  actorId: string;
  actorRole: GovernanceAdminRole;
  action:
    | 'COMPONENT_REGISTERED'
    | 'ONBOARDING_REJECTED'
    | 'LIFECYCLE_UPDATED'
    | 'SAFE_AUTO_REPAIR'
    | 'REPAIR_PROPOSAL_GENERATED'
    | 'EXCEPTION_GRANTED'
    | 'EXCEPTION_REVOKED'
    | 'COMPLIANCE_AUDIT_RUN'
    | 'BOUNDARY_INSPECTED'
    | 'VISIBILITY_POLICY_SYNCED'
    | 'LOCK_OR_RECOVERY_ACTION';
  targetComponentId: string;
  outcome: 'SUCCESS' | 'DENIED' | 'FAILED';
  details: string;
}

export interface GovernanceRepairProposal {
  proposalId: string;
  violationId: string;
  componentId: string;
  repairType: 'METADATA_PROJECTION_SYNC' | 'OWNERSHIP_ASSIGNMENT' | 'DEPENDENCY_ALIAS_ALIGN' | 'CONTRACT_REGISTRATION';
  safeAutoRepairEligible: boolean;
  requiresSuperAdminApproval: boolean;
  proposedChange: string;
  status: 'PENDING' | 'APPLIED_SAFE_AUTO' | 'APPROVED_APPLIED' | 'REJECTED';
  createdAt: string;
  appliedAt?: string;
  appliedBy?: string;
}

export interface ContinuousGovernanceSnapshot {
  lastSweepAt: string;
  sweepCount: number;
  monitorActive: boolean;
  failSafeTripped: boolean;
  lastError: string | null;
  totalComponents: number;
  compliantComponents: number;
  nonCompliantComponents: number;
  compliancePercentage: number;
  openViolationsCount: number;
  criticalViolationsCount: number;
  activeExceptionsCount: number;
}

// =========================================================================
// M2-AGEE-BACKGROUND-INTEGRATION-001 — Autonomous Governance & Enforcement Engine
// =========================================================================

export type AgeeEngineStatus =
  | 'INITIALIZING'
  | 'RUNNING'
  | 'DEGRADED'
  | 'PAUSED_NON_CRITICAL'
  | 'STOPPED';

export type AgeeWorkerRole =
  | 'INTEGRITY_INSPECTOR'
  | 'POLICY_ENFORCER'
  | 'DEPENDENCY_RECONCILER'
  | 'SYNC_HEALTH_MONITOR'
  | 'REPAIR_DISPATCHER';

export type AgeeWorkerStatus = 'ACTIVE' | 'PAUSED' | 'RECOVERING' | 'FAULT' | 'STOPPED';

export interface AgeeWorkerDescriptor {
  workerId: string;
  role: AgeeWorkerRole;
  displayName: string;
  status: AgeeWorkerStatus;
  criticalSecurityProtected: boolean;
  heartbeatAt: string | null;
  lastJobCompletedAt: string | null;
  currentJobId: string | null;
  processedCount: number;
  restartedCount: number;
  consecutiveFailures: number;
  lastError: string | null;
  serviceAccountId: string;
  leastPrivilegeScopes: string[];
}

export type AgeeJobType =
  | 'LIGHTWEIGHT_HEALTH_CHECK'
  | 'DEPENDENCY_RECONCILIATION'
  | 'FULL_INTEGRITY_INSPECTION'
  | 'BACKUP_AND_LOCK_VERIFICATION'
  | 'EVENT_REACTIVE_CHECK'
  | 'SAFE_AUTO_REPAIR';

export type AgeeJobTriggerSource = 'SCHEDULED' | 'EVENT' | 'MANUAL' | 'RECOVERY';
export type AgeeJobPriority = 'CRITICAL_SECURITY' | 'STANDARD';
export type AgeeJobStatus = 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'RETRY_WAIT' | 'DEAD_LETTER';

export interface AgeeJobRecord {
  jobId: string;
  idempotencyKey: string;
  jobType: AgeeJobType;
  triggerSource: AgeeJobTriggerSource;
  priority: AgeeJobPriority;
  status: AgeeJobStatus;
  attempts: number;
  maxAttempts: number;
  nextRunAt: string;
  assignedWorkerId: string | null;
  targetComponentId?: string;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  durationMs: number | null;
  resultSummary: string | null;
  lastError: string | null;
  payload?: Record<string, unknown>;
}

export type AgeeRepairLevel =
  | 'LEVEL_1_SAFE_AUTO'
  | 'LEVEL_2_ADMIN_APPROVAL'
  | 'LEVEL_3_CRITICAL_PROTECTED';

export interface AgeeRepairActionRecord {
  repairId: string;
  executionId: string;
  workerId: string;
  repairLevel: 'LEVEL_1_SAFE_AUTO' | 'LEVEL_2_ADMIN_APPROVAL';
  actionType:
    | 'METADATA_PROJECTION_SYNC'
    | 'DERIVED_COUNTER_REBUILD'
    | 'SYNC_OUTBOX_RETRY'
    | 'STALE_LOCK_RECOVERY'
    | 'OWNERSHIP_ASSIGNMENT'
    | 'DEPENDENCY_ALIAS_ALIGN'
    | 'CONTRACT_REGISTRATION'
    | 'CONFIG_UPDATE';
  targetComponentId: string;
  reversible: boolean;
  summary: string;
  outcome: 'APPLIED' | 'APPROVED_APPLIED' | 'FAILED';
  executedAt: string;
  approvedBy?: string;
}

export interface AgeeApprovalProposal {
  proposalId: string;
  violationId: string;
  componentId: string;
  repairLevel: 'LEVEL_2_ADMIN_APPROVAL';
  changeCategory:
    | 'OWNERSHIP_ASSIGNMENT'
    | 'DEPENDENCY_ALIAS_ALIGN'
    | 'CONTRACT_REGISTRATION'
    | 'MODULE_INTEGRATION_CHANGE'
    | 'CONFIGURATION_CHANGE'
    | 'PERMISSION_POLICY_CHANGE';
  proposedChange: string;
  rationale: string;
  requiresSuperAdminApproval: true;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  detectedByWorkerId: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNotes?: string;
}

export interface AgeeCriticalAlertRecord {
  alertId: string;
  severity: 'CRITICAL' | 'HIGH';
  operation: string;
  targetComponentId: string;
  actorId: string;
  reasonCode: string;
  message: string;
  blocked: boolean;
  timestamp: string;
}

export interface AgeeExecutionAuditRecord {
  auditId: string;
  executionId: string;
  workerId: string;
  workerRole: AgeeWorkerRole | 'ENGINE_SUPERVISOR' | 'SECURITY_GUARD';
  actionType: string;
  targetComponent: string;
  authContext: string;
  repairLevel?: AgeeRepairLevel;
  timestamp: string;
  result: 'SUCCESS' | 'DENIED' | 'FAILED' | 'RECOVERED' | 'QUEUED_FOR_APPROVAL';
  errorDetails: string | null;
}

export interface AgeeScheduleConfig {
  lightweightHealthIntervalMs: number;
  dependencyReconcileIntervalMs: number;
  fullIntegrityIntervalMs: number;
  backupVerifyIntervalMs: number;
  maxConcurrentWorkers: number;
  maxJobRetries: number;
  retryBackoffBaseMs: number;
  maxSweepDurationBudgetMs: number;
  nonCriticalPaused: boolean;
}

export interface AgeeResourceMetrics {
  rssMb: number;
  heapUsedMb: number;
  heapTotalMb: number;
  lastSweepDurationMs: number;
  avgSweepDurationMs: number;
  queueDepth: number;
  deadLetterDepth: number;
  throttledExecutions: number;
  uptimeSeconds: number;
}

export interface AgeeDashboardOverview {
  engineId: string;
  engineName: string;
  engineStatus: AgeeEngineStatus;
  criticalSecurityActive: true;
  activatedAt: string | null;
  startedAt: string | null;
  architectureLockStatus: string;
  registryIntegrityValid: boolean;
  synchronizationHealth: 'HEALTHY' | 'DEGRADED' | 'CRITICAL';
  lastSuccessfulIntegrityInspection: string | null;
  componentsInspected: number;
  compliantComponents: number;
  nonCompliantComponents: number;
  criticalViolations: number;
  pendingApprovalsCount: number;
  automaticRepairsCount: number;
  failedJobsCount: number;
  deadLetterJobsCount: number;
  recoveryRestartCount: number;
  activePolicies: Array<{
    policyId: string;
    name: string;
    enforcementMode: 'ENFORCING' | 'CRITICAL_LOCKED';
    criticalNonPauseable: boolean;
  }>;
  workers: AgeeWorkerDescriptor[];
  scheduleConfig: AgeeScheduleConfig;
  resourceUsage: AgeeResourceMetrics;
  pendingApprovals: AgeeApprovalProposal[];
  recentRepairs: AgeeRepairActionRecord[];
  recentAlerts: AgeeCriticalAlertRecord[];
  deadLetterJobs: AgeeJobRecord[];
  activeJobs: AgeeJobRecord[];
  recentExecutions: AgeeExecutionAuditRecord[];
  derivedCounters: {
    part1InternalAppsCount: number;
    part2TotalAppsCount: number;
    openOutboxEvents: number;
    lastCounterSyncAt: string | null;
  };
}

export interface PersistedAgeeState {
  schemaVersion: '1.0.0';
  activatedAt: string | null;
  recoveryRestartCount: number;
  lastSuccessfulIntegrityInspection: string | null;
  scheduleConfig: AgeeScheduleConfig;
  workers: Record<string, AgeeWorkerDescriptor>;
  jobs: AgeeJobRecord[];
  deadLetterQueue: AgeeJobRecord[];
  approvals: AgeeApprovalProposal[];
  repairs: AgeeRepairActionRecord[];
  alerts: AgeeCriticalAlertRecord[];
  auditLedger: AgeeExecutionAuditRecord[];
  derivedCounters: {
    part1InternalAppsCount: number;
    part2TotalAppsCount: number;
    openOutboxEvents: number;
    lastCounterSyncAt: string | null;
    componentsInspected: number;
    compliantComponents: number;
    nonCompliantComponents: number;
    criticalViolations: number;
  };
}


