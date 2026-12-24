// src/tests/m2MasterApiFoundation.test.ts
// CMD-M2-MASTER-API-001 — Real HTTP, Auth, M2-API Generator, Persistence, Hosting & Security Suite

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import express, { Request, Response, NextFunction } from 'express';
import {
  classifyPermanentApiBaseUrl,
  getMasterApiSigningSecret,
  getVaultEncryptionSecret,
  inspectM2MasterEnvironment,
  validateM2MasterStartupReadiness,
  verifyEfsMountForDir,
} from '../server/m2MasterApiConfig';
import { M2MasterPersistentStore } from '../server/m2MasterPersistentStore';
import { M2MasterApiFoundationService } from '../server/m2MasterApiFoundationService';
import { createM2MasterApiRouter } from '../server/m2MasterApiRouter';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider';
import { resetTrackingApiRateLimits } from '../services/m2UniversalChildTrackingSecurity';
import { M2GitHubCredentialVault } from '../services/m2GitHubCredentialVault';

function makeReplayHeaders(offsetMs: number = 0): Record<string, string> {
  return {
    'x-m2-timestamp': String(Date.now() + offsetMs),
    'x-m2-nonce': `nonce-${crypto.randomBytes(10).toString('hex')}`,
  };
}

async function runCmdM2MasterApi001Tests() {
  console.log('=== CMD-M2-MASTER-API-001 AUTHORITATIVE BACKEND API TEST SUITE ===\n');

  const tempVaultDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-master-api-test-'));
  const prevEnv = {
    NODE_ENV: process.env.NODE_ENV,
    M2_PERMANENT_API_BASE_URL: process.env.M2_PERMANENT_API_BASE_URL,
    M2_ALLOWED_CORS_ORIGINS: process.env.M2_ALLOWED_CORS_ORIGINS,
    M2_REQUIRE_HTTPS: process.env.M2_REQUIRE_HTTPS,
    M2_RATE_LIMIT_PER_MINUTE: process.env.M2_RATE_LIMIT_PER_MINUTE,
    M2_REPLAY_WINDOW_SECONDS: process.env.M2_REPLAY_WINDOW_SECONDS,
    M2_MASTER_DATA_DIR: process.env.M2_MASTER_DATA_DIR,
    M2_VAULT_DIR: process.env.M2_VAULT_DIR,
    M2_VAULT_MASTER_KEY: process.env.M2_VAULT_MASTER_KEY,
    M2_MASTER_API_SIGNING_SECRET: process.env.M2_MASTER_API_SIGNING_SECRET,
    M2_VAULT_OWNER_PASSWORD: process.env.M2_VAULT_OWNER_PASSWORD,
    M2_REQUIRE_EFS_MOUNT: process.env.M2_REQUIRE_EFS_MOUNT,
  };

  process.env.M2_MASTER_DATA_DIR = tempVaultDir;
  process.env.M2_REQUIRE_HTTPS = 'false';
  process.env.M2_RATE_LIMIT_PER_MINUTE = '120';
  process.env.M2_REPLAY_WINDOW_SECONDS = '300';
  process.env.M2_ALLOWED_CORS_ORIGINS = 'https://admin.m2schools.example,http://localhost:3000';
  resetTrackingApiRateLimits();

  const service = new M2MasterApiFoundationService(tempVaultDir);

  // Mirror server.ts requireOwnerAuth session + CSRF verification
  const sessions = new Map<string, { csrfToken: string; expiresAt: number; actor: string }>();
  const OWNER_SECRET = 'test-cmd-master-api-001-owner';

  const requireOwnerAuth = (req: Request, res: Response, next: NextFunction) => {
    const sid = req.headers['x-m2-vault-session'] as string | undefined;
    if (!sid || !sessions.has(sid)) {
      return res.status(401).json({ success: false, error: 'Owner auth required' });
    }
    const sess = sessions.get(sid)!;
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
      const csrf = req.headers['x-m2-csrf-token'] as string | undefined;
      if (!csrf || csrf !== sess.csrfToken) {
        return res.status(403).json({ success: false, error: 'CSRF validation failed' });
      }
    }
    (req as any).ownerSession = sess;
    next();
  };

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  app.post('/api/repository/github/owner/unlock', (req, res) => {
    if (req.body?.password !== OWNER_SECRET) {
      return res.status(401).json({ success: false });
    }
    const sessionToken = crypto.randomBytes(16).toString('hex');
    const csrfToken = crypto.randomBytes(16).toString('hex');
    sessions.set(sessionToken, {
      csrfToken,
      expiresAt: Date.now() + 3600_000,
      actor: 'Owner Super Admin (mm.yongcoder@gmail.com)',
    });
    res.json({ success: true, sessionToken, csrfToken });
  });

  app.use(
    '/api/m2-master',
    createM2MasterApiRouter({
      requireOwnerAuth,
      ownerEmail: 'mm.yongcoder@gmail.com',
      startTimeMs: Date.now() - 5000,
      service,
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert(address && typeof address !== 'string');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Hosting Config, Permanent URL Classification, CORS & HTTPS Checks
    // -------------------------------------------------------------------------
    const previewUrlCheck = classifyPermanentApiBaseUrl(
      'https://ais-dev-lhphoeqmbtht25rvdpdqdr-771216099572.europe-west2.run.app'
    );
    assert.equal(previewUrlCheck.configured, false);
    assert.equal(previewUrlCheck.status, 'EPHEMERAL_PREVIEW_REJECTED');

    const preUrlCheck = classifyPermanentApiBaseUrl('https://ais-pre-abc123.run.app');
    assert.equal(preUrlCheck.configured, false);
    assert.equal(preUrlCheck.status, 'EPHEMERAL_PREVIEW_REJECTED');

    const permUrlCheck = classifyPermanentApiBaseUrl('https://api.m2master.example.com/v1');
    assert.equal(permUrlCheck.configured, true);
    assert.equal(permUrlCheck.status, 'PERMANENT_CONFIGURED');
    assert.equal(permUrlCheck.url, 'https://api.m2master.example.com');

    const envReport = inspectM2MasterEnvironment();
    assert.equal(envReport.elasticBeanstalkDetected.procfilePresent, true);
    assert.equal(envReport.elasticBeanstalkDetected.predeployHookPresent, true);
    assert.equal(envReport.elasticBeanstalkDetected.predeployEfsHookPresent, true);
    assert.equal(envReport.elasticBeanstalkDetected.ebextensionsEfsPresent, true);
    assert.equal(envReport.elasticBeanstalkDetected.ebextensionsAlbPresent, true);
    assert.equal(envReport.elasticBeanstalkDetected.nginxProxyConfigPresent, true);
    assert.equal(envReport.elasticBeanstalkDetected.ebignorePresent, true);
    assert.equal(envReport.elasticBeanstalkDetected.ebReady, true);

    const healthRes = await fetch(`${baseUrl}/api/m2-master/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as any;
    assert.equal(healthJson.success, true);
    assert.equal(healthJson.status, 'HEALTHY');
    assert.equal(healthJson.persistentVault.connected, true);
    assert.equal(healthJson.persistentVault.encryptedAtRest, true);
    assert.equal(healthJson.database.connected, false);
    assert.equal(healthJson.database.sqlDatabasePresent, false);
    assert.equal(healthJson.database.driverInstalled, false);
    assert.equal(healthJson.hosting.ebReady, true);
    assert.equal(healthJson.permanentApiUrl.configured, false);

    // CORS disallow vs allow checks (never Access-Control-Allow-Origin: *)
    const evilCorsRes = await fetch(`${baseUrl}/api/m2-master/health`, {
      headers: { Origin: 'https://evil-phishing.example.net' },
    });
    assert.equal(evilCorsRes.status, 403);
    assert.equal(evilCorsRes.headers.get('access-control-allow-origin'), null);

    const allowedCorsRes = await fetch(`${baseUrl}/api/m2-master/health`, {
      headers: { Origin: 'https://admin.m2schools.example' },
    });
    assert.equal(allowedCorsRes.status, 200);
    assert.equal(
      allowedCorsRes.headers.get('access-control-allow-origin'),
      'https://admin.m2schools.example'
    );
    assert.notEqual(allowedCorsRes.headers.get('access-control-allow-origin'), '*');

    // HTTPS enforcement verification
    process.env.M2_REQUIRE_HTTPS = 'true';
    const plainHttpRes = await fetch(`${baseUrl}/api/m2-master/docs`, {
      headers: { 'x-forwarded-proto': 'http' },
    });
    assert.equal(plainHttpRes.status, 426);
    const tlsForwardedRes = await fetch(`${baseUrl}/api/m2-master/docs`, {
      headers: { 'x-forwarded-proto': 'https' },
    });
    assert.equal(tlsForwardedRes.status, 200);
    assert.ok(tlsForwardedRes.headers.get('strict-transport-security'));
    process.env.M2_REQUIRE_HTTPS = 'false';
    console.log('✓ Test 1 passed: Hosting readiness, permanent URL classification, CORS & HTTPS.');

    // -------------------------------------------------------------------------
    // TEST 2: Super Admin Vault Unlock & M2-API Generator for M2 Schools
    // -------------------------------------------------------------------------
    const unauthGenRes = await fetch(`${baseUrl}/api/m2-master/generator/issue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appName: 'Rogue', packageIdentity: 'com.rogue.app' }),
    });
    assert.equal(unauthGenRes.status, 401);

    const unauthRegRes = await fetch(`${baseUrl}/api/m2-master/children/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appName: 'Unauthorized Child', packageIdentity: 'com.rogue.child' }),
    });
    assert.equal(unauthRegRes.status, 401);

    const unlockRes = await fetch(`${baseUrl}/api/repository/github/owner/unlock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: OWNER_SECRET }),
    });
    const unlockJson = (await unlockRes.json()) as any;
    assert.equal(unlockRes.status, 200);
    const adminHeaders = {
      'Content-Type': 'application/json',
      'x-m2-vault-session': unlockJson.sessionToken,
      'x-m2-csrf-token': unlockJson.csrfToken,
    };

    const issueRes = await fetch(`${baseUrl}/api/m2-master/generator/issue`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        appName: 'M2 Schools',
        packageIdentity: 'com.m2.schools',
        platform: 'Web',
        environment: 'production',
        familyScopeId: 'FAM-SCHOOLS-01',
        scopes: ['tracking:heartbeat', 'tracking:telemetry', 'tracking:status:read'],
        credentialTtlDays: 90,
      }),
    });
    assert.equal(issueRes.status, 201);
    const issueJson = (await issueRes.json()) as any;
    assert.equal(issueJson.success, true);
    assert.ok(issueJson.registrationCode?.startsWith('M2REG-'));
    const schoolsRegCode = issueJson.registrationCode as string;

    // Identity binding check: wrong packageIdentity cannot consume M2 Schools code
    const wrongIdentityRes = await fetch(`${baseUrl}/api/m2-master/children/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'Fake App',
        packageIdentity: 'com.impostor.fake',
        registrationCode: schoolsRegCode,
      }),
    });
    assert.equal(wrongIdentityRes.status, 403);

    // Valid M2 Schools child registration using one-time registration code
    const schoolsRegRes = await fetch(`${baseUrl}/api/m2-master/children/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'M2 Schools',
        packageIdentity: 'com.m2.schools',
        appVersion: '2.1.0',
        platform: 'Web',
        environment: 'production',
        registrationCode: schoolsRegCode,
      }),
    });
    assert.equal(schoolsRegRes.status, 201);
    const schoolsRegJson = (await schoolsRegRes.json()) as any;
    assert.equal(schoolsRegJson.success, true);
    const m2Schools = schoolsRegJson.registration;
    assert.ok(m2Schools.appRegistrationId);
    assert.ok(m2Schools.clientId.startsWith('m2cid_'));
    assert.ok(m2Schools.clientSecret.startsWith('m2cs_'));
    assert.ok(m2Schools.accessToken.startsWith('m2at_'));
    assert.ok(m2Schools.refreshToken.startsWith('m2rt_'));
    assert.equal(m2Schools.tokenType, 'Bearer');

    // Code cannot be reused
    const reuseCodeRes = await fetch(`${baseUrl}/api/m2-master/children/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'M2 Schools',
        packageIdentity: 'com.m2.schools',
        registrationCode: schoolsRegCode,
      }),
    });
    assert.equal(reuseCodeRes.status, 409);

    // Verify Father Tracking Authority synced M2 Schools registration
    const fatherSnap = m2UniversalChildTrackingApiProvider.getSnapshot();
    assert.ok(
      fatherSnap.registeredApps.some((a) => a.appRegistrationId === m2Schools.appRegistrationId)
    );
    console.log('✓ Test 2 passed: M2-API Generator, single-use identity-bound code & M2 Schools registration.');

    // -------------------------------------------------------------------------
    // TEST 3: Authentication, Replay Protection & Rate Limiting
    // -------------------------------------------------------------------------
    const badSecretRes = await fetch(`${baseUrl}/api/m2-master/children/authenticate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...makeReplayHeaders(),
      },
      body: JSON.stringify({
        clientId: m2Schools.clientId,
        clientSecret: 'm2cs_wrong_secret_value_123456',
      }),
    });
    assert.equal(badSecretRes.status, 401);

    const noReplayRes = await fetch(`${baseUrl}/api/m2-master/children/authenticate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientId: m2Schools.clientId,
        clientSecret: m2Schools.clientSecret,
      }),
    });
    assert.equal(noReplayRes.status, 401);

    const staleTsRes = await fetch(`${baseUrl}/api/m2-master/children/authenticate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...makeReplayHeaders(-900_000), // 15 mins old -> outside 300s window
      },
      body: JSON.stringify({
        clientId: m2Schools.clientId,
        clientSecret: m2Schools.clientSecret,
      }),
    });
    assert.equal(staleTsRes.status, 401);

    const fixedReplayHeaders = makeReplayHeaders();
    const authRes = await fetch(`${baseUrl}/api/m2-master/children/authenticate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...fixedReplayHeaders,
      },
      body: JSON.stringify({
        clientId: m2Schools.clientId,
        clientSecret: m2Schools.clientSecret,
      }),
    });
    assert.equal(authRes.status, 200);
    const authJson = (await authRes.json()) as any;
    assert.equal(authJson.authenticated, true);
    assert.ok(authJson.accessToken.startsWith('m2at_'));
    const schoolsBearer = authJson.accessToken as string;

    // Exact replay with duplicate nonce MUST fail
    const replayAttemptRes = await fetch(`${baseUrl}/api/m2-master/children/authenticate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...fixedReplayHeaders,
      },
      body: JSON.stringify({
        clientId: m2Schools.clientId,
        clientSecret: m2Schools.clientSecret,
      }),
    });
    assert.equal(replayAttemptRes.status, 401);
    const replayAttemptJson = (await replayAttemptRes.json()) as any;
    assert.equal(replayAttemptJson.reasonCode, 'REPLAY_ATTACK_DETECTED');
    console.log('✓ Test 3 passed: Client secret verification & anti-replay nonce/timestamp guard.');

    // -------------------------------------------------------------------------
    // TEST 4: Heartbeat, Telemetry, Tenant Isolation & Scope Enforcement
    // -------------------------------------------------------------------------
    const unauthStatusRes = await fetch(`${baseUrl}/api/m2-master/children/status`);
    assert.equal(unauthStatusRes.status, 401);

    // Super Admin registers second child app (M2 Hotels)
    const hotelsRegRes = await fetch(`${baseUrl}/api/m2-master/children/register`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        appName: 'M2 Hotels',
        packageIdentity: 'com.m2.hotels',
        platform: 'Web',
        environment: 'staging',
      }),
    });
    assert.equal(hotelsRegRes.status, 201);
    const m2Hotels = ((await hotelsRegRes.json()) as any).registration;

    // Cross-app tenant isolation test: M2 Hotels token cannot access or submit for M2 Schools
    const crossAppHbRes = await fetch(`${baseUrl}/api/m2-master/children/heartbeat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${m2Hotels.accessToken}`,
        ...makeReplayHeaders(),
      },
      body: JSON.stringify({
        appRegistrationId: m2Schools.appRegistrationId,
        latencyMs: 12,
      }),
    });
    assert.equal(crossAppHbRes.status, 403);
    assert.equal(((await crossAppHbRes.json()) as any).reasonCode, 'CROSS_APP_ACCESS_DENIED');

    const crossAppStatusRes = await fetch(
      `${baseUrl}/api/m2-master/children/status?appRegistrationId=${encodeURIComponent(
        m2Schools.appRegistrationId
      )}`,
      {
        headers: { Authorization: `Bearer ${m2Hotels.accessToken}` },
      }
    );
    assert.equal(crossAppStatusRes.status, 403);

    // Valid M2 Schools heartbeat check-in
    const hbRes = await fetch(`${baseUrl}/api/m2-master/children/heartbeat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${schoolsBearer}`,
        ...makeReplayHeaders(),
      },
      body: JSON.stringify({
        latencyMs: 19,
        networkType: 'FIBER',
      }),
    });
    assert.equal(hbRes.status, 200);
    const hbJson = (await hbRes.json()) as any;
    assert.equal(hbJson.success, true);
    assert.equal(hbJson.monitorState, 'ONLINE');

    // Valid health metrics telemetry
    const telRes = await fetch(`${baseUrl}/api/m2-master/children/telemetry`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${schoolsBearer}`,
        ...makeReplayHeaders(),
      },
      body: JSON.stringify({
        telemetryType: 'CAMPUS_HEALTH',
        metrics: { latencyMs: 18, activeUsers: 412 },
      }),
    });
    assert.equal(telRes.status, 200);

    // Attempt GPS telemetry without tracking:location:ingest scope -> 403
    const deniedLocRes = await fetch(`${baseUrl}/api/m2-master/children/telemetry`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${schoolsBearer}`,
        ...makeReplayHeaders(),
      },
      body: JSON.stringify({
        deviceId: 'DEV-SCHOOL-01',
        location: {
          latitude: 12.0022,
          longitude: 8.5919,
          osPermissionState: 'granted',
        },
      }),
    });
    assert.equal(deniedLocRes.status, 403);

    // Child status returns only self; Super Admin returns all apps
    const childStatusRes = await fetch(`${baseUrl}/api/m2-master/children/status`, {
      headers: { Authorization: `Bearer ${schoolsBearer}` },
    });
    assert.equal(childStatusRes.status, 200);
    const childStatusJson = (await childStatusRes.json()) as any;
    assert.equal(childStatusJson.scopeMode, 'SCOPED_CHILD_APP');
    assert.equal(childStatusJson.children.length, 1);
    assert.equal(childStatusJson.children[0].appRegistrationId, m2Schools.appRegistrationId);

    const adminStatusRes = await fetch(`${baseUrl}/api/m2-master/children/status`, {
      headers: { 'x-m2-vault-session': unlockJson.sessionToken },
    });
    assert.equal(adminStatusRes.status, 200);
    const adminStatusJson = (await adminStatusRes.json()) as any;
    assert.equal(adminStatusJson.scopeMode, 'SUPER_ADMIN');
    assert.ok(adminStatusJson.children.length >= 2);
    console.log('✓ Test 4 passed: Heartbeat, telemetry, tenant isolation & scope RBAC.');

    // -------------------------------------------------------------------------
    // TEST 5: Rate Limiting, Credential Rotation, Revocation & Zero Secret Leaks
    // -------------------------------------------------------------------------
    process.env.M2_RATE_LIMIT_PER_MINUTE = '10';
    let hit429 = false;
    for (let i = 0; i < 14; i++) {
      const rlRes = await fetch(`${baseUrl}/api/m2-master/docs`, {
        headers: { 'x-m2-rate-key': 'rate-burst-tester' },
      });
      if (rlRes.status === 429) {
        hit429 = true;
        assert.ok(rlRes.headers.get('retry-after'));
        break;
      }
    }
    assert.equal(hit429, true);
    process.env.M2_RATE_LIMIT_PER_MINUTE = '120';
    resetTrackingApiRateLimits();

    // Non-Super Admin cannot revoke
    const unauthRevokeRes = await fetch(`${baseUrl}/api/m2-master/children/revoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${schoolsBearer}`,
      },
      body: JSON.stringify({ appRegistrationId: m2Hotels.appRegistrationId }),
    });
    assert.equal(unauthRevokeRes.status, 401);

    // Super Admin rotates M2 Schools credentials
    const rotateRes = await fetch(`${baseUrl}/api/m2-master/children/rotate`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ appRegistrationId: m2Schools.appRegistrationId }),
    });
    assert.equal(rotateRes.status, 200);
    const rotated = ((await rotateRes.json()) as any).rotated;
    assert.equal(rotated.rotationCount, 1);
    assert.notEqual(rotated.clientSecret, m2Schools.clientSecret);
    assert.notEqual(rotated.accessToken, schoolsBearer);

    // Old token must fail immediately
    const oldTokenCheckRes = await fetch(`${baseUrl}/api/m2-master/children/status`, {
      headers: { Authorization: `Bearer ${schoolsBearer}` },
    });
    assert.equal(oldTokenCheckRes.status, 401);

    // New rotated token works cleanly
    const newTokenCheckRes = await fetch(`${baseUrl}/api/m2-master/children/status`, {
      headers: { Authorization: `Bearer ${rotated.accessToken}` },
    });
    assert.equal(newTokenCheckRes.status, 200);

    // Super Admin revokes M2 Schools immediately
    const revokeRes = await fetch(`${baseUrl}/api/m2-master/children/revoke`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        appRegistrationId: m2Schools.appRegistrationId,
        reason: 'CMD-M2-MASTER-API-001 Revocation Verification',
      }),
    });
    assert.equal(revokeRes.status, 200);

    const postRevokeAuthRes = await fetch(`${baseUrl}/api/m2-master/children/authenticate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...makeReplayHeaders() },
      body: JSON.stringify({
        clientId: m2Schools.clientId,
        clientSecret: rotated.clientSecret,
      }),
    });
    assert.equal(postRevokeAuthRes.status, 403);

    const postRevokeHbRes = await fetch(`${baseUrl}/api/m2-master/children/heartbeat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${rotated.accessToken}`,
        ...makeReplayHeaders(),
      },
      body: JSON.stringify({ latencyMs: 15 }),
    });
    assert.equal(postRevokeHbRes.status, 403);

    // Readiness & Audit log secret leak inspection
    const readinessRes = await fetch(`${baseUrl}/api/m2-master/readiness`, {
      headers: { 'x-m2-vault-session': unlockJson.sessionToken },
    });
    assert.equal(readinessRes.status, 200);
    const readinessRaw = await readinessRes.text();
    for (const secretVal of [
      schoolsRegCode,
      m2Schools.clientSecret,
      rotated.clientSecret,
      rotated.accessToken,
      rotated.refreshToken,
      m2Hotels.clientSecret,
    ]) {
      assert.equal(readinessRaw.includes(secretVal), false, 'Raw secret leaked into readiness output');
    }
    console.log('✓ Test 5 passed: Rate limiting, credential rotation, immediate revocation & zero secret leaks.');

    // -------------------------------------------------------------------------
    // TEST 6: Vault Encrypted Persistence & SQL Status Separation
    // -------------------------------------------------------------------------
    const coldRestartStore = new M2MasterPersistentStore(tempVaultDir);
    const vaultCheck = coldRestartStore.checkVaultPersistenceConnectivity();
    const sqlStatus = coldRestartStore.getSqlDatabaseStatus(process.env.DATABASE_URL);
    assert.equal(vaultCheck.connected, true);
    assert.equal(vaultCheck.encryptedAtRest, true);
    assert.ok(vaultCheck.registeredCredentialCount >= 2);
    assert.equal(sqlStatus.connected, false);
    assert.equal(sqlStatus.sqlDatabasePresent, false);

    const reloadedSchools = coldRestartStore.getChildCredentialByAppId(m2Schools.appRegistrationId);
    assert.equal(reloadedSchools?.status, 'REVOKED');
    const reloadedHotels = coldRestartStore.getChildCredentialByAppId(m2Hotels.appRegistrationId);
    assert.equal(reloadedHotels?.status, 'ACTIVE');

    // Raw file on disk must be AES-256-GCM ciphertext without raw secrets
    const rawDisk = fs.readFileSync(
      path.join(tempVaultDir, 'm2_master_api_store.aes256gcm.json'),
      'utf8'
    );
    assert.ok(rawDisk.includes('M2-MASTER-AES256GCM-V1'));
    assert.equal(rawDisk.includes(m2Schools.clientSecret), false);
    assert.equal(rawDisk.includes(m2Hotels.clientSecret), false);
    assert.equal(rawDisk.includes(schoolsRegCode), false);
    console.log('✓ Test 6 passed: Encrypted persistence intact & SQL/Vault status separated.');

    // -------------------------------------------------------------------------
    // TEST 7: Production Fail-Closed Validation & Non-Destructive Recovery
    // -------------------------------------------------------------------------
    const prodTempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-prod-efs-sim-'));
    try {
      process.env.NODE_ENV = 'production';
      delete process.env.M2_MASTER_DATA_DIR;
      delete process.env.M2_VAULT_DIR;
      delete process.env.M2_VAULT_MASTER_KEY;
      delete process.env.M2_MASTER_API_SIGNING_SECRET;
      delete process.env.M2_VAULT_OWNER_PASSWORD;
      process.env.M2_PERMANENT_API_BASE_URL =
        'https://ais-dev-lhphoeqmbtht25rvdpdqdr-771216099572.europe-west2.run.app';

      // Must fail closed without random fallback keys or implicit local storage in production
      const invalidProdCheck = validateM2MasterStartupReadiness();
      assert.equal(invalidProdCheck.ok, false);
      assert.ok(invalidProdCheck.errors.some((e) => e.includes('M2_VAULT_DIR')));
      assert.ok(invalidProdCheck.errors.some((e) => e.includes('M2_VAULT_MASTER_KEY')));
      assert.ok(invalidProdCheck.errors.some((e) => e.includes('M2_MASTER_API_SIGNING_SECRET')));
      assert.ok(invalidProdCheck.errors.some((e) => e.includes('M2_VAULT_OWNER_PASSWORD')));
      assert.ok(invalidProdCheck.errors.some((e) => e.includes('ephemeral preview')));
      assert.ok(invalidProdCheck.errors.some((e) => e.includes('M2_REQUIRE_HTTPS')));
      assert.throws(() => getVaultEncryptionSecret(), /M2_PRODUCTION_KEY_REQUIRED/);
      assert.throws(() => getMasterApiSigningSecret(), /M2_PRODUCTION_SIGNING_KEY_REQUIRED/);
      assert.throws(() => new M2MasterPersistentStore(), /M2_PRODUCTION_STORAGE_REQUIRED/);

      // Configure full production EFS-style explicit directory + stable external keys + permanent HTTPS URL
      const stableVaultKey = `prod-vault-${crypto.randomBytes(24).toString('hex')}`;
      const stableSigningKey = `prod-sign-${crypto.randomBytes(24).toString('hex')}`;
      process.env.M2_REQUIRE_HTTPS = 'true';
      process.env.M2_VAULT_DIR = prodTempDir;
      process.env.M2_VAULT_MASTER_KEY = stableVaultKey;
      process.env.M2_MASTER_API_SIGNING_SECRET = stableSigningKey;
      process.env.M2_VAULT_OWNER_PASSWORD = `owner-${crypto.randomBytes(16).toString('hex')}`;
      process.env.M2_PERMANENT_API_BASE_URL = 'https://api.m2master.example.com';

      // Without an active EFS mount in /proc/mounts, production startup MUST fail closed
      const unmountedProdCheck = validateM2MasterStartupReadiness();
      assert.equal(unmountedProdCheck.ok, false);
      assert.ok(unmountedProdCheck.errors.some((e) => e.includes('M2_PRODUCTION_EFS_MOUNT_REQUIRED')));

      // Simulated /proc/mounts with only local root ext4 MUST fail closed
      const localOnlyMountsFile = path.join(prodTempDir, 'mounts_local_only');
      fs.writeFileSync(localOnlyMountsFile, '/dev/xvda1 / ext4 rw,relatime 0 0\n', 'utf8');
      const localEfsResult = verifyEfsMountForDir('/mnt/efs/m2_vault', localOnlyMountsFile);
      assert.equal(localEfsResult.mountedOnEfs, false);
      assert.equal(localEfsResult.fsType, 'ext4');

      // Simulated /proc/mounts with active Amazon EFS (nfs4) mount succeeds cleanly
      const efsMountsFile = path.join(prodTempDir, 'mounts_efs_active');
      fs.writeFileSync(
        efsMountsFile,
        `/dev/xvda1 / ext4 rw,relatime 0 0\nfs-01234567:/ ${prodTempDir} nfs4 rw,relatime,vers=4.1 0 0\n`,
        'utf8'
      );
      const validProdCheck = validateM2MasterStartupReadiness(undefined, {
        mountsFilePath: efsMountsFile,
      });
      assert.equal(validProdCheck.ok, true, `Unexpected prod validation errors: ${validProdCheck.errors.join('; ')}`);
      assert.equal(validProdCheck.env.explicitVaultDirConfigured, true);
      assert.equal(validProdCheck.env.ephemeralKeyFallbackActive, false);
      assert.equal(validProdCheck.env.efsMountRequired, true);

      // Verify M2GitHubCredentialVault can safely initialize post-hydration
      const vaultInstance = M2GitHubCredentialVault.getInstance();
      vaultInstance.ensureInitialized();
      assert.equal(vaultInstance.getVaultHealthInfo().usingStableEnvMasterKey, true);

      // Verify persistence health check fails closed in production when EFS mount is NOT present
      const unmountedProdService = new M2MasterApiFoundationService(undefined, {
        mountsFilePath: localOnlyMountsFile,
      });
      const unmountedProbe = unmountedProdService.verifyPersistenceReady();
      assert.equal(unmountedProbe.connected, false);
      assert.equal(unmountedProbe.persistenceMode, 'UNVERIFIED_EPHEMERAL_BLOCKED');

      const prodService1 = new M2MasterApiFoundationService(undefined, {
        mountsFilePath: efsMountsFile,
      });
      const prodReg = prodService1.registerChildApplication({
        appName: 'M2 Schools Prod Sim',
        packageIdentity: 'com.m2.schools.prod',
        environment: 'production',
        authorizedBySuperAdmin: true,
        actorEmail: 'mm.yongcoder@gmail.com',
      });
      assert.equal(prodReg.success, true);
      const prodAppId = prodReg.registration!.appRegistrationId;

      // Restart with same stable key recovers record cleanly
      const prodService2 = new M2MasterApiFoundationService(undefined, {
        mountsFilePath: efsMountsFile,
      });
      const prodStatus2 = prodService2.getAuthorizedChildrenStatus({ isSuperAdmin: true });
      assert.equal(prodStatus2.success, true);
      assert.ok(prodStatus2.children?.some((c) => c.appRegistrationId === prodAppId));
      const prodProbe2 = prodService2.verifyPersistenceReady();
      assert.equal(prodProbe2.connected, true);
      assert.equal(prodProbe2.persistenceMode, 'EFS_BACKED_PRODUCTION_PERSISTENCE');

      // Restart with WRONG encryption key must fail closed and NEVER clobber persisted file
      process.env.M2_VAULT_MASTER_KEY = `wrong-key-${crypto.randomBytes(24).toString('hex')}`;
      const wrongKeyStore = new M2MasterPersistentStore(undefined, {
        mountsFilePath: efsMountsFile,
      });
      assert.ok(wrongKeyStore.getRecoveryError());
      const wrongKeyHealth = wrongKeyStore.checkVaultPersistenceConnectivity();
      assert.equal(wrongKeyHealth.connected, false);

      // Restore original stable key -> encrypted data remains uncorrupted and recoverable
      process.env.M2_VAULT_MASTER_KEY = stableVaultKey;
      const recoveredStore = new M2MasterPersistentStore(undefined, {
        mountsFilePath: efsMountsFile,
      });
      assert.equal(recoveredStore.getRecoveryError(), null);
      assert.ok(recoveredStore.getChildCredentialByAppId(prodAppId));
      console.log('✓ Test 7 passed: Production fail-closed startup & non-destructive recovery verified.');
    } finally {
      fs.rmSync(prodTempDir, { recursive: true, force: true });
    }

    console.log('\nALL CMD-M2-MASTER-API-001 TESTS PASSED SUCCESSFULLY.');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    resetTrackingApiRateLimits();
    fs.rmSync(tempVaultDir, { recursive: true, force: true });

    for (const [key, val] of Object.entries(prevEnv)) {
      if (val === undefined) delete process.env[key];
      else process.env[key] = val;
    }
  }
}

runCmdM2MasterApi001Tests().catch((err) => {
  console.error('CMD-M2-MASTER-API-001 test suite failed:', err);
  process.exit(1);
});
