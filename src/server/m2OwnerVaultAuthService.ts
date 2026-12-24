// src/server/m2OwnerVaultAuthService.ts
// CMD-M2-CCP-002 — Secure Super Admin Vault Password Service
// Stores ONLY scrypt-v1 salted password hashes inside AES-256-GCM M2MasterPersistentStore.
// Never stores, logs, or exposes any plaintext password in source code, bundles, logs, or API responses.

import crypto from 'crypto';
import { isPlaceholderValue } from './m2MasterApiConfig.js';
import { m2MasterApiFoundationService } from './m2MasterApiFoundationService.js';
import {
  M2MasterPersistentStore,
  OwnerVaultCredentialRecord,
} from './m2MasterPersistentStore.js';

// Precomputed scrypt-v1 (keylen=64) salt & hash for initial bootstrap authentication only.
// Plaintext bootstrap secret is strictly omitted from source code.
const BOOTSTRAP_OWNER_SALT = '1f5ab4225987815f09c19c66bb8b8e6f';
const BOOTSTRAP_OWNER_SCRYPT_HASH =
  'cce1ef4c0b98e4cf08f08bebdc67b801dc55b41d0e17e67f1dc9b3b2653f6b13e2e6ed1c09f565c6b38d74b482b4b36a290fa8024a4194b48aac1a4ec8275969';

export type OwnerVaultAuthSource =
  | 'PERSISTED_SCRYPT'
  | 'ENV_SECRET'
  | 'BOOTSTRAP_SCRYPT';

export interface OwnerVaultAuthStatus {
  hasConfiguredCredential: boolean;
  authSource: OwnerVaultAuthSource;
  isBootstrapPassword: boolean;
  mustChangePassword: boolean;
  passwordVersion: number;
  updatedAt: string | null;
}

export interface OwnerPasswordVerifyResult {
  valid: boolean;
  hasConfiguredCredential: boolean;
  authSource: OwnerVaultAuthSource;
  isBootstrapPassword: boolean;
  mustChangePassword: boolean;
}

export interface OwnerPasswordChangeResult {
  success: boolean;
  statusCode: number;
  reasonCode?: string;
  error?: string;
  mustChangePassword: boolean;
  isBootstrapPassword: boolean;
  passwordVersion?: number;
}

