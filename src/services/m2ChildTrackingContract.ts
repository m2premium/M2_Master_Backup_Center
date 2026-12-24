// src/services/m2ChildTrackingContract.ts
// M2-CMD-TRACKING-CONNECTION-FIX-005 — PHASE 2, 4, 5, 7
// Unified API Integration Contract shared across M2 Master & all M2 Child Apps (e.g. M2 Schools).
// Strictly separates API Endpoint URLs from structured API JSON Configurations,
// detects temporary/preview/dev URLs (labeling DEVELOPMENT API), and enforces contract compatibility.

import {
  M2TrackingConnectionContract,
  TrackingEndpointEnvironmentClassification,
} from '../types/m2UniversalChildTrackingTypes';

export const CANONICAL_TRACKING_API_VERSION = '4.0.0-M2FT' as const;
export const LEGACY_COMPATIBLE_API_VERSIONS = ['4.0.0-M2FT', '2.0.0-M2FT', '4.0.0', '2.0.0'] as const;
export const DEFAULT_API_IDENTIFIER = 'M2-FATHER-TRACKING-API' as const;

export interface StrictEndpointValidationResult {
  valid: boolean;
  normalizedUrl: string;
  tlsVerified: boolean;
  isJsonAsUrl: boolean;
  reasonCode?:
    | 'EMPTY_URL'
    | 'JSON_IN_URL_FIELD'
    | 'MALFORMED_URL'
    | 'UNSUPPORTED_PROTOCOL'
    | 'TLS_REQUIRED'
    | 'MISSING_HOST';
  reason?: string;
  environment: TrackingEndpointEnvironmentClassification;
}

export interface ParsedTrackingConfigResult {
  valid: boolean;
  contract?: M2TrackingConnectionContract;
  errorCode?:
    | 'EMPTY_CONFIG'
    | 'INVALID_JSON'
    | 'MISSING_BASE_URL'
    | 'INVALID_BASE_URL'
    | 'MISSING_API_IDENTIFIER'
    | 'INCOMPATIBLE_API_IDENTIFIER'
    | 'INCOMPATIBLE_API_VERSION';
  error?: string;
}

export function looksLikeJsonPayload(raw: string): boolean {
  const trimmed = (raw || '').trim();
  if (!trimmed) return false;
  if (
    (trimmed.startsWith('{') && (trimmed.includes(':') || trimmed.endsWith('}'))) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    return true;
  }
  if (
    trimmed.includes('"apiIdentifier"') ||
    trimmed.includes('"baseUrl"') ||
    trimmed.includes('"connectionConfig"')
  ) {
    return true;
  }
  try {
    const parsed = JSON.parse(trimmed);
    return typeof parsed === 'object' && parsed !== null;
  } catch {
    return false;
  }
}

