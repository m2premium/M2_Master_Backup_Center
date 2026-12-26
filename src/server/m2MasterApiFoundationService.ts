// src/server/m2MasterApiFoundationService.ts
// CMD-M2-MASTER-API-001 — Authoritative Backend API Foundation & Super Admin M2-API Generator
// Integrates directly with existing M2 Father Tracking Authority & Universal Child Tracking Engine
// without duplicating tracking engines or exposing permanent secrets in frontend code.

import crypto from 'crypto';
import {
  m2UniversalChildTrackingApiProvider,
} from '../services/m2UniversalChildTrackingApiProvider.js';
import { m2UniversalChildTrackingEngine } from '../services/m2UniversalChildTrackingEngine.js';
import { validateLocationPayload } from '../services/m2UniversalChildTrackingSecurity.js';
import { m2AwsSecretsManagerService } from '../services/m2AwsSecretsManagerService.js';
import { m2GitHubCredentialVault } from '../services/m2GitHubCredentialVault.js';
import { RegisteredChildAppRecord } from '../types/m2UniversalChildTrackingTypes.js';
import {
  confirmProductionEfsMount,
  getMasterApiSigningSecret,
  inspectM2MasterEnvironment,
  validateProductionCryptoKeys,
  validateProductionNonSecretConfig,
  verifyEfsMountForDir,
} from './m2MasterApiConfig.js';
import {
  ALLOWED_MASTER_SCOPES,
  M2MasterPersistentStore,
  MasterPermissionScope,
  ServerChildCredentialRecord,
  ServerRegistrationCodeRecord,
  VaultPersistenceCheckResult,
} from './m2MasterPersistentStore.js';

export interface IssueGeneratorCodeInput {
  appName: string;
  packageIdentity: string;
  platform?: RegisteredChildAppRecord['platform'];
  environment?: 'production' | 'staging' | 'development';
  familyScopeId?: string;
  scopes?: string[];
  credentialTtlDays?: number;
  codeExpiresInHours?: number;
  actorEmail?: string;
}

export interface RegisterChildMasterInput {
  appName: string;
  packageIdentity: string;
  appVersion?: string;
  appUrl?: string;
  description?: string;
  platform?: RegisteredChildAppRecord['platform'];
  environment?: 'production' | 'staging' | 'development';
  familyScopeId?: string;
  scopes?: string[];
  credentialTtlDays?: number;
  registrationCode?: string;
  trackingEnabled?: boolean;
  authorizedBySuperAdmin?: boolean;
  actorEmail?: string;
}

export interface AuthenticateChildInput {
  appRegistrationId?: string;
  clientId?: string;
  clientSecret?: string;
  accessToken?: string;
  timestamp?: string | number;
  nonce?: string;
}

export interface ChildHeartbeatMasterInput {
  appRegistrationId?: string;
  latencyMs?: number;
  deviceId?: string;
  batteryPct?: number;
  networkType?: string;
  timestamp?: string | number;
  nonce?: string;
}

export interface ChildTelemetryMasterInput {
  appRegistrationId?: string;
  deviceId?: string;
  telemetryType?: string;
  metrics?: Record<string, unknown>;
  location?: {
    latitude: number;
    longitude: number;
    accuracyMeters?: number;
    altitudeMeters?: number;
    speedMps?: number;
    captureMode?: 'FOREGROUND_GPS' | 'BACKGROUND_GPS';
    osPermissionState: 'granted' | 'denied' | 'prompt' | 'unavailable';
    recordedAt?: string;
    city?: string;
    country?: string;
  };
  timestamp?: string | number;
  nonce?: string;
}

export interface BearerAuthVerificationResult {
  authorized: boolean;
  statusCode: number;
  reasonCode?: string;
  error?: string;
  credential?: ServerChildCredentialRecord;
}

const DEFAULT_CHILD_SCOPES: MasterPermissionScope[] = [
  'tracking:heartbeat',
  'tracking:telemetry',
  'tracking:status:read',
];

