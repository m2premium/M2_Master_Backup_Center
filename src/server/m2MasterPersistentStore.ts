// src/server/m2MasterPersistentStore.ts
// CMD-M2-MASTER-API-001 — Server-Side AES-256-GCM Encrypted Persistence & Replay Ledger
// Uses Amazon EFS-backed persistent file storage in production with stable externally supplied
// encryption keys (no random in-memory fallback in production), fail-closed corruption protection,
// and clear separation between encrypted file-store health and SQL database status.

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  getVaultEncryptionSecret,
  inspectM2MasterEnvironment,
  PersistentBackingTarget,
  resolvePersistentVaultDir,
  verifyEfsMountForDir,
} from './m2MasterApiConfig.js';
import type {
  ApplicationSyncOutboxEvent,
  ArchitectureLockAuditEntry,
  ArchitectureLockState,
  ArchitectureMigrationRecord,
  AuthoritativeApplicationCore,
  RegistryIntegrityCheckEntry,
  SignedArchitectureLockManifest,
  SyncConflictRecord,
} from '../types/m2AuthoritativeRegistryTypes.js';
import type {
  AgeeExecutionAuditRecord,
  AgeeScheduleConfig,
  PersistedAgeeState,
} from '../types/m2SystemExplorerTypes.js';
import type {
  CrashRecoveryAuditRecord,
  PersistedCrashAlphaState,
} from '../types/m2CrashedCentreTypes.js';

export interface PersistedArchitectureLockSnapshot {
  lockState: ArchitectureLockState;
  architectureVersion: string;
  schemaVersion: number;
  configHashSha256: string;
  signedManifest: SignedArchitectureLockManifest | null;
  migrationHistory: ArchitectureMigrationRecord[];
  integrityHistory: RegistryIntegrityCheckEntry[];
  lockAuditLogs: ArchitectureLockAuditEntry[];
  updatedAt: string;
}

export type MasterPermissionScope =
  | 'tracking:heartbeat'
  | 'tracking:telemetry'
  | 'tracking:location:ingest'
  | 'tracking:status:read'
  | 'tracking:device:enroll';

export const ALLOWED_MASTER_SCOPES: MasterPermissionScope[] = [
  'tracking:heartbeat',
  'tracking:telemetry',
  'tracking:location:ingest',
  'tracking:status:read',
  'tracking:device:enroll',
];

export interface ServerChildCredentialRecord {
  appRegistrationId: string;
  appName: string;
  packageIdentity: string;
  platform: string;
  environment: 'production' | 'staging' | 'development';
  familyScopeId: string;
  clientId: string;
  clientSecretSalt: string;
  clientSecretHash: string; // scrypt derived key hex — never stores raw clientSecret
  clientSecretMask: string;
  accessTokenHashSha256: string;
  refreshTokenHashSha256: string;
  scopes: MasterPermissionScope[];
  status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED' | 'EXPIRED';
  rotationCount: number;
  issuedAt: string;
  credentialExpiresAt: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
  lastAuthenticatedAt: string | null;
  lastRotatedAt: string;
  revokedAt?: string;
  revokedBy?: string;
  revocationReason?: string;
  registrationCodeId?: string;
}

export interface ServerRegistrationCodeRecord {
  codeId: string;
  codeHashSha256: string;
  codeMask: string;
  appName: string;
  packageIdentity: string;
  platform: string;
  environment: 'production' | 'staging' | 'development';
  familyScopeId: string;
  scopes: MasterPermissionScope[];
  credentialTtlDays: number;
  createdAt: string;
  createdBy: string;
  expiresAt: string;
  consumedAt: string | null;
  consumedByAppId: string | null;
  revoked: boolean;
}

export interface MasterSecurityAuditRecord {
  id: string;
  timestamp: string;
  eventType: string;
  actor: string;
  targetAppId?: string;
  outcome: 'SUCCESS' | 'DENIED' | 'FAILED';
  details: string;
}

export interface ChildAppUpdateHistoryEntry {
  id: string;
  fromVersion: string;
  toVersion: string;
  action: 'UPGRADE' | 'ROLLBACK' | 'CHECK';
  actor: string;
  timestamp: string;
  notes: string;
  status: 'APPLIED' | 'ROLLED_BACK' | 'VERIFIED';
  previousConfigSnapshot?: Record<string, string | number | boolean>;
}

export interface ChildAppBackupRecord {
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
    capabilityFlags: {
      managementEnabled: boolean;
      remoteConfigEnabled: boolean;
      autoUpdateEnabled: boolean;
      backupScheduleEnabled: boolean;
      diagnosticsEnabled: boolean;
      maintenanceMode: boolean;
    };
    permittedConfig: Record<string, string | number | boolean>;
  };
}

