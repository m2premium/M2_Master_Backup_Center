// src/components/ccp/ccpTypes.ts
// Shared client types for M2 Child Control Panel (CCP) module.
// Strictly mirrors sanitized responses from /api/m2-ccp/* (zero raw secrets).

export interface OwnerVaultTokens {
  sessionToken?: string;
  csrfToken: string;
}

export type CcpLifecycleAction =
  | 'ACTIVATE'
  | 'PAUSE'
  | 'RESTART'
  | 'BUILD'
  | 'INSTALL'
  | 'REINSTALL'
  | 'ARCHIVE'
  | 'RESTORE'
  | 'DEPLOY_TO_TRACKER'
  | 'UNINSTALL'
  | 'START'
  | 'STOP'
  | 'ENABLE'
  | 'DISABLE'
  | 'ENTER_MAINTENANCE'
  | 'EXIT_MAINTENANCE';

export type CcpTrackingAction =
  | 'CONNECT'
  | 'RECONNECT'
  | 'DISCONNECT'
  | 'ENABLE_TRACKING'
  | 'STOP_TRACKING'
  | 'PING_HEARTBEAT';

export type CcpSecurityAction =
  | 'APPROVE'
  | 'ROTATE_CREDENTIALS'
  | 'REVOKE'
  | 'RESTORE_ACCESS';

export type CcpNavSectionId =
  | 'overview'
  | 'applications'
  | 'app-dashboards'
  | 'monitoring'
  | 'configuration'
  | 'users-permissions'
  | 'logs-diagnostics'
  | 'deployments'
  | 'updates'
  | 'backups'
  | 'integrations'
  | 'security-governance'
  | 'automation'
  | 'analytics'
  | 'audit-history'
  | 'settings';

export interface CcpCapabilityFlags {
  managementEnabled: boolean;
  remoteConfigEnabled: boolean;
  autoUpdateEnabled: boolean;
  backupScheduleEnabled: boolean;
  diagnosticsEnabled: boolean;
  maintenanceMode: boolean;
}

export interface CcpHostTelemetrySnapshot {
  telemetrySource: 'NODE_HOST_OS_RUNTIME';
  childAgentTelemetryNote: string;
  hostname: string;
  platform: string;
  arch: string;
  cpuCount: number;
  loadAvg1m: number;
  totalMemoryMb: number;
  freeMemoryMb: number;
  memoryUsedPct: number;
  processUptimeSeconds: number;
  processRssMb: number;
}

export interface CcpChildAppProfileMetadata {
  logoText: string;
  category: string;
  appUrl: string | null;
  apiEndpoint: string;
  ownerEmail: string;
  capabilities: string[];
  dependencies: string[];
  description: string;
}

export interface CcpConfigSnapshot {
  configVersion: number;
  timestamp: string;
  actor: string;
  notes: string;
  snapshotSha256: string;
  releaseChannel: 'STABLE' | 'BETA' | 'LTS';
  capabilityFlags: CcpCapabilityFlags;
  permittedConfig: Record<string, string | number | boolean>;
  featureFlags: Record<string, boolean>;
  envSettings: Record<string, string>;
  rateLimitPerMinute: number;
  domainSettings: string;
  maintenanceMessage: string;
  authPolicy: 'ZERO_TRUST_JWT' | 'MUTUAL_TLS' | 'API_KEY_SIGNED';
}

export interface CcpReleaseRecord {
  releaseId: string;
  version: string;
  environment: 'development' | 'staging' | 'production';
  artifactChecksumSha256: string;
  releaseNotes: string;
  verified: boolean;
  createdAt: string;
  createdBy: string;
}

export interface CcpDeploymentRecord {
  deploymentId: string;
  releaseId: string;
  version: string;
  environment: 'development' | 'staging' | 'production';
  status: 'PENDING_APPROVAL' | 'DEPLOYED' | 'ROLLED_BACK' | 'FAILED';
  requestedBy: string;
  approvedBy: string | null;
  deployedAt: string;
  previousVersion: string | null;
  postDeployHealth: 'HEALTHY' | 'DEGRADED' | 'PENDING';
  notes: string;
}

