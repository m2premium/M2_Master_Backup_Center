// src/services/m2UniversalChildTrackingEngine.ts
// M2-CMD-CHILD-TRACKING-001 & M2-CMD-FATHER-TRACKING-002 (v2.0.0)
// Location Tracking & Device Monitoring Engine
// Implements:
// - Authenticated GPS ingestion (App token + Device credential + Guardian expiry/consent + OS permission)
// - Last Known Location & Location History with strict Family/Child isolation
// - Device Online/Offline/Standby Status & Connection Health Monitoring
// - Real-time Synchronization & Guardian Permission Updates

import {
  DeviceConnectionHealth,
  GpsLocationPoint,
  GuardianConnectionRecord,
  OsLocationPermissionState,
  RegisteredTrackingDevice,
  TrackingPermissionPolicy,
} from '../types/m2UniversalChildTrackingTypes';
import { m2UniversalChildTrackingApiProvider } from './m2UniversalChildTrackingApiProvider';
import {
  assertCrossFamilyIsolation,
  verifyChildAppAuthorization,
  verifyDeviceCredential,
} from './m2UniversalChildTrackingSecurity';
import { m2TrackingEcosystemEventBus } from './m2TrackingEcosystemSync';

export interface GpsUpdateInput {
  appRegistrationId: string;
  deviceId: string;
  accessToken: string;
  deviceAccessToken?: string;
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
  altitudeMeters?: number;
  speedMps?: number;
  city?: string;
  country?: string;
  captureMode?: 'FOREGROUND_GPS' | 'BACKGROUND_GPS';
  osPermissionState: OsLocationPermissionState;
  batteryPct?: number;
  networkType?: string;
  recordedAt?: string;
}

export class M2UniversalChildTrackingEngine {
  private static instance: M2UniversalChildTrackingEngine;

  private constructor() {}

  public static getInstance(): M2UniversalChildTrackingEngine {
    if (!M2UniversalChildTrackingEngine.instance) {
      M2UniversalChildTrackingEngine.instance = new M2UniversalChildTrackingEngine();
    }
    return M2UniversalChildTrackingEngine.instance;
  }

