// src/types/m2AuthoritativeRegistryTypes.ts
// Authoritative Type Definitions for M2 Master Global Real Module Registration & Navigation Rule

import {
  M2ModuleVisibilityConfig,
  M2IdentityMigrationRecord,
} from './m2VisibilityTypes';

export type ModuleLifecycleStatus =
  | 'ACTIVE'
  | 'READY'
  | 'REGISTERED'
  | 'INSTALLING'
  | 'MAINTENANCE'
  | 'FROZEN'
  | 'DEPRECATED';

export type ModuleClassification =
  | 'REAL'       // Official Real M2 Application Module (Visible in Dashboard -> All Real Modules)
  | 'FEATURE'    // Official Feature Module (Visible in Dashboard -> All Real Modules)
  | 'SYSTEM'     // Internal System Kernel/Engine (Masked from standard module navigation)
  | 'INTERNAL';   // Underground Governance / PBF Foundation (Masked from standard module navigation)

export type ModuleNavGroup =
  | 'CORE'
  | 'BUILD'
  | 'INTELLIGENCE'
  | 'SECURITY'
  | 'FINANCE'
  | 'SERVICES';

export type AuthoritativeRole =
  | 'SUPER_ADMIN'
  | 'ARCHITECT'
  | 'DEVELOPER'
  | 'OPERATOR'
  | 'VIEWER';

export interface ModuleRegistryMetadata {
  registeredAt: string;
  registrationSequence: number;
  authoritativeTier: 'CORE_PLATFORM' | 'DEV_WORKSPACE' | 'INTELLIGENCE' | 'SECURITY' | 'FINANCE' | 'FOUNDATION';
  classification: ModuleClassification;
  checksumSha256: string;
  isGlobalDashboard: boolean;
  author: string;
  registrationRuleApplied: boolean;
  governingRule: string;
}

export interface ModuleNavigationMetadata {
  targetTab: string;
  label: string;
  iconName: string;
  navGroup: ModuleNavGroup;
  navPlacement: string;
  order: number;
  badge: string;
  showInAllRealModulesNav: boolean;
  visibleInNavbar: boolean;
}

export interface ModulePermissionMetadata {
  requiredRole: AuthoritativeRole;
  minTier: number; // 1 to 4
  authRequired: boolean;
  permissions: string[];
  zeroTrustEnforced: boolean;
}

export interface ModuleIntegrationMetadata {
  apiEndpoints: string[];
  dependencies: string[];
  providesHooks: string[];
  telemetryEnabled: boolean;
  fatherSyncCompatible: boolean;
  cveClassification: string;
  healthPollerIntervalSeconds: number;
}

export interface ModuleOwnedCommand {
  cmdId: string;
  cmdName: string;
  sections: {
    sectionId: string;
    sectionName: string;
    subsections: string[];
    functions: string[];
  }[];
}

export interface ModuleHealthStatus {
  healthPercent: number;
  operationalStatus: 'OPERATIONAL' | 'DEGRADED' | 'STANDBY' | 'MAINTENANCE' | 'OFFLINE';
  lastChecked: string;
  latencyMs?: number;
  message?: string;
  telemetryState?: 'CONNECTED' | 'NOT CONNECTED' | 'SIMULATION' | 'UNVERIFIED';
}

export interface ModuleBuildIdentity {
  buildNumber: string;
  gitCommit: string;
  releaseChannel: 'CANARY' | 'ALPHA' | 'BETA' | 'STABLE' | 'LTS';
}

export interface ModuleErrorRecoveryState {
  hasActiveError: boolean;
  lastError?: string;
  recoveryState: 'IDLE' | 'RECOVERING' | 'STABILIZED' | 'FAILED';
  recoveryAction: string;
}

export interface ModuleAcademyInfo {
  subjectId: string;
  lessonId: string;
  certifiedTier: 'TIER_1_BASIC' | 'TIER_2_INTERMEDIATE' | 'TIER_3_ADVANCED' | 'TIER_4_PRO';
  documentationUrl: string;
  whatItDoes?: string;
  whyImportant?: string;
  importanceSummary?: string;
  majorFunctions?: string[];
  whenToUse?: string;
}

export interface ModuleAuditIntegration {
  auditLogCategory: string;
  lastAuditTimestamp: string;
  complianceScore: number;
  verifiedIntegrityHash: string;
}