export interface CcpAccessUserRecord {
  userId: string;
  email: string;
  displayName: string;
  role: 'APP_ADMIN' | 'OPERATOR' | 'VIEWER' | 'AUDITOR';
  permissions: string[];
  mfaRequired: boolean;
  status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
  assignedBy: string;
  assignedAt: string;
  lastReviewAt: string | null;
}

export interface CcpApiIntegrationRecord {
  integrationId: string;
  name: string;
  baseUrl: string;
  tokenMask: string;
  scopes: string[];
  status: 'ACTIVE' | 'REVOKED';
  lastVerifiedAt: string | null;
  lastStatusCode: number | null;
  requestCount: number;
  errorCount: number;
  createdAt: string;
}

export interface CcpWebhookRecord {
  webhookId: string;
  name: string;
  targetUrl: string;
  events: string[];
  active: boolean;
  lastDeliveryAt: string | null;
  lastStatusCode: number | null;
  lastDeliveryStatus: 'IDLE' | 'DELIVERED' | 'FAILED' | 'BLOCKED';
}

export interface CcpIncidentRecord {
  incidentId: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  description: string;
  status: 'OPEN' | 'RESOLVED';
  detectedAt: string;
  resolvedAt: string | null;
  actor: string;
}

export interface CcpStructuredLogRecord {
  logId: string;
  timestamp: string;
  level: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';
  source: 'LIFECYCLE' | 'CONFIG' | 'DEPLOYMENT' | 'SECURITY' | 'API' | 'AUTOMATION';
  message: string;
  operationId?: string;
  appRegistrationId?: string;
  packageIdentity?: string;
}

export interface CcpAutomationRuleRecord {
  ruleId: string;
  name: string;
  targetAppId: string;
  triggerType:
    | 'SCHEDULED_HEALTH'
    | 'OFFLINE_ALERT'
    | 'BACKUP_BEFORE_UPDATE'
    | 'FAILED_DEPLOY_ALERT'
    | 'CONDITIONAL_RESTART'
    | 'MAINTENANCE_WINDOW';
  enabled: boolean;
  requiresApproval: boolean;
  cooldownSeconds: number;
  maxConsecutiveRestarts: number;
  consecutiveRestartsCount: number;
  lastExecutedAt: string | null;
  createdBy: string;
  createdAt: string;
}

export interface CcpAutomationRunRecord {
  runId: string;
  ruleId: string;
  ruleName: string;
  targetAppId: string;
  status: 'EXECUTED' | 'SKIPPED_COOLDOWN' | 'REQUIRES_APPROVAL' | 'FAILED';
  summary: string;
  actor: string;
  timestamp: string;
}

export interface CcpActiveVaultSessionItem {
  sessionIdPrefix: string;
  actor: string;
  ip: string;
  createdAt: string;
  expiresAt: string;
  isBootstrapPassword: boolean;
}

export interface CcpModuleLifecycleInfo {
  moduleId: 'MOD-M2-CCP';
  version: string;
  enabled: boolean;
  installed: boolean;
  channel: 'STABLE' | 'BETA';
  previousVersion: string | null;
  lifecycleHistory: Array<{
    id: string;
    action: string;
    version: string;
    actor: string;
    timestamp: string;
    notes: string;
  }>;
  moduleBackups: Array<{
    backupId: string;
    version: string;
    createdAt: string;
    createdBy: string;
    integritySha256: string;
    childAppStateCount: number;
  }>;
  updatedAt: string;
}

