// packages/m2-universal-child-tracking/consent/index.ts
// Consent & Permission Governance: Never bypasses OS permissions or Guardian Consent.

import { M2MasterHttpTransport } from '../api/index';
import { isOsLocationPermissionGranted } from '../security/index';
import {
  M2UctcChildPlatform,
  M2UctcPermissionRequest,
  M2UctcPermissionResult,
} from '../types/index';

export async function requestAndEnrollTrackingPermissions(params: {
  transport: M2MasterHttpTransport;
  apiBaseUrl: string;
  appRegistrationId: string;
  familyScopeId: string;
  accessToken: string | null;
  platform: M2UctcChildPlatform;
  appName: string;
  request: M2UctcPermissionRequest;
}): Promise<
  M2UctcPermissionResult & {
    childId?: string;
    deviceAccessToken?: string;
  }
> {
  if (!params.request.guardianConsentGranted) {
    return {
      success: false,
      authorizationStatus: 'AUTHORIZATION_REQUIRED',
      trackingPermissionStatus: 'NOT_GRANTED',
      foregroundGps: false,
      backgroundLocation: false,
      osLocationPermission: params.request.osLocationPermission,
      error: 'Explicit guardian/user consent must be granted before enabling tracking.',
    };
  }

  if (!isOsLocationPermissionGranted(params.request.osLocationPermission)) {
    return {
      success: false,
      authorizationStatus: 'AUTHORIZATION_REQUIRED',
      trackingPermissionStatus: 'NOT_GRANTED',
      foregroundGps: false,
      backgroundLocation: false,
      osLocationPermission: params.request.osLocationPermission,
      error: `OS location permission is "${params.request.osLocationPermission}". Operating-system permission cannot be bypassed.`,
    };
  }

  const base = params.apiBaseUrl.replace(/\/+$/, '');
  const childId =
    params.request.childId || `CHILD-${params.appRegistrationId.slice(-4)}-${Date.now().toString(36).slice(-3).toUpperCase()}`;

  // Step 1: Authorize guardian scope
  const gRes = await params.transport.requestJson<any>(`${base}/guardians/authorize`, {
    method: 'POST',
    body: {
      guardianId: params.request.guardianId,
      fullName: params.request.guardianFullName || 'Authorized Parent Guardian',
      email: params.request.guardianEmail || 'guardian@m2-family.example',
      role: 'PARENT',
      familyScopeId: params.familyScopeId || `FAM-${params.appRegistrationId.slice(-4)}`,
      childId,
      appRegistrationId: params.appRegistrationId,
      mfaVerified: params.request.mfaVerified !== false,
      consentGranted: true,
      expiresInHours: params.request.expiresInHours,
    },
  });

  if (!gRes.ok || !gRes.data?.success || !gRes.data?.guardian?.guardianId) {
    return {
      success: false,
      authorizationStatus: 'AUTHORIZATION_REQUIRED',
      trackingPermissionStatus: 'NOT_GRANTED',
      foregroundGps: false,
      backgroundLocation: false,
      osLocationPermission: params.request.osLocationPermission,
      error: gRes.error || gRes.data?.error || 'Guardian authorization rejected by M2 Master.',
    };
  }

  const guardianId: string = gRes.data.guardian.guardianId;
  const foregroundGps = params.request.foregroundGps ?? true;
  const backgroundLocation = Boolean(params.request.backgroundLocation);

  // Step 2: Enroll authorized child device under Child App + Guardian
  const devRes = await params.transport.requestJson<any>(`${base}/devices/enroll`, {
    method: 'POST',
    bearerToken: params.accessToken,
    body: {
      appRegistrationId: params.appRegistrationId,
      guardianId,
      childId,
      childDisplayName: params.request.childDisplayName || `${params.appName} Profile`,
      deviceName: params.request.deviceName || `${params.appName} Authorized Device`,
      platform: params.platform,
      osVersion: params.request.osVersion || `${params.platform} 15`,
      permissions: {
        foregroundGps,
        backgroundLocation,
        osLocationPermission: params.request.osLocationPermission,
        onlineStatusTelemetry: true,
        lastSeenTelemetry: true,
      },
    },
  });

  if (!devRes.ok || !devRes.data?.success || !devRes.data?.device?.deviceId) {
    return {
      success: false,
      authorizationStatus: 'AUTHORIZATION_REQUIRED',
      trackingPermissionStatus: 'NOT_GRANTED',
      guardianId,
      foregroundGps: false,
      backgroundLocation: false,
      osLocationPermission: params.request.osLocationPermission,
      error: devRes.error || devRes.data?.error || 'Device enrollment failed.',
    };
  }

  const deviceId: string = devRes.data.device.deviceId;

  // Step 3: Commit permission policy
  const permRes = await params.transport.requestJson<any>(`${base}/permissions`, {
    method: 'PUT',
    body: {
      deviceId,
      guardianId,
      foregroundGps,
      backgroundLocation,
      osLocationPermission: params.request.osLocationPermission,
    },
  });

  if (!permRes.ok || !permRes.data?.success) {
    return {
      success: false,
      authorizationStatus: 'AUTHORIZATION_REQUIRED',
      trackingPermissionStatus: 'NOT_GRANTED',
      guardianId,
      deviceId,
      foregroundGps: false,
      backgroundLocation: false,
      osLocationPermission: params.request.osLocationPermission,
      error: permRes.error || permRes.data?.error || 'Permission policy update failed.',
    };
  }

  return {
    success: true,
    authorizationStatus: 'AUTHORIZED',
    trackingPermissionStatus: 'GRANTED',
    guardianId,
    childId,
    deviceId,
    deviceAccessToken: devRes.data.deviceAccessToken,
    foregroundGps: Boolean(permRes.data.permissions?.foregroundGps),
    backgroundLocation: Boolean(permRes.data.permissions?.backgroundLocation),
    osLocationPermission: permRes.data.permissions?.osLocationPermission || params.request.osLocationPermission,
  };
}

export async function revokeRemoteGuardianConsent(params: {
  transport: M2MasterHttpTransport;
  apiBaseUrl: string;
  guardianId: string | null;
  childId: string | null;
  deviceId: string | null;
  reason?: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (!params.guardianId) {
    return { ok: true };
  }
  const base = params.apiBaseUrl.replace(/\/+$/, '');
  const res = await params.transport.requestJson<any>(`${base}/guardians/revoke`, {
    method: 'POST',
    body: {
      guardianId: params.guardianId,
      childId: params.childId || undefined,
      deviceId: params.deviceId || undefined,
      reason: params.reason || 'Revoked via M2-UCTC Child App',
    },
  });
  return {
    ok: res.ok && Boolean(res.data?.success),
    error: res.error || res.data?.error,
  };
}