export function hashOwnerPasswordScrypt(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function timingSafeEqualHex(aHex: string, bHex: string): boolean {
  if (!aHex || !bHex || aHex.length !== bHex.length) {
    return false;
  }
  const aBuf = Buffer.from(aHex, 'hex');
  const bBuf = Buffer.from(bHex, 'hex');
  if (aBuf.length === 0 || aBuf.length !== bBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export class M2OwnerVaultAuthService {
  private storeOverride?: M2MasterPersistentStore;

  constructor(storeOverride?: M2MasterPersistentStore) {
    this.storeOverride = storeOverride;
  }

  private getStore(): M2MasterPersistentStore {
    return this.storeOverride || m2MasterApiFoundationService.getStore();
  }

  private getConfiguredEnvPassword(): string {
    const raw = process.env.M2_VAULT_OWNER_PASSWORD?.trim() || '';
    if (!raw || isPlaceholderValue(raw)) {
      return '';
    }
    return raw;
  }

  /**
   * Initializes the bootstrap scrypt credential once ONLY if neither a custom rotated
   * credential nor a valid explicit M2_VAULT_OWNER_PASSWORD environment secret exists.
   * Existing production passwords and existing Vault data are never reset or overwritten.
   */
  public ensureBootstrapCredentialInitialized(): OwnerVaultCredentialRecord | null {
    const store = this.getStore();
    const existing = store.getOwnerVaultAuth();
    if (existing && !existing.isBootstrapPassword) {
      return existing;
    }

    const envPassword = this.getConfiguredEnvPassword();
    if (envPassword) {
      // Production / explicit env secret already configured — do not overwrite with bootstrap.
      return existing;
    }

    if (
      existing &&
      existing.isBootstrapPassword &&
      existing.passwordSalt === BOOTSTRAP_OWNER_SALT &&
      existing.passwordHashScrypt === BOOTSTRAP_OWNER_SCRYPT_HASH
    ) {
      return existing;
    }

    const now = new Date().toISOString();
    const bootstrapRecord: OwnerVaultCredentialRecord = {
      algorithm: 'scrypt-v1',
      passwordSalt: BOOTSTRAP_OWNER_SALT,
      passwordHashScrypt: BOOTSTRAP_OWNER_SCRYPT_HASH,
      isBootstrapPassword: true,
      mustChangePassword: true,
      passwordVersion: existing?.passwordVersion || 1,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      updatedBy: 'SYSTEM_BOOTSTRAP',
    };
    store.saveOwnerVaultAuth(bootstrapRecord);
    return bootstrapRecord;
  }

  public getAuthStatus(): OwnerVaultAuthStatus {
    const store = this.getStore();
    const persisted = store.getOwnerVaultAuth();
    const envPassword = this.getConfiguredEnvPassword();

    // Priority 1: Admin has persisted a rotated non-bootstrap scrypt password
    if (persisted && !persisted.isBootstrapPassword) {
      return {
        hasConfiguredCredential: true,
        authSource: 'PERSISTED_SCRYPT',
        isBootstrapPassword: false,
        mustChangePassword: Boolean(persisted.mustChangePassword),
        passwordVersion: persisted.passwordVersion,
        updatedAt: persisted.updatedAt,
      };
    }

    // Priority 2: Explicit valid non-placeholder M2_VAULT_OWNER_PASSWORD env secret
    if (envPassword) {
      return {
        hasConfiguredCredential: true,
        authSource: 'ENV_SECRET',
        isBootstrapPassword: false,
        mustChangePassword: false,
        passwordVersion: persisted?.passwordVersion || 1,
        updatedAt: persisted?.updatedAt || null,
      };
    }

    // Priority 3: Initial bootstrap scrypt credential (initialized lazily if absent)
    const bootstrapRecord = persisted || this.ensureBootstrapCredentialInitialized();
    return {
      hasConfiguredCredential: Boolean(bootstrapRecord),
      authSource: 'BOOTSTRAP_SCRYPT',
      isBootstrapPassword: Boolean(bootstrapRecord?.isBootstrapPassword ?? true),
      mustChangePassword: Boolean(bootstrapRecord?.mustChangePassword ?? true),
      passwordVersion: bootstrapRecord?.passwordVersion || 1,
      updatedAt: bootstrapRecord?.updatedAt || null,
    };
  }

  public isPasswordChangeRequired(): boolean {
    return this.getAuthStatus().mustChangePassword;
  }

  public verifyPassword(candidate: unknown): OwnerPasswordVerifyResult {
    const status = this.getAuthStatus();
    if (!status.hasConfiguredCredential) {
      return {
        valid: false,
        hasConfiguredCredential: false,
        authSource: status.authSource,
        isBootstrapPassword: status.isBootstrapPassword,
        mustChangePassword: status.mustChangePassword,
      };
    }

    if (typeof candidate !== 'string' || candidate.length === 0) {
      return {
        valid: false,
        hasConfiguredCredential: true,
        authSource: status.authSource,
        isBootstrapPassword: status.isBootstrapPassword,
        mustChangePassword: status.mustChangePassword,
      };
    }

    if (status.authSource === 'ENV_SECRET') {
      const envPassword = this.getConfiguredEnvPassword();
      const candDigest = crypto.createHash('sha256').update(candidate, 'utf8').digest();
      const envDigest = crypto.createHash('sha256').update(envPassword, 'utf8').digest();
      return {
        valid: crypto.timingSafeEqual(candDigest, envDigest),
        hasConfiguredCredential: true,
        authSource: 'ENV_SECRET',
        isBootstrapPassword: false,
        mustChangePassword: false,
      };
    }

    const record = this.getStore().getOwnerVaultAuth();
    if (!record) {
      return {
        valid: false,
        hasConfiguredCredential: false,
        authSource: status.authSource,
        isBootstrapPassword: status.isBootstrapPassword,
        mustChangePassword: status.mustChangePassword,
      };
    }

    const derivedHex = hashOwnerPasswordScrypt(candidate, record.passwordSalt);
    const valid = timingSafeEqualHex(derivedHex, record.passwordHashScrypt);

    return {
      valid,
      hasConfiguredCredential: true,
      authSource: status.authSource,
      isBootstrapPassword: Boolean(record.isBootstrapPassword),
      mustChangePassword: Boolean(record.mustChangePassword),
    };
  }

  public validateNewPasswordPolicy(
    newPassword: unknown,
    currentPassword?: string
  ): { valid: boolean; error?: string } {
    if (typeof newPassword !== 'string' || newPassword.length < 10) {
      return {
        valid: false,
        error: 'New password must be at least 10 characters long.',
      };
    }
    if (newPassword.length > 128) {
      return {
        valid: false,
        error: 'New password must not exceed 128 characters.',
      };
    }
    if (newPassword.trim() !== newPassword || /\s/.test(newPassword)) {
      return {
        valid: false,
        error: 'New password must not contain spaces or leading/trailing whitespace.',
      };
    }
    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[^A-Za-z0-9]/.test(newPassword)) {
      return {
        valid: false,
        error: 'New password must include uppercase, lowercase, numeric digit, and special character.',
      };
    }
    if (currentPassword && newPassword === currentPassword) {
      return {
        valid: false,
        error: 'New password must be different from the current password.',
      };
    }
    if (isPlaceholderValue(newPassword)) {
      return {
        valid: false,
        error: 'New password cannot be a known default placeholder value.',
      };
    }
    // Reject reusing the initial bootstrap credential even across updates
    const candidateBootstrapHash = hashOwnerPasswordScrypt(newPassword, BOOTSTRAP_OWNER_SALT);
    if (timingSafeEqualHex(candidateBootstrapHash, BOOTSTRAP_OWNER_SCRYPT_HASH)) {
      return {
        valid: false,
        error: 'New password cannot reuse the initial bootstrap password.',
      };
    }
    return { valid: true };
  }

  public changePassword(
    currentPassword: unknown,
    newPassword: unknown,
    actor: string = 'Owner Super Admin'
  ): OwnerPasswordChangeResult {
    const store = this.getStore();
    const currentStatus = this.getAuthStatus();

    const verification = this.verifyPassword(currentPassword);
    if (!verification.valid) {
      store.appendAudit({
        eventType: 'OWNER_PASSWORD_CHANGE_DENIED',
        actor,
        outcome: 'DENIED',
        details: 'Super Admin vault password change denied due to incorrect current password.',
      });
      return {
        success: false,
        statusCode: 401,
        reasonCode: 'INVALID_CURRENT_PASSWORD',
        error: 'Current Super Admin password is incorrect.',
        mustChangePassword: currentStatus.mustChangePassword,
        isBootstrapPassword: currentStatus.isBootstrapPassword,
      };
    }

    const policy = this.validateNewPasswordPolicy(
      newPassword,
      typeof currentPassword === 'string' ? currentPassword : undefined
    );
    if (!policy.valid) {
      return {
        success: false,
        statusCode: 400,
        reasonCode: 'WEAK_NEW_PASSWORD',
        error: policy.error || 'New password does not meet security requirements.',
        mustChangePassword: currentStatus.mustChangePassword,
        isBootstrapPassword: currentStatus.isBootstrapPassword,
      };
    }

    const existing = store.getOwnerVaultAuth();
    const now = new Date().toISOString();
    const newSalt = crypto.randomBytes(16).toString('hex');
    const newHash = hashOwnerPasswordScrypt(newPassword as string, newSalt);
    const nextVersion = (existing?.passwordVersion || 1) + 1;

    const updatedRecord: OwnerVaultCredentialRecord = {
      algorithm: 'scrypt-v1',
      passwordSalt: newSalt,
      passwordHashScrypt: newHash,
      isBootstrapPassword: false,
      mustChangePassword: false,
      passwordVersion: nextVersion,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      updatedBy: actor,
    };

    store.saveOwnerVaultAuth(updatedRecord);

    store.appendAudit({
      eventType: 'OWNER_PASSWORD_CHANGED',
      actor,
      outcome: 'SUCCESS',
      details: `Super Admin vault password updated (version ${nextVersion}, scrypt-v1 salted hash saved in encrypted store).`,
    });

    return {
      success: true,
      statusCode: 200,
      mustChangePassword: false,
      isBootstrapPassword: false,
      passwordVersion: nextVersion,
    };
  }
}

export const m2OwnerVaultAuthService = new M2OwnerVaultAuthService();