export interface CcpChildSummaryItem {
  appRegistrationId: string;
  appName: string;
  packageIdentity: string;
  platform: string;
  environment: 'production' | 'staging' | 'development';
  installedVersion: string;
  availableVersion: string;
  updateReady: boolean;
  registrationStatus: string;
  connectionStatus: string;
  monitorState: string;
  authStatus: string;
  credentialStatus: string;
  lastHeartbeatAt: string | null;
  lastOnlineAt: string | null;
  measuredLatencyMs: number | null;
  appHealth: 'HEALTHY' | 'DEGRADED' | 'OFFLINE' | 'REVOKED' | 'UNKNOWN';
  managementEnabled: boolean;
  maintenanceMode: boolean;
  lastBackupAt: string | null;
  registeredAt: string;
  sourceType?: 'CHILD_APP' | 'MANUAL_WORKSPACE';
  appType?: string;
  isProtectedCore?: boolean;
  buildStatus?: 'READY' | 'RUNNING' | 'FAILED';
  lifecycleState?: 'ACTIVE' | 'PAUSED' | 'ARCHIVED' | 'UNINSTALLED' | 'REVOKED' | 'SUSPENDED';
  emergencyLocked?: boolean;
  isolationLevel?: 'NORMAL' | 'RESTRICTED' | 'ISOLATED';
  category?: string;
  applicationOrigin?: 'INTERNAL' | 'EXTERNAL';
}

export interface CcpUpdateHistoryEntry {
  id: string;
  fromVersion: string;
  toVersion: string;
  action: 'UPGRADE' | 'ROLLBACK' | 'CHECK';
  actor: string;
  timestamp: string;
  notes: string;
  status: 'APPLIED' | 'ROLLED_BACK' | 'VERIFIED';
}

export interface CcpBackupRecord {
  backupId: string;
  appRegistrationId: string;
  packageIdentity: string;
  createdAt: string;
  createdBy: string;
  label: string;
  versionAtBackup: string;
  integritySha256: string;
  sizeBytes: number;
  sanitizedStateSnapshot: {
    appName: string;
    platform: string;
    environment: string;
    installedVersion: string;
    releaseChannel: 'STABLE' | 'BETA' | 'LTS';
    capabilityFlags: CcpCapabilityFlags;
    permittedConfig: Record<string, string | number | boolean>;
  };
}

export interface CcpDiagnosticRun {
  runId: string;
  timestamp: string;
  actor: string;
  overallStatus: 'HEALTHY' | 'DEGRADED' | 'ISSUES_DETECTED';
  apiResponseStatus: string;
  responseLatencyMs: number | null;
  syncErrors: string[];
  errorSummaries: string[];
  performanceIndicators: {
    credentialHealth: string;
    heartbeatFreshness: string;
    syncSuccessRatePct: number | null;
    trackingReachable: boolean;
  };
}

export interface CcpSecurityAuditRecord {
  id: string;
  timestamp: string;
  eventType: string;
  actor: string;
  targetAppId?: string;
  outcome: 'SUCCESS' | 'DENIED' | 'FAILED';
  details: string;
}

export interface CcpPortfolioOverviewData {
  architectureVersion: string;
  module: CcpModuleLifecycleInfo;
  summary: {
    totalRegisteredApps: number;
    workspaceApps?: number;
    onlineApps: number;
    offlineApps: number;
    revokedApps: number;
    updatesAvailable: number;
    pendingDeployments: number;
    totalBackups: number;
    openIncidents: number;
    emergencyLockedCount: number;
    automationRulesCount: number;
  };
  hostTelemetry: CcpHostTelemetrySnapshot;
  apps: CcpChildSummaryItem[];
  recentAudits: CcpSecurityAuditRecord[];
  automationRules: CcpAutomationRuleRecord[];
}

