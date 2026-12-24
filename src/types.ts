export type ComponentLevel = 'Platform' | 'Application' | 'Module' | 'Sub-Module' | 'Feature' | 'Function';

export type ComponentStatus =
  | 'Draft'
  | 'Installed'
  | 'Active'
  | 'Disabled'
  | 'Hidden'
  | 'Frozen'
  | 'Deprecated'
  | 'Superseded'
  | 'Archived'
  | 'Pending Update'
  | 'Updating'
  | 'Pending Upgrade'
  | 'Upgrading'
  | 'Restoring'
  | 'Backup Available'
  | 'Error'
  | 'Removed';

export type RegistryCode =
  | 'REG-001'
  | 'REG-002'
  | 'REG-003'
  | 'REG-004'
  | 'REG-005'
  | 'REG-006'
  | 'REG-007'
  | 'REG-008'
  | 'REG-009'
  | 'REG-010'
  | 'REG-011'
  | 'REG-012'
  | 'REG-013'
  | 'REG-014'
  | 'REG-015'
  | 'REG-016'
  | 'REG-017'
  | 'REG-018'
  | 'REG-019'
  | 'REG-020'
  | 'REG-021'
  | 'REG-022'
  | 'REG-023'
  | 'REG-024'
  | 'REG-025'
  | 'REG-026'
  | 'REG-027'
  | 'REG-028'
  | 'REG-029'
  | 'REG-030';

export interface GlobalRegistryDef {
  code: RegistryCode;
  name: string;
  description: string;
}

export type RegistryCategory = string;

export interface RegistryEntry {
  id: string;
  registryId: RegistryCode;
  componentId: string;
  parentId: string | null;
  componentName: string;
  componentType: ComponentLevel | string;
  version: string;
  status: ComponentStatus;
  owner: string;
  installationDate: string;
  lastUpdate: string;
  dependencyList: string[];
  navigationCategory: string;
  permissionProfile: string;
  healthStatus: 'HEALTHY' | 'DEGRADED' | 'CHECKING' | 'MAINTENANCE';
  compatibilityStatus: 'COMPATIBLE' | 'CHECKING' | 'INCOMPATIBLE';
  autoRegistered: boolean;
  metadata?: Record<string, any>;

  // Backward compatibility fields
  category?: string;
  code?: string;
  name?: string;
  registeredAt?: string;
}

export interface HierarchyNode {
  id: string;
  name: string;
  level: ComponentLevel;
  parentId: string | null;
  version: string;
  status: ComponentStatus;
  dependencies: string[];
  registryEntry: string;
  owner: string;
  updateHistory: Array<{
    timestamp: string;
    version: string;
    description: string;
    author: string;
  }>;
  rollbackHistory: Array<{
    timestamp: string;
    fromVersion: string;
    toVersion: string;
    reason: string;
  }>;
  metadata?: Record<string, any>;
  children?: HierarchyNode[];
}

export type DatabaseEngine = 'PostgreSQL' | 'MySQL' | 'MariaDB' | 'SQLite' | 'Microsoft SQL Server' | 'Oracle Database';

export type DatabaseConnectionType =
  | 'Internal'
  | 'External'
  | 'Local'
  | 'Remote'
  | 'Cloud'
  | 'Cluster'
  | 'Read Replica'
  | 'Primary Abstraction'
  | 'External Connector'
  | 'Local Isolated'
  | 'Cloud Cluster'
  | 'Remote Enterprise'
  | 'Cluster Read Replica'
  | 'Internal Database'
  | 'External Database'
  | 'Local Database'
  | 'Remote Database'
  | 'Cloud Database'
  | 'Cluster Database'
  | 'Offline Storage'
  | 'Hybrid Storage';

export interface DatabaseConfig {
  id: string;
  provider: DatabaseEngine;
  connectionType: DatabaseConnectionType;
  host: string;
  port: number;
  databaseName: string;
  username: string;
  connectionPooling: {
    min: number;
    max: number;
    idleTimeoutMs: number;
  };
  onlineMode: boolean;
  autoReconnect: boolean;
  status: 'Connected' | 'Connecting' | 'Disconnected' | 'Reconnecting' | 'Failed';
  activeConnections: number;
  latencyMs: number;
  isPrimary: boolean;
}

export type AdminModuleId =
  | 'MOD-001'
  | 'MOD-002'
  | 'MOD-003'
  | 'MOD-004'
  | 'MOD-005'
  | 'MOD-006'
  | 'MOD-007'
  | 'MOD-008'
  | 'MOD-009'
  | 'MOD-010'
  | 'MOD-011'
  | 'MOD-012'
  | 'MOD-013'
  | 'MOD-014'
  | 'MOD-015'
  | 'MOD-016'
  | 'MOD-DASH'
  | (string & {});

export type LifecycleOperation =
  | 'install'
  | 'update'
  | 'upgrade'
  | 'replace'
  | 'expand'
  | 'reduce'
  | 'hide'
  | 'unhide'
  | 'freeze'
  | 'restore'
  | 'rollback';

export interface UpdateHistoryItem {
  id: string;
  version: string;
  timestamp: string;
  author: string;
  summary: string;
  operation: LifecycleOperation;
  details?: string;
  registryTxId?: string;
}

export interface RollbackHistoryItem {
  id: string;
  fromVersion: string;
  toVersion: string;
  timestamp: string;
  executedBy: string;
  reason: string;
  registryTxId?: string;
}

export interface ModuleFunction {
  id: string; // Permanent ID, e.g. FN-001-01-01
  parentId: string; // Parent Feature ID
  code: string;
  name: string;
  version: string;
  status: ComponentStatus;
  description: string;
  registryRecordId: string;
  permissionProfile: string;
  dependencyList: string[];
  updateHistory: UpdateHistoryItem[];
  rollbackHistory: RollbackHistoryItem[];
  isZeroSideEffect?: boolean;
}

export interface ModuleFeature {
  id: string; // Permanent ID, e.g. FT-001-01-01
  parentId: string; // Parent Sub-Module ID
  code: string;
  name: string;
  version: string;
  status: ComponentStatus;
  description: string;
  registryRecordId: string;
  permissionProfile: string;
  dependencyList: string[];
  functions: ModuleFunction[];
  updateHistory: UpdateHistoryItem[];
  rollbackHistory: RollbackHistoryItem[];
}

export interface SubModuleItem {
  id: string; // e.g. SM-001
  permanentId: string;
  parentModuleId: AdminModuleId;
  parentId: string; // Permanent ID of parent AdminModule
  code: string;
  name: string;
  version: string;
  status: ComponentStatus;
  description: string;
  registryRecordId: string;
  permissionProfile: string;
  dependencyList: string[];
  features?: ModuleFeature[];
  updateHistory?: UpdateHistoryItem[];
  rollbackHistory?: RollbackHistoryItem[];
  lastActionAt?: string;
  lastAction?: string;
  visibility?: 'visible' | 'hidden';
  visibilityLevel?: number;
}

export interface AdminModule {
  id: AdminModuleId;
  permanentId: string;
  parentId: string;
  code: string;
  name: string;
  version: string;
  status: ComponentStatus;
  description: string;
  purpose: string;
  registryRecordId: string;
  permissionProfile: string;
  dependencyList: string[];
  subModules: SubModuleItem[];
  updateHistory?: UpdateHistoryItem[];
  rollbackHistory?: RollbackHistoryItem[];
  visibility?: 'visible' | 'hidden';
}

export interface LauncherStep {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  timestamp?: string;
  detail?: string;
}

export type BuildTargetOS = 'Android' | 'iOS' | 'Web' | 'PWA' | 'Windows' | 'Linux' | 'macOS';

export type AppArchitectureType =
  | 'Single Application'
  | 'Multiple Independent Applications'
  | 'Single-Tenant'
  | 'Multi-Tenant'
  | 'Offline Application'
  | 'Online Application'
  | 'Hybrid Application';

export interface PlatformApplication {
  id: string;
  name: string;
  version: string;
  architectureType: AppArchitectureType;
  targets: BuildTargetOS[];
  status: ComponentStatus;
  owner: string;
  createdAt: string;
  updatedAt: string;
  tenantCount?: number;
  description: string;
  childTrackingIntegration?: {
    enabled: boolean;
    classification: 'CHILD_APP' | 'STANDARD_APP';
    connectorId: string;
    appRegistrationId: string | null;
    apiEndpoint: string;
    connectionValidated: boolean;
  };
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  moduleId?: string;
  read: boolean;
}

// CMD-005 Enterprise Navigation & Workspace Architecture Types
export type NavigationGroupId =
  | 'NAV-001'
  | 'NAV-002'
  | 'NAV-003'
  | 'NAV-004'
  | 'NAV-005'
  | 'NAV-006'
  | 'NAV-007'
  | 'NAV-008';

export interface NavigationItem {
  id: string;
  label: string;
  badge?: string;
  targetTab: string;
  parentModuleId?: AdminModuleId;
  subModuleId?: string;
  permissions: string[];
  displayOrder: number;
  visible: boolean;
  registryRecordId: string;
  iconName?: string;
  description?: string;
  subSection?: string;
}

export interface NavigationGroup {
  id: NavigationGroupId;
  code: string;
  title: string;
  description: string;
  iconName: string;
  order: number;
  items: NavigationItem[];
  autoRegisteredCount: number;
}

export type SnapPreset = 'normal' | 'split-left' | 'split-right' | 'grid-top-left' | 'grid-top-right' | 'grid-bottom-left' | 'grid-bottom-right' | 'fullscreen';

export interface WorkspaceWindow {
  id: string;
  title: string;
  subtitle?: string;
  iconName?: string;
  moduleId?: string;
  subModuleId?: string;
  isPinned: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  isClosed: boolean;
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex: number;
  snapLayout: SnapPreset;
  activeTab?: string;
  contentCategory?: 'module' | 'submodule' | 'app' | 'registry' | 'kernel' | 'custom';
  data?: any;
}

export interface WorkspaceSession {
  id: string;
  activeWorkspaceName: string;
  openWindows: WorkspaceWindow[];
  activeWindowId: string | null;
  expandedNavGroup: NavigationGroupId;
  layoutPreset: 'default' | 'multi-window' | 'split' | 'grid' | 'fullscreen';
  lastSavedAt: string;
}

export type AISearchSource =
  | 'Internal Registry'
  | 'Internal Documentation'
  | 'Internal Database'
  | 'Installed Applications'
  | 'Permanent Built-In Foundation'
  | 'External AI Provider'
  | 'Real Module Registry'
  | 'THEMES Module'
  | 'FINALIZE APP Module'
  | 'GLOBAL COMMUNICATION Module'
  | 'UPDATE CENTER Module'
  | 'HEALTH & AI MONITOR Module'
  | (string & {});

export type AISearchCategory =
  | 'Application'
  | 'Module'
  | 'Sub-Module'
  | 'Feature'
  | 'Function'
  | 'Setting'
  | 'Documentation'
  | 'Registry'
  | 'Log'
  | 'AI Knowledge';

export interface AISearchResult {
  id: string;
  title: string;
  subtitle: string;
  type: AISearchCategory;
  source: AISearchSource;
  targetTab: string;
  subModuleId?: string;
  relevanceScore: number;
  snippet: string;
  tags?: string[];
}

export interface SystemHealthMetrics {
  kernelVersion: string;
  cpuUsagePct: number;
  memoryUsageMb: number;
  totalMemoryMb: number;
  activeApiServices: number;
  activeDatabaseConnections: number;
  registryCount: number;
  uptimeSeconds: number;
  lastBackupAt: string;
  status: 'OPERATIONAL' | 'DEGRADED' | 'MAINTENANCE';
}

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  role: 'Super Admin' | 'Architect' | 'Developer' | 'Operator' | 'Auditor';
  status: 'Active' | 'Locked' | 'Pending';
  lastLoginAt: string;
  permissions: string[];
}

export type KernelModuleId =
  | 'KM-001'
  | 'KM-002'
  | 'KM-003'
  | 'KM-004'
  | 'KM-005'
  | 'KM-006'
  | 'KM-007'
  | 'KM-008'
  | 'KM-009'
  | 'KM-010'
  | 'KM-011'
  | 'KM-012'
  | 'KM-013'
  | 'KM-014'
  | 'KM-015'
  | 'KM-016'
  | 'KM-017'
  | 'KM-018';

export interface KernelModule {
  id: KernelModuleId;
  code: string;
  name: string;
  version: string;
  status: ComponentStatus;
  description: string;
  autoRegistered: boolean;
  dependencies: string[];
  compatibilityStatus: 'COMPATIBLE' | 'DEPRECATED' | 'VERIFYING';
  updateHistory: Array<{
    timestamp: string;
    version: string;
    description: string;
    author: string;
  }>;
  upgradeHistory: Array<{
    timestamp: string;
    fromVersion: string;
    toVersion: string;
    author: string;
  }>;
  rollbackHistory: Array<{
    timestamp: string;
    fromVersion: string;
    toVersion: string;
    reason: string;
  }>;
}

export interface KernelStartupStep {
  stepNumber: number;
  title: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  durationMs: number;
  detail: string;
}

// CMD-006 Security & Access Architecture Interfaces
export type SecurityLayerId =
  | 'SEC-001'
  | 'SEC-002'
  | 'SEC-003'
  | 'SEC-004'
  | 'SEC-005'
  | 'SEC-006'
  | 'SEC-007'
  | 'SEC-008'
  | 'SEC-009'
  | 'SEC-010';

export interface SecurityLayer {
  id: SecurityLayerId;
  code: string;
  name: string;
  description: string;
  status: 'Enforcing' | 'Active' | 'AuditOnly' | 'Disabled';
  policyCount: number;
  lastAuditAt: string;
  enforcesInheritance: boolean;
  securityLevel: string;
  metrics: {
    passedChecks: number;
    failedChecks: number;
    blockedThreats: number;
  };
}

export interface OwnerSuperAdminProfile {
  email: string; // mm.yongcoder@gmail.com
  role: 'Owner Super Admin';
  status: 'ACTIVE_PERMANENT';
  isUnremovable: boolean;
  registeredAt: string;
  exclusiveAuthorities: string[];
  mfaEnabled: boolean;
  sessionToken: string;
}

export type AuthMethod =
  | 'UsernamePassword'
  | 'PIN'
  | 'Passphrase'
  | 'MultiFactor'
  | 'Biometrics'
  | 'EnterpriseSSO'
  | 'Web3MetaMask';

export interface AuthMethodStatus {
  method: AuthMethod;
  label: string;
  enabled: boolean;
  isRequiredForOwner: boolean;
  description: string;
  iconName: string;
}

export type SecurityLevelScope =
  | 'Platform'
  | 'Application'
  | 'Module'
  | 'SubModule'
  | 'Feature'
  | 'Function';

export type GranularPermission =
  | 'View'
  | 'Create'
  | 'Edit'
  | 'Delete'
  | 'Install'
  | 'Update'
  | 'Upgrade'
  | 'Restore'
  | 'Export'
  | 'Import'
  | 'Build'
  | 'Deploy'
  | 'Approve'
  | 'FullControl';

export interface UserSession {
  id: string;
  userId: string;
  username: string;
  email: string;
  role: string;
  applicationId: string;
  workspaceId: string;
  deviceInfo: string;
  ipAddress: string;
  loginTime: string;
  lastActivityTime: string;
  status: 'Active' | 'Expired' | 'Terminated' | 'Locked';
  mfaVerified: boolean;
}

export type AuditEventCategory =
  | 'Login'
  | 'Logout'
  | 'Installation'
  | 'Update'
  | 'Upgrade'
  | 'Build'
  | 'Deployment'
  | 'Backup'
  | 'Restore'
  | 'Registry'
  | 'SecurityEvent'
  | 'ConfigChange'
  | 'Governance'
  | 'SystemAlert'
  | 'AI_Command';

export interface AuditEvent {
  id: string;
  timestamp: string;
  category: AuditEventCategory;
  actorEmail: string;
  actorRole: string;
  targetComponent: string;
  outcome: 'SUCCESS' | 'FAILURE' | 'DENIED' | 'WARNED';
  details: string;
  ipAddress: string;
  layerId: SecurityLayerId;
}

export interface SecurityPolicyConfig {
  id: string;
  code: string;
  name: string;
  layerId: SecurityLayerId;
  enabled: boolean;
  ownerOnly: boolean;
  inheritedByApps: boolean;
  description: string;
  lastUpdated: string;
}

// CMD-007 Database & Data Management Architecture Types
export type DatabaseProviderId =
  | 'DB-001'
  | 'DB-002'
  | 'DB-003'
  | 'DB-004'
  | 'DB-005'
  | 'DB-006'
  | 'DB-007';

export interface DatabaseProviderDef {
  id: DatabaseProviderId;
  code: DatabaseProviderId;
  name: string;
  category: 'Relational' | 'Embedded' | 'Enterprise' | 'Custom';
  status: 'Active' | 'Available' | 'Configured';
  version: string;
  driverName: string;
  supportsTransactions: boolean;
  supportsPointInTimeRestore: boolean;
  supportsReplication: boolean;
  supportsCloudSync: boolean;
  defaultPort: number;
  description: string;
}

export type DBMModuleCode =
  | 'DBM-001'
  | 'DBM-002'
  | 'DBM-003'
  | 'DBM-004'
  | 'DBM-005'
  | 'DBM-006'
  | 'DBM-007'
  | 'DBM-008'
  | 'DBM-009'
  | 'DBM-010'
  | 'DBM-011'
  | 'DBM-012';

export interface DatabaseManagementModuleDef {
  id: string;
  code: DBMModuleCode;
  name: string;
  status: 'Operational' | 'Degraded' | 'Maintenance';
  description: string;
  activeProcesses: number;
  lastExecutionAt: string;
  healthScore: number;
}

export interface DatabaseConnectionProfile {
  id: string;
  connectionName: string;
  providerId: DatabaseProviderId;
  connectionType: DatabaseConnectionType;
  host: string;
  port: number;
  databaseName: string;
  username: string;
  sslEnabled: boolean;
  status: 'Connected' | 'Disconnected' | 'Reconnecting' | 'Degraded';
  poolSize: number;
  activePoolConnections: number;
  latencyMs: number;
  isPrimary: boolean;
  isReadOnly: boolean;
  lastVerifiedAt: string;
}

export type DatabaseBackupType =
  | 'Full'
  | 'Incremental'
  | 'Differential'
  | 'Snapshot'
  | 'Scheduled'
  | 'Manual'
  | 'Automatic'
  | 'Compressed'
  | 'Encrypted'
  | 'Cloud';

export interface DatabaseBackupJob {
  id: string;
  jobName: string;
  connectionId: string;
  backupType: DatabaseBackupType;
  status: 'Completed' | 'In Progress' | 'Failed' | 'Scheduled';
  sizeBytes: number;
  sizeFormatted: string;
  checksum: string;
  isEncrypted: boolean;
  isCompressed: boolean;
  storageLocation: string;
  createdAt: string;
  durationMs: number;
  globalRegistryRef: string;
}

export type DatabaseRestoreType =
  | 'Full Restore'
  | 'Selective Restore'
  | 'Snapshot Restore'
  | 'Version Restore'
  | 'Point-in-Time Restore'
  | 'Restore Verification'
  | 'Restore Simulation';

export interface DatabaseRestoreJob {
  id: string;
  backupJobId: string;
  targetConnectionId: string;
  restoreType: DatabaseRestoreType;
  status: 'Verified' | 'Completed' | 'Simulation Passed' | 'In Progress' | 'Failed';
  restoredTablesCount: number;
  restoredRowsCount: number;
  simulationNotes: string;
  executedBy: string;
  timestamp: string;
  globalRegistryRef: string;
}

export type DatabaseSyncMode = 'Online Sync' | 'Offline Sync' | 'Scheduled Sync' | 'Manual Sync';

export interface DatabaseSyncJob {
  id: string;
  sourceConnectionId: string;
  targetConnectionId: string;
  syncMode: DatabaseSyncMode;
  status: 'Synced' | 'Syncing' | 'Conflict Resolved' | 'Failed';
  pendingChangesCount: number;
  conflictsDetected: number;
  conflictsResolved: number;
  lastSyncAt: string;
  validationStatus: 'VALIDATED' | 'PENDING' | 'WARNING';
}

export interface DatabaseMigrationRecord {
  id: string;
  migrationCode: string;
  version: string;
  connectionId: string;
  description: string;
  status: 'Applied' | 'Rolled Back' | 'Pending';
  rollbackPointCreated: boolean;
  rollbackPointId: string;
  appliedAt: string;
  executionTimeMs: number;
}

export interface DatabaseHealthDetail {
  status: 'Healthy' | 'Warning' | 'Critical';
  activeConnectionsCount: number;
  maxConnectionsAllowed: number;
  cpuUsagePct: number;
  memoryUsagePct: number;
  storageCapacityUsedPct: number;
  storageCapacityTotalGb: number;
  avgQueryResponseTimeMs: number;
  activeTransactions: number;
  replicationLagSeconds: number;
  syncDelaySeconds: number;
  lastHealthCheckAt: string;
}

export interface ApplicationDatabaseModel {
  applicationId: string;
  applicationName: string;
  databaseProfileName: string;
  providerId: DatabaseProviderId;
  connectionId: string;
  databaseVersion: string;
  schemaVersion: string;
  migrationsCount: number;
  backupsCount: number;
  restoresCount: number;
  lastSyncAt: string;
  healthStatus: 'Healthy' | 'Warning' | 'Critical';
}

// CMD-008 Enterprise Launcher Architecture Types
export type LauncherModuleId =
  | 'LM-001'
  | 'LM-002'
  | 'LM-003'
  | 'LM-004'
  | 'LM-005'
  | 'LM-006'
  | 'LM-007'
  | 'LM-008'
  | 'LM-009'
  | 'LM-010'
  | 'LM-011'
  | 'LM-012';

export interface LauncherModuleDef {
  id: LauncherModuleId;
  code: string;
  name: string;
  description: string;
  status: 'Active' | 'Initializing' | 'Standby' | 'Error' | 'Disabled';
  healthScore: number;
  lastCheckAt: string;
  category: 'Core Boot' | 'System Controller' | 'Monitor & Recovery' | 'Lifecycle Management';
}

export interface StartupStepDetail {
  stepNumber: number;
  stepCode: string;
  name: string;
  targetModule: string;
  status: 'Completed' | 'In Progress' | 'Pending' | 'Failed' | 'Skipped';
  durationMs: number;
  logDetails: string;
  timestamp: string;
}

export interface LauncherConsoleTelemetry {
  startupProgressPct: number;
  databaseStatus: string;
  registryStatus: string;
  applicationStatus: string;
  moduleStatus: string;
  aiStatus: string;
  apiStatus: string;
  buildStatus: string;
  warningsCount: number;
  errorsCount: number;
  recoveryActionsCount: number;
  cpuLoadPct: number;
  memoryUsageMb: number;
  uptimeSeconds: number;
}

export type ApplicationStateStage =
  | 'No Application'
  | 'Application Restored'
  | 'Application Registered'
  | 'Application Loaded'
  | 'Workspace Ready'
  | 'Application Running';

export interface ApplicationStateRecord {
  id: string;
  appId: string;
  appName: string;
  state: ApplicationStateStage;
  loadedModules: string[];
  lastActiveSession: string;
  workspaceConfig: {
    layoutMode: string;
    activeTabs: string[];
    sidebarCollapsed: boolean;
  };
  updatedAt: string;
}

export interface LauncherRecoveryRecord {
  id: string;
  failureId: string;
  failedStep: string;
  failureReason: string;
  rootCause: string;
  recoveryOption: 'Restore Previous Configuration' | 'Retry Startup' | 'Open Diagnostic Console' | 'Fallback to Emergency Safe Mode';
  outcome: 'SUCCESS' | 'FAILED' | 'PENDING';
  executedAt: string;
}

export interface LauncherShutdownRecord {
  id: string;
  action: string;
  status: 'Completed' | 'In Progress';
  details: string;
  timestamp: string;
}

// CMD-010 Application Development Framework Types
export type FrameworkModuleCode =
  | 'AF-001'
  | 'AF-002'
  | 'AF-003'
  | 'AF-004'
  | 'AF-005'
  | 'AF-006'
  | 'AF-007'
  | 'AF-008'
  | 'AF-009'
  | 'AF-010'
  | 'AF-011'
  | 'AF-012'
  | 'AF-013'
  | 'AF-014'
  | 'AF-015';

export interface FrameworkModuleDef {
  id: string;
  code: FrameworkModuleCode;
  name: string;
  category: string;
  status: 'Active' | 'Ready' | 'Standby' | 'Configured';
  description: string;
  lastCheckAt: string;
}

export interface AppLifecycleStage {
  stageNumber: number;
  stageCode: string;
  name: string;
  description: string;
  status: 'Completed' | 'Active' | 'Pending';
}

export type TenancyModel =
  | 'Single User'
  | 'Multi User'
  | 'Single Tenant'
  | 'Multi Tenant'
  | 'Branch-Based'
  | 'Organization-Based'
  | 'Enterprise Deployment';

export interface AppTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  defaultModules: string[];
  icon: string;
}

export type FrameworkAppType =
  | 'Android'
  | 'iOS'
  | 'Web Application'
  | 'Progressive Web App (PWA)'
  | 'Windows Desktop'
  | 'Linux Desktop'
  | 'macOS Desktop'
  | 'API Service'
  | 'Hybrid Application'
  | 'Multi-Platform Application';

export type ModuleManagementOp =
  | 'Install'
  | 'Update'
  | 'Upgrade'
  | 'Replace'
  | 'Expand'
  | 'Reduce'
  | 'Hide'
  | 'Unhide'
  | 'Freeze'
  | 'Rollback'
  | 'Restore'
  | 'Remove';

export interface FrameworkAppRecord {
  appId: string;
  name: string;
  appType: FrameworkAppType;
  tenancyModel: TenancyModel;
  templateName: string;
  currentStage: string;
  modulesCount: number;
  registryRecordId: string;
  version: string;
  qualityPassed: boolean;
  createdAt: string;
}

export interface AiAssistanceSuggestion {
  id: string;
  category: 'Architecture' | 'Code Generation' | 'Test Cases' | 'Performance' | 'Upgrade Planning';
  title: string;
  suggestion: string;
  confidenceScore: number;
  status: 'Pending Approval' | 'Approved' | 'Applied';
  timestamp: string;
}

export type BuildModuleCode =
  | 'BM-001'
  | 'BM-002'
  | 'BM-003'
  | 'BM-004'
  | 'BM-005'
  | 'BM-006'
  | 'BM-007'
  | 'BM-008'
  | 'BM-009'
  | 'BM-010'
  | 'BM-011'
  | 'BM-012';

export interface BuildModuleDef {
  id: string;
  code: BuildModuleCode;
  name: string;
  category: string;
  status: 'Active' | 'Ready' | 'Standby' | 'Building' | 'Error';
  description: string;
  lastCheckAt: string;
}

export type BuildTarget =
  | 'Android APK'
  | 'Android AAB'
  | 'iOS IPA'
  | 'Web Application'
  | 'Progressive Web App (PWA)'
  | 'Windows Application'
  | 'Linux Application'
  | 'macOS Application'
  | 'Docker Container'
  | 'Cloud Deployment Package';

export type BuildEnvironment =
  | 'Local Build'
  | 'Remote Build'
  | 'Cloud Build'
  | 'Offline Build'
  | 'Online Build'
  | 'Hybrid Build';

export interface BuildPipelineStep {
  stepNumber: number;
  stepCode: string;
  name: string;
  status: 'Completed' | 'In Progress' | 'Pending' | 'Failed' | 'Skipped';
  durationMs: number;
  details: string;
  timestamp: string;
}

export type DeploymentTargetType =
  | 'Local Device'
  | 'Local Server'
  | 'Cloud Server'
  | 'Private Server'
  | 'Enterprise Server'
  | 'Test Environment'
  | 'Production Environment';

export interface BuildRecord {
  buildId: string;
  projectId: string;
  appId: string;
  appName: string;
  version: string;
  buildTarget: BuildTarget;
  environment: BuildEnvironment;
  status: 'SUCCESS' | 'FAILED' | 'BUILDING' | 'VERIFYING' | 'DEPLOYED';
  durationSeconds: number;
  buildUser: string;
  buildDate: string;
  deploymentStatus: 'Deployed' | 'Staged' | 'Pending' | 'Published' | 'Rollback Available';
  artifactName: string;
  artifactSizeMb: number;
  digitalSignature: string;
  qualityScore: number;
}

export interface DeploymentRecord {
  id: string;
  buildId: string;
  appName: string;
  targetName: DeploymentTargetType;
  status: 'Deployed' | 'In Progress' | 'Failed' | 'Rolled Back';
  deployedAt: string;
  deployedBy: string;
  environmentUrl: string;
}

export interface BuildQualityReport {
  projectIntegrity: boolean;
  registryIntegrity: boolean;
  dependencyIntegrity: boolean;
  securityCompliance: boolean;
  packageCompleteness: boolean;
  versionCompatibility: boolean;
  platformCompatibility: boolean;
  overallScore: number;
}

// CMD-011 Enterprise AI Platform Architecture Types
export type AiModuleCode =
  | 'AI-001'
  | 'AI-002'
  | 'AI-003'
  | 'AI-004'
  | 'AI-005'
  | 'AI-006'
  | 'AI-007'
  | 'AI-008'
  | 'AI-009'
  | 'AI-010'
  | 'AI-011'
  | 'AI-012'
  | 'AI-013'
  | 'AI-014'
  | 'AI-015'
  | 'AI-016'
  | 'AI-017'
  | 'AI-018'
  | 'AI-019'
  | 'AI-020';

