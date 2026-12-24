// packages/m2-universal-child-tracking/core/index.ts
// Public 12-Function Registry-Safe API + Per-Child-App Instance Isolation

import { createDefaultStorageAdapter } from '../adapters/index';
import {
  detectExistingInstallation,
} from '../registration/index';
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
  M2UctcSyncResult,
  M2UctcValidationResult,
} from '../types/index';
import { M2UniversalChildTrackingClient } from './M2UniversalChildTrackingClient';

const tenantInstances = new Map<string, M2UniversalChildTrackingClient>();
let activeChildAppId: string | null = null;

function resolveTargetClient(childAppId?: string): M2UniversalChildTrackingClient {
  const key = childAppId || activeChildAppId;
  if (!key || !tenantInstances.has(key)) {
    throw new Error(
      'M2-UCTC is not initialized for this Child App. Call initializeM2Tracking() first.'
    );
  }
  return tenantInstances.get(key)!;
}

/**
 * 1. initializeM2Tracking()
 * Prevents duplicate installation for the same childAppId unless allowReinitialize is explicitly passed.
 * Supports multi-tenant isolation across distinct Child Apps in the same process.
 */
export function initializeM2Tracking(
  options: M2UctcInitOptions
): {
  success: boolean;
  alreadyInstalled: boolean;
  client: M2UniversalChildTrackingClient;
  installReceipt: M2UctcInstallManifestReceipt | null;
  state: M2UctcState;
  error?: string;
} {
  if (!options.childAppId?.trim() || !options.appName?.trim() || !options.packageIdentity?.trim()) {
    throw new Error('initializeM2Tracking requires childAppId, appName, and packageIdentity.');
  }

  const storage = options.storageAdapter || createDefaultStorageAdapter();
  const priorInstall = detectExistingInstallation(storage, options.childAppId);
  const inMemoryExisting = tenantInstances.get(options.childAppId);

  if ((inMemoryExisting || priorInstall) && !options.allowReinitialize) {
    const client =
      inMemoryExisting ||
      new M2UniversalChildTrackingClient({ ...options, storageAdapter: storage });
    tenantInstances.set(options.childAppId, client);
    activeChildAppId = options.childAppId;
    const existingReceipt = client.getInstallReceipt();
    return {
      success: false,
      alreadyInstalled: true,
      client,
      installReceipt: existingReceipt ? { ...existingReceipt, duplicateBlocked: true } : null,
      state: client.getState(),
      error: `Duplicate installation detected for "${options.childAppId}". Existing M2-UCTC instance retained.`,
    };
  }

  const client = new M2UniversalChildTrackingClient({ ...options, storageAdapter: storage });
  tenantInstances.set(options.childAppId, client);
  activeChildAppId = options.childAppId;

  return {
    success: true,
    alreadyInstalled: false,
    client,
    installReceipt: client.getInstallReceipt(),
    state: client.getState(),
  };
}

export function resetM2TrackingInstancesForTests(): void {
  tenantInstances.clear();
  activeChildAppId = null;
}

export function getM2TrackingClient(childAppId?: string): M2UniversalChildTrackingClient {
  return resolveTargetClient(childAppId);
}

/**
 * 2. importM2TrackingConfiguration()
 */
export function importM2TrackingConfiguration(
  configInput:
    | string
    | Record<string, unknown>
    | { apiUrl: string; apiIdentifier?: string; apiVersion?: string; appRegistrationId?: string },
  childAppId?: string
): M2UctcOperationResult<M2UctcContract> {
  return resolveTargetClient(childAppId).importConfiguration(configInput);
}

/**
 * 3. registerChildApp()
 */
export async function registerChildApp(
  input?: M2UctcRegisterInput,
  childAppId?: string
): Promise<M2UctcOperationResult<M2UctcRegisterResult>> {
  return resolveTargetClient(childAppId).registerChildApp(input);
}

/**
 * 4. validateM2Connection()
 */
export async function validateM2Connection(
  options?: { requireAuthToken?: boolean },
  childAppId?: string
): Promise<M2UctcValidationResult> {
  return resolveTargetClient(childAppId).validateConnection(options);
}

/**
 * 5. connectToM2Master()
 */
export async function connectToM2Master(childAppId?: string): Promise<M2UctcValidationResult> {
  return resolveTargetClient(childAppId).connectToM2Master();
}

/**
 * 6. disconnectFromM2Master()
 */
export async function disconnectFromM2Master(
  reason?: string,
  childAppId?: string
): Promise<M2UctcOperationResult> {
  return resolveTargetClient(childAppId).disconnectFromM2Master(reason);
}

/**
 * 7. getM2ConnectionStatus()
 */
export function getM2ConnectionStatus(childAppId?: string): M2UctcState {
  return resolveTargetClient(childAppId).getState();
}

/**
 * 8. requestTrackingPermission()
 */
export async function requestTrackingPermission(
  request: M2UctcPermissionRequest,
  childAppId?: string
): Promise<M2UctcOperationResult> {
  return resolveTargetClient(childAppId).requestTrackingPermission(request);
}

/**
 * 9. startAuthorizedTracking()
 */
export async function startAuthorizedTracking(
  childAppId?: string
): Promise<M2UctcOperationResult> {
  return resolveTargetClient(childAppId).startAuthorizedTracking();
}

/**
 * 10. stopTracking()
 */
export async function stopTracking(
  reason?: string,
  childAppId?: string
): Promise<M2UctcOperationResult> {
  return resolveTargetClient(childAppId).stopTracking(reason);
}

/**
 * 11. synchronizeTrackingData()
 */
export async function synchronizeTrackingData(
  point?: M2UctcLocationInput,
  childAppId?: string
): Promise<M2UctcSyncResult & { state: M2UctcState }> {
  return resolveTargetClient(childAppId).synchronizeTrackingData(point);
}

/**
 * 12. revokeM2Authorization()
 */
export async function revokeM2Authorization(
  reason?: string,
  childAppId?: string
): Promise<M2UctcOperationResult> {
  return resolveTargetClient(childAppId).revokeM2Authorization(reason);
}

export { M2UniversalChildTrackingClient };
