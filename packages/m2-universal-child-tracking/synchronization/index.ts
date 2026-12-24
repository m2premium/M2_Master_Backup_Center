// packages/m2-universal-child-tracking/synchronization/index.ts
// Tenant-Isolated Offline Telemetry Queue & Authorized M2 Master Synchronization.

import { M2MasterHttpTransport } from '../api/index';
import { buildOfflineQueueKey } from '../security/index';
import {
  M2UctcAuthorizationStatus,
  M2UctcLocationInput,
  M2UctcOsLocationPermission,
  M2UctcStorageAdapter,
  M2UctcSyncResult,
} from '../types/index';

export interface QueuedLocationRecord extends M2UctcLocationInput {
  queuedAt: string;
}

export function readOfflineQueue(
  storage: M2UctcStorageAdapter,
  childAppId: string
): QueuedLocationRecord[] {
  try {
    const raw = storage.getItem(buildOfflineQueueKey(childAppId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeOfflineQueue(
  storage: M2UctcStorageAdapter,
  childAppId: string,
  items: QueuedLocationRecord[]
): void {
  const capped = items.slice(-100);
  if (capped.length === 0) {
    storage.removeItem(buildOfflineQueueKey(childAppId));
  } else {
    storage.setItem(buildOfflineQueueKey(childAppId), JSON.stringify(capped));
  }
}

export function enqueueOfflinePoint(
  storage: M2UctcStorageAdapter,
  childAppId: string,
  point: M2UctcLocationInput
): number {
  const existing = readOfflineQueue(storage, childAppId);
  existing.push({
    ...point,
    queuedAt: point.recordedAt || new Date().toISOString(),
  });
  writeOfflineQueue(storage, childAppId, existing);
  return Math.min(100, existing.length);
}

export function purgeOfflineQueue(storage: M2UctcStorageAdapter, childAppId: string): number {
  const count = readOfflineQueue(storage, childAppId).length;
  storage.removeItem(buildOfflineQueueKey(childAppId));
  return count;
}

export async function synchronizeTrackingPayload(params: {
  transport: M2MasterHttpTransport;
  storage: M2UctcStorageAdapter;
  childAppId: string;
  apiBaseUrl: string;
  appRegistrationId: string | null;
  deviceId: string | null;
  accessToken: string | null;
  deviceAccessToken: string | null;
  trackingActive: boolean;
  authorizationStatus: M2UctcAuthorizationStatus;
  osLocationPermission: M2UctcOsLocationPermission;
  point?: M2UctcLocationInput;
}): Promise<M2UctcSyncResult> {
  // Offline synchronization safeguard: NEVER flush or queue if authorization is REVOKED
  if (params.authorizationStatus === 'REVOKED') {
    const dropped = purgeOfflineQueue(params.storage, params.childAppId);
    return {
      success: false,
      syncedCount: 0,
      queuedCount: 0,
      droppedCount: dropped,
      reasonCode: 'AUTHORIZATION_REVOKED',
      error: 'Authorization revoked. Telemetry sync blocked and offline buffer purged.',
    };
  }

  if (!params.trackingActive || params.authorizationStatus !== 'AUTHORIZED') {
    return {
      success: false,
      syncedCount: 0,
      queuedCount: readOfflineQueue(params.storage, params.childAppId).length,
      reasonCode: 'TRACKING_INACTIVE_OR_UNAUTHORIZED',
      error: 'Tracking must be explicitly authorized and started before synchronizing location data.',
    };
  }

  if (params.osLocationPermission !== 'granted') {
    return {
      success: false,
      syncedCount: 0,
      queuedCount: readOfflineQueue(params.storage, params.childAppId).length,
      reasonCode: 'OS_PERMISSION_DENIED',
      error: `OS location permission is "${params.osLocationPermission}".`,
    };
  }

  if (!params.appRegistrationId || !params.deviceId || !params.apiBaseUrl) {
    return {
      success: false,
      syncedCount: 0,
      queuedCount: readOfflineQueue(params.storage, params.childAppId).length,
      reasonCode: 'MISSING_REGISTRATION_OR_DEVICE',
      error: 'Registered Child App and enrolled Device are required for telemetry synchronization.',
    };
  }

  const queue = readOfflineQueue(params.storage, params.childAppId);
  const pending: QueuedLocationRecord[] = [
    ...queue,
    ...(params.point
      ? [{ ...params.point, queuedAt: params.point.recordedAt || new Date().toISOString() }]
      : []),
  ];

  if (pending.length === 0) {
    return {
      success: true,
      syncedCount: 0,
      queuedCount: 0,
    };
  }

  const base = params.apiBaseUrl.replace(/\/+$/, '');
  const remaining: QueuedLocationRecord[] = [];
  let syncedCount = 0;
  let lastLocationId: string | undefined;
  let lastError: string | undefined;
  let lastReasonCode: string | undefined;

  for (let i = 0; i < pending.length; i++) {
    const item = pending[i];
    const res = await params.transport.requestJson<any>(`${base}/tracking/location`, {
      method: 'POST',
      bearerToken: params.accessToken,
      body: {
        appRegistrationId: params.appRegistrationId,
        deviceId: params.deviceId,
        deviceAccessToken: params.deviceAccessToken || undefined,
        latitude: item.latitude,
        longitude: item.longitude,
        accuracyMeters: item.accuracyMeters ?? 8,
        city: item.city,
        country: item.country,
        captureMode: item.captureMode || 'FOREGROUND_GPS',
        osPermissionState: params.osLocationPermission,
        batteryPct: item.batteryPct,
      },
    });

    if (res.ok && res.data?.success) {
      syncedCount += 1;
      lastLocationId = res.data.location?.id;
      continue;
    }

    // Network unreachable (status === 0): safely buffer in tenant-isolated offline queue
    if (res.status === 0) {
      remaining.push(...pending.slice(i));
      lastError = 'Offline: buffered telemetry securely for next sync.';
      lastReasonCode = 'BUFFERED_OFFLINE';
      break;
    }

    // Server rejected due to auth revocation/family isolation -> do not retry infinitely
    lastError = res.error || res.data?.error || `Sync rejected (HTTP ${res.status}).`;
    lastReasonCode = res.data?.reasonCode || `HTTP_${res.status}`;
    if (res.status === 401 || res.status === 403) {
      remaining.length = 0;
      purgeOfflineQueue(params.storage, params.childAppId);
      break;
    }
  }

  writeOfflineQueue(params.storage, params.childAppId, remaining);

  return {
    success: syncedCount > 0 && remaining.length === 0 && !lastError,
    syncedCount,
    queuedCount: remaining.length,
    locationId: lastLocationId,
    reasonCode: lastReasonCode,
    error: lastError,
  };
}