export interface AiModuleDef {
  id: string;
  code: AiModuleCode;
  name: string;
  category: string;
  status: 'Active' | 'Ready' | 'Standby' | 'Processing';
  description: string;
  lastCheckAt: string;
}

export type AiProviderType =
  | 'Google Gemini'
  | 'OpenAI'
  | 'Anthropic Claude'
  | 'Microsoft AI'
  | 'Local AI Models'
  | 'Offline AI Models'
  | 'Enterprise AI Servers'
  | 'DeepSeek'
  | 'Groq'
  | 'Custom Endpoint';

export type AiProviderPriority = 'PRIMARY' | 'SECONDARY' | 'TERTIARY' | 'QUATERNARY' | 'STANDBY';
export type AiProviderCategory = 'Cloud Commercial' | 'Cloud Open Weights' | 'Self-Hosted / Local' | 'Enterprise Proxy';
export type AiAuthType = 'Bearer Token' | 'x-api-key Header' | 'Query Parameter' | 'Custom Header' | 'None (Local)';
export type AiHealthStatus = 'HEALTHY' | 'WARNING' | 'ERROR' | 'UNREACHABLE' | 'STANDBY';

export interface AiModelSpec {
  id: string;
  modelId?: string;
  name: string;
  description: string;
  contextWindowTokens: number;
  maxOutputTokens: number;
  capabilities: ('Text' | 'Code' | 'Vision' | 'Audio' | 'Reasoning' | 'Tools' | 'Streaming')[];
  isDefault?: boolean;
  tier?: 'PRO' | 'FLASH' | 'LITE' | 'REASONING';
  speedRating?: string;
}

export interface AiQuotaMetrics {
  rpmLimit: number;
  tpmLimit: number;
  dailyLimit: number;
  currentRpm: number;
  currentTpm: number;
  currentDailyReqs: number;
  quotaUsedPct: number;
  resetTime: string;
  requestsToday?: number;
  requestsPerMinuteLimit?: number;
  tokensToday?: number;
}

export interface AiRetryConfig {
  maxRetries: number;
  baseDelayMs: number;
  maxDelayMs: number;
  jitterFactor: number;
}

export interface AiProviderConnector {
  id: string;
  name: string;
  type: AiProviderType;
  providerCode?: string;
  category?: AiProviderCategory;
  apiEndpoint?: string;
  authType?: AiAuthType;
  customHeaderName?: string;
  hasKeyConfigured?: boolean;
  maskedKey?: string;
  priority?: AiProviderPriority;
  isInstalled: boolean;
  isConnected: boolean;
  latencyMs: number;
  modelCount: number;
  status: 'Active' | 'Ready' | 'Offline' | 'Standby' | 'Rate Limited' | 'Degraded';
  healthStatus?: AiHealthStatus;
  consecutiveErrors?: number;
  lastPingAt: string;
  models?: AiModelSpec[];
  activeModel?: string;
  quota?: AiQuotaMetrics;
  retryConfig?: AiRetryConfig;
  version?: string;
  autoFailoverEnabled?: boolean;
  lastTestResult?: {
    success: boolean;
    latencyMs: number;
    httpStatus: number;
    message: string;
    testedAt: string;
  };
}

export type AiRoutingMode = 'PRIORITY_FAILOVER' | 'AUTO_SELECT_LATENCY' | 'MANUAL_LOCK';

export interface AiEngineSettings {
  routingMode: AiRoutingMode;
  manualProviderId: string | null;
  offlineModeActive: boolean;
  globalRateLimitThresholdPct: number;
  autoFailoverEnabled: boolean;
  totalQueriesProcessed: number;
  failoverCount: number;
  lastAutoIntegrationAt: string;
}

export type AiExecutionLevelNum = 1 | 2 | 3 | 4 | 5;

export interface AiExecutionLevelDef {
  level: AiExecutionLevelNum;
  name: string;
  description: string;
  approvalRequired: boolean;
  ownerOnly: boolean;
}

export type AiSearchSource =
  | 'Internal Registry'
  | 'Installed Applications'
  | 'Installed Modules'
  | 'Documentation'
  | 'Database Metadata'
  | 'Logs'
  | 'Build History'
  | 'Backup History'
  | 'AI Knowledge Base'
  | 'External AI Search'
  | 'External Internet Search';

export interface AiGatewayRequest {
  id: string;
  callerId: string;
  targetModule: AiModuleCode;
  prompt: string;
  provider: AiProviderType;
  model: string;
  executionLevel: AiExecutionLevelNum;
  status: 'Completed' | 'Pending Approval' | 'Executing' | 'Failed';
  response: string;
  durationMs: number;
  timestamp: string;
}

export interface AiAuditLedgerRecord {
  id: string;
  requestId: string;
  callerId: string;
  action: string;
  provider: AiProviderType;
  executionLevel: AiExecutionLevelNum;
  status: 'SUCCESS' | 'REJECTED' | 'ROLLED_BACK';
  rollbackSupported: boolean;
  timestamp: string;
  details: string;
}

// CMD-012 Enterprise Backup, Restore & Recovery Types
export type BkModuleCode =
  | 'BK-001'
  | 'BK-002'
  | 'BK-003'
  | 'BK-004'
  | 'BK-005'
  | 'BK-006'
  | 'BK-007'
  | 'BK-008'
  | 'BK-009'
  | 'BK-010'
  | 'BK-011'
  | 'BK-012'
  | 'BK-013'
  | 'BK-014'
  | 'BK-015';

export interface BkModuleDef {
  id: string;
  code: BkModuleCode;
  name: string;
  category: string;
  status: 'Active' | 'Ready' | 'Standby' | 'Verifying';
  description: string;
  lastCheckAt: string;
}

// M2 Master Unified 4-Scope Backup Standard
export type M2UnifiedBackupScope = 'FULL' | 'CORE' | 'MODULE' | 'RESTORE_POINT';

export interface M2BackupManifest {
  manifestVersion: string; // e.g. '2.1.0-UNIFIED'
  backupId: string;
  backupType: M2UnifiedBackupScope;
  scope: string; // 'FULL' | 'CORE' | 'MODULE' | 'RESTORE_POINT'
  targetModuleId?: string;
  targetModuleVersion?: string;
  coreVersion: string;
  m2Version: string;
  createdAt: string;
  purpose: string;
  restoreTarget: string;
  dependencies: string[];
  packageInfo: {
    format: string; // 'M2_RECOVERY_CONTAINER_V2'
    compression: 'GZIP' | 'DEFLATE' | 'NONE';
    sizeBytes: number;
    sizeMb: number;
  };
  integrity: {
    sha256Checksum: string;
    digitalSignature: string;
    verified: boolean;
  };
  sourceSystem: {
    platform: string;
    nodeEnv: string;
    sourceHostname: string;
    actorEmail: string;
  };
}

export type BackupType =
  | 'FULL'
  | 'CORE'
  | 'MODULE'
  | 'RESTORE_POINT'
  | 'Full Platform Backup'
  | 'Full Application Backup'
  | 'Workspace Backup'
  | 'Module Backup'
  | 'Sub-Module Backup'
  | 'Registry Backup'
  | 'Database Backup'
  | 'Configuration Backup'
  | 'Theme Backup'
  | 'Plugin Backup'
  | 'AI Configuration Backup'
  | 'User Settings Backup'
  | 'Incremental Backup'
  | 'Differential Backup'
  | 'Snapshot Backup';

export type RestoreType =
  | 'FULL'
  | 'CORE'
  | 'MODULE'
  | 'RESTORE_POINT'
  | 'TRANSACTIONAL_ROLLBACK'
  | 'FULL_RESTORE'
  | 'Full Platform Restore'
  | 'Application Restore'
  | 'Workspace Restore'
  | 'Module Restore'
  | 'Sub-Module Restore'
  | 'Database Restore'
  | 'Registry Restore'
  | 'Snapshot Restore'
  | 'Version Restore'
  | 'Point Restore'
  | 'Selective Restore';

export type BackupStorageTarget =
  | 'Local Storage'
  | 'External Drive'
  | 'Network Storage'
  | 'NAS'
  | 'Cloud Storage'
  | 'Enterprise Storage'
  | 'Offline Archive';

export interface BackupVerificationReport {
  registryIntegrity: boolean;
  databaseIntegrity: boolean;
  fileIntegrity: boolean;
  dependencyIntegrity: boolean;
  versionCompatibility: boolean;
  backupCompleteness: boolean;
  digitalSignatureValid: boolean;
  isPassed: boolean;
}

export interface BackupRecord {
  id: string; // Unique Backup ID
  name: string;
  backupType: BackupType;
  unifiedScope?: M2UnifiedBackupScope;
  targetModuleId?: string;
  targetModuleVersion?: string;
  manifest?: M2BackupManifest;
  targetName: string;
  sizeMb: number;
  storageTarget: BackupStorageTarget;
  verification: BackupVerificationReport;
  digitalSignature: string;
  createdAt: string;
  status: 'Verified & Active' | 'Staging' | 'Archived' | 'Corrupted';
  version: string;
  isEncrypted: boolean;
  isCompressed: boolean;
}

export interface RestoreJobRecord {
  id: string;
  backupId: string;
  restoreType: RestoreType;
  targetScope: string;
  validationPassed: boolean;
  status: 'Completed' | 'Pending Validation' | 'In Progress' | 'Failed';
  durationMs: number;
  executedAt: string;
  actorEmail: string;
  details: string;
}

export interface MigrationJobRecord {
  id: string;
  migrationScope: 'Complete Platform' | 'Single Application' | 'Workspace' | 'Module' | 'Database' | 'Configuration' | 'AI Configuration';
  sourceEnv: string;
  targetEnv: string;
  registryUpdated: boolean;
  status: 'Completed' | 'In Progress' | 'Failed';
  timestamp: string;
  details: string;
}

// CMD-013 Enterprise Update, Upgrade & Version Architecture Types
export type VerModuleCode =
  | 'VER-001'
  | 'VER-002'
  | 'VER-003'
  | 'VER-004'
  | 'VER-005'
  | 'VER-006'
  | 'VER-007'
  | 'VER-008'
  | 'VER-009'
  | 'VER-010'
  | 'VER-011'
  | 'VER-012'
  | 'VER-013'
  | 'VER-014'
  | 'VER-015';

export interface VerModuleDef {
  id: string;
  code: VerModuleCode;
  name: string;
  description: string;
  status: 'Active' | 'Validating' | 'Standby';
  category: 'Core Management' | 'Validation' | 'Protection & AI' | 'Integration';
  lastCheckAt: string;
}

export type VersionLevel =
  | 'Platform Version'
  | 'Application Version'
  | 'Module Version'
  | 'Sub-Module Version'
  | 'Feature Version'
  | 'Function Version'
  | 'Database Schema Version'
  | 'API Version'
  | 'AI Provider Version'
  | 'Theme Version'
  | 'Plugin Version';

export type ChangeOperation =
  | 'Install'
  | 'Update'
  | 'Upgrade'
  | 'Replace'
  | 'Expand'
  | 'Reduce'
  | 'Rename'
  | 'Move'
  | 'Hide'
  | 'Unhide'
  | 'Freeze'
  | 'Unfreeze'
  | 'Archive'
  | 'Restore'
  | 'Rollback'
  | 'Remove'
  | 'Clone';

export type ApprovalStatus =
  | 'Auto-Approved'
  | 'Pending Owner Approval'
  | 'Approved'
  | 'Rejected';

export interface ChangeReleaseRecord {
  id: string; // Change ID e.g. CHG-2026-001
  componentId: string; // e.g. M2-CORE, CMD-012, APP-ANALYTICS
  parentId: string; // Parent Component ID
  registryId: string; // Global Registry ID e.g. REG-012
  versionLevel: VersionLevel;
  operation: ChangeOperation;
  previousVersion: string;
  newVersion: string;
  approvalStatus: ApprovalStatus;
  requiresOwnerApproval: boolean;
  snapshotId: string;
  rollbackPointId: string;
  auditRecordId: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'Deployed' | 'Pending Approval' | 'Rolled Back' | 'Failed';
  details: string;
  executedBy: string;
  executedAt: string;
}