export interface AuthoritativeRealModule {
  id: string; // Unique Module ID e.g. MOD-DASH, MOD-M2-CYBER, MOD-M2-TRADING
  name: string; // Human-readable Name e.g. M2 Cybersecurity Real Module
  version: string; // SemVer e.g. 1.0.0
  status: ModuleLifecycleStatus;
  maturity?: 'CONCEPT' | 'ALPHA' | 'BETA' | 'RC' | 'GA' | 'ENTERPRISE';
  lifecycleStage?: 'DISCOVERY' | 'DESIGN' | 'DEVELOPMENT' | 'STAGING' | 'PRODUCTION' | 'MAINTENANCE' | 'DEPRECATED';
  operationalStatus?: 'OPERATIONAL' | 'DEGRADED' | 'STANDBY' | 'MAINTENANCE' | 'OFFLINE' | 'FAULT';
  description: string;
  registry: ModuleRegistryMetadata;
  navigation: ModuleNavigationMetadata;
  permissions: ModulePermissionMetadata;
  integration: ModuleIntegrationMetadata;
  dependencies?: string[];
  ownedCmds: ModuleOwnedCommand[];
  // Independent Module Rule (Serial 001) Extensions
  healthStatus?: ModuleHealthStatus;
  buildIdentity?: ModuleBuildIdentity;
  errorRecovery?: ModuleErrorRecoveryState;
  academyInfo?: ModuleAcademyInfo;
  auditIntegration?: ModuleAuditIntegration;
  // Module Identity & Global Visibility Engine V1.0 Extensions
  aliases?: string[];
  idAliases?: string[];
  routeAliases?: string[];
  previousNames?: string[];
  parentId?: string | null;
  childModuleIds?: string[];
  visibilityConfig?: M2ModuleVisibilityConfig;
  migrationHistory?: M2IdentityMigrationRecord[];
  // Global Scroll Architecture & Header Behavior Policy V1.0 Extensions
  componentScope?: 'GLOBAL' | 'MODULE' | 'SECTION' | 'CARD' | 'OVERLAY';
  scrollBehavior?: 'SCROLLABLE_FLOW' | 'PERSISTENT_STICKY' | 'OVERLAY_FIXED';
}

export type LifecycleStage =
  | 'BACKUP'
  | 'UNLOCK'
  | 'UPDATE'
  | 'VERIFY'
  | 'RELOCK';

export interface RegistryAuditRecord {
  id: string;
  timestamp: string;
  stage: LifecycleStage;
  action: 'REGISTRATION' | 'UPDATE' | 'VERIFICATION' | 'SNAPSHOT' | 'LOCK';
  moduleId: string;
  operator: string;
  status: 'SUCCESS' | 'WARNING' | 'FAILURE';
  snapshotHash: string;
  details: string;
  verificationChecks: {
    checkName: string;
    passed: boolean;
    output: string;
  }[];
}

export interface LifecycleExecutionResult {
  success: boolean;
  stage: LifecycleStage;
  snapshotHash: string;
  auditRecord: RegistryAuditRecord;
  errors?: string[];
}

// ============================================================================
// M2-UMR-UNIFIED-DATA-ARCHITECTURE-001 TYPES
// Single Authoritative Application Core + PART 1 & PART 2 Projections + Sync
// ============================================================================

export type ApplicationOrigin = 'INTERNAL' | 'EXTERNAL';

export type Part1ModuleId = 'MODULE-001' | 'MOD-M2-CONSOLE' | 'MODULE-004' | 'MODULE-008';

export type Part2ModuleId =
  | 'MODULE-012'
  | 'MOD-M2-ALPHA'
  | 'MOD-007'
  | 'setlite'
  | 'MOD-M2-CCP'
  | 'MOD-M2-CRASHED-CENTRE';

export type RegistryActorRole =
  | 'SUPER_ADMIN'
  | 'ARCHITECTURE_ADMIN'
  | 'DEVELOPER'
  | 'OPERATOR'
  | 'VIEWER'
  | 'WORKFLOW_PART1'
  | 'WORKFLOW_PART2';

export type DevelopmentStatus =
  | 'DRAFT'
  | 'UNDER_DEVELOPMENT'
  | 'READY'
  | 'FROZEN'
  | 'ARCHIVED';

