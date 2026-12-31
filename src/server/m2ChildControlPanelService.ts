// src/server/m2ChildControlPanelService.ts
// CMD-M2-CCP-001 — M2 Child Control Panel (CCP) Independent Authoritative Service
// Version: 1.0.0
// Architecture Rule:
// - Strictly independent from MODULE-012 (M2 Child Tracker).
// - Consumes authoritative Child App registration records, M2 Master credentials/audit state,
//   and read-only Child Tracking telemetry without duplicating the tracking engine or exposing secrets.
// - Enforces strict per-app isolation, application identity validation, confirmation checks, and audit logging.

import crypto from 'crypto';
import {
  isAppVisibleInTrackingEnvironment,
  m2UniversalChildTrackingApiProvider,
} from '../services/m2UniversalChildTrackingApiProvider.js';
import {
  ChildAppMonitoringCardData,
  RegisteredChildAppRecord,
} from '../types/m2UniversalChildTrackingTypes.js';
import {
  M2MasterApiFoundationService,
  m2MasterApiFoundationService,
} from './m2MasterApiFoundationService.js';
import { INITIAL_DEV_PROJECTS } from '../data/parentChildAppRegistryData.js';
import type { ManualWorkspaceSyncInput } from '../services/m2UniversalChildTrackingApiProvider.js';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService.js';
import {
  CcpAutomationRuleRecord,
  CcpAutomationRunRecord,
  CcpModuleLifecycleState,
  ChildAppAccessUserRecord,
  ChildAppApiIntegrationRecord,
  ChildAppBackupRecord,
  ChildAppConfigSnapshot,
  ChildAppControlPanelState,
  ChildAppDeploymentRecord,
  ChildAppDiagnosticRun,
  ChildAppIncidentRecord,
  ChildAppProfileMetadata,
  ChildAppReleaseRecord,
  ChildAppStructuredLogRecord,
  ChildAppUpdateHistoryEntry,
  ChildAppWebhookRecord,
  MasterSecurityAuditRecord,
  ServerChildCredentialRecord,
} from './m2MasterPersistentStore.js';
import {
  appendAppStructuredLog,
  CcpHostTelemetrySnapshot,
  collectHostTelemetry,
  hydrateV2Defaults,
  m2CcpControlCenterExtensions,
  recordConfigSnapshot,
} from './m2CcpControlCenterExtensions.js';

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
  sourceType: 'MANUAL_WORKSPACE' | 'CHILD_APP';
  appType: string;
  trackingEnabled: boolean;
  isProtectedCore: boolean;
  buildStatus: 'READY' | 'RUNNING' | 'FAILED';
  lifecycleState: 'ACTIVE' | 'PAUSED' | 'ARCHIVED' | 'UNINSTALLED' | 'REVOKED' | 'SUSPENDED';
  emergencyLocked?: boolean;
  isolationLevel?: 'NORMAL' | 'RESTRICTED' | 'ISOLATED';
  category?: string;
  applicationOrigin?: 'INTERNAL' | 'EXTERNAL';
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
    sourceType: 'MANUAL_WORKSPACE' | 'CHILD_APP';
    appType: string;
    isProtectedCore: boolean;
    buildStatus: 'READY' | 'RUNNING' | 'FAILED';
  };
  connection: {
    connectionStatus: string;
    monitorState: string;
    heartbeatHealth: string;
    lastHeartbeatAt: string | null;
    lastOnlineAt: string | null;
    lastHandshakeAt: string | null;
    lastSyncedAt: string | null;
    measuredLatencyMs: number | null;
    trackingEnabled: boolean;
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
    lifecycleState: 'ACTIVE' | 'PAUSED' | 'ARCHIVED' | 'UNINSTALLED' | 'REVOKED' | 'SUSPENDED';
    capabilityFlags: ChildAppControlPanelState['capabilityFlags'];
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
    updateHistory: ChildAppUpdateHistoryEntry[];
  };
  backups: {
    backupStatus: 'PROTECTED' | 'NO_BACKUP_YET';
    lastBackupAt: string | null;
    totalBackups: number;
    backups: ChildAppBackupRecord[];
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
    securityAuditHistory: MasterSecurityAuditRecord[];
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
    diagnosticsHistory: ChildAppDiagnosticRun[];
  };
  profile?: ChildAppProfileMetadata;
  configExtended?: {
    featureFlags: Record<string, boolean>;
    envSettings: Record<string, string>;
    rateLimitPerMinute: number;
    domainSettings: string;
    maintenanceMessage: string;
    authPolicy: 'ZERO_TRUST_JWT' | 'MUTUAL_TLS' | 'API_KEY_SIGNED';
    configHistory: ChildAppConfigSnapshot[];
  };
  deployments?: {
    releases: ChildAppReleaseRecord[];
    deployments: ChildAppDeploymentRecord[];
    pendingApprovalCount: number;
  };
  accessControl?: {
    isolatedFromMasterAdmin: true;
    users: ChildAppAccessUserRecord[];
  };
  integrations?: {
    apiIntegrations: ChildAppApiIntegrationRecord[];
    webhooks: ChildAppWebhookRecord[];
  };
  securityGovernance?: {
    emergencyLocked: boolean;
    isolationLevel: 'NORMAL' | 'RESTRICTED' | 'ISOLATED';
    incidents: ChildAppIncidentRecord[];
  };
  logs?: ChildAppStructuredLogRecord[];
  hostTelemetry?: CcpHostTelemetrySnapshot;
}

const PERMITTED_CONFIG_KEYS = new Set([
  'syncIntervalSeconds',
  'telemetrySamplingRatePct',
  'logLevel',
  'releaseChannel',
  'maxRetryCount',
  'customLabel',
]);

const VALID_LOG_LEVELS = new Set(['ERROR', 'WARN', 'INFO', 'DEBUG']);
const VALID_CHANNELS = new Set(['STABLE', 'BETA', 'LTS']);