export interface AiChangeAnalysisReport {
  changeId: string;
  duplicateFunctionalityDetected: boolean;
  conflictDetected: boolean;
  dependencyImpact: string;
  recommendedUpgradePath: string;
  predictedCompatibility: '100% Compatible' | 'Minor Warnings' | 'Breaking Changes';
  recommendedMergeOpportunities: string[];
  suggestedRollbackStrategy: string;
  estimatedRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

// CMD-015 Master Installation Sequence & Bootstrap Architecture Types
export type InstallPhaseNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;

export interface InstallPhaseDef {
  phaseNumber: InstallPhaseNumber;
  code: string;
  name: string;
  description: string;
  status: 'Completed' | 'Executing' | 'Pending';
  verifiedAt: string;
  targetCmd: string;
}

export interface BootstrapSequenceStep {
  stepNumber: number;
  name: string;
  status: 'PASSED' | 'PENDING' | 'EXECUTING';
  subsystem: string;
  details: string;
}

export interface InstallationValidationReport {
  id: string;
  timestamp: string;
  platformIntegrity: boolean;
  registryIntegrity: boolean;
  securityVerified: boolean;
  databaseConnected: boolean;
  dependenciesValidated: boolean;
  versionCompatibility: boolean;
  backupAvailable: boolean;
  rollbackAvailable: boolean;
  aiConfigured: boolean;
  navigationRegistered: boolean;
  documentationComplete: boolean;
  overallPassed: boolean;
  passedCheckCount: number;
  totalCheckCount: number;
  details: string[];
}

export interface PhaseABlueprintMatrixItem {
  cmdId: string;
  name: string;
  status: '100% COMPLETE';
  category: string;
  version: string;
  completedAt: string;
}

export type GovModuleCode =
  | 'GOV-001'
  | 'GOV-002'
  | 'GOV-003'
  | 'GOV-004'
  | 'GOV-005'
  | 'GOV-006'
  | 'GOV-007'
  | 'GOV-008'
  | 'GOV-009'
  | 'GOV-010'
  | 'GOV-011'
  | 'GOV-012'
  | 'GOV-013'
  | 'GOV-014'
  | 'GOV-015';

export interface GovModuleDef {
  id: string;
  code: GovModuleCode;
  name: string;
  description: string;
  status: 'Active' | 'Validating' | 'Enforcing';
  category:
    | 'Architecture & Registry'
    | 'Standards & Quality'
    | 'Security & Database'
    | 'AI & Release'
    | 'Governance & Compliance';
  lastAuditAt: string;
}

export interface QualityGateResult {
  componentId: string;
  architectureValidation: boolean;
  registryValidation: boolean;
  securityValidation: boolean;
  dependencyValidation: boolean;
  databaseValidation: boolean;
  aiValidation: boolean;
  buildValidation: boolean;
  documentationValidation: boolean;
  overallPassed: boolean;
  score: number;
  auditedAt: string;
  details: string[];
}

export interface GovernancePolicyRule {
  id: string;
  category: string;
  ruleName: string;
  requirement: string;
  enforcementLevel: 'MANDATORY_CONSTITUTION' | 'STRICT_POLICY' | 'STANDARD';
  status: 'ENFORCED' | 'AUDITED_PASS';
  affectedComponentsCount: number;
}

export interface ComponentComplianceRecord {
  componentId: string;
  parentId: string;
  registryId: string;
  version: string;
  owner: string;
  dependencies: string[];
  permissionProfile: string;
  documentationStatus: 'Complete' | 'Partial' | 'Missing';
  healthStatus: 'Healthy' | 'Warning' | 'Critical';
  complianceStatus: 'Fully Compliant' | 'Pending Audit' | 'Non-Compliant';
  qualityGatePassed: boolean;
  lastInspectedAt: string;
}

// CVE-MODULE-001 Types: Global Visibility & Navigation Control Center & Installation
export type CveComponentType =
  | 'CMD'
  | 'GVR'
  | 'PBF'
  | 'MODULE'
  | 'SUBMODULE'
  | 'PACKAGE'
  | 'THEME'
  | 'INTERNAL'
  | 'SECURITY'
  | 'APPLICATION'
  | 'WORKSPACE'
  | 'COMPONENT';

export type CveVisibilityStatus = 'HIDDEN' | 'VISIBLE' | 'PROTECTED' | 'MIXED';

export type CveVisibilityLevel =
  | 'LEVEL 0 (HIDDEN)'
  | 'LEVEL 1 (SYSTEM)'
  | 'LEVEL 2 (DEVELOPER)'
  | 'LEVEL 3 (OWNER DIAGNOSTICS)'
  | 'LEVEL 4 (USER)';

export type CveProtectionStatus = 'PROTECTED' | 'UNPROTECTED';

export type CvePermissionLevel = 'System' | 'Developer' | 'Owner' | 'Owner/Developer' | 'User';

export interface CveComponentRecord {
  componentId: string;
  componentName: string;
  componentType: CveComponentType;
  version: string;
  installationStatus: 'Installed' | 'Integrated' | 'Pending';
  importStatus: 'Imported' | 'Integrated' | 'Built-In';
  visibilityStatus: CveVisibilityStatus;
  permissionLevel: CvePermissionLevel;
  protectionStatus: CveProtectionStatus;
  navigationStatus: 'Hidden' | 'Visible' | 'Restricted';
  visibilityLevel: CveVisibilityLevel;
  sourcePackage?: string;
  installationDate?: string;
  dependencies?: string[];
  certificationStatus?: 'Certified' | 'Verified' | 'Pending' | 'Uncertified';
  affectedNavigationLocations?: string[];
}

export interface CveInstalledPackageRecord {
  packageId: string;
  packageName: string;
  componentType: CveComponentType;
  version: string;
  installationStatus: 'Installed' | 'Integrated' | 'Pending';
  importStatus: 'Imported' | 'Integrated' | 'Built-In';
  installationDate: string;
  sourcePackage: string;
  dependencies: string[];
  visibilityStatus: CveVisibilityStatus;
  certificationStatus: 'Certified' | 'Verified' | 'Pending' | 'Uncertified';
}

export interface PackageImportInspection {
  fileName: string;
  packageId: string;
  packageName: string;
  componentType: CveComponentType;
  version: string;
  fileValidation: boolean;
  packageInspection: boolean;
  manifestInspection: boolean;
  dependencyInspection: boolean;
  versionInspection: boolean;
  securityInspection: boolean;
  duplicateDetected: boolean;
  architectureValidation: boolean;
  aiValidation: boolean;
  overallValid: boolean;
  defaultVisibility: CveVisibilityStatus;
  isProtected: boolean;
  inspectionDetails: string[];
}

export interface CveSelfHealingReport {
  timestamp: string;
  unauthorizedVisibleDetected: number;
  brokenNavEntriesFixed: number;
  missingRegistryEntriesCreated: number;
  restoredComponents: string[];
  healingStatus: 'Healthy' | 'Healed' | 'Actions Required';
}

export interface CveAuditRecord {
  id: string;
  componentId: string;
  componentName: string;
  previousVisibility: CveVisibilityStatus;
  newVisibility: CveVisibilityStatus;
  performedBy: string;
  workspace: string;
  timestamp: string;
  reason: string;
  aiValidationResult: 'PASSED' | 'WARNING' | 'FAILED';
  auditId: string;
}

export interface CveSnapshotRecord {
  snapshotId: string;
  operationId: string;
  cveVersion: string;
  timestamp: string;
  operationType: 'UPDATE' | 'UPGRADE' | 'IMPORT' | 'REPLACE' | 'RESTORE' | 'BACKUP' | 'MANUAL';
  visibilityRegistryState: CveComponentRecord[];
  navigationRegistryState: string[];
  configState: Record<string, any>;
  integrityChecksum: string;
  verificationStatus: 'VERIFIED' | 'PENDING' | 'FAILED';
  recoveryStatus: 'ACTIVE_RECOVERY_POINT' | 'HISTORICAL' | 'ARCHIVED';
  createdReason: string;
}

export interface CveExportPackage {
  moduleDefinition: {
    moduleId: string;
    moduleName: string;
    version: string;
    author: string;
    status: string;
    priority: string;
  };
  cveVersion: string;
  exportedAt: string;
  configuration: Record<string, any>;
  visibilityRegistry: CveComponentRecord[];
  navigationConfiguration: string[];
  supportedDependencies: string[];
  moduleManifest: {
    manifestVersion: string;
    entryPoint: string;
    checksum: string;
    compatibility: string;
  };
  compatibilityInformation: {
    minPlatformVersion: string;
    targetArchitecture: string;
  };
  integrityChecksum: string;
  exportManifestId: string;
  auditReference: string;
}

export interface CveVerificationReport {
  timestamp: string;
  moduleIntegrity: boolean;
  versionIntegrity: boolean;
  visibilityRegistryIntegrity: boolean;
  navigationRegistryIntegrity: boolean;
  configIntegrity: boolean;
  dependenciesIntegrity: boolean;
  manifestIntegrity: boolean;
  architectureCompatibility: boolean;
  securityStateValid: boolean;
  snapshotIntegrity: boolean;
  restorePointIntegrity: boolean;
  overallStatus: 'VERIFIED' | 'VERIFICATION FAILED';
  details: string[];
}

export interface CveCrashState {
  hasCrashed: boolean;
  operationId?: string;
  operationType?: string;
  failedVersion?: string;
  previousVersion?: string;
  snapshotId?: string;
  restorePointId?: string;
  timestamp?: string;
  failureDetails?: string[];
  recoveryStatus: 'IDLE' | 'FAILED_INTERRUPTED' | 'RECOVERING' | 'RECOVERED';
}

export interface CveLifecycleState {
  moduleId: 'CVE-MODULE-001' | 'CVE-001';
  moduleName: string;
  currentVersion: string;
  status: 'ACTIVE' | 'PERMANENT ADMINISTRATION MODULE' | 'SUPERSEDED';
  priority: 'CRITICAL';
  snapshots: CveSnapshotRecord[];
  crashState: CveCrashState;
  lastVerification?: CveVerificationReport;
}

export interface CveVisibilityPolicy {
  policyId: string;
  policyCode: string;
  name: string;
  description: string;
  targetCategory: CveComponentType | 'ALL';
  defaultVisibility: CveVisibilityStatus;
  isMandatory: boolean;
  canOverride: boolean;
  enforcementStatus: 'ENFORCED' | 'MONITORING' | 'OVERRIDDEN';
  ruleCondition: string;
}

export interface CveVersionRecord {
  version: string;
  releasedAt: string;
  status: 'ACTIVE' | 'SUPERSEDED' | 'ARCHIVED';
  summary: string;
  changelog: string[];
  snapshotId?: string;
  restorePointId?: string;
  integrityHash: string;
  operator: string;
}

export interface CveRestorePointRecord {
  id: string;
  name: string;
  version: string;
  createdAt: string;
  createdBy: string;
  type: 'UPGRADE' | 'SNAPSHOT' | 'MANUAL' | 'SELF_HEALING';
  status: 'VERIFIED' | 'STABLE' | 'ARCHIVED';
  componentsCount: number;
  hash: string;
  notes: string;
  snapshotRefId: string;
}

export interface CveModuleState {
  technicalId: 'CVE-001';
  moduleNumber: 'MODULE-009';
  visibleName: 'CVE';
  fullName: 'COMMAND VISIBILITY ENGINE';
  version: '1.1.0';
  previousVersion: '1.0.1';
  status: 'ACTIVE';
  navigationLocation: 'ADMIN → CVE';
  isProtected: true;
  lastVerifiedAt: string;
  lastUpgradedAt: string;
  lastSelfHealingAt: string;
  totalManagedComponents: number;
  visibleCount: number;
  hiddenCount: number;
  protectedCount: number;
  versionHistory: CveVersionRecord[];
  policies: CveVisibilityPolicy[];
  restorePoints: CveRestorePointRecord[];
}

export type RenameAssetType =
  | 'PLATFORM'
  | 'MODULE'
  | 'SUB_MODULE'
  | 'APPLICATION'
  | 'WORKSPACE'
  | 'PACKAGE'
  | 'THEME'
  | 'PLUGIN'
  | 'NAVIGATION'
  | 'ACCORDION_SECTION'
  | 'COMPONENT';

export interface RenameRecord {
  renameId: string;
  assetId: string;
  assetType: RenameAssetType;
  previousName: string;
  newName: string;
  timestamp: string;
  administrator: string;
  affectedLocations: string[];
  protectedIdentifiers: string[];
  validationResult: 'PASSED' | 'FAILED' | 'WARNING';
  snapshotId: string;
  restorePointId: string;
  operationStatus: 'COMPLETED' | 'ROLLED_BACK' | 'FAILED' | 'PENDING';
  auditId: string;
}

export interface RenameEngineState {
  serviceId: 'RENAME-ENGINE-001';
  serviceName: 'Rename Engine';
  version: '1.0.0';
  status: 'PERMANENT ADMINISTRATION SERVICE';
  location: 'Administration ▼ INSTALL ▼ CVE ▼ RENAME';
  identityProtectionEnabled: boolean;
  automaticPropagationEnabled: boolean;
  snapshotBeforeRenameRequired: boolean;
  rollbackRequired: boolean;
  auditRequired: boolean;
  history: RenameRecord[];
}

// ============================================================================
// M2-MASTER UNIVERSAL PACKAGE & PARENT-CHILD PLATFORM ENGINE TYPES (v1.0.0)
// ============================================================================

export type M2PackageType =
  | 'MODULE_INSTALL'
  | 'MODULE_UPDATE'
  | 'MODULE_UPGRADE'
  | 'MODULE_EXTENSION'
  | 'MODULE_REPAIR'
  | 'MODULE_MIGRATION'
  | 'MODULE_EXPORT'
  | 'CONFIG_UPDATE'
  | 'THEME_PACKAGE'
  | 'AI_PROVIDER_PACKAGE'
  | 'COMMAND_PACKAGE'
  | 'APP_IMPORT'
  | 'APP_UPDATE'
  | 'APP_UPGRADE'
  | 'APP_EXTENSION'
  | 'APP_REPAIR'
  | 'APP_MIGRATION'
  | 'APP_TEMPLATE'
  | 'SECURITY_UPDATE'
  | 'PLATFORM_UPDATE';

export type M2PackageLifecycleState =
  | 'DISCOVERED'
  | 'INSPECTED'
  | 'VALIDATED'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'STAGED'
  | 'INSTALLING'
  | 'TESTING'
  | 'ACTIVE'
  | 'REJECTED'
  | 'CANCELLED'
  | 'FAILED'
  | 'ROLLED_BACK'
  | 'QUARANTINED'
  | 'SUPERSEDED'
  | 'ARCHIVED';

export interface M2PackageManifest {
  packageId: string;
  packageName: string;
  packageVersion: string;
  packageType: M2PackageType;
  operation: string;
  publisherId: string;
  sourceM2Id: string;
  targetM2Id?: string;
  targetApplicationId?: string;
  targetModuleId?: string;
  minimumM2Version: string;
  maximumM2Version?: string;
  architectureVersion: string;
  dependencies: string[];
  compatibility: {
    osTargets: string[];
    frameworkVersion: string;
    zeroSideEffectVerified: boolean;
  };
  requiredPermissions: string[];
  securityLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'STANDARD';
  rollbackRequired: boolean;
  ownerApprovalRequired: boolean;
  createdAt: string;
  packageIntegrityHash: string;
  signature: {
    publisherKeyId: string;
    signedAt: string;
    signatureHash: string;
    verified: boolean;
  };
  migrationRequirements?: string[];
  previousVersion?: string;
  replacementVersion?: string;
}

export interface M2PackageContainer {
  manifest: M2PackageManifest;
  state: M2PackageLifecycleState;
  payloadJson?: string;
  stagedSnapshotId?: string;
  quarantineReason?: string;
  auditLog: Array<{
    timestamp: string;
    action: string;
    actor: string;
    result: string;
    details?: string;
  }>;
}

export interface M2ParentIdentity {
  masterId: string;
  masterName: string;
  masterVersion: string;
  architectureVersion: string;
  protocolVersion: string;
  ownerEmail: string;
  status: 'ONLINE' | 'STANDBY' | 'MAINTENANCE';
  totalRegisteredChildren: number;
  activeCommunicationChannels: number;
  registeredAt: string;
  securityPublicKey: string;
}

export type M2ChildRegistrationStatus =
  | 'REGISTERED'
  | 'VERIFIED'
  | 'SUSPENDED'
  | 'RECONNECTED'
  | 'REVOKED'
  | 'RESTORED'
  | 'ARCHIVED';

export type M2ChildTrustStatus =
  | 'TRUSTED_SUPERADMIN'
  | 'VERIFIED_PARTNER'
  | 'UNTRUSTED'
  | 'REVOKED';

export interface M2ChildApplication {
  childId: string;
  applicationId: string;
  applicationName: string;
  applicationVersion: string;
  architectureVersion: string;
  parentM2Id: string;
  creationSource: 'M2_MASTER_GENERATOR' | 'EXTERNAL_IMPORT' | 'TEMPLATE_CLONE';
  registrationStatus: M2ChildRegistrationStatus;
  trustStatus: M2ChildTrustStatus;
  connectionStatus: 'CONNECTED' | 'OFFLINE' | 'SYNCING' | 'DISCONNECTED';
  lastSynchronization: string;
  installedPackageVersions: Record<string, string>;
  supportedCapabilities: string[];
  healthStatus: 'HEALTHY' | 'DEGRADED' | 'CRITICAL' | 'OFFLINE';
  pendingRequestsCount: number;
  availableUpdatesCount: number;
  offlineQueueCount: number;
}

export type M2MessageType =
  | 'UPDATE_PACKAGE'
  | 'UPGRADE_PROPOSAL'
  | 'EXTENSION_MODULE'
  | 'REPAIR_PATCH'
  | 'SECURITY_UPDATE'
  | 'CONFIG_SYNC'
  | 'THEME_SYNC'
  | 'AI_PROVIDER_UPDATE'
  | 'HEALTH_REPORT'
  | 'UPDATE_REQUEST'
  | 'REPAIR_REQUEST'
  | 'DIAGNOSTIC_LOG'
  | 'SYNC_ACK';

export interface M2CommunicationMessage {
  messageId: string;
  senderId: string;
  receiverId: string;
  timestamp: string;
  messageType: M2MessageType;
  version: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status:
    | 'PENDING'
    | 'SENT'
    | 'RECEIVED'
    | 'ACKNOWLEDGED'
    | 'PROCESSING'
    | 'COMPLETED'
    | 'FAILED'
    | 'RETRYING'
    | 'CANCELLED';
  integrityInfo: {
    hash: string;
    verified: boolean;
  };
  payload: {
    packageId?: string;
    title: string;
    description: string;
    data?: Record<string, any>;
  };
}

export interface M2UpdateNegotiationProposal {
  proposalId: string;
  childId: string;
  childName: string;
  currentVersion: string;
  availableVersion: string;
  packageType: M2PackageType;
  changeType: 'BREAKING' | 'MAJOR_FEATURE' | 'MINOR_PATCH' | 'SECURITY_FIX' | 'OPTIMIZATION';
  affectedModules: string[];
  dependencies: string[];
  securityImpact: 'CRITICAL_CVE_FIX' | 'HIGH' | 'MEDIUM' | 'NONE';
  compatibility: string;
  estimatedRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  rollbackAvailability: boolean;
  reasonForUpdate: string;
  requestedBy: string;
  createdAt: string;
  status: 'PENDING_OWNER_DECISION' | 'ACCEPTED' | 'REJECTED' | 'DEFERRED' | 'STAGED' | 'APPLIED' | 'ROLLED_BACK';
}

export interface M2PackageAuditRecord {
  id: string;
  timestamp: string;
  actor: string;
  eventType: string;
  packageId: string;
  packageName: string;
  version: string;
  sourceId: string;
  targetId: string;
  decision: 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'AUTO_QUARANTINED' | 'ROLLED_BACK' | 'PROMOTED';
  result: 'SUCCESS' | 'FAILED' | 'PENDING';
  rollbackPointId?: string;
  details: string;
}

// ============================================================================
// CMD-M001 ENTERPRISE MASTER IMPLEMENTATION CONTROLLER TYPES (PHASE C)
// ============================================================================

export type M2StageStatus = 'COMPLETE' | 'IN_PROGRESS' | 'READY' | 'PENDING' | 'LOCKED';

export interface M2ImplementationStage {
  stageId: string;
  stageCode: string;
  stageNumber: number;
  name: string;
  description: string;
  status: M2StageStatus;
  completedCmds: number;
  totalCmds: number;
  progressPct: number;
  architectureCompliancePct: number;
}

export type M2CmdStatus =
  | 'LOCKED_COMPLETE'
  | 'READY_FOR_EXECUTION'
  | 'IN_PROGRESS'
  | 'PENDING'
  | 'ARCHIVED';

export interface M2ImplementationCmd {
  cmdId: string;
  stageId: string;
  title: string;
  description: string;
  status: M2CmdStatus;
  priority: 'MAXIMUM' | 'CRITICAL' | 'HIGH' | 'STANDARD';
  dependencies: string[];
  architectureValidated: boolean;
  dependenciesValidated: boolean;
  registryValidated: boolean;
  documentationValidated: boolean;
  aiReviewExecuted: boolean;
  duplicateDetectionPassed: boolean;
  restorePointCreated: boolean;
  registrySnapshotCreated: boolean;
  testingPassed: boolean;
  certificationStatus: 'CERTIFIED' | 'VERIFIED' | 'PENDING';
  completionDate: string;
  version: string;
  targetArtifact?: string;
}

export interface M2MasterControllerState {
  masterControllerId: 'CMD-M001';
  version: string;
  status: 'IMPLEMENTATION_BLUEPRINT' | 'ACTIVE_EXECUTION' | 'PAUSED' | 'COMPLETED';
  priority: 'MAXIMUM';
  phaseAStatus: '100% COMPLETE';
  phaseBStatus: '100% COMPLETE';
  phaseCStatus: 'READY';
  currentStage: string;
  nextCmdId: string;
  nextCmdTitle: string;
  totalStagesCount: number;
  completedStagesCount: number;
  totalCmdsCount: number;
  completedCmdsCount: number;
  overallProgressPct: number;
  architectureCompliancePct: number;
  isPaused: boolean;
  duplicateDetectionActive: boolean;
  lastRestorePoint: string;
  lastRegistrySnapshot: string;
  lastAiReviewAt: string;
}

export interface M2ControllerAuditRecord {
  id: string;
  timestamp: string;
  cmdId: string;
  actor: string;
  action: string;
  result: 'SUCCESS' | 'FAILED' | 'ROLLED_BACK' | 'PAUSED' | 'RESUMED';
  restorePointId?: string;
  registrySnapshotId?: string;
  details: string;
}

// ============================================================================
// CMD-001 DEVELOPMENT WORKSPACE FOUNDATION TYPES (PHASE C STAGE 0)
// ============================================================================

export interface M2WorkspaceRepository {
  repoId: string;
  name: string;
  code: string;
  path: string;
  status: 'ACTIVE' | 'SYNCHRONIZED' | 'INITIALIZED' | 'VERIFIED' | 'PROTECTED';
  itemsCount: number;
  integrityHash: string;
  lastScan: string;
  description: string;
}

export interface M2WorkspaceService {
  serviceId: string;
  name: string;
  category: 'CORE' | 'SECURITY' | 'INTEGRITY' | 'AUDIT' | 'MONITOR' | 'AI';
  status: 'ONLINE' | 'ACTIVE' | 'STANDBY' | 'PROTECTED';
  profile: string;
  healthPct: number;
  description: string;
}

export interface M2WorkspaceAiAssistant {
  assistantId: string;
  name: string;
  role: string;
  status: 'ACTIVE' | 'ANALYZING' | 'MONITORING' | 'READY';
  aiModel: string;
  activeTask: string;
}

export interface M2WorkspaceState {
  workspaceId: string;
  version: string;
  stage: string;
  cmdId: string;
  cmdTitle: string;
  status: 'CERTIFIED' | 'INITIALIZING' | 'ACTIVE';
  priority: 'MAXIMUM';
  certificationStatus: 'CERTIFIED';
  certifiedBy: string;
  certifiedAt: string;
  overallHealthPct: number;
  activeReposCount: number;
  activeServicesCount: number;
  activeAiAssistantsCount: number;
  lastRestorePoint: string;
  lastRegistrySnapshot: string;
  duplicateScanPassed: boolean;
}

// ============================================================================
// CMD-002 PROJECT STRUCTURE MANAGER TYPES (PHASE C STAGE 0)
// ============================================================================

export interface M2ProjectFolderNode {
  folderId: string;
  name: string;
  code: string;
  path: string;
  version: string;
  owner: string;
  parentRef: string;
  dependencyInfo: string;
  securityProfile: string;
  backupProfile: string;
  auditProfile: string;
  registryRef: string;
  status: 'CERTIFIED' | 'REGISTERED' | 'PROTECTED' | 'SYNCHRONIZED';
  itemsCount: number;
  description: string;
}

export interface M2StructureRegistry {
  registryId: string;
  name: string;
  code: string;
  type: 'FOLDER' | 'COMPONENT' | 'DEPENDENCY' | 'DOCUMENTATION' | 'BUILD' | 'RESOURCE' | 'VERSION';
  recordsCount: number;
  status: 'ACTIVE' | 'REGISTERED' | 'SYNCHRONIZED';
  lastSync: string;
  description: string;
}

export interface M2StructureAiService {
  serviceId: string;
  name: string;
  role: string;
  status: 'ACTIVE' | 'MONITORING' | 'ANALYZING';
  model: string;
  lastResult: string;
}

export interface M2ProjectStructureState {
  structureId: string;
  version: string;
  stage: string;
  cmdId: string;
  cmdTitle: string;
  status: 'CERTIFIED';
  priority: 'MAXIMUM';
  certificationStatus: 'CERTIFIED';
  certifiedBy: string;
  certifiedAt: string;
  totalDirectories: number;
  registeredRegistries: number;
  activeAiServices: number;
  structureHealthPct: number;
  duplicateScanPassed: boolean;
  lastRestorePoint: string;
  lastRegistrySnapshot: string;
}

// ============================================================================
// CMD-003 ENTERPRISE SOURCE REPOSITORY MANAGER TYPES (PHASE C STAGE 0)
// ============================================================================

export interface M2SourceRepository {
  repoId: string;
  name: string;
  code: string;
  path: string;
  type: 'STANDARD' | 'HIDDEN_SYSTEM';
  version: string;
  branch: string;
  commitsCount: number;
  tagsCount: number;
  owner: string;
  accessControl: string;
  encryptionStatus: 'AES_256_ENCRYPTED' | 'STANDARD_SSL' | 'SYSTEM_PROTECTED';
  integrityStatus: 'VERIFIED' | 'SYNCHRONIZED';
  lastCommitHash: string;
  lastCommitMessage: string;
  lastCommitAuthor: string;
  lastCommitDate: string;
  description: string;
  contents: string[];
}

export interface M2CommitRecord {
  commitId: string;
  repoCode: string;
  hash: string;
  author: string;
  branch: string;
  tag?: string;
  message: string;
  timestamp: string;
  prevVersionRef: string;
  rollbackRef: string;
  approvedBy: string;
  impactScore: string;
}

export interface M2RepoAiService {
  serviceId: string;
  name: string;
  role: string;
  status: 'ACTIVE' | 'MONITORING' | 'REVIEWING';
  model: string;
  lastAnalysis: string;
}

export interface M2SourceRepoManagerState {
  systemId: string;
  version: string;
  stage: string;
  cmdId: string;
  cmdTitle: string;
  status: 'CERTIFIED';
  priority: 'MAXIMUM';
  certificationStatus: 'CERTIFIED';
  certifiedBy: string;
  certifiedAt: string;
  totalRepositories: number;
  standardReposCount: number;
  hiddenSystemReposCount: number;
  totalCommitsCount: number;
  repoHealthPct: number;
  duplicateScanPassed: boolean;
  lastRestorePoint: string;
  lastRegistrySnapshot: string;
}

// ============================================================================
// CMD-004 ENTERPRISE DEVELOPMENT LAUNCHER TYPES (PHASE C STAGE 0)
// ============================================================================

export interface M2LauncherStep {
  stepId: string;
  title: string;
  order: number;
  category: 'CONFIG' | 'REGISTRY' | 'DATABASE' | 'KERNEL' | 'SERVICES' | 'SECURITY' | 'AI' | 'ADMIN' | 'HEALTH' | 'LOGIN';
  status: 'SUCCESS' | 'INITIALIZING' | 'PENDING' | 'FAILED';
  durationMs: number;
  details: string;
}

export interface M2DatabaseProvider {
  providerId: string;
  name: string;
  type: 'POSTGRESQL' | 'MYSQL' | 'SQLITE' | 'SQL_SERVER' | 'ORACLE';
  status: 'ACTIVE' | 'STANDBY' | 'FUTURE_READY' | 'CONFIGURED';
  connectionString: string;
  driver: string;
  replaceable: boolean;
  activePoolSize: number;
  latencyMs: number;
}

export interface M2AppTargetPlatform {
  platformId: string;
  name: string;
  code: 'ANDROID' | 'IOS' | 'WEB' | 'DESKTOP' | 'PWA';
  tenancy: 'SINGLE_TENANT' | 'MULTI_TENANT';
  status: 'SUPPORTED' | 'ACTIVE' | 'READY';
  activeDeployments: number;
}

export interface M2LauncherAiService {
  serviceId: string;
  name: string;
  role: string;
  status: 'ACTIVE' | 'OPTIMIZING' | 'MONITORING';
  model: string;
  lastExecutionResult: string;
}

export interface M2LauncherValidationItem {
  checkId: string;
  title: string;
  category: string;
  status: 'PASSED' | 'FAILED' | 'VERIFIED';
  latencyMs: number;
  description: string;
}

export interface M2DevLauncherState {
  systemId: string;
  version: string;
  stage: string;
  cmdId: string;
  cmdTitle: string;
  status: 'CERTIFIED';
  priority: 'MAXIMUM';
  certificationStatus: 'CERTIFIED';
  certifiedBy: string;
  certifiedAt: string;
  startupMode: 'NORMAL' | 'SAFE_MODE';
  healthScore: number;
  totalStartupTimeMs: number;
  databaseConnected: boolean;
  activeDatabaseProvider: string;
  lastStartupTimestamp: string;
  lastSnapshotId: string;
}

// ============================================================================
// CMD-005 ENTERPRISE ENVIRONMENT PROFILE MANAGER TYPES (PHASE C STAGE 0)
// ============================================================================

export type M2EnvironmentType =
  | 'DEVELOPMENT'
  | 'TESTING'
  | 'QUALITY_ASSURANCE'
  | 'STAGING'
  | 'PRODUCTION'
  | 'DEMONSTRATION'
  | 'TRAINING'
  | 'OFFLINE'
  | 'ONLINE'
  | 'HYBRID'
  | 'CUSTOM';

export interface M2EnvironmentProfile {
  envId: string;
  name: string;
  code: M2EnvironmentType;
  version: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'STANDBY';
  isDefault: boolean;
  configurationProfile: string;
  databaseProfile: string;
  aiProfile: string;
  securityProfile: string;
  buildProfile: string;
  deploymentProfile: string;
  backupProfile: string;
  recoveryProfile: string;
  loggingProfile: string;
  notificationProfile: string;
  workspaceProfile: string;
  performanceProfile: string;
  lastValidatedAt: string;
  compatibilityScore: number;
  dependencies: string[];
  description: string;
}

export interface M2AutoDetectedEnvironment {
  detectedOperatingSystem: string;
  detectedDatabaseProvider: string;
  detectedDevEnvironment: string;
  detectedBuildEnvironment: string;
  networkStatus: 'ONLINE' | 'OFFLINE' | 'HYBRID';
  availableCpuCores: number;
  availableMemoryGb: number;
  installedSdks: string[];
  installedPlugins: string[];
  connectedAiProviders: string[];
  recommendedProfileId: string;
  confidenceScore: number;
}

export interface M2EnvAiService {
  serviceId: string;
  name: string;
  role: string;
  status: 'ACTIVE' | 'OPTIMIZING' | 'MONITORING';
  model: string;
  lastExecutionResult: string;
}

export interface M2EnvValidationCheck {
  checkId: string;
  title: string;
  status: 'PASSED' | 'FAILED' | 'VERIFIED';
  latencyMs: number;
  description: string;
}

export interface M2EnvProfileManagerState {
  systemId: string;
  version: string;
  stage: string;
  cmdId: string;
  cmdTitle: string;
  status: 'CERTIFIED';
  priority: 'MAXIMUM';
  certificationStatus: 'CERTIFIED';
  certifiedBy: string;
  certifiedAt: string;
  activeEnvironmentId: string;
  activeEnvironmentName: string;
  totalProfiles: number;
  healthScore: number;
  lastAutoDetectTimestamp: string;
  lastSnapshotId: string;
}

// ============================================================================
// CMD-006 ENTERPRISE AI CONFIGURATION MANAGER TYPES (PHASE C STAGE 0)
// ============================================================================

export type M2AiProviderCode = 'GOOGLE_GEMINI' | 'OPENAI' | 'LOCAL_AI' | 'CUSTOM_PROVIDER' | 'FUTURE_PROVIDER';

export interface M2AiProviderConfig {
  providerId: string;
  name: string;
  code: M2AiProviderCode;
  status: 'ACTIVE' | 'STANDBY' | 'DISABLED';
  isDefault: boolean;
  endpointUrl: string;
  vaultKeyRef: string;
  defaultModel: string;
  latencyMs: number;
  maxContextTokens: number;
  costPer1kInputUSD: number;
  costPer1kOutputUSD: number;
  totalRequests: number;
  failureRatePct: number;
  description: string;
}

export interface M2AiModelConfig {
  modelId: string;
  providerCode: M2AiProviderCode;
  name: string;
  modelAlias: string;
  contextWindowTokens: number;
  capabilities: ('TEXT' | 'IMAGE' | 'AUDIO' | 'STREAMING' | 'FUNCTION_CALLING' | 'SEARCH_GROUNDING')[];
  reasoningCapability: 'MAXIMUM' | 'HIGH' | 'BALANCED' | 'MINIMAL';
  speedScore: number;
  status: 'ACTIVE' | 'STANDBY' | 'DEPRECATED';
  description: string;
}

export interface M2AiConfigAspect {
  aspectId: string;
  name: string;
  category: 'CORE_ENGINE' | 'GATEWAY_ROUTING' | 'MONITORING_COST' | 'SECURITY_CACHE';
  status: 'ACTIVE' | 'ENFORCED' | 'SYNCHRONIZED';
  healthPct: number;
  configSummary: string;
  lastUpdated: string;
}

export interface M2AiSecurityRule {
  ruleId: string;
  name: string;
  category: 'SUPER_ADMIN_APPROVAL' | 'PERMISSION_VALIDATION' | 'SECURE_STORAGE' | 'AUDIT_PRIVACY' | 'REQUEST_RESPONSE_VALIDATION';
  status: 'ENFORCED' | 'PASSED';
  approvalRequired: boolean;
  lastAuditTimestamp: string;
  description: string;
}

export interface M2AiServiceModule {
  serviceId: string;
  code: string;
  name: string;
  role: string;
  status: 'ACTIVE' | 'INITIALIZED' | 'STANDBY';
  assignedProvider: M2AiProviderCode;
  assignedModel: string;
  avgLatencyMs: number;
  requestsCountToday: number;
  accuracyScore: number;
  description: string;
}

export interface M2AiWorkflowStep {
  stepId: string;
  name: string;
  order: number;
  status: 'VALIDATED' | 'PASSED' | 'ENFORCED';
  avgLatencyMs: number;
  details: string;
}

export interface M2AiValidationCheck {
  checkId: string;
  title: string;
  status: 'PASSED' | 'VERIFIED' | 'FAILED';
  latencyMs: number;
  description: string;
}

export interface M2AiConfigManagerState {
  systemId: string;
  version: string;
  stage: string;
  cmdId: string;
  cmdTitle: string;
  status: 'CERTIFIED';
  priority: 'MAXIMUM';
  certificationStatus: 'CERTIFIED';
  certifiedBy: string;
  certifiedAt: string;
  activeProviderCode: M2AiProviderCode;
  activeProviderName: string;
  activeRoutingStrategy: 'LOWEST_LATENCY' | 'LOWEST_COST' | 'MAX_REASONING' | 'FAILOVER_HYBRID';
  totalProvidersCount: number;
  totalModelsCount: number;
  activeServicesCount: number;
  overallAiHealthScore: number;
  cacheHitRatePct: number;
  todayCostUSD: number;
  ownerSuperAdminApproved: boolean;
  lastSnapshotId: string;
}

// ============================================================================
// CMD-007 ENTERPRISE DATABASE CONFIGURATION MANAGER TYPES (PHASE C STAGE 0)
// ============================================================================

export type M2DbProviderCode =
  | 'POSTGRESQL'
  | 'MYSQL'
  | 'SQLITE'
  | 'SQL_SERVER'
  | 'ORACLE'
  | 'MARIADB'
  | 'FUTURE_DB';

export interface M2DbProviderConfig {
  providerId: string;
  name: string;
  code: M2DbProviderCode;
  status: 'ACTIVE' | 'STANDBY' | 'MAINTENANCE';
  isPrimary: boolean;
  host: string;
  port: number;
  defaultDatabase: string;
  maxConnections: number;
  activeConnections: number;
  latencyMs: number;
  sslMode: 'REQUIRE' | 'PREFERRED' | 'DISABLED';
  vaultKeyRef: string;
  description: string;
}

export interface M2DbConfigAspect {
  aspectId: string;
  name: string;
  category: 'CORE_ENGINE' | 'SECURITY' | 'INTEGRATION' | 'MONITORING';
  status: 'ACTIVE' | 'ENFORCED' | 'SYNCHRONIZED';
  healthPct: number;
  configSummary: string;
  lastUpdated: string;
}

export interface M2DbSecurityRule {
  ruleId: string;
  name: string;
  category:
    | 'ENCRYPTION'
    | 'VAULT'
    | 'PERMISSION'
    | 'AUDIT'
    | 'ACCESS_CONTROL'
    | 'SUPER_ADMIN_PROTECTION';
  status: 'ENFORCED' | 'PASSED';
  approvalRequired: boolean;
  lastAuditTimestamp: string;
  description: string;
}

export interface M2DbServiceModule {
  serviceId: string;
  code: string;
  name: string;
  role: string;
  status: 'ACTIVE' | 'INITIALIZED' | 'STANDBY';
  assignedProvider: M2DbProviderCode;
  avgLatencyMs: number;
  totalQueriesToday: number;
  accuracyScore: number;
  description: string;
}

export interface M2DbWorkflowStep {
  stepId: string;
  name: string;
  order: number;
  status: 'VALIDATED' | 'PASSED' | 'ENFORCED';
  avgLatencyMs: number;
  details: string;
}

export interface M2DbValidationCheck {
  checkId: string;
  title: string;
  status: 'PASSED' | 'VERIFIED' | 'FAILED';
  latencyMs: number;
  description: string;
}

export interface M2DbConfigManagerState {
  systemId: string;
  version: string;
  stage: string;
  cmdId: string;
  cmdTitle: string;
  status: 'CERTIFIED';
  priority: 'MAXIMUM';
  certificationStatus: 'CERTIFIED';
  certifiedBy: string;
  certifiedAt: string;
  activePrimaryProviderCode: M2DbProviderCode;
  activePrimaryProviderName: string;
  connectionPoolSize: number;
  activePoolConnections: number;
  totalQueriesToday: number;
  averageQueryLatencyMs: number;
  healthScore: number;
  ownerSuperAdminApproved: boolean;
  lastSnapshotId: string;
}

// CMD-008 Enterprise Build Tools Manager Types
export type M2BuildToolPlatformCode =
  | 'ANDROID'
  | 'IOS'
  | 'WEB'
  | 'DESKTOP'
  | 'PWA'
  | 'API_SERVICES'
  | 'FUTURE_PLATFORM';

export interface M2BuildToolEnvironment {
  envId: string;
  code: M2BuildToolPlatformCode;
  name: string;
  category: string;
  status: 'ONLINE' | 'READY' | 'CONFIGURED';
  sdkVersion: string;
  compiler: string;
  runtime: string;
  buildTarget: string;
  iconName: string;
  description: string;
}

export interface M2BuildToolAspect {
  aspectId: string;
  title: string;
  code: string;
  status: 'ACTIVE' | 'OPTIMIZED' | 'ENFORCED';
  healthScore: number;
  description: string;
  configSummary: string;
}

export interface M2BuildServiceModule {
  serviceId: string;
  name: string;
  type: string;
  version: string;
  status: 'OPERATIONAL' | 'VERIFIED' | 'READY';
  detectStatus: 'AUTO_DETECTED' | 'PROVISIONED';
  description: string;
}

export interface M2AiBuildService {
  aiServiceId: string;
  name: string;
  role: string;
  modelEngine: string;
  status: 'ONLINE' | 'LEARNING' | 'ACTIVE';
  accuracyRate: number;
  description: string;
}

export interface M2BuildWorkflowStep {
  stepId: string;
  name: string;
  order: number;
  status: 'VALIDATED' | 'PASSED' | 'ENFORCED';
  avgDurationMs: number;
  details: string;
}

export interface M2BuildValidationCheck {
  checkId: string;
  title: string;
  status: 'PASSED' | 'VERIFIED' | 'FAILED';
  latencyMs: number;
  description: string;
}

export interface M2BuildToolsManagerState {
  systemId: string;
  version: string;
  stage: string;
  cmdId: string;
  cmdTitle: string;
  status: 'CERTIFIED';
  priority: 'MAXIMUM';
  certificationStatus: 'CERTIFIED';
  certifiedBy: string;
  certifiedAt: string;
  activePlatformCode: M2BuildToolPlatformCode;
  activePlatformName: string;
  totalToolsCount: number;
  activeBuildProfiles: number;
  totalBuildsToday: number;
  averageBuildTimeSec: number;
  cacheHitRatioPercent: number;
  healthScore: number;
  ownerSuperAdminApproved: boolean;
  lastSnapshotId: string;
}

// ==========================================
// CMD-009: ENTERPRISE TESTING FRAMEWORK MANAGER TYPES
// ==========================================

export type TestingCategoryCode =
  | 'UNIT'
  | 'INTEGRATION'
  | 'SYSTEM'
  | 'UI'
  | 'API'
  | 'DATABASE'
  | 'SECURITY'
  | 'PERFORMANCE'
  | 'LOAD'
  | 'STRESS'
  | 'ACCESSIBILITY'
  | 'COMPATIBILITY'
  | 'RECOVERY'
  | 'BACKUP'
  | 'AI_VALIDATION'
  | 'REGRESSION'
  | 'ACCEPTANCE';

export type TestingExecutionMode =
  | 'MANUAL'
  | 'AUTOMATIC'
  | 'SCHEDULED'
  | 'CONTINUOUS'
  | 'ON_DEMAND'
  | 'PARALLEL'
  | 'BATCH';

export type AiTestingServiceCode =
  | 'AI_TEST_GENERATOR'
  | 'AI_BUG_DETECTION'
  | 'AI_QUALITY_ANALYZER'
  | 'AI_PERFORMANCE_ADVISOR'
  | 'AI_SECURITY_ANALYZER'
  | 'AI_TEST_COVERAGE_ANALYZER'
  | 'AI_FAILURE_PREDICTION'
  | 'AI_RECOMMENDATION_ENGINE';

export interface M2TestCaseScenario {
  id: string;
  code: string;
  title: string;
  category: TestingCategoryCode;
  executionMode: TestingExecutionMode;
  targetModule: string;
  assertionsCount: number;
  status: 'PASSED' | 'RUNNING' | 'FAILED' | 'PENDING';
  lastRunTime: string;
  durationMs: number;
  coveragePercent: number;
  aiReviewScore: number;
}

export interface M2TestExecutionRun {
  runId: string;
  runTitle: string;
  executionMode: TestingExecutionMode;
  totalTests: number;
  passedCount: number;
  failedCount: number;
  skippedCount: number;
  startTime: string;
  durationSec: number;
  executedBy: string;
  passRatioPercent: number;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'FAILED';
}

export interface M2AiTestingServiceItem {
  serviceCode: AiTestingServiceCode;
  title: string;
  status: 'ACTIVE' | 'PROCESSING' | 'READY';
  confidenceScorePercent: number;
  recommendationsCount: number;
  description: string;
  lastAnalysisTimestamp: string;
}

export interface M2TestCertificate {
  certificateId: string;
  testId: string;
  targetArtifact: string;
  testScore: number;
  passFailStatus: 'PASSED' | 'FAILED';
  aiReviewSummary: string;
  certificationStatus: 'CERTIFIED' | 'PENDING' | 'REJECTED';
  issuedBy: string;
  issuedAt: string;
  restorePointSnapshotId: string;
  duplicateCheckStatus: 'VERIFIED_ZERO_DUPLICATES' | 'CHECKING' | 'FLAGGED';
}

export interface M2AutomaticProtectionStep {
  stepId: string;
  title: string;
  action:
    | 'CREATE_RESTORE_POINT'
    | 'CREATE_TESTING_SNAPSHOT'
    | 'VALIDATE_DEPENDENCIES'
    | 'EXECUTE_AI_REVIEW'
    | 'EXECUTE_DUPLICATE_DETECTION'
    | 'UPDATE_REGISTRY'
    | 'UPDATE_DOCUMENTATION'
    | 'UPDATE_AUDIT_LOG';
  status: 'PASSED' | 'EXECUTING' | 'PENDING';
  timestamp: string;
  details: string;
}


export interface M2TestingFrameworkManagerState {
  systemId: string;
  version: string;
  stage: string;
  cmdId: string;
  cmdTitle: string;
  status: 'CERTIFIED';
  priority: 'MAXIMUM';
  certificationStatus: 'CERTIFIED';
  certifiedBy: string;
  certifiedAt: string;
  totalTestScenarios: number;
  totalCategoriesCount: number; // 18 categories
  overallPassRatePercent: number;
  activeExecutionMode: TestingExecutionMode;
  deploymentBlockActive: boolean;
  activeRestorePointId: string;
  aiEngineStatus: 'ONLINE';
  lastTestRunId: string;
  totalCertificatesIssued: number;
  duplicateDetectionStatus: 'CLEAN';
}

export type SelfHealingWorkflowStepCode =
  | 'DETECT_ISSUE'
  | 'ANALYZE_ROOT_CAUSE'
  | 'ASSESS_IMPACT'
  | 'CREATE_RECOVERY_SNAPSHOT'
  | 'SELECT_RECOVERY_STRATEGY'
  | 'EXECUTE_RECOVERY'
  | 'VALIDATE_RECOVERY'
  | 'RUN_AI_VERIFICATION'
  | 'UPDATE_REGISTRY'
  | 'UPDATE_DOCUMENTATION'
  | 'RESUME_PLATFORM_OPERATION';

export interface M2SelfHealingWorkflowStep {
  stepNumber: number;
  code: SelfHealingWorkflowStepCode;
  title: string;
  description: string;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'PENDING' | 'SKIPPED';
  timestamp: string;
  details: string;
}

export interface M2SelfHealingCapability {
  id: string;
  code: string;
  name: string;
  description: string;
  category: 'MONITORING' | 'REPAIR' | 'OPTIMIZATION' | 'SECURITY' | 'RECOVERY' | 'AUDIT';
  status: 'ACTIVE' | 'HEALED' | 'MONITORING';
  lastHealthCheck: string;
  autoHealSuccessCount: number;
}

export interface M2SelfHealingRule {
  id: string;
  ruleNumber: number;
  title: string;
  description: string;
  enforcementMode: 'MANDATORY_STRICT';
  status: 'ACTIVE_ENFORCED';
  complianceRatePercent: number;
}

export interface M2SelfHealingIncident {
  id: string;
  title: string;
  sourceComponent: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  rootCause: string;
  recoverySnapshotId: string;
  selectedStrategy: string;
  recoveryStatus: 'RESOLVED' | 'AUTO_HEALED' | 'SAFE_MODE' | 'ANALYZING';
  detectedAt: string;
  resolvedAt: string;
  adminNotificationSent: boolean;
  aiDiagnosticScore: number;
  recoveryLogDetails: string;
}

export interface M2SelfHealingInheritanceTarget {
  id: string;
  targetType:
    | 'Stage'
    | 'CMD'
    | 'Platform Service'
    | 'Module'
    | 'Sub-Module'
    | 'Component'
    | 'Application'
    | 'Database Provider'
    | 'Build Process'
    | 'Deployment'
    | 'Backup'
    | 'Restore'
    | 'Update'
    | 'Upgrade'
    | 'Launcher Startup'
    | 'AI Service';
  targetName: string;
  inheritanceStatus: 'AUTOMATICALLY_INHERITED';
  healthStatus: 'HEALTHY' | 'SELF_HEALED' | 'MONITORED';
  lastHealthAudit: string;
}

export interface M2SelfHealingEngineState {
  systemId: string;
  version: string;
  stage: string;
  cmdId: string;
  cmdTitle: string;
  status: 'ACTIVE_ONLINE' | 'SAFE_MODE';
  mandatoryStatus: 'MANDATORY';
  permanentStatus: 'PERMANENT';
  nonDisableable: true;
  totalCapabilitiesCount: number; // 25
  totalInheritanceTargetsCount: number; // 16
  totalRulesCount: number; // 7
  activeRestorePointId: string;
  totalIncidentsResolved: number;
  overallHealthScorePercent: number;
  aiDiagnosticEngineStatus: 'ONLINE_GEMINI_3_0_PRO';
  adminNotificationEmail: string;
  lastHealthAuditTimestamp: string;
  globalRegistrySynced: boolean;
}

// CMD-003 ENTERPRISE CONFIGURATION ENGINE TYPES (PHASE C STAGE 1)
export type M2ConfigComponentCategory =
  | 'Global Configuration'
  | 'Platform Configuration'
  | 'Application Configuration'
  | 'Module Configuration'
  | 'Sub-Module Configuration'
  | 'Component Configuration'
  | 'Environment Configuration'
  | 'Database Configuration'
  | 'AI Configuration'
  | 'Security Configuration'
  | 'Navigation Configuration'
  | 'Theme Configuration'
  | 'Notification Configuration'
  | 'Build Configuration'
  | 'Deployment Configuration'
  | 'Backup Configuration'
  | 'Recovery Configuration'
  | 'Logging Configuration'
  | 'Performance Configuration';

export type M2ConfigServiceOperation =
  | 'Create'
  | 'Edit'
  | 'Update'
  | 'Upgrade'
  | 'Replace'
  | 'Import'
  | 'Export'
  | 'Clone'
  | 'Archive'
  | 'Restore'
  | 'Validate'
  | 'Compare'
  | 'Synchronize'
  | 'Version Control';

export interface M2ConfigRecord {
  id: string; // Configuration ID (e.g., CFG-GLB-001)
  name: string;
  category: M2ConfigComponentCategory;
  version: string;
  parentReference: string;
  dependencyReference: string;
  owner: string;
  status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED' | 'LOCKED' | 'DEPRECATED';
  securityLevel: 'RESTRICTED' | 'CONFIDENTIAL' | 'INTERNAL' | 'PUBLIC';
  validationStatus: 'VALIDATED' | 'PENDING' | 'CONFLICT_DETECTED' | 'HEALED';
  lastModified: string;
  rollbackReference: string;
  documentationReference: string;
  description: string;
  keyPairs: Array<{ key: string; value: string; isSecret?: boolean }>;
}

export interface M2ConfigAiService {
  id: string;
  name:
    | 'AI Configuration Analyzer'
    | 'AI Configuration Optimizer'
    | 'AI Conflict Detector'
    | 'AI Dependency Validator'
    | 'AI Recommendation Engine'
    | 'AI Configuration Generator';
  status: 'ONLINE' | 'ACTIVE' | 'ANALYZING';
  lastAction: string;
  efficiencyScore: number;
  description: string;
}

export interface M2ConfigSelfHealingReport {
  reportId: string;
  timestamp: string;
  errorType: 'MISSING_KEY' | 'TYPE_MISMATCH' | 'CORRUPTED_VALUE' | 'UNRESOLVED_DEPENDENCY' | 'SECURITY_VIOLATION';
  componentAffected: string;
  detectedValue: string;
  repairedValue: string;
  rollbackSnapshotUsed: string;
  status: 'HEALED' | 'RESTORED' | 'REPAIRED';
}

export interface M2ConfigIntegrationTarget {
  targetId: string;
  targetName:
    | 'Enterprise Core Kernel'
    | 'Global Registry'
    | 'Service Manager'
    | 'Dependency Manager'
    | 'Startup Manager'
    | 'Logging Engine'
    | 'Error Manager'
    | 'Platform Health Engine'
    | 'Database Platform'
    | 'AI Platform'
    | 'Backup Platform'
    | 'Version Platform'
    | 'Documentation Platform'
    | 'CMD-018 Duplicate Detection';
  status: 'CONNECTED' | 'SYNCHRONIZED';
  lastSync: string;
}

export interface M2ConfigEngineState {
  version: '2.0.0';
  stage: 'Stage 1';
  cmdId: 'CMD-003';
  name: 'Enterprise Configuration Engine';
  status: 'CERTIFIED';
  totalComponentsCount: number; // 19
  totalServicesCount: number; // 14
  activeProfile: string;
  lastSnapshotCreated: string;
  lastRestorePointCreated: string;
  totalAutoHealedCount: number;
  integrityScorePct: number;
  globalRegistrySynced: boolean;
}

// CMD-004 ENTERPRISE SERVICE MANAGER TYPES (STAGE 1 PHASE C)
export type M2ServiceLifecycleState =
  | 'REGISTERED'
  | 'LOADED'
  | 'INITIALIZED'
  | 'VALIDATED'
  | 'RUNNING'
  | 'PAUSED'
  | 'FROZEN'
  | 'ARCHIVED'
  | 'RETIRED'
  | 'FAILED';

export type M2ServiceLifecycleOperation =
  | 'REGISTER'
  | 'LOAD'
  | 'INITIALIZE'
  | 'VALIDATE'
  | 'START'
  | 'PAUSE'
  | 'RESUME'
  | 'RESTART'
  | 'UPDATE'
  | 'UPGRADE'
  | 'REPLACE'
  | 'FREEZE'
  | 'UNFREEZE'
  | 'ARCHIVE'
  | 'RESTORE'
  | 'RETIRE';

export type M2ServiceHealthStatus = 'HEALTHY' | 'DEGRADED' | 'FAILED' | 'UNKNOWN';
export type M2ServicePerformanceStatus = 'OPTIMAL' | 'MODERATE' | 'CRITICAL';
export type M2ServiceDocStatus = 'VERIFIED' | 'PENDING' | 'MISSING';
export type M2ServiceCertificationStatus = 'CERTIFIED' | 'PROVISIONAL' | 'UNCERTIFIED';

export interface M2ServiceRecord {
  id: string;
  code: string;
  name: string;
  version: string;
  category: string;
  parentServiceId: string;
  dependencies: string[];
  configurationProfile: string;
  securityProfile: string;
  healthStatus: M2ServiceHealthStatus;
  performanceStatus: M2ServicePerformanceStatus;
  documentationStatus: M2ServiceDocStatus;
  certificationStatus: M2ServiceCertificationStatus;
  rollbackReference: string;
  state: M2ServiceLifecycleState;
  registrationTimestamp: string;
  lastOperation: M2ServiceLifecycleOperation;
  lastOperationTimestamp: string;
  auditReference: string;
  uptimePct: number;
  latencyMs: number;
  memoryUsageMb: number;
  cpuUsagePct: number;
  autoHealingCount: number;
  description: string;
}

export interface M2ServiceAiManager {
  id: string;
  name: string;
  type: 'ANALYZER' | 'OPTIMIZER' | 'PREDICTOR' | 'VALIDATOR' | 'PLANNER' | 'RECOMMENDER';
  status: 'ACTIVE' | 'STANDBY' | 'ANALYZING';
  lastScan: string;
  confidenceScorePct: number;
  insightsCount: number;
  recommendationSummary: string;
}

export interface M2ServiceSelfHealingReport {
  id: string;
  timestamp: string;
  failedServiceId: string;
  failedServiceName: string;
  failureType: string;
  recoveryActionExecuted: string;
  configRestored: boolean;
  dependenciesRecovered: boolean;
  registrationRepaired: boolean;
  recoveryValidation: 'PASSED' | 'FAILED';
  ownerNotified: boolean;
  details: string;
}

export interface M2ServiceIntegrationTarget {
  id: string;
  systemName: string;
  bindingStatus: 'BOUND' | 'SYNCHRONIZED';
  protocol: string;
  latencyMs: number;
  lastSync: string;
}

export interface M2ServiceManagerState {
  cmdId: 'CMD-004';
  version: string;
  status: 'CERTIFIED' | 'PROVISIONAL' | 'IMPLEMENTATION_PENDING';
  totalServicesCount: number;
  activeServicesCount: number;
  degradedServicesCount: number;
  failedServicesCount: number;
  totalAutoHealedCount: number;
  integrityScorePct: number;
  lastSnapshotId: string;
  lastRestorePointId: string;
  globalRegistrySynced: boolean;
}

// CMD-005 ENTERPRISE DEPENDENCY MANAGER TYPES (STAGE 1 PHASE C)
export type M2DependencyComponentType =
  | 'Platform Service'
  | 'Module'
  | 'Sub-Module'
  | 'Component'
  | 'Application'
  | 'Plugin'
  | 'Build Process';

export type M2DependencyServiceOperation =
  | 'REGISTER'
  | 'DISCOVER'
  | 'VALIDATE'
  | 'RESOLVE'
  | 'UPDATE'
  | 'UPGRADE'
  | 'REPLACE'
  | 'FREEZE'
  | 'UNFREEZE'
  | 'ARCHIVE'
  | 'RESTORE'
  | 'REMOVE'
  | 'ANALYZE_IMPACT';

export type M2DependencyResolutionStatus =
  | 'RESOLVED'
  | 'UNRESOLVED'
  | 'MISSING'
  | 'CIRCULAR_CONFLICT'
  | 'FROZEN'
  | 'ARCHIVED';

export type M2DependencyCompatibilityStatus = 'COMPATIBLE' | 'WARN_DEPRECATED' | 'INCOMPATIBLE';
export type M2DependencyHealthStatus = 'HEALTHY' | 'BROKEN' | 'MISSING' | 'CIRCULAR_ERROR';
export type M2DependencyImpactLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL_BREAK';

export interface M2DependencyNodeRecord {
  id: string; // e.g. DEP-REC-001
  code: string; // e.g. DEP-001
  name: string;
  componentType: M2DependencyComponentType;
  version: string;
  versionConstraint: string; // SemVer requirement e.g. "^2.0.0"
  parentRelationships: string[]; // Parent Component Codes
  childRelationships: string[]; // Child Component Codes
  requiredDependencies: string[]; // Required Dependency Codes
  optionalDependencies: string[]; // Optional Dependency Codes
  resolutionStatus: M2DependencyResolutionStatus;
  compatibilityStatus: M2DependencyCompatibilityStatus;
  healthStatus: M2DependencyHealthStatus;
  circularDependencyDetected: boolean;
  missingDependencyDetected: boolean;
  impactLevel: M2DependencyImpactLevel;
  upgradePath: string;
  rollbackPath: string;
  lastValidatedTimestamp: string;
  auditReference: string;
  autoHealingCount: number;
  description: string;
}

export interface M2DependencyAiService {
  id: string;
  name:
    | 'AI Dependency Analyzer'
    | 'AI Conflict Detector'
    | 'AI Compatibility Checker'
    | 'AI Upgrade Advisor'
    | 'AI Dependency Optimizer'
    | 'AI Impact Predictor'
    | 'AI Repair Advisor';
  type: 'ANALYZER' | 'CONFLICT' | 'COMPATIBILITY' | 'UPGRADE' | 'OPTIMIZER' | 'IMPACT' | 'REPAIR';
  status: 'ONLINE' | 'ACTIVE' | 'ANALYZING';
  confidenceScorePct: number;
  lastScanTimestamp: string;
  findingsCount: number;
  insightSummary: string;
}

export interface M2DependencySelfHealingReport {
  id: string;
  timestamp: string;
  targetDependencyId: string;
  targetDependencyName: string;
  issueType: 'MISSING_DEPENDENCY' | 'BROKEN_REFERENCE' | 'CIRCULAR_LOOP' | 'INCOMPATIBLE_VERSION';
  recoveryActionExecuted: string;
  graphRebuilt: boolean;
  referencesRepaired: boolean;
  versionRestored: boolean;
  validationPassed: boolean;
  ownerSuperAdminNotified: boolean;
  details: string;
}

export interface M2DependencyIntegrationTarget {
  id: string;
  systemName:
    | 'Enterprise Core Kernel'
    | 'Global Registry'
    | 'Configuration Engine'
    | 'Service Manager'
    | 'Startup Manager'
    | 'Event Bus'
    | 'Logging Engine'
    | 'Error Manager'
    | 'Platform Health Engine'
    | 'Database Platform'
    | 'AI Platform'
    | 'Backup Platform'
    | 'Version Platform'
    | 'Documentation Platform'
    | 'Build Platform'
    | 'CMD-018 Duplicate Detection';
  bindingStatus: 'BOUND' | 'SYNCHRONIZED';
  protocol: string;
  latencyMs: number;
  lastSyncTimestamp: string;
}

export interface M2DependencySubEngine {
  id: string;
  name:
    | 'Dependency Registry'
    | 'Dependency Graph Engine'
    | 'Dependency Validator'
    | 'Dependency Resolver'
    | 'Dependency Monitor'
    | 'Dependency Health Manager'
    | 'Dependency Compatibility Manager'
    | 'Dependency Upgrade Manager'
    | 'Dependency Rollback Manager'
    | 'Dependency Audit Manager';
  status: 'ACTIVE_ONLINE' | 'STANDBY' | 'VALIDATING';
  processedCount: number;
  latencyMs: number;
  description: string;
}

export interface M2DependencyManagerState {
  cmdId: 'CMD-005';
  version: string;
  stage: 'Stage 1';
  parentCmdId: 'CMD-004';
  nextCmdId: 'CMD-006';
  status: 'CERTIFIED' | 'PROVISIONAL' | 'IMPLEMENTATION_PENDING';
  totalDependenciesCount: number;
  resolvedDependenciesCount: number;
  unresolvedDependenciesCount: number;
  circularDependenciesCount: number;
  missingDependenciesCount: number;
  totalAutoHealedCount: number;
  graphIntegrityScorePct: number;
  lastSnapshotId: string;
  lastRestorePointId: string;
  globalRegistrySynced: boolean;
}

// ============================================================================
// CMD-006 ENTERPRISE STARTUP MANAGER TYPES (PHASE C STAGE 1)
// ============================================================================

export type M2StartupComponentName =
  | 'Startup Controller'
  | 'Boot Sequence Manager'
  | 'Startup Queue'
  | 'Startup Validator'
  | 'Startup Scheduler'
  | 'Startup Health Monitor'
  | 'Startup Recovery Manager'
  | 'Safe Mode Controller'
  | 'Maintenance Mode Controller'
  | 'Shutdown Manager'
  | 'Restart Manager';

export interface M2StartupComponent {
  id: string;
  name: M2StartupComponentName;
  status: 'ACTIVE_ONLINE' | 'INITIALIZING' | 'STANDBY' | 'PROTECTED';
  healthScorePct: number;
  latencyMs: number;
  description: string;
  subsystemBinding: string;
  version: string;
  isSuperAdminGuarded: boolean;
}

export type M2StartupSequenceStepName =
  | 'Power On'
  | 'Enterprise Launcher'
  | 'Core Kernel'
  | 'Global Registry'
  | 'Configuration Engine'
  | 'Dependency Manager'
  | 'Database Platform'
  | 'Security Platform'
  | 'Service Manager'
  | 'AI Platform'
  | 'Navigation Platform'
  | 'Administration Platform'
  | 'Workspace'
  | 'Browser Launch'
  | 'Login Page'
  | 'Platform Ready';

export interface M2StartupSequenceStep {
  stepNumber: number;
  id: string;
  name: M2StartupSequenceStepName;
  serviceId: string;
  status: 'PENDING' | 'EXECUTING' | 'COMPLETED' | 'VALIDATED' | 'FAILED' | 'BYPASSED';
  latencyMs: number;
  description: string;
  dependencies: string[];
  securityLevel: string;
  healthMetrics: {
    memoryMb: number;
    cpuPct: number;
    threads: number;
  };
  validationRule: string;
  isCritical: boolean;
}

export type M2StartupModeType =
  | 'Cold Start'
  | 'Warm Start'
  | 'Restart'
  | 'Resume'
  | 'Safe Startup'
  | 'Maintenance Startup'
  | 'Recovery Startup'
  | 'Diagnostic Startup';

export interface M2StartupModeProfile {
  id: string;
  mode: M2StartupModeType;
  description: string;
  estimatedDurationMs: number;
  bypassedServices: string[];
  cacheStrategy: 'PURGE_AND_REBUILD' | 'PRESERVE_CACHE' | 'WARM_INCREMENTAL' | 'MEMORY_ONLY';
  selfHealingLevel: 'MAXIMUM' | 'ACTIVE' | 'DIAGNOSTIC_ONLY' | 'MANUAL';
  aiAssistanceEnabled: boolean;
  safeModeRestricted: boolean;
  recommendedFor: string;
}

export type M2StartupAiServiceName =
  | 'AI Startup Analyzer'
  | 'AI Startup Optimizer'
  | 'AI Failure Predictor'
  | 'AI Boot Validator'
  | 'AI Startup Recommendation'
  | 'AI Startup Reporter';

export interface M2StartupAiService {
  id: string;
  name: M2StartupAiServiceName;
  status: 'ONLINE' | 'ANALYZING' | 'OPTIMIZING' | 'STANDBY';
  modelEngine: string;
  latencyMs: number;
  accuracyRatePct: number;
  description: string;
  lastInsight: string;
  optimizationsAppliedCount: number;
}

export interface M2StartupSelfHealingEvent {
  id: string;
  timestamp: string;
  failureType: 'MISSING_SERVICE' | 'STARTUP_DEADLOCK' | 'TIMEOUT_OVERFLOW' | 'REGISTRY_DESYNC' | 'SECURITY_HANDSHAKE_FAIL';
  affectedService: string;
  autoActionTaken: 'AUTO_RESTART_SERVICE' | 'RESTORE_CONFIGURATION' | 'ENGAGE_SAFE_MODE' | 'ROLLBACK_SNAPSHOT' | 'NOTIFY_SUPER_ADMIN';
  resolved: boolean;
  recoveryValidationLatencyMs: number;
  ownerNotified: boolean;
  reportSummary: string;
}

export interface M2StartupIntegrationTarget {
  id: string;
  name:
    | 'Enterprise Core Kernel'
    | 'Global Registry'
    | 'Configuration Engine'
    | 'Service Manager'
    | 'Dependency Manager'
    | 'Event Bus'
    | 'Logging Engine'
    | 'Error Manager'
    | 'Platform Health Engine'
    | 'Database Platform'
    | 'Security Platform'
    | 'AI Platform'
    | 'Backup Platform'
    | 'Version Platform'
    | 'Documentation Platform'
    | 'Enterprise Launcher'
    | 'CMD-018 Duplicate Detection';
  bindingStatus: 'BOUND' | 'SYNCHRONIZED' | 'LOCKED';
  protocol: string;
  latencyMs: number;
  lastSyncTimestamp: string;
  description: string;
}

export interface M2StartupValidationCheck {
  id: string;
  name:
    | 'Startup Sequence'
    | 'Service Availability'
    | 'Dependency Validation'
    | 'Registry Synchronization'
    | 'Database Connectivity'
    | 'Security Readiness'
    | 'AI Readiness'
    | 'Architecture Compliance'
    | 'Self-Healing Readiness';
  status: 'PASSED' | 'VERIFYING' | 'FAILED' | 'WARNING';
  latencyMs: number;
  verifiedAt: string;
  details: string;
}

export interface M2StartupQueueItem {
  id: string;
  taskName: string;
  priority: 'CRITICAL_BOOT' | 'HIGH' | 'NORMAL' | 'DEFERRED';
  status: 'QUEUED' | 'RUNNING' | 'FINISHED' | 'PAUSED';
  scheduledTime: string;
  executor: string;
  durationMs: number;
}

export interface M2StartupProtectionSnapshot {
  snapshotId: string;
  restorePointId: string;
  timestamp: string;
  startupMode: M2StartupModeType;
  servicesCapturedCount: number;
  astDuplicateHash: string;
  aiReviewScore: number;
  registrySyncStatus: 'SYNCHRONIZED' | 'PENDING';
  superAdminSignature: string;
}

export interface M2StartupManagerState {
  cmdId: 'CMD-006';
  name: 'Enterprise Startup Manager';
  version: '2.0.0';
  stage: 'Stage 1';
  parentCmdId: 'CMD-005';
  nextCmdId: 'CMD-007';
  status: 'CERTIFIED';
  priority: 'CRITICAL';
  activeStartupMode: M2StartupModeType;
  currentStepIndex: number;
  isBooting: boolean;
  bootProgressPct: number;
  totalBootDurationMs: number;
  safeModeActive: boolean;
  maintenanceModeActive: boolean;
  lastSnapshotId: string;
  lastRestorePointId: string;
  aiReviewPassed: boolean;
  duplicateCheckPassed: boolean;
  totalStartupsCount: number;
  uptimeSeconds: number;
}

// ==========================================
// CMD-007 ENTERPRISE EVENT BUS TYPES (M2 V2.0.0)
// ==========================================

export type M2EventBusComponentId =
  | 'EVT-COMP-01'
  | 'EVT-COMP-02'
  | 'EVT-COMP-03'
  | 'EVT-COMP-04'
  | 'EVT-COMP-05'
  | 'EVT-COMP-06'
  | 'EVT-COMP-07'
  | 'EVT-COMP-08'
  | 'EVT-COMP-09'
  | 'EVT-COMP-10'
  | 'EVT-COMP-11';

export interface M2EventBusComponent {
  id: M2EventBusComponentId;
  name: string;
  role: string;
  description: string;
  status: 'ACTIVE_ONLINE' | 'STANDBY' | 'DEGRADED' | 'INITIALIZING';
  throughputPerSec: number;
  latencyMs: number;
  healthScorePct: number;
  subsystemBinding: string;
  activeThreads: number;
}

export type M2EventCategory =
  | 'Startup Events'
  | 'Shutdown Events'
  | 'Configuration Events'
  | 'Registry Events'
  | 'Security Events'
  | 'Database Events'
  | 'AI Events'
  | 'Navigation Events'
  | 'User Events'
  | 'Build Events'
  | 'Deployment Events'
  | 'Backup Events'
  | 'Restore Events'
  | 'Update Events'
  | 'Upgrade Events'
  | 'Self-Healing Events'
  | 'Notification Events'
  | 'Custom Events';

export type M2EventPriority = 'CRITICAL' | 'HIGH' | 'NORMAL' | 'LOW' | 'DEFERRED';

export type M2EventStatus = 'PUBLISHED' | 'QUEUED' | 'DISPATCHED' | 'DELIVERED' | 'FAILED' | 'RETRYING' | 'RECOVERED' | 'ARCHIVED';

export interface M2EventItem {
  id: string;
  topic: string;
  category: M2EventCategory;
  priority: M2EventPriority;
  sourceService: string;
  targetService: string | 'BROADCAST';
  payloadSummary: string;
  timestamp: string;
  status: M2EventStatus;
  deliveryLatencyMs: number;
  retryCount: number;
  maxRetries: number;
  integrityHash: string;
  isAiEnriched: boolean;
  deadLetterQueued: boolean;
}

export interface M2EventSubscriber {
  id: string;
  serviceName: string;
  subscribedCategories: M2EventCategory[];
  filterPattern: string;
  deliveryMode: 'SYNC' | 'ASYNC' | 'REACTIVE_STREAM';
  ackTimeoutMs: number;
  eventsReceivedCount: number;
  eventsFailedCount: number;
  status: 'ACTIVE' | 'PAUSED' | 'DRAINING';
}

export interface M2EventCapabilityService {
  id: string;
  name: string;
  code:
    | 'PUBLISH'
    | 'SUBSCRIBE'
    | 'BROADCAST'
    | 'QUEUE'
    | 'DELAY'
    | 'RETRY'
    | 'CANCEL'
    | 'ARCHIVE'
    | 'REPLAY'
    | 'PRIORITIZE'
    | 'MONITOR';
  description: string;
  status: 'OPERATIONAL' | 'STANDBY';
  totalInvocations: number;
  avgExecutionMs: number;
}

export interface M2AiEventService {
  id: string;
  name: string;
  code:
    | 'AI_EVENT_ANALYZER'
    | 'AI_EVENT_OPTIMIZER'
    | 'AI_EVENT_PREDICTOR'
    | 'AI_EVENT_CORRELATION'
    | 'AI_EVENT_RECOMMENDATION'
    | 'AI_EVENT_DIAGNOSTICS';
  description: string;
  modelEngine: 'Gemini 3.6 Pro' | 'Gemini 3.6 Flash' | 'Gemini Flash Thinking';
  status: 'ACTIVE_SUPERVISED' | 'ANALYZING' | 'OPTIMIZING';
  optimizationsAppliedCount: number;
  anomaliesDetectedCount: number;
  lastInsight: string;
}

export interface M2EventSelfHealingEvent {
  id: string;
  timestamp: string;
  failureType:
    | 'LOST_EVENT'
    | 'DELIVERY_TIMEOUT'
    | 'QUEUE_CONGESTION'
    | 'CORRUPTED_PAYLOAD'
    | 'DEAD_LETTER_OVERFLOW'
    | 'SUBSCRIBER_UNRESPONSIVE';
  affectedTopic: string;
  sourceService: string;
  autoActionTaken:
    | 'AUTO_RETRY_EXPONENTIAL_BACKOFF'
    | 'RECOVER_FROM_REPLAY_LOG'
    | 'REBUILD_QUEUE_PARTITION'
    | 'RE_ENCODE_INTEGRITY_HASH'
    | 'FAILOVER_SUBSCRIBER_CHANNEL'
    | 'DISPATCH_EMERGENCY_ALERT_TO_OWNER';
  resolved: boolean;
  recoveryLatencyMs: number;
  ownerNotified: boolean;
  reportSummary: string;
}

export interface M2EventIntegrationTarget {
  id: string;
  targetName: string;
  moduleRef: string;
  busProtocol: 'ASYNC_IPC' | 'EVENT_EMITTER' | 'REACTIVE_CHANNEL' | 'SECURE_WEBSOCKET';
  boundEventsCount: number;
  healthStatus: 'HEALTHY_SYNC' | 'DEGRADED' | 'LATENCY_WARNING';
  latencyMs: number;
}

export interface M2EventValidationCheck {
  id: string;
  name: string;
  category: string;
  status: 'PASSED' | 'WARNING' | 'FAILED';
  description: string;
  verifiedAt: string;
  toleranceStandard: string;
}

export interface M2EventProtectionSnapshot {
  snapshotId: string;
  restorePointId: string;
  timestamp: string;
  totalEventsInQueue: number;
  astDuplicateHash: string;
  aiReviewScore: number;
  registrySyncStatus: 'SYNCHRONIZED' | 'PENDING';
  superAdminSignature: string;
}

export interface M2EventBusState {
  cmdId: 'CMD-007';
  name: 'Enterprise Event Bus';
  version: '2.0.0';
  stage: 'Stage 1';
  parentCmdId: 'CMD-006';
  nextCmdId: 'CMD-008';
  status: 'CERTIFIED';
  priority: 'CRITICAL';
  totalEventsPublished: number;
  totalEventsDelivered: number;
  totalEventsFailed: number;
  totalEventsRecovered: number;
  activeSubscribersCount: number;
  eventsPerSecond: number;
  avgLatencyMs: number;
  queueDepth: number;
  selfHealingActive: boolean;
  deadLetterCount: number;
  lastSnapshotId: string;
  lastRestorePointId: string;
  aiReviewPassed: boolean;
  duplicateCheckPassed: boolean;
}

// ==========================================
// CMD-009 ENTERPRISE ERROR MANAGEMENT ENGINE
// ==========================================

export type M2ErrorCategory =
  | 'Information'
  | 'Warning'
  | 'Validation Error'
  | 'Runtime Error'
  | 'Configuration Error'
  | 'Database Error'
  | 'Network Error'
  | 'Security Error'
  | 'AI Error'
  | 'Startup Error'
  | 'Build Error'
  | 'Deployment Error'
  | 'Critical Error'
  | 'Fatal Error';

export type M2ErrorSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'FATAL';

export interface M2ErrorComponent {
  id: string;
  name: string;
  role: string;
  description: string;
  status: 'ACTIVE_ONLINE' | 'STANDBY' | 'DEGRADED';
  activeInterceptions: number;
  recoveryRatePct: number;
  subsystemBinding: string;
  adminRestricted: boolean;
}

export interface M2ErrorRecord {
  id: string;
  errorCode: string;
  title: string;
  category: M2ErrorCategory;
  severity: M2ErrorSeverity;
  sourceService: string;
  stackTrace: string;
  rootCause: string;
  timestamp: string;
  status: 'DETECTED' | 'ANALYZING' | 'RECOVERING' | 'RECOVERED' | 'ESCALATED' | 'ARCHIVED';
  autoRecovered: boolean;
  recoveryMethod: string;
  retryCount: number;
  maxRetries: number;
  superAdminNotified: boolean;
  aiCorrelationScore: number;
  integritySignature: string;
}

export interface M2ErrorServiceCapability {
  id: string;
  name: string;
  code: string;
  description: string;
  status: 'OPERATIONAL' | 'STANDBY';
  totalInvocations: number;
  successRatePct: number;
}

export interface M2AiErrorService {
  id: string;
  name: string;
  code: string;
  description: string;
  modelEngine: string;
  status: 'ACTIVE_SUPERVISED' | 'STANDBY';
  analysesCompletedCount: number;
  accuracyPct: number;
  lastInsight: string;
}

export interface M2ErrorSelfHealingWorkflow {
  id: string;
  stepName: string;
  order: number;
  status: 'COMPLETED' | 'STANDBY' | 'IN_PROGRESS' | 'FAILED';
  executionDurationMs: number;
  details: string;
}

export interface M2ErrorSelfHealingIncident {
  id: string;
  errorRefId: string;
  affectedService: string;
  category: M2ErrorCategory;
  detectedAt: string;
  restoredAt: string;
  restorePointId: string;
  restartAttempted: boolean;
  configRestored: boolean;
  dependenciesRestored: boolean;
  recoveryVerified: boolean;
  recoveryDurationMs: number;
  ownerNotified: boolean;
  recoveryStatus: 'RESOLVED_AUTO' | 'RESOLVED_MANUAL' | 'IN_PROGRESS';
}

export interface M2ErrorIntegrationTarget {
  id: string;
  targetName: string;
  moduleRef: string;
  interceptorProtocol: 'IPC_EXCEPTION_HOOK' | 'REACTIVE_CHANNEL' | 'LOG_INGRESS' | 'REST_HOOK';
  boundExceptionsCount: number;
  healthStatus: 'HEALTHY_SYNC' | 'DEGRADED';
  latencyMs: number;
}

export interface M2ErrorValidationCheck {
  id: string;
  name: string;
  category: string;
  status: 'PASSED' | 'PENDING' | 'WARNING';
  description: string;
  verifiedAt: string;
  toleranceStandard: string;
}

export interface M2ErrorProtectionSnapshot {
  snapshotId: string;
  restorePointId: string;
  timestamp: string;
  activeErrorsCount: number;
  astDuplicateHash: string;
  aiReviewScore: number;
  registrySyncStatus: 'SYNCHRONIZED' | 'PENDING';
  superAdminSignature: string;
}

export interface M2ErrorEngineState {
  cmdId: 'CMD-009';
  name: 'Enterprise Error Management Engine';
  version: '2.0.0';
  stage: 'Stage 1';
  parentCmdId: 'CMD-008';
  nextCmdId: 'CMD-010';
  status: 'CERTIFIED';
  priority: 'CRITICAL';
  totalErrorsDetected: number;
  totalErrorsRecovered: number;
  criticalErrorsUnresolved: number;
  autoHealingSuccessRatePct: number;
  avgTtrMs: number;
  lastSnapshotId: string;
  lastRestorePointId: string;
  aiReviewPassed: boolean;
  duplicateCheckPassed: boolean;
  ownerSuperAdminLocked: boolean;
}

// ==========================================
// CMD-010 ENTERPRISE PLATFORM HEALTH ENGINE
// ==========================================

export type M2HealthStatusLevel =
  | 'Excellent'
  | 'Healthy'
  | 'Warning'
  | 'Degraded'
  | 'Critical'
  | 'Recovery'
  | 'Offline';

export interface M2HealthComponent {
  id: string;
  name: string;
  role: string;
  description: string;
  status: 'ACTIVE_ONLINE' | 'STANDBY' | 'DEGRADED';
  samplingIntervalMs: number;
  metricsProcessedCount: number;
  uptimePct: number;
  adminRestricted: boolean;
  bindingKey: string;
}

export interface M2HealthMonitoredTarget {
  id: string;
  name: string;
  category: 'Core Subsystem' | 'Platform Service' | 'Runtime & Apps' | 'Architectural Layer';
  status: M2HealthStatusLevel;
  healthScore: number;
  cpuUsagePct: number;
  memoryUsageMb: number;
  latencyMs: number;
  availabilityPct: number;
  errorRatePct: number;
  lastHeartbeat: string;
  autoHealingArmored: boolean;
  capacityUtilizationPct: number;
}

export interface M2HealthServiceCapability {
  id: string;
  name: string;
  code: string;
  description: string;
  status: 'OPERATIONAL' | 'STANDBY';
  invocationsCount: number;
  successRatePct: number;
}

export interface M2AiHealthService {
  id: string;
  name: string;
  code: string;
  description: string;
  modelEngine: string;
  status: 'ACTIVE_SUPERVISED' | 'STANDBY';
  optimizationsSuggestedCount: number;
  accuracyPct: number;
  lastRecommendation: string;
}

export interface M2HealthSelfHealingRule {
  id: string;
  triggerCondition: string;
  affectedTarget: string;
  remediationAction: string;
  status: 'ARMED' | 'EXECUTING' | 'COOLDOWN';
  triggersCount: number;
  autoResolvedPct: number;
  mttrMs: number;
}

export interface M2HealthIntegrationTarget {
  id: string;
  targetName: string;
  moduleRef: string;
  telemetryChannel: 'HIGH_FREQUENCY_IPC' | 'EVENT_BUS_HEARTBEAT' | 'METRICS_COLLECTOR' | 'REST_HEALTH_GATE';
  probedMetricsCount: number;
  syncStatus: 'SYNCHRONIZED' | 'DEGRADED';
  latencyMs: number;
}

export interface M2HealthValidationCheck {
  id: string;
  name: string;
  category: string;
  status: 'PASSED' | 'PENDING' | 'WARNING';
  description: string;
  verifiedAt: string;
  toleranceStandard: string;
}

export interface M2HealthProtectionSnapshot {
  snapshotId: string;
  restorePointId: string;
  timestamp: string;
  overallScore: number;
  astDuplicateHash: string;
  aiReviewScore: number;
  registrySyncStatus: 'SYNCHRONIZED' | 'PENDING';
  superAdminSignature: string;
}

export interface M2HealthEngineState {
  cmdId: 'CMD-010';
  name: 'Enterprise Platform Health Engine';
  version: '2.0.0';
  stage: 'Stage 1';
  parentCmdId: 'CMD-009';
  nextCmdId: 'CMD-011';
  status: 'CERTIFIED';
  priority: 'CRITICAL';
  overallHealthScore: number;
  overallStatus: M2HealthStatusLevel;
  activeMonitoredTargetsCount: number;
  totalTelemetryEventsProcessed: number;
  autoRecoveredIncidentsCount: number;
  systemAvailabilityPct: number;
  avgTelemetryLatencyMs: number;
  lastSnapshotId: string;
  lastRestorePointId: string;
  aiReviewPassed: boolean;
  duplicateCheckPassed: boolean;
  ownerSuperAdminLocked: boolean;
}

// ══════════════════════════════════════════════════════════════════════
// PHASE C • STAGE 2: PLATFORM BOOTSTRAP TYPES (V1.0.0)
// ══════════════════════════════════════════════════════════════════════

export type M2BootstrapPhase =
  | 'LAUNCHER'
  | 'VERIFICATION'
  | 'LOGIN'
  | 'SETUP_WIZARD'
  | 'ADMIN_SHELL';

export type M2AdminViewMode =
  | 'MINIMAL_BOOTSTRAP' // Strict Stage 2: Install, Profile, Logout
  | 'DEVELOPER_HUB';    // Extended full architect console

export type M2BootstrapStepStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'SKIPPED';

export interface M2BootstrapStartupStep {
  stepId: string;
  code: string;
  title: string;
  category: 'LAUNCHER' | 'VERIFICATION' | 'FOUNDATION' | 'SECURITY' | 'HEALTH' | 'AI' | 'SELF_HEALING' | 'SHELL';
  status: M2BootstrapStepStatus;
  durationMs: number;
  details: string;
  metrics?: Record<string, string | number>;
  logs: string[];
}

export interface M2FoundationVerificationTarget {
  id: string;
  name: string;
  cmdCode: string;
  category: string;
  status: 'VERIFIED' | 'CHECKING' | 'DEGRADED';
  version: string;
  registryId: string;
  invariantsPassed: number;
  totalInvariants: number;
  lastVerificationTime: string;
}

export interface M2FirstTimeSetupProfile {
  username: string;
  fullName: string;
  email: string;
  securityKey: string;
  role: string;
  organization: string;
  department: string;
  mfaEnabled: boolean;
  mfaSecret: string;
  avatarSeed: string;
  emergencyContact: string;
}

export interface M2PlatformConfigurationSetup {
  environment: 'PRODUCTION' | 'STAGING' | 'DEVELOPMENT';
  clusterTier: 'ENTERPRISE_CLOUD' | 'HYBRID_EDGE' | 'LOCAL_CONTAINER';
  databaseEngine: 'FIRESTORE_DISTRIBUTED' | 'POSTGRESQL_HA' | 'SQLITE_EMBEDDED';
  aiProvider: 'GEMINI_MULTIMODAL' | 'GEMINI_ENTERPRISE' | 'LOCAL_LLM';
  aiPrimaryModel: string;
  logRetentionDays: number;
  telemetryEnabled: boolean;
  autoSelfHealingEnabled: boolean;
  baselineSnapshotId: string;
}

export interface M2InstallableModule {
  moduleId: string;
  code: string;
  name: string;
  category: 'CORE_UTILITY' | 'DEVELOPER_TOOLS' | 'DATA_PLATFORM' | 'AI_ENGINE' | 'SECURITY_SUITE' | 'BUSINESS_APP';
  version: string;
  author: string;
  description: string;
  iconName: string;
  fileSize: string;
  dependencies: string[];
  permissionsRequired: string[];
  status: 'NOT_INSTALLED' | 'INSTALLING' | 'INSTALLED' | 'ACTIVE' | 'DISABLED';
  rating: number;
  downloadsCount: number;
  isOfficialM2: boolean;
  registryRecordId: string;
  targetTab?: string;
}

export interface M2InstallationJobRecord {
  jobId: string;
  moduleId: string;
  moduleName: string;
  startedAt: string;
  completedAt?: string;
  status: 'QUEUED' | 'DOWNLOADING' | 'SANDBOXING' | 'VALIDATING' | 'REGISTERING' | 'COMPLETED' | 'FAILED';
  progressPct: number;
  astDuplicateChecked: boolean;
  securityPassed: boolean;
  logs: string[];
}

export interface M2MilestoneV010State {
  version: '0.1.0';
  milestoneName: 'Bootstrap Stable';
  status: 'OFFICIAL DEVELOPMENT BASELINE' | 'CERTIFIED' | 'READY AFTER SUCCESSFUL BOOTSTRAP';
  priority: 'CRITICAL';
  mandatory: true;
  recoveryPointId: string;
  baselineSnapshotHash: string;
  certifiedTimestamp: string;
  certifiedBy: string;
  foundationIntegrityScore: number;
  totalInvariantsChecked: number;
  totalInvariantsPassed: number;
  isBaselineLocked: boolean;
  versionRegistryId: string;
  architectureDocRef: string;
  dependencyRegistryRef: string;
  allowedOperations: string[];
  restrictedOperations: string[];
  nextDevelopmentTarget: {
    phase: 'Phase C';
    stage: 'Stage 3 (To Be Designed)';
    primaryObjective: 'Develop Module 001 – Install and establish the module installation framework for all future visible modules.';
  };
}

export interface M2StartupVerificationCheckpoint {
  id: string;
  name: string;
  category: 'LAUNCHER' | 'PLATFORM' | 'FOUNDATION' | 'REGISTRY' | 'IDENTITY' | 'DEPENDENCY' | 'SECURITY' | 'AI' | 'SELF_HEALING' | 'BROWSER' | 'LOGIN' | 'ADMIN';
  status: 'PASSED' | 'CHECKING' | 'DEGRADED';
  durationMs: number;
  evidence: string;
  invariants: string[];
}

export interface M2AutoCertificationPipeline {
  id: string;
  name: string;
  stepCode: string;
  status: 'PASSED' | 'RUNNING' | 'PENDING';
  executedAt: string;
  validatorEngine: string;
  outputArtifact: string;
  details: string;
}

export interface M2DevelopmentBaselineAction {
  id: string;
  actionName: string;
  actionCode: string;
  status: 'LOCKED' | 'CREATED' | 'UPDATED' | 'REGISTERED';
  artifactHash: string;
  timestamp: string;
  details: string;
}

export interface M2Milestone1ChecklistItem {
  id: string;
  title: string;
  requirement: string;
  status: 'PASSED' | 'PENDING' | 'IN_PROGRESS';
  timestamp: string;
  evidence: string;
}

export interface M2PlatformBootstrapState {
  phase: 'Phase C';
  stage: 'Stage 2';
  name: 'Platform Bootstrap';
  version: '0.1.0';
  milestoneTitle: 'Bootstrap Stable';
  status: 'OFFICIAL DEVELOPMENT BASELINE' | 'READY' | 'BOOTING' | 'BOOTSTRAPPED' | 'CERTIFIED';
  priority: 'CRITICAL';
  activePhase: M2BootstrapPhase;
  adminViewMode: M2AdminViewMode;
  isFirstLaunch: boolean;
  isLoggedIn: boolean;
  currentUser: string;
  isSetupWizardCompleted: boolean;
  baselineCreated: boolean;
  baselineHash: string;
  certifiedAt: string;
  totalStartupTimeMs: number;
  installedModulesCount: number;
  milestoneV010: M2MilestoneV010State;
}

// ============================================================================
// PBF-009: PLATFORM ENVIRONMENTS FOUNDATION (M2-MASTER V2.0.0 PERMANENT BUILT-IN)
// ============================================================================

export type PbfEnvType = 'DEVELOPMENT' | 'TESTING' | 'STAGING' | 'PRODUCTION';
export type PbfEnvStatus = 'INACTIVE_STANDBY' | 'READY_FOR_USE' | 'ACTIVE_AUTHORIZED' | 'MAINTENANCE' | 'LOCKED';
export type PbfEnvHealthStatus = 'HEALTHY' | 'OPTIMAL' | 'DEGRADED' | 'RECOVERED';
export type PbfEnvLifecycleAction = 'Update' | 'Upgrade' | 'Import' | 'Export' | 'Backup' | 'Restore' | 'Verify' | 'Certify';
export type PbfEnvForbiddenAction = 'Remove' | 'Rename' | 'Direct Edit';

export interface PbfEnvironmentConnectionMatrix {
  globalRegistry: boolean;
  platformIdentity: boolean;
  selfHealing: boolean;
  backupRecovery: boolean;
  versionPlatform: boolean;
  aiPlatform: boolean;
  documentationPlatform: boolean;
}

export interface PbfPlatformEnvironment {
  envId: string;
  name: string;
  type: PbfEnvType;
  version: string;
  status: PbfEnvStatus;
  health: PbfEnvHealthStatus;
  isHidden: boolean;
  isEmpty: boolean;
  isInactive: boolean;
  isProtected: boolean;
  isHealthy: boolean;
  isReadyForFutureUse: boolean;
  connections: PbfEnvironmentConnectionMatrix;
  configurationProfile: string;
  securityProfile: string;
  checksum: string;
  createdAt: string;
  lastValidatedAt: string;
  restorePointCount: number;
  snapshotId: string;
  authorizedModules: string[];
}

export interface PbfCoreManagerComponent {
  componentId: string;
  name: string;
  status: 'INITIALIZED' | 'ACTIVE' | 'STANDBY' | 'LOCKED';
  visibility: 'HIDDEN' | 'DEVELOPER_MODE_ONLY' | 'OWNER_DIAGNOSTICS_ONLY';
  version: string;
  healthScore: number;
  lastCheck: string;
  description: string;
}

export interface PbfAiEnvService {
  serviceId: string;
  name: string;
  type: 'ANALYZER' | 'OPTIMIZER' | 'VALIDATOR' | 'HEALTH_MONITOR';
  status: 'ONLINE' | 'ACTIVE' | 'STANDBY';
  model: string;
  lastInference: string;
  findingsCount: number;
  description: string;
}

export interface PbfSelfHealingEvent {
  id: string;
  timestamp: string;
  eventType: 'FAILURE_DETECTED' | 'CONFIG_RECOVERED' | 'REGISTRY_RESTORED' | 'INTEGRITY_VERIFIED' | 'REPORT_GENERATED';
  targetEnvId: string;
  details: string;
  status: 'RESOLVED' | 'VERIFIED' | 'AUTOMATIC_RECOVERY_SUCCESS';
  reportHash?: string;
}

export interface PbfProtectionStep {
  stepNumber: number;
  name: string;
  description: string;
  status: 'PENDING' | 'EXECUTING' | 'PASSED' | 'FAILED';
  durationMs?: number;
}

export interface PbfAuditLogEntry {
  auditId: string;
  timestamp: string;
  performedBy: string;
  action: string;
  environmentId: string;
  snapshotId: string;
  aiReviewResult: 'APPROVED' | 'COMPLIANT' | 'OPTIMAL';
  securityValidation: 'ZERO_LEAKAGE' | 'VERIFIED';
  details: string;
}

export interface Pbf009FoundationState {
  foundationId: 'PBF-009';
  name: 'Platform Environments Foundation';
  version: '1.0.0';
  status: 'PERMANENT';
  visibility: 'HIDDEN';
  mandatory: true;
  nonRemovable: true;
  priority: 'CRITICAL';
  initializedAt: string;
  isAutoInitialized: boolean;
  environments: PbfPlatformEnvironment[];
  coreManagers: PbfCoreManagerComponent[];
  aiServices: PbfAiEnvService[];
  selfHealingLogs: PbfSelfHealingEvent[];
  auditLogs: PbfAuditLogEntry[];
  protectionPipeline: PbfProtectionStep[];
}

// ============================================================================
// PBF-010: PLATFORM WORKSPACES FOUNDATION (M2-MASTER V2.0.0 PERMANENT BUILT-IN)
// ============================================================================

export type PbfWorkspaceType =
  | 'DEVELOPMENT'
  | 'TESTING'
  | 'STAGING'
  | 'PRODUCTION'
  | 'RECOVERY'
  | 'BUILD'
  | 'IMPORT_EXPORT'
  | 'TEMPORARY';

export type PbfWorkspaceStatus =
  | 'INACTIVE_STANDBY'
  | 'READY_FOR_USE'
  | 'ACTIVE_AUTHORIZED'
  | 'MAINTENANCE'
  | 'LOCKED';

export type PbfWorkspaceHealthStatus = 'HEALTHY' | 'OPTIMAL' | 'DEGRADED' | 'RECOVERED';
export type PbfWorkspaceLifecycleAction = 'Update' | 'Upgrade' | 'Import' | 'Export' | 'Backup' | 'Restore' | 'Verify' | 'Certify';
export type PbfWorkspaceForbiddenAction = 'Remove' | 'Rename' | 'Direct Edit';

export interface PbfWorkspaceConnectionMatrix {
  platformIdentity: boolean;
  globalRegistry: boolean;
  selfHealing: boolean;
  backupRecovery: boolean;
  versionPlatform: boolean;
  aiPlatform: boolean;
  documentationPlatform: boolean;
  auditPlatform: boolean;
}

export interface PbfPlatformWorkspace {
  workspaceId: string;
  name: string;
  type: PbfWorkspaceType;
  version: string;
  status: PbfWorkspaceStatus;
  health: PbfWorkspaceHealthStatus;
  isHidden: boolean;
  isEmpty: boolean;
  isInactive: boolean;
  isProtected: boolean;
  isHealthy: boolean;
  isReadyForFutureUse: boolean;
  responsibilities: string[];
  connections: PbfWorkspaceConnectionMatrix;
  configurationProfile: string;
  securityProfile: string;
  checksum: string;
  createdAt: string;
  lastValidatedAt: string;
  restorePointCount: number;
  snapshotId: string;
  authorizedModules: string[];
}

export interface PbfWorkspaceCoreManager {
  componentId: string;
  name: string;
  status: 'INITIALIZED' | 'ACTIVE' | 'STANDBY' | 'LOCKED';
  visibility: 'HIDDEN' | 'DEVELOPER_MODE_ONLY' | 'OWNER_DIAGNOSTICS_ONLY';
  version: string;
  healthScore: number;
  lastCheck: string;
  description: string;
}

export interface PbfAiWorkspaceService {
  serviceId: string;
  name: string;
  type: 'ANALYZER' | 'OPTIMIZER' | 'VALIDATOR' | 'HEALTH_MONITOR';
  status: 'ONLINE' | 'ACTIVE' | 'STANDBY';
  model: string;
  lastInference: string;
  findingsCount: number;
  description: string;
}

export interface PbfWorkspaceSelfHealingEvent {
  id: string;
  timestamp: string;
  eventType: 'FAILURE_DETECTED' | 'CONFIG_RESTORED' | 'REGISTRY_RECOVERED' | 'INTEGRITY_VERIFIED' | 'REPORT_GENERATED';
  targetWorkspaceId: string;
  details: string;
  status: 'RESOLVED' | 'VERIFIED' | 'AUTOMATIC_RECOVERY_SUCCESS';
  reportHash?: string;
}

export interface PbfWorkspaceProtectionStep {
  stepNumber: number;
  name: string;
  description: string;
  status: 'PENDING' | 'EXECUTING' | 'PASSED' | 'FAILED';
  durationMs?: number;
}

export interface PbfWorkspaceAuditLogEntry {
  auditId: string;
  timestamp: string;
  performedBy: string;
  action: string;
  workspaceId: string;
  snapshotId: string;
  aiReviewResult: 'APPROVED' | 'COMPLIANT' | 'OPTIMAL';
  securityValidation: 'ZERO_LEAKAGE' | 'VERIFIED';
  details: string;
}

export interface Pbf010FoundationState {
  foundationId: 'PBF-010';
  name: 'Platform Workspaces Foundation';
  version: '1.0.0';
  status: 'PERMANENT';
  visibility: 'HIDDEN';
  mandatory: true;
  nonRemovable: true;
  priority: 'CRITICAL';
  initializedAt: string;
  isAutoInitialized: boolean;
  workspaces: PbfPlatformWorkspace[];
  coreManagers: PbfWorkspaceCoreManager[];
  aiServices: PbfAiWorkspaceService[];
  selfHealingLogs: PbfWorkspaceSelfHealingEvent[];
  auditLogs: PbfWorkspaceAuditLogEntry[];
  protectionPipeline: PbfWorkspaceProtectionStep[];
}

// ============================================================================
// PBF-009: PLATFORM ENVIRONMENTS FOUNDATION (PERMANENT BUILT-IN FOUNDATION V1.0.0)
// ============================================================================

export type MasterConsoleCategory =
  | 'ARCHITECTURE'
  | 'GVR'
  | 'PBF'
  | 'CVE'
  | 'MODULES'
  | 'CMDS'
  | 'ENGINES'
  | 'SERVICES'
  | 'GLOBAL UI'
  | 'THEMES'
  | 'NAVIGATION'
  | 'AI'
  | 'NETWORK'
  | 'OTHER';

export type MasterConsoleActionType =
  | 'CREATE'
  | 'UPDATE'
  | 'UPGRADE'
  | 'IMPORT'
  | 'EXPORT'
  | 'BACKUP'
  | 'RESTORE'
  | 'VALIDATE'
  | 'DIAGNOSE'
  | 'EXECUTE'
  | 'ROLLBACK'
  | 'STATUS'
  | 'SELF_UPDATE';

export type MasterConsoleExecutionStage =
  | 'RECEIVE'
  | 'ANALYZE'
  | 'IDENTIFY_TARGET'
  | 'CHECK_DEPENDENCIES'
  | 'CHECK_CONFLICTS'
  | 'VALIDATE'
  | 'CREATE_BACKUP'
  | 'AUTHORIZATION'
  | 'EXECUTE'
  | 'VERIFY'
  | 'REGISTER_VERSION'
  | 'AUDIT'
  | 'COMPLETED'
  | 'FAILED'
  | 'ROLLED_BACK';

export interface MasterConsoleVersionHistoryItem {
  version: string;
  timestamp: string;
  changeSummary: string;
  source: string;
  author: string;
  rollbackSnapshotId?: string;
}

export type M2ComponentScope = 'GLOBAL' | 'MODULE' | 'SECTION' | 'CARD' | 'OVERLAY';
export type M2ScrollBehavior = 'PERSISTENT_STICKY' | 'SCROLLABLE_FLOW' | 'OVERLAY_FIXED';

export interface MasterConsoleComponent {
  id: string;
  type: MasterConsoleCategory;
  name: string;
  version: string;
  status: 'Active' | 'Installed' | 'Standby' | 'Protected' | 'Maintenance' | 'Disabled';
  parent: string | null;
  dependencies: string[];
  source: string;
  createdDate: string;
  updatedDate: string;
  owner: string;
  securityStatus: 'PROTECTED' | 'VERIFIED' | 'LOCKED' | 'SANDBOXED' | 'LEVEL 0' | 'LEVEL 1' | 'LEVEL 2' | 'LEVEL 3';
  installStatus: 'Installed' | 'Built-In' | 'Core' | 'Permanent' | 'Dynamic';
  description: string;
  isPermanent: boolean;
  isMandatory: boolean;
  isNonRemovable: boolean;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  targetTab?: string;
  navGroup?: NavigationGroupId;
  navSubSection?: string;
  componentScope?: M2ComponentScope;
  scrollBehavior?: M2ScrollBehavior;
  configPayload?: Record<string, any>;
  versionHistory: MasterConsoleVersionHistoryItem[];
  metrics?: {
    health: number;
    latencyMs: number;
    uptime: string;
    memoryKb: number;
  };
}

export interface MasterConsoleAuditEntry {
  id: string;
  timestamp: string;
  user: string;
  target: string;
  action: string;
  previousVersion: string;
  newVersion: string;
  commandId: string;
  validationResult: 'PASSED' | 'WARNING' | 'FAILED' | 'SKIPPED';
  executionResult: 'SUCCESS' | 'FAILED' | 'ROLLED_BACK' | 'CANCELLED';
  rollbackResult?: string;
  details: string;
}

export interface MasterConsoleSnapshot {
  id: string;
  timestamp: string;
  targetComponentId: string;
  targetComponentName: string;
  version: string;
  configuration: Record<string, any>;
  checksum: string;
  status: 'ACTIVE_SAFEGUARD' | 'RESTORED' | 'ARCHIVED';
}

export interface MasterConsoleTerminalLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success' | 'stage';
  stage?: MasterConsoleExecutionStage;
  message: string;
}

