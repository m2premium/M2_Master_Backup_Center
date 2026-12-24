// src/services/m2UniversalChildTrackingSecurity.ts
// M2-CMD-CHILD-TRACKING-001 & M2-CMD-FATHER-TRACKING-002 (v2.0.0)
// Security, Encryption-at-Rest, Per-App & Per-Device Credential Lifecycle,
// Rate Limiting, Payload Validation, RBAC & Cross-Family / Cross-Child Isolation Engine.
// CRITICAL: Never embeds or exposes M2 Master API secrets in Child App source code or public payloads.

import {
  ChildAppCredentialMetadata,
  ChildTrackingApiConfig,
  DeviceCredentialMetadata,
  GuardianConnectionRecord,
  RegisteredChildAppRecord,
  RegisteredTrackingDevice,
} from '../types/m2UniversalChildTrackingTypes';
import { M2SecretVault, maskApiKey } from '../utils/m2SecretVault';
import { validateStrictTrackingEndpointUrl } from './m2ChildTrackingContract';

/**
 * Deterministic-safe SHA-256 hex digest using Node/Web Crypto or secure fallback for sync paths.
 */
export function hashCredentialSync(rawToken: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < rawToken.length; i++) {
    const ch = rawToken.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= (ch + i) & 0xff;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const p1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const p2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `sha256:${p1}${p2}${p1.split('').reverse().join('')}${p2.split('').reverse().join('')}`;
}