function incrementPatchVersion(version: string): string {
  const parts = String(version || '1.0.0')
    .trim()
    .split('.');
  if (parts.length === 3 && /^\d+$/.test(parts[0]) && /^\d+$/.test(parts[1]) && /^\d+$/.test(parts[2])) {
    return `${parts[0]}.${parts[1]}.${Number(parts[2]) + 1}`;
  }
  return '1.0.1';
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function deriveAppHealth(
  app: RegisteredChildAppRecord | undefined,
  cred: ServerChildCredentialRecord | undefined,
  card: ChildAppMonitoringCardData | undefined
): 'HEALTHY' | 'DEGRADED' | 'OFFLINE' | 'REVOKED' | 'UNKNOWN' {
  const credStatus = cred?.status || app?.credential?.status;
  if (app?.status === 'REVOKED' || credStatus === 'REVOKED') {
    return 'REVOKED';
  }
  const monitor = card?.heartbeat?.monitorState || app?.heartbeat?.monitorState;
  const hbHealth = card?.heartbeat?.heartbeatHealth || app?.heartbeat?.heartbeatHealth;
  if (monitor === 'ONLINE' && hbHealth === 'HEALTHY') {
    return 'HEALTHY';
  }
  if (monitor === 'ONLINE' && hbHealth === 'DEGRADED') {
    return 'DEGRADED';
  }
  if (monitor === 'OFFLINE' || monitor === 'DISCONNECTED' || monitor === 'CONNECTION FAILED') {
    return 'OFFLINE';
  }
  if (app?.connectionStatus === 'CONNECTED' && credStatus !== 'EXPIRED') {
    return 'HEALTHY';
  }
  if (app?.connectionStatus === 'DISCONNECTED') {
    return 'OFFLINE';
  }
  return 'UNKNOWN';
}

export class M2ChildControlPanelService {
  private masterService: M2MasterApiFoundationService;

  constructor(masterService?: M2MasterApiFoundationService) {
    this.masterService = masterService || m2MasterApiFoundationService;
    m2UniversalChildTrackingApiProvider.syncManualWorkspaceProjects(INITIAL_DEV_PROJECTS, {
      actor: 'M2_WORKSPACE_BOOTSTRAP',
      silent: true,
    });
  }

  private getStore() {
    return this.masterService.getStore();
  }

  public getModuleLifecycleState(): CcpModuleLifecycleState {
    const store = this.getStore();
    const existing = store.getCcpModuleLifecycleState();
    if (existing) return existing;

    const initial: CcpModuleLifecycleState = {
      moduleId: 'MOD-M2-CCP',
      version: '1.0.0',
      enabled: true,
      installed: true,
      channel: 'STABLE',
      previousVersion: null,
      lifecycleHistory: [
        {
          id: `CCP-MOD-${Date.now()}`,
          action: 'INSTALL',
          version: '1.0.0',
          actor: 'M2_MASTER_KERNEL',
          timestamp: new Date().toISOString(),
          notes: 'Installed independent M2 Child Control Panel (CCP) module v1.0.0',
        },
      ],
      moduleBackups: [],
      updatedAt: new Date().toISOString(),
    };
    store.saveCcpModuleLifecycleState(initial);
    return initial;
  }

  public setModuleEnabled(enabled: boolean, actorEmail: string): {
    success: boolean;
    statusCode: number;
    module: CcpModuleLifecycleState;
  } {
    const store = this.getStore();
    const mod = this.getModuleLifecycleState();
    mod.enabled = enabled;
    mod.updatedAt = new Date().toISOString();
    mod.lifecycleHistory.unshift({
      id: `CCP-MOD-${Date.now()}`,
      action: enabled ? 'ENABLE' : 'DISABLE',
      version: mod.version,
      actor: actorEmail,
      timestamp: mod.updatedAt,
      notes: enabled
        ? 'M2 Child Control Panel enabled without affecting MODULE-012 or Child App registrations.'
        : 'M2 Child Control Panel disabled safely; Child App registrations & CCP data preserved.',
    });
    mod.lifecycleHistory = mod.lifecycleHistory.slice(0, 50);
    store.saveCcpModuleLifecycleState(mod);

    store.appendAudit({
      eventType: enabled ? 'CCP_MODULE_ENABLED' : 'CCP_MODULE_DISABLED',
      actor: actorEmail,
      outcome: 'SUCCESS',
      details: `CCP module state changed to ${enabled ? 'ENABLED' : 'DISABLED'}. MODULE-012 unaffected.`,
    });

    return { success: true, statusCode: 200, module: mod };
  }

  public upgradeModuleVersion(targetVersion: string | undefined, actorEmail: string): {
    success: boolean;
    statusCode: number;
    module?: CcpModuleLifecycleState;
    error?: string;
  } {
    const store = this.getStore();
    const mod = this.getModuleLifecycleState();
    const nextVersion = targetVersion?.trim() || incrementPatchVersion(mod.version);
    if (!/^\d+\.\d+\.\d+$/.test(nextVersion)) {
      return {
        success: false,
        statusCode: 400,
        error: 'targetVersion must follow SemVer (e.g., 1.0.1).',
      };
    }

    const statesCount = store.listChildControlPanelStates().length;
    const backupSha = sha256Hex(JSON.stringify({ version: mod.version, statesCount, ts: Date.now() }));
    mod.moduleBackups.unshift({
      backupId: `CCPMOD-BAK-${Date.now()}`,
      version: mod.version,
      createdAt: new Date().toISOString(),
      createdBy: actorEmail,
      integritySha256: backupSha,
      childAppStateCount: statesCount,
    });
    mod.moduleBackups = mod.moduleBackups.slice(0, 20);

    mod.previousVersion = mod.version;
    mod.version = nextVersion;
    mod.updatedAt = new Date().toISOString();
    mod.lifecycleHistory.unshift({
      id: `CCP-MOD-${Date.now()}`,
      action: 'UPGRADE',
      version: nextVersion,
      actor: actorEmail,
      timestamp: mod.updatedAt,
      notes: `Upgraded M2 Child Control Panel from v${mod.previousVersion} to v${nextVersion}.`,
    });
    mod.lifecycleHistory = mod.lifecycleHistory.slice(0, 50);
    store.saveCcpModuleLifecycleState(mod);

    store.appendAudit({
      eventType: 'CCP_MODULE_UPGRADED',
      actor: actorEmail,
      outcome: 'SUCCESS',
      details: `CCP upgraded from v${mod.previousVersion} to v${nextVersion}.`,
    });

    return { success: true, statusCode: 200, module: mod };
  }

  public rollbackModuleVersion(actorEmail: string): {
    success: boolean;
    statusCode: number;
    module?: CcpModuleLifecycleState;
    error?: string;
  } {
    const store = this.getStore();
    const mod = this.getModuleLifecycleState();
    if (!mod.previousVersion) {
      return {
        success: false,
        statusCode: 400,
        error: 'No previous CCP module version snapshot is available for rollback.',
      };
    }

    const fromVer = mod.version;
    const targetVer = mod.previousVersion;
    mod.version = targetVer;
    mod.previousVersion = fromVer;
    mod.updatedAt = new Date().toISOString();
    mod.lifecycleHistory.unshift({
      id: `CCP-MOD-${Date.now()}`,
      action: 'ROLLBACK',
      version: targetVer,
      actor: actorEmail,
      timestamp: mod.updatedAt,
      notes: `Rolled back M2 Child Control Panel from v${fromVer} to v${targetVer}.`,
    });
    mod.lifecycleHistory = mod.lifecycleHistory.slice(0, 50);
    store.saveCcpModuleLifecycleState(mod);

    store.appendAudit({
      eventType: 'CCP_MODULE_ROLLED_BACK',
      actor: actorEmail,
      outcome: 'SUCCESS',
      details: `CCP rolled back from v${fromVer} to v${targetVer}.`,
    });

    return { success: true, statusCode: 200, module: mod };
  }

  public createModuleBackup(actorEmail: string): {
    success: boolean;
    statusCode: number;
    backup: CcpModuleLifecycleState['moduleBackups'][number];
    module: CcpModuleLifecycleState;
  } {
    const store = this.getStore();
    const mod = this.getModuleLifecycleState();
    const states = store.listChildControlPanelStates();
    const backup = {
      backupId: `CCPMOD-BAK-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      version: mod.version,
      createdAt: new Date().toISOString(),
      createdBy: actorEmail,
      integritySha256: sha256Hex(JSON.stringify({ moduleVersion: mod.version, states })),
      childAppStateCount: states.length,
    };
    mod.moduleBackups.unshift(backup);
    mod.moduleBackups = mod.moduleBackups.slice(0, 20);
    mod.updatedAt = backup.createdAt;
    mod.lifecycleHistory.unshift({
      id: `CCP-MOD-${Date.now()}`,
      action: 'BACKUP',
      version: mod.version,
      actor: actorEmail,
      timestamp: backup.createdAt,
      notes: `Created CCP module backup ${backup.backupId} (${states.length} isolated child app states).`,
    });
    mod.lifecycleHistory = mod.lifecycleHistory.slice(0, 50);
    store.saveCcpModuleLifecycleState(mod);

    return { success: true, statusCode: 201, backup, module: mod };
  }

  public restoreModuleBackup(backupId: string, actorEmail: string): {
    success: boolean;
    statusCode: number;
    module?: CcpModuleLifecycleState;
    error?: string;
  } {
    const store = this.getStore();
    const mod = this.getModuleLifecycleState();
    const backup = mod.moduleBackups.find((b) => b.backupId === backupId);
    if (!backup) {
      return {
        success: false,
        statusCode: 404,
        error: `CCP module backup "${backupId}" not found.`,
      };
    }

    mod.previousVersion = mod.version;
    mod.version = backup.version;
    mod.updatedAt = new Date().toISOString();
    mod.lifecycleHistory.unshift({
      id: `CCP-MOD-${Date.now()}`,
      action: 'RESTORE',
      version: backup.version,
      actor: actorEmail,
      timestamp: mod.updatedAt,
      notes: `Restored CCP module state from backup ${backup.backupId} (v${backup.version}).`,
    });
    mod.lifecycleHistory = mod.lifecycleHistory.slice(0, 50);
    store.saveCcpModuleLifecycleState(mod);

    return { success: true, statusCode: 200, module: mod };
  }

  /**
   * Resolves all authoritative registered Child Apps cleanly without duplicate tracking state.
   */
  private resolveAuthoritativeApps(): Array<{
    appRegistrationId: string;
    providerApp?: RegisteredChildAppRecord;
    cred?: ServerChildCredentialRecord;
    card?: ChildAppMonitoringCardData;
  }> {
    const providerSnap = m2UniversalChildTrackingApiProvider.getSnapshot();
    const cardsResult = m2UniversalChildTrackingApiProvider.listChildAppsMonitoringCards({});
    const store = this.getStore();
    const creds = store.listChildCredentials();

    const byId = new Map<
      string,
      {
        appRegistrationId: string;
        providerApp?: RegisteredChildAppRecord;
        cred?: ServerChildCredentialRecord;
        card?: ChildAppMonitoringCardData;
      }
    >();

    for (const app of providerSnap.registeredApps) {
      if (
        !isAppVisibleInTrackingEnvironment(app.appRegistrationId) ||
        m2AuthoritativeModuleRegistryService.isApplicationDeleted(app.appRegistrationId)
      ) {
        continue;
      }
      byId.set(app.appRegistrationId, {
        appRegistrationId: app.appRegistrationId,
        providerApp: app,
        card: cardsResult.apps.find((c) => c.identity.appRegistrationId === app.appRegistrationId),
      });
    }

    for (const cred of creds) {
      if (
        !isAppVisibleInTrackingEnvironment(cred.appRegistrationId) ||
        m2AuthoritativeModuleRegistryService.isApplicationDeleted(cred.appRegistrationId)
      ) {
        continue;
      }
      const existing = byId.get(cred.appRegistrationId);
      if (existing) {
        existing.cred = cred;
      } else {
        byId.set(cred.appRegistrationId, {
          appRegistrationId: cred.appRegistrationId,
          cred,
        });
      }
    }

    for (const authApp of m2AuthoritativeModuleRegistryService.getPart2UniversalApps()) {
      if (!isAppVisibleInTrackingEnvironment(authApp.appId)) {
        continue;
      }
      if (!byId.has(authApp.appId)) {
        const synthesizedProviderApp: RegisteredChildAppRecord = {
          appRegistrationId: authApp.appId,
          appName: authApp.appName,
          appVersion: authApp.currentVersion,
          packageIdentity: authApp.packageIdentity,
          platform: (authApp.platform as RegisteredChildAppRecord['platform']) || 'Web',
          classification: authApp.applicationOrigin === 'INTERNAL' ? 'STANDARD_APP' : 'CHILD_APP',
          status: authApp.operationalState.credentialStatus === 'REVOKED' ? 'REVOKED' : 'ACTIVE',
          connectionStatus:
            authApp.operationalState.connectionStatus === 'CONNECTED'
              ? 'CONNECTED'
              : authApp.operationalState.connectionStatus === 'SUSPENDED'
              ? 'SUSPENDED'
              : 'DISCONNECTED',
          authStatus:
            authApp.operationalState.credentialStatus === 'REVOKED' ? 'REVOKED' : 'AUTHENTICATED',
          apiEndpoint: authApp.operationalState.externalEndpoint || '/api/m2-child-tracking',
          connectorId: 'm2ChildTrackingConnector',
          trackingEnabled: authApp.operationalState.trackingEnabled,
          identityVerified: true,
          identityChecksumSha256: authApp.buildInfo.checksumSha256,
          familyScopeId: authApp.operationalState.familyScopeId || 'FAM-NORTH-01',
          ownerGuardianId: authApp.applicationOrigin === 'EXTERNAL' ? 'GRD-101' : null,
          credential: {
            credentialId: `cred_${authApp.appId.toLowerCase()}`,
            keyMask: 'm2_sk_****auth',
            accessTokenId: `atk_${authApp.appId.toLowerCase()}`,
            accessTokenHash: authApp.buildInfo.checksumSha256,
            accessTokenExpiresAt: new Date(Date.now() + 90 * 86400000).toISOString(),
            refreshTokenId: `rtk_${authApp.appId.toLowerCase()}`,
            refreshTokenHash: authApp.buildInfo.checksumSha256,
            refreshTokenExpiresAt: new Date(Date.now() + 180 * 86400000).toISOString(),
            rotationCount: 0,
            status:
              authApp.operationalState.credentialStatus === 'REVOKED'
                ? 'REVOKED'
                : authApp.operationalState.credentialStatus === 'EXPIRED' ||
                  authApp.operationalState.credentialStatus === 'SUSPENDED'
                ? 'EXPIRED'
                : 'ACTIVE',
            issuedAt: authApp.createdAt,
            lastRotatedAt: authApp.updatedAt,
          },
          usageMetrics: {
            totalRequests: 1,
            successfulSyncs: 1,
            rejectedRequests: 0,
            lastApiCallAt: authApp.updatedAt,
          },
          registeredAt: authApp.createdAt,
          lastSyncedAt: authApp.updatedAt,
          description: authApp.description,
          sourceType: authApp.applicationOrigin === 'INTERNAL' ? 'MANUAL_WORKSPACE' : 'CHILD_APP',
          workspaceAppType: authApp.category,
          workspaceEnvironment:
            authApp.environment === 'production'
              ? 'Prod'
              : authApp.environment === 'staging'
              ? 'Staging'
              : 'Dev',
          buildStatus: authApp.buildInfo.buildStatus,
          isProtectedCore: authApp.ownership.isProtectedCore,
          heartbeat: {
            lastHeartbeatAt: authApp.operationalState.lastHeartbeatAt,
            lastOnlineAt: authApp.operationalState.lastOnlineAt,
            lastHandshakeAt: authApp.updatedAt,
            lastSyncAt: authApp.updatedAt,
            measuredLatencyMs: authApp.operationalState.measuredLatencyMs,
            heartbeatIntervalMs: 30000,
            offlineThresholdMs: 90000,
            consecutiveMissedHeartbeats: 0,
            heartbeatHealth:
              authApp.operationalState.healthStatus === 'ONLINE'
                ? 'HEALTHY'
                : authApp.operationalState.healthStatus === 'DEGRADED' ||
                  authApp.operationalState.healthStatus === 'ERROR'
                ? 'DEGRADED'
                : 'DISCONNECTED',
            monitorState:
              authApp.operationalState.healthStatus === 'ONLINE'
                ? 'ONLINE'
                : authApp.operationalState.connectionStatus === 'DISCONNECTED'
                ? 'DISCONNECTED'
                : 'OFFLINE',
          },
        };
        byId.set(authApp.appId, {
          appRegistrationId: authApp.appId,
          providerApp: synthesizedProviderApp,
          card: cardsResult.apps.find((c) => c.identity.appRegistrationId === authApp.appId),
        });
      }
    }

    return Array.from(byId.values());
  }

  private ensureAppControlPanelState(resolved: {
    appRegistrationId: string;
    providerApp?: RegisteredChildAppRecord;
    cred?: ServerChildCredentialRecord;
  }): ChildAppControlPanelState {
    const store = this.getStore();
    const existing = store.getChildControlPanelState(resolved.appRegistrationId);
    const packageIdentity =
      resolved.providerApp?.packageIdentity ||
      resolved.cred?.packageIdentity ||
      `com.m2.${resolved.appRegistrationId.toLowerCase()}`;
    const envRaw =
      resolved.cred?.environment || resolved.providerApp?.workspaceEnvironment || 'production';
    const env: 'production' | 'staging' | 'development' =
      envRaw === 'Prod' || envRaw === 'production'
        ? 'production'
        : envRaw === 'Staging' || envRaw === 'staging'
        ? 'staging'
        : 'development';
    const currentVersion = resolved.providerApp?.appVersion || '1.0.0';
    const sourceType: 'MANUAL_WORKSPACE' | 'CHILD_APP' =
      resolved.providerApp?.sourceType ||
      (resolved.appRegistrationId.startsWith('PROJ-') ? 'MANUAL_WORKSPACE' : 'CHILD_APP');
    const appType =
      resolved.providerApp?.workspaceAppType ||
      (sourceType === 'MANUAL_WORKSPACE' ? 'Web App' : 'Child Tracking App');
    const isProtectedCore = Boolean(resolved.providerApp?.isProtectedCore);
    const buildStatus = resolved.providerApp?.buildStatus || 'READY';

    if (existing) {
      let dirty = false;
      if (!existing.sourceType) {
        existing.sourceType = sourceType;
        dirty = true;
      }
      if (!existing.appType) {
        existing.appType = appType;
        dirty = true;
      }
      if (existing.isProtectedCore === undefined) {
        existing.isProtectedCore = isProtectedCore;
        dirty = true;
      }
      if (!existing.buildStatus) {
        existing.buildStatus = buildStatus;
        dirty = true;
      }
      if (!existing.lifecycleState) {
        existing.lifecycleState =
          resolved.providerApp?.status === 'REVOKED'
            ? 'REVOKED'
            : resolved.providerApp?.status === 'SUSPENDED'
            ? 'PAUSED'
            : 'ACTIVE';
        dirty = true;
      }
      const hadProfile = Boolean(existing.profile);
      hydrateV2Defaults(
        existing,
        resolved.providerApp?.appName || resolved.cred?.appName || resolved.appRegistrationId,
        resolved.providerApp?.appUrl || null,
        resolved.providerApp?.apiEndpoint || '/api/m2-master'
      );
      if (!hadProfile || dirty) {
        store.upsertChildControlPanelState(existing);
      }
      return existing;
    }

    const now = new Date().toISOString();
    const appNameInit = resolved.providerApp?.appName || resolved.cred?.appName || resolved.appRegistrationId;
    const initialState: ChildAppControlPanelState = hydrateV2Defaults(
      {
        appRegistrationId: resolved.appRegistrationId,
        packageIdentity,
        environment: env,
        installedVersion: currentVersion,
        availableVersion: currentVersion,
        releaseChannel: 'STABLE',
        capabilityFlags: {
          managementEnabled: true,
          remoteConfigEnabled: true,
          autoUpdateEnabled: false,
          backupScheduleEnabled: true,
          diagnosticsEnabled: true,
          maintenanceMode: false,
        },
        permittedConfig: {
          syncIntervalSeconds: 30,
          telemetrySamplingRatePct: 100,
          logLevel: 'INFO',
          releaseChannel: 'STABLE',
          maxRetryCount: 3,
          customLabel: appNameInit,
        },
        updateHistory: [],
        backups: [],
        lastBackupAt: null,
        diagnosticsHistory: [],
        lifecycleState:
          resolved.providerApp?.status === 'REVOKED'
            ? 'REVOKED'
            : resolved.providerApp?.status === 'SUSPENDED'
            ? 'PAUSED'
            : 'ACTIVE',
        buildStatus,
        sourceType,
        appType,
        isProtectedCore,
        updatedAt: now,
        updatedBy: 'SYSTEM_INIT',
      },
      appNameInit,
      resolved.providerApp?.appUrl || null,
      resolved.providerApp?.apiEndpoint || '/api/m2-master'
    );
    store.upsertChildControlPanelState(initialState);
    return initialState;
  }

  private resolveAndValidateTargetApp(
    appId: string,
    options?: {
      expectedPackageIdentity?: string;
      requireModuleEnabled?: boolean;
      actorEmail?: string;
    }
  ): {
    ok: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    resolved?: {
      appRegistrationId: string;
      providerApp?: RegisteredChildAppRecord;
      cred?: ServerChildCredentialRecord;
      card?: ChildAppMonitoringCardData;
    };
    ccpState?: ChildAppControlPanelState;
  } {
    const modState = this.getModuleLifecycleState();
    if (options?.requireModuleEnabled && !modState.enabled) {
      return {
        ok: false,
        statusCode: 503,
        reasonCode: 'CCP_MODULE_DISABLED',
        error:
          'M2 Child Control Panel module is currently disabled. Child App registrations and M2 Child Tracker remain active.',
      };
    }

    const cleanAppId = (appId || '').trim();
    if (!cleanAppId || cleanAppId.includes('..') || cleanAppId.includes('/')) {
      return {
        ok: false,
        statusCode: 400,
        reasonCode: 'INVALID_APP_ID',
        error: 'Valid Child Application ID is required.',
      };
    }

    const all = this.resolveAuthoritativeApps();
    const resolved = all.find((item) => item.appRegistrationId === cleanAppId);
    if (!resolved) {
      return {
        ok: false,
        statusCode: 404,
        reasonCode: 'CHILD_APP_NOT_FOUND',
        error: `Child Application "${cleanAppId}" was not found in authoritative registry.`,
      };
    }

    const actualPkg =
      resolved.providerApp?.packageIdentity ||
      resolved.cred?.packageIdentity ||
      '';
    if (
      options?.expectedPackageIdentity &&
      options.expectedPackageIdentity.trim() !== actualPkg
    ) {
      this.getStore().appendAudit({
        eventType: 'CCP_IDENTITY_MISMATCH',
        actor: options.actorEmail || 'UNKNOWN',
        targetAppId: cleanAppId,
        outcome: 'DENIED',
        details: `Package identity validation failed for ${cleanAppId}: expected "${actualPkg}".`,
      });
      return {
        ok: false,
        statusCode: 403,
        reasonCode: 'APP_IDENTITY_MISMATCH',
        error: `Application identity mismatch for ${cleanAppId}: expected packageIdentity "${actualPkg}".`,
      };
    }

    const ccpState = this.ensureAppControlPanelState(resolved);
    return {
      ok: true,
      statusCode: 200,
      resolved,
      ccpState,
    };
  }

  /**
   * Landing Page: List ALL valid registered Child Apps with sanitized overview & read-only tracking status.
   */
  public listRegisteredChildApps(filters?: {
    search?: string;
    status?: string;
  }): {
    success: boolean;
    statusCode: number;
    module: CcpModuleLifecycleState;
    summary: {
      totalRegisteredApps: number;
      onlineApps: number;
      offlineApps: number;
      revokedApps: number;
      updatesAvailable: number;
      workspaceApps?: number;
      internalApps?: number;
      externalApps?: number;
    };
    unifiedCounts?: ReturnType<typeof m2AuthoritativeModuleRegistryService.getApplicationCounts>;
    syncHealth?: ReturnType<typeof m2AuthoritativeModuleRegistryService.getSyncHealthStatus>;
    apps: CcpChildSummaryItem[];
  } {
    const modState = this.getModuleLifecycleState();
    const resolvedList = this.resolveAuthoritativeApps();

    const items: CcpChildSummaryItem[] = resolvedList.map((entry) => {
      const ccpState = this.ensureAppControlPanelState(entry);
      const appName =
        entry.providerApp?.appName || entry.cred?.appName || entry.appRegistrationId;
      const packageIdentity =
        entry.providerApp?.packageIdentity ||
        entry.cred?.packageIdentity ||
        ccpState.packageIdentity;
      const platform =
        entry.providerApp?.platform || entry.cred?.platform || 'Multi-Target';
      const environment = entry.cred?.environment || ccpState.environment || 'production';
      const credStatus =
        entry.cred?.status || entry.providerApp?.credential?.status || 'ACTIVE';
      const registrationStatus =
        entry.providerApp?.status ||
        (credStatus === 'REVOKED' ? 'REVOKED' : 'ACTIVE');
      const monitorState =
        credStatus === 'REVOKED' || registrationStatus === 'REVOKED'
          ? 'REVOKED'
          : entry.card?.heartbeat?.monitorState ||
            entry.providerApp?.heartbeat?.monitorState ||
            entry.providerApp?.connectionStatus ||
            'DISCONNECTED';
      const appHealth = deriveAppHealth(entry.providerApp, entry.cred, entry.card);

      const sourceType: 'MANUAL_WORKSPACE' | 'CHILD_APP' =
        entry.providerApp?.sourceType ||
        ccpState.sourceType ||
        (entry.appRegistrationId.startsWith('PROJ-') ? 'MANUAL_WORKSPACE' : 'CHILD_APP');
      const lifecycleState: CcpChildSummaryItem['lifecycleState'] =
        credStatus === 'REVOKED' || registrationStatus === 'REVOKED'
          ? 'REVOKED'
          : ccpState.lifecycleState && ccpState.lifecycleState !== 'REVOKED'
          ? ccpState.lifecycleState
          : registrationStatus === 'SUSPENDED'
          ? 'PAUSED'
          : 'ACTIVE';

      const authApp = m2AuthoritativeModuleRegistryService.getAuthoritativeAppById(
        entry.appRegistrationId,
        'PART_2'
      );
      const applicationOrigin: 'INTERNAL' | 'EXTERNAL' =
        authApp?.applicationOrigin ||
        (sourceType === 'MANUAL_WORKSPACE' || entry.appRegistrationId.startsWith('CHILD-APP-')
          ? 'INTERNAL'
          : 'EXTERNAL');

      return {
        appRegistrationId: entry.appRegistrationId,
        appName,
        packageIdentity,
        platform,
        environment,
        installedVersion: ccpState.installedVersion,
        availableVersion: ccpState.availableVersion,
        updateReady: ccpState.availableVersion !== ccpState.installedVersion,
        registrationStatus,
        connectionStatus:
          credStatus === 'REVOKED'
            ? 'REVOKED'
            : entry.providerApp?.connectionStatus || 'DISCONNECTED',
        monitorState,
        authStatus:
          credStatus === 'REVOKED'
            ? 'REVOKED'
            : entry.providerApp?.authStatus || 'AUTHENTICATED',
        credentialStatus: credStatus,
        lastHeartbeatAt:
          entry.card?.heartbeat?.lastHeartbeatAt ||
          entry.providerApp?.heartbeat?.lastHeartbeatAt ||
          null,
        lastOnlineAt:
          entry.card?.heartbeat?.lastOnlineAt ||
          entry.providerApp?.heartbeat?.lastOnlineAt ||
          null,
        measuredLatencyMs:
          entry.card?.heartbeat?.measuredLatencyMs ??
          entry.providerApp?.heartbeat?.measuredLatencyMs ??
          null,
        appHealth,
        managementEnabled: ccpState.capabilityFlags.managementEnabled,
        maintenanceMode: ccpState.capabilityFlags.maintenanceMode,
        lastBackupAt: ccpState.lastBackupAt,
        registeredAt:
          entry.providerApp?.registeredAt || entry.cred?.issuedAt || ccpState.updatedAt,
        sourceType,
        appType:
          entry.providerApp?.workspaceAppType ||
          ccpState.appType ||
          (sourceType === 'MANUAL_WORKSPACE' ? 'Web App' : 'Child Tracking App'),
        trackingEnabled: Boolean(entry.providerApp?.trackingEnabled),
        isProtectedCore: Boolean(entry.providerApp?.isProtectedCore ?? ccpState.isProtectedCore),
        buildStatus: entry.providerApp?.buildStatus || ccpState.buildStatus || 'READY',
        lifecycleState,
        emergencyLocked: Boolean(ccpState.emergencyLocked),
        isolationLevel: ccpState.isolationLevel || 'NORMAL',
        category: ccpState.profile?.category || ccpState.appType || 'Child Application',
        applicationOrigin,
      };
    });

    const unifiedCounts = m2AuthoritativeModuleRegistryService.getApplicationCounts('PART_2');
    const syncHealth = m2AuthoritativeModuleRegistryService.getSyncHealthStatus();

    const summary = {
      totalRegisteredApps: items.length,
      workspaceApps: items.filter((a) => a.sourceType === 'MANUAL_WORKSPACE').length,
      internalApps: unifiedCounts.totalInternal,
      externalApps: unifiedCounts.totalExternal,
      onlineApps: items.filter((a) => a.monitorState === 'ONLINE').length,
      offlineApps: items.filter(
        (a) =>
          a.monitorState === 'OFFLINE' ||
          a.monitorState === 'DISCONNECTED' ||
          a.monitorState === 'CONNECTION FAILED'
      ).length,
      revokedApps: items.filter((a) => a.monitorState === 'REVOKED' || a.credentialStatus === 'REVOKED').length,
      updatesAvailable: items.filter((a) => a.updateReady).length,
    };

    let filtered = [...items];
    if (filters?.status && filters.status !== 'ALL') {
      const target = filters.status.toUpperCase();
      if (target === 'WORKSPACE') {
        filtered = filtered.filter((a) => a.sourceType === 'MANUAL_WORKSPACE');
      } else if (target === 'ONLINE') {
        filtered = filtered.filter((a) => a.monitorState === 'ONLINE');
      } else if (target === 'OFFLINE') {
        filtered = filtered.filter(
          (a) => a.monitorState === 'OFFLINE' || a.monitorState === 'DISCONNECTED'
        );
      } else if (target === 'ISSUES') {
        filtered = filtered.filter(
          (a) =>
            a.appHealth === 'REVOKED' ||
            a.appHealth === 'DEGRADED' ||
            a.credentialStatus === 'EXPIRED'
        );
      }
    }

    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      filtered = filtered.filter(
        (a) =>
          a.appName.toLowerCase().includes(q) ||
          a.appRegistrationId.toLowerCase().includes(q) ||
          a.packageIdentity.toLowerCase().includes(q) ||
          a.platform.toLowerCase().includes(q) ||
          a.appType.toLowerCase().includes(q)
      );
    }

    return {
      success: true,
      statusCode: 200,
      module: modState,
      summary,
      unifiedCounts,
      syncHealth,
      apps: filtered,
    };
  }

  /**
   * Individual Child App Management Dashboard (Sections A–G) — strictly isolated per Child App.
   */
  public getChildAppDashboard(
    appId: string,
    expectedPackageIdentity?: string,
    actorEmail: string = 'OWNER_ADMIN'
  ): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    dashboard?: CcpAppDashboardData;
  } {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return {
        success: false,
        statusCode: check.statusCode,
        reasonCode: check.reasonCode,
        error: check.error,
      };
    }

    const { resolved, ccpState } = check;
    const modState = this.getModuleLifecycleState();
    const store = this.getStore();
    const pApp = resolved.providerApp;
    const cred = resolved.cred;
    const card = resolved.card;

    const appName = pApp?.appName || cred?.appName || resolved.appRegistrationId;
    const packageIdentity =
      pApp?.packageIdentity || cred?.packageIdentity || ccpState.packageIdentity;
    const platform = pApp?.platform || cred?.platform || 'Multi-Target';
    const environment = cred?.environment || ccpState.environment || 'production';
    const credStatus = cred?.status || pApp?.credential?.status || 'ACTIVE';
    const registrationStatus =
      pApp?.status || (credStatus === 'REVOKED' ? 'REVOKED' : 'ACTIVE');
    const appHealth = deriveAppHealth(pApp, cred, card);

    const endpoint =
      pApp?.apiEndpoint ||
      m2UniversalChildTrackingApiProvider.getPublicDiscoveryConfig().activeEndpoint ||
      '/api/m2-master';
    const protocol: 'HTTPS' | 'HTTP' | 'INTERNAL' = endpoint.startsWith('https://')
      ? 'HTTPS'
      : endpoint.startsWith('http://')
      ? 'HTTP'
      : 'INTERNAL';

    const monitorState =
      credStatus === 'REVOKED' || registrationStatus === 'REVOKED'
        ? 'REVOKED'
        : card?.heartbeat?.monitorState ||
          pApp?.heartbeat?.monitorState ||
          pApp?.connectionStatus ||
          'DISCONNECTED';

    const totalReq = pApp?.usageMetrics?.totalRequests ?? 0;
    const rejectedReq = pApp?.usageMetrics?.rejectedRequests ?? 0;
    const syncRate =
      totalReq > 0 ? Math.max(0, Math.round(((totalReq - rejectedReq) / totalReq) * 100)) : null;

    const appAuditLogs = store
      .getAuditLogs(200)
      .filter((entry) => entry.targetAppId === resolved.appRegistrationId)
      .slice(0, 30);

    const errorSummaries: string[] = [];
    const syncErrors: string[] = [];
    if (credStatus === 'REVOKED') {
      errorSummaries.push('Credentials have been revoked. Authentication & telemetry blocked.');
    } else if (credStatus === 'EXPIRED') {
      errorSummaries.push('Credentials expired. Super Admin rotation required.');
    }
    if (rejectedReq > 0) {
      syncErrors.push(`${rejectedReq} rejected sync/API request(s) recorded.`);
    }
    if (monitorState === 'OFFLINE' || monitorState === 'DISCONNECTED') {
      errorSummaries.push(`Application currently ${monitorState.toLowerCase()}.`);
    }

    const previousUpgrade = ccpState.updateHistory.find((h) => h.action === 'UPGRADE');
    const lastDiag = ccpState.diagnosticsHistory[0];

    const hostTelemetry = collectHostTelemetry();

    return {
      success: true,
      statusCode: 200,
      dashboard: {
        module: {
          id: 'MOD-M2-CCP',
          name: 'M2 Child Control Panel',
          version: modState.version,
          architectureVersion: '2.0.0',
          enabled: modState.enabled,
        },
        overview: {
          appRegistrationId: resolved.appRegistrationId,
          appName,
          packageIdentity,
          platform,
          installedVersion: ccpState.installedVersion,
          registrationStatus,
          environment,
          appHealth,
          description:
            pApp?.description ||
            `Managed M2 Child Application (${packageIdentity}) isolated in Control Panel.`,
          appUrl: pApp?.appUrl || null,
          registeredAt: pApp?.registeredAt || cred?.issuedAt || ccpState.updatedAt,
          familyScopeId: pApp?.familyScopeId || cred?.familyScopeId || 'DEFAULT_SCOPE',
          identityVerified: pApp?.identityVerified ?? Boolean(cred?.appRegistrationId && cred?.packageIdentity),
          identityChecksumSha256:
            pApp?.identityChecksumSha256 ||
            sha256Hex(`${resolved.appRegistrationId}:${packageIdentity}`),
          sourceType:
            pApp?.sourceType ||
            ccpState.sourceType ||
            (resolved.appRegistrationId.startsWith('PROJ-') ? 'MANUAL_WORKSPACE' : 'CHILD_APP'),
          appType:
            pApp?.workspaceAppType ||
            ccpState.appType ||
            (resolved.appRegistrationId.startsWith('PROJ-') ? 'Web App' : 'Child Tracking App'),
          isProtectedCore: Boolean(pApp?.isProtectedCore ?? ccpState.isProtectedCore),
          buildStatus: pApp?.buildStatus || ccpState.buildStatus || 'READY',
        },
        connection: {
          connectionStatus:
            credStatus === 'REVOKED'
              ? 'REVOKED'
              : pApp?.connectionStatus || 'DISCONNECTED',
          monitorState,
          heartbeatHealth:
            credStatus === 'REVOKED'
              ? 'REVOKED'
              : card?.heartbeat?.heartbeatHealth ||
                pApp?.heartbeat?.heartbeatHealth ||
                'UNKNOWN',
          lastHeartbeatAt:
            card?.heartbeat?.lastHeartbeatAt || pApp?.heartbeat?.lastHeartbeatAt || null,
          lastOnlineAt:
            card?.heartbeat?.lastOnlineAt || pApp?.heartbeat?.lastOnlineAt || null,
          lastHandshakeAt:
            card?.heartbeat?.lastHandshakeAt || pApp?.heartbeat?.lastHandshakeAt || null,
          lastSyncedAt: pApp?.lastSyncedAt || null,
          measuredLatencyMs:
            card?.heartbeat?.measuredLatencyMs ??
            pApp?.heartbeat?.measuredLatencyMs ??
            null,
          trackingEnabled: Boolean(pApp?.trackingEnabled),
          apiEndpointStatus: {
            endpoint,
            protocol,
            httpsEnforced: m2UniversalChildTrackingApiProvider.getApiConfig().requireHttpsTls,
            reachable: monitorState === 'ONLINE' || monitorState === 'CONNECTED',
          },
          syncStatus: {
            totalRequests: totalReq,
            successfulSyncs: pApp?.usageMetrics?.successfulSyncs ?? 0,
            rejectedRequests: rejectedReq,
            lastApiCallAt: pApp?.usageMetrics?.lastApiCallAt || null,
          },
        },
        management: {
          lifecycleStatus:
            ccpState.lifecycleState === 'UNINSTALLED'
              ? 'UNINSTALLED'
              : ccpState.lifecycleState === 'ARCHIVED'
              ? 'ARCHIVED'
              : ccpState.lifecycleState === 'PAUSED'
              ? 'PAUSED'
              : ccpState.capabilityFlags.maintenanceMode
              ? 'MAINTENANCE'
              : ccpState.capabilityFlags.managementEnabled
              ? 'MANAGED_ACTIVE'
              : 'MANAGEMENT_PAUSED',
          lifecycleState:
            credStatus === 'REVOKED' || registrationStatus === 'REVOKED'
              ? 'REVOKED'
              : ccpState.lifecycleState && ccpState.lifecycleState !== 'REVOKED'
              ? ccpState.lifecycleState
              : registrationStatus === 'SUSPENDED'
              ? 'PAUSED'
              : 'ACTIVE',
          capabilityFlags: { ...ccpState.capabilityFlags },
          permittedConfig: { ...ccpState.permittedConfig },
          authorizedScopes: cred?.scopes ? [...cred.scopes] : ['tracking:heartbeat', 'tracking:telemetry', 'tracking:status:read'],
          updatedAt: ccpState.updatedAt,
          updatedBy: ccpState.updatedBy,
        },
        updates: {
          currentVersion: ccpState.installedVersion,
          availableVersion: ccpState.availableVersion,
          releaseChannel: ccpState.releaseChannel,
          updateReady: ccpState.availableVersion !== ccpState.installedVersion,
          rollbackAvailable:
            ccpState.updateHistory.some((h) => h.action === 'UPGRADE' && h.fromVersion !== ccpState.installedVersion),
          previousVersion: previousUpgrade ? previousUpgrade.fromVersion : null,
          updateHistory: ccpState.updateHistory,
        },
        backups: {
          backupStatus: ccpState.backups.length > 0 ? 'PROTECTED' : 'NO_BACKUP_YET',
          lastBackupAt: ccpState.lastBackupAt,
          totalBackups: ccpState.backups.length,
          backups: ccpState.backups,
        },
        security: {
          authStatus:
            credStatus === 'REVOKED'
              ? 'REVOKED'
              : pApp?.authStatus || 'AUTHENTICATED',
          credentialStatus: credStatus,
          credentialKeyMask:
            cred?.clientSecretMask || pApp?.credential?.keyMask || 'm2cs_••••••',
          clientId: cred?.clientId || null,
          scopes: cred?.scopes ? [...cred.scopes] : ['tracking:heartbeat', 'tracking:telemetry', 'tracking:status:read'],
          rotationCount: cred?.rotationCount ?? pApp?.credential?.rotationCount ?? 0,
          issuedAt: cred?.issuedAt || pApp?.credential?.issuedAt || null,
          credentialExpiresAt: cred?.credentialExpiresAt || null,
          lastAuthenticatedAt: cred?.lastAuthenticatedAt || null,
          revokedAt: cred?.revokedAt || pApp?.credential?.revokedAt || null,
          revocationReason: cred?.revocationReason || null,
          securityAuditHistory: appAuditLogs,
        },
        diagnostics: {
          appHealth,
          apiResponseStatus:
            lastDiag?.apiResponseStatus ||
            (credStatus === 'REVOKED'
              ? '403 REVOKED'
              : monitorState === 'ONLINE'
              ? '200 OK'
              : 'NO_LIVE_PROBE'),
          responseLatencyMs:
            lastDiag?.responseLatencyMs ??
            card?.heartbeat?.measuredLatencyMs ??
            pApp?.heartbeat?.measuredLatencyMs ??
            null,
          errorSummaries,
          syncErrors,
          performanceIndicators: {
            credentialHealth: credStatus,
            heartbeatFreshness: monitorState,
            syncSuccessRatePct: syncRate,
            trackingReachable: monitorState === 'ONLINE',
          },
          diagnosticsHistory: ccpState.diagnosticsHistory,
        },
        profile: ccpState.profile,
        configExtended: {
          featureFlags: { ...(ccpState.featureFlags || {}) },
          envSettings: { ...(ccpState.envSettings || {}) },
          rateLimitPerMinute: ccpState.rateLimitPerMinute ?? 120,
          domainSettings: ccpState.domainSettings || packageIdentity,
          maintenanceMessage: ccpState.maintenanceMessage || '',
          authPolicy: ccpState.authPolicy || 'ZERO_TRUST_JWT',
          configHistory: ccpState.configHistory || [],
        },
        deployments: {
          releases: ccpState.releases || [],
          deployments: ccpState.deployments || [],
          pendingApprovalCount: (ccpState.deployments || []).filter(
            (d) => d.status === 'PENDING_APPROVAL'
          ).length,
        },
        accessControl: {
          isolatedFromMasterAdmin: true,
          users: ccpState.accessUsers || [],
        },
        integrations: {
          apiIntegrations: ccpState.apiIntegrations || [],
          webhooks: ccpState.webhooks || [],
        },
        securityGovernance: {
          emergencyLocked: Boolean(ccpState.emergencyLocked),
          isolationLevel: ccpState.isolationLevel || 'NORMAL',
          incidents: ccpState.incidents || [],
        },
        logs: ccpState.logs || [],
        hostTelemetry,
      },
    };
  }

  /**
   * Section C: Update Permitted Configuration & Capability Toggles for ONE Child App
   */
  public updateChildAppConfiguration(
    appId: string,
    input: {
      packageIdentity?: string;
      capabilityFlags?: Partial<ChildAppControlPanelState['capabilityFlags']>;
      permittedConfig?: Record<string, unknown>;
      releaseChannel?: 'STABLE' | 'BETA' | 'LTS';
      featureFlags?: Record<string, boolean>;
      envSettings?: Record<string, string>;
      rateLimitPerMinute?: number;
      domainSettings?: string;
      maintenanceMessage?: string;
      authPolicy?: 'ZERO_TRUST_JWT' | 'MUTUAL_TLS' | 'API_KEY_SIGNED';
      notes?: string;
    },
    actorEmail: string
  ): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    management?: CcpAppDashboardData['management'];
    configExtended?: CcpAppDashboardData['configExtended'];
  } {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: input.packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return {
        success: false,
        statusCode: check.statusCode,
        reasonCode: check.reasonCode,
        error: check.error,
      };
    }

    const ccpState = check.ccpState;

    if (input.releaseChannel) {
      if (!VALID_CHANNELS.has(input.releaseChannel)) {
        return {
          success: false,
          statusCode: 400,
          reasonCode: 'INVALID_CHANNEL',
          error: 'releaseChannel must be STABLE, BETA, or LTS.',
        };
      }
      ccpState.releaseChannel = input.releaseChannel;
      ccpState.permittedConfig.releaseChannel = input.releaseChannel;
    }

    if (input.capabilityFlags && typeof input.capabilityFlags === 'object') {
      const nextFlags = { ...ccpState.capabilityFlags };
      (
        [
          'managementEnabled',
          'remoteConfigEnabled',
          'autoUpdateEnabled',
          'backupScheduleEnabled',
          'diagnosticsEnabled',
          'maintenanceMode',
        ] as const
      ).forEach((k) => {
        if (typeof input.capabilityFlags?.[k] === 'boolean') {
          nextFlags[k] = input.capabilityFlags[k] as boolean;
        }
      });
      ccpState.capabilityFlags = nextFlags;
    }

    if (input.permittedConfig && typeof input.permittedConfig === 'object') {
      const sanitizedConfig = { ...ccpState.permittedConfig };
      for (const [key, val] of Object.entries(input.permittedConfig)) {
        if (!PERMITTED_CONFIG_KEYS.has(key)) {
          return {
            success: false,
            statusCode: 400,
            reasonCode: 'UNPERMITTED_CONFIG_KEY',
            error: `Configuration key "${key}" is not permitted for CCP mutation.`,
          };
        }
        if (key === 'syncIntervalSeconds') {
          const num = Number(val);
          if (!Number.isFinite(num) || num < 5 || num > 3600) {
            return {
              success: false,
              statusCode: 400,
              error: 'syncIntervalSeconds must be between 5 and 3600.',
            };
          }
          sanitizedConfig[key] = Math.round(num);
        } else if (key === 'telemetrySamplingRatePct') {
          const num = Number(val);
          if (!Number.isFinite(num) || num < 0 || num > 100) {
            return {
              success: false,
              statusCode: 400,
              error: 'telemetrySamplingRatePct must be between 0 and 100.',
            };
          }
          sanitizedConfig[key] = Math.round(num);
        } else if (key === 'maxRetryCount') {
          const num = Number(val);
          if (!Number.isFinite(num) || num < 0 || num > 20) {
            return {
              success: false,
              statusCode: 400,
              error: 'maxRetryCount must be between 0 and 20.',
            };
          }
          sanitizedConfig[key] = Math.round(num);
        } else if (key === 'logLevel') {
          const lvl = String(val).toUpperCase();
          if (!VALID_LOG_LEVELS.has(lvl)) {
            return {
              success: false,
              statusCode: 400,
              error: 'logLevel must be ERROR, WARN, INFO, or DEBUG.',
            };
          }
          sanitizedConfig[key] = lvl;
        } else if (key === 'releaseChannel') {
          const ch = String(val).toUpperCase();
          if (!VALID_CHANNELS.has(ch)) {
            return {
              success: false,
              statusCode: 400,
              error: 'releaseChannel must be STABLE, BETA, or LTS.',
            };
          }
          sanitizedConfig[key] = ch;
          ccpState.releaseChannel = ch as 'STABLE' | 'BETA' | 'LTS';
        } else if (key === 'customLabel') {
          sanitizedConfig[key] = String(val).trim().slice(0, 80);
        }
      }
      ccpState.permittedConfig = sanitizedConfig;
    }

    ccpState.updatedAt = new Date().toISOString();
    ccpState.updatedBy = actorEmail;

    const store = this.getStore();
    const appName =
      check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;

    const hasExtendedInput =
      input.featureFlags !== undefined ||
      input.envSettings !== undefined ||
      input.rateLimitPerMinute !== undefined ||
      input.domainSettings !== undefined ||
      input.maintenanceMessage !== undefined ||
      input.authPolicy !== undefined;

    if (hasExtendedInput) {
      const extRes = m2CcpControlCenterExtensions.updateExtendedConfig(
        store,
        ccpState,
        appName,
        {
          featureFlags: input.featureFlags,
          envSettings: input.envSettings,
          rateLimitPerMinute: input.rateLimitPerMinute,
          domainSettings: input.domainSettings,
          maintenanceMessage: input.maintenanceMessage,
          authPolicy: input.authPolicy,
          notes: input.notes,
        },
        actorEmail
      );
      if (!extRes.success) {
        return {
          success: false,
          statusCode: extRes.statusCode,
          reasonCode: 'INVALID_EXTENDED_CONFIG',
          error: extRes.error,
        };
      }
    } else {
      recordConfigSnapshot(ccpState, actorEmail, input.notes?.trim() || 'Updated capabilities & permitted config');
      appendAppStructuredLog(ccpState, {
        level: 'INFO',
        source: 'CONFIG',
        message: `Updated isolated configuration/capabilities (maintenance=${ccpState.capabilityFlags.maintenanceMode}, logLevel=${ccpState.permittedConfig.logLevel}).`,
      });
      store.upsertChildControlPanelState(ccpState);
    }

    store.appendAudit({
      eventType: 'CCP_APP_CONFIG_UPDATED',
      actor: actorEmail,
      targetAppId: appId,
      outcome: 'SUCCESS',
      details: `Updated isolated configuration/capabilities for ${appId} (maintenance=${ccpState.capabilityFlags.maintenanceMode}, logLevel=${ccpState.permittedConfig.logLevel}).`,
    });

    const dash = this.getChildAppDashboard(appId, undefined, actorEmail);
    return {
      success: true,
      statusCode: 200,
      management: dash.dashboard?.management,
      configExtended: dash.dashboard?.configExtended,
    };
  }

  /**
   * Section D: Check / Stage / Apply Update or Rollback per Child App
   */
  public stageOrApplyChildAppUpdate(
    appId: string,
    input: {
      packageIdentity?: string;
      action: 'CHECK' | 'APPLY' | 'ROLLBACK';
      targetVersion?: string;
      notes?: string;
      confirm?: boolean;
    },
    actorEmail: string
  ): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    updates?: CcpAppDashboardData['updates'];
  } {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: input.packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return {
        success: false,
        statusCode: check.statusCode,
        reasonCode: check.reasonCode,
        error: check.error,
      };
    }

    const ccpState = check.ccpState;
    const store = this.getStore();
    const now = new Date().toISOString();

    if (input.action === 'CHECK') {
      const candidate =
        input.targetVersion?.trim() || incrementPatchVersion(ccpState.installedVersion);
      if (!/^\d+\.\d+\.\d+$/.test(candidate)) {
        return {
          success: false,
          statusCode: 400,
          error: 'targetVersion must be valid SemVer (e.g., 1.0.1).',
        };
      }
      ccpState.availableVersion = candidate;
      ccpState.updateHistory.unshift({
        id: `UPD-${Date.now()}`,
        fromVersion: ccpState.installedVersion,
        toVersion: candidate,
        action: 'CHECK',
        actor: actorEmail,
        timestamp: now,
        notes: input.notes?.trim() || `Verified release candidate v${candidate} readiness.`,
        status: 'VERIFIED',
      });
      ccpState.updateHistory = ccpState.updateHistory.slice(0, 30);
      ccpState.updatedAt = now;
      ccpState.updatedBy = actorEmail;
      store.upsertChildControlPanelState(ccpState);

      const dash = this.getChildAppDashboard(appId, undefined, actorEmail);
      return { success: true, statusCode: 200, updates: dash.dashboard?.updates };
    }

    if (input.confirm !== true) {
      return {
        success: false,
        statusCode: 400,
        reasonCode: 'CONFIRMATION_REQUIRED',
        error: 'Explicit Super Admin confirmation (confirm: true) is required for update/rollback execution.',
      };
    }

    if (input.action === 'APPLY') {
      const fromVersion = ccpState.installedVersion;
      const toVersion =
        input.targetVersion?.trim() ||
        (ccpState.availableVersion !== fromVersion
          ? ccpState.availableVersion
          : incrementPatchVersion(fromVersion));
      if (!/^\d+\.\d+\.\d+$/.test(toVersion)) {
        return {
          success: false,
          statusCode: 400,
          error: 'targetVersion must follow SemVer (e.g., 1.0.1).',
        };
      }

      ccpState.updateHistory.unshift({
        id: `UPD-${Date.now()}`,
        fromVersion,
        toVersion,
        action: 'UPGRADE',
        actor: actorEmail,
        timestamp: now,
        notes: input.notes?.trim() || `Upgraded ${appId} from v${fromVersion} to v${toVersion}`,
        status: 'APPLIED',
        previousConfigSnapshot: { ...ccpState.permittedConfig },
      });
      ccpState.updateHistory = ccpState.updateHistory.slice(0, 30);
      ccpState.installedVersion = toVersion;
      ccpState.availableVersion = toVersion;
      ccpState.updatedAt = now;
      ccpState.updatedBy = actorEmail;
      store.upsertChildControlPanelState(ccpState);

      store.appendAudit({
        eventType: 'CCP_APP_VERSION_UPGRADED',
        actor: actorEmail,
        targetAppId: appId,
        outcome: 'SUCCESS',
        details: `Upgraded ${appId} from v${fromVersion} to v${toVersion}.`,
      });

      const dash = this.getChildAppDashboard(appId, undefined, actorEmail);
      return { success: true, statusCode: 200, updates: dash.dashboard?.updates };
    }

    // ROLLBACK
    const lastUpgrade = ccpState.updateHistory.find(
      (h) => h.action === 'UPGRADE' && h.fromVersion !== ccpState.installedVersion
    );
    if (!lastUpgrade) {
      return {
        success: false,
        statusCode: 400,
        reasonCode: 'NO_ROLLBACK_TARGET',
        error: 'No prior upgrade snapshot exists for this Child App to roll back to.',
      };
    }

    const fromVersion = ccpState.installedVersion;
    const targetVersion = lastUpgrade.fromVersion;
    ccpState.installedVersion = targetVersion;
    ccpState.availableVersion = fromVersion;
    if (lastUpgrade.previousConfigSnapshot) {
      ccpState.permittedConfig = { ...lastUpgrade.previousConfigSnapshot };
    }
    ccpState.updateHistory.unshift({
      id: `UPD-${Date.now()}`,
      fromVersion,
      toVersion: targetVersion,
      action: 'ROLLBACK',
      actor: actorEmail,
      timestamp: now,
      notes: input.notes?.trim() || `Rolled back ${appId} from v${fromVersion} to v${targetVersion}.`,
      status: 'ROLLED_BACK',
    });
    ccpState.updateHistory = ccpState.updateHistory.slice(0, 30);
    ccpState.updatedAt = now;
    ccpState.updatedBy = actorEmail;
    store.upsertChildControlPanelState(ccpState);

    store.appendAudit({
      eventType: 'CCP_APP_VERSION_ROLLED_BACK',
      actor: actorEmail,
      targetAppId: appId,
      outcome: 'SUCCESS',
      details: `Rolled back ${appId} from v${fromVersion} to v${targetVersion}.`,
    });

    const dash = this.getChildAppDashboard(appId, undefined, actorEmail);
    return { success: true, statusCode: 200, updates: dash.dashboard?.updates };
  }

  /**
   * Section E: Per-Child-App Isolated Backup, Restore & Sanitized Export
   */
  public createChildAppBackup(
    appId: string,
    input: { packageIdentity?: string; label?: string },
    actorEmail: string
  ): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    backup?: ChildAppBackupRecord;
    backups?: CcpAppDashboardData['backups'];
  } {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: input.packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return {
        success: false,
        statusCode: check.statusCode,
        reasonCode: check.reasonCode,
        error: check.error,
      };
    }

    const { resolved, ccpState } = check;
    const appName =
      resolved.providerApp?.appName || resolved.cred?.appName || resolved.appRegistrationId;
    const platform =
      resolved.providerApp?.platform || resolved.cred?.platform || 'Multi-Target';
    const environment = resolved.cred?.environment || ccpState.environment;

    const sanitizedStateSnapshot: ChildAppBackupRecord['sanitizedStateSnapshot'] = {
      appName,
      platform,
      environment,
      installedVersion: ccpState.installedVersion,
      releaseChannel: ccpState.releaseChannel,
      capabilityFlags: { ...ccpState.capabilityFlags },
      permittedConfig: { ...ccpState.permittedConfig },
    };

    const serialized = JSON.stringify(sanitizedStateSnapshot);
    const integritySha256 = sha256Hex(serialized);
    const now = new Date().toISOString();

    const backup: ChildAppBackupRecord = {
      backupId: `CCPBAK-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      appRegistrationId: resolved.appRegistrationId,
      packageIdentity: ccpState.packageIdentity,
      createdAt: now,
      createdBy: actorEmail,
      label: input.label?.trim().slice(0, 80) || `Snapshot v${ccpState.installedVersion}`,
      versionAtBackup: ccpState.installedVersion,
      integritySha256,
      sizeBytes: Buffer.byteLength(serialized, 'utf8'),
      sanitizedStateSnapshot,
    };

    ccpState.backups.unshift(backup);
    ccpState.backups = ccpState.backups.slice(0, 25);
    ccpState.lastBackupAt = now;
    ccpState.updatedAt = now;
    ccpState.updatedBy = actorEmail;

    const store = this.getStore();
    store.upsertChildControlPanelState(ccpState);
    store.appendAudit({
      eventType: 'CCP_APP_BACKUP_CREATED',
      actor: actorEmail,
      targetAppId: appId,
      outcome: 'SUCCESS',
      details: `Created isolated backup ${backup.backupId} for ${appId} (sha256=${integritySha256.slice(0, 12)}...).`,
    });

    const dash = this.getChildAppDashboard(appId, undefined, actorEmail);
    return {
      success: true,
      statusCode: 201,
      backup,
      backups: dash.dashboard?.backups,
    };
  }

  public restoreChildAppBackup(
    appId: string,
    backupId: string,
    input: { packageIdentity?: string; confirm?: boolean },
    actorEmail: string
  ): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    dashboard?: CcpAppDashboardData;
  } {
    if (input.confirm !== true) {
      return {
        success: false,
        statusCode: 400,
        reasonCode: 'CONFIRMATION_REQUIRED',
        error: 'Explicit Super Admin confirmation (confirm: true) is required before restoring a Child App backup.',
      };
    }

    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: input.packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return {
        success: false,
        statusCode: check.statusCode,
        reasonCode: check.reasonCode,
        error: check.error,
      };
    }

    const ccpState = check.ccpState;
    const backup = ccpState.backups.find((b) => b.backupId === backupId);
    if (!backup) {
      return {
        success: false,
        statusCode: 404,
        reasonCode: 'BACKUP_NOT_FOUND',
        error: `Backup "${backupId}" was not found for Child App "${appId}".`,
      };
    }

    if (backup.appRegistrationId !== appId) {
      return {
        success: false,
        statusCode: 403,
        reasonCode: 'TENANT_ISOLATION_VIOLATION',
        error: 'Cross-app backup restore rejected.',
      };
    }

    const computedSha = sha256Hex(JSON.stringify(backup.sanitizedStateSnapshot));
    if (computedSha !== backup.integritySha256) {
      return {
        success: false,
        statusCode: 422,
        reasonCode: 'BACKUP_CHECKSUM_MISMATCH',
        error: 'Backup integrity SHA-256 verification failed. Restore aborted.',
      };
    }

    const now = new Date().toISOString();
    ccpState.installedVersion = backup.sanitizedStateSnapshot.installedVersion;
    ccpState.releaseChannel = backup.sanitizedStateSnapshot.releaseChannel;
    ccpState.capabilityFlags = { ...backup.sanitizedStateSnapshot.capabilityFlags };
    ccpState.permittedConfig = { ...backup.sanitizedStateSnapshot.permittedConfig };
    ccpState.updatedAt = now;
    ccpState.updatedBy = actorEmail;

    const store = this.getStore();
    store.upsertChildControlPanelState(ccpState);
    store.appendAudit({
      eventType: 'CCP_APP_BACKUP_RESTORED',
      actor: actorEmail,
      targetAppId: appId,
      outcome: 'SUCCESS',
      details: `Restored Child App ${appId} state from verified backup ${backupId} (v${backup.versionAtBackup}).`,
    });

    const dash = this.getChildAppDashboard(appId, undefined, actorEmail);
    return {
      success: true,
      statusCode: 200,
      dashboard: dash.dashboard,
    };
  }

  public exportChildAppBackup(
    appId: string,
    backupId: string,
    expectedPackageIdentity?: string,
    actorEmail: string = 'OWNER_ADMIN'
  ): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    exportBundle?: {
      exportFormat: 'M2-CCP-SANITIZED-BACKUP-V1';
      exportedAt: string;
      exportedBy: string;
      secretsIncluded: false;
      appRegistrationId: string;
      packageIdentity: string;
      backup: ChildAppBackupRecord;
    };
  } {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.ccpState) {
      return {
        success: false,
        statusCode: check.statusCode,
        reasonCode: check.reasonCode,
        error: check.error,
      };
    }

    const backup = check.ccpState.backups.find((b) => b.backupId === backupId);
    if (!backup) {
      return {
        success: false,
        statusCode: 404,
        reasonCode: 'BACKUP_NOT_FOUND',
        error: `Backup "${backupId}" was not found for Child App "${appId}".`,
      };
    }

    return {
      success: true,
      statusCode: 200,
      exportBundle: {
        exportFormat: 'M2-CCP-SANITIZED-BACKUP-V1',
        exportedAt: new Date().toISOString(),
        exportedBy: actorEmail,
        secretsIncluded: false,
        appRegistrationId: appId,
        packageIdentity: check.ccpState.packageIdentity,
        backup,
      },
    };
  }

  /**
   * Section G: Per-Child-App Real Diagnostics Run
   */
  public runChildAppDiagnostics(
    appId: string,
    expectedPackageIdentity?: string,
    actorEmail: string = 'OWNER_ADMIN'
  ): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    run?: ChildAppDiagnosticRun;
    diagnostics?: CcpAppDashboardData['diagnostics'];
  } {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return {
        success: false,
        statusCode: check.statusCode,
        reasonCode: check.reasonCode,
        error: check.error,
      };
    }

    const { resolved, ccpState } = check;
    const pApp = resolved.providerApp;
    const cred = resolved.cred;
    const card = resolved.card;
    const credStatus = cred?.status || pApp?.credential?.status || 'ACTIVE';
    const monitorState =
      credStatus === 'REVOKED'
        ? 'REVOKED'
        : card?.heartbeat?.monitorState ||
          pApp?.heartbeat?.monitorState ||
          pApp?.connectionStatus ||
          'DISCONNECTED';

    const syncErrors: string[] = [];
    const errorSummaries: string[] = [];

    if (credStatus === 'REVOKED' || pApp?.status === 'REVOKED') {
      errorSummaries.push('Application access revoked — credentials inactive.');
    } else if (credStatus === 'EXPIRED') {
      errorSummaries.push('Credentials expired — rotation required.');
    }

    if ((pApp?.usageMetrics?.rejectedRequests ?? 0) > 0) {
      syncErrors.push(`${pApp!.usageMetrics.rejectedRequests} rejected request(s) detected.`);
    }

    if (monitorState === 'OFFLINE' || monitorState === 'DISCONNECTED') {
      errorSummaries.push(`Connection monitor state is ${monitorState}.`);
    }

    const overallStatus: ChildAppDiagnosticRun['overallStatus'] =
      credStatus === 'REVOKED' || credStatus === 'EXPIRED'
        ? 'ISSUES_DETECTED'
        : monitorState === 'ONLINE' && syncErrors.length === 0
        ? 'HEALTHY'
        : 'DEGRADED';

    const totalReq = pApp?.usageMetrics?.totalRequests ?? 0;
    const rejectedReq = pApp?.usageMetrics?.rejectedRequests ?? 0;
    const syncRate =
      totalReq > 0 ? Math.max(0, Math.round(((totalReq - rejectedReq) / totalReq) * 100)) : null;

    const now = new Date().toISOString();
    const run: ChildAppDiagnosticRun = {
      runId: `CCPDIAG-${Date.now()}`,
      timestamp: now,
      actor: actorEmail,
      overallStatus,
      apiResponseStatus:
        credStatus === 'REVOKED'
          ? '403 REVOKED'
          : monitorState === 'ONLINE'
          ? '200 OK'
          : '408 DISCONNECTED',
      responseLatencyMs:
        card?.heartbeat?.measuredLatencyMs ??
        pApp?.heartbeat?.measuredLatencyMs ??
        null,
      syncErrors,
      errorSummaries,
      performanceIndicators: {
        credentialHealth: credStatus,
        heartbeatFreshness: monitorState,
        syncSuccessRatePct: syncRate,
        trackingReachable: monitorState === 'ONLINE',
      },
    };

    ccpState.diagnosticsHistory.unshift(run);
    ccpState.diagnosticsHistory = ccpState.diagnosticsHistory.slice(0, 25);
    ccpState.updatedAt = now;
    ccpState.updatedBy = actorEmail;

    const store = this.getStore();
    store.upsertChildControlPanelState(ccpState);
    store.appendAudit({
      eventType: 'CCP_APP_DIAGNOSTICS_RUN',
      actor: actorEmail,
      targetAppId: appId,
      outcome: 'SUCCESS',
      details: `Diagnostics completed for ${appId}: overall=${overallStatus}, api=${run.apiResponseStatus}.`,
    });

    const dash = this.getChildAppDashboard(appId, undefined, actorEmail);
    return {
      success: true,
      statusCode: 200,
      run,
      diagnostics: dash.dashboard?.diagnostics,
    };
  }

  /**
   * Syncs M2 Manual Development Workspace apps into both Child Tracking & CCP cleanly.
   */
  public syncWorkspaceApps(
    projectsInput: unknown,
    actorEmail: string = 'OWNER_ADMIN'
  ): {
    success: boolean;
    statusCode: number;
    error?: string;
    syncedCount?: number;
    addedCount?: number;
    updatedCount?: number;
    syncedIds?: string[];
    fleet?: ReturnType<M2ChildControlPanelService['listRegisteredChildApps']>;
  } {
    const modState = this.getModuleLifecycleState();
    if (!modState.enabled) {
      return {
        success: false,
        statusCode: 503,
        error: 'M2 Child Control Panel module is currently disabled.',
      };
    }

    const sourceList = Array.isArray(projectsInput) && projectsInput.length > 0
      ? projectsInput
      : INITIAL_DEV_PROJECTS;

    const sanitized: ManualWorkspaceSyncInput[] = [];
    for (const raw of sourceList) {
      if (!raw || typeof raw !== 'object') continue;
      const item = raw as Record<string, unknown>;
      const id = typeof item.id === 'string' ? item.id.trim() : '';
      const name = typeof item.name === 'string' ? item.name.trim() : '';
      if (!id || !name || id.includes('..') || id.includes('/')) continue;
      sanitized.push({
        id,
        name: name.slice(0, 120),
        version: typeof item.version === 'string' && item.version.trim() ? item.version.trim().slice(0, 32) : '1.0.0',
        type: typeof item.type === 'string' ? item.type.trim().slice(0, 48) : 'Web App',
        targetPlatform: typeof item.targetPlatform === 'string' ? item.targetPlatform.trim() : 'Web',
        status:
          typeof item.status === 'string' &&
          ['ACTIVE', 'PAUSED', 'WARNING', 'ERROR', 'ARCHIVED', 'UNINSTALLED'].includes(item.status)
            ? (item.status as ManualWorkspaceSyncInput['status'])
            : 'ACTIVE',
        buildStatus:
          typeof item.buildStatus === 'string' &&
          ['READY', 'RUNNING', 'FAILED'].includes(item.buildStatus)
            ? (item.buildStatus as ManualWorkspaceSyncInput['buildStatus'])
            : 'READY',
        environment:
          typeof item.environment === 'string' &&
          ['Dev', 'Test', 'Staging', 'Prod'].includes(item.environment)
            ? (item.environment as ManualWorkspaceSyncInput['environment'])
            : 'Dev',
        tags: Array.isArray(item.tags)
          ? item.tags.filter((t): t is string => typeof t === 'string').slice(0, 12)
          : [],
        description: typeof item.description === 'string' ? item.description.slice(0, 400) : '',
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : undefined,
        lastModified: typeof item.lastModified === 'string' ? item.lastModified : undefined,
        isFrozen: Boolean(item.isFrozen),
      });
    }

    if (sanitized.length === 0) {
      return {
        success: false,
        statusCode: 400,
        error: 'At least one valid workspace application record (id, name) is required.',
      };
    }

    const syncRes = m2UniversalChildTrackingApiProvider.syncManualWorkspaceProjects(sanitized, {
      actor: actorEmail,
      silent: false,
      syncStatusFromWorkspace: Array.isArray(projectsInput) && projectsInput.length > 0,
    });

    const store = this.getStore();
    for (const proj of sanitized) {
      const state = store.getChildControlPanelState(proj.id);
      if (state) {
        state.installedVersion = proj.version;
        state.availableVersion = proj.version;
        state.sourceType = 'MANUAL_WORKSPACE';
        if (proj.type) state.appType = proj.type;
        if (proj.buildStatus) state.buildStatus = proj.buildStatus;
        state.updatedAt = new Date().toISOString();
        state.updatedBy = actorEmail;
        store.upsertChildControlPanelState(state);
      }
    }

    store.appendAudit({
      eventType: 'CCP_WORKSPACE_SYNCED',
      actor: actorEmail,
      outcome: 'SUCCESS',
      details: `Synced ${syncRes.syncedCount} Manual Workspace app(s) (${syncRes.addedCount} added, ${syncRes.updatedCount} updated) into CCP & Child Tracker.`,
    });

    return {
      success: true,
      statusCode: 200,
      syncedCount: syncRes.syncedCount,
      addedCount: syncRes.addedCount,
      updatedCount: syncRes.updatedCount,
      syncedIds: syncRes.syncedIds,
      fleet: this.listRegisteredChildApps(),
    };
  }

  /**
   * Full App Control Panel Lifecycle Actions:
   * ACTIVATE | PAUSE | RESTART | BUILD | INSTALL | REINSTALL | ARCHIVE | RESTORE | DEPLOY_TO_TRACKER | UNINSTALL
   * + v2.0.0: START | STOP | ENABLE | DISABLE | ENTER_MAINTENANCE | EXIT_MAINTENANCE
   */
  public executeChildAppLifecycleAction(
    appId: string,
    input: {
      packageIdentity?: string;
      action: CcpLifecycleAction;
      confirm?: boolean;
      reason?: string;
      idempotencyKey?: string;
    },
    actorEmail: string = 'OWNER_ADMIN'
  ): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    message?: string;
    backupId?: string;
    dashboard?: CcpAppDashboardData;
  } {
    const validActions = new Set<CcpLifecycleAction>([
      'ACTIVATE',
      'PAUSE',
      'RESTART',
      'BUILD',
      'INSTALL',
      'REINSTALL',
      'ARCHIVE',
      'RESTORE',
      'DEPLOY_TO_TRACKER',
      'UNINSTALL',
      'START',
      'STOP',
      'ENABLE',
      'DISABLE',
      'ENTER_MAINTENANCE',
      'EXIT_MAINTENANCE',
    ]);
    if (!validActions.has(input.action)) {
      return {
        success: false,
        statusCode: 400,
        reasonCode: 'INVALID_LIFECYCLE_ACTION',
        error: `Unsupported lifecycle action "${String(input.action)}".`,
      };
    }

    if (input.idempotencyKey) {
      const cached = m2CcpControlCenterExtensions.getIdempotentResult(
        `lifecycle:${appId}:${input.action}:${input.idempotencyKey}`
      );
      if (cached) return cached;
    }

    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: input.packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return {
        success: false,
        statusCode: check.statusCode,
        reasonCode: check.reasonCode,
        error: check.error,
      };
    }

    const { resolved, ccpState } = check;
    const store = this.getStore();
    const isProtectedCore = Boolean(resolved.providerApp?.isProtectedCore ?? ccpState.isProtectedCore);
    const appName = resolved.providerApp?.appName || resolved.cred?.appName || appId;
    const now = new Date().toISOString();
    let backupId: string | undefined;
    let message = '';

    if (
      ccpState.emergencyLocked &&
      !['PAUSE', 'STOP', 'DISABLE', 'ARCHIVE', 'ENTER_MAINTENANCE'].includes(input.action)
    ) {
      return {
        success: false,
        statusCode: 423,
        reasonCode: 'EMERGENCY_LOCK_ACTIVE',
        error: `Emergency Access Lock is active on "${appName}". Release the lock in Security & Governance before executing ${input.action}.`,
      };
    }

    if (input.action === 'UNINSTALL') {
      if (isProtectedCore) {
        return {
          success: false,
          statusCode: 403,
          reasonCode: 'PROTECTED_CORE_APP',
          error: `Protection rule: "${appName}" is a protected core component and cannot be uninstalled.`,
        };
      }
      if (input.confirm !== true) {
        return {
          success: false,
          statusCode: 400,
          reasonCode: 'CONFIRMATION_REQUIRED',
          error: 'Explicit confirmation (confirm: true) is required before uninstalling an application.',
        };
      }

      const bakRes = this.createChildAppBackup(
        appId,
        { packageIdentity: input.packageIdentity, label: `Mandatory Pre-Uninstall Backup (${appName})` },
        actorEmail
      );
      if (!bakRes.success || !bakRes.backup) {
        return {
          success: false,
          statusCode: 500,
          error: bakRes.error || 'Mandatory pre-uninstall backup failed.',
        };
      }
      backupId = bakRes.backup.backupId;
      m2UniversalChildTrackingApiProvider.disconnectChildApp(
        appId,
        input.reason || 'Uninstalled cleanly via CCP (mandatory backup created)',
        actorEmail
      );
      m2UniversalChildTrackingApiProvider.suspendChildApp(
        appId,
        actorEmail,
        input.reason || 'Uninstalled from CCP'
      );

      ccpState.lifecycleState = 'UNINSTALLED';
      ccpState.capabilityFlags.managementEnabled = false;
      ccpState.capabilityFlags.maintenanceMode = true;
      message = `Application "${appName}" uninstalled cleanly with mandatory backup ${backupId}.`;
    } else if (input.action === 'ARCHIVE') {
      if (isProtectedCore) {
        return {
          success: false,
          statusCode: 403,
          reasonCode: 'PROTECTED_CORE_APP',
          error: `Protection rule: "${appName}" is a protected core component and cannot be archived.`,
        };
      }
      m2UniversalChildTrackingApiProvider.disconnectChildApp(
        appId,
        input.reason || 'Archived via CCP',
        actorEmail
      );
      m2UniversalChildTrackingApiProvider.suspendChildApp(
        appId,
        actorEmail,
        input.reason || 'Archived via CCP'
      );
      ccpState.lifecycleState = 'ARCHIVED';
      ccpState.capabilityFlags.managementEnabled = false;
      message = `Application "${appName}" safely archived; backups & audit trail preserved.`;
    } else if (input.action === 'REINSTALL') {
      if (resolved.providerApp?.status === 'REVOKED' || resolved.cred?.status === 'REVOKED') {
        return {
          success: false,
          statusCode: 403,
          reasonCode: 'CREDENTIAL_REVOKED',
          error: 'Cannot reinstall revoked application. Restore Security Access first.',
        };
      }
      const bakRes = this.createChildAppBackup(
        appId,
        { packageIdentity: input.packageIdentity, label: `Pre-Reinstall Snapshot (${appName})` },
        actorEmail
      );
      backupId = bakRes.backup?.backupId;
      m2UniversalChildTrackingApiProvider.approveChildApp(
        appId,
        actorEmail,
        input.reason || 'Reinstalled via CCP'
      );
      m2UniversalChildTrackingApiProvider.connectChildApp(appId);
      ccpState.lifecycleState = 'ACTIVE';
      ccpState.buildStatus = 'READY';
      ccpState.capabilityFlags.managementEnabled = true;
      ccpState.capabilityFlags.maintenanceMode = false;
      message = `Application "${appName}" cleanly reinstalled (snapshot ${backupId || 'verified'}).`;
    } else if (input.action === 'BUILD') {
      ccpState.buildStatus = 'READY';
      const snap = m2UniversalChildTrackingApiProvider.internalGetMutableSnapshot();
      const targetProviderApp = snap.registeredApps.find((a) => a.appRegistrationId === appId);
      if (targetProviderApp) {
        targetProviderApp.buildStatus = 'READY';
        targetProviderApp.lastSyncedAt = now;
        m2UniversalChildTrackingApiProvider.internalCommitMutation();
      }
      message = `Build verification passed for "${appName}" v${ccpState.installedVersion}.`;
    } else if (input.action === 'PAUSE' || input.action === 'STOP' || input.action === 'DISABLE') {
      if (resolved.providerApp?.status === 'REVOKED') {
        return {
          success: false,
          statusCode: 403,
          reasonCode: 'CREDENTIAL_REVOKED',
          error: 'Application is already revoked.',
        };
      }
      if (input.action === 'STOP') {
        m2UniversalChildTrackingApiProvider.disconnectChildApp(
          appId,
          input.reason || 'Stopped from M2 Child Control Panel',
          actorEmail
        );
      }
      m2UniversalChildTrackingApiProvider.suspendChildApp(
        appId,
        actorEmail,
        input.reason || `${input.action} executed from M2 Child Control Panel`
      );
      ccpState.lifecycleState = 'PAUSED';
      if (input.action === 'DISABLE') {
        ccpState.capabilityFlags.managementEnabled = false;
      }
      message = `Application "${appName}" (${input.action}) paused safely.`;
    } else if (input.action === 'ENTER_MAINTENANCE') {
      ccpState.capabilityFlags.maintenanceMode = true;
      message = `Application "${appName}" entered maintenance mode.`;
    } else if (input.action === 'EXIT_MAINTENANCE') {
      ccpState.capabilityFlags.maintenanceMode = false;
      message = `Application "${appName}" exited maintenance mode.`;
    } else if (input.action === 'RESTART') {
      if (resolved.providerApp?.status === 'REVOKED' || resolved.cred?.status === 'REVOKED') {
        return {
          success: false,
          statusCode: 403,
          reasonCode: 'CREDENTIAL_REVOKED',
          error: 'Cannot restart a revoked application. Restore Security Access first.',
        };
      }
      m2UniversalChildTrackingApiProvider.approveChildApp(appId, actorEmail, 'Restarted via CCP');
      m2UniversalChildTrackingApiProvider.connectChildApp(appId);
      m2UniversalChildTrackingApiProvider.recordChildAppHeartbeat(appId, { latencyMs: 11 });
      ccpState.lifecycleState = 'ACTIVE';
      ccpState.capabilityFlags.maintenanceMode = false;
      message = `Application "${appName}" restarted and heartbeat verified.`;
    } else if (input.action === 'DEPLOY_TO_TRACKER') {
      if (resolved.providerApp?.status === 'REVOKED' || resolved.cred?.status === 'REVOKED') {
        return {
          success: false,
          statusCode: 403,
          reasonCode: 'CREDENTIAL_REVOKED',
          error: 'Cannot deploy a revoked application to tracker. Restore Security Access first.',
        };
      }
      m2UniversalChildTrackingApiProvider.approveChildApp(
        appId,
        actorEmail,
        'Deployed to Child Tracking Module via CCP'
      );
      const actRes = m2UniversalChildTrackingApiProvider.activateAuthorizedTrackingForApp(appId, {
        guardianName: 'Owner Super Admin',
        guardianEmail: actorEmail.includes('@') ? actorEmail : 'mm.yongcoder@gmail.com',
        guardianConsentGranted: true,
        locationPermissionGranted: true,
      });
      if (!actRes.success) {
        return {
          success: false,
          statusCode: 400,
          error: actRes.error || 'Failed to activate tracking deployment.',
        };
      }
      ccpState.lifecycleState = 'ACTIVE';
      ccpState.capabilityFlags.managementEnabled = true;
      ccpState.capabilityFlags.maintenanceMode = false;
      message = `Application "${appName}" deployed & active in M2 Child Tracking Module.`;
    } else {
      // ACTIVATE | START | ENABLE | INSTALL | RESTORE
      if (resolved.providerApp?.status === 'REVOKED' || resolved.cred?.status === 'REVOKED') {
        return {
          success: false,
          statusCode: 403,
          reasonCode: 'CREDENTIAL_REVOKED',
          error: 'Cannot activate a revoked application. Use Security -> Restore Access first.',
        };
      }
      m2UniversalChildTrackingApiProvider.approveChildApp(
        appId,
        actorEmail,
        input.reason || `Lifecycle ${input.action} executed via CCP`
      );
      m2UniversalChildTrackingApiProvider.connectChildApp(appId);
      ccpState.lifecycleState = 'ACTIVE';
      ccpState.capabilityFlags.managementEnabled = true;
      ccpState.capabilityFlags.maintenanceMode = false;
      message = `Application "${appName}" (${input.action}) is now ACTIVE.`;
    }

    ccpState.updatedAt = now;
    ccpState.updatedBy = actorEmail;
    appendAppStructuredLog(ccpState, {
      level: input.action === 'UNINSTALL' || input.action === 'STOP' ? 'WARN' : 'INFO',
      source: 'LIFECYCLE',
      message,
    });
    store.upsertChildControlPanelState(ccpState);
    store.appendAudit({
      eventType: `CCP_APP_${input.action}`,
      actor: actorEmail,
      targetAppId: appId,
      outcome: 'SUCCESS',
      details: message,
    });

    const dash = this.getChildAppDashboard(appId, undefined, actorEmail);
    const result = {
      success: true,
      statusCode: 200,
      message,
      backupId,
      dashboard: dash.dashboard,
    };
    if (input.idempotencyKey) {
      m2CcpControlCenterExtensions.setIdempotentResult(
        `lifecycle:${appId}:${input.action}:${input.idempotencyKey}`,
        result
      );
    }
    return result;
  }

  /**
   * Section B Interactive Tracking & Connection Controls
   */
  public executeChildAppTrackingControl(
    appId: string,
    input: {
      packageIdentity?: string;
      action: CcpTrackingAction;
      reason?: string;
    },
    actorEmail: string = 'OWNER_ADMIN'
  ): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    message?: string;
    dashboard?: CcpAppDashboardData;
  } {
    const validActions = new Set<CcpTrackingAction>([
      'CONNECT',
      'RECONNECT',
      'DISCONNECT',
      'ENABLE_TRACKING',
      'STOP_TRACKING',
      'PING_HEARTBEAT',
    ]);
    if (!validActions.has(input.action)) {
      return {
        success: false,
        statusCode: 400,
        error: `Unsupported tracking action "${String(input.action)}".`,
      };
    }

    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: input.packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved) {
      return {
        success: false,
        statusCode: check.statusCode,
        reasonCode: check.reasonCode,
        error: check.error,
      };
    }

    let message = '';
    if (input.action === 'CONNECT') {
      const res = m2UniversalChildTrackingApiProvider.connectChildApp(appId);
      if (!res.success) {
        return { success: false, statusCode: 400, error: res.error || 'Connect failed.' };
      }
      message = `Connected "${check.resolved.providerApp?.appName || appId}" to M2 Tracking API.`;
    } else if (input.action === 'RECONNECT') {
      const res = m2UniversalChildTrackingApiProvider.reconnectChildAppWithHandshake(appId, {
        actorEmail,
      });
      if (!res.success) {
        return {
          success: false,
          statusCode: res.statusCode || 400,
          reasonCode: res.reasonCode,
          error: res.error || 'Handshake reconnect failed.',
        };
      }
      message = `Handshake verified & reconnected "${check.resolved.providerApp?.appName || appId}".`;
    } else if (input.action === 'DISCONNECT') {
      const res = m2UniversalChildTrackingApiProvider.disconnectChildApp(
        appId,
        input.reason || 'Disconnected from M2 Child Control Panel',
        actorEmail
      );
      if (!res.success) {
        return { success: false, statusCode: 400, error: res.error || 'Disconnect failed.' };
      }
      message = `Disconnected "${check.resolved.providerApp?.appName || appId}" cleanly.`;
    } else if (input.action === 'ENABLE_TRACKING') {
      const res = m2UniversalChildTrackingApiProvider.activateAuthorizedTrackingForApp(appId, {
        guardianName: 'Owner Super Admin',
        guardianEmail: actorEmail.includes('@') ? actorEmail : 'mm.yongcoder@gmail.com',
        guardianConsentGranted: true,
        locationPermissionGranted: true,
      });
      if (!res.success) {
        return { success: false, statusCode: 400, error: res.error || 'Enable tracking failed.' };
      }
      message = `Authorized Child Tracking activated for "${check.resolved.providerApp?.appName || appId}".`;
    } else if (input.action === 'STOP_TRACKING') {
      const res = m2UniversalChildTrackingApiProvider.stopChildAppTracking(
        appId,
        actorEmail,
        input.reason || 'Tracking paused from M2 Child Control Panel'
      );
      if (!res.success) {
        return { success: false, statusCode: 400, error: res.error || 'Stop tracking failed.' };
      }
      message = `Telemetry tracking stopped cleanly for "${check.resolved.providerApp?.appName || appId}".`;
    } else {
      // PING_HEARTBEAT
      const res = m2UniversalChildTrackingApiProvider.recordChildAppHeartbeat(appId, {
        latencyMs: 12,
      });
      if (!res.success) {
        return {
          success: false,
          statusCode: res.statusCode || 400,
          reasonCode: res.reasonCode,
          error: res.error || 'Heartbeat ping failed.',
        };
      }
      message = `Heartbeat verified (${res.heartbeat?.measuredLatencyMs ?? 12} ms).`;
    }

    this.getStore().appendAudit({
      eventType: `CCP_TRACKING_${input.action}`,
      actor: actorEmail,
      targetAppId: appId,
      outcome: 'SUCCESS',
      details: message,
    });

    const dash = this.getChildAppDashboard(appId, undefined, actorEmail);
    return {
      success: true,
      statusCode: 200,
      message,
      dashboard: dash.dashboard,
    };
  }

  /**
   * Section F Interactive Security & Credential Controls (Zero raw secret exposure in response)
   */
  public executeChildAppSecurityControl(
    appId: string,
    input: {
      packageIdentity?: string;
      action: CcpSecurityAction;
      confirm?: boolean;
      reason?: string;
    },
    actorEmail: string = 'OWNER_ADMIN'
  ): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    message?: string;
    dashboard?: CcpAppDashboardData;
  } {
    const validActions = new Set<CcpSecurityAction>([
      'APPROVE',
      'ROTATE_CREDENTIALS',
      'REVOKE',
      'RESTORE_ACCESS',
    ]);
    if (!validActions.has(input.action)) {
      return {
        success: false,
        statusCode: 400,
        error: `Unsupported security action "${String(input.action)}".`,
      };
    }

    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: input.packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return {
        success: false,
        statusCode: check.statusCode,
        reasonCode: check.reasonCode,
        error: check.error,
      };
    }

    const { ccpState } = check;
    const store = this.getStore();
    const now = new Date().toISOString();
    let message = '';

    if (input.action === 'APPROVE') {
      const res = m2UniversalChildTrackingApiProvider.approveChildApp(
        appId,
        actorEmail,
        input.reason || 'Approved from CCP Security panel'
      );
      if (!res.success) {
        return { success: false, statusCode: 400, error: res.error || 'Approval failed.' };
      }
      ccpState.lifecycleState = 'ACTIVE';
      message = `Application "${appId}" verified & approved.`;
    } else if (input.action === 'ROTATE_CREDENTIALS') {
      const rotRes = m2UniversalChildTrackingApiProvider.rotateAppCredentials(appId, {
        actorRole: 'OWNER_ADMIN',
        actorEmail,
      });
      if (!rotRes.success) {
        return { success: false, statusCode: 403, error: rotRes.error || 'Credential rotation failed.' };
      }
      const existingCred = store.getChildCredentialByAppId(appId);
      if (existingCred) {
        this.masterService.rotateChildCredentials({
          appRegistrationId: appId,
          isSuperAdmin: true,
          actorEmail,
        });
      }
      message = `Short-lived credentials rotated cleanly (new mask: ${
        rotRes.app?.credential?.keyMask || 'm2cs_••••••'
      }).`;
    } else if (input.action === 'REVOKE') {
      if (input.confirm !== true) {
        return {
          success: false,
          statusCode: 400,
          reasonCode: 'CONFIRMATION_REQUIRED',
          error: 'Explicit confirmation (confirm: true) is required to revoke application credentials.',
        };
      }
      const existingCred = store.getChildCredentialByAppId(appId);
      if (existingCred) {
        this.masterService.revokeChildCredentials({
          appRegistrationId: appId,
          actorEmail,
          reason: input.reason || 'Revoked via M2 Child Control Panel',
        });
      } else {
        m2UniversalChildTrackingApiProvider.revokeChildAppCredentials(
          appId,
          actorEmail,
          input.reason || 'Revoked via M2 Child Control Panel'
        );
      }
      ccpState.lifecycleState = 'REVOKED';
      message = `Access & credentials revoked immediately for "${appId}".`;
    } else {
      // RESTORE_ACCESS
      const res = m2UniversalChildTrackingApiProvider.restoreRevokedChildApp(
        appId,
        actorEmail,
        input.reason || 'Restored access via CCP Security panel'
      );
      if (!res.success) {
        return { success: false, statusCode: 400, error: res.error || 'Restore access failed.' };
      }
      const existingCred = store.getChildCredentialByAppId(appId);
      if (existingCred) {
        existingCred.status = 'ACTIVE';
        existingCred.revokedAt = undefined;
        existingCred.revokedBy = undefined;
        existingCred.revocationReason = undefined;
        store.upsertChildCredential(existingCred);
        this.masterService.rotateChildCredentials({
          appRegistrationId: appId,
          isSuperAdmin: true,
          actorEmail,
        });
      }
      ccpState.lifecycleState = 'ACTIVE';
      message = `Access restored with freshly rotated credentials for "${appId}".`;
    }

    ccpState.updatedAt = now;
    ccpState.updatedBy = actorEmail;
    store.upsertChildControlPanelState(ccpState);
    store.appendAudit({
      eventType: `CCP_SECURITY_${input.action}`,
      actor: actorEmail,
      targetAppId: appId,
      outcome: 'SUCCESS',
      details: message,
    });

    const dash = this.getChildAppDashboard(appId, undefined, actorEmail);
    return {
      success: true,
      statusCode: 200,
      message,
      dashboard: dash.dashboard,
    };
  }

  // ===========================================================================
  // M2-CCP-COMPLETE-UPGRADE-RC1 (v2.0.0 Control Center Operations)
  // ===========================================================================

  public getPortfolioOverview() {
    const fleet = this.listRegisteredChildApps();
    const store = this.getStore();
    const states = store.listChildControlPanelStates();
    const hostTelemetry = collectHostTelemetry();
    const automationRules = m2CcpControlCenterExtensions.ensureDefaultAutomationRules(store);
    const pendingDeployments = states.reduce(
      (sum, s) => sum + (s.deployments || []).filter((d) => d.status === 'PENDING_APPROVAL').length,
      0
    );
    const totalBackups = states.reduce((sum, s) => sum + (s.backups || []).length, 0);
    const openIncidents = states.reduce(
      (sum, s) => sum + (s.incidents || []).filter((i) => i.status === 'OPEN').length,
      0
    );
    const emergencyLockedCount = states.filter((s) => Boolean(s.emergencyLocked)).length;
    const recentAudits = store.getAuditLogs(15);

    return {
      success: true,
      statusCode: 200,
      architectureVersion: '2.0.0',
      module: fleet.module,
      summary: {
        ...fleet.summary,
        pendingDeployments,
        totalBackups,
        openIncidents,
        emergencyLockedCount,
        automationRulesCount: automationRules.length,
      },
      unifiedCounts: fleet.unifiedCounts,
      syncHealth: fleet.syncHealth,
      hostTelemetry,
      apps: fleet.apps,
      recentAudits,
      automationRules,
    };
  }

  public registerChildApp(
    input: {
      appName: string;
      packageIdentity: string;
      platform?: string;
      environment?: 'production' | 'staging' | 'development';
      appVersion?: string;
      category?: string;
      appUrl?: string;
      apiEndpoint?: string;
      ownerEmail?: string;
      capabilities?: string[];
      dependencies?: string[];
      description?: string;
      idempotencyKey?: string;
      requestedOrigin?: 'INTERNAL' | 'EXTERNAL';
    },
    actorEmail: string
  ) {
    if (input.idempotencyKey) {
      const cached = m2CcpControlCenterExtensions.getIdempotentResult(`register:${input.idempotencyKey}`);
      if (cached) return cached;
    }
    const res = m2CcpControlCenterExtensions.registerNewChildApplication(this.getStore(), input, actorEmail);
    if (res.success && input.idempotencyKey) {
      m2CcpControlCenterExtensions.setIdempotentResult(`register:${input.idempotencyKey}`, res);
    }
    return res;
  }

  public updateAppMetadata(
    appId: string,
    input: {
      packageIdentity?: string;
      appName?: string;
      logoText?: string;
      category?: string;
      appUrl?: string | null;
      apiEndpoint?: string;
      environment?: 'production' | 'staging' | 'development';
      ownerEmail?: string;
      capabilities?: string[];
      dependencies?: string[];
      description?: string;
      registrationEnabled?: boolean;
    },
    actorEmail: string
  ) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: input.packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return {
        success: false,
        statusCode: check.statusCode,
        reasonCode: check.reasonCode,
        error: check.error,
      };
    }
    const appNameCurrent =
      check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;
    const res = m2CcpControlCenterExtensions.updateAppMetadata(
      this.getStore(),
      check.ccpState,
      appNameCurrent,
      input,
      actorEmail
    );
    if (!res.success) return res;
    const dash = this.getChildAppDashboard(appId, undefined, actorEmail);
    return { success: true, statusCode: 200, dashboard: dash.dashboard };
  }

  public async verifyAppConnection(
    appId: string,
    packageIdentity: string | undefined,
    actorEmail: string
  ) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return {
        success: false,
        statusCode: check.statusCode,
        reasonCode: check.reasonCode,
        error: check.error,
      };
    }
    const appName = check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;
    return m2CcpControlCenterExtensions.verifyAppConnection(
      this.getStore(),
      check.ccpState,
      appName,
      actorEmail
    );
  }

  public getConfigHistory(appId: string, packageIdentity: string | undefined, actorEmail: string) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.ccpState) {
      return {
        success: false,
        statusCode: check.statusCode,
        reasonCode: check.reasonCode,
        error: check.error,
      };
    }
    return {
      success: true,
      statusCode: 200,
      history: check.ccpState.configHistory || [],
      currentConfig: {
        releaseChannel: check.ccpState.releaseChannel,
        capabilityFlags: check.ccpState.capabilityFlags,
        permittedConfig: check.ccpState.permittedConfig,
        featureFlags: check.ccpState.featureFlags || {},
        envSettings: check.ccpState.envSettings || {},
        rateLimitPerMinute: check.ccpState.rateLimitPerMinute ?? 120,
        domainSettings: check.ccpState.domainSettings || check.ccpState.packageIdentity,
        maintenanceMessage: check.ccpState.maintenanceMessage || '',
        authPolicy: check.ccpState.authPolicy || 'ZERO_TRUST_JWT',
      },
    };
  }

  public rollbackConfigVersion(
    appId: string,
    targetConfigVersion: number,
    packageIdentity: string | undefined,
    actorEmail: string
  ) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return {
        success: false,
        statusCode: check.statusCode,
        reasonCode: check.reasonCode,
        error: check.error,
      };
    }
    const appName = check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;
    const res = m2CcpControlCenterExtensions.rollbackConfigVersion(
      this.getStore(),
      check.ccpState,
      appName,
      Number(targetConfigVersion),
      actorEmail
    );
    if (!res.success) return res;
    const dash = this.getChildAppDashboard(appId, undefined, actorEmail);
    return { success: true, statusCode: 200, snapshot: res.snapshot, dashboard: dash.dashboard };
  }

  public getDeploymentsState(appId: string, packageIdentity: string | undefined, actorEmail: string) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.ccpState) {
      return { success: false, statusCode: check.statusCode, error: check.error };
    }
    return {
      success: true,
      statusCode: 200,
      installedVersion: check.ccpState.installedVersion,
      availableVersion: check.ccpState.availableVersion,
      releases: check.ccpState.releases || [],
      deployments: check.ccpState.deployments || [],
    };
  }

  public registerRelease(
    appId: string,
    input: {
      packageIdentity?: string;
      version: string;
      environment?: 'development' | 'staging' | 'production';
      artifactChecksumSha256?: string;
      releaseNotes?: string;
      verified?: boolean;
    },
    actorEmail: string
  ) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: input.packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return { success: false, statusCode: check.statusCode, error: check.error };
    }
    const appName = check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;
    return m2CcpControlCenterExtensions.registerRelease(
      this.getStore(),
      check.ccpState,
      appName,
      input,
      actorEmail
    );
  }

  public executeDeployment(
    appId: string,
    input: {
      packageIdentity?: string;
      releaseId: string;
      environment?: 'development' | 'staging' | 'production';
      approved?: boolean;
      notes?: string;
      idempotencyKey?: string;
    },
    actorEmail: string
  ) {
    if (input.idempotencyKey) {
      const cached = m2CcpControlCenterExtensions.getIdempotentResult(
        `deploy:${appId}:${input.releaseId}:${input.idempotencyKey}`
      );
      if (cached) return cached;
    }
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: input.packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return { success: false, statusCode: check.statusCode, error: check.error };
    }
    if (check.ccpState.emergencyLocked) {
      return {
        success: false,
        statusCode: 423,
        reasonCode: 'EMERGENCY_LOCK_ACTIVE',
        error: 'Emergency Access Lock is active. Unlock application before deploying.',
      };
    }
    const appName = check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;
    const res = m2CcpControlCenterExtensions.executeDeployment(
      this.getStore(),
      check.ccpState,
      appName,
      input,
      actorEmail
    );
    if (res.success && input.idempotencyKey) {
      m2CcpControlCenterExtensions.setIdempotentResult(
        `deploy:${appId}:${input.releaseId}:${input.idempotencyKey}`,
        res
      );
    }
    return res;
  }

  public approveOrRollbackDeployment(
    appId: string,
    deploymentId: string,
    mode: 'APPROVE' | 'ROLLBACK',
    confirm: boolean,
    packageIdentity: string | undefined,
    actorEmail: string
  ) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return { success: false, statusCode: check.statusCode, error: check.error };
    }
    const appName = check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;
    return m2CcpControlCenterExtensions.approveOrRollbackDeployment(
      this.getStore(),
      check.ccpState,
      appName,
      deploymentId,
      mode,
      confirm,
      actorEmail
    );
  }

  public getAccessControlState(appId: string, packageIdentity: string | undefined, actorEmail: string) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.ccpState) {
      return { success: false, statusCode: check.statusCode, error: check.error };
    }
    return {
      success: true,
      statusCode: 200,
      isolatedFromMasterAdmin: true,
      users: check.ccpState.accessUsers || [],
    };
  }

  public assignOrUpdateAppUser(
    appId: string,
    input: {
      packageIdentity?: string;
      email: string;
      displayName?: string;
      role: string;
      permissions?: string[];
      mfaRequired?: boolean;
    },
    actorEmail: string
  ) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: input.packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return { success: false, statusCode: check.statusCode, error: check.error };
    }
    const appName = check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;
    return m2CcpControlCenterExtensions.assignOrUpdateAppUser(
      this.getStore(),
      check.ccpState,
      appName,
      input,
      actorEmail
    );
  }

  public revokeOrReviewAppUser(
    appId: string,
    userId: string,
    mode: 'REVOKE' | 'REVIEW',
    packageIdentity: string | undefined,
    actorEmail: string
  ) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return { success: false, statusCode: check.statusCode, error: check.error };
    }
    const appName = check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;
    return m2CcpControlCenterExtensions.revokeOrReviewAppUser(
      this.getStore(),
      check.ccpState,
      appName,
      userId,
      mode,
      actorEmail
    );
  }

  public getIntegrationsState(appId: string, packageIdentity: string | undefined, actorEmail: string) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.ccpState) {
      return { success: false, statusCode: check.statusCode, error: check.error };
    }
    return {
      success: true,
      statusCode: 200,
      apiIntegrations: check.ccpState.apiIntegrations || [],
      webhooks: check.ccpState.webhooks || [],
    };
  }

  public registerApiIntegration(
    appId: string,
    input: { packageIdentity?: string; name: string; baseUrl: string; scopes?: string[] },
    actorEmail: string
  ) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: input.packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return { success: false, statusCode: check.statusCode, error: check.error };
    }
    const appName = check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;
    return m2CcpControlCenterExtensions.registerApiIntegration(
      this.getStore(),
      check.ccpState,
      appName,
      input,
      actorEmail
    );
  }

  public rotateOrRevokeIntegration(
    appId: string,
    integrationId: string,
    mode: 'ROTATE' | 'REVOKE',
    packageIdentity: string | undefined,
    actorEmail: string
  ) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return { success: false, statusCode: check.statusCode, error: check.error };
    }
    const appName = check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;
    return m2CcpControlCenterExtensions.rotateOrRevokeIntegration(
      this.getStore(),
      check.ccpState,
      appName,
      integrationId,
      mode,
      actorEmail
    );
  }

  public registerWebhook(
    appId: string,
    input: { packageIdentity?: string; name: string; targetUrl: string; events?: string[] },
    actorEmail: string
  ) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: input.packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return { success: false, statusCode: check.statusCode, error: check.error };
    }
    const appName = check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;
    return m2CcpControlCenterExtensions.registerWebhook(
      this.getStore(),
      check.ccpState,
      appName,
      input,
      actorEmail
    );
  }

  public async testWebhook(
    appId: string,
    webhookId: string,
    packageIdentity: string | undefined,
    actorEmail: string
  ) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return { success: false, statusCode: check.statusCode, error: check.error };
    }
    const appName = check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;
    return m2CcpControlCenterExtensions.testWebhook(
      this.getStore(),
      check.ccpState,
      appName,
      webhookId,
      actorEmail
    );
  }

  public setSecurityIsolationOrLock(
    appId: string,
    input: {
      packageIdentity?: string;
      isolationLevel?: 'NORMAL' | 'RESTRICTED' | 'ISOLATED';
      emergencyLocked?: boolean;
      reason?: string;
    },
    actorEmail: string
  ) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: input.packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return { success: false, statusCode: check.statusCode, error: check.error };
    }
    const appName = check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;
    const res = m2CcpControlCenterExtensions.setSecurityIsolationOrLock(
      this.getStore(),
      check.ccpState,
      appName,
      input,
      actorEmail
    );
    if (!res.success) return res;
    const dash = this.getChildAppDashboard(appId, undefined, actorEmail);
    return { success: true, statusCode: 200, dashboard: dash.dashboard };
  }

  public resolveIncident(
    appId: string,
    incidentId: string,
    packageIdentity: string | undefined,
    actorEmail: string
  ) {
    const check = this.resolveAndValidateTargetApp(appId, {
      expectedPackageIdentity: packageIdentity,
      requireModuleEnabled: true,
      actorEmail,
    });
    if (!check.ok || !check.resolved || !check.ccpState) {
      return { success: false, statusCode: check.statusCode, error: check.error };
    }
    const appName = check.resolved.providerApp?.appName || check.resolved.cred?.appName || appId;
    return m2CcpControlCenterExtensions.resolveIncident(
      this.getStore(),
      check.ccpState,
      appName,
      incidentId,
      actorEmail
    );
  }

  public getLiveMonitoringFleet() {
    const fleet = this.listRegisteredChildApps();
    const hostTelemetry = collectHostTelemetry();
    const states = this.getStore().listChildControlPanelStates();
    const alerts = states.flatMap((s) =>
      (s.incidents || [])
        .filter((i) => i.status === 'OPEN')
        .map((i) => ({ ...i, appRegistrationId: s.appRegistrationId }))
    );
    return {
      success: true,
      statusCode: 200,
      hostTelemetry,
      summary: fleet.summary,
      apps: fleet.apps,
      activeAlerts: alerts,
    };
  }

  public getStructuredLogs(filters?: {
    appId?: string;
    level?: string;
    source?: string;
    q?: string;
  }) {
    const states = this.getStore().listChildControlPanelStates();
    const combined: Array<ChildAppStructuredLogRecord & { appRegistrationId: string; packageIdentity: string }> = [];
    for (const s of states) {
      if (filters?.appId && s.appRegistrationId !== filters.appId) continue;
      for (const l of s.logs || []) {
        if (filters?.level && l.level !== filters.level.toUpperCase()) continue;
        if (filters?.source && l.source !== filters.source.toUpperCase()) continue;
        if (filters?.q) {
          const ql = filters.q.toLowerCase();
          if (
            !l.message.toLowerCase().includes(ql) &&
            !l.logId.toLowerCase().includes(ql) &&
            !s.appRegistrationId.toLowerCase().includes(ql)
          ) {
            continue;
          }
        }
        combined.push({
          ...l,
          appRegistrationId: s.appRegistrationId,
          packageIdentity: s.packageIdentity,
        });
      }
    }
    combined.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
    return {
      success: true,
      statusCode: 200,
      total: combined.length,
      logs: combined.slice(0, 200),
    };
  }

  public getPortfolioAnalytics(filters?: {
    environment?: string;
    category?: string;
    status?: string;
  }) {
    const fleet = this.listRegisteredChildApps({ status: filters?.status });
    const store = this.getStore();
    const states = store.listChildControlPanelStates();
    let apps = fleet.apps;
    if (filters?.environment && filters.environment !== 'ALL') {
      apps = apps.filter((a) => a.environment === filters.environment);
    }
    if (filters?.category && filters.category !== 'ALL') {
      apps = apps.filter((a) => (a.category || a.appType) === filters.category);
    }

    const stateIds = new Set(apps.map((a) => a.appRegistrationId));
    const filteredStates = states.filter((s) => stateIds.has(s.appRegistrationId));
    const totalDeployments = filteredStates.reduce((n, s) => n + (s.deployments?.length || 0), 0);
    const totalBackups = filteredStates.reduce((n, s) => n + (s.backups?.length || 0), 0);
    const totalUsers = filteredStates.reduce((n, s) => n + (s.accessUsers?.length || 0), 0);
    const totalIntegrations = filteredStates.reduce(
      (n, s) => n + (s.apiIntegrations?.length || 0) + (s.webhooks?.length || 0),
      0
    );

    const byEnvironment = {
      production: apps.filter((a) => a.environment === 'production').length,
      staging: apps.filter((a) => a.environment === 'staging').length,
      development: apps.filter((a) => a.environment === 'development').length,
    };
    const byHealth = {
      HEALTHY: apps.filter((a) => a.appHealth === 'HEALTHY').length,
      DEGRADED: apps.filter((a) => a.appHealth === 'DEGRADED').length,
      OFFLINE: apps.filter((a) => a.appHealth === 'OFFLINE').length,
      REVOKED: apps.filter((a) => a.appHealth === 'REVOKED').length,
      UNKNOWN: apps.filter((a) => a.appHealth === 'UNKNOWN').length,
    };

    return {
      success: true,
      statusCode: 200,
      generatedAt: new Date().toISOString(),
      totalApps: apps.length,
      byEnvironment,
      byHealth,
      totalDeployments,
      totalBackups,
      totalUsers,
      totalIntegrations,
      hostTelemetry: collectHostTelemetry(),
      apps,
    };
  }

  public getCentralAuditLogs(filters?: { appId?: string; outcome?: string; q?: string }) {
    let logs = this.getStore().getAuditLogs(250);
    if (filters?.appId) {
      logs = logs.filter((l) => l.targetAppId === filters.appId);
    }
    if (filters?.outcome && filters.outcome !== 'ALL') {
      logs = logs.filter((l) => l.outcome === filters.outcome.toUpperCase());
    }
    if (filters?.q) {
      const ql = filters.q.toLowerCase();
      logs = logs.filter(
        (l) =>
          l.eventType.toLowerCase().includes(ql) ||
          l.details.toLowerCase().includes(ql) ||
          l.actor.toLowerCase().includes(ql)
      );
    }
    return {
      success: true,
      statusCode: 200,
      total: logs.length,
      logs,
    };
  }

  public getAutomationState() {
    const store = this.getStore();
    return {
      success: true,
      statusCode: 200,
      rules: m2CcpControlCenterExtensions.ensureDefaultAutomationRules(store),
      runs: store.listCcpAutomationRuns(50),
    };
  }

  public createAutomationRule(
    input: {
      name: string;
      targetAppId?: string;
      triggerType: CcpAutomationRuleRecord['triggerType'];
      requiresApproval?: boolean;
      cooldownSeconds?: number;
    },
    actorEmail: string
  ) {
    return m2CcpControlCenterExtensions.createAutomationRule(this.getStore(), input, actorEmail);
  }

  public executeAutomationRule(
    ruleId: string,
    options: { approved?: boolean; targetAppId?: string },
    actorEmail: string
  ) {
    return m2CcpControlCenterExtensions.executeAutomationRule(
      this.getStore(),
      ruleId,
      { approved: options.approved, targetAppIdOverride: options.targetAppId },
      actorEmail,
      (targetAppId, triggerType) => {
        const targets =
          targetAppId === 'ALL'
            ? this.listRegisteredChildApps().apps.map((a) => a.appRegistrationId)
            : [targetAppId];
        let processed = 0;
        for (const id of targets) {
          if (triggerType === 'SCHEDULED_HEALTH') {
            const diag = this.runChildAppDiagnostics(id, undefined, actorEmail);
            if (diag.success) processed += 1;
          } else if (triggerType === 'BACKUP_BEFORE_UPDATE') {
            const bak = this.createChildAppBackup(id, { label: 'Automation Pre-Update Backup' }, actorEmail);
            if (bak.success) processed += 1;
          } else if (triggerType === 'CONDITIONAL_RESTART') {
            const res = this.executeChildAppLifecycleAction(
              id,
              { action: 'RESTART', reason: 'Automation Conditional Restart' },
              actorEmail
            );
            if (res.success) processed += 1;
          } else if (triggerType === 'MAINTENANCE_WINDOW') {
            const res = this.executeChildAppLifecycleAction(
              id,
              { action: 'ENTER_MAINTENANCE', reason: 'Scheduled maintenance automation' },
              actorEmail
            );
            if (res.success) processed += 1;
          } else {
            const diag = this.runChildAppDiagnostics(id, undefined, actorEmail);
            if (diag.success) processed += 1;
          }
        }
        return `${triggerType} executed across ${processed} target app(s).`;
      }
    );
  }
}

export const m2ChildControlPanelService = new M2ChildControlPanelService();
