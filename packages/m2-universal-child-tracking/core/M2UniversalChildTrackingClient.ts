// packages/m2-universal-child-tracking/core/M2UniversalChildTrackingClient.ts
// M2 Universal Child Tracking Connector (M2-UCTC v1.0.0)
// Framework-Independent Client SDK implementing the full 12-function public contract.

import { createDefaultStorageAdapter } from '../adapters/index';
import { M2MasterHttpTransport } from '../api/index';
import { refreshChildAppTokens } from '../authentication/index';
import {
  M2_CANONICAL_CONTRACT_VERSION,
  M2_DEFAULT_API_IDENTIFIER,
  M2_UCTC_VERSION,
  buildManualUrlContract,
  parseM2ConfigurationJson,
} from '../configuration/index';
import { executeRemoteConnectionValidation } from '../connection/index';
import {
  requestAndEnrollTrackingPermissions,
  revokeRemoteGuardianConsent,
} from '../consent/index';
import {
  activateRemoteTrackingSession,
  canActivateAuthorizedTracking,
  stopRemoteTrackingSession,
  validateLocationCoordinates,
} from '../location/index';
import {
  detectExistingInstallation,
  performRemoteAppRegistration,
  recordInstallationManifest,
} from '../registration/index';
import { classifyEndpointEnvironment } from '../security/index';
import {
  purgeOfflineQueue,
  readOfflineQueue,
  synchronizeTrackingPayload,
} from '../synchronization/index';
import {
  M2UctcContract,
  M2UctcInitOptions,
  M2UctcInstallManifestReceipt,
  M2UctcLocationInput,
  M2UctcOperationResult,
  M2UctcPermissionRequest,
  M2UctcRegisterInput,
  M2UctcRegisterResult,
  M2UctcState,
  M2UctcStorageAdapter,
  M2UctcSyncResult,
  M2UctcValidationResult,
} from '../types/index';

export class M2UniversalChildTrackingClient {
  private readonly storage: M2UctcStorageAdapter;
  private readonly transport: M2MasterHttpTransport;
  private readonly requireHttpsTls: boolean;
  private state: M2UctcState;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private deviceAccessToken: string | null = null;
  private guardianMeta: { fullName?: string; email?: string } = {};

  constructor(options: M2UctcInitOptions) {
    this.storage = options.storageAdapter || createDefaultStorageAdapter();
    this.transport = new M2MasterHttpTransport(options.fetchFn);
    this.requireHttpsTls = options.requireHttpsTls ?? true;

    const cleanUrl = (options.apiBaseUrl || '').trim().replace(/\/+$/, '');
    const env = cleanUrl
      ? classifyEndpointEnvironment(cleanUrl)
      : {
          environmentKind: 'INVALID' as const,
          environmentLabel: 'INVALID ENDPOINT' as const,
          warning: null,
        };

    this.state = {
      initialized: true,
      connectorVersion: M2_UCTC_VERSION,
      contractVersion: M2_CANONICAL_CONTRACT_VERSION,
      childAppId: options.childAppId,
      appName: options.appName,
      appVersion: options.appVersion || '1.0.0',
      packageIdentity: options.packageIdentity,
      platform: options.platform || 'Web',
      familyScopeId: options.familyScopeId || '',
      appRegistrationId: null,
      apiBaseUrl: cleanUrl,
      apiIdentifier: options.apiIdentifier || M2_DEFAULT_API_IDENTIFIER,
      apiVersion: options.apiVersion || M2_CANONICAL_CONTRACT_VERSION,
      environmentLabel: env.environmentLabel,
      environmentKind: env.environmentKind,
      connectionStatus: cleanUrl ? 'CONFIGURED' : 'NOT CONFIGURED',
      authorizationStatus: 'AUTHORIZATION_REQUIRED',
      trackingPermissionStatus: 'NOT_GRANTED',
      osLocationPermission: 'prompt',
      guardianConsentGranted: false,
      trackingActive: false,
      connected: false,
      guardianId: null,
      childId: null,
      deviceId: null,
      offlineQueueLength: readOfflineQueue(this.storage, options.childAppId).length,
      lastValidatedAt: null,
      lastSyncedAt: null,
      lastError: null,
    };

    recordInstallationManifest(this.storage, {
      childAppId: options.childAppId,
      appName: options.appName,
      packageIdentity: options.packageIdentity,
    });
  }

  public getState(): M2UctcState {
    return {
      ...this.state,
      offlineQueueLength: readOfflineQueue(this.storage, this.state.childAppId).length,
    };
  }

  public getInstallReceipt(): M2UctcInstallManifestReceipt | null {
    return detectExistingInstallation(this.storage, this.state.childAppId);
  }

  public setAccessToken(token: string | null): void {
    this.accessToken = token;
  }

