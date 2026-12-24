// src/types/m2TrackingTypes.ts
// Authoritative Type Definitions for M2 Application Tracking Center & Father/Child Protocol
// Upgraded to V1.0: Controlled REMOVE and DELETE Lifecycle Architecture

export type M2AppSourceType =
  | 'INTERNAL_M2'
  | 'EXTERNAL_DEV'
  | 'EXTERNAL_INSTALLED'
  | 'LEGACY_EXISTING';

export type M2AppOnlineStatus = 'ONLINE' | 'OFFLINE' | 'DEGRADED' | 'STANDBY';

export type M2AppHealthStatus = 'HEALTHY' | 'DEGRADED' | 'CRITICAL' | 'MAINTENANCE';

export type M2AppEnvironment =
  | 'PRODUCTION'
  | 'STAGING'
  | 'EDGE_CLUSTER'
  | 'AIR_GAPPED'
  | 'DEVELOPMENT';

export type M2AppRegistrationStatus =
  | 'AUTHORITATIVE_REGISTERED'
  | 'PENDING_VERIFICATION'
  | 'CERTIFIED_RELEASE_READY'
  | 'REMOVED_TOMBSTONE'
  | 'DELETED_TOMBSTONE';

export type M2AppLifecycleState =
  | 'ACTIVE'
  | 'DISABLED'
  | 'SUSPENDED'
  | 'REMOVED'
  | 'DELETED';

export type M2AppMaintenanceState =
  | 'NORMAL_OPERATION'
  | 'SCHEDULED_MAINTENANCE'
  | 'EMERGENCY_FREEZE';

export type M2AppUpdateState = 'UP_TO_DATE' | 'UPDATE_AVAILABLE' | 'PATCH_PENDING';

export type M2AppUpgradeState =
  | 'STANDARD_TIER'
  | 'ENTERPRISE_TIER_AVAILABLE'
  | 'UPGRADED_ENTERPRISE';

export type M2AppIsolationLevel =
  | 'NORMAL'
  | 'WARNING'
  | 'RESTRICTED'
  | 'ISOLATED'
  | 'EMERGENCY_LOCK';

export type M2IncidentSeverity = 'NORMAL' | 'WARNING' | 'CRITICAL' | 'EMERGENCY';

export type M2CredentialStatus = 'ACTIVE' | 'ROTATING' | 'REVOKED' | 'EXPIRED' | 'COMPROMISED';

export type M2RecoveryPhase =
  | 'NONE'
  | 'ISOLATED'
  | 'DIAGNOSIS'
  | 'REPAIR_UPDATE'
  | 'VERIFICATION'
  | 'SECURITY_CHECK'
  | 'RESTORE_COMM'
  | 'RECONNECTED';

export interface M2AppCommunicationIdentity {
  channelId: string;
  protocol: 'TLS1.3_ZTR' | 'WSS_SECURE' | 'GRPC_ENCRYPTED' | 'SATELLITE_BUS';
  publicKeyFingerprint: string;
  lastAckTimestamp?: string;
  deliveryAckRatePct: number;
}

export interface M2AppIsolationState {
  level: M2AppIsolationLevel;
  reason?: string;
  isolatedAt?: string;
  isolatedBy?: string;
  blockedOperations: string[];
  serverEnforced: boolean;
}

export interface M2SecurityIncident {
  id: string;
  appId: string;
  appName: string;
  type:
    | 'REPEATED_AUTH_FAILURES'
    | 'INVALID_CREDENTIALS'
    | 'CREDENTIAL_COMPROMISE'
    | 'ABNORMAL_COMMUNICATION'
    | 'SUSPICIOUS_TRANSACTION'
    | 'UNAUTHORIZED_REQUEST'
    | 'INTEGRITY_FAILURE'
    | 'REPEATED_API_FAILURES'
    | 'UNEXPECTED_BEHAVIOR';
  severity: M2IncidentSeverity;
  description: string;
  timestamp: string;
  actor: string;
  mitigationApplied?: string;
  status: 'OPEN' | 'INVESTIGATING' | 'CONTAINED' | 'RESOLVED';
  traceId: string;
}