export interface MasterConsoleState {
  foundationId: 'PBF-009';
  name: 'Platform Environments Foundation';
  version: string;
  status: 'PERMANENT';
  priority: 'CRITICAL';
  lastHealthCheck: string;
  selfHealingEnabled: boolean;
  selectedComponentId: string | null;
  activeCategoryFilter: MasterConsoleCategory | 'ALL';
  searchQuery: string;
  statusFilter: string;
  securityFilter: string;
  commandInput: string;
  commandHistory: string[];
  terminalLogs: MasterConsoleTerminalLog[];
  isExecuting: boolean;
  currentExecutionStage: MasterConsoleExecutionStage | null;
  executionProgress: number;
  snapshots: MasterConsoleSnapshot[];
  audits: MasterConsoleAuditEntry[];
  isSelfUpdateRunning: boolean;
  selfUpdateProgress: number;
  selfUpdateStage: string | null;
  selfUpdateVersion: string;
}

// ============================================================================
// AI STUDIO 2.0.0 ARCHITECTURE & MULTI-PROVIDER ENGINE TYPES
// ============================================================================

export type AiStudioProviderId =
  | 'antigravity'
  | 'greta-sh'
  | 'cursor'
  | 'openai-codex'
  | 'devin'
  | 'github-copilot'
  | 'openai-chatgpt'
  | 'google-gemini'
  | 'local-offline-ai'
  | string;

