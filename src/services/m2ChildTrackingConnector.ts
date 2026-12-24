// src/services/m2ChildTrackingConnector.ts
// M2-CMD-FATHER-TRACKING-002 — PHASE 8: Official Lightweight Universal Child App Connector
// Contract ID: m2ChildTrackingConnector
// Purpose: Clean, lightweight client connector for authorized M2 Child Apps (e.g., M2 Schools, M2 Hotels, M2 AI Intelligence).
// SECURITY POLICY:
// - Strictly lightweight: Contains ZERO Father-level administration, fleet auditing, or dashboard controls.
// - Contains ZERO master API secrets or private Father keys.
// - Uses real HTTP calls against the official M2 Master Father Tracking API.

import {
  ChildAppConnectionPhaseStatus,
  M2ConnectionValidationResult,
  M2TrackingConnectionContract,
  OsLocationPermissionState,
  TrackingEndpointEnvironmentClassification,
  TrackingPermissionPolicy,
} from '../types/m2UniversalChildTrackingTypes';
import {
  CANONICAL_TRACKING_API_VERSION,
  classifyTrackingEndpointEnvironment,
  parseTrackingApiConfigurationInput,
  validateStrictTrackingEndpointUrl,
} from './m2ChildTrackingContract';

export const CHILD_TRACKING_CONNECTOR_CONTRACT_ID = 'm2ChildTrackingConnector' as const;

export interface ChildConnectorState {
  apiEndpoint: string;
  apiIdentifier: string;
  apiVersion: string;
  connectionStatus: ChildAppConnectionPhaseStatus;
  environment: TrackingEndpointEnvironmentClassification;
  authorizationStatus: 'AUTHORIZED' | 'AUTHORIZATION_REQUIRED' | 'UNAUTHORIZED' | 'REVOKED';
  trackingPermissionStatus: 'GRANTED' | 'NOT_GRANTED';
  lastValidationError: string | null;
  lastValidatedAt: string | null;
  appRegistrationId: string | null;
  appName: string;
  appVersion: string;
  packageIdentity: string;
  familyScopeId: string;
  accessToken: string | null;
  refreshToken: string | null;
  guardianId: string | null;
  childId: string | null;
  deviceId: string | null;
  deviceAccessToken: string | null;
  connected: boolean;
}

export class M2ChildTrackingConnectorClient {
  private state: ChildConnectorState;

  constructor(options: {
    apiEndpoint?: string;
    apiIdentifier?: string;
    apiVersion?: string;
    appRegistrationId?: string;
    appName: string;
    appVersion?: string;
    packageIdentity: string;
    familyScopeId?: string;
  }) {
    const cleanEndpoint = (options.apiEndpoint || '').replace(/\/+$/, '');
    const env = classifyTrackingEndpointEnvironment(cleanEndpoint);
    this.state = {
      apiEndpoint: cleanEndpoint,
      apiIdentifier: options.apiIdentifier || 'M2-FATHER-TRACKING-API',
      apiVersion: options.apiVersion || CANONICAL_TRACKING_API_VERSION,
      connectionStatus: cleanEndpoint ? 'CONFIGURED' : 'NOT CONFIGURED',
      environment: env,
      authorizationStatus: 'AUTHORIZATION_REQUIRED',
      trackingPermissionStatus: 'NOT_GRANTED',
      lastValidationError: null,
      lastValidatedAt: null,
      appRegistrationId: options.appRegistrationId || null,
      appName: options.appName,
      appVersion: options.appVersion || '1.0.0',
      packageIdentity: options.packageIdentity,
      familyScopeId: options.familyScopeId || '',
      accessToken: null,
      refreshToken: null,
      guardianId: null,
      childId: null,
      deviceId: null,
      deviceAccessToken: null,
      connected: false,
    };
  }

  public getState(): ChildConnectorState {
    return { ...this.state };
  }