export interface ChildAppDiagnosticRun {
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

export interface ChildAppProfileMetadata {
  logoText: string;
  category: string;
  appUrl: string | null;
  apiEndpoint: string;
  ownerEmail: string;
  capabilities: string[];
  dependencies: string[];
  description: string;
}

export interface ChildAppConfigSnapshot {
  configVersion: number;
  timestamp: string;
  actor: string;
  notes: string;
  snapshotSha256: string;
  releaseChannel: 'STABLE' | 'BETA' | 'LTS';
  capabilityFlags: {
    managementEnabled: boolean;
    remoteConfigEnabled: boolean;
    autoUpdateEnabled: boolean;
    backupScheduleEnabled: boolean;
    diagnosticsEnabled: boolean;
    maintenanceMode: boolean;
  };
  permittedConfig: Record<string, string | number | boolean>;
  featureFlags: Record<string, boolean>;
  envSettings: Record<string, string>;
  rateLimitPerMinute: number;
  domainSettings: string;
  maintenanceMessage: string;
  authPolicy: 'ZERO_TRUST_JWT' | 'MUTUAL_TLS' | 'API_KEY_SIGNED';
}

export interface ChildAppReleaseRecord {
  releaseId: string;
  version: string;
  environment: 'development' | 'staging' | 'production';
  artifactChecksumSha256: string;
  releaseNotes: string;
  verified: boolean;
  createdAt: string;
  createdBy: string;
}

export interface ChildAppDeploymentRecord {
  deploymentId: string;
  releaseId: string;
  version: string;
  environment: 'development' | 'staging' | 'production';
  status: 'PENDING_APPROVAL' | 'DEPLOYED' | 'ROLLED_BACK' | 'FAILED';
  requestedBy: string;
  approvedBy: string | null;
  deployedAt: string;
  previousVersion: string | null;
  postDeployHealth: 'HEALTHY' | 'DEGRADED' | 'PENDING' | 'FAILED';
  notes: string;
}

export interface ChildAppAccessUserRecord {
  userId: string;
  email: string;
  displayName: string;
  role: 'APP_ADMIN' | 'OPERATOR' | 'VIEWER' | 'AUDITOR';
  permissions: string[];
  mfaRequired: boolean;
  status: 'ACTIVE' | 'REVOKED';
  assignedBy: string;
  assignedAt: string;
  lastReviewAt: string | null;
}

export interface ChildAppApiIntegrationRecord {
  integrationId: string;
  name: string;
  baseUrl: string;
  tokenMask: string;
  tokenHashSha256: string;
  scopes: string[];
  status: 'ACTIVE' | 'REVOKED' | 'DEGRADED';
  lastVerifiedAt: string | null;
  lastStatusCode: number | null;
  requestCount: number;
  errorCount: number;
  createdAt: string;
}

export interface ChildAppWebhookRecord {
  webhookId: string;
  name: string;
  targetUrl: string;
  events: string[];
  active: boolean;
  lastDeliveryAt: string | null;
  lastStatusCode: number | null;
  lastDeliveryStatus: 'IDLE' | 'DELIVERED' | 'FAILED' | 'BLOCKED';
}

export interface ChildAppIncidentRecord {
  incidentId: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  description: string;
  status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';
  detectedAt: string;
  resolvedAt: string | null;
  actor: string;
}

export interface ChildAppStructuredLogRecord {
  logId: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  source: 'LIFECYCLE' | 'API' | 'SECURITY' | 'CONFIG' | 'DEPLOYMENT' | 'AUTOMATION' | 'BACKUP';
  message: string;
  operationId?: string;
}

export interface CcpAutomationRuleRecord {
  ruleId: string;
  name: string;
  targetAppId: string | 'ALL';
  triggerType: 'SCHEDULED_HEALTH' | 'OFFLINE_ALERT' | 'BACKUP_BEFORE_UPDATE' | 'FAILED_DEPLOY_ALERT' | 'CONDITIONAL_RESTART' | 'MAINTENANCE_WINDOW';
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

export interface ChildAppControlPanelState {
  appRegistrationId: string;
  packageIdentity: string;
  environment: 'production' | 'staging' | 'development';
  installedVersion: string;
  availableVersion: string;
  releaseChannel: 'STABLE' | 'BETA' | 'LTS';
  capabilityFlags: {
    managementEnabled: boolean;
    remoteConfigEnabled: boolean;
    autoUpdateEnabled: boolean;
    backupScheduleEnabled: boolean;
    diagnosticsEnabled: boolean;
    maintenanceMode: boolean;
  };
  permittedConfig: Record<string, string | number | boolean>;
  updateHistory: ChildAppUpdateHistoryEntry[];
  backups: ChildAppBackupRecord[];
  lastBackupAt: string | null;
  diagnosticsHistory: ChildAppDiagnosticRun[];
  lifecycleState?: 'ACTIVE' | 'PAUSED' | 'ARCHIVED' | 'UNINSTALLED' | 'REVOKED' | 'SUSPENDED';
  buildStatus?: 'READY' | 'RUNNING' | 'FAILED';
  sourceType?: 'MANUAL_WORKSPACE' | 'CHILD_APP';
  appType?: string;
  isProtectedCore?: boolean;
  updatedAt: string;
  updatedBy: string;
  // CCP v2.0.0 Control Center Extensions (additive, backwards-compatible)
  profile?: ChildAppProfileMetadata;
  featureFlags?: Record<string, boolean>;
  envSettings?: Record<string, string>;
  rateLimitPerMinute?: number;
  domainSettings?: string;
  maintenanceMessage?: string;
  authPolicy?: 'ZERO_TRUST_JWT' | 'MUTUAL_TLS' | 'API_KEY_SIGNED';
  configHistory?: ChildAppConfigSnapshot[];
  releases?: ChildAppReleaseRecord[];
  deployments?: ChildAppDeploymentRecord[];
  accessUsers?: ChildAppAccessUserRecord[];
  apiIntegrations?: ChildAppApiIntegrationRecord[];
  webhooks?: ChildAppWebhookRecord[];
  incidents?: ChildAppIncidentRecord[];
  logs?: ChildAppStructuredLogRecord[];
  emergencyLocked?: boolean;
  isolationLevel?: 'NORMAL' | 'RESTRICTED' | 'ISOLATED';
}

export interface CcpModuleLifecycleState {
  moduleId: 'MOD-M2-CCP';
  version: string;
  enabled: boolean;
  installed: boolean;
  channel: 'STABLE' | 'BETA';
  previousVersion: string | null;
  lifecycleHistory: Array<{
    id: string;
    action: 'INSTALL' | 'ENABLE' | 'DISABLE' | 'UPDATE' | 'UPGRADE' | 'ROLLBACK' | 'BACKUP' | 'RESTORE' | 'UNINSTALL';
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

export interface OwnerVaultCredentialRecord {
  algorithm: 'scrypt-v1';
  passwordSalt: string;
  passwordHashScrypt: string;
  isBootstrapPassword: boolean;
  mustChangePassword: boolean;
  passwordVersion: number;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export interface PrivilegedAccountRecord {
  accountId: string;
  email: string;
  username: string;
  role: 'SUPER_ADMIN' | 'ARCHITECT' | 'DEVELOPER' | 'OPERATOR' | 'VIEWER';
  algorithm: 'scrypt-v1';
  passwordSalt: string;
  passwordHashScrypt: string;
  isProtected: boolean;
  isBootstrapAccount: boolean;
  mustChangePassword: boolean;
  mfaEnabled: boolean;
  passwordVersion: number;
  failedAttempts: number;
  lockedUntil: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export interface ChildTrackingTableRecord {
  track_id: string;
  child_id: string;
  parent_id: string;
  latitude: string; // AES-256-GCM encrypted envelope: enc:m2gps:v1:...
  longitude: string; // AES-256-GCM encrypted envelope: enc:m2gps:v1:...
  timestamp: string;
  battery_level: number;
  device_id?: string;
  app_registration_id?: string;
  encryption_alg: 'aes-256-gcm';
  geofence_status?: 'INSIDE_SAFE_ZONE' | 'OUTSIDE_SAFE_ZONE' | 'NO_ZONE';
}

export interface DecryptedChildTrackingRecord {
  track_id: string;
  child_id: string;
  parent_id: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  battery_level: number;
  device_id?: string;
  app_registration_id?: string;
  encryptedAtRest: true;
  geofence_status?: 'INSIDE_SAFE_ZONE' | 'OUTSIDE_SAFE_ZONE' | 'NO_ZONE';
}

export interface GeofenceZoneRecord {
  zone_id: string;
  child_id: string;
  parent_id: string;
  name: string;
  center_latitude: number;
  center_longitude: number;
  radius_meters: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserTrackingLogRecord {
  log_id: string;
  dedupe_key: string;
  child_id: string;
  parent_id: string;
  event_type: 'LOCATION_UPDATE' | 'GEOFENCE_BREACH' | 'SOS_ALERT' | 'GEOFENCE_ZONE_SAVED';
  zone_id?: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  timestamp: string;
}

export interface ChildTrackingReadOnlyVerificationReport {
  checkedAt: string;
  totalChildTrackingRows: number;
  totalGeofenceZones: number;
  totalUserTrackingLogs: number;
  allChildrenLinkedToValidParent: boolean;
  unlinkedChildRecords: string[];
  coordinatesEncryptedAtRest: boolean;
  unencryptedOrCorruptCoordinateRows: string[];
  userTrackingLogsDuplicatesCount: number;
  zeroDuplicatesInUserTrackingLogs: boolean;
  passedAllChecks: boolean;
}

interface EncryptedPersistenceDocument {
  schemaVersion: '1.0.0';
  updatedAt: string;
  childCredentials: Record<string, ServerChildCredentialRecord>;
  registrationCodes: Record<string, ServerRegistrationCodeRecord>;
  consumedNonces: Record<string, number>;
  securityAuditLog: MasterSecurityAuditRecord[];
  childControlPanelStates?: Record<string, ChildAppControlPanelState>;
  ccpModuleState?: CcpModuleLifecycleState;
  ccpAutomationRules?: CcpAutomationRuleRecord[];
  ccpAutomationRuns?: CcpAutomationRunRecord[];
  ownerVaultAuth?: OwnerVaultCredentialRecord;
  privilegedAccounts?: Record<string, PrivilegedAccountRecord>;
  child_tracking?: ChildTrackingTableRecord[];
  geofence_zones?: Record<string, GeofenceZoneRecord>;
  user_tracking_logs?: UserTrackingLogRecord[];
  authoritativeApplications?: Record<string, AuthoritativeApplicationCore>;
  applicationSyncOutbox?: ApplicationSyncOutboxEvent[];
  applicationSyncConflicts?: SyncConflictRecord[];
  unifiedMigrationVersion?: number;
  architectureLockSnapshot?: PersistedArchitectureLockSnapshot;
  governanceExceptions?: Array<Record<string, any>>;
  governanceAuditLedger?: Array<Record<string, any>>;
  governanceComponentStates?: Record<string, Record<string, any>>;
  governanceRegisteredContracts?: Record<string, Record<string, any>>;
  ageeState?: PersistedAgeeState;
  crashAlphaState?: PersistedCrashAlphaState;
}

export type PersistenceModeClassification =
  | 'EFS_BACKED_PRODUCTION_PERSISTENCE'
  | 'LOCAL_DEVELOPMENT_PERSISTENCE'
  | 'UNVERIFIED_EPHEMERAL_BLOCKED'
  | 'RECOVERY_ERROR_BLOCKED';

export interface VaultPersistenceCheckResult {
  connected: boolean;
  healthy: boolean;
  persistenceMode: PersistenceModeClassification;
  storageEngine: string;
  backingTarget: PersistentBackingTarget;
  explicitDirConfigured: boolean;
  persistentDirectory: string;
  encryptedAtRest: boolean;
  efsMountVerified: boolean;
  verifiedEncryptedRoundtrip: boolean;
  stableKeyConfigured: boolean;
  ephemeralKeyFallbackActive: boolean;
  registeredCredentialCount: number;
  activeRegistrationCodes: number;
  readWriteLatencyMs: number;
  recoveryError: string | null;
  error?: string;
}

export interface SqlDatabaseStatusResult {
  status: 'NOT_CONFIGURED_USING_EFS_VAULT' | 'CONFIGURED_DRIVER_MISSING';
  connected: false;
  sqlDatabasePresent: false;
  driverInstalled: false;
  externalSqlConfigured: boolean;
  externalSqlEngine: string | null;
  persistenceStrategy: 'AES-256-GCM_ENCRYPTED_FILE_STORE_ON_EFS';
  message: string;
}

export function redactSensitiveTokens(text: string): string {
  if (!text) return '';
  return text
    .replace(/m2cs_[a-zA-Z0-9_-]+/g, 'm2cs_***[REDACTED]')
    .replace(/m2at_[a-zA-Z0-9._-]+/g, 'm2at_***[REDACTED]')
    .replace(/m2rt_[a-zA-Z0-9._-]+/g, 'm2rt_***[REDACTED]')
    .replace(/M2REG-[a-zA-Z0-9-]+/gi, 'M2REG-***[REDACTED]')
    .replace(/Bearer\s+[a-zA-Z0-9._-]+/gi, 'Bearer ***[REDACTED]')
    .replace(/ghp_[a-zA-Z0-9]{16,}/g, 'ghp_***[REDACTED]')
    .replace(/AIza[0-9A-Za-z-_]{30,}/g, 'AIza***[REDACTED]')
    .replace(/sk-[a-zA-Z0-9_-]{16,}/g, 'sk-***[REDACTED]')
    .replace(/(secret|password|token)\s*[:=]\s*["']?[^"'\s,}]+["']?/gi, '$1=***[REDACTED]');
}

export class M2MasterPersistentStore {
  private dataDir: string;
  private explicitDirConfigured: boolean;
  private backingTarget: PersistentBackingTarget;
  private mountsFilePath?: string;
  private storeFile: string;
  private doc: EncryptedPersistenceDocument;
  private recoveryError: string | null = null;

  constructor(customDir?: string, options?: { mountsFilePath?: string }) {
    const isProd = (process.env.NODE_ENV || 'development').trim().toLowerCase() === 'production';
    const dirInfo = resolvePersistentVaultDir(customDir);

    if (isProd && !dirInfo.explicitVaultDirConfigured) {
      throw new Error(
        'M2_PRODUCTION_STORAGE_REQUIRED: M2_VAULT_DIR or M2_MASTER_DATA_DIR must be explicitly configured (e.g., /mnt/efs/m2_vault) in production.'
      );
    }

    // Fail immediately in production if no stable external encryption key was supplied
    if (isProd) {
      getVaultEncryptionSecret();
    }

    this.dataDir = dirInfo.vaultDir;
    this.explicitDirConfigured = dirInfo.explicitVaultDirConfigured;
    this.backingTarget = dirInfo.backingTarget;
    this.mountsFilePath = options?.mountsFilePath;
    this.storeFile = path.join(this.dataDir, 'm2_master_api_store.aes256gcm.json');
    this.ensureDirectory();
    this.cleanupOrphanedTempFiles();
    this.doc = this.loadDocument();
  }

  public getRecoveryError(): string | null {
    return this.recoveryError;
  }

  private ensureDirectory(): void {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true, mode: 0o700 });
    }
  }

  /**
   * Safely cleans up interrupted temp write artifacts without ever touching live ciphertext or keys.
   */
  private cleanupOrphanedTempFiles(): void {
    try {
      if (!fs.existsSync(this.dataDir)) return;
      const entries = fs.readdirSync(this.dataDir);
      for (const name of entries) {
        if (
          (name.startsWith('m2_master_api_store.aes256gcm.json.') && name.endsWith('.tmp')) ||
          (name.startsWith('.m2_rw_probe_') && name.endsWith('.tmp'))
        ) {
          try {
            fs.unlinkSync(path.join(this.dataDir, name));
          } catch {}
        }
      }
    } catch {}
  }

  private deriveAesKey(salt: Buffer): Buffer {
    const secret = getVaultEncryptionSecret(this.dataDir);
    return crypto.scryptSync(secret, salt, 32);
  }

  private encryptDocument(doc: EncryptedPersistenceDocument): string {
    const salt = crypto.randomBytes(16);
    const iv = crypto.randomBytes(12);
    const key = this.deriveAesKey(salt);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const plaintext = JSON.stringify(doc);
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    const integritySha256 = crypto.createHash('sha256').update(plaintext).digest('hex');

    return JSON.stringify({
      format: 'M2-MASTER-AES256GCM-V1',
      salt: salt.toString('base64'),
      iv: iv.toString('base64'),
      authTag: authTag.toString('base64'),
      integritySha256,
      ciphertext: encrypted.toString('base64'),
    });
  }

  private decryptDocument(rawEnvelope: string): EncryptedPersistenceDocument | null {
    try {
      const parsed = JSON.parse(rawEnvelope);
      if (parsed?.format !== 'M2-MASTER-AES256GCM-V1') return null;
      const salt = Buffer.from(parsed.salt, 'base64');
      const iv = Buffer.from(parsed.iv, 'base64');
      const authTag = Buffer.from(parsed.authTag, 'base64');
      const ciphertext = Buffer.from(parsed.ciphertext, 'base64');
      const key = this.deriveAesKey(salt);

      const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
      decipher.setAuthTag(authTag);
      const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString(
        'utf8'
      );

      const computedHash = crypto.createHash('sha256').update(plaintext).digest('hex');
      if (computedHash !== parsed.integritySha256) {
        return null;
      }

      return JSON.parse(plaintext) as EncryptedPersistenceDocument;
    } catch {
      return null;
    }
  }

  private createDefaultAgeeScheduleConfig(): AgeeScheduleConfig {
    return {
      lightweightHealthIntervalMs: 15000,
      dependencyReconcileIntervalMs: 30000,
      fullIntegrityIntervalMs: 60000,
      backupVerifyIntervalMs: 120000,
      maxConcurrentWorkers: 3,
      maxJobRetries: 3,
      retryBackoffBaseMs: 500,
      maxSweepDurationBudgetMs: 1500,
      nonCriticalPaused: false,
    };
  }

  private createDefaultAgeeState(): PersistedAgeeState {
    return {
      schemaVersion: '1.0.0',
      activatedAt: null,
      recoveryRestartCount: 0,
      lastSuccessfulIntegrityInspection: null,
      scheduleConfig: this.createDefaultAgeeScheduleConfig(),
      workers: {},
      jobs: [],
      deadLetterQueue: [],
      approvals: [],
      repairs: [],
      alerts: [],
      auditLedger: [],
      derivedCounters: {
        part1InternalAppsCount: 0,
        part2TotalAppsCount: 0,
        openOutboxEvents: 0,
        lastCounterSyncAt: null,
        componentsInspected: 0,
        compliantComponents: 0,
        nonCompliantComponents: 0,
        criticalViolations: 0,
      },
    };
  }

  private createDefaultCrashAlphaState(): PersistedCrashAlphaState {
    return {
      schemaVersion: '1.0.0',
      lastSweepAt: null,
      recoveryRestartCount: 0,
      monitoringProfiles: [],
      incidents: [],
      checkpoints: [],
      patterns: [],
      preventionRecommendations: [],
      alphaKnowledgeBase: [],
      jobs: [],
      auditLedger: [],
      ignoredNoiseCount: 0,
    };
  }

  private createEmptyDoc(): EncryptedPersistenceDocument {
    return {
      schemaVersion: '1.0.0',
      updatedAt: new Date().toISOString(),
      childCredentials: {},
      registrationCodes: {},
      consumedNonces: {},
      securityAuditLog: [],
      childControlPanelStates: {},
      ccpAutomationRules: [],
      ccpAutomationRuns: [],
      child_tracking: [],
      geofence_zones: {},
      user_tracking_logs: [],
      governanceExceptions: [],
      governanceAuditLedger: [],
      governanceComponentStates: {},
      governanceRegisteredContracts: {},
      ageeState: this.createDefaultAgeeState(),
      crashAlphaState: this.createDefaultCrashAlphaState(),
    };
  }

  private loadDocument(): EncryptedPersistenceDocument {
    if (!fs.existsSync(this.storeFile)) {
      this.recoveryError = null;
      return this.createEmptyDoc();
    }

    try {
      const raw = fs.readFileSync(this.storeFile, 'utf8');
      const decrypted = this.decryptDocument(raw);
      if (!decrypted) {
        this.recoveryError =
          'Encrypted vault file failed AES-256-GCM decryption or integrity verification. Refusing to overwrite persisted vault data.';
        return this.createEmptyDoc();
      }
      this.recoveryError = null;
      const defaultAgee = this.createDefaultAgeeState();
      const loadedAgee = decrypted.ageeState;
      const defaultCrashAlpha = this.createDefaultCrashAlphaState();
      const loadedCrashAlpha = decrypted.crashAlphaState;
      return {
        ...decrypted,
        childControlPanelStates: decrypted.childControlPanelStates || {},
        ccpAutomationRules: Array.isArray(decrypted.ccpAutomationRules) ? decrypted.ccpAutomationRules : [],
        ccpAutomationRuns: Array.isArray(decrypted.ccpAutomationRuns) ? decrypted.ccpAutomationRuns : [],
        child_tracking: Array.isArray(decrypted.child_tracking) ? decrypted.child_tracking : [],
        geofence_zones: decrypted.geofence_zones || {},
        user_tracking_logs: Array.isArray(decrypted.user_tracking_logs) ? decrypted.user_tracking_logs : [],
        governanceExceptions: Array.isArray(decrypted.governanceExceptions) ? decrypted.governanceExceptions : [],
        governanceAuditLedger: Array.isArray(decrypted.governanceAuditLedger) ? decrypted.governanceAuditLedger : [],
        governanceComponentStates: decrypted.governanceComponentStates || {},
        governanceRegisteredContracts: decrypted.governanceRegisteredContracts || {},
        ageeState: loadedAgee
          ? {
              ...defaultAgee,
              ...loadedAgee,
              scheduleConfig: {
                ...defaultAgee.scheduleConfig,
                ...(loadedAgee.scheduleConfig || {}),
              },
              workers: loadedAgee.workers || {},
              jobs: Array.isArray(loadedAgee.jobs) ? loadedAgee.jobs : [],
              deadLetterQueue: Array.isArray(loadedAgee.deadLetterQueue) ? loadedAgee.deadLetterQueue : [],
              approvals: Array.isArray(loadedAgee.approvals) ? loadedAgee.approvals : [],
              repairs: Array.isArray(loadedAgee.repairs) ? loadedAgee.repairs : [],
              alerts: Array.isArray(loadedAgee.alerts) ? loadedAgee.alerts : [],
              auditLedger: Array.isArray(loadedAgee.auditLedger) ? loadedAgee.auditLedger : [],
              derivedCounters: {
                ...defaultAgee.derivedCounters,
                ...(loadedAgee.derivedCounters || {}),
              },
            }
          : defaultAgee,
        crashAlphaState: loadedCrashAlpha
          ? {
              ...defaultCrashAlpha,
              ...loadedCrashAlpha,
              monitoringProfiles: Array.isArray(loadedCrashAlpha.monitoringProfiles)
                ? loadedCrashAlpha.monitoringProfiles
                : [],
              incidents: Array.isArray(loadedCrashAlpha.incidents) ? loadedCrashAlpha.incidents : [],
              checkpoints: Array.isArray(loadedCrashAlpha.checkpoints) ? loadedCrashAlpha.checkpoints : [],
              patterns: Array.isArray(loadedCrashAlpha.patterns) ? loadedCrashAlpha.patterns : [],
              preventionRecommendations: Array.isArray(loadedCrashAlpha.preventionRecommendations)
                ? loadedCrashAlpha.preventionRecommendations
                : [],
              alphaKnowledgeBase: Array.isArray(loadedCrashAlpha.alphaKnowledgeBase)
                ? loadedCrashAlpha.alphaKnowledgeBase
                : [],
              jobs: Array.isArray(loadedCrashAlpha.jobs) ? loadedCrashAlpha.jobs : [],
              auditLedger: Array.isArray(loadedCrashAlpha.auditLedger) ? loadedCrashAlpha.auditLedger : [],
            }
          : defaultCrashAlpha,
      };
    } catch (err: any) {
      this.recoveryError = redactSensitiveTokens(
        `Failed reading persistent vault store: ${err?.message || 'UNKNOWN_ERROR'}`
      );
      return this.createEmptyDoc();
    }
  }

  private persist(): void {
    if (this.recoveryError) {
      throw new Error(this.recoveryError);
    }
    this.ensureDirectory();
    this.doc.updatedAt = new Date().toISOString();
    const encryptedEnvelope = this.encryptDocument(this.doc);
    const tmpFile = `${this.storeFile}.${process.pid}.${Date.now()}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    let fd: number | null = null;
    try {
      fd = fs.openSync(tmpFile, 'w', 0o600);
      fs.writeSync(fd, encryptedEnvelope, 0, 'utf8');
      fs.fsyncSync(fd);
      fs.closeSync(fd);
      fd = null;
      fs.renameSync(tmpFile, this.storeFile);
    } catch (err) {
      if (fd !== null) {
        try {
          fs.closeSync(fd);
        } catch {}
      }
      try {
        if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
      } catch {}
      throw err;
    }
  }

  // Child Credentials
  public upsertChildCredential(record: ServerChildCredentialRecord): void {
    this.doc.childCredentials[record.appRegistrationId] = { ...record };
    this.persist();
  }

  public getChildCredentialByAppId(appRegistrationId: string): ServerChildCredentialRecord | null {
    return this.doc.childCredentials[appRegistrationId]
      ? { ...this.doc.childCredentials[appRegistrationId] }
      : null;
  }

  public getChildCredentialByClientId(clientId: string): ServerChildCredentialRecord | null {
    for (const rec of Object.values(this.doc.childCredentials)) {
      if (rec.clientId === clientId) {
        return { ...rec };
      }
    }
    return null;
  }

  public getChildCredentialByAccessTokenHash(tokenHash: string): ServerChildCredentialRecord | null {
    for (const rec of Object.values(this.doc.childCredentials)) {
      if (rec.accessTokenHashSha256 === tokenHash) {
        return { ...rec };
      }
    }
    return null;
  }

  public listChildCredentials(): ServerChildCredentialRecord[] {
    return Object.values(this.doc.childCredentials).map((r) => ({ ...r }));
  }

  // One-Time Registration Codes
  public saveRegistrationCode(record: ServerRegistrationCodeRecord): void {
    this.doc.registrationCodes[record.codeId] = { ...record };
    this.persist();
  }

  public findRegistrationCodeByRawHash(codeHashSha256: string): ServerRegistrationCodeRecord | null {
    for (const code of Object.values(this.doc.registrationCodes)) {
      if (code.codeHashSha256 === codeHashSha256) {
        return { ...code };
      }
    }
    return null;
  }

  public listRegistrationCodes(): ServerRegistrationCodeRecord[] {
    return Object.values(this.doc.registrationCodes).map((c) => ({ ...c }));
  }

  // Replay Protection Nonce Ledger (Atomic check-and-mark with TTL sweep)
  public consumeNonce(scopeKey: string, nonce: string, ttlMs: number): boolean {
    const now = Date.now();
    for (const [key, expiresAt] of Object.entries(this.doc.consumedNonces)) {
      if (expiresAt <= now) {
        delete this.doc.consumedNonces[key];
      }
    }

    const nonceKey = crypto
      .createHash('sha256')
      .update(`${scopeKey}:${nonce}`)
      .digest('hex');

    if (this.doc.consumedNonces[nonceKey] && this.doc.consumedNonces[nonceKey] > now) {
      return false; // Replay detected!
    }

    this.doc.consumedNonces[nonceKey] = now + ttlMs;
    this.persist();
    return true;
  }

  // Redacted Security Audit Trail
  public appendAudit(entry: Omit<MasterSecurityAuditRecord, 'id' | 'timestamp'>): void {
    const safeEntry: MasterSecurityAuditRecord = {
      id: `M2AUD-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      timestamp: new Date().toISOString(),
      eventType: entry.eventType,
      actor: entry.actor,
      targetAppId: entry.targetAppId,
      outcome: entry.outcome,
      details: redactSensitiveTokens(entry.details),
    };
    this.doc.securityAuditLog.unshift(safeEntry);
    if (this.doc.securityAuditLog.length > 500) {
      this.doc.securityAuditLog.length = 500;
    }
    this.persist();
  }

  public getAuditLogs(limit: number = 50): MasterSecurityAuditRecord[] {
    return this.doc.securityAuditLog.slice(0, limit).map((e) => ({ ...e }));
  }

  // Isolated Per-Child-App Control Panel State (CMD-M2-CCP-001)
  public getChildControlPanelState(appRegistrationId: string): ChildAppControlPanelState | null {
    const map = this.doc.childControlPanelStates || {};
    const entry = map[appRegistrationId];
    return entry ? JSON.parse(JSON.stringify(entry)) : null;
  }

  public upsertChildControlPanelState(state: ChildAppControlPanelState): void {
    if (!this.doc.childControlPanelStates) {
      this.doc.childControlPanelStates = {};
    }
    this.doc.childControlPanelStates[state.appRegistrationId] = JSON.parse(JSON.stringify(state));
    this.persist();
  }

  public listChildControlPanelStates(): ChildAppControlPanelState[] {
    const map = this.doc.childControlPanelStates || {};
    return Object.values(map).map((s) => JSON.parse(JSON.stringify(s)));
  }

  public getCcpModuleLifecycleState(): CcpModuleLifecycleState | null {
    return this.doc.ccpModuleState ? JSON.parse(JSON.stringify(this.doc.ccpModuleState)) : null;
  }

  public saveCcpModuleLifecycleState(state: CcpModuleLifecycleState): void {
    this.doc.ccpModuleState = JSON.parse(JSON.stringify(state));
    this.persist();
  }

  public listCcpAutomationRules(): CcpAutomationRuleRecord[] {
    return (this.doc.ccpAutomationRules || []).map((r) => JSON.parse(JSON.stringify(r)));
  }

  public saveCcpAutomationRules(rules: CcpAutomationRuleRecord[]): void {
    this.doc.ccpAutomationRules = JSON.parse(JSON.stringify(rules));
    this.persist();
  }

  public listCcpAutomationRuns(limit = 50): CcpAutomationRunRecord[] {
    return (this.doc.ccpAutomationRuns || []).slice(0, limit).map((r) => JSON.parse(JSON.stringify(r)));
  }

  public appendCcpAutomationRun(run: CcpAutomationRunRecord): void {
    if (!this.doc.ccpAutomationRuns) {
      this.doc.ccpAutomationRuns = [];
    }
    this.doc.ccpAutomationRuns.unshift(JSON.parse(JSON.stringify(run)));
    if (this.doc.ccpAutomationRuns.length > 100) {
      this.doc.ccpAutomationRuns.length = 100;
    }
    this.persist();
  }

  // Super Admin Vault Auth Credentials (scrypt-v1 hashed, AES-256-GCM encrypted at rest)
  public getOwnerVaultAuth(): OwnerVaultCredentialRecord | null {
    return this.doc.ownerVaultAuth ? { ...this.doc.ownerVaultAuth } : null;
  }

  public saveOwnerVaultAuth(record: OwnerVaultCredentialRecord): void {
    this.doc.ownerVaultAuth = { ...record };
    this.persist();
  }

  // Protected Privileged Account Store (scrypt-v1 hashed, AES-256-GCM encrypted at rest)
  public getPrivilegedAccountByEmail(email: string): PrivilegedAccountRecord | null {
    const key = email.trim().toLowerCase();
    const record = this.doc.privilegedAccounts?.[key];
    return record ? { ...record } : null;
  }

  public savePrivilegedAccount(record: PrivilegedAccountRecord): void {
    if (!this.doc.privilegedAccounts) {
      this.doc.privilegedAccounts = {};
    }
    const key = record.email.trim().toLowerCase();
    this.doc.privilegedAccounts[key] = { ...record, email: key };
    this.persist();
  }

  public listPrivilegedAccounts(): PrivilegedAccountRecord[] {
    if (!this.doc.privilegedAccounts) return [];
    return Object.values(this.doc.privilegedAccounts).map((r) => ({ ...r }));
  }

  // =========================================================================
  // M2-CMD-CHILD-TRACKING-MODULE-001 (v1.0.0)
  // child_tracking (AES-256-GCM encrypted GPS coordinates), geofence_zones,
  // and deduplicated user_tracking_logs inside persistent encrypted vault.
  // =========================================================================

  private deriveGpsCoordinateKey(salt: Buffer): Buffer {
    const secret = getVaultEncryptionSecret(this.dataDir);
    return Buffer.from(
      crypto.hkdfSync(
        'sha256',
        Buffer.from(secret, 'utf8'),
        salt,
        Buffer.from('M2-CHILD-TRACKING-GPS-AES256GCM-V1', 'utf8'),
        32
      )
    );
  }

  public encryptGpsCoordinate(coord: number): string {
    if (typeof coord !== 'number' || !Number.isFinite(coord)) {
      throw new Error('GPS coordinate must be a finite number.');
    }
    const salt = crypto.randomBytes(16);
    const iv = crypto.randomBytes(12);
    const key = this.deriveGpsCoordinateKey(salt);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(coord.toFixed(6), 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return `enc:m2gps:v1:${salt.toString('base64')}:${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted.toString('base64')}`;
  }

  public decryptGpsCoordinate(encoded: string): number {
    if (typeof encoded !== 'string' || !encoded.startsWith('enc:m2gps:v1:')) {
      throw new Error('Invalid encrypted GPS coordinate envelope.');
    }
    const parts = encoded.split(':');
    if (parts.length !== 7) {
      throw new Error('Malformed encrypted GPS coordinate envelope.');
    }
    const salt = Buffer.from(parts[3], 'base64');
    const iv = Buffer.from(parts[4], 'base64');
    const authTag = Buffer.from(parts[5], 'base64');
    const ciphertext = Buffer.from(parts[6], 'base64');
    const key = this.deriveGpsCoordinateKey(salt);
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    const plain = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    const parsed = Number(plain);
    if (!Number.isFinite(parsed)) {
      throw new Error('Decrypted GPS coordinate is not numeric.');
    }
    return parsed;
  }

  public decryptChildTrackingRecord(rec: ChildTrackingTableRecord): DecryptedChildTrackingRecord {
    return {
      track_id: rec.track_id,
      child_id: rec.child_id,
      parent_id: rec.parent_id,
      latitude: this.decryptGpsCoordinate(rec.latitude),
      longitude: this.decryptGpsCoordinate(rec.longitude),
      timestamp: rec.timestamp,
      battery_level: rec.battery_level,
      device_id: rec.device_id,
      app_registration_id: rec.app_registration_id,
      encryptedAtRest: true,
      geofence_status: rec.geofence_status,
    };
  }

  public insertChildTrackingLocation(input: {
    child_id: string;
    parent_id: string;
    latitude: number;
    longitude: number;
    timestamp?: string;
    battery_level: number;
    device_id?: string;
    app_registration_id?: string;
    geofence_status?: 'INSIDE_SAFE_ZONE' | 'OUTSIDE_SAFE_ZONE' | 'NO_ZONE';
  }): ChildTrackingTableRecord {
    const childId = input.child_id.trim();
    const parentId = input.parent_id.trim();
    if (!childId || !parentId) {
      throw new Error('Both child_id and valid parent_id are required.');
    }
    if (!this.doc.child_tracking) {
      this.doc.child_tracking = [];
    }

    const record: ChildTrackingTableRecord = {
      track_id: `TRK-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      child_id: childId,
      parent_id: parentId,
      latitude: this.encryptGpsCoordinate(input.latitude),
      longitude: this.encryptGpsCoordinate(input.longitude),
      timestamp: input.timestamp || new Date().toISOString(),
      battery_level: Math.max(0, Math.min(100, Math.round(input.battery_level))),
      device_id: input.device_id,
      app_registration_id: input.app_registration_id,
      encryption_alg: 'aes-256-gcm',
      geofence_status: input.geofence_status || 'NO_ZONE',
    };

    this.doc.child_tracking.unshift(record);
    if (this.doc.child_tracking.length > 2000) {
      this.doc.child_tracking.length = 2000;
    }
    this.persist();
    return { ...record };
  }

  public updateChildTrackingGeofenceStatus(
    track_id: string,
    geofence_status: 'INSIDE_SAFE_ZONE' | 'OUTSIDE_SAFE_ZONE' | 'NO_ZONE'
  ): void {
    const list = this.doc.child_tracking || [];
    const target = list.find((r) => r.track_id === track_id);
    if (target && target.geofence_status !== geofence_status) {
      target.geofence_status = geofence_status;
      this.persist();
    }
  }

  public getLatestEncryptedChildTracking(child_id?: string): ChildTrackingTableRecord[] {
    const rows = this.doc.child_tracking || [];
    const filtered = child_id ? rows.filter((r) => r.child_id === child_id) : rows;
    const seen = new Set<string>();
    const latest: ChildTrackingTableRecord[] = [];
    for (const row of filtered) {
      if (!seen.has(row.child_id)) {
        seen.add(row.child_id);
        latest.push({ ...row });
      }
    }
    return latest;
  }

  public getDecryptedChildTrackingHistory(
    child_id: string,
    parent_id?: string,
    days: number = 7
  ): DecryptedChildTrackingRecord[] {
    const rows = this.doc.child_tracking || [];
    const cutoffMs = Date.now() - Math.max(1, Math.min(365, days)) * 86_400_000;
    return rows
      .filter((r) => {
        if (r.child_id !== child_id) return false;
        if (parent_id && r.parent_id !== parent_id) return false;
        const ts = Date.parse(r.timestamp);
        return Number.isNaN(ts) ? true : ts >= cutoffMs;
      })
      .map((r) => this.decryptChildTrackingRecord(r));
  }

  public listRawEncryptedChildTracking(child_id?: string): ChildTrackingTableRecord[] {
    const rows = this.doc.child_tracking || [];
    return (child_id ? rows.filter((r) => r.child_id === child_id) : rows).map((r) => ({ ...r }));
  }

  public upsertGeofenceZone(input: {
    zone_id?: string;
    child_id: string;
    parent_id: string;
    name: string;
    center_latitude: number;
    center_longitude: number;
    radius_meters: number;
    active?: boolean;
  }): GeofenceZoneRecord {
    const childId = input.child_id.trim();
    const parentId = input.parent_id.trim();
    if (!childId || !parentId) {
      throw new Error('Geofence zone requires valid child_id and parent_id.');
    }
    if (!this.doc.geofence_zones) {
      this.doc.geofence_zones = {};
    }
    const now = new Date().toISOString();
    const zoneId =
      input.zone_id?.trim() ||
      `GFZ-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const existing = this.doc.geofence_zones[zoneId];
    const zone: GeofenceZoneRecord = {
      zone_id: zoneId,
      child_id: childId,
      parent_id: parentId,
      name: input.name.trim() || 'Safe Zone',
      center_latitude: Number(input.center_latitude.toFixed(6)),
      center_longitude: Number(input.center_longitude.toFixed(6)),
      radius_meters: Math.max(25, Math.min(100_000, Number(input.radius_meters))),
      active: input.active ?? true,
      created_at: existing?.created_at || now,
      updated_at: now,
    };
    this.doc.geofence_zones[zoneId] = zone;
    this.persist();
    return { ...zone };
  }

  public listGeofenceZones(child_id?: string, parent_id?: string): GeofenceZoneRecord[] {
    const map = this.doc.geofence_zones || {};
    return Object.values(map)
      .filter((z) => {
        if (child_id && z.child_id !== child_id) return false;
        if (parent_id && z.parent_id !== parent_id) return false;
        return true;
      })
      .map((z) => ({ ...z }));
  }

  public appendUserTrackingLog(input: {
    dedupe_key: string;
    child_id: string;
    parent_id: string;
    event_type: UserTrackingLogRecord['event_type'];
    zone_id?: string;
    message: string;
    severity: UserTrackingLogRecord['severity'];
    timestamp?: string;
  }): { inserted: boolean; duplicateSkipped: boolean; record: UserTrackingLogRecord } {
    if (!this.doc.user_tracking_logs) {
      this.doc.user_tracking_logs = [];
    }
    const existing = this.doc.user_tracking_logs.find((l) => l.dedupe_key === input.dedupe_key);
    if (existing) {
      return { inserted: false, duplicateSkipped: true, record: { ...existing } };
    }
    const record: UserTrackingLogRecord = {
      log_id: `UTL-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      dedupe_key: input.dedupe_key,
      child_id: input.child_id,
      parent_id: input.parent_id,
      event_type: input.event_type,
      zone_id: input.zone_id,
      message: redactSensitiveTokens(input.message),
      severity: input.severity,
      timestamp: input.timestamp || new Date().toISOString(),
    };
    this.doc.user_tracking_logs.unshift(record);
    if (this.doc.user_tracking_logs.length > 2000) {
      this.doc.user_tracking_logs.length = 2000;
    }
    this.persist();
    return { inserted: true, duplicateSkipped: false, record: { ...record } };
  }

  public listUserTrackingLogs(child_id?: string, parent_id?: string): UserTrackingLogRecord[] {
    const list = this.doc.user_tracking_logs || [];
    return list
      .filter((l) => {
        if (child_id && l.child_id !== child_id) return false;
        if (parent_id && l.parent_id !== parent_id) return false;
        return true;
      })
      .map((l) => ({ ...l }));
  }

  /**
   * Read-only integrity verification (does not mutate vault state):
   * - Every child_id in child_tracking & geofence_zones links to a valid parent_id.
   * - Every latitude & longitude in child_tracking is AES-256-GCM encrypted and decryptable.
   * - Zero duplicate entries exist in user_tracking_logs.
   */
  public runReadOnlyTrackingVerification(): ChildTrackingReadOnlyVerificationReport {
    const tracks = this.doc.child_tracking || [];
    const zones = Object.values(this.doc.geofence_zones || {});
    const logs = this.doc.user_tracking_logs || [];

    const unlinkedChildRecords: string[] = [];
    const unencryptedOrCorruptCoordinateRows: string[] = [];

    for (const row of tracks) {
      if (!row.child_id?.trim() || !row.parent_id?.trim()) {
        unlinkedChildRecords.push(row.track_id);
      }
      const isEncryptedFormat =
        typeof row.latitude === 'string' &&
        row.latitude.startsWith('enc:m2gps:v1:') &&
        typeof row.longitude === 'string' &&
        row.longitude.startsWith('enc:m2gps:v1:');
      if (!isEncryptedFormat) {
        unencryptedOrCorruptCoordinateRows.push(row.track_id);
        continue;
      }
      try {
        const lat = this.decryptGpsCoordinate(row.latitude);
        const lng = this.decryptGpsCoordinate(row.longitude);
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
          unencryptedOrCorruptCoordinateRows.push(row.track_id);
        }
      } catch {
        unencryptedOrCorruptCoordinateRows.push(row.track_id);
      }
    }

    for (const zone of zones) {
      if (!zone.child_id?.trim() || !zone.parent_id?.trim()) {
        unlinkedChildRecords.push(zone.zone_id);
      }
    }

    const seenDedupe = new Set<string>();
    const seenIds = new Set<string>();
    let duplicates = 0;
    for (const log of logs) {
      if (seenDedupe.has(log.dedupe_key) || seenIds.has(log.log_id)) {
        duplicates += 1;
      }
      seenDedupe.add(log.dedupe_key);
      seenIds.add(log.log_id);
    }

    const allChildrenLinkedToValidParent = unlinkedChildRecords.length === 0;
    const coordinatesEncryptedAtRest = unencryptedOrCorruptCoordinateRows.length === 0;
    const zeroDuplicatesInUserTrackingLogs = duplicates === 0;

    return {
      checkedAt: new Date().toISOString(),
      totalChildTrackingRows: tracks.length,
      totalGeofenceZones: zones.length,
      totalUserTrackingLogs: logs.length,
      allChildrenLinkedToValidParent,
      unlinkedChildRecords,
      coordinatesEncryptedAtRest,
      unencryptedOrCorruptCoordinateRows,
      userTrackingLogsDuplicatesCount: duplicates,
      zeroDuplicatesInUserTrackingLogs,
      passedAllChecks:
        allChildrenLinkedToValidParent &&
        coordinatesEncryptedAtRest &&
        zeroDuplicatesInUserTrackingLogs,
    };
  }

  /**
   * 3 & 4. Independent Encrypted File-Store Persistence Health Check (Non-destructive)
   * Verifies EFS requirement (when in production), plus write/fsync/read/decrypt roundtrip
   * without overwriting existing encrypted vault on recovery error or unmounted local dir.
   */
  public checkVaultPersistenceConnectivity(options?: { mountsFilePath?: string }): VaultPersistenceCheckResult {
    const started = Date.now();
    const env = inspectM2MasterEnvironment();
    const mountsPath = options?.mountsFilePath || this.mountsFilePath;
    const efsCheck = verifyEfsMountForDir(this.dataDir, mountsPath);
    const efsMountVerified = efsCheck.mountedOnEfs;

    if (this.recoveryError) {
      return {
        connected: false,
        healthy: false,
        persistenceMode: 'RECOVERY_ERROR_BLOCKED',
        storageEngine: 'AES-256-GCM Encrypted Persistent File Store',
        backingTarget: this.backingTarget,
        explicitDirConfigured: this.explicitDirConfigured,
        persistentDirectory: path.basename(this.dataDir),
        encryptedAtRest: true,
        efsMountVerified,
        verifiedEncryptedRoundtrip: false,
        stableKeyConfigured: env.stableEncryptionKeyConfigured,
        ephemeralKeyFallbackActive: env.ephemeralKeyFallbackActive,
        registeredCredentialCount: 0,
        activeRegistrationCodes: 0,
        readWriteLatencyMs: Math.max(1, Date.now() - started),
        recoveryError: this.recoveryError,
        error: this.recoveryError,
      };
    }

    // Fail closed if running in production where EFS is required and directory is NOT backed by EFS
    const requiresActiveEfs =
      env.isProduction && env.efsMountRequired && (process.platform === 'linux' || Boolean(mountsPath));
    if (requiresActiveEfs && !efsMountVerified) {
      return {
        connected: false,
        healthy: false,
        persistenceMode: 'UNVERIFIED_EPHEMERAL_BLOCKED',
        storageEngine: 'AES-256-GCM Encrypted Persistent File Store',
        backingTarget: this.backingTarget,
        explicitDirConfigured: this.explicitDirConfigured,
        persistentDirectory: path.basename(this.dataDir),
        encryptedAtRest: true,
        efsMountVerified: false,
        verifiedEncryptedRoundtrip: false,
        stableKeyConfigured: env.stableEncryptionKeyConfigured,
        ephemeralKeyFallbackActive: env.ephemeralKeyFallbackActive,
        registeredCredentialCount: 0,
        activeRegistrationCodes: 0,
        readWriteLatencyMs: Math.max(1, Date.now() - started),
        recoveryError: null,
        error: `M2_PRODUCTION_EFS_MOUNT_REQUIRED: Directory (${path.basename(
          this.dataDir
        )}) is not backed by an active Amazon EFS mount (${efsCheck.fsType || 'unknown'}).`,
      };
    }

    try {
      this.ensureDirectory();
      this.persist();
      const raw = fs.readFileSync(this.storeFile, 'utf8');
      const roundtrip = this.decryptDocument(raw);
      if (!roundtrip) {
        throw new Error('Encrypted vault store verification failed AES-256-GCM decrypt integrity check.');
      }

      // Lightweight non-mutating write/fsync/unlink probe in persistent directory
      const probePath = path.join(this.dataDir, `.m2_rw_probe_${process.pid}_${Date.now()}.tmp`);
      const pfd = fs.openSync(probePath, 'w', 0o600);
      fs.writeSync(pfd, 'ok', 0, 'utf8');
      fs.fsyncSync(pfd);
      fs.closeSync(pfd);
      fs.unlinkSync(probePath);

      const activeCodes = Object.values(roundtrip.registrationCodes).filter(
        (c) => !c.revoked && !c.consumedAt && Date.parse(c.expiresAt) > Date.now()
      ).length;

      const persistenceMode: PersistenceModeClassification = efsMountVerified
        ? 'EFS_BACKED_PRODUCTION_PERSISTENCE'
        : 'LOCAL_DEVELOPMENT_PERSISTENCE';

      return {
        connected: true,
        healthy: !env.isProduction || (this.explicitDirConfigured && env.stableEncryptionKeyConfigured && efsMountVerified),
        persistenceMode,
        storageEngine: 'AES-256-GCM Encrypted Persistent File Store',
        backingTarget: this.backingTarget,
        explicitDirConfigured: this.explicitDirConfigured,
        persistentDirectory: path.basename(this.dataDir),
        encryptedAtRest: true,
        efsMountVerified,
        verifiedEncryptedRoundtrip: true,
        stableKeyConfigured: env.stableEncryptionKeyConfigured,
        ephemeralKeyFallbackActive: env.ephemeralKeyFallbackActive,
        registeredCredentialCount: Object.keys(roundtrip.childCredentials).length,
        activeRegistrationCodes: activeCodes,
        readWriteLatencyMs: Math.max(1, Date.now() - started),
        recoveryError: null,
      };
    } catch (err: any) {
      return {
        connected: false,
        healthy: false,
        persistenceMode: env.isProduction ? 'UNVERIFIED_EPHEMERAL_BLOCKED' : 'RECOVERY_ERROR_BLOCKED',
        storageEngine: 'AES-256-GCM Encrypted Persistent File Store',
        backingTarget: this.backingTarget,
        explicitDirConfigured: this.explicitDirConfigured,
        persistentDirectory: path.basename(this.dataDir),
        encryptedAtRest: true,
        efsMountVerified,
        verifiedEncryptedRoundtrip: false,
        stableKeyConfigured: env.stableEncryptionKeyConfigured,
        ephemeralKeyFallbackActive: env.ephemeralKeyFallbackActive,
        registeredCredentialCount: 0,
        activeRegistrationCodes: 0,
        readWriteLatencyMs: Math.max(1, Date.now() - started),
        recoveryError: this.recoveryError,
        error: redactSensitiveTokens(err?.message || 'Vault storage connectivity error'),
      };
    }
  }

  /**
   * 4. SQL Database Status Check
   * Strictly reports connected=false when no SQL driver or active SQL database exists.
   */
  public getSqlDatabaseStatus(externalDatabaseUrl: string | undefined): SqlDatabaseStatusResult {
    const dbUrlRaw = externalDatabaseUrl?.trim() || '';
    const externalSqlConfigured = Boolean(dbUrlRaw && !dbUrlRaw.startsWith('MY_'));
    const externalSqlEngine = !externalSqlConfigured
      ? null
      : dbUrlRaw.startsWith('postgres')
      ? 'PostgreSQL'
      : dbUrlRaw.startsWith('mysql') || dbUrlRaw.startsWith('mariadb')
      ? 'MySQL / MariaDB'
      : 'External SQL';

    return {
      status: externalSqlConfigured
        ? 'CONFIGURED_DRIVER_MISSING'
        : 'NOT_CONFIGURED_USING_EFS_VAULT',
      connected: false,
      sqlDatabasePresent: false,
      driverInstalled: false,
      externalSqlConfigured,
      externalSqlEngine,
      persistenceStrategy: 'AES-256-GCM_ENCRYPTED_FILE_STORE_ON_EFS',
      message: externalSqlConfigured
        ? 'DATABASE_URL is set, but no SQL client driver is installed; persistentVault remains authoritative.'
        : 'No SQL database is configured; durable state uses the AES-256-GCM encrypted persistent file vault (Amazon EFS in production).',
    };
  }

  // =========================================================================
  // M2-UMR-UNIFIED-DATA-ARCHITECTURE-001 Vault Storage Accessors
  // =========================================================================

  public getUnifiedMigrationVersion(): number {
    return this.doc.unifiedMigrationVersion || 0;
  }

  public setUnifiedMigrationVersion(version: number): void {
    this.doc.unifiedMigrationVersion = version;
    this.persist();
  }

  public listPersistedAuthoritativeApps(): AuthoritativeApplicationCore[] {
    if (!this.doc.authoritativeApplications) {
      this.doc.authoritativeApplications = {};
    }
    return Object.values(this.doc.authoritativeApplications);
  }

  public upsertPersistedAuthoritativeApp(app: AuthoritativeApplicationCore): {
    success: boolean;
    reasonCode?: string;
    error?: string;
  } {
    if (!app || !app.appId || (app.applicationOrigin !== 'INTERNAL' && app.applicationOrigin !== 'EXTERNAL')) {
      return {
        success: false,
        reasonCode: 'DB_CONSTRAINT_VIOLATION',
        error: 'Authoritative app requires valid appId and applicationOrigin (INTERNAL | EXTERNAL).',
      };
    }
    if (!this.doc.authoritativeApplications) {
      this.doc.authoritativeApplications = {};
    }
    const existing = this.doc.authoritativeApplications[app.appId];
    if (existing) {
      if (existing.applicationOrigin !== app.applicationOrigin) {
        return {
          success: false,
          reasonCode: 'ORIGIN_IMMUTABLE_CONSTRAINT',
          error: `Database integrity lock blocked origin change on ${app.appId} (${existing.applicationOrigin} -> ${app.applicationOrigin}).`,
        };
      }
      if (app.recordVersion < existing.recordVersion) {
        return {
          success: false,
          reasonCode: 'STALE_VERSION_REJECTED',
          error: `Database integrity lock rejected stale recordVersion v${app.recordVersion} < v${existing.recordVersion} on ${app.appId}.`,
        };
      }
    } else if (app.packageIdentity && !app.deleted) {
      const pkgConflict = Object.values(this.doc.authoritativeApplications).find(
        (other) =>
          !other.deleted &&
          other.appId !== app.appId &&
          other.packageIdentity.toLowerCase() === app.packageIdentity.toLowerCase()
      );
      if (pkgConflict) {
        return {
          success: false,
          reasonCode: 'UNIQUE_PACKAGE_CONSTRAINT',
          error: `Unique packageIdentity constraint violated: ${app.packageIdentity} owned by ${pkgConflict.appId}.`,
        };
      }
    }

    const recordToSave: AuthoritativeApplicationCore = existing
      ? {
          ...app,
          createdAt: existing.createdAt,
          lifecycleHistory:
            app.lifecycleHistory && app.lifecycleHistory.length >= existing.lifecycleHistory.length
              ? app.lifecycleHistory
              : existing.lifecycleHistory,
        }
      : app;

    this.doc.authoritativeApplications[app.appId] = recordToSave;
    this.persist();
    return { success: true };
  }

  public syncPersistedAuthoritativeApps(apps: AuthoritativeApplicationCore[]): {
    appliedCount: number;
    rejectedCount: number;
  } {
    if (!this.doc.authoritativeApplications) {
      this.doc.authoritativeApplications = {};
    }
    let appliedCount = 0;
    let rejectedCount = 0;
    for (const app of apps) {
      if (!app || !app.appId) continue;
      if (app.applicationOrigin !== 'INTERNAL' && app.applicationOrigin !== 'EXTERNAL') {
        rejectedCount++;
        continue;
      }
      const existing = this.doc.authoritativeApplications[app.appId];
      if (existing) {
        if (existing.applicationOrigin !== app.applicationOrigin || app.recordVersion < existing.recordVersion) {
          rejectedCount++;
          continue;
        }
      }
      this.doc.authoritativeApplications[app.appId] = existing
        ? {
            ...app,
            createdAt: existing.createdAt,
            lifecycleHistory:
              app.lifecycleHistory && app.lifecycleHistory.length >= existing.lifecycleHistory.length
                ? app.lifecycleHistory
                : existing.lifecycleHistory,
          }
        : app;
      appliedCount++;
    }
    this.persist();
    return { appliedCount, rejectedCount };
  }

  public appendPersistedSyncOutboxEvent(event: ApplicationSyncOutboxEvent): void {
    if (!Array.isArray(this.doc.applicationSyncOutbox)) {
      this.doc.applicationSyncOutbox = [];
    }
    const existingIdx = this.doc.applicationSyncOutbox.findIndex(
      (e) => e.idempotencyKey === event.idempotencyKey
    );
    if (existingIdx !== -1) {
      this.doc.applicationSyncOutbox[existingIdx] = event;
    } else {
      this.doc.applicationSyncOutbox.unshift(event);
      if (this.doc.applicationSyncOutbox.length > 200) {
        this.doc.applicationSyncOutbox.length = 200;
      }
    }
    this.persist();
  }

  public listPersistedSyncOutboxEvents(): ApplicationSyncOutboxEvent[] {
    return [...(this.doc.applicationSyncOutbox || [])];
  }

  public savePersistedSyncConflicts(conflicts: SyncConflictRecord[]): void {
    this.doc.applicationSyncConflicts = conflicts.slice(0, 100);
    this.persist();
  }

  public listPersistedSyncConflicts(): SyncConflictRecord[] {
    return [...(this.doc.applicationSyncConflicts || [])];
  }

  public savePersistedArchitectureLockSnapshot(snapshot: PersistedArchitectureLockSnapshot): void {
    this.doc.architectureLockSnapshot = snapshot;
    this.persist();
  }

  public getPersistedArchitectureLockSnapshot(): PersistedArchitectureLockSnapshot | null {
    return this.doc.architectureLockSnapshot ? { ...this.doc.architectureLockSnapshot } : null;
  }

  public verifyPersistedAuthoritativeDatabaseIntegrity(): {
    valid: boolean;
    totalRecords: number;
    internalCount: number;
    externalCount: number;
    violations: string[];
  } {
    const apps = this.listPersistedAuthoritativeApps();
    const seenIds = new Set<string>();
    const seenPkgs = new Set<string>();
    const violations: string[] = [];
    let internalCount = 0;
    let externalCount = 0;

    for (const app of apps) {
      const lowerId = (app.appId || '').toLowerCase();
      if (!lowerId || seenIds.has(lowerId)) {
        violations.push(`Invalid or duplicate appId: ${app.appId}`);
      }
      seenIds.add(lowerId);

      if (app.applicationOrigin !== 'INTERNAL' && app.applicationOrigin !== 'EXTERNAL') {
        violations.push(`Invalid origin on ${app.appId}: ${String(app.applicationOrigin)}`);
      }
      if (!app.deleted) {
        if (app.applicationOrigin === 'INTERNAL') internalCount++;
        else if (app.applicationOrigin === 'EXTERNAL') externalCount++;

        const lowerPkg = (app.packageIdentity || '').toLowerCase();
        if (!lowerPkg || seenPkgs.has(lowerPkg)) {
          violations.push(`Invalid or duplicate active packageIdentity: ${app.packageIdentity}`);
        }
        seenPkgs.add(lowerPkg);
      }
    }

    return {
      valid: violations.length === 0,
      totalRecords: apps.length,
      internalCount,
      externalCount,
      violations,
    };
  }

  // =========================================================================
  // M2-ADVANCED-SYSTEM-UNIVERSAL-GOVERNANCE-001 Encrypted Storage Accessors
  // =========================================================================

  public listGovernanceExceptions(): Array<Record<string, any>> {
    return (this.doc.governanceExceptions || []).map((e) => JSON.parse(JSON.stringify(e)));
  }

  public saveGovernanceException(exceptionRecord: Record<string, any>): void {
    if (!Array.isArray(this.doc.governanceExceptions)) {
      this.doc.governanceExceptions = [];
    }
    const existingIdx = this.doc.governanceExceptions.findIndex(
      (e) => e.exceptionId === exceptionRecord.exceptionId
    );
    const cloned = JSON.parse(JSON.stringify(exceptionRecord));
    if (existingIdx !== -1) {
      this.doc.governanceExceptions[existingIdx] = cloned;
    } else {
      this.doc.governanceExceptions.unshift(cloned);
    }
    this.persist();
  }

  public appendGovernanceAudit(entry: Record<string, any>): void {
    if (!Array.isArray(this.doc.governanceAuditLedger)) {
      this.doc.governanceAuditLedger = [];
    }
    const sanitized = {
      ...entry,
      details: typeof entry.details === 'string' ? redactSensitiveTokens(entry.details) : '',
    };
    this.doc.governanceAuditLedger.unshift(sanitized);
    if (this.doc.governanceAuditLedger.length > 500) {
      this.doc.governanceAuditLedger.length = 500;
    }
    this.persist();
  }

  public listGovernanceAudit(limit: number = 100): Array<Record<string, any>> {
    return (this.doc.governanceAuditLedger || [])
      .slice(0, Math.max(1, Math.min(500, limit)))
      .map((e) => JSON.parse(JSON.stringify(e)));
  }

  public upsertGovernanceComponentState(componentId: string, state: Record<string, any>): void {
    if (!this.doc.governanceComponentStates) {
      this.doc.governanceComponentStates = {};
    }
    this.doc.governanceComponentStates[componentId] = JSON.parse(JSON.stringify(state));
    this.persist();
  }

  public listGovernanceComponentStates(): Record<string, Record<string, any>> {
    return JSON.parse(JSON.stringify(this.doc.governanceComponentStates || {}));
  }

  public upsertGovernanceContract(componentId: string, contract: Record<string, any>): void {
    if (!this.doc.governanceRegisteredContracts) {
      this.doc.governanceRegisteredContracts = {};
    }
    this.doc.governanceRegisteredContracts[componentId] = JSON.parse(JSON.stringify(contract));
    this.persist();
  }

  public listGovernanceContracts(): Array<Record<string, any>> {
    return Object.values(this.doc.governanceRegisteredContracts || {}).map((c) =>
      JSON.parse(JSON.stringify(c))
    );
  }

  // =========================================================================
  // M2-AGEE-BACKGROUND-INTEGRATION-001 Encrypted Persistent Engine State
  // =========================================================================

  public getAgeeState(): PersistedAgeeState {
    if (!this.doc.ageeState) {
      this.doc.ageeState = this.createDefaultAgeeState();
    }
    return JSON.parse(JSON.stringify(this.doc.ageeState)) as PersistedAgeeState;
  }

  public updateAgeeState(
    updater: (current: PersistedAgeeState) => PersistedAgeeState
  ): PersistedAgeeState {
    const current = this.getAgeeState();
    const updated = updater(current);
    // Guarantee auditLedger never shrinks via general updates (append-protected invariant)
    const prevAuditLen = current.auditLedger.length;
    if (Array.isArray(updated.auditLedger) && updated.auditLedger.length < prevAuditLen && prevAuditLen < 1000) {
      updated.auditLedger = current.auditLedger;
    }
    this.doc.ageeState = JSON.parse(JSON.stringify(updated)) as PersistedAgeeState;
    this.persist();
    return this.getAgeeState();
  }

  public appendAgeeExecutionAudit(entry: AgeeExecutionAuditRecord): AgeeExecutionAuditRecord {
    const current = this.getAgeeState();
    const sanitized: AgeeExecutionAuditRecord = {
      ...entry,
      targetComponent: redactSensitiveTokens(entry.targetComponent || 'SYSTEM'),
      authContext: redactSensitiveTokens(entry.authContext || 'AGEE_SYSTEM_WORKER'),
      errorDetails: entry.errorDetails ? redactSensitiveTokens(entry.errorDetails) : null,
    };
    current.auditLedger.unshift(sanitized);
    if (current.auditLedger.length > 1000) {
      current.auditLedger.length = 1000;
    }
    this.doc.ageeState = current;
    this.persist();
    return sanitized;
  }

  // =========================================================================
  // M2-CRASH-ALPHA-INTELLIGENT-RECOVERY-001 Encrypted Persistent State
  // =========================================================================

  public getCrashAlphaState(): PersistedCrashAlphaState {
    if (!this.doc.crashAlphaState) {
      this.doc.crashAlphaState = this.createDefaultCrashAlphaState();
    }
    return JSON.parse(JSON.stringify(this.doc.crashAlphaState)) as PersistedCrashAlphaState;
  }

  public updateCrashAlphaState(
    updater: (current: PersistedCrashAlphaState) => PersistedCrashAlphaState
  ): PersistedCrashAlphaState {
    const current = this.getCrashAlphaState();
    const updated = updater(current);
    const prevAuditLen = current.auditLedger.length;
    if (Array.isArray(updated.auditLedger) && updated.auditLedger.length < prevAuditLen && prevAuditLen < 1000) {
      updated.auditLedger = current.auditLedger;
    }
    this.doc.crashAlphaState = JSON.parse(JSON.stringify(updated)) as PersistedCrashAlphaState;
    this.persist();
    return this.getCrashAlphaState();
  }

  public appendCrashRecoveryAudit(entry: CrashRecoveryAuditRecord): CrashRecoveryAuditRecord {
    const current = this.getCrashAlphaState();
    const sanitized: CrashRecoveryAuditRecord = {
      ...entry,
      componentId: redactSensitiveTokens(entry.componentId || 'SYSTEM'),
      details: redactSensitiveTokens(entry.details || ''),
    };
    current.auditLedger.unshift(sanitized);
    if (current.auditLedger.length > 1000) {
      current.auditLedger.length = 1000;
    }
    this.doc.crashAlphaState = current;
    this.persist();
    return sanitized;
  }
}