export type PreviewStatus =
  | 'NOT_STARTED'
  | 'PENDING'
  | 'READY'
  | 'FAILED'
  | 'VERIFIED';

export type FinalizationStatus =
  | 'NOT_FINALIZED'
  | 'CANDIDATE'
  | 'PACKAGED'
  | 'FINALIZED'
  | 'DEPRECATED';

export type ApplicationConnectionStatus =
  | 'CONNECTED'
  | 'DISCONNECTED'
  | 'PENDING'
  | 'SUSPENDED';

export type ApplicationHealthStatus =
  | 'ONLINE'
  | 'OFFLINE'
  | 'DEGRADED'
  | 'ERROR'
  | 'REVOKED';

export interface AuthoritativeBuildInfo {
  buildNumber: string;
  buildStatus: 'READY' | 'RUNNING' | 'FAILED';
  checksumSha256: string;
  lastBuiltAt: string;
  artifactsCount: number;
  targetPlatform: string;
}

export interface AuthoritativeApplicationOwnership {
  ownerUserId: string;
  ownerEmail: string;
  team: string;
  primaryModule: string;
  isProtectedCore: boolean;
}

export interface AuthoritativeLifecycleHistoryEntry {
  eventId: string;
  timestamp: string;
  stage: 'CREATE' | 'DEVELOPMENT' | 'PREVIEW' | 'FINALIZATION' | 'OPERATIONS' | 'RECONCILIATION';
  action: string;
  actor: string;
  sourceModule: string;
  details: string;
  fromStatus?: string;
  toStatus?: string;
}

export interface AuthoritativeOperationalState {
  connectionStatus: ApplicationConnectionStatus;
  healthStatus: ApplicationHealthStatus;
  trackingEnabled: boolean;
  credentialStatus: 'ACTIVE' | 'REVOKED' | 'SUSPENDED' | 'EXPIRED';
  lastHeartbeatAt: string | null;
  lastOnlineAt: string | null;
  measuredLatencyMs: number | null;
  hasActiveErrors: boolean;
  errorCount: number;
  crashCount: number;
  externalEndpoint?: string | null;
  registrationOriginModule?: string;
  familyScopeId?: string;
  environmentUrl?: string | null;
}

export interface AuthoritativeApplicationCore {
  appId: string;
  appName: string;
  packageIdentity: string;
  category: string;
  platform: string;
  applicationOrigin: ApplicationOrigin;
  environment: 'development' | 'staging' | 'production';
  developmentStatus: DevelopmentStatus;
  previewStatus: PreviewStatus;
  finalizationStatus: FinalizationStatus;
  currentVersion: string;
  availableVersion?: string;
  description: string;
  tags: string[];
  buildInfo: AuthoritativeBuildInfo;
  createdAt: string;
  updatedAt: string;
  ownership: AuthoritativeApplicationOwnership;
  lifecycleHistory: AuthoritativeLifecycleHistoryEntry[];
  operationalState: AuthoritativeOperationalState;
  recordVersion: number;
  deleted?: boolean;
  moduleExtensions?: {
    workspace?: Record<string, unknown>;
    console?: Record<string, unknown>;
    preview?: Record<string, unknown>;
    finalize?: Record<string, unknown>;
    tracking?: Record<string, unknown>;
    alpha?: Record<string, unknown>;
    comm?: Record<string, unknown>;
    satellite?: Record<string, unknown>;
    ccp?: Record<string, unknown>;
    crashCenter?: Record<string, unknown>;
  };
}

export interface Part1InternalAppProjection {
  appId: string;
  appName: string;
  packageIdentity: string;
  category: string;
  platform: string;
  applicationOrigin: 'INTERNAL';
  environment: 'development' | 'staging' | 'production';
  developmentStatus: DevelopmentStatus;
  previewStatus: PreviewStatus;
  finalizationStatus: FinalizationStatus;
  currentVersion: string;
  description: string;
  tags: string[];
  buildInfo: AuthoritativeBuildInfo;
  createdAt: string;
  updatedAt: string;
  ownership: AuthoritativeApplicationOwnership;
  lifecycleHistory: AuthoritativeLifecycleHistoryEntry[];
  recordVersion: number;
  projectionGroup: 'PART_1_INTERNAL_DEVELOPMENT';
  moduleExtensions?: {
    workspace?: Record<string, unknown>;
    console?: Record<string, unknown>;
    preview?: Record<string, unknown>;
    finalize?: Record<string, unknown>;
  };
}

