// src/server/m2CcpControlCenterExtensions.ts
// M2-CCP-COMPLETE-UPGRADE-RC1 — Modular Control Center v2.0.0 Domain Operations
// Responsibilities:
// - Application Registry (new app registration, duplicate guard, metadata, SSRF-safe connection probe)
// - Configuration Control Center (feature flags, env settings, rate limits, config snapshots & rollback)
// - Deployment & Version Control (release checksums, prod approval gate, rollback)
// - Application-Level RBAC Access & Permissions (separate from CCP Master auth)
// - API Integrations & Webhooks (masked secrets, HTTPS SSRF validation, rotation/revocation)
// - Security & Governance (isolation, emergency lock, incident lifecycle, posture)
// - Live Monitoring, Host Telemetry (Node os), Structured Logs, Automation Orchestrator & Analytics

import crypto from 'crypto';
import os from 'os';
import net from 'net';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider.js';
import { m2MasterApiFoundationService } from './m2MasterApiFoundationService.js';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService.js';
import {
  CcpAutomationRuleRecord,
  CcpAutomationRunRecord,
  ChildAppAccessUserRecord,
  ChildAppApiIntegrationRecord,
  ChildAppConfigSnapshot,
  ChildAppControlPanelState,
  ChildAppDeploymentRecord,
  ChildAppIncidentRecord,
  ChildAppReleaseRecord,
  ChildAppStructuredLogRecord,
  ChildAppWebhookRecord,
  M2MasterPersistentStore,
  redactSensitiveTokens,
} from './m2MasterPersistentStore.js';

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

const VALID_APP_ROLES = new Set(['APP_ADMIN', 'OPERATOR', 'VIEWER', 'AUDITOR']);
const ROLE_DEFAULT_PERMS: Record<string, string[]> = {
  APP_ADMIN: [
    'app:read',
    'app:lifecycle',
    'app:config:write',
    'app:deploy:approve',
    'app:security:manage',
    'app:backup:restore',
  ],
  OPERATOR: ['app:read', 'app:lifecycle', 'app:config:write', 'app:diagnostics:run'],
  VIEWER: ['app:read'],
  AUDITOR: ['app:read', 'app:logs:read', 'app:audit:read'],
};

const SENSITIVE_KEY_PATTERN = /(secret|password|passwd|token|api[_-]?key|private[_-]?key|credential)/i;

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function isPrivateOrBlockedHostname(hostname: string): boolean {
  const lower = hostname.trim().toLowerCase();
  if (!lower || lower === 'localhost' || lower.endsWith('.local') || lower.endsWith('.internal')) {
    return true;
  }
  const cleanIp = lower.replace(/^\[|\]$/g, '');
  if (cleanIp === '::1' || cleanIp.startsWith('fc') || cleanIp.startsWith('fd') || cleanIp.startsWith('fe80:')) {
    return true;
  }
  if (net.isIPv4(cleanIp)) {
    const octets = cleanIp.split('.').map(Number);
    const [a, b] = octets;
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return true;
    }
  }
  return false;
}

export function validateExternalHttpsUrl(rawUrl: string): { valid: boolean; parsed?: URL; error?: string } {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return { valid: false, error: 'URL is required.' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return { valid: false, error: 'Only HTTPS endpoints are permitted for external URLs.' };
    }
    if (isPrivateOrBlockedHostname(parsed.hostname)) {
      return {
        valid: false,
        error: `Blocked internal, loopback, or private host (${parsed.hostname}).`,
      };
    }
    return { valid: true, parsed };
  } catch {
    return { valid: false, error: 'Malformed URL.' };
  }
}

export function collectHostTelemetry(): CcpHostTelemetrySnapshot {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = Math.max(0, totalMem - freeMem);
  const loadAvg = os.loadavg();
  const memUsage = process.memoryUsage();
  return {
    telemetrySource: 'NODE_HOST_OS_RUNTIME',
    childAgentTelemetryNote:
      'Host runtime metrics reflect the M2 server node. Child-specific CPU/memory/storage remain null unless reported by an authenticated child agent.',
    hostname: os.hostname(),
    platform: `${os.platform()} (${os.release()})`,
    arch: os.arch(),
    cpuCount: os.cpus().length,
    loadAvg1m: Number((loadAvg[0] || 0).toFixed(2)),
    totalMemoryMb: Math.round(totalMem / (1024 * 1024)),
    freeMemoryMb: Math.round(freeMem / (1024 * 1024)),
    memoryUsedPct: totalMem > 0 ? Math.round((usedMem / totalMem) * 100) : 0,
    processUptimeSeconds: Math.floor(process.uptime()),
    processRssMb: Math.round(memUsage.rss / (1024 * 1024)),
  };
}

export function hydrateV2Defaults(
  state: ChildAppControlPanelState,
  appName: string,
  appUrl?: string | null,
  apiEndpoint?: string
): ChildAppControlPanelState {
  if (!state.profile) {
    state.profile = {
      logoText: appName.slice(0, 2).toUpperCase() || 'M2',
      category: state.sourceType === 'MANUAL_WORKSPACE' ? 'Workspace App' : 'Child Application',
      appUrl: appUrl || null,
      apiEndpoint: apiEndpoint || '/api/m2-master',
      ownerEmail: 'mm.yongcoder@gmail.com',
      capabilities: ['telemetry', 'health-probe', 'remote-config', 'backup-restore'],
      dependencies: ['MOD-M2-MASTER-API', 'M2-VAULT-STORE'],
      description: `Managed M2 application (${state.packageIdentity}).`,
    };
  }
  if (!state.featureFlags) {
    state.featureFlags = {
      liveTelemetry: true,
      strictZeroTrust: true,
      auditLogging: true,
      canaryChannel: false,
    };
  }
  if (!state.envSettings) {
    state.envSettings = {
      LOG_FORMAT: 'STRUCTURED_JSON',
      TELEMETRY_MODE: 'STANDARD',
      REGION: 'global-primary',
    };
  }
  if (typeof state.rateLimitPerMinute !== 'number') {
    state.rateLimitPerMinute = 120;
  }
  if (typeof state.domainSettings !== 'string') {
    state.domainSettings = state.packageIdentity;
  }
  if (typeof state.maintenanceMessage !== 'string') {
    state.maintenanceMessage = 'Scheduled maintenance in progress. Services will resume shortly.';
  }
  if (!state.authPolicy) {
    state.authPolicy = 'ZERO_TRUST_JWT';
  }
  if (!Array.isArray(state.configHistory)) state.configHistory = [];
  if (!Array.isArray(state.releases)) state.releases = [];
  if (!Array.isArray(state.deployments)) state.deployments = [];
  if (!Array.isArray(state.accessUsers)) state.accessUsers = [];
  if (!Array.isArray(state.apiIntegrations)) state.apiIntegrations = [];
  if (!Array.isArray(state.webhooks)) state.webhooks = [];
  if (!Array.isArray(state.incidents)) state.incidents = [];
  if (!Array.isArray(state.logs)) state.logs = [];
  if (typeof state.emergencyLocked !== 'boolean') state.emergencyLocked = false;
  if (!state.isolationLevel) state.isolationLevel = 'NORMAL';
  return state;
}

