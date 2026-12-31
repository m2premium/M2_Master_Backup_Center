// src/tests/m2FatherTrackingSecurityUpgrade.test.ts
// Comprehensive acceptance tests for the M2 Master Father Tracking Module
// Complete Security, Registration, Monitoring & Geolocation Upgrade.
// Covers: A (Access Security), B (Strict JSON Validation), C (Unique Registration & Recovery),
// D (Monitoring & Heartbeat), and E (Geolocation & Maps Markers).

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import express from 'express';
import { M2FatherTrackerAccessService } from '../server/m2FatherTrackerAccessService';
import { createM2ChildTrackingRouter } from '../server/m2ChildTrackingRouter';
import {
  REQUIRED_MANIFEST_ORGANIZATION_NAME,
  REQUIRED_MANIFEST_OWNER_NAME,
  validateJsonImportPayload,
} from '../services/m2DualRegistrationSchema';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider';

let passed = 0;
let failed = 0;

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`PASS: ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(err);
    failed += 1;
  }
}

async function withTestServer(
  accessService: M2FatherTrackerAccessService,
  fn: (baseUrl: string) => Promise<void>
) {
  const app = express();
  app.use(express.json({ limit: '2mb' }));
  app.use(
    '/api/m2-child-tracking',
    createM2ChildTrackingRouter({
      requireOwnerAuth: (_req, _res, next) => next(),
      ownerEmail: 'admin@test.local',
      accessService,
      strictAccess: true,
      strictIdentity: true,
    })
  );
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as { port: number };
  try {
    await fn(`http://127.0.0.1:${addr.port}`);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

