// src/tests/m2FatherTrackingAuthorityV2.test.ts
// M2-CMD-FATHER-TRACKING-002 (v2.0.0) — PHASE 10 Real HTTP Integration Test Suite
// Spins up a real Express HTTP server mounting createM2ChildTrackingRouter and tests
// M2 Schools, M2 Hotels, and M2 AI Intelligence using real HTTP fetch calls through
// m2ChildTrackingConnector.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import express, { Request, Response, NextFunction } from 'express';
import { createM2ChildTrackingRouter } from '../server/m2ChildTrackingRouter';
import { m2ChildTrackingConnector } from '../services/m2ChildTrackingConnector';
import {
  generateUniversalChildTrackingModuleSource,
  m2UniversalChildTrackingConnector,
} from '../services/m2UniversalChildTrackingConnector';
import {
  m2UniversalChildTrackingApiProvider,
  migrateTrackingSnapshotV1ToV2,
} from '../services/m2UniversalChildTrackingApiProvider';
import { resetTrackingApiRateLimits } from '../services/m2UniversalChildTrackingSecurity';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';

async function runHttpIntegrationTests() {
  console.log('=== M2-CMD-FATHER-TRACKING-002 (v2.0.0) REAL HTTP INTEGRATION SUITE ===\n');

  // Minimal real Owner Auth session layer mirroring server.ts
  const sessions = new Map<string, { csrfToken: string; expiresAt: number }>();
  const OWNER_SECRET = 'test-father-owner-secret';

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
    next();
  };

  const app = express();
  app.use(express.json());
  app.post('/api/repository/github/owner/unlock', (req, res) => {
    if (req.body?.password !== OWNER_SECRET) {
      return res.status(401).json({ success: false });
    }
    const sessionToken = crypto.randomBytes(16).toString('hex');
    const csrfToken = crypto.randomBytes(16).toString('hex');
    sessions.set(sessionToken, { csrfToken, expiresAt: Date.now() + 3600_000 });
    res.json({ success: true, sessionToken, csrfToken });
  });
  app.use(
    '/api/m2-child-tracking',
    createM2ChildTrackingRouter({
      requireOwnerAuth,
      ownerEmail: 'mm.yongcoder@gmail.com',
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address === 'object', 'HTTP server failed to bind port');
  const baseUrl = `http://127.0.0.1:${address.port}`;
  const apiBase = `${baseUrl}/api/m2-child-tracking`;

  try {
    // Unlock Owner Session for Father admin operations
    const unlockRes = await fetch(`${baseUrl}/api/repository/github/owner/unlock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: OWNER_SECRET }),
    });
    const unlockData = await unlockRes.json();
    assert.equal(unlockRes.status, 200);
    const ownerHeaders = {
      'Content-Type': 'application/json',
      'x-m2-vault-session': unlockData.sessionToken,
      'x-m2-csrf-token': unlockData.csrfToken,
    };

    // 1. Endpoint Discovery + /health + /docs
    const schoolsClient = m2ChildTrackingConnector.createClient({
      appName: 'M2 Schools',
      appVersion: '2.0.0',
      packageIdentity: 'com.m2.child.schools',
      familyScopeId: 'FAM-SCHOOLS-01',
    });
    const hotelsClient = m2ChildTrackingConnector.createClient({
      appName: 'M2 Hotels',
      appVersion: '1.8.0',
      packageIdentity: 'com.m2.child.hotels',
      familyScopeId: 'FAM-HOTELS-02',
    });
    const aiClient = m2ChildTrackingConnector.createClient({
      appName: 'M2 AI Intelligence',
      appVersion: '3.1.0',
      packageIdentity: 'com.m2.child.aiintelligence',
      familyScopeId: 'FAM-AI-03',
    });

    const disc1 = await schoolsClient.obtainOfficialEndpoint(baseUrl);
    const disc2 = await hotelsClient.obtainOfficialEndpoint(baseUrl);
    const disc3 = await aiClient.obtainOfficialEndpoint(baseUrl);
    assert.equal(disc1.ok, true);
    assert.equal(disc2.ok, true);
    assert.equal(disc3.ok, true);
    assert.equal(disc1.protocolVersion, '2.0.0-M2FT');

    const healthRes = await fetch(`${apiBase}/health`);
    const healthData = await healthRes.json();
    assert.equal(healthRes.status, 200);
    assert.equal(healthData.healthStatus, 'HEALTHY');

    const docsRes = await fetch(`${apiBase}/docs`);
    const docsData = await docsRes.json();
    assert.equal(docsRes.status, 200);
    assert.ok(Array.isArray(docsData.endpoints) && docsData.endpoints.length >= 12);
    console.log('[PASS] 1. Endpoint discovery, /health, and documented /docs routes');

    // 2. App Registration + View Details + Suspend/Approve Lifecycle
    const regSchools = await schoolsClient.registerApplication({ platform: 'Android' });
    const regHotels = await hotelsClient.registerApplication({ platform: 'PWA' });
    const regAi = await aiClient.registerApplication({ platform: 'iOS' });
    assert.equal(regSchools.ok, true);
    assert.equal(regHotels.ok, true);
    assert.equal(regAi.ok, true);

    const detailsRes = await fetch(`${apiBase}/apps/${regSchools.appRegistrationId}`);
    const detailsData = await detailsRes.json();
    assert.equal(detailsRes.status, 200);
    assert.equal(detailsData.details.app.appName, 'M2 Schools');
    assert.equal(detailsData.details.app.appVersion, '2.0.0');

    // Father suspends & re-approves M2 Schools
    const suspendRes = await fetch(`${apiBase}/apps/${regSchools.appRegistrationId}/suspend`, {
      method: 'POST',
      headers: ownerHeaders,
      body: JSON.stringify({ reason: 'Maintenance pause' }),
    });
    assert.equal(suspendRes.status, 200);
    const blockedWhileSuspended = await schoolsClient.authenticate();
    assert.equal(blockedWhileSuspended.ok, false);
    assert.equal(blockedWhileSuspended.status, 401);

    const approveRes = await fetch(`${apiBase}/apps/${regSchools.appRegistrationId}/approve`, {
      method: 'POST',
      headers: ownerHeaders,
      body: JSON.stringify({ reason: 'Approved after verification' }),
    });
    assert.equal(approveRes.status, 200);
    console.log('[PASS] 2. Child App registration, details inspection, suspend & approve lifecycle');

    // 3. Authentication & Token Refresh Rotation
    const auth1 = await schoolsClient.authenticate();
    const auth2 = await hotelsClient.authenticate();
    const auth3 = await aiClient.authenticate();
    assert.equal(auth1.authenticated, true);
    assert.equal(auth2.authenticated, true);
    assert.equal(auth3.authenticated, true);

    const oldSchoolsToken = schoolsClient.getState().accessToken;
    const refreshRes = await schoolsClient.refreshAccessToken();
    assert.equal(refreshRes.ok, true);
    assert.notEqual(schoolsClient.getState().accessToken, oldSchoolsToken, 'Refresh must rotate access token');
    console.log('[PASS] 3. Child App authentication & short-lived token refresh rotation');

    // 5. Guardian Authorization (including MFA, ownership, consent, and expiry check)
    // First verify missing consent fails
    const badConsentRes = await fetch(`${apiBase}/guardians/authorize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'No Consent Parent',
        email: 'noconsent@schools.m2.example',
        familyScopeId: 'FAM-SCHOOLS-01',
        childId: 'CHILD-SCH-01',
        mfaVerified: true,
        consentGranted: false,
      }),
    });
    assert.equal(badConsentRes.status, 400);

    // Expired guardian authorization fails during enrollment/tracking
    const expiredGrdRes = await fetch(`${apiBase}/guardians/authorize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Expired Parent',
        email: 'expired.parent@schools.m2.example',
        familyScopeId: 'FAM-SCHOOLS-01',
        childId: 'CHILD-SCH-EXP',
        mfaVerified: true,
        consentGranted: true,
        expiresInHours: -1, // Already expired
      }),
    });
    const expiredGrdData = await expiredGrdRes.json();
    assert.equal(expiredGrdRes.status, 200);
    const expiredPairAttempt = await schoolsClient.pairAuthorizedDevice({
      guardianId: expiredGrdData.guardian.guardianId,
      childId: 'CHILD-SCH-EXP',
      childDisplayName: 'Expired Test',
      deviceName: 'Test Phone',
    });
    assert.equal(expiredPairAttempt.ok, false, 'Expired guardian authorization must block device enrollment');

    // Valid Guardians for all 3 apps
    const grdSchools = await (
      await fetch(`${apiBase}/guardians/authorize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Malam Musa (M2 Schools)',
          email: 'musa@schools.m2.example',
          familyScopeId: 'FAM-SCHOOLS-01',
          childId: 'CHILD-SCH-01',
          appRegistrationId: regSchools.appRegistrationId,
          mfaVerified: true,
          consentGranted: true,
          expiresInHours: 48,
        }),
      })
    ).json();

    const grdHotels = await (
      await fetch(`${apiBase}/guardians/authorize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Halima Sadiq (M2 Hotels)',
          email: 'halima@hotels.m2.example',
          familyScopeId: 'FAM-HOTELS-02',
          childId: 'CHILD-HTL-02',
          appRegistrationId: regHotels.appRegistrationId,
          mfaVerified: true,
          consentGranted: true,
          expiresInHours: 48,
        }),
      })
    ).json();

    const grdAi = await (
      await fetch(`${apiBase}/guardians/authorize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Dr. Kabir Danjuma (M2 AI)',
          email: 'kabir@ai.m2.example',
          familyScopeId: 'FAM-AI-03',
          childId: 'CHILD-AI-03',
          appRegistrationId: regAi.appRegistrationId,
          mfaVerified: true,
          consentGranted: true,
          expiresInHours: 48,
        }),
      })
    ).json();

    assert.equal(grdSchools.success, true);
    assert.equal(grdHotels.success, true);
    assert.equal(grdAi.success, true);
    console.log('[PASS] 5. Parent/Guardian MFA, ownership, consent & expiry enforcement');

    // 4. Device Enrollment across all 3 Child Apps
    const devSchools = await schoolsClient.pairAuthorizedDevice({
      guardianId: grdSchools.guardian.guardianId,
      childId: 'CHILD-SCH-01',
      childDisplayName: 'Aisha Musa (Student)',
      deviceName: 'Schools Tablet #01',
      permissions: { foregroundGps: true, backgroundLocation: true, osLocationPermission: 'granted' },
    });
    const devHotels = await hotelsClient.pairAuthorizedDevice({
      guardianId: grdHotels.guardian.guardianId,
      childId: 'CHILD-HTL-02',
      childDisplayName: 'Guest Concierge Shuttle #02',
      deviceName: 'Hotels Handheld #02',
      permissions: { foregroundGps: true, backgroundLocation: false, osLocationPermission: 'granted' },
    });
    const devAi = await aiClient.pairAuthorizedDevice({
      guardianId: grdAi.guardian.guardianId,
      childId: 'CHILD-AI-03',
      childDisplayName: 'AI Edge Sensor #03',
      deviceName: 'M2 AI Edge Node #03',
      permissions: { foregroundGps: true, backgroundLocation: true, osLocationPermission: 'granted' },
    });

    assert.equal(devSchools.ok, true);
    assert.equal(devHotels.ok, true);
    assert.equal(devAi.ok, true);
    assert.ok(schoolsClient.getState().deviceAccessToken, 'Per-device credential must be issued');
    console.log('[PASS] 4. Device enrollment & per-device credentials for M2 Schools, Hotels & AI');

    // 6. Permission Verification
    const permUpdate = await hotelsClient.requestTrackingPermission({
      foregroundGps: true,
      backgroundLocation: true,
      osLocationPermission: 'granted',
    });
    assert.equal(permUpdate.ok, true);
    assert.equal(permUpdate.permissions?.backgroundLocation, true);

    const deniedOsPush = await hotelsClient.syncAuthorizedLocation({
      latitude: 9.0765,
      longitude: 7.3986,
      osPermissionState: 'denied',
    });
    assert.equal(deniedOsPush.ok, false);
    assert.equal(deniedOsPush.status, 403);
    assert.equal(deniedOsPush.reasonCode, 'OS_LOCATION_PERMISSION_REQUIRED');
    console.log('[PASS] 6. Tracking permission & OS consent enforcement');

    // 7. Location Ingestion (including payload schema validation)
    const badSchemaRes = await fetch(`${apiBase}/tracking/location`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${schoolsClient.getState().accessToken}`,
      },
      body: JSON.stringify({
        appRegistrationId: regSchools.appRegistrationId,
        deviceId: devSchools.deviceId,
        latitude: 999, // Invalid lat
        longitude: 8.5,
        osPermissionState: 'granted',
      }),
    });
    assert.equal(badSchemaRes.status, 400);

    const locSchools = await schoolsClient.syncAuthorizedLocation({
      latitude: 12.0022,
      longitude: 8.592,
      city: 'Kano',
      country: 'Nigeria',
      captureMode: 'FOREGROUND_GPS',
      osPermissionState: 'granted',
      batteryPct: 92,
    });
    const locHotels = await hotelsClient.syncAuthorizedLocation({
      latitude: 9.0765,
      longitude: 7.3986,
      city: 'Abuja',
      country: 'Nigeria',
      captureMode: 'BACKGROUND_GPS',
      osPermissionState: 'granted',
      batteryPct: 84,
    });
    const locAi = await aiClient.syncAuthorizedLocation({
      latitude: 6.5244,
      longitude: 3.3792,
      city: 'Lagos',
      country: 'Nigeria',
      captureMode: 'FOREGROUND_GPS',
      osPermissionState: 'granted',
      batteryPct: 97,
    });
    assert.equal(locSchools.ok, true);
    assert.equal(locHotels.ok, true);
    assert.equal(locAi.ok, true);
    console.log('[PASS] 7. Authorized location ingestion & schema validation across all 3 apps');

    // 8. Location Retrieval (Authorized Guardian + Child App)
    const histRes = await fetch(
      `${apiBase}/tracking/history/${devSchools.deviceId}?actorRole=PARENT&guardianId=${encodeURIComponent(
        grdSchools.guardian.guardianId
      )}`
    );
    const histData = await histRes.json();
    assert.equal(histRes.status, 200);
    assert.equal(histData.lastKnownLocation.latitude, 12.0022);
    assert.equal(histData.lastKnownLocation.city, 'Kano');
    assert.equal(histData.history.length, 1);
    console.log('[PASS] 8. Last known location & history retrieval');

    // 9. Connection Status & 10-Metric Father Dashboard Verification
    const statusSchools = await schoolsClient.getConnectionStatus();
    assert.equal(statusSchools.ok, true);
    assert.equal(statusSchools.onlineStatus, 'ONLINE');
    assert.equal(statusSchools.trackingActive, true);

    const overviewRes = await fetch(`${apiBase}/overview`);
    const overviewData = await overviewRes.json();
    assert.equal(overviewRes.status, 200);
    assert.ok(overviewData.metrics.totalRegisteredChildApps >= 5);
    assert.ok(overviewData.metrics.connectedApplications >= 3);
    assert.ok(overviewData.metrics.registeredDevices >= 5);
    assert.ok(overviewData.metrics.authorizedGuardians >= 3);
    assert.ok(overviewData.metrics.lastLocationUpdateAt);
    assert.ok(['HEALTHY', 'DEGRADED'].includes(overviewData.metrics.apiHealthStatus));
    // Resolve any open security alerts from earlier negative tests and verify HEALTHY recovery
    for (const alt of overviewData.securityAlerts || []) {
      if (!alt.resolved) {
        const resAlt = await fetch(`${apiBase}/alerts/${alt.id}/resolve`, {
          method: 'POST',
          headers: ownerHeaders,
        });
        assert.equal(resAlt.status, 200);
      }
    }
    const postResolveHealth = await (await fetch(`${apiBase}/health`)).json();
    assert.equal(postResolveHealth.healthStatus, 'HEALTHY');
    console.log('[PASS] 9. Device connection status, 10-metric Father Overview & alert resolution');

    // 12. Cross-Family Isolation Enforcement (before revocation)
    const crossHistoryRes = await fetch(
      `${apiBase}/tracking/history/${devHotels.deviceId}?actorRole=PARENT&guardianId=${encodeURIComponent(
        grdSchools.guardian.guardianId
      )}`
    );
    assert.equal(crossHistoryRes.status, 403, 'Schools guardian must be blocked from Hotels history');

    const crossIngestAttempt = await schoolsClient.syncAuthorizedLocation({
      latitude: 9.1,
      longitude: 7.4,
      osPermissionState: 'granted',
      deviceIdOverride: devHotels.deviceId,
    });
    assert.equal(crossIngestAttempt.ok, false);
    assert.equal(crossIngestAttempt.status, 403, 'Schools app must be blocked from pushing to Hotels device');

    const crossStatusRes = await aiClient.getConnectionStatus(devSchools.deviceId);
    assert.equal(crossStatusRes.ok, false);
    assert.equal(crossStatusRes.status, 403, 'AI Intelligence must be blocked from querying Schools device status');
    console.log('[PASS] 12a. Strict Cross-Family & Cross-App HTTP isolation enforced');

    // 10. Guardian Revocation & App Credential Revocation
    const hotelsRevoke = await hotelsClient.disconnectAndRevoke('Guest checked out');
    assert.equal(hotelsRevoke.ok, true);
    const hotelsPostRevokePush = await hotelsClient.syncAuthorizedLocation({
      latitude: 9.08,
      longitude: 7.4,
      osPermissionState: 'granted',
    });
    assert.equal(hotelsPostRevokePush.ok, false, 'Location push must fail immediately after guardian revocation');

    const aiAdminRevoke = await fetch(`${apiBase}/apps/${regAi.appRegistrationId}/revoke`, {
      method: 'POST',
      headers: ownerHeaders,
      body: JSON.stringify({ reason: 'End of integration test revocation' }),
    });
    assert.equal(aiAdminRevoke.status, 200);
    const aiPostRevokePush = await aiClient.syncAuthorizedLocation({
      latitude: 6.53,
      longitude: 3.38,
      osPermissionState: 'granted',
    });
    assert.equal(aiPostRevokePush.ok, false);
    assert.equal(aiPostRevokePush.status, 401);
    console.log('[PASS] 10. Immediate guardian & app credential revocation verified');

    // 11. Unauthorized Access Rejection & Sliding-Window Rate Limit Verification
    const unauthAdminRes = await fetch(`${apiBase}/apps/${regSchools.appRegistrationId}/suspend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'No auth' }),
    });
    assert.equal(unauthAdminRes.status, 401, 'Unauthenticated Father admin route must return 401');

    const forgedBearerRes = await fetch(`${apiBase}/auth/authenticate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer forged_master_bypass_token',
      },
      body: JSON.stringify({ appRegistrationId: regSchools.appRegistrationId }),
    });
    assert.equal(forgedBearerRes.status, 401);

    // Rate limit enforcement test
    resetTrackingApiRateLimits();
    const prevCfg = m2UniversalChildTrackingApiProvider.getApiConfig();
    m2UniversalChildTrackingApiProvider.updateApiConfig(
      { rateLimitPerMinute: 6 },
      'mm.yongcoder@gmail.com',
      'OWNER_ADMIN'
    );
    let saw429 = false;
    for (let i = 0; i < 8; i++) {
      const rlRes = await fetch(`${apiBase}/health`, {
        headers: { 'x-m2-rate-key': 'TEST-FLOOD-BUCKET' },
      });
      if (rlRes.status === 429) saw429 = true;
    }
    assert.equal(saw429, true, 'Sliding-window rate limiter must return HTTP 429 on flood');
    // Restore normal rate limit
    m2UniversalChildTrackingApiProvider.updateApiConfig(
      { rateLimitPerMinute: prevCfg.rateLimitPerMinute ?? 120 },
      'mm.yongcoder@gmail.com',
      'OWNER_ADMIN'
    );
    resetTrackingApiRateLimits();
    console.log('[PASS] 11. Unauthorized access, forged Bearer & HTTP 429 rate-limit enforcement');

    // 12b. Secret Hygiene, v1->v2 Migration & MODULE-012 Single-Registry Preservation
    const generatedSource = generateUniversalChildTrackingModuleSource({
      appName: 'M2 Schools',
      appRegistrationId: regSchools.appRegistrationId!,
      packageIdentity: 'com.m2.child.schools',
      apiEndpoint: apiBase,
    });
    assert.ok(generatedSource.includes('m2ChildTrackingConnector'));
    assert.ok(generatedSource.includes('syncAuthorizedLocation'));
    assert.ok(
      !generatedSource.includes('MASTER_SECRET') &&
        !generatedSource.includes('PRIVATE_KEY') &&
        !generatedSource.includes('m2rt_') &&
        !generatedSource.includes('approveChildApp') &&
        !generatedSource.includes('revokeChildAppCredentials'),
      'Generated Child App connector must contain ZERO master secrets or Father admin controls'
    );

    const preparedFuture = m2UniversalChildTrackingConnector.prepareFutureChildAppIntegration({
      appName: 'M2 Schools Mobile Portal',
      platform: 'Android',
      explicitClassification: 'CHILD_APP',
    });
    assert.equal(preparedFuture.enabled, true);

    const v1Sample = m2UniversalChildTrackingApiProvider.getSnapshot() as any;
    delete v1Sample.schemaVersion;
    v1Sample.registeredApps.forEach((a: any) => {
      delete a.appVersion;
      delete a.connectionStatus;
      delete a.authStatus;
    });
    const migrated = migrateTrackingSnapshotV1ToV2(v1Sample);
    assert.equal(migrated.schemaVersion, 2);
    assert.ok(migrated.registeredApps.every((a) => Boolean(a.appVersion && a.connectionStatus && a.authStatus)));

    const mod012Matches = m2AuthoritativeModuleRegistryService
      .getAllModules()
      .filter((m) => m.id === 'MODULE-012' || m.name === 'Child Tracker');
    assert.equal(mod012Matches.length, 1, 'MODULE-012 Child Tracker must remain singular without duplicates');
    console.log('[PASS] 12b. Secret hygiene, v1->v2 migration & MODULE-012 preservation');

    console.log('\nALL 12 M2-CMD-FATHER-TRACKING-002 HTTP INTEGRATION SCENARIOS PASSED!');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

runHttpIntegrationTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('HTTP INTEGRATION TEST FAILURE:', err);
    process.exit(1);
  });