  /**
   * OPTION A — Configure via clean HTTPS API URL + API Identifier (Strictly rejects JSON in URL field)
   */
  public configureWithApiUrl(input: {
    apiUrl: string;
    apiIdentifier?: string;
    apiVersion?: string;
    appRegistrationId?: string;
    requireHttpsTls?: boolean;
  }): { ok: boolean; status: ChildAppConnectionPhaseStatus; error?: string; state: ChildConnectorState } {
    const urlCheck = validateStrictTrackingEndpointUrl(
      input.apiUrl,
      input.requireHttpsTls ?? true
    );
    if (!urlCheck.valid) {
      this.state.connectionStatus = 'INVALID CONFIGURATION';
      this.state.connected = false;
      this.state.lastValidationError = urlCheck.reason || 'Invalid API URL.';
      return {
        ok: false,
        status: 'INVALID CONFIGURATION',
        error: this.state.lastValidationError,
        state: this.getState(),
      };
    }

    const nextId = (input.apiIdentifier || this.state.apiIdentifier || 'M2-FATHER-TRACKING-API').trim();
    const nextVer = (input.apiVersion || this.state.apiVersion || CANONICAL_TRACKING_API_VERSION).trim();

    this.state.apiEndpoint = urlCheck.normalizedUrl;
    this.state.apiIdentifier = nextId;
    this.state.apiVersion = nextVer;
    this.state.environment = urlCheck.environment;
    if (input.appRegistrationId) {
      this.state.appRegistrationId = input.appRegistrationId;
    } else if (nextId.startsWith('M2-API-')) {
      this.state.appRegistrationId = nextId.slice(7);
    }
    this.state.connectionStatus = 'CONFIGURED';
    this.state.connected = false; // Must never claim CONNECTED before an actual verified request
    this.state.lastValidationError = null;

    return { ok: true, status: 'CONFIGURED', state: this.getState() };
  }

  /**
   * OPTION B — Import M2-Generated Structured JSON Configuration (auto-extracts URL, Identifier, Version)
   */
  public importApiConfiguration(
    rawJson: string | Record<string, unknown>,
    options?: { requireHttpsTls?: boolean }
  ): {
    ok: boolean;
    status: ChildAppConnectionPhaseStatus;
    contract?: M2TrackingConnectionContract;
    error?: string;
    state: ChildConnectorState;
  } {
    const parsed = parseTrackingApiConfigurationInput(rawJson, options);
    if (!parsed.valid || !parsed.contract) {
      this.state.connectionStatus = 'INVALID CONFIGURATION';
      this.state.connected = false;
      this.state.lastValidationError = parsed.error || 'Invalid configuration JSON.';
      return {
        ok: false,
        status: 'INVALID CONFIGURATION',
        error: this.state.lastValidationError,
        state: this.getState(),
      };
    }

    const c = parsed.contract;
    this.state.apiEndpoint = c.baseUrl;
    this.state.apiIdentifier = c.apiIdentifier;
    this.state.apiVersion = c.apiVersion;
    this.state.appRegistrationId =
      c.appRegistrationId !== 'UNASSIGNED_CHILD_APP' ? c.appRegistrationId : this.state.appRegistrationId;
    this.state.environment = classifyTrackingEndpointEnvironment(c.baseUrl);
    this.state.connectionStatus = 'CONFIGURED';
    this.state.connected = false;
    this.state.lastValidationError = null;

    return {
      ok: true,
      status: 'CONFIGURED',
      contract: c,
      state: this.getState(),
    };
  }