  /**
   * STEP 3 — Import M2 Master Tracking API Configuration (Option A URL or Option B JSON).
   * Strictly rejects JSON payloads submitted as URLs.
   */
  public importConfiguration(
    input:
      | string
      | Record<string, unknown>
      | { apiUrl: string; apiIdentifier?: string; apiVersion?: string; appRegistrationId?: string }
  ): M2UctcOperationResult<M2UctcContract> {
    let parsed: {
      valid: boolean;
      contract?: M2UctcContract;
      errorCode?: string;
      error?: string;
    };

    if (typeof input === 'object' && input !== null && 'apiUrl' in input) {
      parsed = buildManualUrlContract({
        apiBaseUrl: String((input as any).apiUrl || ''),
        apiIdentifier: (input as any).apiIdentifier,
        apiVersion: (input as any).apiVersion,
        appRegistrationId:
          (input as any).appRegistrationId || this.state.appRegistrationId || undefined,
        requireHttpsTls: this.requireHttpsTls,
      });
    } else if (typeof input === 'string' && !input.trim().startsWith('{')) {
      // Plain URL string -> treat via strict URL validation (Option A)
      parsed = buildManualUrlContract({
        apiBaseUrl: input,
        apiIdentifier: this.state.apiIdentifier,
        apiVersion: this.state.apiVersion,
        appRegistrationId: this.state.appRegistrationId || undefined,
        requireHttpsTls: this.requireHttpsTls,
      });
    } else {
      parsed = parseM2ConfigurationJson(input as any, {
        requireHttpsTls: this.requireHttpsTls,
      });
    }

    if (!parsed.valid || !parsed.contract) {
      this.state.connectionStatus = 'INVALID CONFIGURATION';
      this.state.connected = false;
      this.state.lastError = parsed.error || 'Invalid configuration.';
      return {
        success: false,
        reasonCode: parsed.errorCode,
        error: this.state.lastError,
        state: this.getState(),
      };
    }

    const c = parsed.contract;
    this.state.apiBaseUrl = c.baseUrl;
    this.state.apiIdentifier = c.apiIdentifier;
    this.state.apiVersion = c.apiVersion;
    this.state.contractVersion = c.contractVersion;
    this.state.environmentLabel = c.environmentLabel;
    this.state.environmentKind = c.environmentKind;
    if (c.appRegistrationId && c.appRegistrationId !== 'UNASSIGNED_CHILD_APP') {
      this.state.appRegistrationId = c.appRegistrationId;
    }
    this.state.connectionStatus = 'CONFIGURED';
    this.state.connected = false;
    this.state.lastError = null;

    return {
      success: true,
      data: c,
      state: this.getState(),
    };
  }

  /**
   * STEP 4 — Register unique Child App identity under M2 Master.
   */
  public async registerChildApp(
    input?: M2UctcRegisterInput
  ): Promise<M2UctcOperationResult<M2UctcRegisterResult>> {
    if (!this.state.apiBaseUrl) {
      return {
        success: false,
        reasonCode: 'NOT_CONFIGURED',
        error: 'Configure M2 Master API Base URL before registering Child App.',
        state: this.getState(),
      };
    }

    const res = await performRemoteAppRegistration({
      transport: this.transport,
      apiBaseUrl: this.state.apiBaseUrl,
      defaultAppName: this.state.appName,
      defaultAppVersion: this.state.appVersion,
      defaultPackageIdentity: this.state.packageIdentity,
      defaultPlatform: this.state.platform,
      defaultFamilyScopeId: this.state.familyScopeId,
      input,
    });

    if (!res.success || !res.appRegistrationId) {
      this.state.lastError = res.error || 'Registration failed.';
      return {
        success: false,
        reasonCode: 'REGISTRATION_FAILED',
        error: this.state.lastError,
        data: res,
        state: this.getState(),
      };
    }

    this.state.appRegistrationId = res.appRegistrationId;
    this.state.apiIdentifier = `M2-API-${res.appRegistrationId}`;
    if (res.familyScopeId) {
      this.state.familyScopeId = res.familyScopeId;
    }
    this.accessToken = res.accessToken || null;
    this.refreshToken = res.refreshToken || null;
    this.state.lastError = null;

    return {
      success: true,
      statusCode: 201,
      data: res,
      state: this.getState(),
    };
  }