  /**
   * Record GPS Location Update (Enforces App token, optional Device token,
   * active enrollment, guardian non-expired consent, cross-family isolation,
   * parent permission approval, and OS-level location permission).
   */
  public recordGpsLocationUpdate(input: GpsUpdateInput): {
    success: boolean;
    location?: GpsLocationPoint;
    reasonCode?: string;
    error?: string;
  } {
    const snap = m2UniversalChildTrackingApiProvider.internalGetMutableSnapshot();
    const app = snap.registeredApps.find((a) => a.appRegistrationId === input.appRegistrationId);
    const device = snap.devices.find((d) => d.deviceId === input.deviceId);

    const authCheck = verifyChildAppAuthorization(app, input.accessToken);
    if (!authCheck.authorized || !app) {
      if (app) app.usageMetrics.rejectedRequests += 1;
      m2UniversalChildTrackingApiProvider.recordActivity({
        method: 'POST',
        endpoint: '/api/m2-child-tracking/tracking/location',
        appRegistrationId: input.appRegistrationId,
        deviceId: input.deviceId,
        actorRole: 'CHILD_APP',
        statusCode: 401,
        outcome: 'SECURITY_BLOCKED',
        summary: authCheck.reasonMessage || 'Unauthorized GPS update rejected.',
      });
      m2UniversalChildTrackingApiProvider.recordAudit({
        eventType: 'UNAUTHORIZED_ACCESS_REJECTED',
        actorId: input.appRegistrationId,
        actorRole: 'CHILD_APP',
        targetId: input.deviceId,
        severity: 'CRITICAL',
        outcome: 'BLOCKED',
        details: authCheck.reasonMessage || 'Unauthorized Child App rejected.',
      });
      m2UniversalChildTrackingApiProvider.raiseSecurityAlert({
        severity: 'CRITICAL',
        category: 'UNAUTHORIZED_ACCESS',
        targetId: input.appRegistrationId,
        familyScopeId: app?.familyScopeId,
        message: `Blocked unauthorized location push from ${input.appRegistrationId}: ${authCheck.reasonCode}`,
      });
      m2UniversalChildTrackingApiProvider.internalCommitMutation();
      return {
        success: false,
        reasonCode: authCheck.reasonCode,
        error: authCheck.reasonMessage,
      };
    }

    if (!device) {
      app.usageMetrics.rejectedRequests += 1;
      return {
        success: false,
        reasonCode: 'DEVICE_NOT_FOUND',
        error: `Paired tracking device ${input.deviceId} not found.`,
      };
    }

    const guardian = snap.guardians.find((g) => g.guardianId === device.guardianId);
    const isolation = assertCrossFamilyIsolation({
      actorRole: 'CHILD_APP',
      requesterApp: app,
      guardian,
      targetDevice: device,
    });
    if (!isolation.allowed) {
      app.usageMetrics.rejectedRequests += 1;
      m2UniversalChildTrackingApiProvider.recordActivity({
        method: 'POST',
        endpoint: '/api/m2-child-tracking/tracking/location',
        appRegistrationId: input.appRegistrationId,
        deviceId: input.deviceId,
        actorRole: 'CHILD_APP',
        statusCode: 403,
        outcome: 'SECURITY_BLOCKED',
        summary: isolation.reasonMessage || 'Cross-child GPS push blocked.',
      });
      m2UniversalChildTrackingApiProvider.recordAudit({
        eventType: 'CROSS_CHILD_ACCESS_BLOCKED',
        actorId: input.appRegistrationId,
        actorRole: 'CHILD_APP',
        targetId: input.deviceId,
        familyScopeId: device.familyScopeId,
        severity: 'CRITICAL',
        outcome: 'BLOCKED',
        details: isolation.reasonMessage || 'Cross-child access blocked.',
      });
      m2UniversalChildTrackingApiProvider.raiseSecurityAlert({
        severity: 'CRITICAL',
        category: isolation.reasonCode?.includes('EXPIRED')
          ? 'AUTHORIZATION_EXPIRED'
          : 'CROSS_FAMILY_ATTEMPT',
        targetId: device.deviceId,
        familyScopeId: device.familyScopeId,
        message: isolation.reasonMessage || 'Blocked isolated GPS ingestion.',
      });
      m2UniversalChildTrackingApiProvider.internalCommitMutation();
      return {
        success: false,
        reasonCode: isolation.reasonCode,
        error: isolation.reasonMessage,
      };
    }

    const devCredCheck = verifyDeviceCredential(device, input.deviceAccessToken);
    if (!devCredCheck.valid) {
      app.usageMetrics.rejectedRequests += 1;
      m2UniversalChildTrackingApiProvider.recordAudit({
        eventType: 'UNAUTHORIZED_ACCESS_REJECTED',
        actorId: device.deviceId,
        actorRole: 'CHILD_APP',
        targetId: device.deviceId,
        familyScopeId: device.familyScopeId,
        severity: 'CRITICAL',
        outcome: 'BLOCKED',
        details: devCredCheck.reasonMessage || 'Device credential rejected.',
      });
      m2UniversalChildTrackingApiProvider.internalCommitMutation();
      return {
        success: false,
        reasonCode: devCredCheck.reasonCode,
        error: devCredCheck.reasonMessage,
      };
    }

    if (!device.trackingActive) {
      return {
        success: false,
        reasonCode: 'TRACKING_NOT_ACTIVE',
        error: 'Tracking connection is not active yet or permission was revoked.',
      };
    }

    if (input.osPermissionState !== 'granted') {
      return {
        success: false,
        reasonCode: 'OS_LOCATION_PERMISSION_REQUIRED',
        error: `OS-level location permission is "${input.osPermissionState}". Explicit OS permission grant is required before GPS telemetry.`,
      };
    }

    const mode = input.captureMode || 'FOREGROUND_GPS';
    if (mode === 'FOREGROUND_GPS' && !device.permissions.foregroundGps) {
      return {
        success: false,
        reasonCode: 'FOREGROUND_PERMISSION_DENIED',
        error: 'Parent/guardian has not approved foreground GPS tracking permission.',
      };
    }

    if (mode === 'BACKGROUND_GPS') {
      if (!snap.config.allowBackgroundLocationWhenPermitted || !device.permissions.backgroundLocation) {
        return {
          success: false,
          reasonCode: 'BACKGROUND_LOCATION_NOT_PERMITTED',
          error: 'Background location is permitted only when enabled centrally AND explicitly approved by parent/guardian with OS consent.',
        };
      }
    }

    const nowIso = new Date().toISOString();
    const recordedIso = input.recordedAt || nowIso;
    const point: GpsLocationPoint = {
      id: `LOC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      deviceId: device.deviceId,
      childId: device.childId,
      familyScopeId: device.familyScopeId,
      latitude: Number(input.latitude.toFixed(6)),
      longitude: Number(input.longitude.toFixed(6)),
      accuracyMeters: input.accuracyMeters ?? 8.5,
      altitudeMeters: input.altitudeMeters,
      speedMps: input.speedMps,
      city: input.city || device.lastKnownLocation?.city || 'Verified GPS Coordinates',
      country: input.country || device.lastKnownLocation?.country || 'Global',
      captureMode: mode,
      osPermissionState: input.osPermissionState,
      recordedAt: recordedIso,
      syncedAt: nowIso,
      verifiedByTokenId: app.credential.accessTokenId,
    };

    device.lastKnownLocation = point;
    device.locationHistory.unshift(point);
    const maxPts = snap.config.maxHistoryPointsPerDevice || 250;
    if (device.locationHistory.length > maxPts) {
      device.locationHistory = device.locationHistory.slice(0, maxPts);
    }
    device.onlineStatus = 'ONLINE';
    device.lastSeenAt = nowIso;
    device.lastSyncAt = nowIso;
    device.permissions.osLocationPermission = input.osPermissionState;
    device.health = {
      ...device.health,
      status: 'HEALTHY',
      batteryPct: input.batteryPct ?? device.health.batteryPct,
      networkType: input.networkType ?? device.health.networkType,
      consecutiveFailures: 0,
      lastHealthCheckAt: nowIso,
    };

    app.connectionStatus = 'CONNECTED';
    app.authStatus = 'AUTHENTICATED';
    app.lastSyncedAt = nowIso;
    app.usageMetrics.totalRequests += 1;
    app.usageMetrics.successfulSyncs += 1;
    app.usageMetrics.lastApiCallAt = nowIso;
    snap.config.lastSynchronizationAt = nowIso;

    m2UniversalChildTrackingApiProvider.recordActivity({
      method: 'POST',
      endpoint: '/api/m2-child-tracking/tracking/location',
      appRegistrationId: app.appRegistrationId,
      deviceId: device.deviceId,
      guardianId: device.guardianId,
      actorRole: 'CHILD_APP',
      statusCode: 200,
      outcome: 'SUCCESS',
      summary: `${mode} location updated (${point.latitude}, ${point.longitude}) for ${device.childDisplayName}.`,
    });
    m2UniversalChildTrackingApiProvider.recordAudit({
      eventType: 'LOCATION_UPDATED',
      actorId: app.appRegistrationId,
      actorRole: 'CHILD_APP',
      targetId: device.deviceId,
      familyScopeId: device.familyScopeId,
      severity: 'INFO',
      outcome: 'ALLOWED',
      details: `GPS point ${point.id} verified & stored for child ${device.childId}.`,
    });
    m2UniversalChildTrackingApiProvider.internalCommitMutation();
    m2TrackingEcosystemEventBus.publish({
      type: 'LOCATION_UPDATED',
      sourceModule: 'SATELLITE',
      appRegistrationId: app.appRegistrationId,
      registrationId: app.registrationId || null,
      packageIdentity: app.packageIdentity,
      summary: `Verified ${mode} GPS location received for "${app.appName}".`,
      timestamp: point.recordedAt,
    });

    return { success: true, location: point };
  }

  /**
   * Get Last Known Location & Tracking History (Enforces RBAC + Cross-Family/Cross-Child Isolation)
   */
  public getTrackingHistoryForAuthorizedActor(params: {
    deviceId: string;
    actorRole: 'PARENT' | 'GUARDIAN' | 'OWNER_ADMIN' | 'CHILD_APP';
    guardianId?: string;
    appRegistrationId?: string;
    accessToken?: string;
  }): {
    allowed: boolean;
    lastKnownLocation?: GpsLocationPoint | null;
    history?: GpsLocationPoint[];
    reasonCode?: string;
    error?: string;
  } {
    const snap = m2UniversalChildTrackingApiProvider.internalGetMutableSnapshot();
    const device = snap.devices.find((d) => d.deviceId === params.deviceId);
    if (!device) {
      return { allowed: false, reasonCode: 'DEVICE_NOT_FOUND', error: 'Device not found.' };
    }

    let requesterApp = undefined;
    if (params.actorRole === 'CHILD_APP') {
      requesterApp = snap.registeredApps.find(
        (a) => a.appRegistrationId === params.appRegistrationId
      );
      const auth = verifyChildAppAuthorization(requesterApp, params.accessToken);
      if (!auth.authorized) {
        return {
          allowed: false,
          reasonCode: auth.reasonCode,
          error: auth.reasonMessage,
        };
      }
    }

    const guardian = params.guardianId
      ? snap.guardians.find((g) => g.guardianId === params.guardianId)
      : params.actorRole === 'CHILD_APP'
      ? snap.guardians.find((g) => g.guardianId === device.guardianId)
      : undefined;

    const isolation = assertCrossFamilyIsolation({
      actorRole: params.actorRole,
      guardian,
      requesterApp,
      targetDevice: device,
    });

    if (!isolation.allowed) {
      m2UniversalChildTrackingApiProvider.recordActivity({
        method: 'GET',
        endpoint: `/api/m2-child-tracking/tracking/history/${params.deviceId}`,
        deviceId: params.deviceId,
        guardianId: params.guardianId,
        appRegistrationId: params.appRegistrationId,
        actorRole: params.actorRole,
        statusCode: 403,
        outcome: 'SECURITY_BLOCKED',
        summary: isolation.reasonMessage || 'Cross-child history access rejected.',
      });
      m2UniversalChildTrackingApiProvider.recordAudit({
        eventType: 'CROSS_CHILD_ACCESS_BLOCKED',
        actorId: params.guardianId || params.appRegistrationId || 'UNKNOWN_ACTOR',
        actorRole: params.actorRole,
        targetId: params.deviceId,
        familyScopeId: device.familyScopeId,
        severity: 'CRITICAL',
        outcome: 'BLOCKED',
        details: isolation.reasonMessage || 'Cross-child access rejected.',
      });
      m2UniversalChildTrackingApiProvider.raiseSecurityAlert({
        severity: 'CRITICAL',
        category: 'CROSS_FAMILY_ATTEMPT',
        targetId: params.deviceId,
        familyScopeId: device.familyScopeId,
        message: isolation.reasonMessage || 'Cross-family history query blocked.',
      });
      m2UniversalChildTrackingApiProvider.internalCommitMutation();
      return {
        allowed: false,
        reasonCode: isolation.reasonCode,
        error: isolation.reasonMessage,
      };
    }

    return {
      allowed: true,
      lastKnownLocation: device.lastKnownLocation,
      history: [...device.locationHistory],
    };
  }

  /**
   * Retrieve Device Status (Phase 3 & 6) with authorization & isolation checks
   */
  public getDeviceStatusForAuthorizedActor(params: {
    deviceId: string;
    actorRole: 'PARENT' | 'GUARDIAN' | 'OWNER_ADMIN' | 'CHILD_APP';
    guardianId?: string;
    appRegistrationId?: string;
    accessToken?: string;
  }): {
    allowed: boolean;
    device?: RegisteredTrackingDevice;
    appConnectionStatus?: string;
    reasonCode?: string;
    error?: string;
  } {
    const snap = m2UniversalChildTrackingApiProvider.internalGetMutableSnapshot();
    const device = snap.devices.find((d) => d.deviceId === params.deviceId);
    if (!device) {
      return { allowed: false, reasonCode: 'DEVICE_NOT_FOUND', error: 'Device not found.' };
    }

    const app = snap.registeredApps.find((a) => a.appRegistrationId === device.appRegistrationId);
    let requesterApp = undefined;

    if (params.actorRole === 'CHILD_APP') {
      requesterApp = snap.registeredApps.find(
        (a) => a.appRegistrationId === params.appRegistrationId
      );
      const auth = verifyChildAppAuthorization(requesterApp, params.accessToken);
      if (!auth.authorized) {
        return { allowed: false, reasonCode: auth.reasonCode, error: auth.reasonMessage };
      }
    }

    const guardian = params.guardianId
      ? snap.guardians.find((g) => g.guardianId === params.guardianId)
      : params.actorRole === 'CHILD_APP'
      ? snap.guardians.find((g) => g.guardianId === device.guardianId)
      : undefined;

    const isolation = assertCrossFamilyIsolation({
      actorRole: params.actorRole,
      guardian,
      requesterApp,
      targetDevice: device,
    });

    if (!isolation.allowed) {
      return { allowed: false, reasonCode: isolation.reasonCode, error: isolation.reasonMessage };
    }

    return {
      allowed: true,
      device: JSON.parse(JSON.stringify(device)),
      appConnectionStatus: app?.connectionStatus || 'DISCONNECTED',
    };
  }

  /**
   * Update Device Online / Offline Status & Last Seen Timestamp
   */
  public setDeviceOnlineStatus(
    deviceId: string,
    appRegistrationId: string,
    accessToken: string,
    onlineStatus: 'ONLINE' | 'OFFLINE' | 'STANDBY'
  ): { success: boolean; device?: RegisteredTrackingDevice; error?: string } {
    const snap = m2UniversalChildTrackingApiProvider.internalGetMutableSnapshot();
    const app = snap.registeredApps.find((a) => a.appRegistrationId === appRegistrationId);
    const device = snap.devices.find((d) => d.deviceId === deviceId);

    const authCheck = verifyChildAppAuthorization(app, accessToken);
    if (!authCheck.authorized || !app || !device || device.appRegistrationId !== appRegistrationId) {
      return { success: false, error: authCheck.reasonMessage || 'Unauthorized status update.' };
    }

    const nowIso = new Date().toISOString();
    device.onlineStatus = onlineStatus;
    device.lastSeenAt = nowIso;
    device.health.status = onlineStatus === 'OFFLINE' ? 'OFFLINE' : 'HEALTHY';
    device.health.lastHealthCheckAt = nowIso;
    app.connectionStatus = onlineStatus === 'OFFLINE' ? 'DISCONNECTED' : 'CONNECTED';

    m2UniversalChildTrackingApiProvider.internalCommitMutation();
    return { success: true, device: JSON.parse(JSON.stringify(device)) };
  }

  /**
   * Tracking Synchronization & Connection Health Monitoring
   */
  public synchronizeDeviceTracking(
    deviceId: string,
    appRegistrationId: string,
    accessToken: string,
    healthPatch?: Partial<DeviceConnectionHealth>
  ): { success: boolean; syncedAt?: string; health?: DeviceConnectionHealth; error?: string } {
    const snap = m2UniversalChildTrackingApiProvider.internalGetMutableSnapshot();
    const app = snap.registeredApps.find((a) => a.appRegistrationId === appRegistrationId);
    const device = snap.devices.find((d) => d.deviceId === deviceId);

    const authCheck = verifyChildAppAuthorization(app, accessToken);
    if (!authCheck.authorized || !app || !device) {
      return { success: false, error: authCheck.reasonMessage || 'Sync authorization failed.' };
    }

    const isolation = assertCrossFamilyIsolation({
      actorRole: 'CHILD_APP',
      requesterApp: app,
      targetDevice: device,
    });
    if (!isolation.allowed) {
      return { success: false, error: isolation.reasonMessage };
    }

    const nowIso = new Date().toISOString();
    device.lastSyncAt = nowIso;
    device.lastSeenAt = nowIso;
    device.onlineStatus = 'ONLINE';
    device.health = {
      ...device.health,
      ...healthPatch,
      status: 'HEALTHY',
      lastHealthCheckAt: nowIso,
    };
    app.connectionStatus = 'CONNECTED';
    app.lastSyncedAt = nowIso;
    app.usageMetrics.totalRequests += 1;
    app.usageMetrics.successfulSyncs += 1;
    app.usageMetrics.lastApiCallAt = nowIso;
    snap.config.lastSynchronizationAt = nowIso;

    m2UniversalChildTrackingApiProvider.recordActivity({
      method: 'POST',
      endpoint: '/api/m2-child-tracking/tracking/sync',
      appRegistrationId,
      deviceId,
      actorRole: 'CHILD_APP',
      statusCode: 200,
      outcome: 'SUCCESS',
      summary: `Synchronized device ${deviceId} health & telemetry.`,
    });
    m2UniversalChildTrackingApiProvider.internalCommitMutation();

    return {
      success: true,
      syncedAt: nowIso,
      health: { ...device.health },
    };
  }

  /**
   * Authorized Guardian Permission Updates (with OS permission guard)
   */
  public updateDevicePermissionsByGuardian(
    deviceId: string,
    guardianId: string,
    patch: Partial<TrackingPermissionPolicy>
  ): { success: boolean; permissions?: TrackingPermissionPolicy; error?: string } {
    const snap = m2UniversalChildTrackingApiProvider.internalGetMutableSnapshot();
    const device = snap.devices.find((d) => d.deviceId === deviceId);
    const guardian = snap.guardians.find((g) => g.guardianId === guardianId);
    if (!device || !guardian) {
      return { success: false, error: 'Device or guardian not found.' };
    }

    const isolation = assertCrossFamilyIsolation({
      actorRole: guardian.role === 'OWNER_ADMIN' ? 'OWNER_ADMIN' : 'GUARDIAN',
      guardian,
      targetDevice: device,
    });
    if (!isolation.allowed) {
      m2UniversalChildTrackingApiProvider.recordAudit({
        eventType: 'CROSS_CHILD_ACCESS_BLOCKED',
        actorId: guardianId,
        actorRole: guardian.role,
        targetId: deviceId,
        familyScopeId: device.familyScopeId,
        severity: 'CRITICAL',
        outcome: 'BLOCKED',
        details: isolation.reasonMessage || 'Permission change blocked.',
      });
      m2UniversalChildTrackingApiProvider.internalCommitMutation();
      return { success: false, error: isolation.reasonMessage };
    }

    const nextOsPerm = patch.osLocationPermission ?? device.permissions.osLocationPermission;
    const requestedBackground = patch.backgroundLocation ?? device.permissions.backgroundLocation;
    const backgroundAllowed =
      requestedBackground &&
      nextOsPerm === 'granted' &&
      snap.config.allowBackgroundLocationWhenPermitted;

    const nowIso = new Date().toISOString();
    device.permissions = {
      ...device.permissions,
      ...patch,
      osLocationPermission: nextOsPerm,
      backgroundLocation: backgroundAllowed,
      approvedByGuardianId: guardian.guardianId,
      approvedAt: nowIso,
    };

    if (device.permissions.foregroundGps && nextOsPerm === 'granted') {
      device.trackingActive = true;
    }

    m2UniversalChildTrackingApiProvider.recordAudit({
      eventType: 'PERMISSIONS_APPROVED',
      actorId: guardian.guardianId,
      actorRole: guardian.role,
      targetId: deviceId,
      familyScopeId: device.familyScopeId,
      severity: 'INFO',
      outcome: 'ALLOWED',
      details: `Updated permissions (FG=${device.permissions.foregroundGps}, BG=${device.permissions.backgroundLocation}, OS=${nextOsPerm}).`,
    });
    m2UniversalChildTrackingApiProvider.internalCommitMutation();

    return { success: true, permissions: { ...device.permissions } };
  }

  public getAuthorizedDevicesForGuardian(guardianId: string): RegisteredTrackingDevice[] {
    const snap = m2UniversalChildTrackingApiProvider.internalGetMutableSnapshot();
    const guardian = snap.guardians.find((g) => g.guardianId === guardianId);
    if (!guardian || !guardian.authenticated) return [];

    return snap.devices
      .filter((dev) => {
        const res = assertCrossFamilyIsolation({
          actorRole: guardian.role === 'OWNER_ADMIN' ? 'OWNER_ADMIN' : 'GUARDIAN',
          guardian,
          targetDevice: dev,
        });
        return res.allowed;
      })
      .map((d) => JSON.parse(JSON.stringify(d)));
  }

  public getGuardianConnections(): GuardianConnectionRecord[] {
    return m2UniversalChildTrackingApiProvider.getSnapshot().guardians;
  }

  public getConnectionHealthSummary(): {
    totalDevices: number;
    onlineDevices: number;
    healthyDevices: number;
    revokedDevices: number;
    averageLatencyMs: number;
  } {
    const devices = m2UniversalChildTrackingApiProvider.getSnapshot().devices;
    const totalDevices = devices.length;
    const onlineDevices = devices.filter((d) => d.onlineStatus === 'ONLINE').length;
    const healthyDevices = devices.filter((d) => d.health.status === 'HEALTHY').length;
    const revokedDevices = devices.filter((d) => d.health.status === 'REVOKED').length;
    const averageLatencyMs =
      totalDevices > 0
        ? Math.round(devices.reduce((acc, d) => acc + (d.health.latencyMs || 0), 0) / totalDevices)
        : 0;
    return { totalDevices, onlineDevices, healthyDevices, revokedDevices, averageLatencyMs };
  }
}

export const m2UniversalChildTrackingEngine = M2UniversalChildTrackingEngine.getInstance();