function normalizeScopes(rawScopes?: string[]): MasterPermissionScope[] {
  if (!Array.isArray(rawScopes) || rawScopes.length === 0) {
    return [...DEFAULT_CHILD_SCOPES];
  }
  const filtered = rawScopes.filter((s): s is MasterPermissionScope =>
    ALLOWED_MASTER_SCOPES.includes(s as MasterPermissionScope)
  );
  return filtered.length > 0 ? Array.from(new Set(filtered)) : [...DEFAULT_CHILD_SCOPES];
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function maskSecret(raw: string): string {
  if (!raw || raw.length <= 10) return '••••••••';
  return `${raw.slice(0, 6)}${'•'.repeat(Math.min(12, raw.length - 10))}${raw.slice(-4)}`;
}

function timingSafeHexEqual(aHex: string, bHex: string): boolean {
  if (!aHex || !bHex || aHex.length !== bHex.length) return false;
  const bufA = Buffer.from(aHex, 'utf8');
  const bufB = Buffer.from(bHex, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export class M2MasterApiFoundationService {
  private customVaultDir?: string;
  private storeOptions?: { mountsFilePath?: string };
  private storeInstance: M2MasterPersistentStore | null = null;

  constructor(customVaultDir?: string, options?: { mountsFilePath?: string }) {
    this.customVaultDir = customVaultDir;
    this.storeOptions = options;
  }

  public getStore(): M2MasterPersistentStore {
    if (!this.storeInstance) {
      this.storeInstance = new M2MasterPersistentStore(this.customVaultDir, this.storeOptions);
    }
    return this.storeInstance;
  }

  public resetStoreInstance(): void {
    this.storeInstance = null;
  }

  public verifyPersistenceReady(options?: { mountsFilePath?: string }) {
    const store = this.getStore();
    return store.checkVaultPersistenceConnectivity({
      mountsFilePath: options?.mountsFilePath || this.storeOptions?.mountsFilePath,
    });
  }

  /**
   * Authoritative 9-Step Fail-Closed Startup Bootstrap Sequence:
   * 1. Load existing runtime environment
   * 2. Validate non-secret production configuration
   * 3. Confirm required EFS mount
   * 4. Retrieve authorized production secrets from AWS Secrets Manager (fail closed in prod on error)
   * 5. Validate externally supplied encryption and signing keys + owner password
   * 6. Initialize existing GitHub credential vault
   * 7. Initialize M2MasterPersistentStore
   * 8. Run encrypted persistent read/write verification
   * 9. Signal readiness to accept application traffic
   */
  public async initializeStartupSequence(options?: {
    mountsFilePath?: string;
  }): Promise<{
    ok: boolean;
    stepsCompleted: string[];
    errors: string[];
    warnings: string[];
    persistenceProbe: VaultPersistenceCheckResult | null;
  }> {
    const stepsCompleted: string[] = [];
    const errors: string[] = [];
    const mountsFilePath = options?.mountsFilePath || this.storeOptions?.mountsFilePath;

    // Step 1: Load existing runtime environment
    const initialEnv = inspectM2MasterEnvironment();
    stepsCompleted.push('1_ENV_LOADED');

    // Step 2: Validate production configuration (non-secret parameters)
    const configCheck = validateProductionNonSecretConfig(initialEnv);
    if (!configCheck.ok) {
      errors.push(...configCheck.errors);
      return {
        ok: false,
        stepsCompleted,
        errors,
        warnings: initialEnv.warnings,
        persistenceProbe: null,
      };
    }
    stepsCompleted.push('2_PRODUCTION_CONFIG_VALIDATED');

    // Step 3: Confirm required EFS mount before secret retrieval or storage initialization
    const efsTargetDir = this.customVaultDir || initialEnv.vaultDir;
    const efsStep = confirmProductionEfsMount(efsTargetDir, {
      mountsFilePath,
      env: initialEnv,
    });
    if (!efsStep.ok) {
      errors.push(...efsStep.errors);
      return {
        ok: false,
        stepsCompleted,
        errors,
        warnings: initialEnv.warnings,
        persistenceProbe: null,
      };
    }
    stepsCompleted.push('3_EFS_MOUNT_CONFIRMED');

    // Step 4: Retrieve authorized production secrets from AWS Secrets Manager
    if (initialEnv.awsSecretsManagerEnabled) {
      const hydration = await m2AwsSecretsManagerService.hydrateMasterSecretsFromAwsSecretsManager();
      if (!hydration.success || hydration.error) {
        const msg = `M2_SECRETS_MANAGER_STARTUP_FAILED: ${
          hydration.error || 'Unable to retrieve production secrets from AWS Secrets Manager.'
        }`;
        if (initialEnv.isProduction) {
          errors.push(msg);
          return {
            ok: false,
            stepsCompleted,
            errors,
            warnings: initialEnv.warnings,
            persistenceProbe: null,
          };
        }
        console.warn(`[M2-Master Kernel] AWS Secrets Manager non-prod notice: ${msg}`);
      } else if (hydration.hydratedKeys.length > 0) {
        console.log(
          `[M2-Master Kernel] Hydrated ${hydration.hydratedKeys.length} secret key(s) from AWS Secrets Manager.`
        );
      }
    }
    stepsCompleted.push('4_SECRETS_MANAGER_PROCESSED');

    // Step 5: Validate externally supplied encryption and signing keys
    const postHydrationEnv = inspectM2MasterEnvironment();
    const keysCheck = validateProductionCryptoKeys(postHydrationEnv);
    if (!keysCheck.ok) {
      errors.push(...keysCheck.errors);
      return {
        ok: false,
        stepsCompleted,
        errors,
        warnings: postHydrationEnv.warnings,
        persistenceProbe: null,
      };
    }
    stepsCompleted.push('5_CRYPTO_KEYS_VALIDATED');

    // Step 6: Initialize existing GitHub credential vault
    m2GitHubCredentialVault.ensureInitialized();
    const ghHealth = m2GitHubCredentialVault.getVaultHealthInfo();
    if (postHydrationEnv.isProduction && ghHealth.decryptionError) {
      errors.push(`M2_GITHUB_VAULT_DECRYPTION_ERROR: ${ghHealth.decryptionError}`);
      return {
        ok: false,
        stepsCompleted,
        errors,
        warnings: postHydrationEnv.warnings,
        persistenceProbe: null,
      };
    }
    stepsCompleted.push('6_GITHUB_VAULT_INITIALIZED');

    // Step 7: Initialize M2MasterPersistentStore
    this.resetStoreInstance();
    let store: M2MasterPersistentStore;
    try {
      store = this.getStore();
    } catch (err: any) {
      errors.push(err?.message || 'Failed to initialize M2MasterPersistentStore.');
      return {
        ok: false,
        stepsCompleted,
        errors,
        warnings: postHydrationEnv.warnings,
        persistenceProbe: null,
      };
    }
    const recoveryErr = store.getRecoveryError();
    if (postHydrationEnv.isProduction && recoveryErr) {
      errors.push(recoveryErr);
      return {
        ok: false,
        stepsCompleted,
        errors,
        warnings: postHydrationEnv.warnings,
        persistenceProbe: null,
      };
    }
    stepsCompleted.push('7_PERSISTENT_STORE_INITIALIZED');

    // Step 8: Run encrypted persistent read/write verification
    const persistenceProbe = store.checkVaultPersistenceConnectivity({ mountsFilePath });
    if (postHydrationEnv.isProduction && (!persistenceProbe.connected || !persistenceProbe.verifiedEncryptedRoundtrip)) {
      errors.push(
        persistenceProbe.error ||
          'M2_PERSISTENT_RW_PROBE_FAILED: Encrypted persistent vault read/write verification failed.'
      );
      return {
        ok: false,
        stepsCompleted,
        errors,
        warnings: postHydrationEnv.warnings,
        persistenceProbe,
      };
    }
    stepsCompleted.push('8_ENCRYPTED_RW_VERIFIED');

    // Step 9: Ready to accept application traffic
    stepsCompleted.push('9_READY_TO_ACCEPT_TRAFFIC');
    return {
      ok: true,
      stepsCompleted,
      errors: [],
      warnings: postHydrationEnv.warnings,
      persistenceProbe,
    };
  }

  private signAccessToken(payload: {
    appRegistrationId: string;
    clientId: string;
    scopes: MasterPermissionScope[];
    iat: number;
    exp: number;
    jti: string;
  }): string {
    const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const sig = crypto
      .createHmac('sha256', getMasterApiSigningSecret())
      .update(encoded, 'utf8')
      .digest('base64url');
    return `m2at_${encoded}.${sig}`;
  }

  private verifySignedAccessToken(token: string): {
    valid: boolean;
    payload?: {
      appRegistrationId: string;
      clientId: string;
      scopes: MasterPermissionScope[];
      iat: number;
      exp: number;
      jti: string;
    };
  } {
    if (!token || !token.startsWith('m2at_')) {
      return { valid: false };
    }
    const body = token.slice(5);
    const dotIdx = body.lastIndexOf('.');
    if (dotIdx <= 0) return { valid: false };
    const encoded = body.slice(0, dotIdx);
    const sig = body.slice(dotIdx + 1);
    const expectedSig = crypto
      .createHmac('sha256', getMasterApiSigningSecret())
      .update(encoded, 'utf8')
      .digest('base64url');

    if (!timingSafeHexEqual(sig, expectedSig)) {
      return { valid: false };
    }

    try {
      const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
      if (!payload?.appRegistrationId || !payload?.clientId || !payload?.exp) {
        return { valid: false };
      }
      return { valid: true, payload };
    } catch {
      return { valid: false };
    }
  }

  public verifyReplayProtection(params: {
    scopeKey: string;
    timestamp?: string | number;
    nonce?: string;
  }): { valid: boolean; statusCode: number; reasonCode?: string; error?: string } {
    const { scopeKey, timestamp, nonce } = params;
    if (timestamp === undefined || timestamp === null || !nonce || typeof nonce !== 'string') {
      return {
        valid: false,
        statusCode: 401,
        reasonCode: 'REPLAY_PROTECTION_REQUIRED',
        error: 'Replay protection headers/fields (X-M2-Timestamp and X-M2-Nonce) are required.',
      };
    }

    const trimmedNonce = nonce.trim();
    if (trimmedNonce.length < 12 || trimmedNonce.length > 128 || !/^[a-zA-Z0-9._-]+$/.test(trimmedNonce)) {
      return {
        valid: false,
        statusCode: 400,
        reasonCode: 'INVALID_NONCE_FORMAT',
        error: 'X-M2-Nonce must be 12-128 alphanumeric/._- characters.',
      };
    }

    let tsMs: number;
    if (typeof timestamp === 'number') {
      tsMs = timestamp < 1e12 ? timestamp * 1000 : timestamp;
    } else {
      const asNum = Number(timestamp);
      tsMs = !Number.isNaN(asNum) && String(timestamp).trim() !== ''
        ? asNum < 1e12
          ? asNum * 1000
          : asNum
        : Date.parse(String(timestamp));
    }

    if (Number.isNaN(tsMs)) {
      return {
        valid: false,
        statusCode: 400,
        reasonCode: 'INVALID_TIMESTAMP',
        error: 'X-M2-Timestamp must be a valid ISO-8601 date or Unix timestamp.',
      };
    }

    const env = inspectM2MasterEnvironment();
    const windowMs = env.replayWindowSeconds * 1000;
    const drift = Math.abs(Date.now() - tsMs);
    if (drift > windowMs) {
      return {
        valid: false,
        statusCode: 401,
        reasonCode: 'REPLAY_TIMESTAMP_EXPIRED',
        error: `Request timestamp outside allowed ±${env.replayWindowSeconds}s replay window.`,
      };
    }

    const accepted = this.getStore().consumeNonce(scopeKey, trimmedNonce, windowMs);
    if (!accepted) {
      this.getStore().appendAudit({
        eventType: 'REPLAY_ATTACK_BLOCKED',
        actor: scopeKey,
        outcome: 'DENIED',
        details: `Blocked duplicate nonce replay attempt for scope ${scopeKey}.`,
      });
      return {
        valid: false,
        statusCode: 401,
        reasonCode: 'REPLAY_ATTACK_DETECTED',
        error: 'Duplicate request nonce rejected by replay attack defense.',
      };
    }

    return { valid: true, statusCode: 200 };
  }

  /**
   * 4. M2-API GENERATOR (Super Admin Controlled)
   * Issues a one-time, scoped Registration Code that a future Child App (e.g. M2 Schools)
   * can redeem once at POST /api/m2-master/children/register.
   */
  public issueGeneratorRegistrationCode(input: IssueGeneratorCodeInput): {
    success: boolean;
    statusCode: number;
    error?: string;
    registrationCode?: string;
    metadata?: Omit<ServerRegistrationCodeRecord, 'codeHashSha256'>;
  } {
    if (!input.appName?.trim() || !input.packageIdentity?.trim()) {
      return {
        success: false,
        statusCode: 400,
        error: 'appName and packageIdentity are required to generate a Child App registration code.',
      };
    }

    const nowMs = Date.now();
    const codeId = `REGCODE-${nowMs.toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const rawCode = `M2REG-${crypto.randomBytes(4).toString('hex').toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const ttlHours = Math.max(1, Math.min(720, input.codeExpiresInHours ?? 24));
    const credentialTtlDays = Math.max(1, Math.min(365, input.credentialTtlDays ?? 90));
    const scopes = normalizeScopes(input.scopes);

    const record: ServerRegistrationCodeRecord = {
      codeId,
      codeHashSha256: sha256Hex(rawCode),
      codeMask: maskSecret(rawCode),
      appName: input.appName.trim(),
      packageIdentity: input.packageIdentity.trim(),
      platform: input.platform || 'Web',
      environment: input.environment || 'production',
      familyScopeId: input.familyScopeId?.trim() || `FAM-${nowMs.toString(36).toUpperCase()}`,
      scopes,
      credentialTtlDays,
      createdAt: new Date(nowMs).toISOString(),
      createdBy: input.actorEmail || 'Owner Super Admin',
      expiresAt: new Date(nowMs + ttlHours * 3600 * 1000).toISOString(),
      consumedAt: null,
      consumedByAppId: null,
      revoked: false,
    };

    this.getStore().saveRegistrationCode(record);
    this.getStore().appendAudit({
      eventType: 'M2_API_GENERATOR_CODE_ISSUED',
      actor: record.createdBy,
      outcome: 'SUCCESS',
      details: `Issued single-use registration code ${record.codeId} (${record.codeMask}) for ${record.appName} [${record.packageIdentity}] with scopes [${scopes.join(', ')}].`,
    });

    const { codeHashSha256: _omit, ...safeMeta } = record;
    return {
      success: true,
      statusCode: 201,
      registrationCode: rawCode,
      metadata: safeMeta,
    };
  }

  public listGeneratorCodes(): Array<Omit<ServerRegistrationCodeRecord, 'codeHashSha256'>> {
    return this.getStore().listRegistrationCodes().map(({ codeHashSha256: _omit, ...rest }) => rest);
  }

  /**
   * 3 & 4. Register Child Application & Generate Unique App ID + Scoped Credentials.
   * Requires either Super Admin authorization OR a valid unconsumed Super Admin registrationCode.
   */
  public registerChildApplication(input: RegisterChildMasterInput): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    registration?: {
      appRegistrationId: string;
      appName: string;
      appVersion: string;
      packageIdentity: string;
      platform: string;
      environment: 'production' | 'staging' | 'development';
      familyScopeId: string;
      identityChecksumSha256: string;
      scopes: MasterPermissionScope[];
      clientId: string;
      clientSecret: string;
      accessToken: string;
      refreshToken: string;
      tokenType: 'Bearer';
      credentialExpiresAt: string;
      accessTokenExpiresAt: string;
      refreshTokenExpiresAt: string;
      registeredAt: string;
      warning: string;
    };
  } {
    const isSuperAdmin = Boolean(input.authorizedBySuperAdmin);
    let redeemedCodeRecord: ServerRegistrationCodeRecord | null = null;

    if (!isSuperAdmin) {
      const rawCode = input.registrationCode?.trim();
      if (!rawCode) {
        return {
          success: false,
          statusCode: 401,
          reasonCode: 'REGISTRATION_AUTHORIZATION_REQUIRED',
          error:
            'Child registration requires Super Admin session authorization or a valid M2-API Generator registrationCode.',
        };
      }

      const codeHash = sha256Hex(rawCode);
      const found = this.getStore().findRegistrationCodeByRawHash(codeHash);
      if (!found) {
        this.getStore().appendAudit({
          eventType: 'CHILD_REGISTRATION_REJECTED',
          actor: input.packageIdentity || 'unknown',
          outcome: 'DENIED',
          details: 'Rejected registration attempt with unrecognized registrationCode.',
        });
        return {
          success: false,
          statusCode: 401,
          reasonCode: 'INVALID_REGISTRATION_CODE',
          error: 'Presented registrationCode is invalid or unrecognized.',
        };
      }

      if (found.revoked) {
        return {
          success: false,
          statusCode: 403,
          reasonCode: 'REGISTRATION_CODE_REVOKED',
          error: 'Presented registrationCode has been revoked by Super Admin.',
        };
      }

      if (found.consumedAt) {
        return {
          success: false,
          statusCode: 409,
          reasonCode: 'REGISTRATION_CODE_ALREADY_USED',
          error: 'Single-use registrationCode has already been consumed.',
        };
      }

      if (Date.parse(found.expiresAt) <= Date.now()) {
        return {
          success: false,
          statusCode: 401,
          reasonCode: 'REGISTRATION_CODE_EXPIRED',
          error: 'Presented registrationCode has expired.',
        };
      }

      if (
        input.packageIdentity?.trim() &&
        found.packageIdentity !== input.packageIdentity.trim()
      ) {
        return {
          success: false,
          statusCode: 403,
          reasonCode: 'APPLICATION_IDENTITY_MISMATCH',
          error: `Registration code is bound to packageIdentity "${found.packageIdentity}".`,
        };
      }

      redeemedCodeRecord = found;
    }

    const appName = (input.appName || redeemedCodeRecord?.appName || '').trim();
    const packageIdentity = (input.packageIdentity || redeemedCodeRecord?.packageIdentity || '').trim();
    if (!appName || !packageIdentity) {
      return {
        success: false,
        statusCode: 400,
        reasonCode: 'INVALID_REGISTRATION_PAYLOAD',
        error: 'appName and packageIdentity are required.',
      };
    }

    const platform = input.platform || (redeemedCodeRecord?.platform as any) || 'Web';
    const environment = input.environment || redeemedCodeRecord?.environment || 'production';
    const familyScopeId =
      input.familyScopeId?.trim() ||
      redeemedCodeRecord?.familyScopeId ||
      `FAM-${Date.now().toString(36).toUpperCase()}`;
    const scopes = redeemedCodeRecord
      ? redeemedCodeRecord.scopes
      : normalizeScopes(input.scopes);

    // Reuse existing Father Tracking Provider so Child App immediately registers across M2 Master
    const regResult = m2UniversalChildTrackingApiProvider.registerChildApp({
      appName,
      packageIdentity,
      appVersion: input.appVersion || '1.0.0',
      appUrl: input.appUrl,
      description: input.description,
      platform,
      classification: 'CHILD_APP',
      familyScopeId,
      trackingEnabled: input.trackingEnabled !== false,
      autoVerifyIdentity: true,
    });

    const app = regResult.app;
    const nowMs = Date.now();
    const cfg = m2UniversalChildTrackingApiProvider.getApiConfig();
    const credentialTtlDays = Math.max(
      1,
      Math.min(365, input.credentialTtlDays ?? redeemedCodeRecord?.credentialTtlDays ?? 90)
    );
    const credentialExpiresAt = new Date(
      nowMs + credentialTtlDays * 24 * 3600 * 1000
    ).toISOString();
    const accessTtlMs = Math.max(60, cfg.accessTokenTtlSeconds) * 1000;
    const accessTokenExpiresAt = new Date(nowMs + accessTtlMs).toISOString();
    const refreshTokenExpiresAt = new Date(
      nowMs + Math.max(1, cfg.refreshTokenTtlDays) * 24 * 3600 * 1000
    ).toISOString();

    const clientId = `m2cid_${app.appRegistrationId.toLowerCase().replace(/[^a-z0-9]/g, '')}_${crypto.randomBytes(4).toString('hex')}`;
    const clientSecret = `m2cs_${crypto.randomBytes(24).toString('hex')}`;
    const clientSecretSalt = crypto.randomBytes(16).toString('hex');
    const clientSecretHash = crypto
      .scryptSync(clientSecret, clientSecretSalt, 64)
      .toString('hex');

    const signedAccessToken = this.signAccessToken({
      appRegistrationId: app.appRegistrationId,
      clientId,
      scopes,
      iat: nowMs,
      exp: nowMs + accessTtlMs,
      jti: crypto.randomBytes(8).toString('hex'),
    });
    const refreshToken = `m2rt_${crypto.randomBytes(24).toString('hex')}`;

    const credRecord: ServerChildCredentialRecord = {
      appRegistrationId: app.appRegistrationId,
      appName: app.appName,
      packageIdentity: app.packageIdentity,
      platform: app.platform,
      environment,
      familyScopeId: app.familyScopeId,
      clientId,
      clientSecretSalt,
      clientSecretHash,
      clientSecretMask: maskSecret(clientSecret),
      accessTokenHashSha256: sha256Hex(signedAccessToken),
      refreshTokenHashSha256: sha256Hex(refreshToken),
      scopes,
      status: 'ACTIVE',
      rotationCount: 0,
      issuedAt: new Date(nowMs).toISOString(),
      credentialExpiresAt,
      accessTokenExpiresAt,
      refreshTokenExpiresAt,
      lastAuthenticatedAt: new Date(nowMs).toISOString(),
      lastRotatedAt: new Date(nowMs).toISOString(),
      registrationCodeId: redeemedCodeRecord?.codeId,
    };

    if (redeemedCodeRecord) {
      redeemedCodeRecord.consumedAt = new Date(nowMs).toISOString();
      redeemedCodeRecord.consumedByAppId = app.appRegistrationId;
      this.getStore().saveRegistrationCode(redeemedCodeRecord);
    }

    this.getStore().upsertChildCredential(credRecord);
    this.getStore().appendAudit({
      eventType: 'CHILD_APP_REGISTERED',
      actor: isSuperAdmin ? input.actorEmail || 'Owner Super Admin' : packageIdentity,
      targetAppId: app.appRegistrationId,
      outcome: 'SUCCESS',
      details: `Registered ${app.appName} (${app.appRegistrationId}) · env=${environment} · scopes=[${scopes.join(', ')}] · secretMask=${credRecord.clientSecretMask}`,
    });

    return {
      success: true,
      statusCode: 201,
      registration: {
        appRegistrationId: app.appRegistrationId,
        appName: app.appName,
        appVersion: app.appVersion,
        packageIdentity: app.packageIdentity,
        platform: app.platform,
        environment,
        familyScopeId: app.familyScopeId,
        identityChecksumSha256: app.identityChecksumSha256,
        scopes,
        clientId,
        clientSecret,
        accessToken: signedAccessToken,
        refreshToken,
        tokenType: 'Bearer',
        credentialExpiresAt,
        accessTokenExpiresAt,
        refreshTokenExpiresAt,
        registeredAt: app.registeredAt,
        warning:
          'Save clientSecret and refreshToken on your Child App backend server only. They are never stored in plaintext or displayed again.',
      },
    };
  }

  /**
   * 3. Authenticate Registered Child App (Client Credentials + Replay Defense)
   */
  public authenticateChildApplication(input: AuthenticateChildInput): {
    success: boolean;
    statusCode: number;
    authenticated: boolean;
    reasonCode?: string;
    error?: string;
    appRegistrationId?: string;
    clientId?: string;
    scopes?: MasterPermissionScope[];
    accessToken?: string;
    tokenType?: 'Bearer';
    expiresAt?: string;
    environment?: string;
  } {
    const scopeKey =
      input.clientId?.trim() || input.appRegistrationId?.trim() || 'auth-anonymous';

    const replayCheck = this.verifyReplayProtection({
      scopeKey: `auth:${scopeKey}`,
      timestamp: input.timestamp,
      nonce: input.nonce,
    });
    if (!replayCheck.valid) {
      return {
        success: false,
        statusCode: replayCheck.statusCode,
        authenticated: false,
        reasonCode: replayCheck.reasonCode,
        error: replayCheck.error,
      };
    }

    // Mode A: Bearer token verification
    if (input.accessToken && !input.clientSecret) {
      const check = this.verifyAuthenticatedChildBearer(input.accessToken, {
        expectedAppId: input.appRegistrationId,
      });
      if (!check.authorized || !check.credential) {
        return {
          success: false,
          statusCode: check.statusCode,
          authenticated: false,
          reasonCode: check.reasonCode,
          error: check.error,
        };
      }
      return {
        success: true,
        statusCode: 200,
        authenticated: true,
        appRegistrationId: check.credential.appRegistrationId,
        clientId: check.credential.clientId,
        scopes: check.credential.scopes,
        expiresAt: check.credential.accessTokenExpiresAt,
        environment: check.credential.environment,
      };
    }

    // Mode B: Client Credentials exchange (clientId/appRegistrationId + clientSecret -> fresh accessToken)
    if (!input.clientSecret || (!input.clientId && !input.appRegistrationId)) {
      return {
        success: false,
        statusCode: 400,
        authenticated: false,
        reasonCode: 'CREDENTIALS_REQUIRED',
        error: 'Provide (clientId or appRegistrationId) and clientSecret, or a valid Bearer accessToken.',
      };
    }

    const cred = input.clientId
      ? this.getStore().getChildCredentialByClientId(input.clientId.trim())
      : this.getStore().getChildCredentialByAppId(input.appRegistrationId!.trim());

    if (!cred) {
      return {
        success: false,
        statusCode: 401,
        authenticated: false,
        reasonCode: 'UNREGISTERED_CHILD_APP',
        error: 'Child App credentials not found.',
      };
    }

    if (input.appRegistrationId && cred.appRegistrationId !== input.appRegistrationId.trim()) {
      return {
        success: false,
        statusCode: 403,
        authenticated: false,
        reasonCode: 'APP_IDENTITY_MISMATCH',
        error: 'clientId does not match the presented appRegistrationId.',
      };
    }

    if (cred.status === 'REVOKED' || cred.status === 'SUSPENDED') {
      return {
        success: false,
        statusCode: 403,
        authenticated: false,
        reasonCode: 'CREDENTIAL_REVOKED',
        error: `Child App credentials are ${cred.status}.`,
      };
    }

    if (Date.parse(cred.credentialExpiresAt) <= Date.now()) {
      cred.status = 'EXPIRED';
      this.getStore().upsertChildCredential(cred);
      return {
        success: false,
        statusCode: 401,
        authenticated: false,
        reasonCode: 'CREDENTIAL_EXPIRED',
        error: 'Child App credential has expired. Super Admin rotation required.',
      };
    }

    const derivedHex = crypto
      .scryptSync(input.clientSecret, cred.clientSecretSalt, 64)
      .toString('hex');
    if (!timingSafeHexEqual(derivedHex, cred.clientSecretHash)) {
      this.getStore().appendAudit({
        eventType: 'CHILD_AUTH_FAILED',
        actor: cred.clientId,
        targetAppId: cred.appRegistrationId,
        outcome: 'DENIED',
        details: `Invalid clientSecret presented for ${cred.appRegistrationId}.`,
      });
      return {
        success: false,
        statusCode: 401,
        authenticated: false,
        reasonCode: 'INVALID_CLIENT_SECRET',
        error: 'Invalid clientSecret.',
      };
    }

    // Issue fresh short-lived HMAC-SHA256 Bearer token
    const nowMs = Date.now();
    const cfg = m2UniversalChildTrackingApiProvider.getApiConfig();
    const accessTtlMs = Math.max(60, cfg.accessTokenTtlSeconds) * 1000;
    const accessTokenExpiresAt = new Date(nowMs + accessTtlMs).toISOString();
    const freshAccessToken = this.signAccessToken({
      appRegistrationId: cred.appRegistrationId,
      clientId: cred.clientId,
      scopes: cred.scopes,
      iat: nowMs,
      exp: nowMs + accessTtlMs,
      jti: crypto.randomBytes(8).toString('hex'),
    });

    cred.accessTokenHashSha256 = sha256Hex(freshAccessToken);
    cred.accessTokenExpiresAt = accessTokenExpiresAt;
    cred.lastAuthenticatedAt = new Date(nowMs).toISOString();
    this.getStore().upsertChildCredential(cred);

    // Sync handshake into Father Tracking Authority Provider
    m2UniversalChildTrackingApiProvider.connectChildApp(cred.appRegistrationId);

    this.getStore().appendAudit({
      eventType: 'CHILD_AUTHENTICATED',
      actor: cred.clientId,
      targetAppId: cred.appRegistrationId,
      outcome: 'SUCCESS',
      details: `Child App ${cred.appName} authenticated and issued scoped short-lived token.`,
    });

    return {
      success: true,
      statusCode: 200,
      authenticated: true,
      appRegistrationId: cred.appRegistrationId,
      clientId: cred.clientId,
      scopes: cred.scopes,
      accessToken: freshAccessToken,
      tokenType: 'Bearer',
      expiresAt: accessTokenExpiresAt,
      environment: cred.environment,
    };
  }

  /**
   * Bearer Token Verification + Scope + Identity + Revocation Guard
   */
  public verifyAuthenticatedChildBearer(
    token: string | undefined,
    options?: {
      expectedAppId?: string;
      requiredScope?: MasterPermissionScope;
    }
  ): BearerAuthVerificationResult {
    if (!token) {
      return {
        authorized: false,
        statusCode: 401,
        reasonCode: 'MISSING_BEARER_TOKEN',
        error: 'Authorization: Bearer <accessToken> header is required.',
      };
    }

    const sigCheck = this.verifySignedAccessToken(token);
    if (!sigCheck.valid || !sigCheck.payload) {
      return {
        authorized: false,
        statusCode: 401,
        reasonCode: 'INVALID_ACCESS_TOKEN',
        error: 'Bearer accessToken signature is invalid or malformed.',
      };
    }

    const tokenHash = sha256Hex(token);
    const cred = this.getStore().getChildCredentialByAppId(sigCheck.payload.appRegistrationId);
    if (!cred) {
      return {
        authorized: false,
        statusCode: 401,
        reasonCode: 'UNREGISTERED_CHILD_APP',
        error: 'Child App registration not found.',
      };
    }

    if (cred.status === 'REVOKED' || cred.status === 'SUSPENDED') {
      return {
        authorized: false,
        statusCode: 403,
        reasonCode: 'CREDENTIAL_REVOKED',
        error: `Child App access has been ${cred.status}.`,
      };
    }

    // Check canonical Father provider status as well in case revoked/suspended via MODULE-012 dashboard
    const providerSnap = m2UniversalChildTrackingApiProvider.getSnapshot();
    const providerApp = providerSnap.registeredApps.find(
      (a) => a.appRegistrationId === cred.appRegistrationId
    );
    if (providerApp && (providerApp.status === 'REVOKED' || providerApp.status === 'SUSPENDED')) {
      return {
        authorized: false,
        statusCode: 403,
        reasonCode: 'CREDENTIAL_REVOKED',
        error: `Child App status in Father Registry is ${providerApp.status}.`,
      };
    }

    if (!timingSafeHexEqual(tokenHash, cred.accessTokenHashSha256)) {
      return {
        authorized: false,
        statusCode: 401,
        reasonCode: 'TOKEN_ROTATED_OR_INVALID',
        error: 'Access token has been superseded or invalidated.',
      };
    }

    const nowMs = Date.now();
    if (sigCheck.payload.exp <= nowMs || Date.parse(cred.accessTokenExpiresAt) <= nowMs) {
      return {
        authorized: false,
        statusCode: 401,
        reasonCode: 'ACCESS_TOKEN_EXPIRED',
        error: 'Short-lived access token has expired. Re-authenticate or rotate token.',
      };
    }

    if (Date.parse(cred.credentialExpiresAt) <= nowMs) {
      cred.status = 'EXPIRED';
      this.getStore().upsertChildCredential(cred);
      return {
        authorized: false,
        statusCode: 401,
        reasonCode: 'CREDENTIAL_EXPIRED',
        error: 'Child App credential TTL has expired.',
      };
    }

    if (options?.expectedAppId && options.expectedAppId !== cred.appRegistrationId) {
      return {
        authorized: false,
        statusCode: 403,
        reasonCode: 'CROSS_APP_ACCESS_DENIED',
        error: `Tenant isolation violation: token for ${cred.appRegistrationId} cannot act on ${options.expectedAppId}.`,
      };
    }

    if (options?.requiredScope && !cred.scopes.includes(options.requiredScope)) {
      return {
        authorized: false,
        statusCode: 403,
        reasonCode: 'INSUFFICIENT_SCOPE',
        error: `Missing required scope "${options.requiredScope}".`,
      };
    }

    return {
      authorized: true,
      statusCode: 200,
      credential: cred,
    };
  }

  /**
   * 3. Heartbeat Endpoint Service (Delegates to Father Tracking Authority Provider)
   */
  public recordChildHeartbeat(
    accessToken: string | undefined,
    input: ChildHeartbeatMasterInput
  ): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    appRegistrationId?: string;
    monitorState?: string;
    heartbeat?: unknown;
  } {
    const auth = this.verifyAuthenticatedChildBearer(accessToken, {
      expectedAppId: input.appRegistrationId,
      requiredScope: 'tracking:heartbeat',
    });
    if (!auth.authorized || !auth.credential) {
      return {
        success: false,
        statusCode: auth.statusCode,
        reasonCode: auth.reasonCode,
        error: auth.error,
      };
    }

    const replay = this.verifyReplayProtection({
      scopeKey: `hb:${auth.credential.appRegistrationId}`,
      timestamp: input.timestamp,
      nonce: input.nonce,
    });
    if (!replay.valid) {
      return {
        success: false,
        statusCode: replay.statusCode,
        reasonCode: replay.reasonCode,
        error: replay.error,
      };
    }

    const internalToken = m2UniversalChildTrackingApiProvider.getEphemeralAccessTokenForApp(
      auth.credential.appRegistrationId
    );
    const hbRes = m2UniversalChildTrackingApiProvider.recordChildAppHeartbeat(
      auth.credential.appRegistrationId,
      {
        latencyMs: input.latencyMs,
        deviceId: input.deviceId,
        batteryPct: input.batteryPct,
        networkType: input.networkType,
        accessToken: internalToken,
        requireToken: Boolean(internalToken),
      }
    );

    if (!hbRes.success) {
      return {
        success: false,
        statusCode: hbRes.statusCode,
        reasonCode: hbRes.reasonCode,
        error: hbRes.error,
      };
    }

    return {
      success: true,
      statusCode: 200,
      appRegistrationId: auth.credential.appRegistrationId,
      monitorState: hbRes.heartbeat?.monitorState || 'ONLINE',
      heartbeat: hbRes.heartbeat,
    };
  }

  /**
   * 3. Telemetry Ingestion Service (Metrics + Strictly Authorized Location Telemetry)
   */
  public recordChildTelemetry(
    accessToken: string | undefined,
    input: ChildTelemetryMasterInput
  ): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    appRegistrationId?: string;
    telemetryRecordedAt?: string;
    locationIngested?: boolean;
  } {
    const auth = this.verifyAuthenticatedChildBearer(accessToken, {
      expectedAppId: input.appRegistrationId,
      requiredScope: 'tracking:telemetry',
    });
    if (!auth.authorized || !auth.credential) {
      return {
        success: false,
        statusCode: auth.statusCode,
        reasonCode: auth.reasonCode,
        error: auth.error,
      };
    }

    const replay = this.verifyReplayProtection({
      scopeKey: `tel:${auth.credential.appRegistrationId}`,
      timestamp: input.timestamp,
      nonce: input.nonce,
    });
    if (!replay.valid) {
      return {
        success: false,
        statusCode: replay.statusCode,
        reasonCode: replay.reasonCode,
        error: replay.error,
      };
    }

    const nowIso = new Date().toISOString();

    // If GPS location telemetry is supplied, require strict location scope & guardian/OS permission
    if (input.location) {
      if (!auth.credential.scopes.includes('tracking:location:ingest')) {
        return {
          success: false,
          statusCode: 403,
          reasonCode: 'INSUFFICIENT_SCOPE',
          error: 'Location telemetry ingestion requires explicit "tracking:location:ingest" scope.',
        };
      }

      const locCandidate = {
        appRegistrationId: auth.credential.appRegistrationId,
        deviceId: input.deviceId,
        latitude: input.location.latitude,
        longitude: input.location.longitude,
        osPermissionState: input.location.osPermissionState,
      };
      const schemaCheck = validateLocationPayload(locCandidate);
      if (!schemaCheck.valid) {
        return {
          success: false,
          statusCode: 400,
          reasonCode: 'INVALID_LOCATION_PAYLOAD',
          error: schemaCheck.error,
        };
      }

      const internalToken =
        m2UniversalChildTrackingApiProvider.getEphemeralAccessTokenForApp(
          auth.credential.appRegistrationId
        ) || '';
      const gpsRes = m2UniversalChildTrackingEngine.recordGpsLocationUpdate({
        appRegistrationId: auth.credential.appRegistrationId,
        deviceId: input.deviceId!,
        accessToken: internalToken,
        latitude: input.location.latitude,
        longitude: input.location.longitude,
        accuracyMeters: input.location.accuracyMeters,
        altitudeMeters: input.location.altitudeMeters,
        speedMps: input.location.speedMps,
        captureMode: input.location.captureMode,
        osPermissionState: input.location.osPermissionState,
        recordedAt: input.location.recordedAt,
        city: input.location.city,
        country: input.location.country,
      });

      if (!gpsRes.success) {
        const status =
          gpsRes.reasonCode?.includes('CROSS') ||
          gpsRes.reasonCode?.includes('PERMISSION') ||
          gpsRes.reasonCode?.includes('REVOKED') ||
          gpsRes.reasonCode?.includes('EXPIRED')
            ? 403
            : 401;
        return {
          success: false,
          statusCode: status,
          reasonCode: gpsRes.reasonCode,
          error: gpsRes.error,
        };
      }
    }

    const metricLatency =
      typeof input.metrics?.latencyMs === 'number' ? input.metrics.latencyMs : undefined;
    const internalToken = m2UniversalChildTrackingApiProvider.getEphemeralAccessTokenForApp(
      auth.credential.appRegistrationId
    );
    m2UniversalChildTrackingApiProvider.recordChildAppHeartbeat(
      auth.credential.appRegistrationId,
      {
        latencyMs: metricLatency,
        deviceId: input.deviceId,
        accessToken: internalToken,
        requireToken: Boolean(internalToken),
      }
    );

    this.getStore().appendAudit({
      eventType: 'CHILD_TELEMETRY_INGESTED',
      actor: auth.credential.clientId,
      targetAppId: auth.credential.appRegistrationId,
      outcome: 'SUCCESS',
      details: `Telemetry [${input.telemetryType || 'HEALTH'}] accepted for ${auth.credential.appRegistrationId}${input.location ? ' (location verified)' : ''}.`,
    });

    return {
      success: true,
      statusCode: 200,
      appRegistrationId: auth.credential.appRegistrationId,
      telemetryRecordedAt: nowIso,
      locationIngested: Boolean(input.location),
    };
  }

  /**
   * 3. Children Status Inspection (Enforces Super Admin vs Scoped Child App Authorization)
   */
  public getAuthorizedChildrenStatus(params: {
    isSuperAdmin: boolean;
    bearerToken?: string;
    requestedAppId?: string;
  }): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    scopeMode?: 'SUPER_ADMIN' | 'SCOPED_CHILD_APP';
    children?: Array<{
      appRegistrationId: string;
      appName: string;
      packageIdentity: string;
      platform: string;
      environment: string;
      familyScopeId: string;
      clientId: string;
      clientSecretMask: string;
      credentialStatus: string;
      scopes: MasterPermissionScope[];
      rotationCount: number;
      issuedAt: string;
      credentialExpiresAt: string;
      lastAuthenticatedAt: string | null;
      monitorState: string;
      heartbeatHealth: string;
      lastHeartbeatAt: string | null;
    }>;
  } {
    let targetAppFilter = params.requestedAppId?.trim();
    let scopeMode: 'SUPER_ADMIN' | 'SCOPED_CHILD_APP' = 'SUPER_ADMIN';

    if (!params.isSuperAdmin) {
      const auth = this.verifyAuthenticatedChildBearer(params.bearerToken, {
        expectedAppId: targetAppFilter,
        requiredScope: 'tracking:status:read',
      });
      if (!auth.authorized || !auth.credential) {
        return {
          success: false,
          statusCode: auth.statusCode,
          reasonCode: auth.reasonCode,
          error: auth.error,
        };
      }
      scopeMode = 'SCOPED_CHILD_APP';
      targetAppFilter = auth.credential.appRegistrationId;
    }

    const providerSnap = m2UniversalChildTrackingApiProvider.getSnapshot();
    const creds = this.getStore().listChildCredentials();
    const filteredCreds = targetAppFilter
      ? creds.filter((c) => c.appRegistrationId === targetAppFilter)
      : creds;

    const children = filteredCreds.map((c) => {
      const pApp = providerSnap.registeredApps.find(
        (a) => a.appRegistrationId === c.appRegistrationId
      );
      return {
        appRegistrationId: c.appRegistrationId,
        appName: c.appName,
        packageIdentity: c.packageIdentity,
        platform: c.platform,
        environment: c.environment,
        familyScopeId: c.familyScopeId,
        clientId: c.clientId,
        clientSecretMask: c.clientSecretMask,
        credentialStatus: c.status,
        scopes: c.scopes,
        rotationCount: c.rotationCount,
        issuedAt: c.issuedAt,
        credentialExpiresAt: c.credentialExpiresAt,
        lastAuthenticatedAt: c.lastAuthenticatedAt,
        monitorState:
          c.status === 'REVOKED'
            ? 'REVOKED'
            : pApp?.heartbeat?.monitorState || 'ONLINE',
        heartbeatHealth:
          c.status === 'REVOKED'
            ? 'REVOKED'
            : pApp?.heartbeat?.heartbeatHealth || 'HEALTHY',
        lastHeartbeatAt: pApp?.heartbeat?.lastHeartbeatAt || null,
      };
    });

    return {
      success: true,
      statusCode: 200,
      scopeMode,
      children,
    };
  }

  /**
   * 6. Credential Rotation (Super Admin OR valid refreshToken)
   */
  public rotateChildCredentials(params: {
    appRegistrationId: string;
    isSuperAdmin: boolean;
    refreshToken?: string;
    actorEmail?: string;
  }): {
    success: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    rotated?: {
      appRegistrationId: string;
      clientId: string;
      clientSecret: string;
      accessToken: string;
      refreshToken: string;
      rotationCount: number;
      credentialExpiresAt: string;
      accessTokenExpiresAt: string;
    };
  } {
    const cred = this.getStore().getChildCredentialByAppId(params.appRegistrationId?.trim());
    if (!cred) {
      return {
        success: false,
        statusCode: 404,
        reasonCode: 'NOT_FOUND',
        error: 'Child App credential record not found.',
      };
    }

    if (cred.status === 'REVOKED') {
      return {
        success: false,
        statusCode: 403,
        reasonCode: 'CREDENTIAL_REVOKED',
        error: 'Revoked Child App credentials cannot be rotated.',
      };
    }

    if (!params.isSuperAdmin) {
      if (!params.refreshToken) {
        return {
          success: false,
          statusCode: 401,
          reasonCode: 'REFRESH_TOKEN_REQUIRED',
          error: 'Super Admin session or valid refreshToken required for rotation.',
        };
      }
      const presentedRefreshHash = sha256Hex(params.refreshToken);
      if (!timingSafeHexEqual(presentedRefreshHash, cred.refreshTokenHashSha256)) {
        return {
          success: false,
          statusCode: 401,
          reasonCode: 'INVALID_REFRESH_TOKEN',
          error: 'Invalid refreshToken.',
        };
      }
      if (Date.parse(cred.refreshTokenExpiresAt) <= Date.now()) {
        return {
          success: false,
          statusCode: 401,
          reasonCode: 'REFRESH_TOKEN_EXPIRED',
          error: 'Refresh token has expired.',
        };
      }
    }

    const nowMs = Date.now();
    const cfg = m2UniversalChildTrackingApiProvider.getApiConfig();
    const accessTtlMs = Math.max(60, cfg.accessTokenTtlSeconds) * 1000;
    const nextClientSecret = `m2cs_${crypto.randomBytes(24).toString('hex')}`;
    const nextSalt = crypto.randomBytes(16).toString('hex');
    const nextHash = crypto.scryptSync(nextClientSecret, nextSalt, 64).toString('hex');
    const nextAccessToken = this.signAccessToken({
      appRegistrationId: cred.appRegistrationId,
      clientId: cred.clientId,
      scopes: cred.scopes,
      iat: nowMs,
      exp: nowMs + accessTtlMs,
      jti: crypto.randomBytes(8).toString('hex'),
    });
    const nextRefreshToken = `m2rt_${crypto.randomBytes(24).toString('hex')}`;

    cred.clientSecretSalt = nextSalt;
    cred.clientSecretHash = nextHash;
    cred.clientSecretMask = maskSecret(nextClientSecret);
    cred.accessTokenHashSha256 = sha256Hex(nextAccessToken);
    cred.refreshTokenHashSha256 = sha256Hex(nextRefreshToken);
    cred.accessTokenExpiresAt = new Date(nowMs + accessTtlMs).toISOString();
    cred.refreshTokenExpiresAt = new Date(
      nowMs + Math.max(1, cfg.refreshTokenTtlDays) * 24 * 3600 * 1000
    ).toISOString();
    cred.lastRotatedAt = new Date(nowMs).toISOString();
    cred.rotationCount += 1;
    this.getStore().upsertChildCredential(cred);

    this.getStore().appendAudit({
      eventType: 'CHILD_CREDENTIAL_ROTATED',
      actor: params.isSuperAdmin
        ? params.actorEmail || 'Owner Super Admin'
        : cred.clientId,
      targetAppId: cred.appRegistrationId,
      outcome: 'SUCCESS',
      details: `Rotated credentials for ${cred.appRegistrationId} (rotation #${cred.rotationCount}, newMask=${cred.clientSecretMask}).`,
    });

    return {
      success: true,
      statusCode: 200,
      rotated: {
        appRegistrationId: cred.appRegistrationId,
        clientId: cred.clientId,
        clientSecret: nextClientSecret,
        accessToken: nextAccessToken,
        refreshToken: nextRefreshToken,
        rotationCount: cred.rotationCount,
        credentialExpiresAt: cred.credentialExpiresAt,
        accessTokenExpiresAt: cred.accessTokenExpiresAt,
      },
    };
  }

  /**
   * 3 & 6. Super Admin Immediate Revocation
   */
  public revokeChildCredentials(params: {
    appRegistrationId: string;
    actorEmail: string;
    reason?: string;
  }): {
    success: boolean;
    statusCode: number;
    error?: string;
    appRegistrationId?: string;
    revokedAt?: string;
  } {
    const appId = params.appRegistrationId?.trim();
    if (!appId) {
      return {
        success: false,
        statusCode: 400,
        error: 'appRegistrationId is required.',
      };
    }

    const cred = this.getStore().getChildCredentialByAppId(appId);
    if (!cred) {
      return {
        success: false,
        statusCode: 404,
        error: `Child App "${appId}" not found.`,
      };
    }

    const nowIso = new Date().toISOString();
    cred.status = 'REVOKED';
    cred.revokedAt = nowIso;
    cred.revokedBy = params.actorEmail;
    cred.revocationReason = params.reason || 'Revoked by M2 Super Admin';
    cred.accessTokenHashSha256 = sha256Hex(`REVOKED-${crypto.randomBytes(16).toString('hex')}`);
    cred.refreshTokenHashSha256 = sha256Hex(`REVOKED-${crypto.randomBytes(16).toString('hex')}`);
    this.getStore().upsertChildCredential(cred);

    // Sync revocation immediately to Father Tracking Authority Provider
    m2UniversalChildTrackingApiProvider.revokeChildAppCredentials(
      appId,
      params.actorEmail,
      cred.revocationReason
    );

    this.getStore().appendAudit({
      eventType: 'CHILD_CREDENTIAL_REVOKED',
      actor: params.actorEmail,
      targetAppId: appId,
      outcome: 'SUCCESS',
      details: `Permanently revoked credentials for ${appId}. Reason: ${cred.revocationReason}`,
    });

    return {
      success: true,
      statusCode: 200,
      appRegistrationId: appId,
      revokedAt: nowIso,
    };
  }

  /**
   * 4 & 5. Comprehensive Health, Persistent Vault, EFS Mount, Keys, Secrets Manager, SQL Status, EB & HTTPS Readiness (Zero Secrets)
   */
  public getMasterHealthAndReadiness(startTimeMs: number, options?: { mountsFilePath?: string }) {
    const env = inspectM2MasterEnvironment();
    const store = this.getStore();
    const mountsPath = options?.mountsFilePath || this.storeOptions?.mountsFilePath;
    const vaultCheck = store.checkVaultPersistenceConnectivity({ mountsFilePath: mountsPath });
    const efsVerification = verifyEfsMountForDir(env.vaultDir, mountsPath);
    const sqlStatus = store.getSqlDatabaseStatus(process.env.DATABASE_URL);
    const awsStatus = m2AwsSecretsManagerService.getStatus();
    const providerMetrics = m2UniversalChildTrackingApiProvider.getFatherDashboardMetrics();
    const prodConfigValid =
      !env.isProduction ||
      (env.validationErrors.length === 0 &&
        (!env.efsMountRequired || efsVerification.mountedOnEfs) &&
        (!awsStatus.enabled || awsStatus.hydrationStatus !== 'FAILED'));
    const isHealthy = vaultCheck.connected && prodConfigValid;

    const efsMount = {
      required: env.efsMountRequired,
      configured: env.backingTarget === 'AMAZON_EFS' || env.efsFileSystemIdConfigured,
      efsFileSystemIdConfigured: env.efsFileSystemIdConfigured,
      mountedOnEfs: efsVerification.mountedOnEfs,
      matchedMountPoint: efsVerification.matchedMountPoint,
      fsType: efsVerification.fsType,
      expectedEfsIdMatch: efsVerification.expectedEfsIdMatch,
      reason: efsVerification.reason || null,
    };

    const isManagedCloudRun = process.env.M2_CLOUD_RUN_RUNTIME === 'true';
    const encryptionKeys = {
      stableEncryptionKeyConfigured: env.stableEncryptionKeyConfigured,
      stableSigningSecretConfigured: env.stableSigningSecretConfigured,
      explicitOwnerPasswordConfigured: env.explicitOwnerPasswordConfigured,
      ephemeralKeyFallbackActive: env.ephemeralKeyFallbackActive,
      failClosedProtected: env.isProduction
        ? env.stableEncryptionKeyConfigured &&
          env.stableSigningSecretConfigured &&
          (env.explicitOwnerPasswordConfigured || isManagedCloudRun)
        : true,
    };

    const elasticBeanstalk = {
      platform: 'AWS Elastic Beanstalk (Node.js)',
      ...env.elasticBeanstalkDetected,
    };

    const httpsReadiness = {
      httpsRequired: env.requireHttps,
      trustProxyEnabled: env.trustProxyEnabled,
      forwardedProtoChecked: true,
      corsConfiguredOriginsCount: env.allowedCorsOrigins.length,
      wildcardCorsRejected: env.wildcardCorsRejected,
      previewCorsOriginsRejectedCount: env.previewCorsOriginsRejected.length,
      replayWindowSeconds: env.replayWindowSeconds,
      rateLimitPerMinute: env.rateLimitPerMinute,
    };

    return {
      success: isHealthy,
      service: 'M2 Master Ecosystem Solutions Authoritative Backend API',
      apiVersion: 'v1.0.0-CMD-M2-MASTER-API-003',
      status: isHealthy ? 'HEALTHY' : 'DEGRADED',
      environment: env.nodeEnv,
      uptimeSeconds: Math.floor((Date.now() - startTimeMs) / 1000),
      timestamp: new Date().toISOString(),
      persistentVault: vaultCheck,
      efsMount,
      encryptionKeys,
      awsSecretsManager: awsStatus,
      database: sqlStatus,
      elasticBeanstalk,
      permanentApiUrl: {
        configured: env.permanentApiConfigured,
        status: env.permanentApiUrlStatus,
        baseUrl: env.permanentApiBaseUrl,
        previewUrlRejected: env.permanentApiUrlStatus === 'EPHEMERAL_PREVIEW_REJECTED',
        notice: env.permanentApiUrlNotice,
      },
      httpsReadiness,
      // Backward-compatible aliases
      secretsVault: {
        provider: awsStatus.provider,
        awsSecretsManagerEnabled: awsStatus.enabled,
        awsMasterSecretName: env.awsMasterSecretName,
        awsRegion: awsStatus.region,
        hydrationStatus: awsStatus.hydrationStatus,
        stableEncryptionKeyConfigured: env.stableEncryptionKeyConfigured,
        stableSigningSecretConfigured: env.stableSigningSecretConfigured,
        ephemeralKeyFallbackActive: env.ephemeralKeyFallbackActive,
      },
      hosting: {
        ...elasticBeanstalk,
        trustProxyEnabled: env.trustProxyEnabled,
        httpsRequired: env.requireHttps,
        corsConfiguredOriginsCount: env.allowedCorsOrigins.length,
        replayWindowSeconds: env.replayWindowSeconds,
        rateLimitPerMinute: env.rateLimitPerMinute,
      },
      fatherTrackingSummary: {
        registeredAppsCount: providerMetrics.totalRegisteredChildApps,
        connectedAppsCount: providerMetrics.connectedApplications,
        apiHealthStatus: providerMetrics.apiHealthStatus,
      },
      warnings: env.warnings,
      validationErrors: env.validationErrors,
    };
  }
}

export const m2MasterApiFoundationService = new M2MasterApiFoundationService();