export interface Part2UniversalAppProjection {
  appId: string;
  appName: string;
  packageIdentity: string;
  category: string;
  platform: string;
  applicationOrigin: ApplicationOrigin;
  inheritedFromPart1: boolean;
  environment: 'development' | 'staging' | 'production';
  developmentStatus: DevelopmentStatus;
  previewStatus: PreviewStatus;
  finalizationStatus: FinalizationStatus;
  currentVersion: string;
  availableVersion?: string;
  description: string;
  tags: string[];
  buildInfo: AuthoritativeBuildInfo;
  createdAt: string;
  updatedAt: string;
  ownership: AuthoritativeApplicationOwnership;
  lifecycleHistory: AuthoritativeLifecycleHistoryEntry[];
  operationalState: AuthoritativeOperationalState;
  recordVersion: number;
  projectionGroup: 'PART_2_UNIVERSAL_OPERATIONS';
  moduleExtensions?: AuthoritativeApplicationCore['moduleExtensions'];
}

export interface UniversalApplicationCounts {
  scope: 'PART_1' | 'PART_2';
  totalInternal: number;
  totalExternal: number;
  totalRegistered: number;
  totalConnected: number;
  totalDisconnected: number;
  totalOnline: number;
  totalOffline: number;
  totalUnderDevelopment: number;
  totalPreview: number;
  totalFinalized: number;
  totalWithErrors: number;
  computedAt: string;
}

export interface ApplicationSyncOutboxEvent {
  eventId: string;
  idempotencyKey: string;
  appId: string;
  eventType:
    | 'APP_CREATED'
    | 'APP_UPDATED'
    | 'LIFECYCLE_CHANGED'
    | 'EXTERNAL_REGISTERED'
    | 'OPERATIONAL_UPDATED'
    | 'RECONCILED'
    | 'REMOVED';
  origin: ApplicationOrigin;
  recordVersion: number;
  sourceModule: string;
  targetModules: string[];
  deliveredModules: string[];
  acknowledgedModules?: string[];
  failedModules: string[];
  status: 'PENDING' | 'DELIVERED' | 'FAILED' | 'DEAD_LETTER';
  attempts: number;
  maxAttempts: number;
  backoffMs?: number;
  nextRetryAt?: string | null;
  sequenceNumber?: number;
  createdAt: string;
  lastAttemptAt: string | null;
  deliveredAt: string | null;
  lastError?: string;
  payloadSnapshot: {
    appName: string;
    currentVersion: string;
    developmentStatus: DevelopmentStatus;
    previewStatus: PreviewStatus;
    finalizationStatus: FinalizationStatus;
    connectionStatus: ApplicationConnectionStatus;
    healthStatus: ApplicationHealthStatus;
  };
}

export interface SyncConflictRecord {
  conflictId: string;
  appId: string;
  conflictType:
    | 'DUPLICATE_ID'
    | 'VERSION_CONFLICT'
    | 'ORIGIN_MISMATCH'
    | 'MISSING_PROJECTION'
    | 'COUNT_DRIFT'
    | 'STALE_RECORD';
  severity: 'AUTO_RECOVERABLE' | 'AMBIGUOUS_ESCALATED';
  status: 'OPEN' | 'AUTO_RESOLVED' | 'ESCALATED' | 'MANUALLY_RESOLVED';
  sourceModule: string;
  details: string;
  detectedAt: string;
  resolvedAt?: string;
  resolutionAction?: string;
}

export interface SyncReconciliationReport {
  reportId: string;
  mode: 'INCREMENTAL' | 'FULL_RECONCILIATION' | 'SELF_HEAL';
  startedAt: string;
  completedAt: string;
  durationMs: number;
  totalScanned: number;
  missingRecordsRepaired: number;
  duplicatesMerged: number;
  staleRecordsUpdated: number;
  invalidOriginLeaksQuarantined: number;
  ambiguousConflictsEscalated: number;
  countsBefore: UniversalApplicationCounts;
  countsAfter: UniversalApplicationCounts;
  healthStatus: 'HEALTHY' | 'DEGRADED' | 'RECONCILING';
}