export interface M2AppGeoLocation {
  latitude: number;
  longitude: number;
  altitudeMeters?: number;
  accuracyMeters?: number;
  city: string;
  region?: string;
  country: string;
  ipAddress: string;
  ispName?: string;
  geohash?: string;
}

export interface M2AppTelemetry {
  cpuUsagePct: number;
  memoryUsagePct: number;
  storageUsagePct: number;
  latencyMs: number;
  activeSessions: number;
  errorRatePct: number;
  networkThroughputKbps?: number;
  uplinkSatelliteNorad?: number;
}

export interface M2AppAuditRecord {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  result: 'SUCCESS' | 'WARNING' | 'FAILED' | 'QUEUED' | 'BLOCKED';
  details: string;
  checksum?: string;
  reasonCode?: string;
}

export interface M2ChildCommand {
  id: string;
  type:
    | 'GLOBAL_NOTIFICATION'
    | 'MAINTENANCE_MODE'
    | 'RESUME'
    | 'UPDATE_VERSION'
    | 'UPGRADE_TIER'
    | 'REPLACE_PAYLOAD'
    | 'FREEZE'
    | 'RENAME_METADATA'
    | 'HEALTH_PROBE'
    | 'CLEAR_CACHE'
    | 'SYNC_TELEMETRY'
    | 'DISCONNECT_SESSION'
    | 'DRAIN_CONNECTIONS';
  targetAppId: string;
  targetRegNumber: number;
  payload: any;
  status: 'PENDING' | 'DISPATCHED' | 'ACKNOWLEDGED' | 'COMPLETED' | 'FAILED' | 'QUEUED_OFFLINE';
  issuedAt: string;
  executedAt?: string;
  result?: string;
  error?: string;
}

export interface M2TrackedApplication {
  id: string;
  // Numbers-only sequential serial registration code (e.g. 1850, 1851, 1852)
  childRegNumber: number;
  name: string;
  packageIdentity: string; // e.g. "com.enterprise.crm", "app.m2.fleet"
  appVersion: string; // e.g. "v2.4.1"
  childTrackerVersion: string; // e.g. "v1.2.0-ct"
  onlineStatus: M2AppOnlineStatus;
  lastHeartbeat: string;
  lastHeartbeatTimestamp: number;
  healthStatus: M2AppHealthStatus;
  environment: M2AppEnvironment;
  sourceType: M2AppSourceType;
  registrationStatus: M2AppRegistrationStatus;
  lifecycleState: M2AppLifecycleState;
  releaseReady: boolean; // Must be true with valid childRegNumber for production release
  maintenanceState: M2AppMaintenanceState;
  updateState: M2AppUpdateState;
  targetUpdateVersion?: string;
  upgradeState: M2AppUpgradeState;
  lastSyncTimestamp: string;
  lastManagementAction: string;
  location: M2AppGeoLocation;
  telemetry: M2AppTelemetry;
  tags: string[];
  pairingToken: string;
  hmacSecretHash: string;
  commandQueue: M2ChildCommand[];
  auditHistory: M2AppAuditRecord[];
  isFrozen: boolean;
  frozenAt?: string;
  isPinned?: boolean;

  // Protection, Dependency & Lifecycle Security Meta
  isProtected?: boolean;
  protectedReason?: string;
  dependencies?: string[]; // IDs or names of components that depend on this app, or this app depends on
  dependentComponents?: string[]; // Components that will break if this app is removed/deleted
  isChildNode?: boolean; // If true, protected under Child M2-MODULE protocol
  checkpointVerified?: boolean;
  removedAt?: string;
  removedBy?: string;
  deletedAt?: string;
  deletedBy?: string;
  tombstoneReason?: string;

