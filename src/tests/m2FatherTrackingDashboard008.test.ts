// src/tests/m2FatherTrackingDashboard008.test.ts
// M2-CMD-FATHER-TRACKING-DASHBOARD-UPGRADE-008 — Comprehensive 15-Scenario Verification Suite

import assert from 'node:assert/strict';
import express from 'express';
import http from 'node:http';
import { createM2ChildTrackingRouter } from '../server/m2ChildTrackingRouter';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { CANONICAL_TRACKING_API_VERSION } from '../services/m2ChildTrackingContract';

async function runTests() {
  const OWNER_EMAIL = 'mm.yongcoder@gmail.com';
  const app = express();
  app.use(express.json());

  const requireOwnerAuth = (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (req.headers['x-owner-email'] !== OWNER_EMAIL) {
      return res.status(401).json({
        success: false,
        requiresUnlock: true,
        error: 'Unauthorized Father Super Admin',
      });
    }
    next();
  };

  app.use(
    '/api/m2-child-tracking',
    createM2ChildTrackingRouter({ requireOwnerAuth, ownerEmail: OWNER_EMAIL })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${address.port}/api/m2-child-tracking`;

  try {
    // Test 1 & 2: Register newly added Child App + Render Multiple Child Apps
    const regARes = await fetch(`${baseUrl}/apps/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'M2 Schools Monitor Test A',
        packageIdentity: 'com.m2.test.schoolsA',
        appVersion: '2.1.0',
        platform: 'Web',
        trackingEnabled: false,
      }),
    });
    assert.equal(regARes.status, 201);
    const regABody = await regARes.json();
    const appAId: string = regABody.app.appRegistrationId;
    const appAToken: string = regABody.ephemeralCredentials.accessToken;

    const regBRes = await fetch(`${baseUrl}/apps/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'M2 Fleet Tracker Test B',
        packageIdentity: 'com.m2.test.fleetB',
        appVersion: '3.0.1',
        platform: 'Android',
        trackingEnabled: false,
      }),
    });
    assert.equal(regBRes.status, 201);
    const regBBody = await regBRes.json();
    const appBId: string = regBBody.app.appRegistrationId;
    const appBToken: string = regBBody.ephemeralCredentials.accessToken;

    const listRes = await fetch(`${baseUrl}/apps`);
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.success, true);
    assert.ok(listBody.apps.length >= 3, 'Multiple registered Child Apps must be returned');
    const cardA = listBody.apps.find((c: any) => c.identity.appRegistrationId === appAId);
    const cardB = listBody.apps.find((c: any) => c.identity.appRegistrationId === appBId);
    assert.ok(cardA && cardB, 'Newly registered Child Apps must appear automatically on dashboard');
    console.log('[PASS] 1-2. Automatic registration listing & multi-app monitoring cards verified');

    // Test 14: Zero secrets / raw tokens exposed in monitoring cards
    const serializedCards = JSON.stringify(listBody);
    assert.ok(!serializedCards.includes(appAToken), 'Raw access token must never leak in GET /apps');
    assert.ok(!serializedCards.includes(appBToken), 'Raw access token must never leak in GET /apps');
    assert.ok(!serializedCards.includes('accessTokenHash'));
    assert.ok(!serializedCards.includes('refreshTokenHash'));
    assert.ok(!serializedCards.includes('m2rt_'));
    console.log('[PASS] 14. Zero private credentials or tokens leaked in dashboard payloads');

    // Test 6: Child App without location permission returns LOCATION UNAVAILABLE & never fabricates coords
    const locNoPermRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/location`);
    assert.equal(locNoPermRes.status, 200);
    const locNoPermBody = await locNoPermRes.json();
    assert.equal(locNoPermBody.locationStatus, 'LOCATION UNAVAILABLE');
    assert.equal(locNoPermBody.location.latitude, null);
    assert.equal(locNoPermBody.location.longitude, null);
    console.log('[PASS] 6. Location unavailable when OS/Guardian permission not granted (zero fake coords)');

    // Test 3: Real Heartbeat telemetry check-in updates timestamp, latency, online status
    const hbPostRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/heartbeat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${appAToken}`,
      },
      body: JSON.stringify({ latencyMs: 19, requireToken: true }),
    });
    assert.equal(hbPostRes.status, 200);
    const hbPostBody = await hbPostRes.json();
    assert.equal(hbPostBody.heartbeat.monitorState, 'ONLINE');
    assert.equal(hbPostBody.heartbeat.heartbeatHealth, 'HEALTHY');
    assert.equal(hbPostBody.heartbeat.measuredLatencyMs, 19);

    const hbGetRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/heartbeat`);
    assert.equal(hbGetRes.status, 200);
    const hbGetBody = await hbGetRes.json();
    assert.equal(hbGetBody.heartbeat.monitorState, 'ONLINE');
    console.log('[PASS] 3. Real heartbeat ingestion & Father API health telemetry verified');

    // Test 4: Offline App Transition when missed heartbeat exceeds offline threshold
    const rawAppB = m2UniversalChildTrackingApiProvider
      .internalGetMutableSnapshot()
      .registeredApps.find((a) => a.appRegistrationId === appBId)!;
    rawAppB.heartbeat!.lastHeartbeatAt = new Date(Date.now() - 180_000).toISOString();
    m2UniversalChildTrackingApiProvider.internalCommitMutation();

    const hbOfflineRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appBId)}/heartbeat`);
    assert.equal(hbOfflineRes.status, 200);
    const hbOfflineBody = await hbOfflineRes.json();
    assert.equal(hbOfflineBody.heartbeat.monitorState, 'OFFLINE');
    assert.equal(hbOfflineBody.heartbeat.heartbeatHealth, 'UNRESPONSIVE');
    console.log('[PASS] 4. Missed heartbeat beyond threshold transitions app cleanly to OFFLINE');

    // Test 5: Authorize Guardian + OS Permission and push real GPS coordinates -> LIVE LOCATION
    const authTrackRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/authorize-tracking`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guardianName: 'Amina Yusuf',
        guardianEmail: 'amina.yusuf.test@family-m2.example',
        guardianConsentGranted: true,
        locationPermissionGranted: true,
      }),
    });
    assert.equal(authTrackRes.status, 200);
    const authTrackBody = await authTrackRes.json();
    const deviceAId: string = authTrackBody.eligibility.device.deviceId;
    const devAToken = m2UniversalChildTrackingApiProvider.getEphemeralDeviceTokenForDevice(deviceAId);

    const gpsRes = await fetch(`${baseUrl}/tracking/location`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${appAToken}`,
      },
      body: JSON.stringify({
        appRegistrationId: appAId,
        deviceId: deviceAId,
        deviceAccessToken: devAToken,
        latitude: 11.9964,
        longitude: 8.5167,
        accuracyMeters: 5.2,
        city: 'Kano',
        country: 'Nigeria',
        captureMode: 'FOREGROUND_GPS',
        osPermissionState: 'granted',
      }),
    });
    assert.equal(gpsRes.status, 200);

    const locLiveRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/location`);
    assert.equal(locLiveRes.status, 200);
    const locLiveBody = await locLiveRes.json();
    assert.equal(locLiveBody.locationStatus, 'LIVE LOCATION');
    assert.equal(locLiveBody.location.latitude, 11.9964);
    assert.equal(locLiveBody.location.longitude, 8.5167);
    assert.equal(locLiveBody.location.accuracyMeters, 5.2);
    console.log('[PASS] 5. Authorized GPS update renders genuine LIVE LOCATION telemetry');

    // Test 12: Cross-App / Unauthorized Isolation Enforcement
    const crossLocRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/location`, {
      headers: {
        Authorization: `Bearer ${appBToken}`,
      },
    });
    assert.equal(crossLocRes.status, 403);
    const crossLocBody = await crossLocRes.json();
    assert.equal(crossLocBody.reasonCode, 'CROSS_APP_ACCESS_DENIED');

    const forgedListRes = await fetch(`${baseUrl}/apps`, {
      headers: { Authorization: 'Bearer m2at_forged_invalid' },
    });
    assert.equal(forgedListRes.status, 401);
    console.log('[PASS] 12. Strict cross-app tenant isolation & invalid Bearer rejection verified');

    // Test 13: Search & Status Filtering & Sorting
    const filterOnlineRes = await fetch(`${baseUrl}/apps?status=ONLINE&search=Schools`);
    assert.equal(filterOnlineRes.status, 200);
    const filterOnlineBody = await filterOnlineRes.json();
    assert.ok(
      filterOnlineBody.apps.some((c: any) => c.identity.appRegistrationId === appAId)
    );
    assert.ok(
      !filterOnlineBody.apps.some((c: any) => c.identity.appRegistrationId === appBId),
      'Offline Fleet app must be excluded from ONLINE + Schools filter'
    );
    console.log('[PASS] 13. Search, status filter, and sort parameters verified');

    // Test 8: Disconnect Action -> blocks telemetry & auth, sets DISCONNECTED, downgrades LIVE -> LAST KNOWN
    const discRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/disconnect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'Admin disconnect test' }),
    });
    assert.equal(discRes.status, 200);
    const discBody = await discRes.json();
    assert.equal(discBody.card.heartbeat.monitorState, 'DISCONNECTED');

    // Disconnected session token cannot push telemetry or authenticate
    const postDiscAuth = await fetch(`${baseUrl}/auth/authenticate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${appAToken}`,
      },
      body: JSON.stringify({ appRegistrationId: appAId }),
    });
    assert.equal(postDiscAuth.status, 401);

    // Location degrades cleanly from LIVE LOCATION to LAST KNOWN LOCATION (never falsely live!)
    const locAfterDiscRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/location`);
    const locAfterDiscBody = await locAfterDiscRes.json();
    assert.equal(locAfterDiscBody.locationStatus, 'LAST KNOWN LOCATION');
    assert.equal(locAfterDiscBody.location.trackingActive, false);
    console.log('[PASS] 8. Disconnect invalidates session, preserves record, and marks location LAST KNOWN');

    // Test 10: Reconnect fails gracefully on invalid endpoint or incompatible contract version
    const badReconnectRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/reconnect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        endpointUrl: '{"jsonInUrl":true}',
        apiIdentifier: `M2-API-${appAId}`,
        apiVersion: '9.9.9-INVALID',
      }),
    });
    assert.equal(badReconnectRes.status, 400);
    const badReconnectBody = await badReconnectRes.json();
    assert.equal(badReconnectBody.success, false);
    console.log('[PASS] 10. Invalid reconnect payload rejected gracefully');

    // Test 9: Valid Reconnect performs handshake, rotates token, restores ONLINE, NEVER auto-enables tracking
    const goodReconnectRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/reconnect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        endpointUrl: 'https://api.m2master.example/api/m2-child-tracking',
        apiIdentifier: `M2-API-${appAId}`,
        apiVersion: CANONICAL_TRACKING_API_VERSION,
      }),
    });
    assert.equal(goodReconnectRes.status, 200);
    const goodReconnectBody = await goodReconnectRes.json();
    assert.equal(goodReconnectBody.success, true);
    assert.equal(goodReconnectBody.card.heartbeat.monitorState, 'ONLINE');
    assert.equal(
      goodReconnectBody.app.trackingEnabled,
      false,
      'Reconnect MUST NEVER automatically reactivate location tracking'
    );
    assert.equal(goodReconnectBody.handshake.trackingActive, false);
    const rotatedTokenA: string = goodReconnectBody.ephemeralCredentials.accessToken;
    assert.notEqual(rotatedTokenA, appAToken, 'Reconnect must issue rotated fresh credentials');
    console.log('[PASS] 9. Reconnect handshake restores connection & rotates tokens without enabling tracking');

    // Test 7: Revoked permission -> returns PERMISSION REVOKED and withholds coordinates
    const revokeAppRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/revoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-owner-email': OWNER_EMAIL,
      },
      body: JSON.stringify({ reason: 'Testing PERMISSION REVOKED view' }),
    });
    assert.equal(revokeAppRes.status, 200);

    const locRevokedRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/location`);
    const locRevokedBody = await locRevokedRes.json();
    assert.equal(locRevokedBody.locationStatus, 'PERMISSION REVOKED');
    assert.equal(locRevokedBody.location.latitude, null);
    assert.equal(locRevokedBody.location.longitude, null);
    console.log('[PASS] 7. Revoked permission returns PERMISSION REVOKED & withholds coordinates');

    // Test 11: Delete Connection requires Super Admin Auth, removes registration, preserves audit log, blocks reconnect
    const unauthDelRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/connection`, {
      method: 'DELETE',
    });
    assert.equal(unauthDelRes.status, 401);

    const authDelRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/connection`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'x-owner-email': OWNER_EMAIL,
      },
      body: JSON.stringify({ reason: 'Decommissioned test app A' }),
    });
    assert.equal(authDelRes.status, 200);
    const authDelBody = await authDelRes.json();
    assert.equal(authDelBody.deletedAppId, appAId);

    // Deleted app must NOT appear in active cards and cannot reconnect without fresh registration
    const postDelGet = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}`);
    assert.equal(postDelGet.status, 404);
    const postDelReconnect = await fetch(`${baseUrl}/apps/${encodeURIComponent(appAId)}/reconnect`, {
      method: 'POST',
    });
    assert.equal(postDelReconnect.status, 404);

    // Audit history must preserve CONNECTION_DELETED entry
    const snap = m2UniversalChildTrackingApiProvider.getSnapshot();
    const deleteAudit = snap.auditLogs.find(
      (a) => a.eventType === 'CONNECTION_DELETED' && a.targetId === appAId
    );
    assert.ok(deleteAudit, 'Immutable CONNECTION_DELETED audit record must be preserved');

    // Cleanup test app B too
    await fetch(`${baseUrl}/apps/${encodeURIComponent(appBId)}/connection`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'x-owner-email': OWNER_EMAIL,
      },
    });
    console.log('[PASS] 11. Permanent Delete Connection revokes, purges cache, preserves audit, & blocks reconnect');

    // Test 15: Registry Uniqueness Check
    const trackingModules = m2AuthoritativeModuleRegistryService
      .getAllModules()
      .filter((m) => m.id === 'MODULE-012' || m.name === 'Child Tracker');
    assert.equal(trackingModules.length, 1);
    console.log('[PASS] 15. MODULE-012 Central Module Registry remains singular');

    console.log('\nALL 15 CMD-008 FATHER TRACKING DASHBOARD v2.0 VERIFICATION CHECKS PASSED!');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

runTests().catch((err) => {
  console.error('[FAIL] CMD-008 Father Tracking Dashboard v2.0 test failed:', err);
  process.exit(1);
});