export interface CcpAppDashboardData {
  module: {
    id: 'MOD-M2-CCP';
    name: 'M2 Child Control Panel';
    version: string;
    architectureVersion?: string;
    enabled: boolean;
  };
  overview: {
    appRegistrationId: string;
    appName: string;
    packageIdentity: string;
    platform: string;
    installedVersion: string;
    registrationStatus: string;
    environment: 'production' | 'staging' | 'development';
    appHealth: 'HEALTHY' | 'DEGRADED' | 'OFFLINE' | 'REVOKED' | 'UNKNOWN';
    description: string;
    appUrl: string | null;
    registeredAt: string;
    familyScopeId: string;
    identityVerified: boolean;
    identityChecksumSha256: string;
    sourceType?: 'CHILD_APP' | 'MANUAL_WORKSPACE';
    appType?: string;
    isProtectedCore?: boolean;
    buildStatus?: 'READY' | 'RUNNING' | 'FAILED';
  };
  connection: {
    connectionStatus: string;
    monitorState: string;
    heartbeatHealth: string;
    trackingEnabled?: boolean;
    lastHeartbeatAt: string | null;
    lastOnlineAt: string | null;
    lastHandshakeAt: string | null;
    lastSyncedAt: string | null;
    measuredLatencyMs: number | null;
    apiEndpointStatus: {
      endpoint: string;
      protocol: 'HTTPS' | 'HTTP' | 'INTERNAL';
      httpsEnforced: boolean;
      reachable: boolean;
    };
    syncStatus: {
      totalRequests: number;
      successfulSyncs: number;
      rejectedRequests: number;
      lastApiCallAt: string | null;
    };
  };
  management: {
    lifecycleStatus: string;
    lifecycleState?: 'ACTIVE' | 'PAUSED' | 'ARCHIVED' | 'UNINSTALLED' | 'REVOKED' | 'SUSPENDED';
    capabilityFlags: CcpCapabilityFlags;
    permittedConfig: Record<string, string | number | boolean>;
    authorizedScopes: string[];
    updatedAt: string;
    updatedBy: string;
  };
  updates: {
    currentVersion: string;
    availableVersion: string;
    releaseChannel: 'STABLE' | 'BETA' | 'LTS';
    updateReady: boolean;
    rollbackAvailable: boolean;
    previousVersion: string | null;
    updateHistory: CcpUpdateHistoryEntry[];
  };
  backups: {
    backupStatus: 'PROTECTED' | 'NO_BACKUP_YET';
    lastBackupAt: string | null;
    totalBackups: number;
    backups: CcpBackupRecord[];
  };
  security: {
    authStatus: string;
    credentialStatus: string;
    credentialKeyMask: string;
    clientId: string | null;
    scopes: string[];
    rotationCount: number;
    issuedAt: string | null;
    credentialExpiresAt: string | null;
    lastAuthenticatedAt: string | null;
    revokedAt: string | null;
    revocationReason: string | null;
    securityAuditHistory: CcpSecurityAuditRecord[];
  };
  diagnostics: {
    appHealth: 'HEALTHY' | 'DEGRADED' | 'OFFLINE' | 'REVOKED' | 'UNKNOWN';
    apiResponseStatus: string;
    responseLatencyMs: number | null;
    errorSummaries: string[];
    syncErrors: string[];
    performanceIndicators: {
      credentialHealth: string;
      heartbeatFreshness: string;
      syncSuccessRatePct: number | null;
      trackingReachable: boolean;
    };
    diagnosticsHistory: CcpDiagnosticRun[];
  };
  profile?: CcpChildAppProfileMetadata;
  configExtended?: {
    featureFlags: Record<string, boolean>;
    envSettings: Record<string, string>;
    rateLimitPerMinute: number;
    domainSettings: string;
    maintenanceMessage: string;
    authPolicy: 'ZERO_TRUST_JWT' | 'MUTUAL_TLS' | 'API_KEY_SIGNED';
    configHistory: CcpConfigSnapshot[];
  };
  deployments?: {
    releases: CcpReleaseRecord[];
    deployments: CcpDeploymentRecord[];
    pendingApprovalCount: number;
  };
  accessControl?: {
    isolatedFromMasterAdmin: true;
    users: CcpAccessUserRecord[];
  };
  integrations?: {
    apiIntegrations: CcpApiIntegrationRecord[];
    webhooks: CcpWebhookRecord[];
  };
  securityGovernance?: {
    emergencyLocked: boolean;
    isolationLevel: 'NORMAL' | 'RESTRICTED' | 'ISOLATED';
    incidents: CcpIncidentRecord[];
  };
  logs?: CcpStructuredLogRecord[];
  hostTelemetry?: CcpHostTelemetrySnapshot;
}