export type AiIntegrationType =
  | 'NATIVE'
  | 'OFFICIAL_API'
  | 'EXTERNAL_CONNECTOR'
  | 'OFFLINE_LOCAL'
  | 'UNAVAILABLE'
  | 'AUTH_REQUIRED';

export type AiDevMode =
  | 'CHAT_ARCHITECTURE'
  | 'CODE_GENERATION'
  | 'CODE_REVIEW'
  | 'DEBUGGING'
  | 'REFACTORING'
  | 'SECURITY_REVIEW'
  | 'UI_UX_DESIGN'
  | 'TESTING'
  | 'DOCUMENTATION'
  | 'BUILD_PACKAGING'
  | 'PROJECT_ANALYSIS'
  | 'MIGRATION_UPGRADE';

export type AiContextScope =
  | 'CURRENT_FILE'
  | 'CURRENT_MODULE'
  | 'SELECTED_MODULES'
  | 'ENTIRE_PROJECT'
  | 'ARCHITECTURE_ONLY'
  | 'ERROR_LOG_CONTEXT'
  | 'CUSTOM_CONTEXT';

export type AiTargetPlatform =
  | 'ANDROID'
  | 'IOS'
  | 'WEB'
  | 'WINDOWS_DESKTOP'
  | 'MULTI_TARGET';