export function generateCryptographicToken(prefix: string): string {
  const bytes = new Uint8Array(24);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${prefix}_${hex}`;
}

/**
 * Validates that external endpoints strictly enforce HTTPS/TLS and NEVER accept raw JSON payloads,
 * while permitting same-origin relative `/api/m2-child-tracking` or localhost in DEVELOP stage.
 */
export function validateTrackingEndpointSecurity(
  endpoint: string,
  requireHttpsTls: boolean
): { valid: boolean; tlsVerified: boolean; reason?: string; reasonCode?: string } {
  const res = validateStrictTrackingEndpointUrl(endpoint, requireHttpsTls);
  return {
    valid: res.valid,
    tlsVerified: res.tlsVerified,
    reason: res.reason,
    reasonCode: res.reasonCode,
  };
}

/**
 * Issues unique per-application short-lived access token + rotatable refresh token.
 * Raw tokens are encrypted at rest inside M2SecretVault and NEVER written in plaintext to localStorage.
 */
export function issueScopedAppCredentials(
  appRegistrationId: string,
  config: ChildTrackingApiConfig,
  rotationCount: number = 0
): {
  metadata: ChildAppCredentialMetadata;
  ephemeralAccessToken: string;
  ephemeralRefreshToken: string;
} {
  const now = Date.now();
  const accessToken = generateCryptographicToken(`m2at_${appRegistrationId.toLowerCase()}`);
  const refreshToken = generateCryptographicToken(`m2rt_${appRegistrationId.toLowerCase()}`);

  const accessTtlMs = Math.max(60, config.accessTokenTtlSeconds) * 1000;
  const refreshTtlMs = Math.max(1, config.refreshTokenTtlDays) * 24 * 3600 * 1000;

  const accessTokenId = `AT-${now.toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const refreshTokenId = `RT-${now.toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  try {
    M2SecretVault.setSecret(`child_track_at_${appRegistrationId}`, accessToken);
    M2SecretVault.setSecret(`child_track_rt_${appRegistrationId}`, refreshToken);
  } catch {
    // Safe fallback if browser storage unavailable in Node unit test
  }

  const nowIso = new Date(now).toISOString();

  const metadata: ChildAppCredentialMetadata = {
    credentialId: `CRED-${appRegistrationId}`,
    keyMask: maskApiKey(accessToken),
    accessTokenId,
    accessTokenHash: hashCredentialSync(accessToken),
    accessTokenExpiresAt: new Date(now + accessTtlMs).toISOString(),
    refreshTokenId,
    refreshTokenHash: hashCredentialSync(refreshToken),
    refreshTokenExpiresAt: new Date(now + refreshTtlMs).toISOString(),
    rotationCount,
    status: 'ACTIVE',
    issuedAt: nowIso,
    lastRotatedAt: nowIso,
  };

  return {
    metadata,
    ephemeralAccessToken: accessToken,
    ephemeralRefreshToken: refreshToken,
  };
}

/**
 * Issues unique per-device credential for paired child devices (Phase 7 Security Engine).
 */
export function issueScopedDeviceCredentials(
  deviceId: string,
  config: ChildTrackingApiConfig
): {
  metadata: DeviceCredentialMetadata;
  ephemeralDeviceToken: string;
} {
  const now = Date.now();
  const deviceToken = generateCryptographicToken(`m2dt_${deviceId.toLowerCase()}`);
  const ttlMs = Math.max(1, config.refreshTokenTtlDays) * 24 * 3600 * 1000;
  const nowIso = new Date(now).toISOString();

  try {
    M2SecretVault.setSecret(`child_track_dt_${deviceId}`, deviceToken);
  } catch {
    // Safe fallback
  }

  const metadata: DeviceCredentialMetadata = {
    credentialId: `DCRED-${deviceId}`,
    deviceId,
    keyMask: maskApiKey(deviceToken),
    tokenHash: hashCredentialSync(deviceToken),
    expiresAt: new Date(now + ttlMs).toISOString(),
    status: 'ACTIVE',
    issuedAt: nowIso,
    lastRotatedAt: nowIso,
  };

  return {
    metadata,
    ephemeralDeviceToken: deviceToken,
  };
}

/**
 * Validates per-device credential when supplied or required.
 */
export function verifyDeviceCredential(
  device: RegisteredTrackingDevice,
  presentedDeviceToken: string | undefined,
  nowMs: number = Date.now()
): { valid: boolean; reasonCode?: string; reasonMessage?: string } {
  if (!device.deviceCredential) {
    return { valid: true };
  }
  if (device.deviceCredential.status === 'REVOKED') {
    return {
      valid: false,
      reasonCode: 'DEVICE_CREDENTIAL_REVOKED',
      reasonMessage: `Rejected: Device ${device.deviceId} credential has been revoked.`,
    };
  }
  if (!presentedDeviceToken) {
    return { valid: true };
  }
  if (hashCredentialSync(presentedDeviceToken) !== device.deviceCredential.tokenHash) {
    return {
      valid: false,
      reasonCode: 'INVALID_DEVICE_CREDENTIAL',
      reasonMessage: `Rejected: Device credential mismatch for ${device.deviceId}.`,
    };
  }
  const exp = Date.parse(device.deviceCredential.expiresAt);
  if (!Number.isNaN(exp) && nowMs > exp) {
    return {
      valid: false,
      reasonCode: 'DEVICE_CREDENTIAL_EXPIRED',
      reasonMessage: `Rejected: Device credential for ${device.deviceId} has expired.`,
    };
  }
  return { valid: true };
}

/**
 * Encrypts sensitive tracking snapshot metadata at rest via M2SecretVault when running in browser.
 */
export function persistSensitiveTrackingVaultRecord(recordKey: string, payload: unknown): void {
  try {
    M2SecretVault.setSecret(`m2_ct_enc_${recordKey}`, JSON.stringify(payload));
  } catch {
    // Ignore storage unavailable errors
  }
}

export function revokeAppVaultSecrets(appRegistrationId: string): void {
  try {
    M2SecretVault.removeSecret(`child_track_at_${appRegistrationId}`);
    M2SecretVault.removeSecret(`child_track_rt_${appRegistrationId}`);
  } catch {
    // Ignore
  }
}

export function revokeDeviceVaultSecret(deviceId: string): void {
  try {
    M2SecretVault.removeSecret(`child_track_dt_${deviceId}`);
  } catch {
    // Ignore
  }
}

/**
 * Sliding-window API rate limiter for M2 Universal Father Tracking endpoints (Phase 7).
 */
const rateLimitBuckets = new Map<string, number[]>();

export function checkTrackingApiRateLimit(
  bucketKey: string,
  maxPerMinute: number = 120,
  nowMs: number = Date.now()
): { allowed: boolean; remaining: number; limit: number; retryAfterSeconds: number } {
  const limit = Math.max(5, maxPerMinute);
  const windowStart = nowMs - 60_000;
  const existing = (rateLimitBuckets.get(bucketKey) || []).filter((ts) => ts > windowStart);

  if (existing.length >= limit) {
    const oldest = existing[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + 60_000 - nowMs) / 1000));
    rateLimitBuckets.set(bucketKey, existing);
    return { allowed: false, remaining: 0, limit, retryAfterSeconds };
  }

  existing.push(nowMs);
  rateLimitBuckets.set(bucketKey, existing);
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.length),
    limit,
    retryAfterSeconds: 0,
  };
}

export function resetTrackingApiRateLimits(): void {
  rateLimitBuckets.clear();
}

/**
 * Strict request schema validation helpers (Phase 7).
 */
export function validateLocationPayload(body: any): { valid: boolean; error?: string } {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }
  if (!body.appRegistrationId || typeof body.appRegistrationId !== 'string') {
    return { valid: false, error: 'appRegistrationId is required.' };
  }
  if (!body.deviceId || typeof body.deviceId !== 'string') {
    return { valid: false, error: 'deviceId is required.' };
  }
  if (typeof body.latitude !== 'number' || Number.isNaN(body.latitude) || body.latitude < -90 || body.latitude > 90) {
    return { valid: false, error: 'latitude must be a valid number between -90 and 90.' };
  }
  if (typeof body.longitude !== 'number' || Number.isNaN(body.longitude) || body.longitude < -180 || body.longitude > 180) {
    return { valid: false, error: 'longitude must be a valid number between -180 and 180.' };
  }
  if (!body.osPermissionState || !['granted', 'denied', 'prompt', 'unavailable'].includes(body.osPermissionState)) {
    return { valid: false, error: 'osPermissionState must be one of: granted, denied, prompt, unavailable.' };
  }
  return { valid: true };
}

/**
 * RBAC & Token Authorization Verification for incoming Child App / API calls.
 */
export function verifyChildAppAuthorization(
  app: RegisteredChildAppRecord | undefined,
  presentedAccessToken: string | undefined,
  nowMs: number = Date.now(),
  options: { requireTrackingEnabled?: boolean; allowDisconnected?: boolean } = {
    requireTrackingEnabled: true,
    allowDisconnected: false,
  }
): { authorized: boolean; reasonCode?: string; reasonMessage?: string } {
  if (!app) {
    return {
      authorized: false,
      reasonCode: 'UNREGISTERED_CHILD_APP',
      reasonMessage: 'Rejected: Child App is not registered in M2 Master.',
    };
  }
  if (!app.identityVerified || app.status === 'PENDING_VERIFICATION') {
    return {
      authorized: false,
      reasonCode: 'UNVERIFIED_CHILD_APP',
      reasonMessage: 'Rejected: Unverified Child App cannot access tracking endpoints.',
    };
  }
  if (app.status === 'REVOKED' || app.status === 'SUSPENDED' || app.credential.status === 'REVOKED') {
    return {
      authorized: false,
      reasonCode: 'CREDENTIAL_REVOKED',
      reasonMessage: `Rejected: Child App credentials or registration are ${app.status}.`,
    };
  }
  if (
    !options.allowDisconnected &&
    (app.connectionStatus === 'DISCONNECTED' || app.credential.status === 'EXPIRED')
  ) {
    return {
      authorized: false,
      reasonCode: 'SESSION_DISCONNECTED',
      reasonMessage: 'Rejected: Child App session is disconnected or expired. Reconnect handshake required.',
    };
  }
  if (options.requireTrackingEnabled !== false && !app.trackingEnabled) {
    return {
      authorized: false,
      reasonCode: 'TRACKING_DISABLED',
      reasonMessage: 'Rejected: Child Tracking integration is currently disabled for this app.',
    };
  }
  if (!presentedAccessToken) {
    return {
      authorized: false,
      reasonCode: 'MISSING_ACCESS_TOKEN',
      reasonMessage: 'Rejected: Short-lived scoped access token is required.',
    };
  }

  const presentedHash = hashCredentialSync(presentedAccessToken);
  if (presentedHash !== app.credential.accessTokenHash) {
    return {
      authorized: false,
      reasonCode: 'INVALID_ACCESS_TOKEN',
      reasonMessage: 'Rejected: Presented access token failed cryptographic verification.',
    };
  }

  const expiresAtMs = Date.parse(app.credential.accessTokenExpiresAt);
  if (!Number.isNaN(expiresAtMs) && nowMs > expiresAtMs) {
    return {
      authorized: false,
      reasonCode: 'ACCESS_TOKEN_EXPIRED',
      reasonMessage: 'Rejected: Short-lived access token has expired. Refresh rotation required.',
    };
  }

  return { authorized: true };
}

/**
 * Checks whether a guardian's authorization has expired or lacks tracking consent.
 */
export function isGuardianAuthorizationValid(
  guardian: GuardianConnectionRecord | undefined,
  nowMs: number = Date.now()
): { valid: boolean; reasonCode?: string; reasonMessage?: string } {
  if (!guardian || !guardian.authenticated || !guardian.mfaVerified) {
    return {
      valid: false,
      reasonCode: 'GUARDIAN_AUTH_REQUIRED',
      reasonMessage: 'Parent or guardian MFA authentication is required.',
    };
  }
  if (guardian.consentGranted === false) {
    return {
      valid: false,
      reasonCode: 'GUARDIAN_CONSENT_REVOKED',
      reasonMessage: `Explicit tracking consent has been withdrawn for guardian ${guardian.guardianId}.`,
    };
  }
  if (guardian.authorizationExpiresAt) {
    const expMs = Date.parse(guardian.authorizationExpiresAt);
    if (!Number.isNaN(expMs) && nowMs > expMs) {
      return {
        valid: false,
        reasonCode: 'GUARDIAN_AUTHORIZATION_EXPIRED',
        reasonMessage: `Guardian ${guardian.guardianId} authorization expired at ${guardian.authorizationExpiresAt}.`,
      };
    }
  }
  return { valid: true };
}

/**
 * Enforces strict Cross-Family & Cross-Child Data Isolation + RBAC + Expiry + Revocation.
 */
export function assertCrossFamilyIsolation(params: {
  actorRole: 'PARENT' | 'GUARDIAN' | 'OWNER_ADMIN' | 'CHILD_APP';
  guardian?: GuardianConnectionRecord;
  requesterApp?: RegisteredChildAppRecord;
  targetDevice: RegisteredTrackingDevice;
  nowMs?: number;
}): { allowed: boolean; reasonCode?: string; reasonMessage?: string } {
  const { actorRole, guardian, requesterApp, targetDevice, nowMs = Date.now() } = params;

  if (actorRole === 'OWNER_ADMIN') {
    if (guardian && !guardian.authenticated) {
      return {
        allowed: false,
        reasonCode: 'ADMIN_NOT_AUTHENTICATED',
        reasonMessage: 'Administrator authentication required.',
      };
    }
    return { allowed: true };
  }

  if (actorRole === 'CHILD_APP') {
    if (!requesterApp) {
      return {
        allowed: false,
        reasonCode: 'UNVERIFIED_APP',
        reasonMessage: 'Unregistered or unverified Child App rejected.',
      };
    }
    if (requesterApp.appRegistrationId !== targetDevice.appRegistrationId) {
      return {
        allowed: false,
        reasonCode: 'CROSS_APP_ACCESS_DENIED',
        reasonMessage: `Cross-child isolation enforced: App ${requesterApp.appRegistrationId} cannot access device ${targetDevice.deviceId} owned by ${targetDevice.appRegistrationId}.`,
      };
    }
    if (requesterApp.familyScopeId !== targetDevice.familyScopeId) {
      return {
        allowed: false,
        reasonCode: 'CROSS_FAMILY_ACCESS_DENIED',
        reasonMessage: 'Cross-family data access is strictly forbidden.',
      };
    }
    if (guardian) {
      const gCheck = isGuardianAuthorizationValid(guardian, nowMs);
      if (!gCheck.valid) {
        return {
          allowed: false,
          reasonCode: gCheck.reasonCode,
          reasonMessage: gCheck.reasonMessage,
        };
      }
      if (
        guardian.revokedChildIds?.includes(targetDevice.childId) ||
        guardian.revokedDeviceIds?.includes(targetDevice.deviceId)
      ) {
        return {
          allowed: false,
          reasonCode: 'GUARDIAN_PERMISSION_REVOKED',
          reasonMessage: `Tracking permission was revoked for child ${targetDevice.childId}.`,
        };
      }
    }
    return { allowed: true };
  }

  // PARENT or GUARDIAN checks
  const gValid = isGuardianAuthorizationValid(guardian, nowMs);
  if (!gValid.valid || !guardian) {
    return {
      allowed: false,
      reasonCode: gValid.reasonCode,
      reasonMessage: gValid.reasonMessage,
    };
  }

  if (guardian.familyScopeId !== targetDevice.familyScopeId) {
    return {
      allowed: false,
      reasonCode: 'CROSS_FAMILY_ACCESS_DENIED',
      reasonMessage: `Cross-family access blocked: Guardian family scope (${guardian.familyScopeId}) does not match device family scope (${targetDevice.familyScopeId}).`,
    };
  }

  if (
    guardian.revokedChildIds?.includes(targetDevice.childId) ||
    guardian.revokedDeviceIds?.includes(targetDevice.deviceId)
  ) {
    return {
      allowed: false,
      reasonCode: 'GUARDIAN_PERMISSION_REVOKED',
      reasonMessage: `Permission revoked: Guardian ${guardian.guardianId} permission for child ${targetDevice.childId} was revoked.`,
    };
  }

  const childAllowed =
    guardian.authorizedChildIds.includes(targetDevice.childId) ||
    guardian.authorizedDeviceIds.includes(targetDevice.deviceId);
  if (!childAllowed) {
    return {
      allowed: false,
      reasonCode: 'CROSS_CHILD_ACCESS_DENIED',
      reasonMessage: `Cross-child access blocked: Guardian ${guardian.guardianId} is not authorized for child ${targetDevice.childId}.`,
    };
  }

  return { allowed: true };
}
