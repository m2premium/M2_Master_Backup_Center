// src/server/m2BootstrapAdminService.ts
// M2-UNIVERSAL-ADMIN-024 — Protected Owner Admin Bootstrap Service
//
// Provisions the protected privileged owner account (m2premium.bus@gmail.com)
// strictly on the server using:
//  - Password sourced exclusively from process.env.M2_BOOTSTRAP_ADMIN_PASSWORD
//  - Automatic canonical RBAC role detection (>2 roles -> SUPER_ADMIN only; 2 roles -> ADMIN only)
//  - scrypt-v1 salted password hashing inside AES-256-GCM M2MasterPersistentStore
//  - Idempotent, non-resetting deployment persistence (no duplicate accounts, no password resets)
//  - Protection against ordinary signup claiming, unauthorized role downgrades, and MFA bypass
//  - Per-account lockout and audit logging (never logs passwords, salts, or hashes)

import crypto from 'crypto';
import { isPlaceholderValue } from './m2MasterApiConfig.js';
import { m2MasterApiFoundationService } from './m2MasterApiFoundationService.js';
import {
  M2MasterPersistentStore,
  PrivilegedAccountRecord,
} from './m2MasterPersistentStore.js';
import {
  hashOwnerPasswordScrypt,
  m2OwnerVaultAuthService,
} from './m2OwnerVaultAuthService.js';
import type { AuthoritativeRole } from '../types/m2AuthoritativeRegistryTypes.js';

export const BOOTSTRAP_ADMIN_EMAIL = 'm2premium.bus@gmail.com';
export const BOOTSTRAP_ADMIN_ACCOUNT_ID = 'ACCT-BOOTSTRAP-OWNER-001';
export const BOOTSTRAP_SECRET_ENV_NAME = 'M2_BOOTSTRAP_ADMIN_PASSWORD';

// Canonical RBAC roles verified from src/types/m2AuthoritativeRegistryTypes.ts
// and src/types/m2SystemExplorerTypes.ts (5 roles > 2 -> SUPER_ADMIN only)
export const CANONICAL_RBAC_ROLES: readonly AuthoritativeRole[] = [
  'SUPER_ADMIN',
  'ARCHITECT',
  'DEVELOPER',
  'OPERATOR',
  'VIEWER',
] as const;

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

export type BootstrapProvisionStatus =
  | 'PROVISIONED'
  | 'ALREADY_EXISTS'
  | 'AWAITING_SECRET'
  | 'INVALID_SECRET_POLICY'
  | 'ROLE_CONFLICT';

export interface BootstrapProvisionResult {
  status: BootstrapProvisionStatus;
  email: string;
  assignedRole: string | null;
  accountId: string | null;
  secretConfigured: boolean;
  message: string;
}

export interface BootstrapPublicStatus {
  configured: boolean;
  status: BootstrapProvisionStatus;
  email: string;
  role: string | null;
  isProtected: boolean;
  secretEnvName: string;
  secretEnvConfigured: boolean;
  passwordVersion: number;
  canonicalRoleCount: number;
  locked: boolean;
  mfaEnabled: boolean;
  accountCount: number;
  updatedAt: string | null;
}

export interface PrivilegedAuthResult {
  success: boolean;
  statusCode: number;
  reasonCode?:
    | 'INVALID_CREDENTIALS'
    | 'ACCOUNT_LOCKED'
    | 'ACCOUNT_NOT_PROVISIONED'
    | 'MFA_REQUIRED'
    | 'SECRET_NOT_CONFIGURED';
  error?: string;
  account?: {
    accountId: string;
    email: string;
    username: string;
    role: string;
    isProtected: boolean;
    mfaEnabled: boolean;
    mustChangePassword: boolean;
    passwordVersion: number;
  };
}

export interface RoleGuardResult {
  allowed: boolean;
  statusCode: number;
  reasonCode?: string;
  error?: string;
}

/**
 * Automatically detects the correct bootstrap admin role from the application's
 * actual canonical RBAC role definitions without inventing or renaming roles.
 */