  /**
   * STEP 5 — Validate M2 Master connection via real HTTP /health + /connection/validate.
   * Connection NEVER automatically enables location tracking.
   */
  public async validateConnection(options?: {
    requireAuthToken?: boolean;
  }): Promise<M2UctcValidationResult> {
    this.state.connectionStatus = 'CONNECTING';
    const res = await executeRemoteConnectionValidation({
      transport: this.transport,
      apiBaseUrl: this.state.apiBaseUrl,
      apiIdentifier: this.state.apiIdentifier,
      apiVersion: this.state.apiVersion,
      appRegistrationId: this.state.appRegistrationId,
      accessToken: this.accessToken,
      requireHttpsTls: this.requireHttpsTls,
      requireAuthToken: options?.requireAuthToken ?? Boolean(this.state.appRegistrationId),
    });

    this.state.connectionStatus = res.connectionStatus;
    this.state.connected = res.connectionStatus === 'CONNECTED';
    this.state.authorizationStatus = res.authorizationStatus;
    this.state.trackingPermissionStatus = res.trackingPermissionStatus;
    this.state.trackingActive = res.trackingActive;
    this.state.environmentLabel = res.environmentLabel;
    this.state.environmentKind = res.environmentKind;
    this.state.lastValidatedAt = res.validatedAt;
    this.state.lastError = res.success ? null : res.message;

    return res;
  }

  public async connectToM2Master(): Promise<M2UctcValidationResult> {
    return this.validateConnection();
  }

  public async disconnectFromM2Master(reason?: string): Promise<M2UctcOperationResult> {
    if (this.state.apiBaseUrl && this.state.appRegistrationId) {
      const base = this.state.apiBaseUrl.replace(/\/+$/, '');
      await this.transport.requestJson<any>(
        `${base}/apps/${encodeURIComponent(this.state.appRegistrationId)}/disconnect`,
        {
          method: 'POST',
          body: { reason: reason || 'Disconnected via M2-UCTC client' },
        }
      );
    }

    this.state.connected = false;
    this.state.trackingActive = false;
    this.state.connectionStatus = this.state.apiBaseUrl ? 'CONFIGURED' : 'NOT CONFIGURED';
    this.state.lastError = null;
    return {
      success: true,
      state: this.getState(),
    };
  }

  public async refreshTokens(): Promise<{ ok: boolean; error?: string }> {
    if (!this.state.apiBaseUrl || !this.state.appRegistrationId || !this.refreshToken) {
      return { ok: false, error: 'Missing registered app or refresh token.' };
    }
    const res = await refreshChildAppTokens({
      transport: this.transport,
      apiBaseUrl: this.state.apiBaseUrl,
      appRegistrationId: this.state.appRegistrationId,
      refreshToken: this.refreshToken,
    });
    if (res.ok && res.accessToken) {
      this.accessToken = res.accessToken;
      this.refreshToken = res.refreshToken || this.refreshToken;
      return { ok: true };
    }
    return { ok: false, error: res.error };
  }

  /**
   * STEP 6 — Request Guardian Authorization & OS Location Permission (cannot bypass OS consent).
   */
  public async requestTrackingPermission(
    request: M2UctcPermissionRequest
  ): Promise<M2UctcOperationResult> {
    if (!this.state.appRegistrationId || !this.state.apiBaseUrl) {
      return {
        success: false,
        reasonCode: 'MISSING_REGISTRATION',
        error: 'Child App must be configured and registered before requesting permissions.',
        state: this.getState(),
      };
    }

    const res = await requestAndEnrollTrackingPermissions({
      transport: this.transport,
      apiBaseUrl: this.state.apiBaseUrl,
      appRegistrationId: this.state.appRegistrationId,
      familyScopeId: this.state.familyScopeId,
      accessToken: this.accessToken,
      platform: this.state.platform,
      appName: this.state.appName,
      request,
    });

    if (!res.success) {
      this.state.authorizationStatus = res.authorizationStatus;
      this.state.trackingPermissionStatus = res.trackingPermissionStatus;
      this.state.osLocationPermission = res.osLocationPermission;
      this.state.guardianConsentGranted = false;
      this.state.lastError = res.error || 'Permission request rejected.';
      return {
        success: false,
        reasonCode: 'PERMISSION_OR_CONSENT_DENIED',
        error: this.state.lastError,
        state: this.getState(),
      };
    }

    this.guardianMeta = {
      fullName: request.guardianFullName,
      email: request.guardianEmail,
    };
    this.state.guardianId = res.guardianId || null;
    this.state.childId = res.childId || null;
    this.state.deviceId = res.deviceId || null;
    this.deviceAccessToken = res.deviceAccessToken || null;
    this.state.authorizationStatus = 'AUTHORIZED';
    this.state.trackingPermissionStatus = 'GRANTED';
    this.state.osLocationPermission = res.osLocationPermission;
    this.state.guardianConsentGranted = true;
    this.state.lastError = null;

    return {
      success: true,
      state: this.getState(),
    };
  }

