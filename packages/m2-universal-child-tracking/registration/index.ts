// packages/m2-universal-child-tracking/registration/index.ts
// Child App Installation Detection (Duplicate Prevention) & Remote M2 Master Registration.

import { M2MasterHttpTransport } from '../api/index';
import { M2_CANONICAL_CONTRACT_VERSION, M2_UCTC_VERSION } from '../configuration/index';
import { buildInstallManifestKey } from '../security/index';
import {
  M2UctcChildPlatform,
  M2UctcInstallManifestReceipt,
  M2UctcRegisterInput,
  M2UctcRegisterResult,
  M2UctcStorageAdapter,
} from '../types/index';

export function detectExistingInstallation(
  storage: M2UctcStorageAdapter,
  childAppId: string
): M2UctcInstallManifestReceipt | null {
  try {
    const raw = storage.getItem(buildInstallManifestKey(childAppId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as M2UctcInstallManifestReceipt;
    return parsed?.installed ? parsed : null;
  } catch {
    return null;
  }
}

export function recordInstallationManifest(
  storage: M2UctcStorageAdapter,
  params: {
    childAppId: string;
    appName: string;
    packageIdentity: string;
  }
): M2UctcInstallManifestReceipt {
  const existing = detectExistingInstallation(storage, params.childAppId);
  if (existing) {
    return {
      ...existing,
      duplicateBlocked: true,
    };
  }
  const receipt: M2UctcInstallManifestReceipt = {
    installed: true,
    packageId: 'm2-uctc',
    connectorVersion: M2_UCTC_VERSION,
    contractVersion: M2_CANONICAL_CONTRACT_VERSION,
    childAppId: params.childAppId,
    appName: params.appName,
    packageIdentity: params.packageIdentity,
    installedAt: new Date().toISOString(),
    duplicateBlocked: false,
  };
  storage.setItem(buildInstallManifestKey(params.childAppId), JSON.stringify(receipt));
  return receipt;
}

export async function performRemoteAppRegistration(params: {
  transport: M2MasterHttpTransport;
  apiBaseUrl: string;
  defaultAppName: string;
  defaultAppVersion: string;
  defaultPackageIdentity: string;
  defaultPlatform: M2UctcChildPlatform;
  defaultFamilyScopeId: string;
  input?: M2UctcRegisterInput;
}): Promise<
  M2UctcRegisterResult & {
    accessToken?: string;
    refreshToken?: string;
  }
> {
  const base = params.apiBaseUrl.replace(/\/+$/, '');
  const res = await params.transport.requestJson<any>(`${base}/apps/register`, {
    method: 'POST',
    body: {
      appName: params.input?.appName || params.defaultAppName,
      appVersion: params.input?.appVersion || params.defaultAppVersion,
      packageIdentity: params.input?.packageIdentity || params.defaultPackageIdentity,
      platform: params.input?.platform || params.defaultPlatform,
      familyScopeId: params.input?.familyScopeId || params.defaultFamilyScopeId || undefined,
      appUrl: params.input?.appUrl,
      description: params.input?.description,
      classification: 'CHILD_APP',
      trackingEnabled: false,
    },
  });

  if (!res.ok || !res.data?.success || !res.data?.app?.appRegistrationId) {
    return {
      success: false,
      error: res.error || res.data?.error || 'Child App registration failed.',
    };
  }

  return {
    success: true,
    appRegistrationId: res.data.app.appRegistrationId,
    familyScopeId: res.data.app.familyScopeId,
    status: res.data.app.status,
    accessToken: res.data.ephemeralCredentials?.accessToken,
    refreshToken: res.data.ephemeralCredentials?.refreshToken,
  };
}