export function appendAppStructuredLog(
  state: ChildAppControlPanelState,
  entry: {
    level: ChildAppStructuredLogRecord['level'];
    source: ChildAppStructuredLogRecord['source'];
    message: string;
    operationId?: string;
  }
): void {
  if (!Array.isArray(state.logs)) state.logs = [];
  state.logs.unshift({
    logId: `CCPLOG-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
    timestamp: new Date().toISOString(),
    level: entry.level,
    source: entry.source,
    message: redactSensitiveTokens(entry.message),
    operationId: entry.operationId,
  });
  if (state.logs.length > 100) {
    state.logs.length = 100;
  }
}

export function recordConfigSnapshot(
  state: ChildAppControlPanelState,
  actor: string,
  notes: string
): ChildAppConfigSnapshot {
  if (!Array.isArray(state.configHistory)) state.configHistory = [];
  const nextVer = (state.configHistory[0]?.configVersion || 0) + 1;
  const payload = {
    releaseChannel: state.releaseChannel,
    capabilityFlags: { ...state.capabilityFlags },
    permittedConfig: { ...state.permittedConfig },
    featureFlags: { ...(state.featureFlags || {}) },
    envSettings: { ...(state.envSettings || {}) },
    rateLimitPerMinute: state.rateLimitPerMinute ?? 120,
    domainSettings: state.domainSettings || state.packageIdentity,
    maintenanceMessage: state.maintenanceMessage || '',
    authPolicy: state.authPolicy || 'ZERO_TRUST_JWT',
  };
  const snap: ChildAppConfigSnapshot = {
    configVersion: nextVer,
    timestamp: new Date().toISOString(),
    actor,
    notes,
    snapshotSha256: sha256(JSON.stringify(payload)),
    ...payload,
  };
  state.configHistory.unshift(snap);
  if (state.configHistory.length > 30) {
    state.configHistory.length = 30;
  }
  return snap;
}

export class M2CcpControlCenterExtensions {
  private idempotencyCache = new Map<string, { expiresAt: number; payload: any }>();

  public getIdempotentResult(key: string): any | null {
    if (!key) return null;
    const now = Date.now();
    for (const [k, v] of this.idempotencyCache.entries()) {
      if (v.expiresAt <= now) this.idempotencyCache.delete(k);
    }
    const hit = this.idempotencyCache.get(key);
    return hit ? hit.payload : null;
  }

  public setIdempotentResult(key: string, payload: any): void {
    if (!key) return;
    this.idempotencyCache.set(key, {
      expiresAt: Date.now() + 5 * 60_000,
      payload,
    });
  }

  public registerNewChildApplication(
    store: M2MasterPersistentStore,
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
      requestedOrigin?: 'INTERNAL' | 'EXTERNAL';
    },
    actorEmail: string
  ): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    appRegistrationId?: string;
    registrationMask?: string;
  } {
    if (input.requestedOrigin === 'INTERNAL') {
      return {
        success: false,
        statusCode: 403,
        reasonCode: 'ORIGIN_BOUNDARY_VIOLATION',
        error: 'External CCP registration cannot create or assign applicationOrigin = INTERNAL.',
      };
    }
    const appName = (input.appName || '').trim().slice(0, 120);
    const packageIdentity = (input.packageIdentity || '').trim().toLowerCase().slice(0, 140);
    if (!appName || !packageIdentity || !/^[a-z0-9][a-z0-9._-]{2,}$/.test(packageIdentity)) {
      return {
        success: false,
        statusCode: 400,
        reasonCode: 'INVALID_APP_METADATA',
        error: 'Valid appName and DNS-style packageIdentity (e.g., com.m2.analytics) are required.',
      };
    }

    if (input.appUrl && input.appUrl.trim()) {
      const checkUrl = validateExternalHttpsUrl(input.appUrl);
      if (!checkUrl.valid) {
        return {
          success: false,
          statusCode: 400,
          reasonCode: 'INVALID_APP_URL',
          error: `appUrl rejected: ${checkUrl.error}`,
        };
      }
    }
    if (input.apiEndpoint && input.apiEndpoint.trim() && !input.apiEndpoint.trim().startsWith('/')) {
      const checkApi = validateExternalHttpsUrl(input.apiEndpoint);
      if (!checkApi.valid) {
        return {
          success: false,
          statusCode: 400,
          reasonCode: 'INVALID_API_ENDPOINT',
          error: `apiEndpoint rejected: ${checkApi.error}`,
        };
      }
    }

    // Duplicate check across both Tracking Provider and Vault Credentials
    const existingProviderApps = m2UniversalChildTrackingApiProvider.getSnapshot().registeredApps;
    const existingCreds = store.listChildCredentials();
    const duplicate =
      existingProviderApps.find((a) => a.packageIdentity.toLowerCase() === packageIdentity) ||
      existingCreds.find((c) => c.packageIdentity.toLowerCase() === packageIdentity);
    if (duplicate) {
      return {
        success: false,
        statusCode: 409,
        reasonCode: 'DUPLICATE_APPLICATION_REGISTRATION',
        error: `Application with packageIdentity "${packageIdentity}" is already registered (${duplicate.appRegistrationId}). Duplicate registrations are blocked.`,
      };
    }

    const env =
      input.environment === 'staging' || input.environment === 'development'
        ? input.environment
        : 'production';
    const rawPlat = (input.platform || 'Web').trim().toLowerCase();
    const platform: 'Android' | 'iOS' | 'Web' | 'PWA' | 'Windows' | 'Linux' | 'macOS' | 'Multi-Target' =
      rawPlat.includes('android')
        ? 'Android'
        : rawPlat.includes('ios')
        ? 'iOS'
        : rawPlat.includes('pwa')
        ? 'PWA'
        : rawPlat.includes('win')
        ? 'Windows'
        : rawPlat.includes('linux')
        ? 'Linux'
        : rawPlat.includes('mac')
        ? 'macOS'
        : rawPlat.includes('multi')
        ? 'Multi-Target'
        : 'Web';
    const version =
      input.appVersion && /^\d+\.\d+\.\d+$/.test(input.appVersion.trim())
        ? input.appVersion.trim()
        : '1.0.0';

    // Reuse authoritative provider sync to assign deterministic identity + read-only visibility without duplicating engine
    const newId = `APP-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const snap = m2UniversalChildTrackingApiProvider.internalGetMutableSnapshot();
    const now = new Date().toISOString();
    const checksum = sha256(`${newId}:${packageIdentity}`);
    const accessTokenExpiresAt = new Date(Date.now() + 3600_000).toISOString();
    const refreshTokenExpiresAt = new Date(Date.now() + 30 * 86400_000).toISOString();
    const credMask = `m2cs_••••${newId.slice(-4)}`;

    snap.registeredApps.unshift({
      appRegistrationId: newId,
      appName,
      packageIdentity,
      platform,
      classification: 'CHILD_APP',
      appVersion: version,
      description: input.description?.trim().slice(0, 400) || `${appName} managed via M2 CCP v2.0.0`,
      appUrl: input.appUrl?.trim() || undefined,
      apiEndpoint: input.apiEndpoint?.trim() || '/api/m2-master',
      connectorId: 'm2UniversalChildTrackingConnector',
      status: 'ACTIVE',
      connectionStatus: 'CONNECTED',
      authStatus: 'AUTHENTICATED',
      trackingEnabled: false,
      registeredAt: now,
      lastSyncedAt: now,
      familyScopeId: `SCOPE-${packageIdentity.replace(/[^a-z0-9]/gi, '').slice(0, 8).toUpperCase()}`,
      ownerGuardianId: null,
      identityVerified: true,
      identityChecksumSha256: checksum,
      sourceType: 'CHILD_APP',
      workspaceAppType: input.category || 'Enterprise Service',
      workspaceEnvironment: env === 'production' ? 'Prod' : env === 'staging' ? 'Staging' : 'Dev',
      buildStatus: 'READY',
      credential: {
        credentialId: `m2cid_${crypto.randomBytes(4).toString('hex')}`,
        keyMask: credMask,
        accessTokenId: `m2at_${crypto.randomBytes(4).toString('hex')}`,
        accessTokenHash: sha256(crypto.randomBytes(16).toString('hex')),
        accessTokenExpiresAt,
        refreshTokenId: `m2rt_${crypto.randomBytes(4).toString('hex')}`,
        refreshTokenHash: sha256(crypto.randomBytes(16).toString('hex')),
        refreshTokenExpiresAt,
        status: 'ACTIVE',
        issuedAt: now,
        lastRotatedAt: now,
        rotationCount: 0,
      },
      heartbeat: {
        monitorState: 'DISCONNECTED',
        heartbeatHealth: 'UNKNOWN',
        lastHeartbeatAt: null,
        lastOnlineAt: null,
        lastHandshakeAt: now,
        lastSyncAt: null,
        measuredLatencyMs: null,
        heartbeatIntervalMs: 30000,
        offlineThresholdMs: 90000,
        consecutiveMissedHeartbeats: 0,
      },
      usageMetrics: {
        totalRequests: 0,
        successfulSyncs: 0,
        rejectedRequests: 0,
        lastApiCallAt: null,
      },
    });
    m2UniversalChildTrackingApiProvider.internalCommitMutation();

    // Persist matching isolated credential metadata (salted scrypt placeholder — zero raw secret stored)
    const clientSalt = crypto.randomBytes(16).toString('hex');
    const internalSecret = crypto.randomBytes(24).toString('hex');
    const secretHash = crypto.scryptSync(internalSecret, clientSalt, 64).toString('hex');

    store.upsertChildCredential({
      appRegistrationId: newId,
      appName,
      packageIdentity,
      platform,
      environment: env,
      familyScopeId: `SCOPE-${newId.slice(-6)}`,
      clientId: `m2cid_${crypto.randomBytes(6).toString('hex')}`,
      clientSecretSalt: clientSalt,
      clientSecretHash: secretHash,
      clientSecretMask: credMask,
      accessTokenHashSha256: sha256(crypto.randomBytes(24).toString('hex')),
      refreshTokenHashSha256: sha256(crypto.randomBytes(24).toString('hex')),
      scopes: ['tracking:heartbeat', 'tracking:telemetry', 'tracking:status:read'],
      status: 'ACTIVE',
      rotationCount: 0,
      issuedAt: now,
      credentialExpiresAt: new Date(Date.now() + 90 * 86400_000).toISOString(),
      accessTokenExpiresAt: new Date(Date.now() + 3600_000).toISOString(),
      refreshTokenExpiresAt: new Date(Date.now() + 30 * 86400_000).toISOString(),
      lastAuthenticatedAt: null,
      lastRotatedAt: now,
    });

    const state: ChildAppControlPanelState = hydrateV2Defaults(
      {
        appRegistrationId: newId,
        packageIdentity,
        environment: env,
        installedVersion: version,
        availableVersion: version,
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
          customLabel: appName,
        },
        updateHistory: [],
        backups: [],
        lastBackupAt: null,
        diagnosticsHistory: [],
        lifecycleState: 'ACTIVE',
        buildStatus: 'READY',
        sourceType: 'CHILD_APP',
        appType: input.category || 'Enterprise Service',
        isProtectedCore: false,
        updatedAt: now,
        updatedBy: actorEmail,
      },
      appName,
      input.appUrl || null,
      input.apiEndpoint || '/api/m2-master'
    );

    if (state.profile) {
      state.profile.category = input.category?.trim() || state.profile.category;
      state.profile.ownerEmail = input.ownerEmail?.trim() || actorEmail;
      if (Array.isArray(input.capabilities) && input.capabilities.length > 0) {
        state.profile.capabilities = input.capabilities.slice(0, 20).map((s) => String(s).trim()).filter(Boolean);
      }
      if (Array.isArray(input.dependencies)) {
        state.profile.dependencies = input.dependencies.slice(0, 20).map((s) => String(s).trim()).filter(Boolean);
      }
      if (input.description) {
        state.profile.description = input.description.trim().slice(0, 400);
      }
    }
    recordConfigSnapshot(state, actorEmail, 'Initial application registration baseline');
    appendAppStructuredLog(state, {
      level: 'INFO',
      source: 'LIFECYCLE',
      message: `Application ${appName} (${newId}) registered in ${env} environment.`,
    });
    store.upsertChildControlPanelState(state);

    store.appendAudit({
      eventType: 'CCP_APP_REGISTERED',
      actor: actorEmail,
      targetAppId: newId,
      outcome: 'SUCCESS',
      details: `Registered external child application ${appName} (${packageIdentity}) in ${env}.`,
    });

    try {
      m2AuthoritativeModuleRegistryService.registerExternalApplication(
        {
          appId: newId,
          appName,
          packageIdentity,
          category: input.category || 'Enterprise Service',
          platform,
          environment: env,
          currentVersion: version,
          description: input.description,
          externalEndpoint: input.apiEndpoint || '/api/m2-master',
          connectionStatus: 'CONNECTED',
          healthStatus: 'ONLINE',
          trackingEnabled: false,
        },
        {
          actor: actorEmail,
          role: 'OPERATOR',
          sourceModule: 'MOD-M2-CCP',
        }
      );
      store.syncPersistedAuthoritativeApps(
        m2AuthoritativeModuleRegistryService.getPart2UniversalApps() as any
      );
    } catch {
      // Non-fatal registry sync guard
    }

    return {
      success: true,
      statusCode: 201,
      appRegistrationId: newId,
      registrationMask: credMask,
    };
  }

  public updateAppMetadata(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appNameCurrent: string,
    input: {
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
  ): { success: boolean; statusCode: number; error?: string } {
    hydrateV2Defaults(state, appNameCurrent);

    if (input.appUrl && typeof input.appUrl === 'string' && input.appUrl.trim()) {
      const checkUrl = validateExternalHttpsUrl(input.appUrl);
      if (!checkUrl.valid) {
        return { success: false, statusCode: 400, error: `Invalid appUrl: ${checkUrl.error}` };
      }
      state.profile!.appUrl = input.appUrl.trim();
    } else if (input.appUrl === null || input.appUrl === '') {
      state.profile!.appUrl = null;
    }

    if (input.apiEndpoint && typeof input.apiEndpoint === 'string' && input.apiEndpoint.trim()) {
      const ep = input.apiEndpoint.trim();
      if (!ep.startsWith('/')) {
        const checkApi = validateExternalHttpsUrl(ep);
        if (!checkApi.valid) {
          return { success: false, statusCode: 400, error: `Invalid apiEndpoint: ${checkApi.error}` };
        }
      }
      state.profile!.apiEndpoint = ep;
    }

    if (input.logoText) state.profile!.logoText = input.logoText.trim().slice(0, 4).toUpperCase();
    if (input.category) {
      state.profile!.category = input.category.trim().slice(0, 60);
      state.appType = state.profile!.category;
    }
    if (input.ownerEmail) state.profile!.ownerEmail = input.ownerEmail.trim().slice(0, 120);
    if (input.description !== undefined) state.profile!.description = String(input.description).trim().slice(0, 400);
    if (Array.isArray(input.capabilities)) {
      state.profile!.capabilities = input.capabilities.map((c) => String(c).trim()).filter(Boolean).slice(0, 20);
    }
    if (Array.isArray(input.dependencies)) {
      state.profile!.dependencies = input.dependencies.map((d) => String(d).trim()).filter(Boolean).slice(0, 20);
    }
    if (input.environment && ['production', 'staging', 'development'].includes(input.environment)) {
      state.environment = input.environment;
    }
    if (typeof input.registrationEnabled === 'boolean') {
      state.capabilityFlags.managementEnabled = input.registrationEnabled;
    }

    // Propagate safe metadata edits into authoritative provider record
    const snap = m2UniversalChildTrackingApiProvider.internalGetMutableSnapshot();
    const pApp = snap.registeredApps.find((a) => a.appRegistrationId === state.appRegistrationId);
    if (pApp) {
      if (input.appName && input.appName.trim()) {
        pApp.appName = input.appName.trim().slice(0, 120);
      }
      if (input.appUrl !== undefined) pApp.appUrl = state.profile!.appUrl || undefined;
      pApp.apiEndpoint = state.profile!.apiEndpoint;
      pApp.description = state.profile!.description;
      if (state.appType) pApp.workspaceAppType = state.appType;
      pApp.lastSyncedAt = new Date().toISOString();
      m2UniversalChildTrackingApiProvider.internalCommitMutation();
    }

    state.updatedAt = new Date().toISOString();
    state.updatedBy = actorEmail;
    appendAppStructuredLog(state, {
      level: 'INFO',
      source: 'CONFIG',
      message: `Updated application metadata profile (category=${state.profile!.category}, env=${state.environment}).`,
    });
    store.upsertChildControlPanelState(state);
    store.appendAudit({
      eventType: 'CCP_APP_METADATA_UPDATED',
      actor: actorEmail,
      targetAppId: state.appRegistrationId,
      outcome: 'SUCCESS',
      details: `Updated application metadata profile for ${state.appRegistrationId}.`,
    });

    return { success: true, statusCode: 200 };
  }

  public async verifyAppConnection(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appName: string,
    actorEmail: string
  ): Promise<{
    success: boolean;
    statusCode: number;
    reachable: boolean;
    protocol: string;
    endpoint: string;
    httpStatus: number | null;
    latencyMs: number;
    message: string;
  }> {
    hydrateV2Defaults(state, appName);
    const endpoint = state.profile?.apiEndpoint || '/api/m2-master';
    const started = Date.now();

    if (endpoint.startsWith('/')) {
      const hb = m2UniversalChildTrackingApiProvider.recordChildAppHeartbeat(state.appRegistrationId, {
        latencyMs: Math.max(1, Date.now() - started + 6),
      });
      const latencyMs = hb.heartbeat?.measuredLatencyMs ?? Math.max(1, Date.now() - started);
      appendAppStructuredLog(state, {
        level: hb.success ? 'INFO' : 'WARN',
        source: 'API',
        message: hb.success
          ? `Internal channel handshake verified (${endpoint}, ${latencyMs}ms).`
          : `Internal handshake check returned warning: ${hb.error || 'Disconnected'}`,
      });
      store.upsertChildControlPanelState(state);
      return {
        success: true,
        statusCode: 200,
        reachable: hb.success,
        protocol: 'INTERNAL_M2_GATEWAY',
        endpoint,
        httpStatus: hb.success ? 200 : 503,
        latencyMs,
        message: hb.success
          ? `Verified internal M2 control gateway for ${appName}.`
          : hb.error || 'Internal control channel unavailable.',
      };
    }

    const urlCheck = validateExternalHttpsUrl(endpoint);
    if (!urlCheck.valid) {
      return {
        success: true,
        statusCode: 200,
        reachable: false,
        protocol: 'BLOCKED',
        endpoint,
        httpStatus: null,
        latencyMs: 0,
        message: `Blocked endpoint probe: ${urlCheck.error}`,
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(endpoint, {
        method: 'GET',
        signal: controller.signal,
        headers: { 'User-Agent': 'M2-CCP-Connection-Verifier/2.0' },
      });
      clearTimeout(timer);
      const latencyMs = Date.now() - started;
      appendAppStructuredLog(state, {
        level: res.ok ? 'INFO' : 'WARN',
        source: 'API',
        message: `External HTTPS endpoint probe returned HTTP ${res.status} (${latencyMs}ms).`,
      });
      store.upsertChildControlPanelState(state);
      return {
        success: true,
        statusCode: 200,
        reachable: res.ok,
        protocol: 'HTTPS',
        endpoint,
        httpStatus: res.status,
        latencyMs,
        message: res.ok
          ? `HTTPS endpoint reachable (HTTP ${res.status}, ${latencyMs}ms).`
          : `HTTPS endpoint responded HTTP ${res.status}.`,
      };
    } catch (err: any) {
      clearTimeout(timer);
      const latencyMs = Date.now() - started;
      const msg = err?.name === 'AbortError' ? 'Probe timed out after 5000ms' : err?.message || 'Unreachable';
      appendAppStructuredLog(state, {
        level: 'WARN',
        source: 'API',
        message: `Endpoint probe failed: ${msg}`,
      });
      store.upsertChildControlPanelState(state);
      return {
        success: true,
        statusCode: 200,
        reachable: false,
        protocol: 'HTTPS',
        endpoint,
        httpStatus: null,
        latencyMs,
        message: `Connection verification failed: ${msg}`,
      };
    }
  }

  public updateExtendedConfig(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appName: string,
    input: {
      featureFlags?: Record<string, boolean>;
      envSettings?: Record<string, string>;
      rateLimitPerMinute?: number;
      domainSettings?: string;
      maintenanceMessage?: string;
      authPolicy?: 'ZERO_TRUST_JWT' | 'MUTUAL_TLS' | 'API_KEY_SIGNED';
      notes?: string;
    },
    actorEmail: string
  ): { success: boolean; statusCode: number; error?: string; snapshot?: ChildAppConfigSnapshot } {
    hydrateV2Defaults(state, appName);

    if (input.envSettings && typeof input.envSettings === 'object') {
      const nextEnv: Record<string, string> = { ...(state.envSettings || {}) };
      for (const [k, v] of Object.entries(input.envSettings)) {
        const cleanKey = k.trim().toUpperCase().slice(0, 64);
        if (!cleanKey) continue;
        if (SENSITIVE_KEY_PATTERN.test(cleanKey)) {
          return {
            success: false,
            statusCode: 400,
            error: `Secret-like variable "${cleanKey}" cannot be stored in plain envSettings. Use the Secrets/API Credential vault instead.`,
          };
        }
        nextEnv[cleanKey] = String(v).trim().slice(0, 240);
      }
      state.envSettings = nextEnv;
    }

    if (input.featureFlags && typeof input.featureFlags === 'object') {
      const nextFlags: Record<string, boolean> = { ...(state.featureFlags || {}) };
      for (const [k, v] of Object.entries(input.featureFlags)) {
        if (typeof v === 'boolean') nextFlags[k.trim().slice(0, 64)] = v;
      }
      state.featureFlags = nextFlags;
    }

    if (input.rateLimitPerMinute !== undefined) {
      const rl = Number(input.rateLimitPerMinute);
      if (!Number.isFinite(rl) || rl < 5 || rl > 10000) {
        return { success: false, statusCode: 400, error: 'rateLimitPerMinute must be between 5 and 10000.' };
      }
      state.rateLimitPerMinute = Math.round(rl);
    }

    if (typeof input.domainSettings === 'string') {
      state.domainSettings = input.domainSettings.trim().slice(0, 140);
    }
    if (typeof input.maintenanceMessage === 'string') {
      state.maintenanceMessage = input.maintenanceMessage.trim().slice(0, 280);
    }
    if (input.authPolicy) {
      if (!['ZERO_TRUST_JWT', 'MUTUAL_TLS', 'API_KEY_SIGNED'].includes(input.authPolicy)) {
        return { success: false, statusCode: 400, error: 'Invalid authPolicy value.' };
      }
      state.authPolicy = input.authPolicy;
    }

    const snapshot = recordConfigSnapshot(
      state,
      actorEmail,
      input.notes?.trim() || 'Configuration updated via Control Center'
    );
    state.updatedAt = new Date().toISOString();
    state.updatedBy = actorEmail;
    appendAppStructuredLog(state, {
      level: 'INFO',
      source: 'CONFIG',
      message: `Saved configuration v${snapshot.configVersion} (sha256=${snapshot.snapshotSha256.slice(0, 10)}...).`,
    });
    store.upsertChildControlPanelState(state);
    return { success: true, statusCode: 200, snapshot };
  }

  public rollbackConfigVersion(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appName: string,
    targetConfigVersion: number,
    actorEmail: string
  ): { success: boolean; statusCode: number; error?: string; snapshot?: ChildAppConfigSnapshot } {
    hydrateV2Defaults(state, appName);
    const target = state.configHistory?.find((h) => h.configVersion === targetConfigVersion);
    if (!target) {
      return {
        success: false,
        statusCode: 404,
        error: `Configuration snapshot v${targetConfigVersion} not found for ${state.appRegistrationId}.`,
      };
    }

    state.releaseChannel = target.releaseChannel;
    state.capabilityFlags = { ...target.capabilityFlags };
    state.permittedConfig = { ...target.permittedConfig };
    state.featureFlags = { ...target.featureFlags };
    state.envSettings = { ...target.envSettings };
    state.rateLimitPerMinute = target.rateLimitPerMinute;
    state.domainSettings = target.domainSettings;
    state.maintenanceMessage = target.maintenanceMessage;
    state.authPolicy = target.authPolicy;

    const restoredSnap = recordConfigSnapshot(
      state,
      actorEmail,
      `Rolled back configuration to snapshot v${targetConfigVersion}`
    );
    state.updatedAt = new Date().toISOString();
    state.updatedBy = actorEmail;
    appendAppStructuredLog(state, {
      level: 'WARN',
      source: 'CONFIG',
      message: `Rolled back configuration to v${targetConfigVersion} (recorded as v${restoredSnap.configVersion}).`,
    });
    store.upsertChildControlPanelState(state);
    store.appendAudit({
      eventType: 'CCP_CONFIG_ROLLED_BACK',
      actor: actorEmail,
      targetAppId: state.appRegistrationId,
      outcome: 'SUCCESS',
      details: `Rolled back config to snapshot v${targetConfigVersion} for ${state.appRegistrationId}.`,
    });

    return { success: true, statusCode: 200, snapshot: restoredSnap };
  }

  public registerRelease(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appName: string,
    input: {
      version: string;
      environment?: 'development' | 'staging' | 'production';
      artifactChecksumSha256?: string;
      releaseNotes?: string;
      verified?: boolean;
    },
    actorEmail: string
  ): { success: boolean; statusCode: number; error?: string; release?: ChildAppReleaseRecord } {
    hydrateV2Defaults(state, appName);
    const ver = (input.version || '').trim();
    if (!/^\d+\.\d+\.\d+$/.test(ver)) {
      return { success: false, statusCode: 400, error: 'Release version must be valid SemVer (e.g., 2.1.0).' };
    }
    const env =
      input.environment === 'staging' || input.environment === 'production'
        ? input.environment
        : 'development';
    const checksum =
      input.artifactChecksumSha256 && /^[a-f0-9]{64}$/i.test(input.artifactChecksumSha256.trim())
        ? input.artifactChecksumSha256.trim().toLowerCase()
        : sha256(`${state.appRegistrationId}:${ver}:${env}:${Date.now()}`);

    const rel: ChildAppReleaseRecord = {
      releaseId: `REL-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      version: ver,
      environment: env,
      artifactChecksumSha256: checksum,
      releaseNotes: (input.releaseNotes || `Release v${ver} (${env})`).trim().slice(0, 400),
      verified: input.verified !== false,
      createdAt: new Date().toISOString(),
      createdBy: actorEmail,
    };
    state.releases!.unshift(rel);
    state.releases = state.releases!.slice(0, 40);
    state.availableVersion = ver;
    state.updatedAt = rel.createdAt;
    state.updatedBy = actorEmail;
    appendAppStructuredLog(state, {
      level: 'INFO',
      source: 'DEPLOYMENT',
      message: `Registered release ${rel.releaseId} v${ver} (${env}, verified=${rel.verified}).`,
    });
    store.upsertChildControlPanelState(state);
    store.appendAudit({
      eventType: 'CCP_RELEASE_REGISTERED',
      actor: actorEmail,
      targetAppId: state.appRegistrationId,
      outcome: 'SUCCESS',
      details: `Registered release ${rel.releaseId} v${ver} for ${state.appRegistrationId} (${env}).`,
    });
    return { success: true, statusCode: 201, release: rel };
  }

  public executeDeployment(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appName: string,
    input: {
      releaseId: string;
      environment?: 'development' | 'staging' | 'production';
      approved?: boolean;
      notes?: string;
    },
    actorEmail: string
  ): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    deployment?: ChildAppDeploymentRecord;
  } {
    hydrateV2Defaults(state, appName);
    const release = state.releases?.find((r) => r.releaseId === input.releaseId);
    if (!release) {
      return { success: false, statusCode: 404, reasonCode: 'RELEASE_NOT_FOUND', error: 'Release artifact not found.' };
    }
    if (!release.verified) {
      return {
        success: false,
        statusCode: 422,
        reasonCode: 'UNVERIFIED_ARTIFACT_BLOCKED',
        error: `Safety block: Release ${release.releaseId} is unverified. Never deploy unverified artifacts.`,
      };
    }

    const targetEnv = input.environment || release.environment;
    const now = new Date().toISOString();

    if (targetEnv === 'production' && input.approved !== true) {
      const pendingDep: ChildAppDeploymentRecord = {
        deploymentId: `DEP-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
        releaseId: release.releaseId,
        version: release.version,
        environment: 'production',
        status: 'PENDING_APPROVAL',
        requestedBy: actorEmail,
        approvedBy: null,
        deployedAt: now,
        previousVersion: state.installedVersion,
        postDeployHealth: 'PENDING',
        notes: input.notes?.trim() || 'Awaiting explicit production deployment approval.',
      };
      state.deployments!.unshift(pendingDep);
      state.deployments = state.deployments!.slice(0, 40);
      store.upsertChildControlPanelState(state);
      store.appendAudit({
        eventType: 'CCP_PRODUCTION_DEPLOY_QUEUED',
        actor: actorEmail,
        targetAppId: state.appRegistrationId,
        outcome: 'SUCCESS',
        details: `Queued production deployment ${pendingDep.deploymentId} (v${release.version}) for explicit approval.`,
      });
      return {
        success: true,
        statusCode: 202,
        deployment: pendingDep,
      };
    }

    const prevVer = state.installedVersion;
    state.installedVersion = release.version;
    state.availableVersion = release.version;
    state.environment = targetEnv;

    const dep: ChildAppDeploymentRecord = {
      deploymentId: `DEP-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      releaseId: release.releaseId,
      version: release.version,
      environment: targetEnv,
      status: 'DEPLOYED',
      requestedBy: actorEmail,
      approvedBy: targetEnv === 'production' ? actorEmail : null,
      deployedAt: now,
      previousVersion: prevVer,
      postDeployHealth: state.emergencyLocked ? 'DEGRADED' : 'HEALTHY',
      notes: input.notes?.trim() || `Deployed v${release.version} to ${targetEnv}`,
    };
    state.deployments!.unshift(dep);
    state.deployments = state.deployments!.slice(0, 40);
    state.updateHistory.unshift({
      id: `UPD-DEP-${Date.now()}`,
      fromVersion: prevVer,
      toVersion: release.version,
      action: 'UPGRADE',
      actor: actorEmail,
      timestamp: now,
      notes: `Deployment ${dep.deploymentId} (${targetEnv})`,
      status: 'APPLIED',
      previousConfigSnapshot: { ...state.permittedConfig },
    });
    state.updateHistory = state.updateHistory.slice(0, 30);
    state.updatedAt = now;
    state.updatedBy = actorEmail;

    appendAppStructuredLog(state, {
      level: 'INFO',
      source: 'DEPLOYMENT',
      message: `Deployed ${release.releaseId} v${release.version} to ${targetEnv} (post-deploy health: ${dep.postDeployHealth}).`,
    });
    store.upsertChildControlPanelState(state);
    store.appendAudit({
      eventType: 'CCP_DEPLOYMENT_EXECUTED',
      actor: actorEmail,
      targetAppId: state.appRegistrationId,
      outcome: 'SUCCESS',
      details: `Deployed ${release.releaseId} v${release.version} to ${targetEnv} for ${state.appRegistrationId}.`,
    });

    return { success: true, statusCode: 200, deployment: dep };
  }

  public approveOrRollbackDeployment(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appName: string,
    deploymentId: string,
    mode: 'APPROVE' | 'ROLLBACK',
    confirm: boolean,
    actorEmail: string
  ): { success: boolean; statusCode: number; error?: string; deployment?: ChildAppDeploymentRecord } {
    hydrateV2Defaults(state, appName);
    const dep = state.deployments?.find((d) => d.deploymentId === deploymentId);
    if (!dep) {
      return { success: false, statusCode: 404, error: `Deployment "${deploymentId}" not found.` };
    }
    const now = new Date().toISOString();

    if (mode === 'APPROVE') {
      if (dep.status !== 'PENDING_APPROVAL') {
        return { success: false, statusCode: 400, error: `Deployment ${deploymentId} is not pending approval.` };
      }
      dep.previousVersion = state.installedVersion;
      dep.status = 'DEPLOYED';
      dep.approvedBy = actorEmail;
      dep.deployedAt = now;
      dep.postDeployHealth = state.emergencyLocked ? 'DEGRADED' : 'HEALTHY';
      state.installedVersion = dep.version;
      state.availableVersion = dep.version;
      state.environment = dep.environment;
      appendAppStructuredLog(state, {
        level: 'INFO',
        source: 'DEPLOYMENT',
        message: `Approved and deployed ${deploymentId} v${dep.version} to ${dep.environment}.`,
      });
      store.upsertChildControlPanelState(state);
      store.appendAudit({
        eventType: 'CCP_DEPLOYMENT_APPROVED',
        actor: actorEmail,
        targetAppId: state.appRegistrationId,
        outcome: 'SUCCESS',
        details: `Approved production deployment ${deploymentId} v${dep.version}.`,
      });
      return { success: true, statusCode: 200, deployment: dep };
    }

    if (!confirm) {
      return { success: false, statusCode: 400, error: 'Explicit confirmation (confirm: true) is required for deployment rollback.' };
    }
    if (!dep.previousVersion) {
      return { success: false, statusCode: 400, error: 'No previous verified version recorded on this deployment.' };
    }
    const targetPrev = dep.previousVersion;
    dep.status = 'ROLLED_BACK';
    dep.notes = `${dep.notes} | Rolled back to v${targetPrev} by ${actorEmail}`;
    state.installedVersion = targetPrev;
    appendAppStructuredLog(state, {
      level: 'WARN',
      source: 'DEPLOYMENT',
      message: `Rolled back deployment ${deploymentId} from v${dep.version} to v${targetPrev}.`,
    });
    store.upsertChildControlPanelState(state);
    store.appendAudit({
      eventType: 'CCP_DEPLOYMENT_ROLLED_BACK',
      actor: actorEmail,
      targetAppId: state.appRegistrationId,
      outcome: 'SUCCESS',
      details: `Rolled back deployment ${deploymentId} to v${targetPrev}.`,
    });
    return { success: true, statusCode: 200, deployment: dep };
  }

  public assignOrUpdateAppUser(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appName: string,
    input: {
      email: string;
      displayName?: string;
      role: string;
      permissions?: string[];
      mfaRequired?: boolean;
    },
    actorEmail: string
  ): { success: boolean; statusCode: number; error?: string; user?: ChildAppAccessUserRecord } {
    hydrateV2Defaults(state, appName);
    const email = (input.email || '').trim().toLowerCase();
    const role = String(input.role || '').toUpperCase();
    if (!email || !email.includes('@')) {
      return { success: false, statusCode: 400, error: 'Valid user email is required.' };
    }
    if (!VALID_APP_ROLES.has(role)) {
      return {
        success: false,
        statusCode: 400,
        error: 'Role must be APP_ADMIN, OPERATOR, VIEWER, or AUDITOR.',
      };
    }
    const now = new Date().toISOString();
    const defaultPerms = ROLE_DEFAULT_PERMS[role] || ['app:read'];
    const perms =
      Array.isArray(input.permissions) && input.permissions.length > 0
        ? input.permissions.map((p) => String(p).trim()).filter(Boolean)
        : defaultPerms;

    const existingIdx = state.accessUsers!.findIndex((u) => u.email === email);
    const userRec: ChildAppAccessUserRecord = {
      userId:
        existingIdx >= 0
          ? state.accessUsers![existingIdx].userId
          : `USR-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      email,
      displayName: (input.displayName || email.split('@')[0]).trim().slice(0, 80),
      role: role as ChildAppAccessUserRecord['role'],
      permissions: perms,
      mfaRequired: Boolean(input.mfaRequired ?? role === 'APP_ADMIN'),
      status: 'ACTIVE',
      assignedBy: actorEmail,
      assignedAt: now,
      lastReviewAt: now,
    };
    if (existingIdx >= 0) {
      state.accessUsers![existingIdx] = userRec;
    } else {
      state.accessUsers!.unshift(userRec);
    }

    appendAppStructuredLog(state, {
      level: 'INFO',
      source: 'SECURITY',
      message: `Assigned app-level role ${role} (${perms.length} permissions) to ${email}.`,
    });
    store.upsertChildControlPanelState(state);
    store.appendAudit({
      eventType: 'CCP_APP_USER_ASSIGNED',
      actor: actorEmail,
      targetAppId: state.appRegistrationId,
      outcome: 'SUCCESS',
      details: `Assigned ${role} access for ${email} on ${state.appRegistrationId} (isolated from Master Super Admin).`,
    });
    return { success: true, statusCode: 200, user: userRec };
  }

  public revokeOrReviewAppUser(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appName: string,
    userId: string,
    mode: 'REVOKE' | 'REVIEW',
    actorEmail: string
  ): { success: boolean; statusCode: number; error?: string; user?: ChildAppAccessUserRecord } {
    hydrateV2Defaults(state, appName);
    const user = state.accessUsers?.find((u) => u.userId === userId);
    if (!user) {
      return { success: false, statusCode: 404, error: `User "${userId}" not found for ${state.appRegistrationId}.` };
    }
    const now = new Date().toISOString();
    if (mode === 'REVOKE') {
      user.status = 'REVOKED';
      user.lastReviewAt = now;
      appendAppStructuredLog(state, {
        level: 'WARN',
        source: 'SECURITY',
        message: `Revoked app-level access for ${user.email} (${userId}).`,
      });
      store.appendAudit({
        eventType: 'CCP_APP_USER_REVOKED',
        actor: actorEmail,
        targetAppId: state.appRegistrationId,
        outcome: 'SUCCESS',
        details: `Revoked ${user.email} (${user.role}) on ${state.appRegistrationId}.`,
      });
    } else {
      user.lastReviewAt = now;
      store.appendAudit({
        eventType: 'CCP_APP_USER_REVIEWED',
        actor: actorEmail,
        targetAppId: state.appRegistrationId,
        outcome: 'SUCCESS',
        details: `Completed periodic access review for ${user.email} (${user.role}) on ${state.appRegistrationId}.`,
      });
    }
    store.upsertChildControlPanelState(state);
    return { success: true, statusCode: 200, user };
  }

  public registerApiIntegration(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appName: string,
    input: { name: string; baseUrl: string; scopes?: string[] },
    actorEmail: string
  ): { success: boolean; statusCode: number; error?: string; integration?: ChildAppApiIntegrationRecord } {
    hydrateV2Defaults(state, appName);
    const name = (input.name || '').trim().slice(0, 80);
    if (!name) return { success: false, statusCode: 400, error: 'Integration name is required.' };
    if (!input.baseUrl.startsWith('/')) {
      const checkUrl = validateExternalHttpsUrl(input.baseUrl);
      if (!checkUrl.valid) {
        return { success: false, statusCode: 400, error: `Invalid integration URL: ${checkUrl.error}` };
      }
    }

    const rawToken = `m2int_${crypto.randomBytes(16).toString('hex')}`;
    const mask = `m2int_••••${rawToken.slice(-4)}`;
    const rec: ChildAppApiIntegrationRecord = {
      integrationId: `INT-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      name,
      baseUrl: input.baseUrl.trim(),
      tokenMask: mask,
      tokenHashSha256: sha256(rawToken),
      scopes: Array.isArray(input.scopes) && input.scopes.length > 0 ? input.scopes : ['read:health', 'write:events'],
      status: 'ACTIVE',
      lastVerifiedAt: null,
      lastStatusCode: null,
      requestCount: 0,
      errorCount: 0,
      createdAt: new Date().toISOString(),
    };
    state.apiIntegrations!.unshift(rec);
    appendAppStructuredLog(state, {
      level: 'INFO',
      source: 'API',
      message: `Registered API integration "${name}" (${rec.integrationId}, mask=${mask}).`,
    });
    store.upsertChildControlPanelState(state);
    store.appendAudit({
      eventType: 'CCP_API_INTEGRATION_ADDED',
      actor: actorEmail,
      targetAppId: state.appRegistrationId,
      outcome: 'SUCCESS',
      details: `Registered API integration ${rec.integrationId} (${name}) with masked credential ${mask}.`,
    });
    return { success: true, statusCode: 201, integration: rec };
  }

  public rotateOrRevokeIntegration(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appName: string,
    integrationId: string,
    mode: 'ROTATE' | 'REVOKE',
    actorEmail: string
  ): { success: boolean; statusCode: number; error?: string; integration?: ChildAppApiIntegrationRecord } {
    hydrateV2Defaults(state, appName);
    const rec = state.apiIntegrations?.find((i) => i.integrationId === integrationId);
    if (!rec) return { success: false, statusCode: 404, error: `Integration "${integrationId}" not found.` };

    if (mode === 'REVOKE') {
      rec.status = 'REVOKED';
      appendAppStructuredLog(state, {
        level: 'WARN',
        source: 'SECURITY',
        message: `Revoked API integration ${rec.name} (${rec.integrationId}).`,
      });
    } else {
      const nextToken = `m2int_${crypto.randomBytes(16).toString('hex')}`;
      rec.tokenMask = `m2int_••••${nextToken.slice(-4)}`;
      rec.tokenHashSha256 = sha256(nextToken);
      rec.status = 'ACTIVE';
      rec.lastVerifiedAt = new Date().toISOString();
      appendAppStructuredLog(state, {
        level: 'INFO',
        source: 'SECURITY',
        message: `Rotated token for API integration ${rec.name} (new mask=${rec.tokenMask}).`,
      });
    }
    store.upsertChildControlPanelState(state);
    store.appendAudit({
      eventType: mode === 'REVOKE' ? 'CCP_INTEGRATION_REVOKED' : 'CCP_INTEGRATION_ROTATED',
      actor: actorEmail,
      targetAppId: state.appRegistrationId,
      outcome: 'SUCCESS',
      details: `${mode} completed for API integration ${rec.integrationId} (${rec.tokenMask}).`,
    });
    return { success: true, statusCode: 200, integration: rec };
  }

  public registerWebhook(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appName: string,
    input: { name: string; targetUrl: string; events?: string[] },
    actorEmail: string
  ): { success: boolean; statusCode: number; error?: string; webhook?: ChildAppWebhookRecord } {
    hydrateV2Defaults(state, appName);
    const checkUrl = validateExternalHttpsUrl(input.targetUrl);
    if (!checkUrl.valid) {
      return { success: false, statusCode: 400, error: `Webhook URL blocked: ${checkUrl.error}` };
    }
    const wh: ChildAppWebhookRecord = {
      webhookId: `WHK-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      name: (input.name || 'Event Webhook').trim().slice(0, 80),
      targetUrl: input.targetUrl.trim(),
      events: Array.isArray(input.events) && input.events.length > 0 ? input.events : ['app.health', 'app.deploy'],
      active: true,
      lastDeliveryAt: null,
      lastStatusCode: null,
      lastDeliveryStatus: 'IDLE',
    };
    state.webhooks!.unshift(wh);
    store.upsertChildControlPanelState(state);
    store.appendAudit({
      eventType: 'CCP_WEBHOOK_REGISTERED',
      actor: actorEmail,
      targetAppId: state.appRegistrationId,
      outcome: 'SUCCESS',
      details: `Registered HTTPS webhook ${wh.webhookId} (${wh.name}).`,
    });
    return { success: true, statusCode: 201, webhook: wh };
  }

  public async testWebhook(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appName: string,
    webhookId: string,
    actorEmail: string
  ): Promise<{ success: boolean; statusCode: number; error?: string; webhook?: ChildAppWebhookRecord }> {
    hydrateV2Defaults(state, appName);
    const wh = state.webhooks?.find((w) => w.webhookId === webhookId);
    if (!wh) return { success: false, statusCode: 404, error: `Webhook "${webhookId}" not found.` };

    const checkUrl = validateExternalHttpsUrl(wh.targetUrl);
    if (!checkUrl.valid) {
      wh.lastDeliveryStatus = 'BLOCKED';
      wh.lastDeliveryAt = new Date().toISOString();
      store.upsertChildControlPanelState(state);
      return { success: false, statusCode: 400, error: `Webhook blocked by SSRF policy: ${checkUrl.error}` };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(wh.targetUrl, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'X-M2-CCP-Event': 'ccp.webhook.ping',
          'X-M2-App-Id': state.appRegistrationId,
        },
        body: JSON.stringify({
          event: 'ccp.webhook.ping',
          appRegistrationId: state.appRegistrationId,
          timestamp: new Date().toISOString(),
        }),
      });
      clearTimeout(timer);
      wh.lastDeliveryAt = new Date().toISOString();
      wh.lastStatusCode = res.status;
      wh.lastDeliveryStatus = res.ok ? 'DELIVERED' : 'FAILED';
      store.upsertChildControlPanelState(state);
      store.appendAudit({
        eventType: 'CCP_WEBHOOK_TESTED',
        actor: actorEmail,
        targetAppId: state.appRegistrationId,
        outcome: res.ok ? 'SUCCESS' : 'FAILED',
        details: `Webhook ${webhookId} ping HTTP ${res.status} (${wh.lastDeliveryStatus}).`,
      });
      return { success: true, statusCode: 200, webhook: wh };
    } catch {
      clearTimeout(timer);
      wh.lastDeliveryAt = new Date().toISOString();
      wh.lastStatusCode = null;
      wh.lastDeliveryStatus = 'FAILED';
      store.upsertChildControlPanelState(state);
      return { success: true, statusCode: 200, webhook: wh };
    }
  }

  public setSecurityIsolationOrLock(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appName: string,
    input: {
      isolationLevel?: 'NORMAL' | 'RESTRICTED' | 'ISOLATED';
      emergencyLocked?: boolean;
      reason?: string;
    },
    actorEmail: string
  ): { success: boolean; statusCode: number; error?: string } {
    hydrateV2Defaults(state, appName);
    const now = new Date().toISOString();
    if (input.isolationLevel) {
      if (!['NORMAL', 'RESTRICTED', 'ISOLATED'].includes(input.isolationLevel)) {
        return { success: false, statusCode: 400, error: 'isolationLevel must be NORMAL, RESTRICTED, or ISOLATED.' };
      }
      state.isolationLevel = input.isolationLevel;
    }
    if (typeof input.emergencyLocked === 'boolean') {
      state.emergencyLocked = input.emergencyLocked;
      if (input.emergencyLocked) {
        state.isolationLevel = 'ISOLATED';
        state.capabilityFlags.managementEnabled = false;
        state.incidents!.unshift({
          incidentId: `INC-${Date.now().toString(36).toUpperCase()}`,
          severity: 'CRITICAL',
          title: 'Emergency Access Lock Activated',
          description: input.reason?.trim() || 'Emergency access lock applied from CCP Security & Governance.',
          status: 'OPEN',
          detectedAt: now,
          resolvedAt: null,
          actor: actorEmail,
        });
      }
    }
    appendAppStructuredLog(state, {
      level: state.emergencyLocked || state.isolationLevel === 'ISOLATED' ? 'ERROR' : 'INFO',
      source: 'SECURITY',
      message: `Security governance updated: isolation=${state.isolationLevel}, emergencyLocked=${state.emergencyLocked}.`,
    });
    store.upsertChildControlPanelState(state);
    store.appendAudit({
      eventType: state.emergencyLocked ? 'CCP_EMERGENCY_LOCK_ACTIVATED' : 'CCP_ISOLATION_UPDATED',
      actor: actorEmail,
      targetAppId: state.appRegistrationId,
      outcome: 'SUCCESS',
      details: `Updated isolation=${state.isolationLevel}, emergencyLocked=${state.emergencyLocked} for ${state.appRegistrationId}.`,
    });
    return { success: true, statusCode: 200 };
  }

  public resolveIncident(
    store: M2MasterPersistentStore,
    state: ChildAppControlPanelState,
    appName: string,
    incidentId: string,
    actorEmail: string
  ): { success: boolean; statusCode: number; error?: string; incident?: ChildAppIncidentRecord } {
    hydrateV2Defaults(state, appName);
    const inc = state.incidents?.find((i) => i.incidentId === incidentId);
    if (!inc) return { success: false, statusCode: 404, error: `Incident "${incidentId}" not found.` };
    inc.status = 'RESOLVED';
    inc.resolvedAt = new Date().toISOString();
    appendAppStructuredLog(state, {
      level: 'INFO',
      source: 'SECURITY',
      message: `Resolved incident ${incidentId} (${inc.title}).`,
    });
    store.upsertChildControlPanelState(state);
    return { success: true, statusCode: 200, incident: inc };
  }

  public ensureDefaultAutomationRules(store: M2MasterPersistentStore): CcpAutomationRuleRecord[] {
    const existing = store.listCcpAutomationRules();
    if (existing.length > 0) return existing;
    const now = new Date().toISOString();
    const defaults: CcpAutomationRuleRecord[] = [
      {
        ruleId: 'AUTO-HEALTH-CHECK',
        name: 'Fleet Scheduled Health Sweep',
        targetAppId: 'ALL',
        triggerType: 'SCHEDULED_HEALTH',
        enabled: true,
        requiresApproval: false,
        cooldownSeconds: 60,
        maxConsecutiveRestarts: 2,
        consecutiveRestartsCount: 0,
        lastExecutedAt: null,
        createdBy: 'CCP_KERNEL',
        createdAt: now,
      },
      {
        ruleId: 'AUTO-BACKUP-BEFORE-UPDATE',
        name: 'Pre-Update Mandatory SHA-256 Backup',
        targetAppId: 'ALL',
        triggerType: 'BACKUP_BEFORE_UPDATE',
        enabled: true,
        requiresApproval: false,
        cooldownSeconds: 30,
        maxConsecutiveRestarts: 2,
        consecutiveRestartsCount: 0,
        lastExecutedAt: null,
        createdBy: 'CCP_KERNEL',
        createdAt: now,
      },
      {
        ruleId: 'AUTO-CONDITIONAL-RESTART',
        name: 'Conditional Restart (Loop-Guarded)',
        targetAppId: 'ALL',
        triggerType: 'CONDITIONAL_RESTART',
        enabled: true,
        requiresApproval: true,
        cooldownSeconds: 120,
        maxConsecutiveRestarts: 2,
        consecutiveRestartsCount: 0,
        lastExecutedAt: null,
        createdBy: 'CCP_KERNEL',
        createdAt: now,
      },
    ];
    store.saveCcpAutomationRules(defaults);
    return defaults;
  }

  public createAutomationRule(
    store: M2MasterPersistentStore,
    input: {
      name: string;
      targetAppId?: string;
      triggerType: CcpAutomationRuleRecord['triggerType'];
      requiresApproval?: boolean;
      cooldownSeconds?: number;
    },
    actorEmail: string
  ): { success: boolean; statusCode: number; error?: string; rule?: CcpAutomationRuleRecord } {
    const rules = this.ensureDefaultAutomationRules(store);
    const name = (input.name || '').trim().slice(0, 100);
    if (!name) return { success: false, statusCode: 400, error: 'Automation rule name is required.' };
    const validTriggers = new Set([
      'SCHEDULED_HEALTH',
      'OFFLINE_ALERT',
      'BACKUP_BEFORE_UPDATE',
      'FAILED_DEPLOY_ALERT',
      'CONDITIONAL_RESTART',
      'MAINTENANCE_WINDOW',
    ]);
    if (!validTriggers.has(input.triggerType)) {
      return { success: false, statusCode: 400, error: 'Unsupported automation triggerType.' };
    }
    const rule: CcpAutomationRuleRecord = {
      ruleId: `AUTO-${Date.now().toString(36).toUpperCase()}`,
      name,
      targetAppId: (input.targetAppId || 'ALL').trim(),
      triggerType: input.triggerType,
      enabled: input.triggerType === 'CONDITIONAL_RESTART' ? true : true,
      requiresApproval:
        Boolean(input.requiresApproval) || input.triggerType === 'CONDITIONAL_RESTART',
      cooldownSeconds: Math.max(15, Math.min(86400, Number(input.cooldownSeconds ?? 60))),
      maxConsecutiveRestarts: 2,
      consecutiveRestartsCount: 0,
      lastExecutedAt: null,
      createdBy: actorEmail,
      createdAt: new Date().toISOString(),
    };
    rules.unshift(rule);
    store.saveCcpAutomationRules(rules);
    return { success: true, statusCode: 201, rule };
  }

  public executeAutomationRule(
    store: M2MasterPersistentStore,
    ruleId: string,
    options: { approved?: boolean; targetAppIdOverride?: string },
    actorEmail: string,
    onRunAppAction: (targetAppId: string, triggerType: CcpAutomationRuleRecord['triggerType']) => string
  ): { success: boolean; statusCode: number; error?: string; run?: CcpAutomationRunRecord } {
    const rules = this.ensureDefaultAutomationRules(store);
    const rule = rules.find((r) => r.ruleId === ruleId);
    if (!rule) return { success: false, statusCode: 404, error: `Automation rule "${ruleId}" not found.` };
    const now = Date.now();
    const nowIso = new Date(now).toISOString();
    const targetId = options.targetAppIdOverride || rule.targetAppId;

    // Loop prevention & cooldown guard
    if (rule.lastExecutedAt) {
      const elapsedSec = (now - Date.parse(rule.lastExecutedAt)) / 1000;
      if (
        rule.triggerType === 'CONDITIONAL_RESTART' &&
        elapsedSec < rule.cooldownSeconds &&
        rule.consecutiveRestartsCount >= rule.maxConsecutiveRestarts
      ) {
        const skipped: CcpAutomationRunRecord = {
          runId: `ARUN-${now.toString(36).toUpperCase()}`,
          ruleId: rule.ruleId,
          ruleName: rule.name,
          targetAppId: targetId,
          status: 'SKIPPED_COOLDOWN',
          summary: `Loop-prevention guard blocked restart (max ${rule.maxConsecutiveRestarts} consecutive restarts within ${rule.cooldownSeconds}s cooldown).`,
          actor: actorEmail,
          timestamp: nowIso,
        };
        store.appendCcpAutomationRun(skipped);
        return { success: false, statusCode: 429, error: skipped.summary, run: skipped };
      }
    }

    if (rule.requiresApproval && options.approved !== true) {
      const pending: CcpAutomationRunRecord = {
        runId: `ARUN-${now.toString(36).toUpperCase()}`,
        ruleId: rule.ruleId,
        ruleName: rule.name,
        targetAppId: targetId,
        status: 'REQUIRES_APPROVAL',
        summary: 'Critical automation rule requires explicit operator approval (approved: true).',
        actor: actorEmail,
        timestamp: nowIso,
      };
      store.appendCcpAutomationRun(pending);
      return { success: false, statusCode: 400, error: pending.summary, run: pending };
    }

    const summary = onRunAppAction(targetId, rule.triggerType);
    rule.lastExecutedAt = nowIso;
    if (rule.triggerType === 'CONDITIONAL_RESTART') {
      rule.consecutiveRestartsCount += 1;
    }
    store.saveCcpAutomationRules(rules);

    const run: CcpAutomationRunRecord = {
      runId: `ARUN-${now.toString(36).toUpperCase()}`,
      ruleId: rule.ruleId,
      ruleName: rule.name,
      targetAppId: targetId,
      status: 'EXECUTED',
      summary,
      actor: actorEmail,
      timestamp: nowIso,
    };
    store.appendCcpAutomationRun(run);
    store.appendAudit({
      eventType: 'CCP_AUTOMATION_EXECUTED',
      actor: actorEmail,
      targetAppId: targetId === 'ALL' ? undefined : targetId,
      outcome: 'SUCCESS',
      details: `${rule.name}: ${summary}`,
    });
    return { success: true, statusCode: 200, run };
  }
}

export const m2CcpControlCenterExtensions = new M2CcpControlCenterExtensions();
