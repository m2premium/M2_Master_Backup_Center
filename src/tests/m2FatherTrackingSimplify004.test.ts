// src/tests/m2FatherTrackingSimplify004.test.ts
// M2-CMD-FATHER-TRACKING-SIMPLIFY-004 (v4.0.0) — Phase 8 Comprehensive Verification Suite

import assert from 'node:assert/strict';
import express from 'express';
import http from 'node:http';
import { createM2ChildTrackingRouter } from '../server/m2ChildTrackingRouter';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';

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
      return res.status(401).json({ success: false, error: 'Unauthorized Father Admin' });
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
    // 1 & 2. Tracking API Generation & Copyable Configuration (Zero Private Secrets)
    const apiGenRes = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(apiGenRes.status, 200);
    const apiGenBody = await apiGenRes.json();
    assert.equal(apiGenBody.success, true);
    assert.ok(apiGenBody.api.baseUrl.includes('/api/m2-child-tracking'));
    assert.equal(apiGenBody.api.apiVersion, '4.0.0-M2FT');
    const serializedConfig = JSON.stringify(apiGenBody.api.connectionConfig);
    assert.ok(!serializedConfig.includes('MASTER_SECRET'));
    assert.ok(!serializedConfig.includes('m2rt_'));
    console.log('[PASS] 1-2. Tracking API generation & copyable zero-secret configuration');

    // 3 & 11. Child App Registration & Configuration Saving (No Duplicates on Update)
    const countBefore = m2UniversalChildTrackingApiProvider.getSnapshot().registeredApps.length;
    const regRes = await fetch(`${baseUrl}/apps/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'M2 Schools Simplified',
        packageIdentity: 'com.m2.child.schoolssimplified',
        appVersion: '1.0.0',
        platform: 'Android',
        appUrl: 'https://schools.m2-master.example',
        description: 'M2 Schools Child Tracking client',
        trackingEnabled: false,
      }),
    });
    assert.equal(regRes.status, 201);
    const regBody = await regRes.json();
    const appId = regBody.app.appRegistrationId;
    const accessToken = regBody.ephemeralCredentials.accessToken;
    assert.ok(appId);
    assert.equal(
      m2UniversalChildTrackingApiProvider.getSnapshot().registeredApps.length,
      countBefore + 1
    );

    // 4. Update Child App in place (No duplicate created)
    const updRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'M2 Schools Campus Edition',
        appVersion: '1.1.0',
        appUrl: 'https://campus.m2-master.example',
        description: 'Updated description',
      }),
    });
    assert.equal(updRes.status, 200);
    const updBody = await updRes.json();
    assert.equal(updBody.app.appName, 'M2 Schools Campus Edition');
    assert.equal(updBody.app.appVersion, '1.1.0');
    assert.equal(
      m2UniversalChildTrackingApiProvider.getSnapshot().registeredApps.length,
      countBefore + 1,
      'Updating Child App must NEVER create duplicate registrations'
    );
    console.log('[PASS] 3-4,11. Child App registration, in-place save/update & zero duplicates');

    // 5 & 6. Connect / Disconnect & Failed Connection Handling
    const disconnectFirst = await fetch(`${baseUrl}/apps/${encodeURIComponent(appId)}/disconnect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'Pre-connect state verification' }),
    });
    assert.equal(disconnectFirst.status, 200);

    const connectRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appId)}/connect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    assert.equal(connectRes.status, 200);
    const connectBody = await connectRes.json();
    assert.equal(connectBody.app.connectionStatus, 'CONNECTED');

    const failConnectRes = await fetch(`${baseUrl}/apps/M2-CA-NONEXISTENT/connect`, {
      method: 'POST',
    });
    assert.equal(failConnectRes.status, 404);
    console.log('[PASS] 5-6. Child App Connect, Disconnect & Missing App Rejection');

    // 7. Authentication validation (valid vs forged Bearer)
    const authOkRes = await fetch(`${baseUrl}/auth/authenticate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ appRegistrationId: appId }),
    });
    assert.equal(authOkRes.status, 200);

    const authBadRes = await fetch(`${baseUrl}/auth/authenticate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer forged_invalid_token',
      },
      body: JSON.stringify({ appRegistrationId: appId }),
    });
    assert.equal(authBadRes.status, 401);
    console.log('[PASS] 7. Authentication validation verified');

    // 8. Satellite Tracking MUST stay INACTIVE until all 6 prerequisites are explicitly satisfied
    const beforeAuthElig = await (
      await fetch(`${baseUrl}/apps/${encodeURIComponent(appId)}/eligibility`)
    ).json();
    assert.equal(beforeAuthElig.trackingActive, false);
    assert.equal(beforeAuthElig.checks.guardianAuthorized, false);
    assert.equal(beforeAuthElig.checks.locationPermissionGranted, false);

    // Reject activation when location permission is NOT granted
    const partialRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appId)}/authorize-tracking`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guardianName: 'Musa Danjuma',
        guardianEmail: 'musa.danjuma@family-m2.example',
        guardianConsentGranted: true,
        locationPermissionGranted: false,
      }),
    });
    assert.equal(partialRes.status, 400);

    // Succeed only when BOTH guardian consent + location permission are explicitly granted
    const fullAuthRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appId)}/authorize-tracking`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guardianName: 'Musa Danjuma',
        guardianEmail: 'musa.danjuma@family-m2.example',
        guardianConsentGranted: true,
        locationPermissionGranted: true,
      }),
    });
    assert.equal(fullAuthRes.status, 200);
    const fullAuthBody = await fullAuthRes.json();
    assert.equal(fullAuthBody.eligibility.trackingActive, true);
    assert.equal(fullAuthBody.eligibility.allSatisfied, true);
    const enrolledDeviceId = fullAuthBody.eligibility.device.deviceId;
    console.log('[PASS] 8. Strict 6-gate Satellite Tracking activation verified');

    // 12. No cross-app access
    const otherApp = m2UniversalChildTrackingApiProvider
      .getSnapshot()
      .registeredApps.find((a) => a.appRegistrationId !== appId);
    assert.ok(otherApp);
    const crossHistoryRes = await fetch(
      `${baseUrl}/tracking/history/${encodeURIComponent(enrolledDeviceId)}?actorRole=CHILD_APP&appRegistrationId=${encodeURIComponent(otherApp!.appRegistrationId)}`,
      {
        headers: {
          Authorization: `Bearer ${m2UniversalChildTrackingApiProvider.getEphemeralAccessTokenForApp(otherApp!.appRegistrationId)}`,
        },
      }
    );
    assert.equal(crossHistoryRes.status, 403);
    console.log('[PASS] 12. Strict cross-app access isolation enforced');

    // 9. Tracking Deactivation (Stop Tracking without destroying app registration)
    const stopRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appId)}/stop-tracking`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'User paused tracking' }),
    });
    assert.equal(stopRes.status, 200);
    const afterStopElig = await (
      await fetch(`${baseUrl}/apps/${encodeURIComponent(appId)}/eligibility`)
    ).json();
    assert.equal(afterStopElig.trackingActive, false);
    assert.notEqual(afterStopElig.app.status, 'REVOKED');
    console.log('[PASS] 9. Tracking deactivation verified cleanly');

    // 10. Authorization Revocation (must immediately block subsequent connections & tracking)
    const revokeRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appId)}/revoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-owner-email': OWNER_EMAIL,
      },
      body: JSON.stringify({ reason: 'Revoked during Phase 8 verification' }),
    });
    assert.equal(revokeRes.status, 200);

    const postRevokeConnect = await fetch(`${baseUrl}/apps/${encodeURIComponent(appId)}/connect`, {
      method: 'POST',
    });
    assert.equal(postRevokeConnect.status, 401);
    const postRevokeElig = await (
      await fetch(`${baseUrl}/apps/${encodeURIComponent(appId)}/eligibility`)
    ).json();
    assert.equal(postRevokeElig.trackingActive, false);
    assert.equal(postRevokeElig.app.authStatus, 'REVOKED');
    console.log('[PASS] 10. Immediate authorization revocation verified');

    // 13. Central Module Registry integrity (MODULE-012 remains singular)
    const childMods = m2AuthoritativeModuleRegistryService
      .getAllModules()
      .filter((m) => m.id === 'MODULE-012' || m.name === 'Child Tracker');
    assert.equal(childMods.length, 1);
    console.log('[PASS] 13. Central module registry integrity preserved (1 MODULE-012)');

    console.log('\nALL M2-CMD-FATHER-TRACKING-SIMPLIFY-004 (v4.0.0) VERIFICATION CHECKS PASSED!');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

runTests().catch((err) => {
  console.error('Simplified Father Tracking test failed:', err);
  process.exit(1);
});