  /**
   * PHASE 4 — Real HTTP Connectivity & Contract Validation Test (Never fakes CONNECTED)
   */
  public async connectToM2Master(options?: {
    accessToken?: string;
    requireAuthToken?: boolean;
  }): Promise<M2ConnectionValidationResult> {
    const startedAt = Date.now();
    const nowIso = new Date().toISOString();
    const token = options?.accessToken ?? this.state.accessToken ?? undefined;

    if (!this.state.apiEndpoint) {
      this.state.connectionStatus = 'NOT CONFIGURED';
      this.state.connected = false;
      this.state.lastValidationError = 'M2 Tracking API URL is not configured.';
      return {
        success: false,
        connectionStatus: 'NOT CONFIGURED',
        httpStatus: 0,
        endpoint: '',
        apiIdentifier: this.state.apiIdentifier,
        apiVersion: this.state.apiVersion,
        appRegistrationId: this.state.appRegistrationId,
        environmentLabel: 'INVALID ENDPOINT',
        environmentKind: 'INVALID',
        tlsVerified: false,
        endpointReachable: false,
        apiIdentifierCompatible: false,
        apiVersionCompatible: false,
        childAppRegistered: false,
        authenticated: false,
        authorizationStatus: 'UNAUTHORIZED',
        trackingPermissionStatus: 'NOT_GRANTED',
        trackingActive: false,
        serverHealth: 'UNKNOWN',
        latencyMs: 0,
        reasonCode: 'NOT_CONFIGURED',
        message: this.state.lastValidationError,
        validatedAt: nowIso,
      };
    }

    const urlCheck = validateStrictTrackingEndpointUrl(this.state.apiEndpoint, true);
    if (!urlCheck.valid) {
      this.state.connectionStatus = 'INVALID CONFIGURATION';
      this.state.connected = false;
      this.state.lastValidationError = urlCheck.reason || 'Malformed API endpoint URL.';
      return {
        success: false,
        connectionStatus: 'INVALID CONFIGURATION',
        httpStatus: 400,
        endpoint: this.state.apiEndpoint,
        apiIdentifier: this.state.apiIdentifier,
        apiVersion: this.state.apiVersion,
        appRegistrationId: this.state.appRegistrationId,
        environmentLabel: urlCheck.environment.environmentLabel,
        environmentKind: urlCheck.environment.environmentKind,
        tlsVerified: false,
        endpointReachable: false,
        apiIdentifierCompatible: false,
        apiVersionCompatible: false,
        childAppRegistered: false,
        authenticated: false,
        authorizationStatus: 'UNAUTHORIZED',
        trackingPermissionStatus: 'NOT_GRANTED',
        trackingActive: false,
        serverHealth: 'UNKNOWN',
        latencyMs: 0,
        reasonCode: urlCheck.reasonCode,
        message: this.state.lastValidationError,
        validatedAt: nowIso,
      };
    }

    this.state.connectionStatus = 'CONNECTING';
    try {
      // Step 1: Verify server health endpoint reachability & expected JSON shape
      const healthRes = await fetch(this.endpointUrl('/health'));
      if (!healthRes.ok && healthRes.status !== 503) {
        this.state.connectionStatus = 'CONNECTION FAILED';
        this.state.connected = false;
        this.state.lastValidationError = `Endpoint health check returned HTTP ${healthRes.status}.`;
        return {
          success: false,
          connectionStatus: 'CONNECTION FAILED',
          httpStatus: healthRes.status,
          endpoint: urlCheck.normalizedUrl,
          apiIdentifier: this.state.apiIdentifier,
          apiVersion: this.state.apiVersion,
          appRegistrationId: this.state.appRegistrationId,
          environmentLabel: urlCheck.environment.environmentLabel,
          environmentKind: urlCheck.environment.environmentKind,
          tlsVerified: urlCheck.tlsVerified,
          endpointReachable: false,
          apiIdentifierCompatible: false,
          apiVersionCompatible: false,
          childAppRegistered: false,
          authenticated: false,
          authorizationStatus: 'UNAUTHORIZED',
          trackingPermissionStatus: 'NOT_GRANTED',
          trackingActive: false,
          serverHealth: 'UNREACHABLE',
          latencyMs: Date.now() - startedAt,
          reasonCode: 'HEALTH_HTTP_ERROR',
          message: this.state.lastValidationError,
          validatedAt: nowIso,
        };
      }

      // Step 2: Execute real contract handshake validation
      const res = await fetch(this.endpointUrl('/connection/validate'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          endpointUrl: urlCheck.normalizedUrl,
          apiIdentifier: this.state.apiIdentifier,
          apiVersion: this.state.apiVersion,
          appRegistrationId: this.state.appRegistrationId,
          requireAuthToken: options?.requireAuthToken ?? false,
        }),
      });