  // M2 Application Identity & Secure Communication Center Extensions
  buildIdentifier?: string;
  releaseState?: 'STABLE' | 'RC' | 'BETA' | 'HOTFIX';
  compatibilityStatus?: 'COMPATIBLE' | 'DEPRECATED' | 'UPGRADE_REQUIRED';
  isolationState?: M2AppIsolationState;
  credentialStatus?: M2CredentialStatus;
  credentialMasked?: string;
  credentialRotatedAt?: string;
  communicationIdentity?: M2AppCommunicationIdentity;
  permissions?: string[];
  incidentCount?: number;
  activeIncidentSeverity?: M2IncidentSeverity;
  recoveryPhase?: M2RecoveryPhase;
}

export interface M2PipelineValidationStep {
  step: 'IDENTITY' | 'AUTHENTICATION' | 'AUTHORIZATION' | 'PERMISSION_SCOPE' | 'REQUEST_VALIDATION' | 'RISK_CHECK' | 'ACTION';
  status: 'PASSED' | 'FAILED' | 'SKIPPED';
  message: string;
  timestamp: string;
}

export interface M2PipelineValidationResult {
  traceId: string;
  appId: string;
  allowed: boolean;
  steps: M2PipelineValidationStep[];
  reason?: string;
  timestamp: string;
  riskScore: number;
}

export interface M2WalletTransactionGuardResult {
  success: boolean;
  allowed: boolean;
  transactionId?: string;
  appId: string;
  amount?: number;
  status: 'APPROVED' | 'REJECTED' | 'HELD_PENDING_SECURITY_CLEARANCE';
  reason: string;
  ledgerState: 'CONSISTENT' | 'HELD';
  timestamp: string;
}

export interface M2CentralSecurityAuditEvent {
  id: string;
  appId: string;
  eventType: string;
  timestamp: string;
  actor: string;
  targetApp: string;
  action: string;
  result: 'SUCCESS' | 'WARNING' | 'BLOCKED' | 'DENIED' | 'FAILED';
  severity: M2IncidentSeverity;
  traceId: string;
  details: string;
}

export interface M2BulkOperationItemResult {
  appId: string;
  regNumber: number;
  appName: string;
  status: 'SUCCESS' | 'FAILED' | 'QUEUED_OFFLINE' | 'BLOCKED';
  message: string;
  executionMs: number;
}

export interface M2BulkOperationReport {
  id: string;
  commandType: string;
  targetAppIds: string[];
  targetCount: number;
  progress: number;
  results: M2BulkOperationItemResult[];
  summary: {
    successCount: number;
    failureCount: number;
    offlineCount: number;
  };
  startedAt: string;
  completedAt?: string;
  status: 'RUNNING' | 'COMPLETED' | 'PARTIAL_FAILURE';
}

export interface FatherChildSyncContract {
  protocolVersion: string;
  fatherIdentity: string;
  specificationVersion: string;
  lastUpdated: string;
  endpoints: {
    heartbeat: string;
    sync: string;
    commands: string;
    register: string;
    telemetry: string;
    remove: string;
    delete: string;
  };
  supportedCommandTypes: string[];
  securityScheme: {
    authType: string;
    tokenFormat: string;
    signatureAlgorithm: string;
  };
  offlineSyncRule: string;
  versionCompatibility: {
    minChildTrackerVersion: string;
    recommendedChildTrackerVersion: string;
  };
}

export interface M2AppLifecycleValidationResult {
  allowed: boolean;
  operation: 'REMOVE' | 'DELETE';
  appId: string;
  appName: string;
  reasonCode?: string;
  reasonMessage?: string;
  blockers?: string[];
  dependenciesFound?: string[];
  isProtected?: boolean;
  isChildNode?: boolean;
  requiresDisconnectFirst?: boolean;
  checkpointId?: string;
}
