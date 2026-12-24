import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  BOOTSTRAP_SECRET_ENV_NAME,
  CANONICAL_RBAC_ROLES,
  detectBootstrapAdminRole,
  M2BootstrapAdminService,
} from '../server/m2BootstrapAdminService';
import { M2MasterPersistentStore } from '../server/m2MasterPersistentStore';

const ROOT = process.cwd();
let passed = 0;
let failed = 0;

function test(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed++;
      console.log(`PASS: ${name}`);
    })
    .catch((err) => {
      failed++;
      console.error(`FAIL: ${name}`);
      console.error(err);
    });
}

function createTempEnv() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-admin-bootstrap-test-'));
  const prevMasterKey = process.env.M2_VAULT_MASTER_KEY;
  const prevBootstrapPw = process.env[BOOTSTRAP_SECRET_ENV_NAME];
  process.env.M2_VAULT_MASTER_KEY = crypto.randomBytes(24).toString('hex');
  return {
    tmpDir,
    cleanup: () => {
      if (prevMasterKey === undefined) delete process.env.M2_VAULT_MASTER_KEY;
      else process.env.M2_VAULT_MASTER_KEY = prevMasterKey;
      if (prevBootstrapPw === undefined) delete process.env[BOOTSTRAP_SECRET_ENV_NAME];
      else process.env[BOOTSTRAP_SECRET_ENV_NAME] = prevBootstrapPw;
      fs.rmSync(tmpDir, { recursive: true, force: true });
    },
  };
}