      const data = (await res.json()) as M2ConnectionValidationResult;
      if (!data || typeof data.connectionStatus !== 'string') {
        this.state.connectionStatus = 'INVALID CONFIGURATION';
        this.state.connected = false;
        this.state.lastValidationError = 'Unexpected response schema from M2 Master endpoint.';
        return {
          success: false,
          connectionStatus: 'INVALID CONFIGURATION',
          httpStatus: res.status,
          endpoint: urlCheck.normalizedUrl,
          apiIdentifier: this.state.apiIdentifier,
          apiVersion: this.state.apiVersion,
          appRegistrationId: this.state.appRegistrationId,
          environmentLabel: urlCheck.environment.environmentLabel,
          environmentKind: urlCheck.environment.environmentKind,
          tlsVerified: urlCheck.tlsVerified,
          endpointReachable: true,
          apiIdentifierCompatible: false,
          apiVersionCompatible: false,
          childAppRegistered: false,
          authenticated: false,
          authorizationStatus: 'UNAUTHORIZED',
          trackingPermissionStatus: 'NOT_GRANTED',
          trackingActive: false,
          serverHealth: 'INVALID_RESPONSE',
          latencyMs: Date.now() - startedAt,
          reasonCode: 'UNEXPECTED_RESPONSE_FORMAT',
          message: this.state.lastValidationError,
          validatedAt: nowIso,
        };
      }