export type AiProgressStage =
  | 'IDLE'
  | 'PREPARING_CONTEXT'
  | 'SENDING_REQUEST'
  | 'PROVIDER_PROCESSING'
  | 'RECEIVING_RESULT'
  | 'VALIDATING_RESULT'
  | 'COMPARING_RESULTS'
  | 'AWAITING_OWNER_DECISION'
  | 'APPLYING_CHANGE'
  | 'TESTING'
  | 'COMPLETED'
  | 'FAILED'
  | 'ROLLED_BACK';

export interface AiComparisonScores {
  correctness: number; // 0-100
  security: number; // 0-100
  compatibility: number; // 0-100
  performance: number; // 0-100
  maintainability: number; // 0-100
  architectureConsistency: number; // 0-100
  projectRuleCompliance: number; // 0-100
  implementationComplexity: number; // 0-100 (lower is simpler/better)
}

export interface AiStudioSuggestion {
  id: string;
  providerId: AiStudioProviderId;
  providerName: string;
  providerBadge: string;
  providerVersion: string;
  mode: AiDevMode;
  targetPlatform: AiTargetPlatform;
  title: string;
  summary: string;
  codeSnippet: string;
  diffText?: string;
  language: string;
  explanation: string;
  createdAt: string;
  scores: AiComparisonScores;
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  conflicts: string[];
  status:
    | 'PROPOSED'
    | 'ACCEPTED'
    | 'REJECTED'
    | 'MODIFIED'
    | 'APPLIED'
    | 'DRAFT'
    | 'IN_REVIEW';
  isRecommendedWinner?: boolean;
  alternativeApproaches?: {
    approachName: string;
    description: string;
    tradeOff: string;
    codePreview: string;
  }[];
}

export interface AiDebateCritique {
  id: string;
  fromProviderId: AiStudioProviderId;
  fromProviderName: string;
  targetSuggestionId: string;
  targetProviderName: string;
  critiqueText: string;
  counterProposal: string;
  vulnerabilityWarning?: string;
  consensusScore: number;
  timestamp: string;
}

export interface AiSecurityValidationResult {
  passed: boolean;
  scannedAt: string;
  cveRisksDetected: number;
  secretLeakRisk: boolean;
  dangerousAPIsFound: string[];
  owaspCompliancePct: number;
  warnings: string[];
  zeroTrustPassed: boolean;
}

export interface AiArchitectureValidationResult {
  passed: boolean;
  rule15CheckPassed: boolean;
  pbfCompliancePassed: boolean;
  moduleImpact: {
    moduleCode: string;
    impactLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'BREAKING';
    notes: string;
  }[];
  duplicateFunctionalityDetected: boolean;
  governingArchitectureAligned: boolean;
}

export interface AiStudioSnapshot {
  id: string;
  label: string;
  timestamp: string;
  codeSnippet: string;
  stateHash: string;
  appliedToModule: string;
  targetPlatform: AiTargetPlatform;
  rollbackStatus: 'CERTIFIED' | 'RESTORED' | 'ROLLED_BACK';
  actor: string;
}

export interface AiStudioAuditRecord {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  providerId: AiStudioProviderId;
  mode: AiDevMode;
  contextScope: AiContextScope;
  targetPlatform: AiTargetPlatform;
  filesAffected: string[];
  securityScanResult: string;
  rollbackSnapshotId: string;
  hash: string;
  durationMs: number;
}

export interface AiProviderAdapterMetadata {
  id: AiStudioProviderId;
  name: string;
  typeLabel: string;
  integrationType: AiIntegrationType;
  version: string;
  isConnected: boolean;
  isAvailable: boolean;
  isAuthenticated: boolean;
  authRequired: boolean;
  latencyMs: number;
  iconName: string;
  accentColor: string;
  description: string;
  supportedModes: AiDevMode[];
  supportedPlatforms: AiTargetPlatform[];
  availableModels: string[];
  activeModel: string;
  quotaRpm: number;
  usedRpm: number;
  costInfo: string;
  lastPingAt: string;
  capabilities: {
    parallelSuggestion: boolean;
    debateMode: boolean;
    safeApply: boolean;
    localOffline: boolean;
    codeDiffing: boolean;
    cveScanning: boolean;
    caching: boolean;
  };
}

// ============================================================================
// DASHBOARD MODULE V1.0.0 - GLOBAL PLATFORM DASHBOARD TYPES
// ============================================================================

export type DashboardPlatformStatus = 'ONLINE' | 'WARNING' | 'DEGRADED' | 'OFFLINE';
export type DashboardOverallHealth = 'HEALTHY' | 'WARNING' | 'CRITICAL';
export type DashboardSecurityStatus = 'SECURE' | 'WARNING' | 'CRITICAL';
export type DashboardBackupStatus = 'CURRENT' | 'WARNING' | 'FAILED';
export type DashboardSnapshotStatus = 'READY' | 'WARNING' | 'FAILED';
export type DashboardUpdateStatus = 'CURRENT' | 'AVAILABLE' | 'FAILED';
export type DashboardAiStatus = 'ONLINE' | 'LIMITED' | 'OFFLINE';

export type DashboardSeverity = 'CRITICAL' | 'ERROR' | 'WARNING' | 'INFO';

export interface DashboardOperationRecord {
  id: string;
  operation: string;
  component: string;
  category: 'Installation' | 'Update' | 'Upgrade' | 'Import' | 'Export' | 'Backup' | 'Restore' | 'Build' | 'Preview' | 'Recovery' | 'AI Command';
  status: 'Running' | 'Success' | 'Standby' | 'Paused' | 'Failed';
  progress: number;
  startTime: string;
  currentStep: string;
  targetTab: string;
}

export interface DashboardDiagnosticAlert {
  id: string;
  component: string;
  status: string;
  time: string;
  shortDescription: string;
  severity: DashboardSeverity;
  responsibleTab: string;
  resolutionAction: string;
}

export interface DashboardSnapshot {
  id: string;
  version: string;
  timestamp: string;
  checksum: string;
  status: 'VERIFIED' | 'PENDING' | 'RESTORED';
  metricsSnapshot: string;
  registryStateHash: string;
  configurationHash: string;
  notes: string;
}

export interface DashboardVersionRecord {
  version: string;
  releaseDate: string;
  status: 'ACTIVE' | 'SUPERSEDED' | 'ARCHIVED';
  changelog: string[];
  snapshotId: string;
  canRollback: boolean;
}

export interface DashboardAuditEntry {
  id: string;
  timestamp: string;
  operator: string;
  action: 'UPDATE' | 'UPGRADE' | 'IMPORT' | 'EXPORT' | 'BACKUP' | 'RESTORE' | 'VERIFY' | 'REPLACE' | 'FREEZE' | 'UNFREEZE' | 'CRASH_RECOVERY' | 'SNAPSHOT_CREATE' | 'CONFIG_CHANGE';
  details: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  verified: boolean;
}

export interface DashboardFoundationStatus {
  id: string;
  code: 'CORE' | 'PBF' | 'PVF' | 'GVR' | 'CVE' | 'M2-SDP' | string;
  name: string;
  status: 'HEALTHY' | 'WARNING' | 'DEGRADED';
  detail: string;
  subComponentsCount: number;
  cveClassification: string;
  responsibleTab: string;
}

// ============================================================================
// MODULE 01: MANUAL DEVELOPMENT WORKSPACE TYPES (V1.0.0)
// Technical ID: MODULE-01-MANUAL-DEVELOPMENT-WORKSPACE
// Placement: NAV-003 -> BUILD
// ============================================================================

export type DevProjectStatus = 'ACTIVE' | 'PAUSED' | 'WARNING' | 'ERROR' | 'ARCHIVED' | 'UNINSTALLED';
export type DevProjectBuildStatus = 'READY' | 'RUNNING' | 'FAILED';
export type DevProjectPreviewStatus = 'READY' | 'RUNNING' | 'FAILED';
export type DevProjectBackupStatus = 'CURRENT' | 'WARNING' | 'FAILED';
export type DevProjectSnapshotStatus = 'READY' | 'WARNING' | 'FAILED';
export type DevProjectDepsStatus = 'VALID' | 'WARNING' | 'FAILED';

export type DevTargetPlatform = 'Android' | 'iOS' | 'Web' | 'Windows' | 'macOS' | 'Linux' | 'PWA' | 'Multi-Target';
export type DevProjectType = 'Web App' | 'Mobile Native' | 'Microservice' | 'Desktop Client' | 'Enterprise Extension' | 'Full Stack';
export type DevFileCategory = 'source' | 'resource' | 'config' | 'dependency' | 'asset' | 'test' | 'build' | 'preview' | 'backup' | 'snapshot' | 'doc';

export interface DevProjectFile {
  id: string;
  name: string;
  path: string;
  category: DevFileCategory;
  type: 'file' | 'directory';
  content?: string;
  language: 'typescript' | 'tsx' | 'javascript' | 'json' | 'css' | 'html' | 'markdown' | 'env' | 'yaml';
  size: number;
  lastModified?: string;
  isReadOnly?: boolean;
  isOpen?: boolean;
  children?: DevProjectFile[];
}

export interface DevProjectDependency {
  id: string;
  name: string;
  version: string;
  latestVersion: string;
  status: 'VALID' | 'MISSING' | 'CONFLICT' | 'INCOMPATIBLE' | 'CIRCULAR';
  isDev: boolean;
  cveRisk: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';
  license: string;
  targetCompatibility: DevTargetPlatform[];
}

export interface DevProjectConfig {
  bundler: string;
  targetEcma: string;
  port: number;
  envVars: { key: string; value: string; isSecret: boolean }[];
  buildOutputDir: string;
  enableSourceMaps: boolean;
  strictMode: boolean;
  themeId: string;
  aiHandoffReady: boolean;
  securityPolicies: string[];
}

export interface DevProjectBackup {
  backupId: string;
  projectId: string;
  projectVersion: string;
  timestamp: string;
  integrityHash: string;
  manifest: string;
  size: string;
  status: 'VERIFIED' | 'FAILED';
  includesSource: boolean;
  includesConfig: boolean;
}

export interface DevProjectSnapshot {
  snapshotId: string;
  projectId: string;
  timestamp: string;
  reason: string;
  restorePointId: string;
  integrityHash: string;
  status: 'VERIFIED' | 'RESTORED' | 'ARCHIVED';
  sourceLinesCount: number;
  stateHash: string;
  verifiedAt: string;
}

export interface DevProjectBuildRecord {
  id: string;
  timestamp: string;
  target: DevTargetPlatform;
  status: 'SUCCESS' | 'FAILED' | 'BUILDING';
  durationMs: number;
  warningsCount: number;
  errorsCount: number;
  artifactPath: string;
  logs: string[];
}

export interface DevProjectAuditRecord {
  id: string;
  timestamp: string;
  operator: string;
  action: string;
  details: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  verified: boolean;
}

export interface DevProjectVersionRecord {
  version: string;
  releaseDate: string;
  status: 'ACTIVE' | 'SUPERSEDED' | 'ARCHIVED';
  changelog: string[];
  snapshotId: string;
  canRollback: boolean;
}

export interface DevProject {
  id: string;
  name: string;
  version: string;
  type: DevProjectType;
  targetPlatform: DevTargetPlatform;
  status: DevProjectStatus;
  buildStatus: DevProjectBuildStatus;
  previewStatus: DevProjectPreviewStatus;
  backupStatus: DevProjectBackupStatus;
  snapshotStatus: DevProjectSnapshotStatus;
  dependenciesStatus: DevProjectDepsStatus;
  location: string;
  template: string;
  environment: 'Dev' | 'Test' | 'Staging' | 'Prod';
  tags: string[];
  lastModified: string;
  createdAt: string;
  isFrozen: boolean;
  description: string;
  files: DevProjectFile[];
  dependencies: DevProjectDependency[];
  config: DevProjectConfig;
  backups: DevProjectBackup[];
  snapshots: DevProjectSnapshot[];
  buildHistory: DevProjectBuildRecord[];
  auditHistory: DevProjectAuditRecord[];
  versions: DevProjectVersionRecord[];
}

// ============================================================================
// MODULE-002: AI STUDIO (AI-STUDIO-MODULE-001 V1.0.0) INTERFACES
// ============================================================================

export type AiStudioProviderKey = 'gemini' | 'openai' | 'local_ai';
export type AiStudioModeKey = 'chat' | 'search' | 'code_review' | 'execution';
export type AiStudioThemeScope = 'system' | 'dev_app' | 'both';

export type AiStudioCommandStatus =
  | 'RECEIVED'
  | 'INSPECTING'
  | 'VALIDATING'
  | 'CHECKING_PERMS'
  | 'CHECKING_DEPS'
  | 'CHECKING_SECURITY'
  | 'CHECKING_ARCH'
  | 'AWAITING_AUTH'
  | 'EXECUTING'
  | 'COMPLETED'
  | 'FAILED'
  | 'REVERTED';

export interface AiStudioCommandStep {
  name: string;
  status: 'pending' | 'running' | 'passed' | 'failed' | 'skipped';
  details?: string;
}

export interface AiStudioCommandRecord {
  id: string;
  rawInput: string;
  timestamp: string;
  operator: string;
  intendedAction: string;
  status: AiStudioCommandStatus;
  steps: AiStudioCommandStep[];
  output: string[];
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  requiresAuth: boolean;
  isAuthorized: boolean;
  snapshotId?: string;
  error?: string;
}

export interface AiStudioMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  mode: AiStudioModeKey;
  provider: AiStudioProviderKey;
  commandId?: string;
  codeSnippet?: string;
  codeLanguage?: string;
  critique?: {
    securityScore: number;
    archScore: number;
    qualityScore: number;
    suggestions: string[];
  };
  isStreaming?: boolean;
}

export interface AiStudioSnapshotRecord {
  id: string;
  operationId: string;
  operationType: string;
  moduleVersion: string;
  timestamp: string;
  status: 'VERIFIED' | 'FAILED' | 'RESTORED';
  integritySha256: string;
  restorePointId: string;
  projectStateSummary: string;
  configStateSummary: string;
  dependencyStateSummary: string;
  registryStateSummary: string;
}

export interface AiStudioRestorePoint {
  id: string;
  snapshotId: string;
  createdAt: string;
  createdBy: string;
  reason: string;
  verified: boolean;
}

export interface AiStudioVersionRecord {
  version: string;
  releaseDate: string;
  status: 'ACTIVE' | 'SUPERSEDED' | 'RECOVERABLE';
  changelog: string[];
  snapshotId: string;
}

export interface AiStudioHealthMetric {
  name: string;
  status: 'HEALTHY' | 'WARNING' | 'ERROR';
  detail: string;
  lastChecked: string;
}

export interface AiStudioHealthStatus {
  overall: 'HEALTHY' | 'WARNING' | 'ERROR';
  moduleHealth: AiStudioHealthMetric;
  aiProviderHealth: AiStudioHealthMetric;
  consoleHealth: AiStudioHealthMetric;
  previewHealth: AiStudioHealthMetric;
  projectHealth: AiStudioHealthMetric;
  dependencyHealth: AiStudioHealthMetric;
  storageHealth: AiStudioHealthMetric;
  importExportHealth: AiStudioHealthMetric;
  backupHealth: AiStudioHealthMetric;
  restoreHealth: AiStudioHealthMetric;
  buildEnvHealth: AiStudioHealthMetric;
}

export interface AiStudioAuditEntry {
  id: string;
  timestamp: string;
  operator: string;
  action: string;
  details: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  verified: boolean;
  integrityHash: string;
}

// ============================================================================
// MODULE-003: THEMES MANAGER (THEMES-MANAGER-MODULE-001 V1.0.0) INTERFACES
// ============================================================================

export type ThemeScope = 'SYSTEM' | 'DEVELOPMENT APP' | 'BOTH';
export type ThemeStatus = 'ACTIVE' | 'SUPERSEDED' | 'FROZEN' | 'DRAFT' | 'READY';
export type ThemeDensity = 'compact' | 'normal' | 'comfortable';
export type ThemeAnimationSpeed = 'none' | 'slow' | 'normal' | 'fast';

export type AuthMotionProfileId =
  | 'AUTH-ELEGANT-LANDING'
  | 'AUTH-PREMIUM-INTERACTIVE'
  | 'AUTH-FLOATING'
  | 'AUTH-GLASS-MOTION'
  | 'AUTH-SOFT-3D'
  | 'AUTH-DEEP-3D'
  | 'AUTH-MINIMAL-MOTION';

export type AppMotionProfileId =
  | 'APP-SMOOTH-FLOW'
  | 'APP-PREMIUM-INTERACTIVE'
  | 'APP-FLOATING-UI'
  | 'APP-SPATIAL-3D'
  | 'APP-GLASS-MOTION'
  | 'APP-SOFT-DEPTH'
  | 'APP-MINIMAL-MOTION';

export type DepthLevel = 'flat' | 'subtle' | 'moderate' | 'spatial-3d' | 'volumetric';

export interface M2SemanticThemeTokens {
  primary: string;
  primaryText: string;
  secondary: string;
  background: string;
  surface: string;
  surfaceElevated: string;
  text: string;
  textSecondary: string;
  border: string;
  icon: string;
  link: string;
  button: string;
  buttonText: string;
  hover: string;
  active: string;
  focus: string;
  success: string;
  warning: string;
  error: string;
  info: string;
}

export interface ThemeComponentConfig {
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  background: string;
  surface: string;
  surfaceElevated: string;
  text: string;
  textMuted: string;
  accent: string;
  accentGlow: string;
  border: string;
  borderAccent: string;
  navigationBg: string;
  buttonBg: string;
  cardBg: string;
  dialogBg: string;
  consoleBg: string;
  statusSuccess: string;
  statusWarning: string;
  statusError: string;
  statusInfo: string;
  borderRadius: string;
  shadow: string;
  fontFamily: string;
  fontScale: number;
  density: ThemeDensity;
  animationSpeed: ThemeAnimationSpeed;
  highContrast: boolean;
  reducedMotion: boolean;
  semanticTokens?: M2SemanticThemeTokens;
}

export interface ThemeIntegrityInfo {
  sha256: string;
  signatureVerified: boolean;
  verifiedAt: string;
  compatibilityVersion: string;
}

export interface ThemeItem {
  id: string;
  name: string;
  version: string;
  description: string;
  scope: ThemeScope;
  category?: 'PROFESSIONAL' | 'PREMIUM' | 'TECHNOLOGY' | 'SPATIAL_3D';
  targetAppId?: string;
  targetAppName?: string;
  isSystemActive?: boolean;
  isDevAppActive?: boolean;
  status: ThemeStatus;
  isFrozen: boolean;
  config: ThemeComponentConfig;
  createdAt: string;
  lastModified: string;
  author: string;
  tags: string[];
  integrity: ThemeIntegrityInfo;
  previewPalette: string[];
  compatibleAuthMotion?: string[];
  compatibleAppMotion?: string[];
  depthLevel?: 'flat' | 'subtle' | 'moderate' | 'spatial-3d' | 'volumetric';
}

export interface ThemeSnapshot {
  id: string;
  themeId: string;
  themeVersion: string;
  timestamp: string;
  reason: string;
  restorePointId: string;
  integrityHash: string;
  status: 'VERIFIED' | 'FAILED' | 'RESTORED';
  systemThemeState: string;
  devAppThemeState: string;
  configSnapshot: string;
}

export interface ThemeRestorePoint {
  id: string;
  snapshotId: string;
  createdAt: string;
  createdBy: string;
  reason: string;
  verified: boolean;
}

export interface ThemeBackup {
  backupId: string;
  themeId: string;
  themeVersion: string;
  scope: ThemeScope;
  timestamp: string;
  manifest: string;
  integrityHash: string;
  size: string;
  status: 'VERIFIED' | 'FAILED';
  isFullLibrary: boolean;
  themeCount: number;
}

export interface ThemeVersionRecord {
  version: string;
  releaseDate: string;
  status: 'ACTIVE' | 'SUPERSEDED' | 'RECOVERABLE';
  changelog: string[];
  snapshotId: string;
  themeId: string;
}

export interface ThemeAuditRecord {
  id: string;
  timestamp: string;
  operator: string;
  action: string;
  details: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  verified: boolean;
  integrityHash: string;
}

export interface ThemeAccessibilityReport {
  score: number;
  wcagAaCompliant: boolean;
  contrastRatio: string;
  focusIndicatorsVisible: boolean;
  keyboardNavValid: boolean;
  reducedMotionSupported: boolean;
  status: 'PASSED' | 'WARNING' | 'FAILED';
  issues: string[];
}

export interface ThemeHealthMetric {
  name: string;
  status: 'HEALTHY' | 'WARNING' | 'ERROR';
  detail: string;
  lastChecked: string;
}

export interface ThemesManagerHealthStatus {
  overall: 'HEALTHY' | 'WARNING' | 'ERROR';
  themeRegistry: ThemeHealthMetric;
  themeLibrary: ThemeHealthMetric;
  configuration: ThemeHealthMetric;
  importHealth: ThemeHealthMetric;
  exportHealth: ThemeHealthMetric;
  backupHealth: ThemeHealthMetric;
  restoreHealth: ThemeHealthMetric;
  compatibility: ThemeHealthMetric;
  integrity: ThemeHealthMetric;
}

export interface DevAppTargetOption {
  id: string;
  name: string;
  version: string;
  currentThemeId: string;
  currentThemeName: string;
  environment: string;
}

// ============================================================================
// MODULE-004: PREVIEW CENTER (PREVIEW-CENTER-MODULE-001) TYPES
// ============================================================================

export type PreviewMode =
  | 'internal'
  | 'browser'
  | 'responsive'
  | 'desktop'
  | 'mobile'
  | 'tablet'
  | 'split';

export type PreviewDeviceType = 'desktop' | 'tablet' | 'mobile' | 'custom';

export type PreviewOrientation = 'portrait' | 'landscape';

export type PreviewNetworkProfile = 'online-fast' | 'slow-3g' | 'offline' | 'high-latency';

export interface PreviewDevicePreset {
  id: string;
  name: string;
  type: PreviewDeviceType;
  width: number;
  height: number;
  pixelRatio: number;
  userAgent: string;
  iconName: string;
}

export interface PreviewScreenRoute {
  id: string;
  path: string;
  title: string;
  iconName: string;
  componentName: string;
  isInitial?: boolean;
}

export interface PreviewProjectVersion {
  version: string;
  status: 'ACTIVE' | 'SUPERSEDED' | 'ARCHIVED';
  snapshotId: string;
  timestamp: string;
  changeSummary: string;
  verifiedStateHash: string;
  isVerified: boolean;
}

export interface PreviewProjectState {
  id: string;
  name: string;
  technicalId: string;
  version: string;
  sourceModule: 'MODULE-001 Manual Dev' | 'MODULE-002 AI Studio' | 'Imported Package' | 'Verified Snapshot';
  status: 'ACTIVE' | 'DRAFT' | 'FROZEN' | 'SUPERSEDED';
  previewStatus: 'READY' | 'WARNING' | 'NOT READY' | 'INTERRUPTED';
  lastModified: string;
  platform: 'Web' | 'Mobile Native' | 'Cross-Platform' | 'Desktop' | 'Microservice';
  template: string;
  description: string;
  themeId: string;
  themeName: string;
  routes: PreviewScreenRoute[];
  supportedDevices: string[];
  versions: PreviewProjectVersion[];
  simulatedLogs: Array<{
    timestamp: string;
    level: 'info' | 'warn' | 'error' | 'debug';
    message: string;
    source: string;
  }>;
  mockStorage: Record<string, any>;
  hasErrors?: boolean;
  errorDetail?: PreviewErrorDiagnostic;
}

export interface PreviewErrorDiagnostic {
  errorSummary: string;
  errorCategory: 'Syntax' | 'Dependency' | 'Theme' | 'Runtime' | 'Isolation' | 'Network' | 'Render';
  projectVersion: string;
  previewEnvironment: string;
  relatedOperationId: string;
  diagnosticReference: string;
  suggestedResolution: string;
  isRecoverable: boolean;
  stackTrace?: string;
}

export interface PreviewCenterConfig {
  readOnlyDefault: boolean;
  activeMode: PreviewMode;
  defaultDevice: string;
  orientation: PreviewOrientation;
  zoomLevel: number; // 0.5 to 1.5
  networkProfile: PreviewNetworkProfile;
  autoReloadOnSave: boolean;
  isolatedStorageEnabled: boolean;
  showInspectorRuler: boolean;
  showConsoleLogs: boolean;
  showThemeWatermark: boolean;
  browserPreviewAllowed: boolean;
  cveVisibility: 'VISIBLE' | 'MASKED' | 'RESTRICTED';
  isFrozen: boolean;
}

export interface PreviewCenterSnapshot {
  snapshotId: string;
  restorePointId: string;
  timestamp: string;
  operationId: string;
  moduleVersion: string;
  action: string;
  configSnapshot: PreviewCenterConfig;
  activeProjectId: string;
  activeProjectVersion: string;
  integrityHash: string;
  verified: boolean;
}

export interface PreviewCenterHealthMetric {
  name: string;
  status: 'HEALTHY' | 'WARNING' | 'ERROR';
  detail: string;
  lastChecked: string;
}

export interface PreviewCenterHealthStatus {
  overall: 'HEALTHY' | 'WARNING' | 'ERROR';
  previewEngine: PreviewCenterHealthMetric;
  browserPreview: PreviewCenterHealthMetric;
  projectReference: PreviewCenterHealthMetric;
  environmentHealth: PreviewCenterHealthMetric;
  renderingHealth: PreviewCenterHealthMetric;
  themeCompatibility: PreviewCenterHealthMetric;
  dependencyStatus: PreviewCenterHealthMetric;
  storageStatus: PreviewCenterHealthMetric;
  importHealth: PreviewCenterHealthMetric;
  exportHealth: PreviewCenterHealthMetric;
  backupHealth: PreviewCenterHealthMetric;
  restoreHealth: PreviewCenterHealthMetric;
}

export interface PreviewCenterAuditRecord {
  id: string;
  timestamp: string;
  operator: string;
  action: string;
  details: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  verified: boolean;
  integrityHash: string;
}

export interface PreviewPackageManifest {
  manifestVersion: string;
  packageId: string;
  projectId: string;
  projectName: string;
  version: string;
  exportedAt: string;
  exportedBy: string;
  checksum: string;
  includesTheme: boolean;
  includesRoutes: boolean;
  compatibleWith: string;
}

// ============================================================================
// MODULE-005: UPDATE CENTER TYPES & INTERFACES (UPDATE-CENTER-MODULE-001 V1.0.0)
// ============================================================================

export type ManagedModuleComponentCategory =
  | 'REAL_APPLICATION_MODULE'
  | 'PERMANENT_BUILTIN_FOUNDATION'
  | 'GLOBAL_GOVERNING_RULE'
  | 'CORE_PLATFORM_SERVICE'
  | 'CVE_VISIBILITY_ENGINE'
  | 'SYSTEM_COMMAND';

export interface ModuleVersionEntry {
  version: string;
  releasedAt: string;
  status: 'ACTIVE' | 'SUPERSEDED' | 'RECOVERABLE' | 'DEPRECATED' | 'FROZEN';
  author: string;
  summary: string;
  checksum: string;
  changes?: string[];
}

export interface ModuleSnapshotEntry {
  snapshotId: string;
  restorePointId: string;
  timestamp: string;
  version: string;
  checksum: string;
  verified: boolean;
  triggerAction: string;
  operator: string;
  stateSnapshotJson?: string;
}

export interface ModuleBackupEntry {
  backupId: string;
  createdAt: string;
  version: string;
  sizeKb: number;
  integrityVerified: boolean;
  description: string;
  checksum: string;
  includesConfig: boolean;
  includesDependencies: boolean;
}

export interface ModuleRestorePointEntry {
  restorePointId: string;
  createdAt: string;
  version: string;
  reason: string;
  isSafetySnapshot: boolean;
  snapshotId: string;
  verified: boolean;
}

export interface AvailableModuleUpdate {
  version: string;
  releaseDate: string;
  summary: string;
  type: 'PATCH' | 'MINOR' | 'CRITICAL';
  changelog: string[];
  signatureVerified: boolean;
  checksum: string;
}

export interface AvailableModuleUpgrade {
  version: string;
  releaseDate: string;
  summary: string;
  majorChanges: string[];
  breakingChanges: boolean;
  targetPlatform: string;
  checksum: string;
}