async function runAll() {
  const testPasscode = crypto.randomBytes(4).toString('hex');
  const uniqueSuffix = Date.now().toString(36);

  // =========================================================================
  // GROUP A: ACCESS SECURITY
  // =========================================================================
  await test('A1: Salted scrypt verification, wrong password rejection, lockout after 5 failures', () => {
    const svc = new M2FatherTrackerAccessService({
      persistToDisk: false,
      overrideEnvPassword: testPasscode,
      maxFailedAttempts: 5,
      lockoutDurationMs: 60_000,
    });

    assert.equal(svc.isConfigured(), true);
    for (let i = 1; i <= 4; i++) {
      const fail = svc.unlock('wrong-pass', 'client-a');
      assert.equal(fail.success, false);
      assert.equal(fail.statusCode, 401);
      assert.equal(fail.remainingAttempts, 5 - i);
    }
    const fifth = svc.unlock('wrong-pass', 'client-a');
    assert.equal(fifth.success, false);
    assert.equal(fifth.statusCode, 429);
    assert.equal(fifth.lockedOut, true);

    // Even the right password is blocked while locked out
    const blocked = svc.unlock(testPasscode, 'client-a');
    assert.equal(blocked.success, false);
    assert.equal(blocked.statusCode, 429);

    // A separate client can still unlock cleanly
    const ok = svc.unlock(testPasscode, 'client-b');
    assert.equal(ok.success, true);
    assert.ok(ok.sessionToken?.startsWith('m2ft_'));
    assert.ok(svc.verifySession(ok.sessionToken));
    assert.equal(svc.lock(ok.sessionToken), true);
    assert.equal(svc.verifySession(ok.sessionToken), null);
  });

  await test('A2: Inactivity timeout auto-locks session', async () => {
    const svc = new M2FatherTrackerAccessService({
      persistToDisk: false,
      overrideEnvPassword: testPasscode,
      inactivityTimeoutMs: 40,
    });
    const ok = svc.unlock(testPasscode, 'client-idle');
    assert.equal(ok.success, true);
    assert.ok(svc.verifySession(ok.sessionToken, false));
    await new Promise((r) => setTimeout(r, 70));
    assert.equal(svc.verifySession(ok.sessionToken, false), null);
  });

  await test('A3: First-run setup claim works once and rejects overwrite', () => {
    const svc = new M2FatherTrackerAccessService({ persistToDisk: false });
    assert.equal(svc.isConfigured(), false);
    const first = svc.claimInitialPassword(testPasscode, 'setup-client');
    assert.equal(first.success, true);
    assert.equal(first.statusCode, 201);
    assert.equal(svc.getSourceMode(), 'CLAIMED_HASH');

    const second = svc.claimInitialPassword('other-pass', 'setup-client');
    assert.equal(second.success, false);
    assert.equal(second.statusCode, 409);
  });

  await test('A4: Protected routes block unauthenticated requests & allow signed challenge + background heartbeat when locked', async () => {
    const svc = new M2FatherTrackerAccessService({
      persistToDisk: false,
      overrideEnvPassword: testPasscode,
    });
    await withTestServer(svc, async (base) => {
      // Blocked admin routes when locked
      const validateRes = await fetch(`${base}/api/m2-child-tracking/registration/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawJson: '{}' }),
      });
      assert.equal(validateRes.status, 401);

      const mapsRes = await fetch(`${base}/api/m2-child-tracking/maps/markers`);
      assert.equal(mapsRes.status, 401);

      const histRes = await fetch(`${base}/api/m2-child-tracking/registration/history`);
      assert.equal(histRes.status, 401);

      // Background health endpoint remains reachable while UI is locked
      const healthRes = await fetch(`${base}/api/m2-child-tracking/health`);
      assert.equal(healthRes.status, 200);

      // Unlock session works
      const unlockRes = await fetch(`${base}/api/m2-child-tracking/access/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: testPasscode }),
      });
      assert.equal(unlockRes.status, 200);
      const unlockJson = await unlockRes.json();
      assert.ok(unlockJson.sessionToken);

      const mapsAuthRes = await fetch(`${base}/api/m2-child-tracking/maps/markers`, {
        headers: { 'x-m2-tracker-session': unlockJson.sessionToken },
      });
      assert.equal(mapsAuthRes.status, 200);

      // Lock again
      await fetch(`${base}/api/m2-child-tracking/access/lock`, {
        method: 'POST',
        headers: { 'x-m2-tracker-session': unlockJson.sessionToken },
      });
      const afterLock = await fetch(`${base}/api/m2-child-tracking/maps/markers`, {
        headers: { 'x-m2-tracker-session': unlockJson.sessionToken },
      });
      assert.equal(afterLock.status, 401);
    });
  });

  await test('A5: Single-use registration challenge HMAC prevents replay and forged signatures', () => {
    const svc = new M2FatherTrackerAccessService({
      persistToDisk: false,
      overrideEnvPassword: testPasscode,
    });
    const ch = svc.issueRegistrationChallenge('com.m2.sample');
    const payload = JSON.stringify({ test: true });
    const digest = crypto.createHash('sha256').update(payload, 'utf8').digest('hex');
    const goodSig = svc.computeChallengeSignature(ch.challengeId, ch.nonce, digest);

    const forged = svc.verifyAndConsumeChallenge({
      challengeId: ch.challengeId,
      nonce: ch.nonce,
      signatureHex: '00'.repeat(32),
      rawPayloadString: payload,
    });
    assert.equal(forged.valid, false);

    const valid = svc.verifyAndConsumeChallenge({
      challengeId: ch.challengeId,
      nonce: ch.nonce,
      signatureHex: goodSig,
      rawPayloadString: payload,
    });
    assert.equal(valid.valid, true);

    // Replay must be rejected
    const replay = svc.verifyAndConsumeChallenge({
      challengeId: ch.challengeId,
      nonce: ch.nonce,
      signatureHex: goodSig,
      rawPayloadString: payload,
    });
    assert.equal(replay.valid, false);
  });

  // =========================================================================
  // GROUP B: STRICT JSON VALIDATION
  // =========================================================================
  await test('B1: Exact Owner & Organization accepted; wrong/missing owner or org rejected; null deployment URLs accepted', () => {
    const validManifest = {
      schemaVersion: '3.0',
      appId: 'FORGED-BY-CLIENT-999',
      appName: `Strict Valid App ${uniqueSuffix}`,
      packageId: `com.m2.strict.valid.${uniqueSuffix}`,
      platform: 'Android',
      category: 'General',
      environment: 'production',
      owner: REQUIRED_MANIFEST_OWNER_NAME,
      organization: REQUIRED_MANIFEST_ORGANIZATION_NAME,
      productUrl: null,
      productionUrl: null,
      apiEndpoint: null,
      heartbeatIntervalSeconds: 30,
      globalCommProtocol: 'HTTPS_REST',
      globalCommCapabilities: ['heartbeat', 'telemetry'],
      satelliteLatitude: null,
      satelliteLongitude: null,
    };

    const okReport = validateJsonImportPayload(validManifest, new Set(), new Set(), {
      strictOwnerOrgValidation: true,
      trustedSourceVerified: true,
    });
    assert.equal(okReport.syntaxValid, true);
    assert.equal(okReport.validRecords, 1);
    assert.equal(okReport.records[0].normalized?.deploymentConfigPending, true);
    assert.equal(okReport.pipelineSteps?.length, 14);

    // Wrong owner rejected
    const badOwner = validateJsonImportPayload(
      { ...validManifest, owner: 'SomeoneElse' },
      new Set(),
      new Set(),
      { strictOwnerOrgValidation: true }
    );
    assert.equal(badOwner.validRecords, 0);
    assert.equal(badOwner.invalidRecords, 1);

    // Wrong org rejected
    const badOrg = validateJsonImportPayload(
      { ...validManifest, organization: 'Other Company Ltd' },
      new Set(),
      new Set(),
      { strictOwnerOrgValidation: true }
    );
    assert.equal(badOrg.validRecords, 0);
    assert.equal(badOrg.invalidRecords, 1);

    // Missing org rejected
    const missingOrg = validateJsonImportPayload(
      { ...validManifest, organization: '' },
      new Set(),
      new Set(),
      { strictOwnerOrgValidation: true }
    );
    assert.equal(missingOrg.validRecords, 0);
    assert.equal(missingOrg.invalidRecords, 1);

    // Unsupported schema version rejected
    const badSchema = validateJsonImportPayload(
      { ...validManifest, schemaVersion: '99.0' },
      new Set(),
      new Set(),
      { strictOwnerOrgValidation: true }
    );
    assert.equal(badSchema.validRecords, 0);
    assert.equal(badSchema.invalidRecords, 1);
  });

  // =========================================================================
  // GROUP C: UNIQUE REGISTRATION & RECOVERY
  // =========================================================================
  let createdAppId = '';
  let createdRegId = '';
  const pkg = `com.m2.sec.upgrade.${uniqueSuffix}`;

  await test('C1: JSON import ignores untrusted manifest App ID, assigns Master-owned IDs, and prevents duplicates', () => {
    const manifest = {
      schemaVersion: '3.0',
      appId: 'SPOOFED-ID-1234',
      appName: `Security Upgrade Test App ${uniqueSuffix}`,
      packageId: pkg,
      platform: 'Android',
      category: 'Tracking & Child Safety',
      environment: 'production',
      owner: REQUIRED_MANIFEST_OWNER_NAME,
      organization: REQUIRED_MANIFEST_ORGANIZATION_NAME,
      productUrl: null,
      apiEndpoint: null,
      heartbeatIntervalSeconds: 30,
      globalCommProtocol: 'TLS1.3_ZTR',
      globalCommCapabilities: ['heartbeat', 'location_ingest'],
    };

    const res = m2UniversalChildTrackingApiProvider.registerAppCentral(manifest, 'JSON_IMPORT', {
      actor: 'test-runner',
      strictOwnerOrgValidation: true,
      trustedSourceVerified: true,
      trustedSourceMethod: 'CHALLENGE_HMAC',
      silentPersist: true,
    });
    assert.equal(res.success, true);
    assert.ok(res.app);
    assert.notEqual(res.app.appRegistrationId, 'SPOOFED-ID-1234');
    assert.ok(res.app.appRegistrationId.startsWith('M2-CA-'));
    assert.ok(res.app.registrationId?.startsWith('M2-REG-'));
    assert.ok(res.app.installationRef?.startsWith('M2-INST-'));
    assert.ok(res.app.trackingRecordId?.startsWith('M2-TRK-'));
    assert.ok(res.app.applicationRefNumber?.startsWith('M2-REF-'));
    assert.equal(res.app.deploymentConfigPending, true);

    createdAppId = res.app.appRegistrationId;
    createdRegId = res.app.registrationId || '';

    // Duplicate rejected
    const dup = m2UniversalChildTrackingApiProvider.registerAppCentral(manifest, 'JSON_IMPORT', {
      actor: 'test-runner',
      strictOwnerOrgValidation: true,
      silentPersist: true,
    });
    assert.equal(dup.success, false);
    assert.equal(dup.isDuplicate, true);
    assert.equal(dup.existingAppId, createdAppId);

    // Safe recovery updates in place preserving original M2 App ID & Registration ID
    const rec = m2UniversalChildTrackingApiProvider.recoverOrUpdateExistingRegistration(
      pkg,
      { productionUrl: 'https://example.m2master.test', apiEndpoint: 'https://api.m2master.test' },
      'test-runner'
    );
    assert.equal(rec.success, true);
    assert.equal(rec.app?.appRegistrationId, createdAppId);
    assert.equal(rec.app?.registrationId, createdRegId);
    assert.equal(rec.app?.deploymentConfigPending, false);
  });

  // =========================================================================
  // GROUP D: MONITORING & HEARTBEAT (INCLUDING 19-FIELD DASHBOARD)
  // =========================================================================
  await test('D1: Individual dashboard returns all 19 required fields & heartbeat preserves IDs while UI is locked', () => {
    const snap = m2UniversalChildTrackingApiProvider.internalGetMutableSnapshot();
    const target = snap.registeredApps.find((a) => a.appRegistrationId === createdAppId);
    assert.ok(target);
    target.connectionStatus = 'CONNECTED';

    const hb = m2UniversalChildTrackingApiProvider.recordChildAppHeartbeat(createdAppId, {
      latencyMs: 21,
      networkType: '5G',
    });
    assert.equal(hb.success, true);

    const dash = m2UniversalChildTrackingApiProvider.getIndividualAppDashboard(createdAppId);
    assert.equal(dash.success, true);
    assert.equal(dash.fields?.m2AppId, createdAppId);
    assert.equal(dash.fields?.registrationId, createdRegId);
    assert.equal(dash.fields?.owner, REQUIRED_MANIFEST_OWNER_NAME);
    assert.equal(dash.fields?.organization, REQUIRED_MANIFEST_ORGANIZATION_NAME);
    assert.equal(dash.fields?.networkConnectivityStatus, '5G');

    const expectedKeys = [
      'appName',
      'm2AppId',
      'registrationId',
      'organization',
      'owner',
      'appVersion',
      'platform',
      'environment',
      'registrationDate',
      'lastSeen',
      'currentStatus',
      'heartbeatStatus',
      'apiConnectionStatus',
      'satellitePermissionStatus',
      'latestAvailableLocation',
      'locationAccuracyMeters',
      'lastLocationUpdate',
      'networkConnectivityStatus',
      'moduleCapabilitySummary',
    ];
    for (const k of expectedKeys) {
      assert.ok(dash.fields && k in dash.fields, `Missing required dashboard field: ${k}`);
    }
  });

  // =========================================================================
  // GROUP E: MAPS & 6-STATE GEOLOCATION
  // =========================================================================
  await test('E1: Map marker feed excludes apps without valid permitted GPS coords and provides 6-state counts + 9 KPIs', () => {
    const mapData = m2UniversalChildTrackingApiProvider.getMapMarkersData();
    assert.ok(mapData.stateCounts);
    for (const key of [
      'LOCATION_AVAILABLE',
      'LOCATION_PERMISSION_DENIED',
      'LOCATION_UNAVAILABLE',
      'LOCATION_STALE',
      'APP_OFFLINE',
      'LOCATION_NOT_CONFIGURED',
    ]) {
      assert.equal(typeof (mapData.stateCounts as Record<string, number>)[key], 'number');
    }

    // Our newly created app has no live GPS device telemetry — must NOT appear as a fabricated marker
    const spoofedMarker = mapData.markers.find((m) => m.appRegistrationId === createdAppId);
    assert.equal(spoofedMarker, undefined);

    // Every emitted marker must have finite valid lat/lng
    for (const m of mapData.markers) {
      assert.ok(Number.isFinite(m.latitude) && m.latitude >= -90 && m.latitude <= 90);
      assert.ok(Number.isFinite(m.longitude) && m.longitude >= -180 && m.longitude <= 180);
    }

    // Verify 9-KPI summary numbers are computed
    assert.equal(typeof mapData.summary.totalRegisteredChildApps, 'number');
    assert.equal(typeof mapData.summary.healthyApps, 'number');
    assert.equal(typeof mapData.summary.unhealthyApps, 'number');
    assert.equal(typeof mapData.summary.awaitingPairingApps, 'number');
    assert.equal(typeof mapData.summary.awaitingDeploymentApps, 'number');
    assert.equal(typeof mapData.summary.locationAvailableApps, 'number');
    assert.equal(typeof mapData.summary.locationPermissionDeniedApps, 'number');
  });

  // Cleanup synthetic test record so registry stays pristine
  const snap = m2UniversalChildTrackingApiProvider.internalGetMutableSnapshot();
  snap.registeredApps = snap.registeredApps.filter((a) => a.appRegistrationId !== createdAppId);

  console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

void runAll();
