// packages/m2-universal-child-tracking/location/index.ts
// Authorized Location Tracking Activation, Deactivation & Coordinate Validation.

import { M2MasterHttpTransport } from '../api/index';
import {
  M2UctcAuthorizationStatus,
  M2UctcLocationInput,
  M2UctcOsLocationPermission,
  M2UctcTrackingPermissionStatus,
} from '../types/index';

export function canActivateAuthorizedTracking(params: {
  connected: boolean;
  authorizationStatus: M2UctcAuthorizationStatus;
  trackingPermissionStatus: M2UctcTrackingPermissionStatus;
  guardianConsentGranted: boolean;
  osLocationPermission: M2UctcOsLocationPermission;
  appRegistrationId: string | null;
  deviceId: string | null;
}): { allowed: boolean; error?: string } {
  if (!params.connected || !params.appRegistrationId) {
    return { allowed: false, error: 'Child App must be registered and connected to M2 Master first.' };
  }
  if (params.authorizationStatus === 'REVOKED') {
    return { allowed: false, error: 'Authorization has been revoked. Tracking activation blocked.' };
  }
  if (params.authorizationStatus !== 'AUTHORIZED' || !params.guardianConsentGranted) {
    return { allowed: false, error: 'Guardian authorization and explicit consent are required before starting tracking.' };
  }
  if (params.trackingPermissionStatus !== 'GRANTED' || params.osLocationPermission !== 'granted') {
    return { allowed: false, error: 'OS location permission must be granted before starting tracking.' };
  }
  if (!params.deviceId) {
    return { allowed: false, error: 'Enrolled child device is required before starting tracking.' };
  }
  return { allowed: true };
}

export function validateLocationCoordinates(input: M2UctcLocationInput): { valid: boolean; error?: string } {
  if (
    typeof input.latitude !== 'number' ||
    Number.isNaN(input.latitude) ||
    input.latitude < -90 ||
    input.latitude > 90
  ) {
    return { valid: false, error: 'Invalid latitude (must be between -90 and 90).' };
  }
  if (
    typeof input.longitude !== 'number' ||
    Number.isNaN(input.longitude) ||
    input.longitude < -180 ||
    input.longitude > 180
  ) {
    return { valid: false, error: 'Invalid longitude (must be between -180 and 180).' };
  }
  return { valid: true };
}

export async function activateRemoteTrackingSession(params: {
  transport: M2MasterHttpTransport;
  apiBaseUrl: string;
  appRegistrationId: string;
  guardianFullName?: string;
  guardianEmail?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const base = params.apiBaseUrl.replace(/\/+$/, '');
  const res = await params.transport.requestJson<any>(
    `${base}/apps/${encodeURIComponent(params.appRegistrationId)}/authorize-tracking`,
    {
      method: 'POST',
      body: {
        guardianName: params.guardianFullName || 'Parent Guardian',
        guardianEmail: params.guardianEmail || 'guardian@m2-family.example',
        guardianConsentGranted: true,
        locationPermissionGranted: true,
      },
    }
  );
  return {
    ok: res.ok && Boolean(res.data?.success),
    error: res.error || res.data?.error,
  };
}

export async function stopRemoteTrackingSession(params: {
  transport: M2MasterHttpTransport;
  apiBaseUrl: string;
  appRegistrationId: string;
  reason?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const base = params.apiBaseUrl.replace(/\/+$/, '');
  const res = await params.transport.requestJson<any>(
    `${base}/apps/${encodeURIComponent(params.appRegistrationId)}/stop-tracking`,
    {
      method: 'POST',
      body: { reason: params.reason || 'Stopped via Child App' },
    }
  );
  return {
    ok: res.ok && Boolean(res.data?.success),
    error: res.error || res.data?.error,
  };
}