export interface ManagedRealModule {
  id: string; // e.g. 'MODULE-001', 'MODULE-002', 'MODULE-003', 'MODULE-004', 'MODULE-005'
  technicalId: string; // e.g. 'UPDATE-CENTER-MODULE-001'
  moduleNumber: string;
  name: string;
  version: string;
  status: ComponentStatus;
  health: 'HEALTHY' | 'WARNING' | 'ERROR';
  lifecycleState: 'ACTIVE' | 'FROZEN' | 'SUPERSEDED' | 'MAINTENANCE' | 'UPDATING' | 'RECOVERING' | 'DISABLED';
  isFrozen: boolean;
  freezeReason?: string;
  frozenAt?: string;
  frozenBy?: string;
  navigationPath: string;
  targetTab: string;
  description: string;
  owner: string;
  installedAt: string;
  lastUpdated: string;
  dependencies: string[];
  availableUpdates: AvailableModuleUpdate[];
  availableUpgrades: AvailableModuleUpgrade[];
  versionHistory: ModuleVersionEntry[];
  snapshots: ModuleSnapshotEntry[];
  backups: ModuleBackupEntry[];
  restorePoints: ModuleRestorePointEntry[];
  auditSummary: {
    totalEvents: number;
    lastAction: string;
    lastActionTimestamp: string;
    lastOperator: string;
  };
  integrityHash: string;
  verificationStatus: 'VERIFIED' | 'WARNING' | 'FAILED';
  lastVerifiedAt: string;
  componentCategory: ManagedModuleComponentCategory;
  isProtectedPlatformComponent?: boolean;
}

export interface UpdateCenterConfig {
  autoCheckUpdates: boolean;
  strictDependencyEnforcement: boolean;
  automaticSnapshotRequired: boolean;
  duplicateDetectionEnabled: boolean;
  cveVisibility: 'VISIBLE' | 'MASKED' | 'RESTRICTED';
  isFrozen: boolean;
  lastGlobalScan: string;
  defaultBackupLocation: string;
  aiReviewRequired: boolean;
  zeroTrustVerification: boolean;
}

export interface UpdateCenterHealthCategory {
  status: 'HEALTHY' | 'WARNING' | 'ERROR';
  detail: string;
  lastCheckTime?: string;
}

export interface UpdateCenterHealthStatus {
  overall: 'HEALTHY' | 'WARNING' | 'ERROR';
  moduleRegistryHealth: UpdateCenterHealthCategory;
  versionRegistryHealth: UpdateCenterHealthCategory;
  dependencyHealth: UpdateCenterHealthCategory;
  backupHealth: UpdateCenterHealthCategory;
  snapshotHealth: UpdateCenterHealthCategory;
  restoreHealth: UpdateCenterHealthCategory;
  importHealth: UpdateCenterHealthCategory;
  exportHealth: UpdateCenterHealthCategory;
  verificationHealth: UpdateCenterHealthCategory;
  updateEngineHealth: UpdateCenterHealthCategory;
  upgradeEngineHealth: UpdateCenterHealthCategory;
  recoveryEngineHealth: UpdateCenterHealthCategory;
}

export interface UpdateCenterAuditRecord {
  id: string;
  timestamp: string;
  operator: string;
  action:
    | 'UPDATE'
    | 'UPGRADE'
    | 'FREEZE'
    | 'UNFREEZE'
    | 'BACKUP'
    | 'RESTORE'
    | 'REPLACE'
    | 'IMPORT'
    | 'EXPORT'
    | 'VERIFY'
    | 'INSTALL'
    | 'RECOVERY'
    | 'CRASH_SIMULATION';
  moduleId: string;
  moduleName: string;
  details: string;
  snapshotId?: string;
  restorePointId?: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  verified: boolean;
  integrityHash: string;
}

export interface UpdateSafetyPipelineStep {
  stepNumber: number;
  title: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  durationMs?: number;
  detail?: string;
}

export interface ModuleExportPackage {
  packageManifestVersion: string;
  technicalId: string;
  moduleNumber: string;
  name: string;
  version: string;
  exportedAt: string;
  exportedBy: string;
  dependencies: string[];
  manifest: {
    entryPoint: string;
    navigationPath: string;
    targetTab: string;
    category: ManagedModuleComponentCategory;
    status: string;
  };
  configuration: Record<string, any>;
  compatibility: {
    minPlatformVersion: string;
    testedKernelVersion: string;
    zeroTrustVerified: boolean;
  };
  integrity: {
    checksum: string;
    signature: string;
  };
  documentation: {
    purpose: string;
    userGuide: string;
  };
}

// ============================================================================
// MODULE-006: HEALTH & AI MONITORING TYPES (HEALTH-AI-MONITOR-MODULE-001)
// ============================================================================

export type HealthStatusType =
  | 'HEALTHY'
  | 'WARNING'
  | 'DEGRADED'
  | 'ERROR'
  | 'OFFLINE'
  | 'FROZEN'
  | 'UPDATING'
  | 'RECOVERING'
  | 'UNKNOWN';

export type HealthCheckType =
  | 'STARTUP'
  | 'MANUAL'
  | 'SCHEDULED'
  | 'POST_UPDATE'
  | 'POST_UPGRADE'
  | 'POST_RESTORE'
  | 'POST_IMPORT'
  | 'POST_REPLACEMENT'
  | 'RECOVERY';

export type AlertSeverityLevel = 'INFO' | 'WARNING' | 'CRITICAL';

export type AlertActionType =
  | 'VIEW'
  | 'DETAILS'
  | 'ACKNOWLEDGE'
  | 'DIAGNOSE_WITH_AI'
  | 'OPEN_MODULE'
  | 'VIEW_AUDIT';

export type HealthAiProviderName = 'Google Gemini' | 'OpenAI' | 'Local AI';

export type HealthAiConclusionType = 'OBSERVED' | 'INFERRED' | 'RECOMMENDED';

export interface HealthAiMonitoredModule {
  technicalId: string;
  moduleNumber: string;
  name: string;
  status: 'Active' | 'Frozen' | 'Updating' | 'Recovering' | 'Standby';
  health: HealthStatusType;
  lastChecked: string;
  uptimePct: number;
  latencyMs: number;
  errorCount: number;
  warningCount: number;
  memoryMb: number;
  version: string;
  category: string;
  details: string;
  lastError?: string;
  isRealModule: boolean;
}

export interface HealthAiDiagnosticAlert {
  id: string;
  timestamp: string;
  level: AlertSeverityLevel;
  sourceModuleId: string;
  sourceModuleName: string;
  title: string;
  description: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  aiDiagnosisSummary?: string;
  recommendedAction?: string;
  auditRefId: string;
}

export interface HealthAiConclusionItem {
  type: HealthAiConclusionType;
  text: string;
}

export interface HealthAiProtectedActionProposal {
  actionId: string;
  targetModuleId: string;
  targetModuleName: string;
  actionType: string;
  description: string;
  safetyStep: number;
  status: 'PROPOSED' | 'INSPECTED' | 'VALIDATED' | 'SHOWING_INTENDED' | 'AUTHORIZED' | 'EXECUTED' | 'VERIFIED' | 'CANCELLED';
  requiresSnapshot: boolean;
  snapshotId?: string;
}

export interface HealthAiConversationMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  timestamp: string;
  content: string;
  provider?: HealthAiProviderName;
  conclusions?: HealthAiConclusionItem[];
  chartType?: 'HEALTH_TREND' | 'MODULE_DISTRIBUTION' | 'ERROR_FREQUENCY' | 'AI_LATENCY' | 'STORAGE_TELEMETRY';
  protectedActionProposal?: HealthAiProtectedActionProposal;
}

export interface HealthAiHealthReport {
  reportId: string;
  timestamp: string;
  generatedBy: string;
  systemOverallStatus: HealthStatusType;
  activeModuleCount: number;
  healthyCount: number;
  warningCount: number;
  errorCount: number;
  aiProvidersStatus: Record<string, string>;
  diagnosticsSummary: string;
  recommendations: string[];
}

export interface HealthAiSnapshotRecord {
  snapshotId: string;
  timestamp: string;
  operationId: string;
  version: string;
  reason: string;
  moduleHealthSummary: Record<string, HealthStatusType>;
  alertCount: number;
  checksum: string;
  verified: boolean;
  recoveryStatus: 'ACTIVE_RECOVERY_POINT' | 'HISTORICAL';
}

export interface HealthAiConnectedAppStatus {
  appId: string;
  name: string;
  version: string;
  buildStatus: 'SUCCESS' | 'BUILDING' | 'FAILED' | 'UNKNOWN';
  connectionStatus: 'CONNECTED' | 'DISCONNECTED' | 'LATENT' | 'OFFLINE';
  health: HealthStatusType;
  lastCommunication: string;
  lastUpdate: string;
  lastBackup: string;
  lastError?: string;
  deploymentStatus: string;
}

export interface HealthAiAuditRecord {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
  severity: AlertSeverityLevel | 'SUCCESS';
  verified: boolean;
  integrityHash: string;
}

export interface HealthAiModuleState {
  technicalId: string;
  moduleNumber: string;
  visibleName: string;
  version: string;
  status: 'ACTIVE' | 'FROZEN' | 'RECOVERING';
  isFrozen: boolean;
  lastHealthCheckAt: string;
  activeAiProvider: HealthAiProviderName;
  zeroTrustVerified: boolean;
  nameHistory: Array<{
    previousName: string;
    newName: string;
    changedAt: string;
    changedBy: string;
  }>;
  versionHistory: Array<{
    version: string;
    releasedAt: string;
    status: 'ACTIVE' | 'SUPERSEDED' | 'RECOVERABLE';
    summary: string;
  }>;
}

// ══════════════════════════════════════════════════════════════════════════
// MODULE-007: GLOBAL COMMUNICATION CENTER TYPES (GLOBAL-COMMUNICATION-CENTER-MODULE-001)
// ══════════════════════════════════════════════════════════════════════════

export type CommunicationMessageType =
  | 'INFORMATION'
  | 'WARNING'
  | 'MAINTENANCE'
  | 'UPDATE_AVAILABLE'
  | 'UPGRADE_AVAILABLE'
  | 'BACKUP_REQUEST'
  | 'VERIFICATION_REQUEST'
  | 'RESTART_REQUEST'
  | 'HEALTH_CHECK_REQUEST'
  | 'SYSTEM_ANNOUNCEMENT'
  | 'CUSTOM_AUTHORIZED';

export type CommunicationMode =
  | 'GLOBAL_BROADCAST'
  | 'TARGETED_APPLICATION'
  | 'APPLICATION_GROUP'
  | 'MASTER_TO_APP'
  | 'APP_TO_MASTER'
  | 'ACKNOWLEDGEMENT';

export type CommunicationPriority = 'NORMAL' | 'WARNING' | 'CRITICAL' | 'EMERGENCY' | 'LOW' | 'HIGH';

export type CommunicationDeliveryStatus =
  | 'CREATED'
  | 'VALIDATED'
  | 'AUTHORIZED'
  | 'QUEUED'
  | 'SENT'
  | 'RECEIVED'
  | 'DELIVERED'
  | 'ACKNOWLEDGED'
  | 'FAILED'
  | 'EXPIRED'
  | 'PENDING_OFFLINE'
  | 'TIMEOUT';

export type ApplicationAckStatus =
  | 'RECEIVED'
  | 'ACCEPTED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'REJECTED'
  | 'FAILED'
  | 'UNAVAILABLE'
  | 'UNKNOWN';

export type AppConnectionStatus =
  | 'ONLINE'
  | 'OFFLINE'
  | 'DEGRADED'
  | 'CONNECTING'
  | 'RECONNECTING'
  | 'QUARANTINED';

export interface ConnectedAppRecord {
  id: string;
  name: string;
  version: string;
  platform: 'WEB' | 'ANDROID' | 'IOS' | 'WINDOWS' | 'MACOS' | 'LINUX' | 'CONTAINER';
  connectionStatus: AppConnectionStatus;
  lastCommunication: string;
  healthStatus: 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'UNKNOWN';
  communicationStatus: 'IDLE' | 'TRANSMITTING' | 'RECEIVING' | 'UNRESPONSIVE';
  groupIds: string[];
  endpointUrl?: string;
  encryptionMode: string;
  zeroTrustVerified: boolean;
  ipAddress: string;
  latencyMs: number;
  capabilities: string[];
  pendingQueueCount: number;
}

export interface AppGroupRecord {
  id: string;
  name: string;
  code: string;
  description: string;
  targetPlatform?: string;
  appIds: string[];
  isSystemGroup: boolean;
  createdDate: string;
  activeTargetPolicy: string;
}

export interface CommunicationMessage {
  id: string; // e.g. MSG-000012
  title: string;
  body: string;
  sender: string;
  senderType: 'MASTER' | 'APP' | 'SYSTEM' | 'AI_AGENT';
  targetMode: CommunicationMode;
  targetId: string; // e.g. 'ALL', 'GRP-PROD', 'APP-001-ALPHA'
  targetLabel: string;
  messageType: CommunicationMessageType;
  priority: CommunicationPriority;
  createdTimestamp: string;
  validatedTimestamp?: string;
  authorizedTimestamp?: string;
  authorizedBy?: string;
  sentTimestamp?: string;
  receivedTimestamp?: string;
  acknowledgedTimestamp?: string;
  failedTimestamp?: string;
  timeoutTimestamp?: string;
  expirationTimestamp: string;
  status: CommunicationDeliveryStatus;
  requestId?: string;
  traceId?: string;
  nonce?: string;
  riskLevel?: 'NORMAL' | 'LOW' | 'CONTROLLED' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
  emergencyIsolationTriggered?: boolean;
  securityPipelineVerified?: boolean;
  targetCount: number;
  deliveredCount: number;
  acknowledgedCount: number;
  failedCount: number;
  pendingCount: number;
  retryCount: number;
  maxRetries: number;
  payloadData?: Record<string, any>;
  requiresAck: boolean;
  requiresVerification: boolean;
  integrityHash: string;
  encrypted: boolean;
}

export interface MessageAckRecord {
  id: string;
  messageId: string;
  appId: string;
  appName: string;
  timestamp: string;
  status: ApplicationAckStatus;
  details?: string;
  operationId?: string;
  latencyMs?: number;
  responsePayload?: Record<string, any>;
}

export interface CommunicationQueueItem {
  id: string;
  messageId: string;
  messageTitle: string;
  messageType: CommunicationMessageType;
  appId: string;
  appName: string;
  priority: CommunicationPriority;
  status: 'QUEUED' | 'TRANSMITTING' | 'RETRY_WAIT' | 'FAILED' | 'DELIVERED' | 'PENDING_OFFLINE';
  queuedAt: string;
  attemptCount: number;
  maxAttempts: number;
  nextRetryTime?: string;
  lastError?: string;
}

export interface CommunicationAuditRecord {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
  target: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  integrityHash: string;
}

export interface CommunicationSnapshot {
  id: string;
  timestamp: string;
  operationId: string;
  moduleVersion: string;
  triggeredBy: string;
  description: string;
  configurationState: {
    visibleName: string;
    isFrozen: boolean;
    appGroupsCount: number;
    activePoliciesCount: number;
    retentionDays: number;
  };
  checksum: string;
}

export interface GlobalCommunicationState {
  technicalId: string;
  moduleNumber: string;
  visibleName: string;
  version: string;
  status: 'ACTIVE' | 'FROZEN' | 'RECOVERING';
  isFrozen: boolean;
  lastHeartbeatAt: string;
  zeroTrustEnforced: boolean;
  retentionPolicyDays: number;
  maxRetryAttempts: number;
  totalMessagesCount: number;
  activeBroadcastCount: number;
  nameHistory: Array<{
    previousName: string;
    newName: string;
    changedAt: string;
    changedBy: string;
  }>;
  versionHistory: Array<{
    version: string;
    releasedAt: string;
    status: 'ACTIVE' | 'SUPERSEDED' | 'RECOVERABLE';
    summary: string;
  }>;
}

// ==========================================
// M2 REMOTE CONTROL CAPABILITY TYPES (GLOBAL COMMUNICATION)
// ==========================================

export type RemoteCommandType =
  | 'STATUS'
  | 'LOCK'
  | 'SIGN_OUT'
  | 'RESTART'
  | 'SAFE_RECOVERY'
  | 'SHUTDOWN_M2';

export type RemoteDeviceRegistrationStatus =
  | 'REGISTERED'
  | 'AUTHORIZED'
  | 'CONNECTED'
  | 'DISCONNECTED'
  | 'REVOKED'
  | 'BLOCKED';

export type RemoteCommandExecutionState =
  | 'RECEIVED'
  | 'AUTHENTICATING'
  | 'AUTHORIZED'
  | 'VALIDATING'
  | 'APPROVED'
  | 'EXECUTING'
  | 'COMPLETED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'TIMEOUT'
  | 'FAILED';

export type RemoteCommandRiskLevel = 'LOW' | 'CONTROLLED' | 'ELEVATED' | 'HIGHEST_RISK';

export interface RemoteDeviceRecord {
  id: string; // e.g. RMT-DEV-001
  deviceName: string;
  clientType: 'M2_REMOTE_MOBILE' | 'M2_REMOTE_DESKTOP' | 'M2_REMOTE_WEB' | 'EXTERNAL_AUTHORIZED_AGENT';
  registrationStatus: RemoteDeviceRegistrationStatus;
  registeredAt: string;
  lastSeenAt: string;
  ipAddress: string;
  publicKeyFingerprint: string;
  grantedPermissions: RemoteCommandType[];
  blockedReason?: string;
  sessionTokenHash?: string;
  sessionExpiresAt?: string;
  isOnline: boolean;
}

export interface RemoteCommandRecord {
  commandId: string; // unique UUID / CMD-RMT-xxxx
  commandType: RemoteCommandType;
  sourceDeviceId: string;
  sourceDeviceName: string;
  targetM2Instance: string; // e.g. M2-AI-MASTER-PRIMARY
  timestamp: string;
  expiration: string;
  riskLevel: RemoteCommandRiskLevel;
  authState: 'AUTHENTICATED' | 'UNAUTHENTICATED' | 'EXPIRED_SESSION' | 'INVALID_CREDENTIAL';
  authzState: 'AUTHORIZED' | 'PERMISSION_DENIED' | 'UNREGISTERED_CLIENT' | 'REVOKED_CLIENT';
  validationState: 'VALID' | 'MALFORMED' | 'EXPIRED' | 'DUPLICATE_REPLAY' | 'INCOMPATIBLE_STATE' | 'SIGNATURE_INVALID';
  executionState: RemoteCommandExecutionState;
  acknowledgementState: 'PENDING' | 'CONFIRMED' | 'TIMEOUT' | 'FAILED_CONFIRMATION';
  executionResultSummary?: string;
  auditRecordId: string;
  signature: string;
  nonce: string;
  executionDurationMs?: number;
}

export interface RemoteControlAuditRecord {
  id: string;
  commandId: string;
  remoteDeviceId: string;
  remoteDeviceName: string;
  targetInstance: string;
  command: RemoteCommandType;
  timestamp: string;
  authResult: 'SUCCESS' | 'REJECTED';
  authzResult: 'SUCCESS' | 'DENIED';
  validationResult: 'SUCCESS' | 'FAILED';
  executionResult: 'SUCCESS' | 'FAILED' | 'REJECTED' | 'TIMEOUT';
  acknowledgement: 'ACK_DELIVERED' | 'ACK_TIMEOUT' | 'NONE';
  failureReason?: string;
  integrityHash: string;
}

export interface RemoteControlState {
  m2InstanceId: string;
  m2MasterStatus: 'ONLINE' | 'LOCKED' | 'MAINTENANCE' | 'SAFE_RECOVERY' | 'OFFLINE';
  isRemoteEnabled: boolean;
  registeredDevices: RemoteDeviceRecord[];
  activeConnectionsCount: number;
  processedCommandIds: string[]; // Replay protection cache
  commandHistory: RemoteCommandRecord[];
  auditLog: RemoteControlAuditRecord[];
  lastCommand?: RemoteCommandRecord;
  lastCommandResult?: string;
  relayStatus: 'CONNECTED' | 'DISCONNECTED' | 'ISOLATED';
  selfHealingIsolated: boolean;
}

// ==========================================
// MODULE-008: APPLICATION FINALIZATION & LIFECYCLE (FINALIZE-APP-MODULE-001)
// ==========================================

export type AppLifecycleStatus =
  | 'DEVELOPING'
  | 'READY FOR REVIEW'
  | 'VERIFIED'
  | 'FROZEN'
  | 'RECOVERING'
  | 'SUPERSEDED'
  | 'ARCHIVED'
  | 'ACTIVE'
  | 'INTERRUPTED'; // Legacy / transitional aliases

export type AppHealthStatus = 'HEALTHY' | 'WARNING' | 'ERROR' | 'UNKNOWN' | 'OPTIMAL' | 'CRITICAL' | 'RECOVERING';
export type AppVerificationResult = 'READY' | 'WARNING' | 'FAILED' | 'PENDING' | 'UNVERIFIED';

export interface AppVersionRecord {
  version: string;
  releasedAt: string;
  status: 'ACTIVE' | 'SUPERSEDED' | 'RECOVERABLE' | 'DEPRECATED' | 'ARCHIVED';
  summary: string;
  changelog: string[];
  snapshotId: string;
  restorePointId: string;
  integrityHash: string;
  author: string;
}

export interface AppSnapshot {
  id: string;
  applicationId: string;
  version: string;
  timestamp: string;
  triggeredBy: string;
  triggerAction: 'UPDATE' | 'UPGRADE' | 'RENAME' | 'IMPORT' | 'REPLACE' | 'RESTORE' | 'MANUAL' | 'SAFETY_PRE_MUTATION';
  description: string;
  statePayload: string; // JSON encoded serialized application state
  checksum: string;
  integrityVerified: boolean;
}

export interface AppRestorePoint {
  id: string;
  applicationId: string;
  label: string;
  createdAt: string;
  version: string;
  snapshotId: string;
  isVerified: boolean;
  metadata: {
    dependenciesCount: number;
    configurationChecksum: string;
    projectTreeHash: string;
  };
}

export interface AppBackupRecord {
  id: string;
  applicationId: string;
  appName: string;
  version: string;
  createdAt: string;
  sizeKb: number;
  backupType: 'FULL' | 'INCREMENTAL' | 'SAFETY_PRE_UPDATE' | 'PRE_UPGRADE';
  checksum: string;
  hasProtectedSecretsSanitized: boolean;
  manifestReference: string;
  status: 'VERIFIED' | 'PENDING' | 'CORRUPTED';
}

export interface AppAuditRecord {
  id: string;
  applicationId: string;
  timestamp: string;
  action:
    | 'UPDATE'
    | 'UPGRADE'
    | 'RENAME'
    | 'IMPORT'
    | 'EXPORT'
    | 'BACKUP'
    | 'RESTORE'
    | 'VERIFY'
    | 'FREEZE'
    | 'UNFREEZE'
    | 'REPLACE'
    | 'SNAPSHOT'
    | 'RESTORE_POINT'
    | 'RECOVERY'
    | 'AI_VALIDATION'
    | 'AUTHORIZE'
    | 'GCC_REGISTER'
    | 'MODULE_009_HANDOFF'
    | 'STATE_TRANSITION';
  performedBy: string;
  details: string;
  previousState?: string;
  newState?: string;
  status: 'SUCCESS' | 'WARNING' | 'FAILED' | 'INTERRUPTED';
  snapshotId?: string;
  restorePointId?: string;
  integrityHash: string;
  authorizationRef?: string;
  error?: string;
}

export interface DevelopedApplication {
  id: string; // Permanent Application ID (e.g. APP-001, APP-M2-001)
  name: string;
  currentVersion: string;
  status: AppLifecycleStatus; // Controlled lifecycle state
  health: AppHealthStatus; // Compact health from Module-006: HEALTHY, WARNING, ERROR, UNKNOWN
  verificationState: AppVerificationResult; // Verification state
  isFrozen: boolean;
  
  // Registry tracking timestamps
  lastUpdate?: string;
  lastUpgrade?: string;
  lastRename?: string;
  lastBackup?: string;
  lastSnapshot?: string;
  lastRestore?: string;
  lastImport?: string;
  lastExport?: string;
  
  // Operation Lock (Only one lifecycle operation modifying at a time)
  activeOperationLock?: {
    operation: string;
    lockedAt: string;
    lockedBy: string;
  } | null;
  
  // Integration Flags
  isRegisteredWithGCC?: boolean;
  gccRegistrationId?: string;
  isReadyForModule009?: boolean;
  module009HandoffTimestamp?: string;

  // Detailed properties (revealed upon selection)
  description: string;
  category: string;
  architectureTier: string;
  createdAt: string;
  lastUpdatedAt: string;
  author: string;
  repositoryOrWorkspacePath: string;
  
  // Dependencies & Configuration
  dependencies: Array<{
    name: string;
    version: string;
    status: 'COMPLIANT' | 'OUTDATED' | 'VULNERABLE' | 'OPTIMAL' | 'CONFLICT' | 'MISSING';
    conflictReason?: string;
  }>;
  configuration: {
    environment: 'PRODUCTION' | 'STAGING' | 'SANDBOX';
    buildProfile: string;
    telemetryEnabled: boolean;
    cveVisibility: 'VISIBLE' | 'HIDDEN' | 'RESTRICTED';
    zeroTrustMode: boolean;
    targetRuntime: string;
  };
  
  // Histories
  versionHistory: AppVersionRecord[];
  snapshots: AppSnapshot[];
  restorePoints: AppRestorePoint[];
  backups: AppBackupRecord[];
  auditHistory: AppAuditRecord[];
  
  // Interrupted Recovery Context
  interruptedOperation?: {
    operationType: 'UPDATE' | 'UPGRADE' | 'RENAME' | 'IMPORT' | 'REPLACE' | 'RESTORE' | 'BACKUP' | 'EXPORT';
    interruptedAt: string;
    errorMessage: string;
    lastVerifiedSnapshotId: string;
    lastVerifiedRestorePointId?: string;
    lastVerifiedBackupId?: string;
    recoveryState: 'PENDING_USER_ACTION' | 'RESOLVED';
  };
  
  // Verification Cache
  lastVerification?: {
    timestamp: string;
    result: AppVerificationResult;
    score: number;
    checks: {
      identityVerified: boolean;
      projectIntegrity: boolean;
      dependenciesValid: boolean;
      configCompliant: boolean;
      architectureCompatible: boolean;
      securityStateClear: boolean;
      snapshotAvailable: boolean;
      backupAvailable: boolean;
    };
    diagnosticMessages: string[];
  };
}

export interface FinalizeAppModuleState {
  technicalId: string;
  moduleNumber: string;
  visibleName: string;
  version: string;
  status: 'ACTIVE' | 'FROZEN';
  isFrozen: boolean;
  cveVisibility: 'VISIBLE' | 'HIDDEN';
  lastVerifiedAt: string;
  nameHistory: Array<{
    previousName: string;
    newName: string;
    changedAt: string;
    changedBy: string;
  }>;
  versionHistory: Array<{
    version: string;
    releasedAt: string;
    status: 'ACTIVE' | 'SUPERSEDED' | 'RECOVERABLE';
    summary: string;
  }>;
}

// ==========================================
// M2-SDP (M2-SURVEILLANCE & DEVICE PRESENCE) TYPES (M2-SDP-001)
// ==========================================

export type SdpDeviceType =
  | 'ANDROID_PHONE'
  | 'IOS_PHONE'
  | 'ANDROID_TABLET'
  | 'IOS_TABLET'
  | 'WINDOWS_COMPUTER'
  | 'MAC_COMPUTER'
  | 'WEB_CLIENT'
  | 'OTHER_SUPPORTED_M2_CHILD_DEVICE';

export type SdpConnectionStatus =
  | 'ONLINE'
  | 'OFFLINE'
  | 'CONNECTING'
  | 'SYNCING'
  | 'SUSPENDED'
  | 'REVOKED'
  | 'UNKNOWN';

export type SdpTrustStatus =
  | 'TRUSTED'
  | 'VERIFIED'
  | 'PROVISIONAL'
  | 'QUARANTINED'
  | 'REVOKED';

export type SdpLocationPermissionStatus =
  | 'ALLOW_ALWAYS'
  | 'ALLOW_WHILE_USING'
  | 'ALLOW'
  | 'DENY'
  | 'NOT_REQUESTED'
  | 'REVOKED';

export type SdpMonitoringStatus =
  | 'ACTIVE'
  | 'PAUSED'
  | 'SUSPENDED'
  | 'RESTRICTED'
  | 'CONSENT_PENDING';

export type SdpLocationDisplayStatus =
  | 'LIVE'
  | 'RECENT'
  | 'OFFLINE'
  | 'LOCATION_UNAVAILABLE'
  | 'PERMISSION_DENIED';

export interface SdpLocationRecord {
  latitude: number;
  longitude: number;
  altitudeMeters?: number;
  accuracyRadiusMeters: number;
  timestamp: string;
  lastUpdateRelative: string;
  addressLabel?: string;
  speedMps?: number;
  headingDegrees?: number;
  displayStatus: SdpLocationDisplayStatus;
  isStale: boolean;
  geofenceZone?: 'HEADQUARTERS' | 'DATA_CENTER' | 'REMOTE_LAB' | 'MOBILE_FIELD' | 'OUTSIDE_ZONE';
}