async function run() {
  // 1. Automatic RBAC Role Detection
  await test('Assigns SUPER_ADMIN only when app has >2 canonical roles (actual 5-role set)', () => {
    assert.equal(CANONICAL_RBAC_ROLES.length, 5);
    assert.ok(CANONICAL_RBAC_ROLES.includes('SUPER_ADMIN'));
    assert.equal(detectBootstrapAdminRole(CANONICAL_RBAC_ROLES), 'SUPER_ADMIN');
    assert.notEqual(detectBootstrapAdminRole(CANONICAL_RBAC_ROLES), 'TEAM_ADMIN');
    assert.notEqual(detectBootstrapAdminRole(CANONICAL_RBAC_ROLES), 'ORGANIZATION_USER');
  });

  await test('Assigns ADMIN only for exact 2-role apps and rejects ambiguous role sets', () => {
    assert.equal(detectBootstrapAdminRole(['ADMIN', 'USER']), 'ADMIN');
    assert.throws(() => detectBootstrapAdminRole(['OWNER', 'MEMBER']), /AMBIGUOUS_ROLE_STRUCTURE/);
    assert.throws(() => detectBootstrapAdminRole(['ARCHITECT', 'DEVELOPER', 'VIEWER']), /AMBIGUOUS_ROLE_STRUCTURE/);
    assert.throws(() => detectBootstrapAdminRole(['SOLO']), /AMBIGUOUS_ROLE_STRUCTURE/);
  });

  // 2. Missing secret never creates account with hardcoded/default password
  await test('Refuses to create account with fake/default password when secret is unset', () => {
    const env = createTempEnv();
    try {
      delete process.env[BOOTSTRAP_SECRET_ENV_NAME];
      const store = new M2MasterPersistentStore(env.tmpDir);
      const service = new M2BootstrapAdminService({ storeOverride: store });

      const result = service.ensureBootstrapAdminProvisioned();
      assert.equal(result.status, 'AWAITING_SECRET');
      assert.equal(result.secretConfigured, false);
      assert.equal(store.getPrivilegedAccountByEmail(BOOTSTRAP_ADMIN_EMAIL), null);

      const authRes = service.authenticateByEmailPassword(BOOTSTRAP_ADMIN_EMAIL, 'anything-123!');
      assert.equal(authRes.success, false);
      assert.equal(authRes.statusCode, 503);
      assert.equal(authRes.reasonCode, 'SECRET_NOT_CONFIGURED');
    } finally {
      env.cleanup();
    }
  });

  // 3. Provisioning with secret, scrypt-v1 hashing, no plaintext stored, idempotent re-deploys
  await test('Provisions m2premium.bus@gmail.com as SUPER_ADMIN with scrypt-v1 hash and no duplicates on restart', () => {
    const env = createTempEnv();
    try {
      const testSecret = `TestOwner!${crypto.randomBytes(6).toString('hex')}`;
      process.env[BOOTSTRAP_SECRET_ENV_NAME] = testSecret;
      const store = new M2MasterPersistentStore(env.tmpDir);
      const service = new M2BootstrapAdminService({ storeOverride: store });

      const p1 = service.ensureBootstrapAdminProvisioned();
      assert.equal(p1.status, 'PROVISIONED');
      assert.equal(p1.email, BOOTSTRAP_ADMIN_EMAIL);
      assert.equal(p1.assignedRole, 'SUPER_ADMIN');

      const record = store.getPrivilegedAccountByEmail(BOOTSTRAP_ADMIN_EMAIL);
      assert.ok(record);
      assert.equal(record.role, 'SUPER_ADMIN');
      assert.equal(record.algorithm, 'scrypt-v1');
      assert.equal(record.isProtected, true);
      assert.notEqual(record.passwordHashScrypt, testSecret);
      assert.ok(!JSON.stringify(record).includes(testSecret), 'Plaintext secret must never be stored');

      // Simulate repeated deployment with a different secret — must NOT reset password or duplicate!
      const originalHash = record.passwordHashScrypt;
      const originalSalt = record.passwordSalt;
      process.env[BOOTSTRAP_SECRET_ENV_NAME] = `DifferentSecret!${crypto.randomBytes(6).toString('hex')}`;
      const p2 = service.ensureBootstrapAdminProvisioned();
      assert.equal(p2.status, 'ALREADY_EXISTS');
      assert.equal(store.listPrivilegedAccounts().length, 1);

      const afterRecord = store.getPrivilegedAccountByEmail(BOOTSTRAP_ADMIN_EMAIL);
      assert.equal(afterRecord?.passwordHashScrypt, originalHash);
      assert.equal(afterRecord?.passwordSalt, originalSalt);

      // Login accepts email (case-insensitive) and verifies original scrypt hash
      const badLogin = service.authenticateByEmailPassword(BOOTSTRAP_ADMIN_EMAIL, 'WrongPassword!1');
      assert.equal(badLogin.success, false);
      assert.equal(badLogin.statusCode, 401);

      const okLogin = service.authenticateByEmailPassword('  M2PREMIUM.BUS@GMAIL.COM  ', testSecret);
      assert.equal(okLogin.success, true);
      assert.equal(okLogin.account?.role, 'SUPER_ADMIN');
      assert.equal(okLogin.account?.email, BOOTSTRAP_ADMIN_EMAIL);

      // Public status never exposes password, salt, or hash
      const pubStatus = service.getPublicStatus();
      const serialized = JSON.stringify(pubStatus);
      assert.ok(!serialized.includes(testSecret));
      assert.ok(!serialized.includes(originalHash));
      assert.ok(!serialized.includes(originalSalt));
    } finally {
      env.cleanup();
    }
  });

  // 4. Signup claiming, unauthorized role changes, and downgrades blocked
  await test('Blocks ordinary signup claiming, role downgrades, and lower-role modifications', () => {
    const env = createTempEnv();
    try {
      const testSecret = `OwnerPass!${crypto.randomBytes(6).toString('hex')}`;
      process.env[BOOTSTRAP_SECRET_ENV_NAME] = testSecret;
      const store = new M2MasterPersistentStore(env.tmpDir);
      const service = new M2BootstrapAdminService({ storeOverride: store });
      service.ensureBootstrapAdminProvisioned();

      // Ordinary registration cannot claim email or username
      assert.equal(service.guardRegistrationIdentity(BOOTSTRAP_ADMIN_EMAIL).allowed, false);
      assert.equal(service.guardRegistrationIdentity('other@example.com', BOOTSTRAP_ADMIN_EMAIL).allowed, false);
      assert.equal(service.guardRegistrationIdentity('ordinary@example.com', 'ordinary').allowed, true);

      // Team Admin / Organization User / Developer cannot modify or change role
      assert.equal(service.guardRoleMutation(BOOTSTRAP_ADMIN_EMAIL, 'VIEWER', 'TEAM_ADMIN').allowed, false);
      assert.equal(service.guardRoleMutation(BOOTSTRAP_ADMIN_EMAIL, 'VIEWER', 'ORGANIZATION_USER').allowed, false);
      assert.equal(service.guardRoleMutation(BOOTSTRAP_ADMIN_EMAIL, 'DEVELOPER', 'ARCHITECT').allowed, false);
      assert.equal(service.guardAccountModification(BOOTSTRAP_ADMIN_EMAIL, 'TEAM_ADMIN', 'team@example.com').allowed, false);
      assert.equal(service.guardAccountModification(BOOTSTRAP_ADMIN_EMAIL, 'ORGANIZATION_USER', 'org@example.com').allowed, false);

      // Even SUPER_ADMIN cannot downgrade protected bootstrap owner account
      assert.equal(
        service.guardRoleMutation(BOOTSTRAP_ADMIN_EMAIL, 'VIEWER', 'SUPER_ADMIN', BOOTSTRAP_ADMIN_EMAIL).allowed,
        false
      );
      assert.equal(
        service.guardRoleMutation(BOOTSTRAP_ADMIN_EMAIL, 'SUPER_ADMIN', 'SUPER_ADMIN', BOOTSTRAP_ADMIN_EMAIL).allowed,
        true
      );
    } finally {
      env.cleanup();
    }
  });

  // 5. Account lockout & MFA preservation
  await test('Enforces 5-attempt lockout and never bypasses MFA when enabled', () => {
    const env = createTempEnv();
    try {
      const testSecret = `LockTest!${crypto.randomBytes(6).toString('hex')}`;
      process.env[BOOTSTRAP_SECRET_ENV_NAME] = testSecret;
      const store = new M2MasterPersistentStore(env.tmpDir);
      const service = new M2BootstrapAdminService({ storeOverride: store });
      service.ensureBootstrapAdminProvisioned();

      for (let i = 0; i < 5; i++) {
        const res = service.authenticateByEmailPassword(BOOTSTRAP_ADMIN_EMAIL, `WrongPass!${i}`);
        assert.equal(res.success, false);
      }

      const lockedAttempt = service.authenticateByEmailPassword(BOOTSTRAP_ADMIN_EMAIL, testSecret);
      assert.equal(lockedAttempt.success, false);
      assert.equal(lockedAttempt.statusCode, 429);
      assert.equal(lockedAttempt.reasonCode, 'ACCOUNT_LOCKED');

      // Unlock and test MFA preservation
      const rec = store.getPrivilegedAccountByEmail(BOOTSTRAP_ADMIN_EMAIL)!;
      rec.failedAttempts = 0;
      rec.lockedUntil = null;
      rec.mfaEnabled = true;
      store.savePrivilegedAccount(rec);

      const mfaBlocked = service.authenticateByEmailPassword(BOOTSTRAP_ADMIN_EMAIL, testSecret, {
        mfaVerified: false,
      });
      assert.equal(mfaBlocked.success, false);
      assert.equal(mfaBlocked.statusCode, 403);
      assert.equal(mfaBlocked.reasonCode, 'MFA_REQUIRED');

      const mfaOk = service.authenticateByEmailPassword(BOOTSTRAP_ADMIN_EMAIL, testSecret, {
        mfaVerified: true,
      });
      assert.equal(mfaOk.success, true);
    } finally {
      env.cleanup();
    }
  });

  // 6. Password rotation preserves account access and increments version
  await test('Rotates password securely using scrypt-v1 without losing access', () => {
    const env = createTempEnv();
    try {
      const oldPw = `OldPass!${crypto.randomBytes(6).toString('hex')}`;
      const newPw = `NewPass!${crypto.randomBytes(6).toString('hex')}9`;
      process.env[BOOTSTRAP_SECRET_ENV_NAME] = oldPw;
      const store = new M2MasterPersistentStore(env.tmpDir);
      const service = new M2BootstrapAdminService({ storeOverride: store });
      service.ensureBootstrapAdminProvisioned();

      const rot = service.rotatePassword({
        email: BOOTSTRAP_ADMIN_EMAIL,
        currentPassword: oldPw,
        newPassword: newPw,
        actorRole: 'SUPER_ADMIN',
        actorEmail: BOOTSTRAP_ADMIN_EMAIL,
      });
      assert.equal(rot.success, true);
      assert.equal(rot.passwordVersion, 2);

      assert.equal(service.authenticateByEmailPassword(BOOTSTRAP_ADMIN_EMAIL, oldPw).success, false);
      assert.equal(service.authenticateByEmailPassword(BOOTSTRAP_ADMIN_EMAIL, newPw).success, true);
    } finally {
      env.cleanup();
    }
  });

  // 7. Static security scan — no hardcoded secrets, no VITE_ prefix, frontend uses backend route
  await test('No frontend shortcut, secret exposure, or VITE_ secret prefix exists', () => {
    const envExample = fs.readFileSync(path.join(ROOT, '.env.example'), 'utf-8');
    assert.ok(envExample.includes('M2_BOOTSTRAP_ADMIN_PASSWORD=""'));
    assert.ok(!envExample.includes('VITE_M2_BOOTSTRAP_ADMIN_PASSWORD'));

    const authSvc = fs.readFileSync(path.join(ROOT, 'src/services/m2AuthService.ts'), 'utf-8');
    assert.ok(authSvc.includes("fetch('/api/auth/login'"), 'Protected owner login must go through /api/auth/login');
    assert.ok(authSvc.includes("fetch('/api/auth/register'"), 'Registration must check /api/auth/register');
    assert.ok(!authSvc.includes('M2_BOOTSTRAP_ADMIN_PASSWORD'), 'Frontend must never reference server secret');

    const serverTs = fs.readFileSync(path.join(ROOT, 'server.ts'), 'utf-8');
    assert.ok(serverTs.includes('m2BootstrapAdminService.ensureBootstrapAdminProvisioned()'));
    assert.ok(serverTs.includes('"/api/auth/login"'));
    assert.ok(serverTs.includes('"/api/auth/register"'));
    assert.ok(serverTs.includes('"/api/auth/role"'));
    assert.ok(serverTs.includes('"/api/auth/rotate-password"'));
    assert.ok(serverTs.includes('"/api/auth/bootstrap-status"'));
    assert.ok(!serverTs.includes('mfaVerified ||'), 'Server must not trust client-supplied mfaVerified flag');
  });

  console.log(`\nM2 Universal Admin Bootstrap Tests: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

run();