export interface ModuleSyncCheckpoint {
  moduleId: string;
  moduleName: string;
  part: 'PART_1' | 'PART_2';
  lastSyncedAt: string;
  lastRecordCount: number;
  lastEventId: string | null;
  inSync: boolean;
}

export interface UnifiedSyncHealthStatus {
  health: 'HEALTHY' | 'DEGRADED' | 'RECONCILING';
  lastSyncedAt: string | null;
  lastReconciledAt: string | null;
  pendingOutboxCount: number;
  failedOutboxCount: number;
  deliveredOutboxCount: number;
  openConflictCount: number;
  escalatedConflictCount: number;
  autoHealedCount: number;
  dataFreshnessMs: number;
  moduleCheckpoints: Record<string, ModuleSyncCheckpoint>;
}

export interface RegistryMutationContext {
  actor: string;
  role: RegistryActorRole;
  sourceModule: string;
  idempotencyKey?: string;
  expectedRecordVersion?: number;
  confirmSoftDelete?: boolean;
  confirmationToken?: string;
}

// ============================================================================
// M2-UMR-ARCHITECTURE-IMMUTABLE-LOCK-001 TYPES
// Critical Protection, Immutable Config, Contracts, Maintenance & Recovery
// ============================================================================

export type ArchitectureLockState =
  | 'NORMAL_LOCKED'
  | 'AUTHORIZED_MAINTENANCE'
  | 'RECOVERY_MODE';

export interface ImmutableArchitectureConfiguration {
  configId: 'M2-UMR-CORE-LOCK-CONFIG';
  commandId: 'M2-UMR-ARCHITECTURE-IMMUTABLE-LOCK-001';
  architectureVersion: string;
  schemaVersion: number;
  registryAuthority: 'm2AuthoritativeModuleRegistryService';
  registryServiceClass: 'M2AuthoritativeModuleRegistryService';
  part1Modules: readonly Part1ModuleId[];
  part2Modules: readonly Part2ModuleId[];
  dataOwnershipRules: {
    part1AllowedOrigins: readonly ['INTERNAL'];
    part2AllowedOrigins: readonly ['INTERNAL', 'EXTERNAL'];
    part2InheritsAllPart1Internal: true;
    externalRegistrationMustNotIncrementPart1: true;
    softDeleteOnlyNoHardDelete: true;
    historicalIdentityImmutable: true;
    duplicateRegistriesProhibited: true;
    staleOverwriteProhibited: true;
  };
  originDefinitions: {
    INTERNAL: {
      description: string;
      managedByGroup: 'PART_1';
      inheritedByGroup: 'PART_2';
    };
    EXTERNAL: {
      description: string;
      managedByGroup: 'PART_2';
      prohibitedInGroup: 'PART_1';
    };
  };
  countingRules: {
    authoritativeCountEngine: 'getApplicationCounts';
    deduplicateByAppId: true;
    includeOfflineInRegisteredTotal: true;
    part1CountScope: 'INTERNAL_ONLY';
    part2CountScope: 'INTERNAL_AND_EXTERNAL';
  };
  synchronizationContracts: {
    transactionalOutboxRequired: true;
    idempotentProcessingRequired: true;
    optimisticVersionCheckRequired: true;
    silentEventDiscardProhibited: true;
    acknowledgeBeforeSuccess: true;
    maxRetryAttempts: number;
    backoffBaseMs: number;
  };
  identityRules: {
    appIdGloballyUnique: true;
    appIdImmutable: true;
    packageIdentityGloballyUnique: true;
    protectedCoreModulesGuarded: true;
  };
  accessPermissions: {
    architectureAdminRoles: readonly ['SUPER_ADMIN', 'ARCHITECTURE_ADMIN'];
    part1WriteRoles: readonly ['SUPER_ADMIN', 'DEVELOPER', 'WORKFLOW_PART1'];
    part2OperationalRoles: readonly ['SUPER_ADMIN', 'OPERATOR', 'WORKFLOW_PART2'];
    readOnlyRoles: readonly ['VIEWER'];
  };
  configurationHashSha256: string;
  updatedAt: string;
}