export function classifyTrackingEndpointEnvironment(
  endpointUrl: string
): TrackingEndpointEnvironmentClassification {
  const trimmed = (endpointUrl || '').trim();
  if (!trimmed || looksLikeJsonPayload(trimmed)) {
    return {
      environmentKind: 'INVALID',
      environmentLabel: 'INVALID ENDPOINT',
      isDevelopmentOrPreview: false,
      isProductionReady: false,
      hostname: null,
      warning: 'Endpoint is missing or invalid.',
    };
  }

  if (trimmed.startsWith('/api/')) {
    return {
      environmentKind: 'SESSION_SPECIFIC',
      environmentLabel: 'DEVELOPMENT API',
      isDevelopmentOrPreview: true,
      isProductionReady: false,
      hostname: null,
      warning:
        'Session-relative endpoint active. Configure a dedicated HTTPS production domain before releasing Child Apps.',
    };
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();

    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === 'm2-master.internal' ||
      host.startsWith('ais-dev-')
    ) {
      return {
        environmentKind: 'TEMPORARY_DEVELOPMENT',
        environmentLabel: 'DEVELOPMENT API',
        isDevelopmentOrPreview: true,
        isProductionReady: false,
        hostname: host,
        warning:
          'Temporary development environment URL detected. Do not hardcode temporary AI Studio dev URLs as permanent production endpoints.',
      };
    }

    if (
      host.startsWith('ais-pre-') ||
      host.includes('preview') ||
      host.endsWith('.run.app')
    ) {
      return {
        environmentKind: 'PREVIEW_ENVIRONMENT',
        environmentLabel: 'DEVELOPMENT API',
        isDevelopmentOrPreview: true,
        isProductionReady: false,
        hostname: host,
        warning:
          'Preview environment URL detected. Suitable for current development testing only; bind a stable production custom domain for live Child App rollouts.',
      };
    }

    if (
      host.endsWith('.ngrok.io') ||
      host.endsWith('.ngrok-free.app') ||
      host.endsWith('.trycloudflare.com') ||
      host.endsWith('.loca.lt')
    ) {
      return {
        environmentKind: 'SESSION_SPECIFIC',
        environmentLabel: 'DEVELOPMENT API',
        isDevelopmentOrPreview: true,
        isProductionReady: false,
        hostname: host,
        warning: 'Ephemeral session tunnel URL detected (not permanent production).',
      };
    }

    return {
      environmentKind: 'PRODUCTION',
      environmentLabel: 'PRODUCTION API',
      isDevelopmentOrPreview: false,
      isProductionReady: parsed.protocol === 'https:',
      hostname: host,
      warning: null,
    };
  } catch {
    return {
      environmentKind: 'INVALID',
      environmentLabel: 'INVALID ENDPOINT',
      isDevelopmentOrPreview: false,
      isProductionReady: false,
      hostname: null,
      warning: 'Malformed endpoint URL.',
    };
  }
}

