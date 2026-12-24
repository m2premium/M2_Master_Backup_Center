// packages/m2-universal-child-tracking/security/index.ts
// M2-UCTC Security Guardrails: HTTPS/TLS policy, JSON-in-URL rejection,
// per-tenant state key isolation, OS permission verification, and zero-master-secret hygiene.

import {
  M2UctcEndpointValidation,
  M2UctcEnvironmentKind,
  M2UctcEnvironmentLabel,
  M2UctcOsLocationPermission,
} from '../types/index';

export function buildTenantStoragePrefix(childAppId: string): string {
  const safeId = (childAppId || 'default').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  return `m2_uctc_tenant_${safeId}`;
}

export function buildInstallManifestKey(childAppId: string): string {
  return `${buildTenantStoragePrefix(childAppId)}__install_manifest`;
}

export function buildOfflineQueueKey(childAppId: string): string {
  return `${buildTenantStoragePrefix(childAppId)}__offline_queue`;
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

export function classifyEndpointEnvironment(endpointUrl: string): {
  environmentKind: M2UctcEnvironmentKind;
  environmentLabel: M2UctcEnvironmentLabel;
  warning: string | null;
} {
  const trimmed = (endpointUrl || '').trim();
  if (!trimmed || looksLikeJsonPayload(trimmed)) {
    return {
      environmentKind: 'INVALID',
      environmentLabel: 'INVALID ENDPOINT',
      warning: 'Endpoint is missing or invalid.',
    };
  }

  if (trimmed.startsWith('/api/')) {
    return {
      environmentKind: 'SESSION_SPECIFIC',
      environmentLabel: 'DEVELOPMENT API',
      warning: 'Session-relative API endpoint active. Use a custom HTTPS domain for production.',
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
        warning:
          'Temporary development URL detected. Do not hardcode temporary dev URLs for permanent Child App release.',
      };
    }

    if (host.startsWith('ais-pre-') || host.includes('preview') || host.endsWith('.run.app')) {
      return {
        environmentKind: 'PREVIEW_ENVIRONMENT',
        environmentLabel: 'DEVELOPMENT API',
        warning:
          'Preview environment endpoint detected. Suitable for development verification only.',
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
        warning: 'Ephemeral session tunnel endpoint detected.',
      };
    }

    return {
      environmentKind: 'PRODUCTION',
      environmentLabel: 'PRODUCTION API',
      warning: null,
    };
  } catch {
    return {
      environmentKind: 'INVALID',
      environmentLabel: 'INVALID ENDPOINT',
      warning: 'Malformed endpoint URL.',
    };
  }
}

export function validateStrictEndpointUrl(
  rawUrl: string,
  requireHttpsTls: boolean = true
): M2UctcEndpointValidation {
  const trimmed = (rawUrl || '').trim();

  if (!trimmed) {
    return {
      valid: false,
      normalizedUrl: '',
      tlsVerified: false,
      isJsonAsUrl: false,
      reasonCode: 'EMPTY_URL',
      reason: 'M2 Tracking API URL is required.',
      environmentLabel: 'INVALID ENDPOINT',
      environmentKind: 'INVALID',
      warning: 'Empty URL.',
    };
  }

  if (looksLikeJsonPayload(trimmed)) {
    return {
      valid: false,
      normalizedUrl: '',
      tlsVerified: false,
      isJsonAsUrl: true,
      reasonCode: 'JSON_IN_URL_FIELD',
      reason:
        'Invalid URL: JSON configuration cannot be entered in an endpoint URL field. Use importM2TrackingConfiguration() instead.',
      environmentLabel: 'INVALID ENDPOINT',
      environmentKind: 'INVALID',
      warning: 'JSON rejected in URL field.',
    };
  }

  if (trimmed.startsWith('/api/')) {
    const cleanRel = trimmed.replace(/\/+$/, '');
    const env = classifyEndpointEnvironment(cleanRel);
    return {
      valid: true,
      normalizedUrl: cleanRel,
      tlsVerified: true,
      isJsonAsUrl: false,
      ...env,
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
      reason: 'Malformed URL. Provide a valid HTTPS URL (e.g. https://api.m2master.example/api/m2-child-tracking).',
      environmentLabel: 'INVALID ENDPOINT',
      environmentKind: 'INVALID',
      warning: 'Malformed URL.',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      normalizedUrl: '',
      tlsVerified: false,
      isJsonAsUrl: false,
      reasonCode: 'UNSUPPORTED_PROTOCOL',
      reason: 'Only HTTPS (or localhost HTTP in development) endpoints are permitted.',
      environmentLabel: 'INVALID ENDPOINT',
      environmentKind: 'INVALID',
      warning: 'Unsupported protocol.',
    };
  }

  if (!parsed.hostname) {
    return {
      valid: false,
      normalizedUrl: '',
      tlsVerified: false,
      isJsonAsUrl: false,
      reasonCode: 'MISSING_HOST',
      reason: 'Endpoint URL must contain a valid hostname.',
      environmentLabel: 'INVALID ENDPOINT',
      environmentKind: 'INVALID',
      warning: 'Missing hostname.',
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isHttps = parsed.protocol === 'https:';
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0';

  if (requireHttpsTls && !isHttps && !isLocal) {
    return {
      valid: false,
      normalizedUrl: '',
      tlsVerified: false,
      isJsonAsUrl: false,
      reasonCode: 'TLS_REQUIRED',
      reason: 'HTTPS/TLS is strictly enforced for remote M2 Master endpoints.',
      environmentLabel: 'INVALID ENDPOINT',
      environmentKind: 'INVALID',
      warning: 'TLS required.',
    };
  }

  const normalizedUrl = trimmed.replace(/\/+$/, '');
  const env = classifyEndpointEnvironment(normalizedUrl);
  return {
    valid: true,
    normalizedUrl,
    tlsVerified: isHttps,
    isJsonAsUrl: false,
    ...env,
  };
}

export function isOsLocationPermissionGranted(state: M2UctcOsLocationPermission): boolean {
  return state === 'granted';
}

export function containsForbiddenMasterSecret(source: string): boolean {
  const markers = [
    'M2_MASTER_SIGNING_SECRET',
    'FATHER_PRIVATE_KEY',
    'OWNER_SESSION_SECRET',
    'm2_master_private_',
  ];
  return markers.some((marker) => source.includes(marker));
}