export interface ModuleIntegrationContract {
  moduleId: string;
  moduleName: string;
  group: 'PART_1' | 'PART_2' | 'SYSTEM';
  apiVersion: string;
  approvedAccessMethods: string[];
  readPermissions: string[];
  writePermissions: string[];
  ownedOperationalData: string[];
  identityReferenceField: 'appId';
  subscribedSyncEvents: ApplicationSyncOutboxEvent['eventType'][];
  errorHandlingPolicy: 'FAIL_CLOSED_AUDIT_AND_OUTBOX' | 'ESCALATE_TO_RECOVERY';
  alternativeCountingEngineForbidden: true;
  alternativeAuthoritativeDbForbidden: true;
  validatedAt: string;
  contractHashSha256: string;
  status: 'APPROVED' | 'SUSPENDED' | 'REJECTED';
}

export interface ArchitectureMigrationRecord {
  migrationId: string;
  fromSchemaVersion: number;
  toSchemaVersion: number;
  fromArchitectureVersion: string;
  toArchitectureVersion: string;
  approvedBy: string;
  actorRole: RegistryActorRole;
  description: string;
  impactAssessment: string;
  backupId: string;
  checkpointId: string;
  preChangeIntegrityHash: string;
  postChangeIntegrityHash: string;
  appliedAt: string;
  status: 'APPLIED' | 'ROLLED_BACK' | 'REJECTED';
}

export interface ArchitectureMaintenanceSession {
  maintenanceId: string;
  authorizedBy: string;
  actorRole: RegistryActorRole;
  reason: string;
  changeDescription: string;
  impactAssessment: string;
  checkpointId: string;
  backupId: string;
  preChangeIntegrityVerified: boolean;
  architectureVersionBefore: string;
  schemaVersionBefore: number;
  enteredAt: string;
  expiresAt: string;
}

export interface ArchitectureRecoveryCheckpoint {
  checkpointId: string;
  backupId: string;
  architectureVersion: string;
  schemaVersion: number;
  createdAt: string;
  createdBy: string;
  reason: string;
  configHashSha256: string;
  stateChecksumSha256: string;
  verified: boolean;
  appCount: number;
  internalCount: number;
  externalCount: number;
  applicationsSnapshot: AuthoritativeApplicationCore[];
  outboxSnapshot: ApplicationSyncOutboxEvent[];
  conflictsSnapshot: SyncConflictRecord[];
}

export interface RegistryIntegrityAlert {
  alertId: string;
  severity: 'WARNING' | 'CRITICAL';
  code: string;
  message: string;
  detectedAt: string;
  resolved: boolean;
}

export interface RegistryIntegrityCheckEntry {
  checkId: string;
  timestamp: string;
  lockState: ArchitectureLockState;
  architectureVersion: string;
  schemaVersion: number;
  registryAvailable: boolean;
  configIntegrityValid: boolean;
  databaseConsistencyValid: boolean;
  databaseViolations: string[];
  syncLatencyMs: number;
  failedEventsCount: number;
  deadLetterEventsCount: number;
  duplicateRecordsCount: number;
  conflictingAppIds: string[];
  staleProjectionModules: string[];
  unauthorizedChangeAttemptsCount: number;
  backupVerified: boolean;
  latestBackupId: string | null;
  architectureVersionConsistent: boolean;
  overallHealthy: boolean;
  alerts: RegistryIntegrityAlert[];
}

export interface ArchitectureLockAuditEntry {
  auditId: string;
  timestamp: string;
  actor: string;
  role: string;
  sourceModule: string;
  action: string;
  outcome: 'ALLOWED' | 'REJECTED' | 'ESCALATED' | 'RECOVERED' | 'LOCKED';
  lockState: ArchitectureLockState;
  reasonCode: string;
  details: string;
}

export interface SignedArchitectureLockManifest {
  manifestId: string;
  commandId: 'M2-UMR-ARCHITECTURE-IMMUTABLE-LOCK-001';
  architectureVersion: string;
  schemaVersion: number;
  lockState: 'NORMAL_LOCKED';
  lockedAt: string;
  lockedBy: string;
  registryAuthority: 'm2AuthoritativeModuleRegistryService';
  configurationHashSha256: string;
  databaseIntegrityHashSha256: string;
  manifestPayloadSha256: string;
  verificationMode: 'CRYPTOGRAPHIC_SHA256_AND_LOCK_SEAL' | 'RSA_SHA256_SIGNED';
  signatureHexOrBase64: string;
  part1Members: Part1ModuleId[];
  part2Members: Part2ModuleId[];
  part1InternalTotal: number;
  part2UniversalTotal: number;
}