export function validateStrictTrackingEndpointUrl(
  rawInput: string,
  requireHttpsTls: boolean = true,
  options?: { allowRelativeApiPath?: boolean }
): StrictEndpointValidationResult {
  const trimmed = (rawInput || '').trim();
  const invalidEnv: TrackingEndpointEnvironmentClassification = {
    environmentKind: 'INVALID',
    environmentLabel: 'INVALID ENDPOINT',
    isDevelopmentOrPreview: false,
    isProductionReady: false,
    hostname: null,
    warning: 'Invalid endpoint.',
  };

  if (!trimmed) {
    return {
      valid: false,
      normalizedUrl: '',
      tlsVerified: false,
      isJsonAsUrl: false,
      reasonCode: 'EMPTY_URL',
      reason: 'API Endpoint URL is required.',
      environment: invalidEnv,
    };
  }

  // Strictly reject JSON configuration pasted inside an Endpoint URL field
  if (looksLikeJsonPayload(trimmed)) {
    return {
      valid: false,
      normalizedUrl: '',
      tlsVerified: false,
      isJsonAsUrl: true,
      reasonCode: 'JSON_IN_URL_FIELD',
      reason:
        'Invalid URL: received JSON configuration inside the API URL field. Paste only the HTTPS URL here, or use "Import API Configuration" for JSON.',
      environment: invalidEnv,
    };
  }

  if (options?.allowRelativeApiPath !== false && trimmed.startsWith('/api/')) {
    const cleanRel = trimmed.replace(/\/+$/, '');
    return {
      valid: true,
      normalizedUrl: cleanRel,
      tlsVerified: true,
      isJsonAsUrl: false,
      environment: classifyTrackingEndpointEnvironment(cleanRel),
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      normalizedUrl: '',
      tlsVerified: false,
      isJsonAsUrl: false,
      reasonCode: 'MALFORMED_URL',
      reason: 'Malformed URL. Example format: https://your-authorized-m2-api-domain/api/m2-child-tracking',
      environment: invalidEnv,
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      normalizedUrl: '',
      tlsVerified: false,
      isJsonAsUrl: false,
      reasonCode: 'UNSUPPORTED_PROTOCOL',
      reason: 'Only HTTPS (or localhost HTTP in local development) endpoints are permitted.',
      environment: invalidEnv,
    };
  }

  if (!parsed.hostname) {
    return {
      valid: false,
      normalizedUrl: '',
      tlsVerified: false,
      isJsonAsUrl: false,
      reasonCode: 'MISSING_HOST',
      reason: 'Endpoint URL must include a valid hostname.',
      environment: invalidEnv,
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isHttps = parsed.protocol === 'https:';
  const isLocalDev = host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0';

  if (requireHttpsTls && !isHttps && !isLocalDev) {
    return {
      valid: false,
      normalizedUrl: '',
      tlsVerified: false,
      isJsonAsUrl: false,
      reasonCode: 'TLS_REQUIRED',
      reason: 'HTTPS/TLS is strictly required for external M2 Tracking API endpoints.',
      environment: invalidEnv,
    };
  }

  // Strip trailing slash from pathname for uniform endpoint joining
  const cleanNormalized = trimmed.replace(/\/+$/, '');
  const env = classifyTrackingEndpointEnvironment(cleanNormalized);

  return {
    valid: true,
    normalizedUrl: cleanNormalized,
    tlsVerified: isHttps,
    isJsonAsUrl: false,
    environment: env,
  };
}

export function isApiIdentifierCompatible(apiIdentifier?: string | null): boolean {
  const id = (apiIdentifier || '').trim();
  if (!id) return false;
  return id === DEFAULT_API_IDENTIFIER || /^M2-API-[A-Z0-9_-]{3,}$/i.test(id);
}

export function isApiVersionCompatible(apiVersion?: string | null): boolean {
  const v = (apiVersion || '').trim();
  if (!v) return false;
  return (LEGACY_COMPATIBLE_API_VERSIONS as readonly string[]).includes(v);
}

export function buildCanonicalTrackingContract(params: {
  baseUrl: string;
  apiIdentifier?: string;
  apiVersion?: string;
  appRegistrationId?: string;
  tokenTtlSeconds?: number;
  tlsRequired?: boolean;
  authorizationStatus?: M2TrackingConnectionContract['authorizationStatus'];
  trackingPermissionStatus?: M2TrackingConnectionContract['trackingPermissionStatus'];
}): M2TrackingConnectionContract {
  const cleanBase = (params.baseUrl || '').trim().replace(/\/+$/, '');
  const env = classifyTrackingEndpointEnvironment(cleanBase);
  const resolvedAppId = (params.appRegistrationId || 'UNASSIGNED_CHILD_APP').trim();
  const apiIdentifier =
    params.apiIdentifier?.trim() ||
    (resolvedAppId !== 'UNASSIGNED_CHILD_APP' ? `M2-API-${resolvedAppId}` : DEFAULT_API_IDENTIFIER);
  const apiVersion = params.apiVersion?.trim() || CANONICAL_TRACKING_API_VERSION;

  return {
    contractVersion: CANONICAL_TRACKING_API_VERSION,
    apiIdentifier,
    apiVersion,
    baseUrl: cleanBase,
    connectorId: 'm2ChildTrackingConnector',
    appRegistrationId: resolvedAppId,
    environmentLabel: env.environmentLabel,
    environmentKind: env.environmentKind,
    authScheme: 'BEARER_SHORT_LIVED_TOKEN',
    tokenTtlSeconds: params.tokenTtlSeconds ?? 900,
    tlsRequired: params.tlsRequired ?? true,
    endpoints: {
      health: `${cleanBase}/health`,
      validateConnection: `${cleanBase}/connection/validate`,
      register: `${cleanBase}/apps/register`,
      authenticate: `${cleanBase}/auth/authenticate`,
      locationIngest: `${cleanBase}/tracking/location`,
      deviceStatus: `${cleanBase}/devices/:deviceId/status`,
      revoke: `${cleanBase}/guardians/revoke`,
    },
    authorizationStatus: params.authorizationStatus,
    trackingPermissionStatus: params.trackingPermissionStatus,
  };
}

/**
 * PHASE 2 & 3: Parse structured API Configuration JSON pasted into a Child App (e.g. M2 Schools).
 * Extracts Base URL, API Identifier, API Version, and App Registration ID while rejecting invalid payloads.
 */
export function parseTrackingApiConfigurationInput(
  rawInput: string | Record<string, unknown>,
  options?: { requireHttpsTls?: boolean }
): ParsedTrackingConfigResult {
  if (!rawInput || (typeof rawInput === 'string' && !rawInput.trim())) {
    return {
      valid: false,
      errorCode: 'EMPTY_CONFIG',
      error: 'Paste the M2 Master JSON API configuration before importing.',
    };
  }

  let parsedObj: Record<string, unknown>;
  if (typeof rawInput === 'string') {
    try {
      const parsed = JSON.parse(rawInput.trim());
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return {
          valid: false,
          errorCode: 'INVALID_JSON',
          error: 'API configuration must be a valid JSON object.',
        };
      }
      parsedObj = parsed as Record<string, unknown>;
    } catch {
      return {
        valid: false,
        errorCode: 'INVALID_JSON',
        error: 'Malformed JSON configuration. Copy the exact JSON block from M2 Master Tracking API.',
      };
    }
  } else {
    parsedObj = rawInput;
  }

  // Support either direct connectionConfig object or envelope { api: { connectionConfig } }
  const maybeEnvelopeApi = parsedObj.api as Record<string, unknown> | undefined;
  const source =
    (parsedObj.connectionConfig as Record<string, unknown> | undefined) ||
    (maybeEnvelopeApi?.connectionConfig as Record<string, unknown> | undefined) ||
    maybeEnvelopeApi ||
    parsedObj;

  const rawBaseUrl = String(
    source.baseUrl || source.apiBaseUrl || source.apiEndpoint || source.activeEndpoint || ''
  ).trim();
  if (!rawBaseUrl) {
    return {
      valid: false,
      errorCode: 'MISSING_BASE_URL',
      error: 'Configuration is missing "baseUrl" / "apiBaseUrl".',
    };
  }

  const urlCheck = validateStrictTrackingEndpointUrl(
    rawBaseUrl,
    options?.requireHttpsTls ?? true
  );
  if (!urlCheck.valid) {
    return {
      valid: false,
      errorCode: 'INVALID_BASE_URL',
      error: urlCheck.reason || 'Invalid baseUrl inside API configuration.',
    };
  }

  const apiIdentifier = String(source.apiIdentifier || '').trim();
  if (!apiIdentifier) {
    return {
      valid: false,
      errorCode: 'MISSING_API_IDENTIFIER',
      error: 'Configuration is missing "apiIdentifier".',
    };
  }
  if (!isApiIdentifierCompatible(apiIdentifier)) {
    return {
      valid: false,
      errorCode: 'INCOMPATIBLE_API_IDENTIFIER',
      error: `Unrecognized API Identifier "${apiIdentifier}". Expected M2-API-* or ${DEFAULT_API_IDENTIFIER}.`,
    };
  }

  const apiVersion = String(
    source.apiVersion || source.contractVersion || source.protocolVersion || ''
  ).trim();
  if (!isApiVersionCompatible(apiVersion)) {
    return {
      valid: false,
      errorCode: 'INCOMPATIBLE_API_VERSION',
      error: `Incompatible API Version "${apiVersion || 'missing'}". Supported M2 versions: ${LEGACY_COMPATIBLE_API_VERSIONS.join(', ')}.`,
    };
  }

  const appRegistrationId = String(source.appRegistrationId || 'UNASSIGNED_CHILD_APP').trim();
  const tokenTtlSeconds =
    typeof source.tokenTtlSeconds === 'number' ? source.tokenTtlSeconds : 900;
  const tlsRequired =
    typeof source.tlsRequired === 'boolean' ? source.tlsRequired : true;

  const contract = buildCanonicalTrackingContract({
    baseUrl: urlCheck.normalizedUrl,
    apiIdentifier,
    apiVersion,
    appRegistrationId,
    tokenTtlSeconds,
    tlsRequired,
  });

  return {
    valid: true,
    contract,
  };
}