export interface SdpDeviceRecord {
  deviceId: string;
  deviceName: string;
  deviceType: SdpDeviceType;
  manufacturer: string;
  model: string;
  operatingSystem: string;
  osVersion: string;
  applicationVersion: string;
  m2ChildId?: string;
  registrationDate: string;
  lastSeen: string;
  connectionStatus: SdpConnectionStatus;
  trustStatus: SdpTrustStatus;
  locationPermissionStatus: SdpLocationPermissionStatus;
  monitoringStatus: SdpMonitoringStatus;
  
  // Presence 3-Tier States
  isDeviceOnline: boolean;
  isApplicationOnline: boolean;
  isLocationAvailable: boolean;

  // Technical Telemetry
  ipAddress: string;
  maskedMacAddress: string;
  networkType: '5G' | '4G_LTE' | 'WIFI_6' | 'WIFI_5' | 'ETHERNET' | 'OFFLINE';
  batteryLevelPct: number;
  isBatteryCharging: boolean;
  cpuUsagePct: number;
  memoryUsagePct: number;
  storageUsagePct: number;
  screenResolution: string;
  securityEnclaveStatus: 'ENCRYPTED_HARDWARE' | 'SOFTWARE_ENCRYPTED' | 'UNENCRYPTED' | 'KNOX_VERIFIED';

  // Location details (where permitted)
  location?: SdpLocationRecord;

  // Consent & Privacy Binding
  consentGrantedAt?: string;
  consentAgreedBy?: string;
  locationRetentionPolicy: '1_HOUR' | '24_HOURS' | '7_DAYS' | '30_DAYS' | 'EPHEMERAL';
  isLocationPaused: boolean;
  locationPausedUntil?: string;

  // Associated Child Application (if any)
  associatedChildApp?: {
    applicationId: string;
    applicationName: string;
    applicationVersion: string;
    parentM2Id: string;
    installedModules: Array<{
      moduleId: string;
      moduleName: string;
      version: string;
      health: 'HEALTHY' | 'WARNING' | 'ERROR';
    }>;
    lastSyncTimestamp: string;
    pendingUpdatesCount: number;
    activeDiagnosticsErrors: string[];
  };
}

export interface SdpConsentAgreement {
  consentId: string;
  deviceId: string;
  deviceName: string;
  grantedBy: string;
  grantedAt: string;
  whatInformation: string[];
  whyRequired: string[];
  whereStored: string;
  whoCanAccess: string;
  howLongRetained: string;
  howToRevoke: string;
  permissionLevel: SdpLocationPermissionStatus;
  status: 'ACTIVE' | 'PAUSED' | 'REVOKED' | 'EXPIRED';
  digitalSignatureSha256: string;
}

export interface SdpDispatchCommand {
  dispatchId: string;
  targetDeviceId: string;
  targetDeviceName: string;
  targetM2ChildId?: string;
  commandType:
    | 'UPDATE_AVAILABLE'
    | 'MODULE_UPDATE'
    | 'MODULE_UPGRADE'
    | 'SECURITY_NOTICE'
    | 'COMPATIBILITY_NOTICE'
    | 'CONFIGURATION_NOTICE'
    | 'HEALTH_REQUEST'
    | 'SYNC_REQUEST';
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL' | 'LOW';
  dispatchedAt: string;
  dispatchedBy: string;
  payload: Record<string, any>;
  validationStatus: 'PENDING' | 'VALIDATED_BY_CHILD' | 'REJECTED_BY_CHILD' | 'APPLIED' | 'FAILED';
  childAcknowledgmentAt?: string;
  childExecutionResult?: string;
  cryptographicToken: string;
}

export interface SdpModuleState {
  moduleId: string;
  moduleName: string;
  shortName: string;
  moduleVersion: string;
  architectureVersion: string;
  status: 'ACTIVE_DEVELOPMENT' | 'STABLE' | 'DEPRECATED';
  priority: 'HIGH' | 'CRITICAL' | 'NORMAL';
  installationMode: 'BUILT-IN FIRST';
  futureMode: 'EXPORTABLE .m2PKG MODULE';
  exportPackageName: string;
  totalRegisteredDevices: number;
  onlineDevicesCount: number;
  locationPermittedDevicesCount: number;
  activeChildAppsCount: number;
  privacyComplianceScorePct: number;
  lastAuditTimestamp: string;
  zeroExfiltrationActive: boolean;
  devices?: SdpDeviceRecord[];
  consentAgreements?: SdpConsentAgreement[];
  dispatches?: SdpDispatchCommand[];
  locationHistory?: SdpLocationHistoryItem[];
  lastHeartbeatSweep?: string;
}

export interface SdpLocationHistoryItem {
  id: string;
  deviceId: string;
  deviceName: string;
  latitude: number;
  longitude: number;
  accuracyRadiusMeters: number;
  timestamp: string;
  displayStatus: SdpLocationDisplayStatus;
  addressLabel: string;
}

export interface M2PermanentConsolidationRule {
  ruleName: 'UPDATE-EXISTING-FIRST';
  scope: 'ENTIRE M2 SYSTEM';
  status: 'PERMANENT GOVERNING RULE';
  appliesTo: 'MODULES / SERVICES / COMMANDS / SUBSYSTEMS / COMPONENTS / REGISTRY ENTRIES / CONTROLLERS';
  purpose: 'PREVENT DUPLICATION AND FORCE SAFE IN-PLACE CONSOLIDATION';
  visibility: 'HIDDEN';
  coreRule: string;
  updateExistingFirstPolicy: string;
  noDuplicateModulePolicy: string;
  versioningRule: string;
  moduleIdentityProtection: string;
  duplicateDetectionFields: string[];
  consolidationDecision: string;
  whenNewComponentAllowedConditions: string[];
  consolidationBeforeRegistrationSequence: string[];
  duplicateModuleRecoverySequence: string[];
  olderAuthoritativeVersionRule: string;
  protectedM2Modules: string[];
  commandConsolidation: string;
  serviceConsolidation: string;
  uiNavigationConsolidation: string;
  updateTransactionSafetySequence: string[];
  aiAgentBehaviorSequence: string[];
  stopCondition: string;
  finalArchitecturalPrinciple: string;
  permanentEnforcementQuestion: string;
}

// ══════════════════════════════════════════════════════════════════════
// CMD-PLATFORM-BOOTSTRAP: REAL APPLICATION BOOT & LAUNCH CONTROLLER (V2.0.0)
// ══════════════════════════════════════════════════════════════════════

export type M2BootNormalState =
  | 'BOOT_START'
  | 'KERNEL_INITIALIZING'
  | 'ENVIRONMENT_VALIDATING'
  | 'COMPONENT_DISCOVERY'
  | 'REGISTRY_INITIALIZING'
  | 'SECURITY_INITIALIZING'
  | 'AUTHENTICATION_REQUIRED'
  | 'AUTHENTICATING'
  | 'SESSION_CREATING'
  | 'PERMISSIONS_LOADING'
  | 'ADMINISTRATION_INITIALIZING'
  | 'FIRST_WIZARD_CHECK'
  | 'FIRST_WIZARD_REQUIRED'
  | 'FIRST_WIZARD_COMPLETED'
  | 'APPLICATION_INITIALIZING'
  | 'MODULE_REGISTRY_LOADING'
  | 'NAV_004_INITIALIZING'
  | 'THEME_INITIALIZING'
  | 'AI_STATUS_INITIALIZING'
  | 'SERVICES_INITIALIZING'
  | 'MAIN_APPLICATION_READY';

export type M2BootRecoveryState =
  | 'RECOVERY_REQUIRED'
  | 'FAILURE_CLASSIFICATION'
  | 'RECOVERY_ATTEMPT'
  | 'COMPONENT_REINITIALIZATION'
  | 'SERVICE_RESTART'
  | 'BOOT_RETRY'
  | 'CHECKPOINT_VALIDATION'
  | 'CHECKPOINT_RESTORE'
  | 'APPLICATION_RELAUNCH'
  | 'CRASH_LOOP_CHECK'
  | 'SAFE_RECOVERY_MODE'
  | 'RECOVERY_COMPLETE'
  | 'RECOVERY_FAILED'
  | 'BOOT_FAILED';

export type M2BootStateMachineState = M2BootNormalState | M2BootRecoveryState;

export type M2BootCheckpointId =
  | 'BOOT_STARTED'
  | 'KERNEL_READY'
  | 'ENVIRONMENT_READY'
  | 'COMPONENTS_READY'
  | 'REGISTRY_READY'
  | 'SECURITY_READY'
  | 'AUTHENTICATION_READY'
  | 'SESSION_READY'
  | 'PERMISSIONS_READY'
  | 'ADMINISTRATION_READY'
  | 'FIRST_WIZARD_READY'
  | 'APPLICATION_INITIALIZATION_READY'
  | 'MODULE_REGISTRY_READY'
  | 'NAV_004_READY'
  | 'THEME_READY'
  | 'AI_STATUS_READY'
  | 'SERVICES_READY'
  | 'MAIN_APPLICATION_READY';

export type M2FailureClassification =
  | 'SUCCESS'
  | 'NON_CRITICAL_FAILURE'
  | 'RECOVERABLE_FAILURE'
  | 'CRITICAL_FAILURE'
  | 'FATAL_INTEGRITY_FAILURE'
  | 'PROCESS_CRASH'
  | 'TIMEOUT';

export type M2RecoveryAction =
  | 'VALIDATE_STATE'
  | 'REINITIALIZE_COMPONENT'
  | 'RESTART_SERVICE'
  | 'RELOAD_CONFIGURATION'
  | 'RESTORE_CHECKPOINT'
  | 'RETRY_STAGE'
  | 'RELAUNCH_APPLICATION'
  | 'ENTER_SAFE_RECOVERY'
  | 'RESET_BASELINE';

export interface M2BootCheckpointRecord {
  checkpointId: M2BootCheckpointId;
  state: M2BootStateMachineState;
  timestamp: string;
  verifiedInvariants: string[];
  safeMetadata: {
    systemHealth: string;
    servicesOnline: number;
    componentsDiscovered: number;
    activeProfileName?: string;
  };
  // Checkpoints MUST NEVER contain passwords, API keys, tokens, or raw secrets
}

export interface M2BootStageFailure {
  failedStage: M2BootStateMachineState;
  classification: M2FailureClassification;
  errorCode: string;
  errorMessage: string;
  timestamp: string;
  retryAttempt: number;
  maxRetries: number;
  diagnostics: string[];
  recommendedAction: M2RecoveryAction;
  recoveryOptions: Array<{
    id: string;
    label: string;
    action: M2RecoveryAction;
  }>;
}

export interface M2BootTelemetryLog {
  id: string;
  timestamp: string;
  eventType:
    | 'BOOT_STARTED'
    | 'BOOT_STAGE_STARTED'
    | 'BOOT_STAGE_COMPLETED'
    | 'BOOT_STAGE_FAILED'
    | 'RECOVERY_STARTED'
    | 'RECOVERY_ACTION'
    | 'RETRY_STARTED'
    | 'RETRY_FAILED'
    | 'CHECKPOINT_CREATED'
    | 'CHECKPOINT_RESTORED'
    | 'SERVICE_RESTARTED'
    | 'APPLICATION_RELAUNCH'
    | 'CRASH_LOOP_DETECTED'
    | 'SAFE_RECOVERY_ENTERED'
    | 'SAFE_RECOVERY_EXITED'
    | 'BOOT_COMPLETED'
    | 'BOOT_FAILED';
  state: M2BootStateMachineState;
  stageName: string;
  level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR';
  message: string;
  durationMs: number;
  details?: string;
}

export interface M2CrashLoopState {
  relaunchCount: number;
  crashTimestamps: number[];
  recoveryWindowMs: number;
  maxCrashesBeforeSafeMode: number;
  isCrashLoopActive: boolean;
  lastCrashReason?: string;
}

export interface M2AdminShellSystemState {
  systemState: 'OPTIMAL' | 'INITIALIZING' | 'DEGRADED' | 'MAINTENANCE';
  installationState: 'FRESH_INSTALL' | 'CONFIGURED_BASELINE' | 'RECOVERY_NEEDED';
  organizationState: 'CONFIGURED' | 'PENDING_INIT';
  adminInitState: 'VERIFIED' | 'DEFAULT_CREDENTIALS' | 'CUSTOM_PROFILE_ACTIVE';
  configurationState: 'CERTIFIED' | 'DEFAULT_STANDALONE';
  firstWizardRequired: boolean;
  requiredServices: Array<{
    serviceId: string;
    name: string;
    criticality: 'REQUIRED' | 'OPTIONAL';
    status: 'ONLINE' | 'STANDBY' | 'INITIALIZING' | 'DEGRADED' | 'FAILED';
    latencyMs: number;
  }>;
  applicationReadiness: 'READY' | 'STARTING' | 'HALTED_SECURITY' | 'FAILED';
}

export interface M2PlatformBootControllerState {
  currentState: M2BootStateMachineState;
  previousState?: M2BootStateMachineState;
  isFirstTimeSetupRequired: boolean;
  setupStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'RECOVERY_REQUIRED';
  isAuthenticated: boolean;
  authenticatedUser: string | null;
  sessionToken: string | null;
  permissionsLoaded: string[];
  adminShellReady: boolean;
  activeFailure: M2BootStageFailure | null;
  retryCount: number;
  maxRetryAttempts: number;
  crashLoopState: M2CrashLoopState;
  bootProgressPct: number;
  stageTimings: Record<string, number>;
  telemetryLogs: M2BootTelemetryLog[];
  checkpoints: M2BootCheckpointRecord[];
  lastKnownGoodCheckpoint: M2BootCheckpointRecord | null;
  discoveredComponentsCount: number;
  registeredRealModulesCount: number;
  systemInfrastructureCount: number;
  themeInitialized: boolean;
  nav004Initialized: boolean;
  aiStatusInitialized: boolean;
  aiStatusDegraded: boolean;
  servicesReadyCount: number;
  adminShellState: M2AdminShellSystemState;
}


// ============================================================================
// M2 MASTER CENTRAL SELF-UPDATE ENGINE CORE SYSTEM ARCHITECTURE TYPES
// ============================================================================
export type M2UpdateScope = 'FULL' | 'CORE' | 'MODULE' | 'DEPENDENCY' | 'SECURITY';
export type M2UpdateChannel = 'STABLE' | 'LTS' | 'BETA' | 'CANARY' | 'HOTFIX';
export type M2UpdateTransactionState =
  | 'IDLE'
  | 'DISCOVERING'
  | 'COMPARING'
  | 'VERIFYING'
  | 'DEPENDENCY_AUDIT'
  | 'REQUESTING_BACKUP'
  | 'DOWNLOADING_STAGING'
  | 'PRE_INSTALL_VERIFICATION'
  | 'INSTALLING_ATOMIC'
  | 'RELOADING_COMPONENTS'
  | 'HEALTH_CHECK'
  | 'COMMITTING'
  | 'ABORTING'
  | 'ROLLING_BACK'
  | 'RESTORING_STATE'
  | 'COMPLETED'
  | 'FAILED';

export interface M2VersionManifest {
  installedVersion: string;
  latestAvailableVersion: string;
  previousVersion: string;
  targetVersion: string;
  updateState: M2UpdateTransactionState;
  updateChannel: M2UpdateChannel;
  releaseIdentifier: string;
  packageVersion: string;
  compatibilityRequirements: {
    minPlatformVersion: string;
    kernelVersion: string;
    nodeEnv: string;
    zeroTrustEnforced: boolean;
  };
}

export interface M2CentralUpdatePackage {
  packageId: string;
  packageName: string;
  scope: M2UpdateScope;
  targetComponentId: string; // e.g. M2-MASTER-CORE or MOD-M2-MEDIA
  targetComponentName: string;
  channel: M2UpdateChannel;
  version: string;
  previousVersion: string;
  releaseIdentifier: string;
  summary: string;
  changelog: string[];
  dependencies: Array<{ name: string; requiredVersion: string; satisfied: boolean }>;
  compatibility: {
    minPlatformVersion: string;
    kernelVersion: string;
  };
  integrity: {
    sha256Checksum: string;
    digitalSignature: string;
    signatureVerified: boolean;
  };
  payload: Record<string, any>;
  isCriticalSecurityPatch?: boolean;
}

export interface M2UpdateTransactionStep {
  stepIndex: number;
  stepName: string;
  status: 'PENDING' | 'RUNNING' | 'PASSED' | 'FAILED' | 'ROLLED_BACK';
  detail: string;
  timestamp: string;
  durationMs?: number;
}

export interface M2UpdateTransactionRecord {
  transactionId: string;
  scope: M2UpdateScope;
  targetId: string;
  targetName: string;
  fromVersion: string;
  toVersion: string;
  channel: M2UpdateChannel;
  releaseId: string;
  backupIdRequested?: string;
  backupScopeRequested?: string;
  state: M2UpdateTransactionState;
  success: boolean;
  steps: M2UpdateTransactionStep[];
  error?: string;
  rollbackExecuted: boolean;
  rollbackRestoredVersion?: string;
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
  operator: string;
}


// ============================================================================
// PART 1, 2, 3: CENTRAL UPDATE & BACKUP UNIFIED PACKAGE CONTRACT (CMD-014)
// ============================================================================
export type M2PrimaryUpdateTarget =
  | 'M2_MASTER_CORE'
  | 'SYSTEM_ARCHITECTURE'
  | 'INDIVIDUAL_MODULE'
  | 'MULTIPLE_MODULES'
  | 'FULL_M2_MASTER'
  | 'DEPENDENCY'
  | 'SECURITY_UPDATE';

export type M2UnifiedPackageType =
  | 'FULL_M2'
  | 'CORE'
  | 'SYSTEM_ARCHITECTURE'
  | 'MODULE'
  | 'MULTI_MODULE'
  | 'DEPENDENCY'
  | 'SECURITY'
  | 'RESTORE_POINT';

export interface M2SelfDescribingPackageManifest {
  schemaVersion: string; // '3.0.0-UNIFIED'
  packageId: string;
  packageType: M2UnifiedPackageType;
  packagePurpose: string;
  backupType?: string;
  updateType?: string;
  targetType: M2PrimaryUpdateTarget;
  targetId: string;
  targetName: string;
  targetVersion: string;
  sourceVersion: string;
  M2MasterVersion: string; // '2.4.0-CANONICAL'
  coreVersion: string;     // '2.4.0'
  architectureVersion: string; // 'M2-MASTER-V2.4.0'
  moduleId?: string;
  moduleVersion?: string;
  includedModules?: string[];
  dependencies: Array<{ name: string; requiredVersion: string; satisfied?: boolean }>;
  compatibilityRequirements: {
    minPlatformVersion: string;
    kernelVersion: string;
    nodeEnv?: string;
    zeroTrustEnforced?: boolean;
  };
  createdAt: string;
  createdBy: string;
  restoreScope: string;
  rollbackSupported: boolean;
  integrityAlgorithm: 'SHA-256';
  integrityHash: string; // SHA-256 integrity checksum (NOT encryption)
  signatureInformation: {
    algorithm: string; // 'RSA-PSS-4096-SHA256'
    signature: string;
    verified: boolean;
  };
  packageFormatVersion: string; // 'M2_RECOVERY_CONTAINER_V2'
  databaseSchemaVersion?: string;
  requiredMigrations?: string[];
  minimumSupportedM2Version: string;
}

export interface M2RestoreAnalysisReport {
  packageType: M2UnifiedPackageType;
  target: string;
  backupVersion: string;
  currentVersion: string;
  backupDate: string;
  integrity: 'VERIFIED' | 'COMPROMISED' | 'FAILED';
  compatibility: 'COMPATIBLE' | 'REQUIRES_MIGRATION' | 'INCOMPATIBLE';
  restoreScope: string;
  dependencies: 'READY' | 'MISSING';
  rollback: 'AVAILABLE' | 'UNSUPPORTED';
  schemaVersion: string;
  canRestore: boolean;
  rejectionReason?: string;
}

export interface M2UpdateAnalysisPlan {
  target: string;
  installedVersion: string;
  targetVersion: string;
  updateType: string;
  compatibility: 'COMPATIBLE' | 'INCOMPATIBLE';
  dependencies: Array<{ name: string; requiredVersion: string; satisfied: boolean }>;
  integrity: 'VERIFIED' | 'FAILED';
  signatureTrust: 'TRUSTED' | 'UNTRUSTED';
  componentsAffected: string[];
  databaseSchemaImpact: string;
  migrationRequirements: string[];
  restartRequired: boolean;
  requiredBackupType: M2UnifiedPackageType;
  rollbackAvailability: 'AVAILABLE' | 'UNSUPPORTED';
  healthCheckRequirements: string[];
  canUpdate: boolean;
  rejectionReason?: string;
}


// ============================================================================
// PART 4, 5, 6: ADVANCED UPDATE SOURCE ADAPTER CONTRACT & MODEL (CMD-015)
// ============================================================================
export type M2UpdateSourceType =
  | 'TRUSTED_ONLINE_SOURCE'
  | 'JSON_MANIFEST'
  | 'LOCAL_UPDATE_PACKAGE'
  | 'LOCAL_UPDATE_REPOSITORY';

export type M2SourceTrustLevel =
  | 'TRUSTED'
  | 'VERIFIED'
  | 'UNTRUSTED'
  | 'UNKNOWN'
  | 'BLOCKED';

export type M2SourceAvailabilityState =
  | 'AVAILABLE'
  | 'SOURCE_UNAVAILABLE'
  | 'AUTHENTICATION_FAILED'
  | 'MANIFEST_INVALID'
  | 'PACKAGE_UNAVAILABLE'
  | 'INTEGRITY_FAILED'
  | 'INCOMPATIBLE'
  | 'BLOCKED'
  | 'NETWORK_TIMEOUT';

export interface M2NormalizedSourcePackageResult {
  sourceId: string;
  sourceType: M2UpdateSourceType;
  sourceName: string;
  sourceTrustLevel: M2SourceTrustLevel;
  manifestLocation?: string;
  packageLocation?: string;
  packageId: string;
  packageType: M2UnifiedPackageType;
  targetType: M2PrimaryUpdateTarget;
  targetId: string;
  targetName: string;
  sourceVersion: string;
  targetVersion: string;
  releaseId: string;
  releaseDate: string;
  packageSize?: string;
  summary: string;
  changelog: string[];
  integrityHash: string; // SHA-256 integrity checksum (NOT encryption)
  signatureMetadata: {
    algorithm: string;
    signature: string;
    verified: boolean;
  };
  compatibilityRequirements: {
    minPlatformVersion: string;
    kernelVersion: string;
    nodeEnv?: string;
    zeroTrustEnforced?: boolean;
  };
  dependencies: Array<{ name: string; requiredVersion: string; satisfied: boolean }>;
  availability: M2SourceAvailabilityState;
  authenticationState: 'AUTHENTICATED' | 'UNAUTHENTICATED' | 'TOKEN_EXPIRED';
  transportSecurity: 'HTTPS_TLS_VERIFIED' | 'LOCAL_ISOLATED' | 'UNENCRYPTED_INSECURE';
  payload?: Record<string, any>;
  rawManifest?: any;
}

export interface M2UpdateSourceAdapter {
  readonly sourceId: string;
  readonly sourceType: M2UpdateSourceType;
  readonly sourceName: string;
  readonly trustLevel: M2SourceTrustLevel;
  readonly priority: number;
  isEnabled: boolean;

  getSourceIdentity(): {
    id: string;
    type: M2UpdateSourceType;
    name: string;
    trustLevel: M2SourceTrustLevel;
    priority: number;
    endpoint?: string;
    enabled: boolean;
  };

  verifyAvailability(): Promise<{
    available: boolean;
    state: M2SourceAvailabilityState;
    latencyMs?: number;
    error?: string;
  }>;

  discover(channel?: string): Promise<M2NormalizedSourcePackageResult[]>;

  getManifest(packageId: string): Promise<M2SelfDescribingPackageManifest | null>;

  getPackage(packageId: string): Promise<M2CentralUpdatePackage | null>;

  validateSource(): Promise<{
    valid: boolean;
    trustLevel: M2SourceTrustLevel;
    details: string[];
  }>;
}


// ============================================================================
// PART 4 & 8: M2 UPDATE POLICY & MODULE COMPATIBILITY ADAPTATION CONTRACT (CMD-016)
// ============================================================================
export type M2UpdatePolicyStatus =
  | 'UPDATE_AVAILABLE'
  | 'UPDATE_RECOMMENDED'
  | 'UPDATE_REQUIRED'
  | 'SECURITY_UPDATE'
  | 'BLOCKED_BY_COMPATIBILITY'
  | 'BLOCKED_BY_DEPENDENCY'
  | 'BLOCKED_BY_TRUST'
  | 'BLOCKED_BY_INTEGRITY'
  | 'NO_UPDATE';

export interface M2UpdatePolicyRules {
  minimumSupportedVersion: string;
  minimumCoreVersion: string;
  minimumArchitectureVersion: string;
  updateRequired: boolean;
  securityUpdate: boolean;
  restartRequired: boolean;
  rollbackSupported: boolean;
  supportUntil?: string;
  blockedVersions: string[];
  requiredDependencies: Array<{ name: string; minVersion: string }>;
}

export interface M2ModuleCompatibilityContract {
  moduleId: string;
  moduleName: string;
  version: string;
  targetArchitecture: string;
  capabilitiesDeclared: string[];
  capabilitiesRequired: string[];
  dependencies: Array<{ name: string; minVersion: string }>;
  navigationContract: {
    targetTab: string;
    navGroup: string;
    label: string;
    order: number;
    showInNavbar: boolean;
  };
  themeContract: {
    supportsJarvisHUD: boolean;
    supportsDarkBlue: boolean;
    supportsLightMode: boolean;
  };
  aiContract: {
    jarvisTelemetrySupported: boolean;
    aiDiagnosticChannel?: string;
  };
  lifecycleContract: {
    canHotReload: boolean;
    requiresFullRestart: boolean;
    statePreservationSupported: boolean;
  };
  permissions: {
    requiredRole: string;
    zeroTrustEnforced: boolean;
  };
}

export interface M2ModuleReplacementAnalysisResult {
  canReplace: boolean;
  oldModuleId: string;
  newModuleId: string;
  isIdentityPreserved: boolean;
  missingCapabilities: string[];
  missingDependencies: string[];
  contractViolations: string[];
  adaptersRequired: string[];
  rollbackSnapshotPrepared: boolean;
  rejectionReason?: string;
}


// ============================================================================
// PART 2 & 3: TRUSTED REPOSITORY CONFIGURATION & MANIFEST CONTRACT (CMD-017)
// ============================================================================
export type M2RepositoryConnectionState =
  | 'NOT_CONFIGURED'
  | 'CHECKING'
  | 'CONNECTED'
  | 'AVAILABLE'
  | 'NO_UPDATE'
  | 'SOURCE_UNAVAILABLE'
  | 'TIMEOUT'
  | 'AUTHENTICATION_FAILED'
  | 'TRUST_FAILED'
  | 'INVALID_REPOSITORY'
  | 'MANIFEST_INVALID'
  | 'PACKAGE_UNAVAILABLE'
  | 'ERROR';

export interface M2TrustedRepositoryConfig {
  repositoryId: string;
  repositoryName: string;
  repositoryType: 'trusted-online' | 'GITHUB_OFFICIAL' | 'CUSTOM_HTTPS' | 'ENTERPRISE_PRIVATE' | string;
  repositoryBaseUrl: string;
  manifestUrl: string;
  enabled: boolean;
  trustState: M2SourceTrustLevel;
  priority: number;
  lastCheckedAt?: string;
  lastSuccessfulCheckAt?: string;
  connectionStatus: M2RepositoryConnectionState;
  repositoryVersion?: string;
  schemaVersion: string;
}

export interface M2RepositoryManifest {
  repositoryId: string;
  repositoryName: string;
  repositoryVersion: string;
  manifestSchemaVersion: string;
  publisherIdentity: {
    publisherName: string;
    organization: string;
    verifiedSignature: string;
  };
  supportedM2Versions: string[];
  supportedArchitectureVersions: string[];
  availableModules: string[];
  availableReleases: Array<{
    releaseId: string;
    targetType: M2PrimaryUpdateTarget;
    targetId: string;
    version: string;
    releaseDate: string;
    manifestPath: string;
  }>;
  repositoryCapabilities: string[];
  integrityHash: string; // SHA-256 integrity checksum
  repositoryTimestamp: string;
}


// ============================================================================
// PART 1, 2, 3: REAL GITHUB TRUSTED REPOSITORY CONNECTOR TYPES (CMD-018)
// ============================================================================
export interface M2GitHubRepositoryMeta {
  repositoryId: string;       // 'm2-master-repository'
  repositoryName: string;     // 'M2 Master Repository'
  repositoryType: 'trusted-online';
  owner: string;              // 'm2premium'
  repo: string;               // 'M2_Master_Repository'
  branch: string;             // 'main'
  manifestUrl: string;        // 'https://raw.githubusercontent.com/m2premium/M2_Master_Repository/main/repository.json'
  manifestsDirUrl: string;    // 'https://raw.githubusercontent.com/m2premium/M2_Master_Repository/main/manifests/'
  packagesDirUrl: string;     // 'https://github.com/m2premium/M2_Master_Repository/tree/main/packages'
  signaturesDirUrl: string;   // 'https://github.com/m2premium/M2_Master_Repository/tree/main/signatures'
  isPrivate: boolean;
  hasTokenConfigured: boolean;
  connectionStatus: M2RepositoryConnectionState;
  trustState: M2SourceTrustLevel;
  lastCheckedAt?: string;
  lastSuccessfulCheckAt?: string;
  authErrorDetail?: string;
}