  /**
   * STEP 7 — Start Authorized Tracking (strictly blocked until Connected + Consent + OS Permission).
   */
  public async startAuthorizedTracking(): Promise<M2UctcOperationResult> {
    const gate = canActivateAuthorizedTracking({
      connected: this.state.connected,
      authorizationStatus: this.state.authorizationStatus,
      trackingPermissionStatus: this.state.trackingPermissionStatus,
      guardianConsentGranted: this.state.guardianConsentGranted,
      osLocationPermission: this.state.osLocationPermission,
      appRegistrationId: this.state.appRegistrationId,
      deviceId: this.state.deviceId,
    });

    if (!gate.allowed || !this.state.appRegistrationId) {
      this.state.trackingActive = false;
      this.state.lastError = gate.error || 'Tracking activation prerequisites not met.';
      return {
        success: false,
        reasonCode: 'TRACKING_GATE_BLOCKED',
        error: this.state.lastError,
        state: this.getState(),
      };
    }

    const remote = await activateRemoteTrackingSession({
      transport: this.transport,
      apiBaseUrl: this.state.apiBaseUrl,
      appRegistrationId: this.state.appRegistrationId,
      guardianFullName: this.guardianMeta.fullName,
      guardianEmail: this.guardianMeta.email,
    });

    if (!remote.ok) {
      this.state.trackingActive = false;
      this.state.lastError = remote.error || 'Failed to activate tracking session on M2 Master.';
      return {
        success: false,
        reasonCode: 'REMOTE_ACTIVATION_REJECTED',
        error: this.state.lastError,
        state: this.getState(),
      };
    }

    this.state.trackingActive = true;
    this.state.lastError = null;
    return {
      success: true,
      state: this.getState(),
    };
  }

  public async stopTracking(reason?: string): Promise<M2UctcOperationResult> {
    if (this.state.apiBaseUrl && this.state.appRegistrationId) {
      await stopRemoteTrackingSession({
        transport: this.transport,
        apiBaseUrl: this.state.apiBaseUrl,
        appRegistrationId: this.state.appRegistrationId,
        reason,
      });
    }
    this.state.trackingActive = false;
    return {
      success: true,
      state: this.getState(),
    };
  }

  public async synchronizeTrackingData(
    point?: M2UctcLocationInput
  ): Promise<M2UctcSyncResult & { state: M2UctcState }> {
    if (point) {
      const coordCheck = validateLocationCoordinates(point);
      if (!coordCheck.valid) {
        return {
          success: false,
          syncedCount: 0,
          queuedCount: this.getState().offlineQueueLength,
          reasonCode: 'INVALID_COORDINATES',
          error: coordCheck.error,
          state: this.getState(),
        };
      }
    }

    const syncRes = await synchronizeTrackingPayload({
      transport: this.transport,
      storage: this.storage,
      childAppId: this.state.childAppId,
      apiBaseUrl: this.state.apiBaseUrl,
      appRegistrationId: this.state.appRegistrationId,
      deviceId: this.state.deviceId,
      accessToken: this.accessToken,
      deviceAccessToken: this.deviceAccessToken,
      trackingActive: this.state.trackingActive,
      authorizationStatus: this.state.authorizationStatus,
      osLocationPermission: this.state.osLocationPermission,
      point,
    });

    this.state.offlineQueueLength = syncRes.queuedCount;
    if (syncRes.syncedCount > 0) {
      this.state.lastSyncedAt = new Date().toISOString();
    }
    if (!syncRes.success && syncRes.reasonCode && syncRes.reasonCode.startsWith('HTTP_401')) {
      this.state.authorizationStatus = 'REVOKED';
      this.state.trackingActive = false;
      this.state.connected = false;
      this.state.connectionStatus = 'AUTHORIZATION REQUIRED';
    }
    this.state.lastError = syncRes.error || null;

    return {
      ...syncRes,
      state: this.getState(),
    };
  }

  public async revokeM2Authorization(reason?: string): Promise<M2UctcOperationResult> {
    if (this.state.apiBaseUrl) {
      await revokeRemoteGuardianConsent({
        transport: this.transport,
        apiBaseUrl: this.state.apiBaseUrl,
        guardianId: this.state.guardianId,
        childId: this.state.childId,
        deviceId: this.state.deviceId,
        reason,
      });
    }

    purgeOfflineQueue(this.storage, this.state.childAppId);
    this.accessToken = null;
    this.refreshToken = null;
    this.deviceAccessToken = null;
    this.state.trackingActive = false;
    this.state.connected = false;
    this.state.guardianConsentGranted = false;
    this.state.authorizationStatus = 'REVOKED';
    this.state.trackingPermissionStatus = 'NOT_GRANTED';
    this.state.connectionStatus = 'AUTHORIZATION REQUIRED';
    this.state.offlineQueueLength = 0;

    return {
      success: true,
      state: this.getState(),
    };
  }
}
