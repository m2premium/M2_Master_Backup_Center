// packages/m2-universal-child-tracking/authentication/index.ts
// Scoped Short-Lived Bearer Authentication & Token Refresh Rotation Manager.

import { M2MasterHttpTransport } from '../api/index';

export interface M2UctcTokenPair {
  accessToken: string | null;
  refreshToken: string | null;
}

export async function authenticateChildAppToken(params: {
  transport: M2MasterHttpTransport;
  apiBaseUrl: string;
  appRegistrationId: string;
  accessToken: string | null;
}): Promise<{ ok: boolean; statusCode: number; authStatus?: string; reasonCode?: string; error?: string }> {
  const base = params.apiBaseUrl.replace(/\/+$/, '');
  const res = await params.transport.requestJson<any>(`${base}/auth/authenticate`, {
    method: 'POST',
    bearerToken: params.accessToken,
    body: { appRegistrationId: params.appRegistrationId },
  });

  if (!res.ok || !res.data?.success) {
    return {
      ok: false,
      statusCode: res.status,
      reasonCode: res.data?.reasonCode,
      error: res.error || res.data?.error || 'Child App authentication failed.',
    };
  }

  return {
    ok: true,
    statusCode: res.status,
    authStatus: res.data.authStatus,
  };
}

export async function refreshChildAppTokens(params: {
  transport: M2MasterHttpTransport;
  apiBaseUrl: string;
  appRegistrationId: string;
  refreshToken: string;
}): Promise<{
  ok: boolean;
  statusCode: number;
  accessToken?: string;
  refreshToken?: string;
  error?: string;
}> {
  const base = params.apiBaseUrl.replace(/\/+$/, '');
  const res = await params.transport.requestJson<any>(`${base}/tokens/refresh`, {
    method: 'POST',
    body: {
      appRegistrationId: params.appRegistrationId,
      refreshToken: params.refreshToken,
    },
  });

  if (!res.ok || !res.data?.success) {
    return {
      ok: false,
      statusCode: res.status,
      error: res.error || res.data?.error || 'Token refresh failed.',
    };
  }

  return {
    ok: true,
    statusCode: res.status,
    accessToken: res.data.accessToken,
    refreshToken: res.data.refreshToken,
  };
}
