// packages/m2-universal-child-tracking/connection/index.ts
// Real HTTP Connection Validation, Connect, Disconnect, and Status Reporting.
// Never assumes CONNECTED without verifying GET /health and POST /connection/validate.

import { M2MasterHttpTransport } from '../api/index';
import {
  M2_CANONICAL_CONTRACT_VERSION,
  isApiIdentifierCompatible,
  isApiVersionCompatible,
} from '../configuration/index';
import { validateStrictEndpointUrl } from '../security/index';
import { M2UctcValidationResult } from '../types/index';

export async function executeRemoteConnectionValidation(params: {
  transport: M2MasterHttpTransport;
  apiBaseUrl: string;
  apiIdentifier: string;
  apiVersion: string;
  appRegistrationId: string | null;
  accessToken: string | null;
  requireHttpsTls?: boolean;
  requireAuthToken?: boolean;
}): Promise<M2UctcValidationResult> {
  const startedAt = Date.now();
  const nowIso = new Date().toISOString();

  if (!params.apiBaseUrl.trim()) {
    return {
      success: false,
      connectionStatus: 'NOT CONFIGURED',
      httpStatus: 0,
      endpoint: '',
      apiIdentifier: params.apiIdentifier,
      apiVersion: params.apiVersion,
      contractVersion: M2_CANONICAL_CONTRACT_VERSION,
      appRegistrationId: params.appRegistrationId,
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
      message: 'M2 Tracking API Base URL is not configured.',
      validatedAt: nowIso,
    };
  }

  const urlCheck = validateStrictEndpointUrl(params.apiBaseUrl, params.requireHttpsTls ?? true);
  if (!urlCheck.valid) {
    return {
      success: false,
      connectionStatus: 'INVALID CONFIGURATION',
      httpStatus: 400,
      endpoint: params.apiBaseUrl,
      apiIdentifier: params.apiIdentifier,
      apiVersion: params.apiVersion,
      contractVersion: M2_CANONICAL_CONTRACT_VERSION,
      appRegistrationId: params.appRegistrationId,
      environmentLabel: urlCheck.environmentLabel,
      environmentKind: urlCheck.environmentKind,
      tlsVerified: false,
      endpointReachable: false,
      apiIdentifierCompatible: isApiIdentifierCompatible(params.apiIdentifier),
      apiVersionCompatible: isApiVersionCompatible(params.apiVersion),
      childAppRegistered: false,
      authenticated: false,
      authorizationStatus: 'UNAUTHORIZED',
      trackingPermissionStatus: 'NOT_GRANTED',
      trackingActive: false,
      serverHealth: 'UNKNOWN',
      latencyMs: Date.now() - startedAt,
      reasonCode: urlCheck.reasonCode,
      message: urlCheck.reason || 'Invalid API endpoint URL.',
      validatedAt: nowIso,
    };
  }

  const base = urlCheck.normalizedUrl;
  // Step 1: Real HTTP health reachability verification
  const healthRes = await params.transport.requestJson<any>(`${base}/health`, {
    method: 'GET',
  });
  if (!healthRes.ok && healthRes.status !== 503) {
    return {
      success: false,
      connectionStatus: 'CONNECTION FAILED',
      httpStatus: healthRes.status,
      endpoint: base,
      apiIdentifier: params.apiIdentifier,
      apiVersion: params.apiVersion,
      contractVersion: M2_CANONICAL_CONTRACT_VERSION,
      appRegistrationId: params.appRegistrationId,
      environmentLabel: urlCheck.environmentLabel,
      environmentKind: urlCheck.environmentKind,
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
      reasonCode: healthRes.status === 0 ? 'NETWORK_ERROR' : 'HEALTH_HTTP_ERROR',
      message: healthRes.error || 'Failed to reach M2 Master /health endpoint.',
      validatedAt: nowIso,
    };
  }

  // Step 2: Real HTTP contract & authentication validation handshake
  const valRes = await params.transport.requestJson<any>(`${base}/connection/validate`, {
    method: 'POST',
    bearerToken: params.accessToken,
    body: {
      endpointUrl: base,
      apiIdentifier: params.apiIdentifier,
      apiVersion: params.apiVersion,
      appRegistrationId: params.appRegistrationId || undefined,
      requireAuthToken: params.requireAuthToken ?? false,
    },
  });

  if (valRes.status === 0 || !valRes.data || typeof valRes.data.connectionStatus !== 'string') {
    return {
      success: false,
      connectionStatus: valRes.status === 0 ? 'CONNECTION FAILED' : 'INVALID CONFIGURATION',
      httpStatus: valRes.status,
      endpoint: base,
      apiIdentifier: params.apiIdentifier,
      apiVersion: params.apiVersion,
      contractVersion: M2_CANONICAL_CONTRACT_VERSION,
      appRegistrationId: params.appRegistrationId,
      environmentLabel: urlCheck.environmentLabel,
      environmentKind: urlCheck.environmentKind,
      tlsVerified: urlCheck.tlsVerified,
      endpointReachable: valRes.status > 0,
      apiIdentifierCompatible: false,
      apiVersionCompatible: false,
      childAppRegistered: false,
      authenticated: false,
      authorizationStatus: 'UNAUTHORIZED',
      trackingPermissionStatus: 'NOT_GRANTED',
      trackingActive: false,
      serverHealth: 'INVALID_RESPONSE',
      latencyMs: Date.now() - startedAt,
      reasonCode: valRes.status === 0 ? 'NETWORK_ERROR' : 'INVALID_HANDSHAKE_RESPONSE',
      message: valRes.error || 'Unexpected handshake response from M2 Master.',
      validatedAt: nowIso,
    };
  }

  return {
    success: Boolean(valRes.data.success),
    connectionStatus: valRes.data.connectionStatus,
    httpStatus: valRes.status,
    endpoint: valRes.data.endpoint || base,
    apiIdentifier: valRes.data.apiIdentifier || params.apiIdentifier,
    apiVersion: valRes.data.apiVersion || params.apiVersion,
    contractVersion: M2_CANONICAL_CONTRACT_VERSION,
    appRegistrationId: valRes.data.appRegistrationId ?? params.appRegistrationId,
    environmentLabel: valRes.data.environmentLabel || urlCheck.environmentLabel,
    environmentKind: valRes.data.environmentKind || urlCheck.environmentKind,
    tlsVerified: Boolean(valRes.data.tlsVerified),
    endpointReachable: Boolean(valRes.data.endpointReachable),
    apiIdentifierCompatible: Boolean(valRes.data.apiIdentifierCompatible),
    apiVersionCompatible: Boolean(valRes.data.apiVersionCompatible),
    childAppRegistered: Boolean(valRes.data.childAppRegistered),
    authenticated: Boolean(valRes.data.authenticated),
    authorizationStatus: valRes.data.authorizationStatus || 'UNAUTHORIZED',
    trackingPermissionStatus: valRes.data.trackingPermissionStatus || 'NOT_GRANTED',
    trackingActive: Boolean(valRes.data.trackingActive),
    serverHealth: valRes.data.serverHealth || 'HEALTHY',
    latencyMs: valRes.data.latencyMs ?? Math.max(1, Date.now() - startedAt),
    reasonCode: valRes.data.reasonCode,
    message: valRes.data.message || '',
    validatedAt: valRes.data.validatedAt || nowIso,
  };
}