      this.state.connectionStatus = data.connectionStatus;
      this.state.connected = data.connectionStatus === 'CONNECTED';
      this.state.authorizationStatus = data.authorizationStatus;
      this.state.trackingPermissionStatus = data.trackingPermissionStatus;
      this.state.environment = urlCheck.environment;
      this.state.lastValidatedAt = data.validatedAt || nowIso;
      this.state.lastValidationError = data.success ? null : data.message;
      return data;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error connecting to M2 Master API.';
      this.state.connectionStatus = 'CONNECTION FAILED';
      this.state.connected = false;
      this.state.lastValidationError = msg;
      return {
        success: false,
        connectionStatus: 'CONNECTION FAILED',
        httpStatus: 0,
        endpoint: urlCheck.normalizedUrl,
        apiIdentifier: this.state.apiIdentifier,
        apiVersion: this.state.apiVersion,
        appRegistrationId: this.state.appRegistrationId,
        environmentLabel: urlCheck.environment.environmentLabel,
        environmentKind: urlCheck.environment.environmentKind,
        tlsVerified: urlCheck.tlsVerified,
        endpointReachable: false,
        apiIdentifierCompatible: false,
        apiVersionCompatible: false,
        childAppRegistered: false,
        authenticated: false,
        authorizationStatus: 'UNAUTHORIZED',
        trackingPermissionStatus: 'NOT_GRANTED',
        trackingActive: false,
        serverHealth: 'UNREACHABLE',
        latencyMs: Date.now() - startedAt,
        reasonCode: 'NETWORK_ERROR',
        message: msg,
        validatedAt: nowIso,
      };
    }
  }

  private endpointUrl(path: string): string {
    const base = this.state.apiEndpoint.replace(/\/+$/, '');
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${base}${cleanPath}`;
  }

  /**
   * 1. Obtain the official M2 Master API endpoint from M2 Master discovery route.
   */
  public async obtainOfficialEndpoint(masterBaseUrl: string): Promise<{
    ok: boolean;
    status: number;
    activeEndpoint?: string;
    protocolVersion?: string;
    environmentLabel?: string;
    error?: string;
  }> {
    const cleanBase = masterBaseUrl.replace(/\/+$/, '');
    const res = await fetch(`${cleanBase}/api/m2-child-tracking/config`);
    const data = await res.json();
    if (!res.ok || !data.success) {
      return { ok: false, status: res.status, error: data.error || 'Discovery failed' };
    }
    const discovered: string = data.config?.activeEndpoint || '/api/m2-child-tracking';
    if (discovered.startsWith('http') && !discovered.includes('m2-master.internal')) {
      this.state.apiEndpoint = discovered.replace(/\/+$/, '');
    } else if (discovered.includes('m2-master.internal')) {
      this.state.apiEndpoint = `${cleanBase}/api/m2-child-tracking`;
    } else {
      this.state.apiEndpoint = `${cleanBase}${discovered.startsWith('/') ? discovered : `/${discovered}`}`.replace(/\/+$/, '');
    }

    this.state.environment = classifyTrackingEndpointEnvironment(this.state.apiEndpoint);
    this.state.connectionStatus = 'CONFIGURED';

    return {
      ok: true,
      status: res.status,
      activeEndpoint: this.state.apiEndpoint,
      protocolVersion: data.config?.protocolVersion,
      environmentLabel: this.state.environment.environmentLabel,
    };
  }

  /**
   * 2. Register Child Application with M2 Master Father Tracking Authority.
   */
  public async registerApplication(input?: {
    platform?: 'Android' | 'iOS' | 'Web' | 'PWA' | 'Windows' | 'Linux' | 'macOS' | 'Multi-Target';
    familyScopeId?: string;
  }): Promise<{
    ok: boolean;
    status: number;
    appRegistrationId?: string;
    familyScopeId?: string;
    error?: string;
  }> {
    const res = await fetch(this.endpointUrl('/apps/register'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: this.state.appName,
        appVersion: this.state.appVersion,
        packageIdentity: this.state.packageIdentity,
        platform: input?.platform || 'Android',
        familyScopeId: input?.familyScopeId || this.state.familyScopeId || undefined,
        classification: 'CHILD_APP',
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      return { ok: false, status: res.status, error: data.error || 'App registration failed' };
    }
    this.state.appRegistrationId = data.app.appRegistrationId;
    this.state.familyScopeId = data.app.familyScopeId;
    this.state.accessToken = data.ephemeralCredentials?.accessToken || null;
    this.state.refreshToken = data.ephemeralCredentials?.refreshToken || null;

    return {
      ok: true,
      status: res.status,
      appRegistrationId: this.state.appRegistrationId || undefined,
      familyScopeId: this.state.familyScopeId,
    };
  }

  /**
   * 3. Authenticate Child App securely with M2 Master & support token refresh.
   */
  public async authenticate(): Promise<{
    ok: boolean;
    status: number;
    authenticated?: boolean;
    authStatus?: string;
    error?: string;
  }> {
    const res = await fetch(this.endpointUrl('/auth/authenticate'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.state.accessToken ? { Authorization: `Bearer ${this.state.accessToken}` } : {}),
      },
      body: JSON.stringify({
        appRegistrationId: this.state.appRegistrationId,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      this.state.connected = false;
      return { ok: false, status: res.status, authenticated: false, error: data.error };
    }
    this.state.connected = true;
    return {
      ok: true,
      status: res.status,
      authenticated: true,
      authStatus: data.authStatus,
    };
  }

  public async refreshAccessToken(): Promise<{ ok: boolean; status: number; error?: string }> {
    const res = await fetch(this.endpointUrl('/tokens/refresh'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appRegistrationId: this.state.appRegistrationId,
        refreshToken: this.state.refreshToken,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      return { ok: false, status: res.status, error: data.error };
    }
    this.state.accessToken = data.accessToken;
    this.state.refreshToken = data.refreshToken;
    return { ok: true, status: res.status };
  }

  /**
   * 4. Pair Authorized Device under Verified Guardian Scope.
   */
  public async pairAuthorizedDevice(input: {
    guardianId: string;
    childId: string;
    childDisplayName: string;
    deviceName: string;
    platform?: string;
    osVersion?: string;
    permissions?: Partial<TrackingPermissionPolicy>;
  }): Promise<{
    ok: boolean;
    status: number;
    deviceId?: string;
    error?: string;
  }> {
    const res = await fetch(this.endpointUrl('/devices/enroll'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.state.accessToken ? { Authorization: `Bearer ${this.state.accessToken}` } : {}),
      },
      body: JSON.stringify({
        appRegistrationId: this.state.appRegistrationId,
        guardianId: input.guardianId,
        childId: input.childId,
        childDisplayName: input.childDisplayName,
        deviceName: input.deviceName,
        platform: input.platform || 'Android',
        osVersion: input.osVersion || 'Android 15',
        permissions: input.permissions,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      return { ok: false, status: res.status, error: data.error || 'Device pairing failed' };
    }
    this.state.guardianId = input.guardianId;
    this.state.childId = input.childId;
    this.state.deviceId = data.device.deviceId;
    this.state.deviceAccessToken = data.deviceAccessToken || null;
    this.state.connected = true;
    return {
      ok: true,
      status: res.status,
      deviceId: this.state.deviceId || undefined,
    };
  }

  /**
   * 5. Request or Update Tracking Permission through Guardian Scope.
   */
  public async requestTrackingPermission(
    permissions: Partial<TrackingPermissionPolicy>
  ): Promise<{ ok: boolean; status: number; permissions?: TrackingPermissionPolicy; error?: string }> {
    const res = await fetch(this.endpointUrl('/permissions'), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: this.state.deviceId,
        guardianId: this.state.guardianId,
        ...permissions,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      return { ok: false, status: res.status, error: data.error };
    }
    return { ok: true, status: res.status, permissions: data.permissions };
  }

  /**
   * 6. Synchronize Authorized Location Data.
   */
  public async syncAuthorizedLocation(input: {
    latitude: number;
    longitude: number;
    accuracyMeters?: number;
    city?: string;
    country?: string;
    captureMode?: 'FOREGROUND_GPS' | 'BACKGROUND_GPS';
    osPermissionState: OsLocationPermissionState;
    batteryPct?: number;
    deviceIdOverride?: string;
  }): Promise<{ ok: boolean; status: number; locationId?: string; reasonCode?: string; error?: string }> {
    const res = await fetch(this.endpointUrl('/tracking/location'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.state.accessToken ? { Authorization: `Bearer ${this.state.accessToken}` } : {}),
      },
      body: JSON.stringify({
        appRegistrationId: this.state.appRegistrationId,
        deviceId: input.deviceIdOverride || this.state.deviceId,
        deviceAccessToken: this.state.deviceAccessToken,
        latitude: input.latitude,
        longitude: input.longitude,
        accuracyMeters: input.accuracyMeters ?? 6.5,
        city: input.city,
        country: input.country,
        captureMode: input.captureMode || 'FOREGROUND_GPS',
        osPermissionState: input.osPermissionState,
        batteryPct: input.batteryPct,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      return {
        ok: false,
        status: res.status,
        reasonCode: data.reasonCode,
        error: data.error || 'Location sync rejected',
      };
    }
    return { ok: true, status: res.status, locationId: data.location?.id };
  }

  /**
   * 7. Retrieve Connection & Device Status.
   */
  public async getConnectionStatus(deviceIdOverride?: string): Promise<{
    ok: boolean;
    status: number;
    onlineStatus?: string;
    trackingActive?: boolean;
    appConnectionStatus?: string;
    error?: string;
  }> {
    const targetDev = deviceIdOverride || this.state.deviceId;
    const url = new URL(this.endpointUrl(`/devices/${encodeURIComponent(targetDev || '')}/status`));
    url.searchParams.set('actorRole', 'CHILD_APP');
    if (this.state.appRegistrationId) {
      url.searchParams.set('appRegistrationId', this.state.appRegistrationId);
    }

    const res = await fetch(url.toString(), {
      headers: {
        ...(this.state.accessToken ? { Authorization: `Bearer ${this.state.accessToken}` } : {}),
      },
    });
    const data = await res.json();
    if (!res.ok || !data.allowed) {
      return { ok: false, status: res.status, error: data.error };
    }
    return {
      ok: true,
      status: res.status,
      onlineStatus: data.device?.onlineStatus,
      trackingActive: data.device?.trackingActive,
      appConnectionStatus: data.appConnectionStatus,
    };
  }

  /**
   * 8. Disconnect / Revoke Child Authorization cleanly.
   */
  public async disconnectAndRevoke(reason: string = 'Child App disconnected'): Promise<{
    ok: boolean;
    status: number;
    error?: string;
  }> {
    const res = await fetch(this.endpointUrl('/guardians/revoke'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guardianId: this.state.guardianId,
        childId: this.state.childId,
        deviceId: this.state.deviceId,
        reason,
      }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      this.state.connected = false;
    }
    return { ok: res.ok && data.success, status: res.status, error: data.error };
  }
}

export const m2ChildTrackingConnector = {
  contractId: CHILD_TRACKING_CONNECTOR_CONTRACT_ID,
  validateEndpointUrl: validateStrictTrackingEndpointUrl,
  parseConfigurationJson: parseTrackingApiConfigurationInput,
  classifyEnvironment: classifyTrackingEndpointEnvironment,
  createClient: (options: {
    apiEndpoint?: string;
    apiIdentifier?: string;
    apiVersion?: string;
    appRegistrationId?: string;
    appName: string;
    appVersion?: string;
    packageIdentity: string;
    familyScopeId?: string;
  }) => new M2ChildTrackingConnectorClient(options),
};
