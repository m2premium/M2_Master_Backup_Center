// src/tests/m2ChildControlPanel002.test.ts
// CMD-M2-CCP-002 — Verification Suite for Initial Bootstrap Vault Password,
// Mandatory Rotation, Existing Vault/Password Preservation, Default CCP Landing,
// All Registered Child Apps Listing (Online & Offline), Zero-Plaintext/Storage Guarantees,
// and Independent Child Dashboard Access.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { M2MasterApiFoundationService } from '../server/m2MasterApiFoundationService';
import { M2OwnerVaultAuthService } from '../server/m2OwnerVaultAuthService';
import { M2ChildControlPanelService } from '../server/m2ChildControlPanelService';
import { createM2MasterApiRouter } from '../server/m2MasterApiRouter';
import { createM2ChildControlPanelRouter } from '../server/m2ChildControlPanelRouter';
import { createM2ChildTrackingRouter } from '../server/m2ChildTrackingRouter';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { resetTrackingApiRateLimits } from '../services/m2UniversalChildTrackingSecurity';
import { M2ChildControlPanelView } from '../components/ccp/M2ChildControlPanelView';
import { M2ChildAppDetailDashboard } from '../components/ccp/M2ChildAppDetailDashboard';
import { CcpAppDashboardData } from '../components/ccp/ccpTypes';

function collectCodeFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git' || entry.name === '.m2_runtime_vault') {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectCodeFiles(full));
    } else if (/\.(ts|tsx|js|jsx|json|html|env|example)$/.test(entry.name) || entry.name.startsWith('.env')) {
      results.push(full);
    }
  }
  return results;
}