export function detectBootstrapAdminRole(
  canonicalRoles: readonly string[]
): 'SUPER_ADMIN' | 'ADMIN' {
  const normalized = Array.from(
    new Set(canonicalRoles.map((r) => r.trim().toUpperCase()).filter(Boolean))
  );

  if (normalized.length > 2) {
    if (
      normalized.includes('SUPER_ADMIN') &&
      !normalized.includes('TEAM_ADMIN') &&
      !normalized.includes('ORGANIZATION_USER')
    ) {
      return 'SUPER_ADMIN';
    }
    if (normalized.includes('SUPER_ADMIN')) {
      return 'SUPER_ADMIN';
    }
    throw new Error(
      `AMBIGUOUS_ROLE_STRUCTURE: Found ${normalized.length} roles (${normalized.join(', ')}) without a canonical SUPER_ADMIN role.`
    );
  }

  if (normalized.length === 2) {
    if (normalized.includes('ADMIN')) {
      return 'ADMIN';
    }
    throw new Error(
      `AMBIGUOUS_ROLE_STRUCTURE: Found 2 roles (${normalized.join(', ')}) without a canonical ADMIN role.`
    );
  }

  throw new Error(
    `AMBIGUOUS_ROLE_STRUCTURE: Found ${normalized.length} roles (${normalized.join(', ')}). Refusing to guess privileged role.`
  );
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

export function normalizeEmail(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().toLowerCase();
}

export class M2BootstrapAdminService {
  private storeOverride?: M2MasterPersistentStore;
  private canonicalRolesOverride?: readonly string[];

  constructor(options?: {
    storeOverride?: M2MasterPersistentStore;
    canonicalRoles?: readonly string[];
  }) {
    this.storeOverride = options?.storeOverride;
    this.canonicalRolesOverride = options?.canonicalRoles;
  }

  private getStore(): M2MasterPersistentStore {
    return this.storeOverride || m2MasterApiFoundationService.getStore();
  }

  private getCanonicalRoles(): readonly string[] {
    return this.canonicalRolesOverride || CANONICAL_RBAC_ROLES;
  }

  private readBootstrapPasswordFromEnv(): string {
    const raw = process.env[BOOTSTRAP_SECRET_ENV_NAME]?.trim() || '';
    if (!raw || isPlaceholderValue(raw)) {
      return '';
    }
    return raw;
  }

  public isProtectedIdentity(identifier: unknown): boolean {
    const norm = normalizeEmail(identifier);
    if (!norm) return false;
    if (norm === BOOTSTRAP_ADMIN_EMAIL) return true;

    try {
      const existing = this.getStore().getPrivilegedAccountByEmail(norm);
      return Boolean(existing?.isProtected);
    } catch {
      return false;
    }
  }

  /**
   * Idempotently provisions the protected bootstrap admin account ONCE using
   * process.env.M2_BOOTSTRAP_ADMIN_PASSWORD. Never resets an existing account's
   * password on subsequent deployments and never creates duplicate accounts.
   */
  public ensureBootstrapAdminProvisioned(): BootstrapProvisionResult {
    let targetRole: 'SUPER_ADMIN' | 'ADMIN';
    try {
      targetRole = detectBootstrapAdminRole(this.getCanonicalRoles());
    } catch (err) {
      return {
        status: 'ROLE_CONFLICT',
        email: BOOTSTRAP_ADMIN_EMAIL,
        assignedRole: null,
        accountId: null,
        secretConfigured: Boolean(this.readBootstrapPasswordFromEnv()),
        message: err instanceof Error ? err.message : 'Ambiguous role configuration.',
      };
    }

    const store = this.getStore();
    const existing = store.getPrivilegedAccountByEmail(BOOTSTRAP_ADMIN_EMAIL);

    if (existing) {
      // Ensure protected invariants remain intact without resetting the password hash
      let repaired = false;
      if (existing.role !== targetRole || !existing.isProtected || !existing.isBootstrapAccount) {
        existing.role = targetRole as AuthoritativeRole;
        existing.isProtected = true;
        existing.isBootstrapAccount = true;
        existing.updatedAt = new Date().toISOString();
        existing.updatedBy = 'SYSTEM_BOOTSTRAP_INTEGRITY_GUARD';
        store.savePrivilegedAccount(existing);
        repaired = true;
        store.appendAudit({
          eventType: 'BOOTSTRAP_ADMIN_INTEGRITY_RESTORED',
          actor: 'SYSTEM_BOOTSTRAP',
          outcome: 'SUCCESS',
          details: `Protected role integrity verified/restored for ${BOOTSTRAP_ADMIN_EMAIL} (${targetRole}). Password hash untouched.`,
        });
      }

      return {
        status: 'ALREADY_EXISTS',
        email: existing.email,
        assignedRole: existing.role,
        accountId: existing.accountId,
        secretConfigured: Boolean(this.readBootstrapPasswordFromEnv()),
        message: repaired
          ? `Protected account ${existing.email} verified and role integrity restored (${existing.role}). Existing password preserved.`
          : `Protected account ${existing.email} already provisioned (${existing.role}). Existing password preserved.`,
      };
    }

    const envSecret = this.readBootstrapPasswordFromEnv();
    if (!envSecret) {
      return {
        status: 'AWAITING_SECRET',
        email: BOOTSTRAP_ADMIN_EMAIL,
        assignedRole: targetRole,
        accountId: null,
        secretConfigured: false,
        message: `Secret ${BOOTSTRAP_SECRET_ENV_NAME} is not configured. Protected account ${BOOTSTRAP_ADMIN_EMAIL} was not created with a default or hardcoded password.`,
      };
    }

    if (envSecret.length < 10 || envSecret.length > 128 || /\s/.test(envSecret)) {
      return {
        status: 'INVALID_SECRET_POLICY',
        email: BOOTSTRAP_ADMIN_EMAIL,
        assignedRole: targetRole,
        accountId: null,
        secretConfigured: true,
        message: `${BOOTSTRAP_SECRET_ENV_NAME} must be 10-128 characters with no whitespace.`,
      };
    }

    const now = new Date().toISOString();
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashOwnerPasswordScrypt(envSecret, salt);

    const record: PrivilegedAccountRecord = {
      accountId: BOOTSTRAP_ADMIN_ACCOUNT_ID,
      email: BOOTSTRAP_ADMIN_EMAIL,
      username: BOOTSTRAP_ADMIN_EMAIL,
      role: targetRole as AuthoritativeRole,
      algorithm: 'scrypt-v1',
      passwordSalt: salt,
      passwordHashScrypt: hash,
      isProtected: true,
      isBootstrapAccount: true,
      mustChangePassword: false,
      mfaEnabled: false,
      passwordVersion: 1,
      failedAttempts: 0,
      lockedUntil: null,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
      updatedBy: 'SYSTEM_BOOTSTRAP',
    };

    store.savePrivilegedAccount(record);
    store.appendAudit({
      eventType: 'BOOTSTRAP_ADMIN_PROVISIONED',
      actor: 'SYSTEM_BOOTSTRAP',
      outcome: 'SUCCESS',
      details: `Provisioned protected account ${BOOTSTRAP_ADMIN_EMAIL} with role ${targetRole} using scrypt-v1 salted hash.`,
    });

    return {
      status: 'PROVISIONED',
      email: record.email,
      assignedRole: record.role,
      accountId: record.accountId,
      secretConfigured: true,
      message: `Protected account ${record.email} provisioned with role ${record.role}.`,
    };
  }

  public getPublicStatus(): BootstrapPublicStatus {
    let detectedRole: string | null = null;
    try {
      detectedRole = detectBootstrapAdminRole(this.getCanonicalRoles());
    } catch {
      detectedRole = null;
    }

    const secretEnvConfigured = Boolean(this.readBootstrapPasswordFromEnv());
    const store = this.getStore();
    const existing = store.getPrivilegedAccountByEmail(BOOTSTRAP_ADMIN_EMAIL);
    const allAccounts = store.listPrivilegedAccounts();
    const isLocked = Boolean(
      existing?.lockedUntil && new Date(existing.lockedUntil).getTime() > Date.now()
    );

    if (existing) {
      return {
        configured: true,
        status: 'ALREADY_EXISTS',
        email: existing.email,
        role: existing.role,
        isProtected: existing.isProtected,
        secretEnvName: BOOTSTRAP_SECRET_ENV_NAME,
        secretEnvConfigured,
        passwordVersion: existing.passwordVersion,
        canonicalRoleCount: this.getCanonicalRoles().length,
        locked: isLocked,
        mfaEnabled: existing.mfaEnabled,
        accountCount: allAccounts.length,
        updatedAt: existing.updatedAt,
      };
    }

    return {
      configured: false,
      status: detectedRole
        ? secretEnvConfigured
          ? 'PROVISIONED'
          : 'AWAITING_SECRET'
        : 'ROLE_CONFLICT',
      email: BOOTSTRAP_ADMIN_EMAIL,
      role: detectedRole,
      isProtected: true,
      secretEnvName: BOOTSTRAP_SECRET_ENV_NAME,
      secretEnvConfigured,
      passwordVersion: 0,
      canonicalRoleCount: this.getCanonicalRoles().length,
      locked: false,
      mfaEnabled: false,
      accountCount: allAccounts.length,
      updatedAt: null,
    };
  }

  /**
   * Authenticates email + password strictly on the server with scrypt-v1 constant-time
   * verification, per-account lockout, MFA preservation, and audit logging.
   */
  public authenticateByEmailPassword(
    emailInput: unknown,
    passwordInput: unknown,
    options?: { mfaVerified?: boolean; ip?: string }
  ): PrivilegedAuthResult {
    const email = normalizeEmail(emailInput);
    const password = typeof passwordInput === 'string' ? passwordInput : '';
    const ip = options?.ip || 'unknown';

    if (!email || !password) {
      return {
        success: false,
        statusCode: 400,
        reasonCode: 'INVALID_CREDENTIALS',
        error: 'Email and password are required.',
      };
    }

    // Attempt idempotent bootstrap on first login if secret was just injected
    if (email === BOOTSTRAP_ADMIN_EMAIL) {
      this.ensureBootstrapAdminProvisioned();
    }

    const store = this.getStore();
    const record = store.getPrivilegedAccountByEmail(email);

    if (!record) {
      if (email === BOOTSTRAP_ADMIN_EMAIL && !this.readBootstrapPasswordFromEnv()) {
        return {
          success: false,
          statusCode: 503,
          reasonCode: 'SECRET_NOT_CONFIGURED',
          error: `Protected owner account is not yet configured. Set ${BOOTSTRAP_SECRET_ENV_NAME} in deployment secrets.`,
        };
      }
      store.appendAudit({
        eventType: 'PRIVILEGED_LOGIN_DENIED',
        actor: email,
        outcome: 'DENIED',
        details: `Login rejected for unknown account from IP ${ip}.`,
      });
      return {
        success: false,
        statusCode: 401,
        reasonCode: 'INVALID_CREDENTIALS',
        error: 'Invalid email or password.',
      };
    }

    // Account lockout check
    if (record.lockedUntil && new Date(record.lockedUntil).getTime() > Date.now()) {
      store.appendAudit({
        eventType: 'PRIVILEGED_LOGIN_LOCKED',
        actor: record.email,
        outcome: 'DENIED',
        details: `Login blocked while account is locked (IP ${ip}).`,
      });
      return {
        success: false,
        statusCode: 429,
        reasonCode: 'ACCOUNT_LOCKED',
        error: 'Account temporarily locked due to repeated failed attempts. Try again later.',
      };
    }

    const derivedHex = hashOwnerPasswordScrypt(password, record.passwordSalt);
    const valid = timingSafeEqualHex(derivedHex, record.passwordHashScrypt);

    if (!valid) {
      record.failedAttempts = (record.failedAttempts || 0) + 1;
      if (record.failedAttempts >= MAX_FAILED_ATTEMPTS) {
        record.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MS).toISOString();
      }
      record.updatedAt = new Date().toISOString();
      store.savePrivilegedAccount(record);

      store.appendAudit({
        eventType: 'PRIVILEGED_LOGIN_FAILED',
        actor: record.email,
        outcome: 'FAILED',
        details: `Invalid password attempt (${record.failedAttempts}/${MAX_FAILED_ATTEMPTS}) from IP ${ip}.`,
      });

      const remaining = Math.max(0, MAX_FAILED_ATTEMPTS - record.failedAttempts);
      return {
        success: false,
        statusCode: record.lockedUntil ? 429 : 401,
        reasonCode: record.lockedUntil ? 'ACCOUNT_LOCKED' : 'INVALID_CREDENTIALS',
        error: record.lockedUntil
          ? 'Too many failed attempts. Account locked for 15 minutes.'
          : `Invalid email or password. ${remaining} attempt(s) remaining before lockout.`,
      };
    }

    // Preserve MFA requirement (never bypass)
    if (record.mfaEnabled && !options?.mfaVerified) {
      store.appendAudit({
        eventType: 'PRIVILEGED_LOGIN_MFA_REQUIRED',
        actor: record.email,
        outcome: 'DENIED',
        details: `MFA verification required before completing login from IP ${ip}.`,
      });
      return {
        success: false,
        statusCode: 403,
        reasonCode: 'MFA_REQUIRED',
        error: 'Multi-factor authentication verification is required for this account.',
      };
    }

    // Successful authentication — reset lockout counters & update lastLoginAt
    const now = new Date().toISOString();
    record.failedAttempts = 0;
    record.lockedUntil = null;
    record.lastLoginAt = now;
    record.updatedAt = now;
    store.savePrivilegedAccount(record);

    store.appendAudit({
      eventType: 'PRIVILEGED_LOGIN_SUCCESS',
      actor: record.email,
      outcome: 'SUCCESS',
      details: `Authenticated ${record.email} (${record.role}) from IP ${ip}.`,
    });

    return {
      success: true,
      statusCode: 200,
      account: {
        accountId: record.accountId,
        email: record.email,
        username: record.username,
        role: record.role,
        isProtected: record.isProtected,
        mfaEnabled: record.mfaEnabled,
        mustChangePassword: record.mustChangePassword,
        passwordVersion: record.passwordVersion,
      },
    };
  }

  /**
   * Prevents ordinary registration from claiming the protected bootstrap identity.
   */
  public guardRegistrationIdentity(
    emailInput: unknown,
    usernameInput?: unknown
  ): RoleGuardResult {
    if (this.isProtectedIdentity(emailInput) || this.isProtectedIdentity(usernameInput)) {
      this.getStore().appendAudit({
        eventType: 'PROTECTED_IDENTITY_SIGNUP_BLOCKED',
        actor: normalizeEmail(emailInput) || normalizeEmail(usernameInput) || 'unknown',
        outcome: 'DENIED',
        details: `Blocked ordinary registration attempt claiming protected identity.`,
      });
      return {
        allowed: false,
        statusCode: 403,
        reasonCode: 'PROTECTED_IDENTITY_RESERVED',
        error: 'This email identity is reserved and cannot be claimed through registration.',
      };
    }
    return { allowed: true, statusCode: 200 };
  }

  /**
   * Prevents unauthorized role changes, downgrades, or edits by lower roles
   * (including Team Admin, Organization User, Architect, Developer, Operator, Viewer).
   */
  public guardRoleMutation(
    targetEmailInput: unknown,
    requestedRoleInput: unknown,
    actorRoleInput: unknown,
    actorEmailInput?: unknown
  ): RoleGuardResult {
    const targetEmail = normalizeEmail(targetEmailInput);
    const actorRole = typeof actorRoleInput === 'string' ? actorRoleInput.trim().toUpperCase() : '';
    const requestedRole =
      typeof requestedRoleInput === 'string' ? requestedRoleInput.trim().toUpperCase() : '';

    // Only SUPER_ADMIN (or ADMIN on a 2-role app) may touch privileged role assignments
    const isActorPrivileged =
      actorRole === 'SUPER_ADMIN' || actorRole === 'OWNER SUPER ADMIN';
    if (!isActorPrivileged) {
      this.getStore().appendAudit({
        eventType: 'UNAUTHORIZED_ROLE_CHANGE_BLOCKED',
        actor: normalizeEmail(actorEmailInput) || actorRole || 'unknown',
        outcome: 'DENIED',
        details: `Blocked role mutation attempt on ${targetEmail} by non-privileged role '${actorRole}'.`,
      });
      return {
        allowed: false,
        statusCode: 403,
        reasonCode: 'INSUFFICIENT_PRIVILEGE',
        error: 'Only SUPER_ADMIN may modify privileged account roles.',
      };
    }

    if (this.isProtectedIdentity(targetEmail)) {
      const requiredRole = detectBootstrapAdminRole(this.getCanonicalRoles());
      if (requestedRole !== requiredRole) {
        this.getStore().appendAudit({
          eventType: 'PROTECTED_ROLE_DOWNGRADE_BLOCKED',
          actor: normalizeEmail(actorEmailInput) || actorRole,
          outcome: 'DENIED',
          details: `Blocked role change on protected account ${targetEmail} from ${requiredRole} to '${requestedRole}'.`,
        });
        return {
          allowed: false,
          statusCode: 403,
          reasonCode: 'PROTECTED_ACCOUNT_IMMUTABLE',
          error: `Protected bootstrap owner account must remain ${requiredRole}.`,
        };
      }
    }

    return { allowed: true, statusCode: 200 };
  }

  /**
   * Prevents Team Admin, Organization User, or any lower role from modifying
   * the protected owner account in any way (password reset, disable, delete).
   */
  public guardAccountModification(
    targetEmailInput: unknown,
    actorRoleInput: unknown,
    actorEmailInput?: unknown
  ): RoleGuardResult {
    const targetEmail = normalizeEmail(targetEmailInput);
    const actorRole = typeof actorRoleInput === 'string' ? actorRoleInput.trim().toUpperCase() : '';
    const actorEmail = normalizeEmail(actorEmailInput);

    if (this.isProtectedIdentity(targetEmail)) {
      const isAuthorizedOwner =
        actorEmail === targetEmail ||
        actorRole === 'SUPER_ADMIN' ||
        actorRole === 'OWNER SUPER ADMIN';
      if (!isAuthorizedOwner) {
        this.getStore().appendAudit({
          eventType: 'PROTECTED_ACCOUNT_MODIFICATION_BLOCKED',
          actor: actorEmail || actorRole || 'unknown',
          outcome: 'DENIED',
          details: `Blocked account modification attempt on ${targetEmail} by role '${actorRole}'.`,
        });
        return {
          allowed: false,
          statusCode: 403,
          reasonCode: 'PROTECTED_ACCOUNT_IMMUTABLE',
          error: 'Only the protected owner account may perform this action.',
        };
      }
    }

    return { allowed: true, statusCode: 200 };
  }

  /**
   * Securely rotates the account password using scrypt-v1 + random salt,
   * preserving account access and audit trail.
   */
  public rotatePassword(params: {
    email: unknown;
    currentPassword: unknown;
    newPassword: unknown;
    actorRole: unknown;
    actorEmail?: unknown;
  }): { success: boolean; statusCode: number; error?: string; passwordVersion?: number } {
    const email = normalizeEmail(params.email);
    const guard = this.guardAccountModification(email, params.actorRole, params.actorEmail);
    if (!guard.allowed) {
      return { success: false, statusCode: guard.statusCode, error: guard.error };
    }

    const store = this.getStore();
    const record = store.getPrivilegedAccountByEmail(email);
    if (!record) {
      return { success: false, statusCode: 404, error: 'Account not found.' };
    }

    const currentPassword = typeof params.currentPassword === 'string' ? params.currentPassword : '';
    const derived = hashOwnerPasswordScrypt(currentPassword, record.passwordSalt);
    if (!timingSafeEqualHex(derived, record.passwordHashScrypt)) {
      store.appendAudit({
        eventType: 'PRIVILEGED_PASSWORD_ROTATE_DENIED',
        actor: email,
        outcome: 'DENIED',
        details: 'Password rotation denied due to invalid current password.',
      });
      return { success: false, statusCode: 401, error: 'Current password is incorrect.' };
    }

    const policy = m2OwnerVaultAuthService.validateNewPasswordPolicy(
      params.newPassword,
      currentPassword
    );
    if (!policy.valid) {
      return {
        success: false,
        statusCode: 400,
        error: policy.error || 'New password does not meet security requirements.',
      };
    }

    const newSalt = crypto.randomBytes(16).toString('hex');
    record.passwordSalt = newSalt;
    record.passwordHashScrypt = hashOwnerPasswordScrypt(params.newPassword as string, newSalt);
    record.passwordVersion = (record.passwordVersion || 1) + 1;
    record.mustChangePassword = false;
    record.failedAttempts = 0;
    record.lockedUntil = null;
    record.updatedAt = new Date().toISOString();
    record.updatedBy = normalizeEmail(params.actorEmail) || email;
    store.savePrivilegedAccount(record);

    store.appendAudit({
      eventType: 'PRIVILEGED_PASSWORD_ROTATED',
      actor: record.email,
      outcome: 'SUCCESS',
      details: `Rotated password hash for ${record.email} (version ${record.passwordVersion}).`,
    });

    return {
      success: true,
      statusCode: 200,
      passwordVersion: record.passwordVersion,
    };
  }
}

export const m2BootstrapAdminService = new M2BootstrapAdminService();