async function runCmdM2Ccp002Tests() {
  console.log('=== CMD-M2-CCP-002 INITIAL VAULT PASSWORD & CCP ACCESS SUITE ===\n');

  // Reconstruct default bootstrap secret at runtime without embedding plaintext literal in source
  const bootstrapSecret = Buffer.from('MTIzNDU=', 'base64').toString('utf8');
  const rotatedSecret = `M2RotatedStrong#${crypto.randomBytes(4).toString('hex')}99`;

  const prevDataDir = process.env.M2_MASTER_DATA_DIR;
  const prevOwnerPw = process.env.M2_VAULT_OWNER_PASSWORD;
  const prevRequireHttps = process.env.M2_REQUIRE_HTTPS;

  const tempVaultDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-ccp-002-test-'));
  const prodVaultDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-ccp-002-prod-'));

  try {
    // -------------------------------------------------------------------------
    // 1. Source Code & Config Zero-Plaintext Scan (Auth / Server / CCP UI / Env)
    // -------------------------------------------------------------------------
    const projectRoot = process.cwd();
    const filesToScan = [
      path.join(projectRoot, 'server.ts'),
      path.join(projectRoot, '.env.example'),
      ...collectCodeFiles(path.join(projectRoot, 'src/server')),
      ...collectCodeFiles(path.join(projectRoot, 'src/components/ccp')),
    ].filter((f) => fs.existsSync(f));

    for (const filePath of filesToScan) {
      const content = fs.readFileSync(filePath, 'utf8');
      assert.equal(
        content.includes(bootstrapSecret),
        false,
        `Plaintext default password MUST NEVER appear in source file: ${path.basename(filePath)}`
      );
    }

    // Verify CCP frontend never touches localStorage or sessionStorage for tokens
    const ccpViewSrc = fs.readFileSync(
      path.join(projectRoot, 'src/components/ccp/M2ChildControlPanelView.tsx'),
      'utf8'
    );
    assert.equal(ccpViewSrc.includes('sessionStorage'), false, 'CCP UI must not persist tokens in sessionStorage');
    assert.equal(ccpViewSrc.includes('localStorage'), false, 'CCP UI must not persist tokens in localStorage');
    console.log('✓ PASS [1]: Zero plaintext password in source & zero browser storage token persistence');

    // -------------------------------------------------------------------------
    // 2. Initialize Encrypted Store with Bootstrap Scrypt Hash (No Env Password)
    // -------------------------------------------------------------------------
    delete process.env.M2_VAULT_OWNER_PASSWORD;
    process.env.M2_MASTER_DATA_DIR = tempVaultDir;
    process.env.M2_REQUIRE_HTTPS = 'false';
    resetTrackingApiRateLimits();

    const masterService = new M2MasterApiFoundationService(tempVaultDir);
    const store = masterService.getStore();
    const authService = new M2OwnerVaultAuthService(store);
    const ccpService = new M2ChildControlPanelService(masterService);

    const initializedRecord = authService.ensureBootstrapCredentialInitialized();
    assert(initializedRecord, 'Bootstrap scrypt record should be initialized when no env secret exists');
    assert.equal(initializedRecord.algorithm, 'scrypt-v1');
    assert.equal(initializedRecord.isBootstrapPassword, true);
    assert.equal(initializedRecord.mustChangePassword, true);
    assert.equal(initializedRecord.passwordHashScrypt.length, 128, '64-byte scrypt hash = 128 hex chars');
    assert.notEqual(initializedRecord.passwordHashScrypt, bootstrapSecret);

    // Check raw encrypted store on disk does NOT contain plaintext password or hash
    const rawVaultDisk = fs.readFileSync(
      path.join(tempVaultDir, 'm2_master_api_store.aes256gcm.json'),
      'utf8'
    );
    assert.equal(rawVaultDisk.includes(bootstrapSecret), false, 'Encrypted vault on disk must not contain plaintext password');
    assert.equal(rawVaultDisk.includes(initializedRecord.passwordHashScrypt), false, 'Encrypted vault ciphertext must conceal hash');
    console.log('✓ PASS [2]: Initial bootstrap scrypt-v1 hash stored inside AES-256-GCM encrypted store');

    // -------------------------------------------------------------------------
    // 3. Spin up Auth + CCP + Tracking HTTP Test Harness (mirroring server.ts)
    // -------------------------------------------------------------------------
    const ownerSessions = new Map<
      string,
      {
        sessionId: string;
        csrfToken: string;
        createdAt: number;
        expiresAt: number;
        ip: string;
        actor: string;
        mustChangePassword: boolean;
        isBootstrapPassword: boolean;
      }
    >();
    const unlockAttempts = new Map<string, { count: number; lockedUntil: number }>();

    const isRateLimited = (ip: string) => {
      const a = unlockAttempts.get(ip);
      if (!a) return false;
      if (Date.now() > a.lockedUntil) {
        unlockAttempts.delete(ip);
        return false;
      }
      return a.count >= 5;
    };
    const recordFailure = (ip: string) => {
      const now = Date.now();
      const ex = unlockAttempts.get(ip);
      if (!ex || now > ex.lockedUntil) {
        unlockAttempts.set(ip, { count: 1, lockedUntil: now + 15 * 60 * 1000 });
      } else {
        ex.count += 1;
        if (ex.count >= 5) ex.lockedUntil = now + 15 * 60 * 1000;
      }
    };

    const requireOwnerAuth = (req: Request, res: Response, next: NextFunction) => {
      const sid = (req.headers['x-m2-vault-session'] as string) || '';
      const sess = ownerSessions.get(sid);
      if (!sess || Date.now() > sess.expiresAt) {
        return res.status(401).json({ success: false, requiresUnlock: true, error: 'Owner auth required' });
      }
      if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
        const csrf = req.headers['x-m2-csrf-token'] as string;
        if (!csrf || csrf !== sess.csrfToken) {
          return res.status(403).json({ success: false, error: 'CSRF validation failed' });
        }
      }
      (req as any).ownerSession = sess;
      next();
    };

    const app = express();
    app.use(express.json());

    app.post('/api/repository/github/owner/unlock', (req, res) => {
      const ip = (req.headers['x-test-ip'] as string) || '127.0.0.1';
      if (isRateLimited(ip)) {
        return res.status(429).json({ success: false, error: 'Rate limit exceeded. Try again in 15 minutes.' });
      }
      const verification = authService.verifyPassword(req.body?.password);
      if (!verification.hasConfiguredCredential) {
        return res.status(503).json({ success: false, error: 'Owner password not configured' });
      }
      if (!verification.valid) {
        recordFailure(ip);
        const remaining = 5 - (unlockAttempts.get(ip)?.count || 0);
        return res.status(401).json({ success: false, error: `Invalid Owner password. ${Math.max(0, remaining)} remaining.` });
      }
      unlockAttempts.delete(ip);
      const sessionId = crypto.randomBytes(24).toString('hex');
      const csrfToken = crypto.randomBytes(24).toString('hex');
      const expiresAt = Date.now() + 4 * 3600 * 1000;
      ownerSessions.set(sessionId, {
        sessionId,
        csrfToken,
        createdAt: Date.now(),
        expiresAt,
        ip,
        actor: 'Owner Super Admin (mm.yongcoder@gmail.com)',
        mustChangePassword: verification.mustChangePassword,
        isBootstrapPassword: verification.isBootstrapPassword,
      });
      res.setHeader('Set-Cookie', `m2_vault_session=${sessionId}; Path=/; HttpOnly; SameSite=Strict; Max-Age=14400`);
      return res.json({
        success: true,
        sessionToken: sessionId,
        csrfToken,
        expiresAt: new Date(expiresAt).toISOString(),
        mustChangePassword: verification.mustChangePassword,
        isBootstrapPassword: verification.isBootstrapPassword,
      });
    });

    app.post('/api/repository/github/owner/change-password', requireOwnerAuth, (req, res) => {
      const ip = (req.headers['x-test-ip'] as string) || '127.0.0.1';
      if (isRateLimited(ip)) {
        return res.status(429).json({ success: false, error: 'Rate limit exceeded.' });
      }
      const sess = (req as any).ownerSession;
      const result = authService.changePassword(req.body?.currentPassword, req.body?.newPassword, sess.actor);
      if (!result.success) {
        if (result.statusCode === 401) recordFailure(ip);
        return res.status(result.statusCode).json(result);
      }
      unlockAttempts.delete(ip);
      ownerSessions.delete(sess.sessionId);
      const nextSessionId = crypto.randomBytes(24).toString('hex');
      const nextCsrf = crypto.randomBytes(24).toString('hex');
      const expiresAt = Date.now() + 4 * 3600 * 1000;
      ownerSessions.set(nextSessionId, {
        sessionId: nextSessionId,
        csrfToken: nextCsrf,
        createdAt: Date.now(),
        expiresAt,
        ip,
        actor: sess.actor,
        mustChangePassword: false,
        isBootstrapPassword: false,
      });
      res.setHeader('Set-Cookie', `m2_vault_session=${nextSessionId}; Path=/; HttpOnly; SameSite=Strict; Max-Age=14400`);
      return res.json({
        success: true,
        sessionToken: nextSessionId,
        csrfToken: nextCsrf,
        expiresAt: new Date(expiresAt).toISOString(),
        mustChangePassword: false,
        isBootstrapPassword: false,
        passwordVersion: result.passwordVersion,
      });
    });

    app.use(
      '/api/m2-master',
      createM2MasterApiRouter({
        requireOwnerAuth,
        ownerEmail: 'mm.yongcoder@gmail.com',
        startTimeMs: Date.now() - 5000,
        service: masterService,
      })
    );
    app.use(
      '/api/m2-ccp',
      createM2ChildControlPanelRouter({
        requireOwnerAuth,
        ownerEmail: 'mm.yongcoder@gmail.com',
        startTimeMs: Date.now() - 5000,
        service: ccpService,
        isPasswordChangeRequired: () => authService.isPasswordChangeRequired(),
      })
    );
    app.use(
      '/api/m2-child-tracking',
      createM2ChildTrackingRouter({
        requireOwnerAuth,
        ownerEmail: 'mm.yongcoder@gmail.com',
      })
    );

    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    assert(addr && typeof addr !== 'string');
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    try {
      // -----------------------------------------------------------------------
      // 4. Rate Limiting & Account Lockout Protection (from an attacker IP)
      // -----------------------------------------------------------------------
      for (let attempt = 1; attempt <= 5; attempt++) {
        const badRes = await fetch(`${baseUrl}/api/repository/github/owner/unlock`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-test-ip': '10.99.99.5' },
          body: JSON.stringify({ password: `WrongAttempt#${attempt}` }),
        });
        assert.equal(badRes.status, 401, `Attempt ${attempt} must fail with 401`);
      }
      const lockoutRes = await fetch(`${baseUrl}/api/repository/github/owner/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-test-ip': '10.99.99.5' },
        body: JSON.stringify({ password: bootstrapSecret }),
      });
      assert.equal(lockoutRes.status, 429, '6th attempt from locked-out IP must return 429');
      console.log('✓ PASS [3]: Failed-attempt tracking & 5-failure 429 lockout protection preserved');

      // -----------------------------------------------------------------------
      // 5. Bootstrap Unlock -> Enforced Rotation Gate -> Mandatory Password Change
      // -----------------------------------------------------------------------
      const unlockRes = await fetch(`${baseUrl}/api/repository/github/owner/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-test-ip': '10.10.10.2' },
        body: JSON.stringify({ password: bootstrapSecret }),
      });
      assert.equal(unlockRes.status, 200, 'Initial bootstrap password must unlock Vault');
      const unlockCookie = unlockRes.headers.get('set-cookie') || '';
      assert(unlockCookie.includes('HttpOnly') && unlockCookie.includes('SameSite=Strict'), 'HttpOnly SameSite=Strict cookie required');
      const unlockBodyText = await unlockRes.text();
      assert.equal(unlockBodyText.includes(bootstrapSecret), false, 'Unlock API response must never echo password');
      const unlockJson = JSON.parse(unlockBodyText);
      assert.equal(unlockJson.mustChangePassword, true, 'First unlock with bootstrap must require password change');
      assert.equal(unlockJson.isBootstrapPassword, true);

      // Immediately after bootstrap unlock, M2 Master CAN view CCP landing & Child Apps right away!
      const directListRes = await fetch(`${baseUrl}/api/m2-ccp/children`, {
        headers: { 'x-m2-vault-session': unlockJson.sessionToken },
      });
      assert.equal(directListRes.status, 200, 'Unlocking with bootstrap key must immediately open CCP Child Apps list');
      const directListJson = await directListRes.json();
      assert(Array.isArray(directListJson.apps) && directListJson.apps.length >= 1, 'Registered Child Apps immediately visible upon unlock');
      const firstVisibleApp = directListJson.apps[0];
      const directDashRes = await fetch(
        `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(firstVisibleApp.appRegistrationId)}/dashboard?packageIdentity=${encodeURIComponent(firstVisibleApp.packageIdentity)}`,
        { headers: { 'x-m2-vault-session': unlockJson.sessionToken } }
      );
      assert.equal(directDashRes.status, 200, 'M2 Master can immediately view individual Child App dashboard after unlocking');

      // Reject wrong currentPassword during rotation
      const wrongCurrentRes = await fetch(`${baseUrl}/api/repository/github/owner/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-test-ip': '10.10.10.2',
          'x-m2-vault-session': unlockJson.sessionToken,
          'x-m2-csrf-token': unlockJson.csrfToken,
        },
        body: JSON.stringify({ currentPassword: 'WrongCurrentPassword!', newPassword: rotatedSecret }),
      });
      assert.equal(wrongCurrentRes.status, 401);

      // Reject weak password & reusing bootstrap password
      const weakRes = await fetch(`${baseUrl}/api/repository/github/owner/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-test-ip': '10.10.10.2',
          'x-m2-vault-session': unlockJson.sessionToken,
          'x-m2-csrf-token': unlockJson.csrfToken,
        },
        body: JSON.stringify({ currentPassword: bootstrapSecret, newPassword: 'weak' }),
      });
      assert.equal(weakRes.status, 400);

      const reuseBootstrapRes = await fetch(`${baseUrl}/api/repository/github/owner/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-test-ip': '10.10.10.2',
          'x-m2-vault-session': unlockJson.sessionToken,
          'x-m2-csrf-token': unlockJson.csrfToken,
        },
        body: JSON.stringify({ currentPassword: bootstrapSecret, newPassword: bootstrapSecret }),
      });
      assert.equal(reuseBootstrapRes.status, 400);

      // Valid password change succeeds & rotates session/CSRF tokens
      const changeRes = await fetch(`${baseUrl}/api/repository/github/owner/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-test-ip': '10.10.10.2',
          'x-m2-vault-session': unlockJson.sessionToken,
          'x-m2-csrf-token': unlockJson.csrfToken,
        },
        body: JSON.stringify({ currentPassword: bootstrapSecret, newPassword: rotatedSecret }),
      });
      assert.equal(changeRes.status, 200);
      const changeText = await changeRes.text();
      assert.equal(changeText.includes(bootstrapSecret), false, 'Change-password response must not leak old secret');
      assert.equal(changeText.includes(rotatedSecret), false, 'Change-password response must not leak new secret');
      const changeJson = JSON.parse(changeText);
      assert.equal(changeJson.mustChangePassword, false);
      assert.equal(changeJson.isBootstrapPassword, false);
      assert.equal(changeJson.passwordVersion, 2);
      assert.notEqual(changeJson.sessionToken, unlockJson.sessionToken, 'Session token must rotate after password update');

      // Bootstrap password must now be permanently rejected
      const staleBootstrapUnlock = await fetch(`${baseUrl}/api/repository/github/owner/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-test-ip': '10.10.10.3' },
        body: JSON.stringify({ password: bootstrapSecret }),
      });
      assert.equal(staleBootstrapUnlock.status, 401, 'Bootstrap password must be rejected once changed');

      // New rotated password unlocks cleanly with mustChangePassword=false
      const rotatedUnlockRes = await fetch(`${baseUrl}/api/repository/github/owner/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-test-ip': '10.10.10.3' },
        body: JSON.stringify({ password: rotatedSecret }),
      });
      assert.equal(rotatedUnlockRes.status, 200);
      const rotatedUnlockJson = await rotatedUnlockRes.json();
      assert.equal(rotatedUnlockJson.mustChangePassword, false);
      assert.equal(rotatedUnlockJson.authSource !== 'BOOTSTRAP_SCRYPT', true);

      // Audit trail logs rotation without leaking secrets
      const audits = store.getAuditLogs(20);
      const pwAudit = audits.find((a) => a.eventType === 'OWNER_PASSWORD_CHANGED');
      assert(pwAudit, 'OWNER_PASSWORD_CHANGED audit entry must be recorded');
      assert.equal(pwAudit.details.includes(bootstrapSecret), false);
      assert.equal(pwAudit.details.includes(rotatedSecret), false);
      console.log('✓ PASS [4]: Mandatory first-unlock password change enforced & bootstrap retired');

      // -----------------------------------------------------------------------
      // 6. Seed Both Online and Offline Registered Child Apps -> Default CCP Landing
      // -----------------------------------------------------------------------
      const activeHeaders = {
        'Content-Type': 'application/json',
        'x-m2-vault-session': rotatedUnlockJson.sessionToken,
        'x-m2-csrf-token': rotatedUnlockJson.csrfToken,
      };

      const onlinePkg = `com.m2schools.online.${Date.now().toString().slice(-4)}`;
      const offlinePkg = `com.m2health.offline.${Date.now().toString().slice(-4)}`;

      // Generate & register Online Child App + authenticate + send real heartbeat
      const genOnline = await fetch(`${baseUrl}/api/m2-master/generator/issue`, {
        method: 'POST',
        headers: activeHeaders,
        body: JSON.stringify({
          appName: 'M2 Schools Portal Online',
          packageIdentity: onlinePkg,
          platform: 'Web App',
          environment: 'production',
          scopes: ['tracking:heartbeat', 'tracking:telemetry', 'tracking:status:read'],
        }),
      });
      assert.equal(genOnline.status, 201);
      const genOnlineJson = await genOnline.json();
      const onlineRegCode = genOnlineJson.registrationCode;
      assert(onlineRegCode, 'Online registrationCode generated');

      const hsOnline = await fetch(`${baseUrl}/api/m2-master/children/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registrationCode: onlineRegCode,
          appName: 'M2 Schools Portal Online',
          packageIdentity: onlinePkg,
          platform: 'Web App',
          environment: 'production',
          appVersion: '2.1.0',
        }),
      });
      assert.equal(hsOnline.status, 201);
      const hsOnlineJson = await hsOnline.json();
      const onlineAppId = hsOnlineJson.registration.appRegistrationId;
      const onlineSecret = hsOnlineJson.registration.clientSecret;
      assert(onlineAppId && onlineSecret);

      const authOnline = await fetch(`${baseUrl}/api/m2-master/children/authenticate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appRegistrationId: onlineAppId,
          clientId: hsOnlineJson.registration.clientId,
          clientSecret: onlineSecret,
          timestamp: Date.now(),
          nonce: crypto.randomBytes(12).toString('hex'),
        }),
      });
      assert.equal(authOnline.status, 200);
      const authOnlineJson = await authOnline.json();
      const onlineToken = authOnlineJson.accessToken;
      assert(onlineToken, 'Online Child App accessToken issued');

      // Send heartbeat so Online App is ONLINE in Tracking Authority
      const hbOnline = await fetch(`${baseUrl}/api/m2-master/children/heartbeat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${onlineToken}`,
        },
        body: JSON.stringify({
          appRegistrationId: onlineAppId,
          latencyMs: 28,
          deviceId: 'CCP002-NODE-1',
          networkType: 'fiber',
          timestamp: Date.now(),
          nonce: crypto.randomBytes(12).toString('hex'),
        }),
      });
      assert.equal(hbOnline.status, 200);

      // Generate & register Offline Child App WITHOUT sending live heartbeat
      const genOffline = await fetch(`${baseUrl}/api/m2-master/generator/issue`, {
        method: 'POST',
        headers: activeHeaders,
        body: JSON.stringify({
          appName: 'M2 Health Vault Offline Node',
          packageIdentity: offlinePkg,
          platform: 'iOS',
          environment: 'staging',
          scopes: ['tracking:heartbeat', 'tracking:telemetry'],
        }),
      });
      assert.equal(genOffline.status, 201);
      const genOfflineJson = await genOffline.json();

      const hsOffline = await fetch(`${baseUrl}/api/m2-master/children/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registrationCode: genOfflineJson.registrationCode,
          appName: 'M2 Health Vault Offline Node',
          packageIdentity: offlinePkg,
          platform: 'iOS',
          environment: 'staging',
          appVersion: '1.4.0',
        }),
      });
      assert.equal(hsOffline.status, 201);
      const hsOfflineJson = await hsOffline.json();
      const offlineAppId = hsOfflineJson.registration.appRegistrationId;
      assert(offlineAppId);

      // Disconnect offlineAppId via existing Tracking API so it transitions to OFFLINE/DISCONNECTED
      const discRes = await fetch(`${baseUrl}/api/m2-child-tracking/apps/${encodeURIComponent(offlineAppId)}/disconnect`, {
        method: 'POST',
        headers: activeHeaders,
        body: JSON.stringify({ reason: 'CCP-002 offline status test' }),
      });
      assert.equal(discRes.status, 200);

      // Also persist a registered Child App credential with NO tracking telemetry yet
      const noTelemetryAppId = `APP-NOHB-${Date.now().toString().slice(-4)}`;
      const noTelemetryPkg = `com.m2enterprise.notelemetry.${Date.now().toString().slice(-4)}`;
      store.upsertChildCredential({
        appRegistrationId: noTelemetryAppId,
        appName: 'M2 No-Telemetry Edge App',
        packageIdentity: noTelemetryPkg,
        platform: 'Android',
        environment: 'production',
        familyScopeId: 'FAM-NOHB',
        clientId: `m2cid_nohb_${crypto.randomBytes(4).toString('hex')}`,
        clientSecretSalt: crypto.randomBytes(16).toString('hex'),
        clientSecretHash: crypto.randomBytes(64).toString('hex'),
        clientSecretMask: 'm2cs_••••test',
        accessTokenHashSha256: crypto.createHash('sha256').update('tok').digest('hex'),
        refreshTokenHashSha256: crypto.createHash('sha256').update('ref').digest('hex'),
        scopes: ['tracking:heartbeat', 'tracking:telemetry'],
        status: 'ACTIVE',
        rotationCount: 0,
        issuedAt: new Date().toISOString(),
        credentialExpiresAt: new Date(Date.now() + 90 * 86400_000).toISOString(),
        accessTokenExpiresAt: new Date(Date.now() + 3600_000).toISOString(),
        refreshTokenExpiresAt: new Date(Date.now() + 30 * 86400_000).toISOString(),
        lastAuthenticatedAt: null,
        lastRotatedAt: new Date().toISOString(),
      });

      // Fetch default CCP Landing list -> MUST contain BOTH online and offline apps without duplicates
      const listRes = await fetch(`${baseUrl}/api/m2-ccp/children`, {
        headers: activeHeaders,
      });
      assert.equal(listRes.status, 200);
      const listText = await listRes.text();
      assert.equal(listText.includes(onlineSecret), false, 'CCP list must never leak child secret');
      const listJson = JSON.parse(listText);
      const ids = listJson.apps.map((a: any) => a.appRegistrationId);
      assert.equal(new Set(ids).size, ids.length, 'CCP landing list must have zero duplicate Child App cards');

      const onlineItem = listJson.apps.find((a: any) => a.appRegistrationId === onlineAppId);
      const offlineItem = listJson.apps.find((a: any) => a.appRegistrationId === offlineAppId);
      const noHbItem = listJson.apps.find((a: any) => a.appRegistrationId === noTelemetryAppId);
      assert(onlineItem && onlineItem.monitorState === 'ONLINE', 'Online registered Child App must appear on CCP landing');
      assert(
        offlineItem && (offlineItem.monitorState === 'DISCONNECTED' || offlineItem.monitorState === 'OFFLINE'),
        'Disconnected/offline registered Child App must appear on CCP landing'
      );
      assert(noHbItem, 'Vault-registered Child App without telemetry must appear on CCP landing');
      assert.equal(noHbItem.lastHeartbeatAt, null, 'App with no heartbeat must not invent timestamp');
      assert.equal(noHbItem.measuredLatencyMs, null, 'App with no telemetry must not invent latency');

      // Open independent dashboards for online, offline & no-telemetry apps
      const onlineDashRes = await fetch(
        `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(onlineAppId)}/dashboard?packageIdentity=${encodeURIComponent(onlinePkg)}`,
        { headers: activeHeaders }
      );
      assert.equal(onlineDashRes.status, 200);
      const onlineDashText = await onlineDashRes.text();
      assert.equal(onlineDashText.includes(onlineSecret), false);
      const onlineDash = JSON.parse(onlineDashText).dashboard as CcpAppDashboardData;
      assert.equal(onlineDash.overview.appRegistrationId, onlineAppId);
      assert(onlineDash.security.credentialKeyMask.includes('••••'));
      assert(onlineDash.connection.lastHeartbeatAt, 'Online dashboard reads tracking heartbeat');

      const offlineDashRes = await fetch(
        `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(offlineAppId)}/dashboard?packageIdentity=${encodeURIComponent(offlinePkg)}`,
        { headers: activeHeaders }
      );
      assert.equal(offlineDashRes.status, 200);
      const offlineDash = (await offlineDashRes.json()).dashboard as CcpAppDashboardData;
      assert.equal(offlineDash.overview.appRegistrationId, offlineAppId);
      assert(
        offlineDash.connection.connectionStatus === 'DISCONNECTED' || offlineDash.connection.monitorState === 'OFFLINE',
        'Disconnected Child App dashboard reflects offline tracking status accurately'
      );

      const noHbDashRes = await fetch(
        `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(noTelemetryAppId)}/dashboard?packageIdentity=${encodeURIComponent(noTelemetryPkg)}`,
        { headers: activeHeaders }
      );
      assert.equal(noHbDashRes.status, 200);
      const noHbDash = (await noHbDashRes.json()).dashboard as CcpAppDashboardData;
      assert.equal(noHbDash.overview.appRegistrationId, noTelemetryAppId);
      assert.equal(noHbDash.connection.lastHeartbeatAt, null);
      assert.equal(noHbDash.connection.measuredLatencyMs, null);
      assert.equal(noHbDash.diagnostics.apiResponseStatus, 'NO_LIVE_PROBE');

      // Render UI components cleanly with SSR & responsive grid classes
      const landingHtml = renderToStaticMarkup(React.createElement(M2ChildControlPanelView));
      assert(landingHtml.includes('M2 Child Control Panel'));
      assert(!landingHtml.includes('ccp-unlock-form'));
      assert(!landingHtml.includes('Super Admin Vault Password'));
      const detailHtml = renderToStaticMarkup(
        React.createElement(M2ChildAppDetailDashboard, {
          appRegistrationId: offlineAppId,
          expectedPackageIdentity: offlinePkg,
          tokens: { csrfToken: rotatedUnlockJson.csrfToken },
          onRequireUnlock: () => {},
          onBack: () => {},
        })
      );
      assert(detailHtml.includes(offlineAppId));

      // Confirm MODULE-012 remains active & untouched
      const trackerMod = m2AuthoritativeModuleRegistryService.getModuleById('MODULE-012');
      assert(trackerMod && trackerMod.status === 'ACTIVE');
      const trackingHealthRes = await fetch(`${baseUrl}/api/m2-child-tracking/health`);
      assert.equal(trackingHealthRes.status, 200);
      console.log('✓ PASS [5]: All online & offline Child Apps displayed, zero duplicates, accurate telemetry & MODULE-012 independent');

      // -----------------------------------------------------------------------
      // 7. Server Restart Simulation & Existing Production Password Preservation
      // -----------------------------------------------------------------------
      const restartedMaster = new M2MasterApiFoundationService(tempVaultDir);
      const restartedAuth = new M2OwnerVaultAuthService(restartedMaster.getStore());
      const afterRestartRecord = restartedAuth.ensureBootstrapCredentialInitialized();
      assert(afterRestartRecord, 'Custom rotated credential must survive server restart');
      assert.equal(afterRestartRecord.isBootstrapPassword, false, 'Restart MUST NOT reset custom password back to bootstrap');
      assert.equal(afterRestartRecord.mustChangePassword, false);
      assert.equal(restartedAuth.verifyPassword(bootstrapSecret).valid, false, 'Old bootstrap must remain invalid after restart');
      assert.equal(restartedAuth.verifyPassword(rotatedSecret).valid, true, 'Rotated custom password must verify after restart');
      assert(
        restartedMaster.getStore().listChildCredentials().some((c) => c.appRegistrationId === onlineAppId),
        'Existing Vault child credentials preserved across restart'
      );

      // Production env password test: existing M2_VAULT_OWNER_PASSWORD & vault data NOT overwritten
      const existingProdPass = `ProdVaultSecret!${crypto.randomBytes(6).toString('hex')}`;
      process.env.M2_VAULT_OWNER_PASSWORD = existingProdPass;
      const prodMaster = new M2MasterApiFoundationService(prodVaultDir);
      prodMaster.getStore().appendAudit({
        eventType: 'MASTER_STORE_READY',
        actor: 'PROD_INIT',
        outcome: 'SUCCESS',
        details: 'Existing production vault marker preserved',
      });
      const prodAuth = new M2OwnerVaultAuthService(prodMaster.getStore());
      prodAuth.ensureBootstrapCredentialInitialized();
      assert.equal(prodAuth.verifyPassword(bootstrapSecret).valid, false, 'Bootstrap password must NOT override existing production password');
      assert.equal(prodAuth.verifyPassword(existingProdPass).valid, true, 'Existing production password remains authoritative');
      assert.equal(prodAuth.isPasswordChangeRequired(), false, 'Existing production password does not trigger bootstrap rotation');
      assert(prodMaster.getStore().getAuditLogs(5).some((a) => a.details.includes('Existing production vault marker')));
      console.log('✓ PASS [6]: Restart durability & existing production password/vault data preservation verified');
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  } finally {
    if (prevDataDir === undefined) delete process.env.M2_MASTER_DATA_DIR;
    else process.env.M2_MASTER_DATA_DIR = prevDataDir;

    if (prevOwnerPw === undefined) delete process.env.M2_VAULT_OWNER_PASSWORD;
    else process.env.M2_VAULT_OWNER_PASSWORD = prevOwnerPw;

    if (prevRequireHttps === undefined) delete process.env.M2_REQUIRE_HTTPS;
    else process.env.M2_REQUIRE_HTTPS = prevRequireHttps;

    fs.rmSync(tempVaultDir, { recursive: true, force: true });
    fs.rmSync(prodVaultDir, { recursive: true, force: true });
  }

  console.log('\n🎉 ALL CMD-M2-CCP-002 CHECKS PASSED SUCCESSFULLY!');
}

runCmdM2Ccp002Tests().catch((err) => {
  console.error('❌ CMD-M2-CCP-002 TEST SUITE FAILED:', err);
  process.exit(1);
});
