// src/tests/m2ChildTrackingModule001.test.ts
// M2-CMD-CHILD-TRACKING-MODULE-001 (v1.0.0) Verification & Read-Only Integrity Test Suite

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';

import { M2MasterApiFoundationService } from '../server/m2MasterApiFoundationService';
import {
  createM2V1TrackRouter,
  issueChildTrackingJwt,
  MasterPushNotificationPayload,
  runGeofenceBackgroundCheckCycle,
  startGeofenceAlertBackgroundJob,
  stopGeofenceAlertBackgroundJob,
} from '../server/m2ChildTrackingRouter';
import { resetTrackingApiRateLimits } from '../services/m2UniversalChildTrackingSecurity';

async function runTests() {
  console.log('=== M2-CMD-CHILD-TRACKING-MODULE-001 (v1.0.0) TEST SUITE ===\n');

  const prevDataDir = process.env.M2_MASTER_DATA_DIR;
  const prevSigning = process.env.M2_MASTER_API_SIGNING_SECRET;
  const tempVaultDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-ctm-001-test-'));
  process.env.M2_MASTER_DATA_DIR = tempVaultDir;
  process.env.M2_MASTER_API_SIGNING_SECRET = `test_signing_secret_${crypto.randomBytes(16).toString('hex')}`;
  resetTrackingApiRateLimits();

  const foundationService = new M2MasterApiFoundationService(tempVaultDir);
  const store = foundationService.getStore();
  const pushedNotifications: MasterPushNotificationPayload[] = [];

  const ownerSessionToken = crypto.randomBytes(16).toString('hex');
  const requireOwnerAuth = (req: Request, res: Response, next: NextFunction) => {
    const sid = req.headers['x-m2-vault-session'];
    if (sid !== ownerSessionToken) {
      return res.status(401).json({ success: false, error: 'Owner auth required' });
    }
    next();
  };

  const app = express();
  app.use(express.json());
  app.use(
    '/api/v1/track',
    createM2V1TrackRouter({
      requireOwnerAuth,
      ownerEmail: 'mm.yongcoder@gmail.com',
      service: foundationService,
      pushMasterNotification: (n) => {
        pushedNotifications.unshift(n);
      },
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  assert(addr && typeof addr !== 'string');
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    const childId = 'CHILD-AMINA-01';
    const parentId = 'PARENT-GARBA-01';
    const otherChildId = 'CHILD-OTHER-99';

    // 1. Unauthenticated / invalid / tampered JWT rejected with 401
    const noJwtRes = await fetch(`${baseUrl}/api/v1/track/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ latitude: 12.0, longitude: 8.5, battery_level: 88 }),
    });
    assert.equal(noJwtRes.status, 401, 'Missing JWT must return 401');

    const forgedJwt = `${issueChildTrackingJwt({ child_id: childId, parent_id: parentId }).token.slice(0, -4)}AAAA`;
    const badJwtRes = await fetch(`${baseUrl}/api/v1/track/history/${childId}`, {
      headers: { Authorization: `Bearer ${forgedJwt}` },
    });
    assert.equal(badJwtRes.status, 401, 'Tampered JWT signature must return 401');
    console.log('✓ PASS [1]: Strict HS256 JWT authentication rejects missing & tampered tokens');

    // 2. Reject token issuance without valid parent_id & issue valid JWT when authenticated
    const missingParentTokenRes = await fetch(`${baseUrl}/api/v1/track/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-m2-vault-session': ownerSessionToken,
      },
      body: JSON.stringify({ child_id: childId, parent_id: '' }),
    });
    assert.equal(missingParentTokenRes.status, 400, 'Missing parent_id must be rejected');

    const tokenRes = await fetch(`${baseUrl}/api/v1/track/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-m2-vault-session': ownerSessionToken,
      },
      body: JSON.stringify({ child_id: childId, parent_id: parentId, role: 'CHILD_DEVICE' }),
    });
    assert.equal(tokenRes.status, 201);
    const tokenJson = await tokenRes.json();
    const jwt = tokenJson.jwt as string;
    assert(jwt && jwt.split('.').length === 3, 'Signed HS256 JWT issued');
    console.log('✓ PASS [2]: Validated child_id <-> parent_id linkage and issued HS256 JWT');

    // 3. Configure Geofence Safe Zone in geofence_zones (Kano home perimeter)
    const gfRes = await fetch(`${baseUrl}/api/v1/track/geofence`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify({
        name: 'Gida Safe Zone',
        center_latitude: 12.0022,
        center_longitude: 8.592,
        radius_meters: 300,
      }),
    });
    assert.equal(gfRes.status, 201);
    const gfJson = await gfRes.json();
    assert.equal(gfJson.zone.child_id, childId);
    assert.equal(gfJson.zone.parent_id, parentId);
    console.log('✓ PASS [3]: geofence_zones safe boundary configured cleanly');

    // 4. POST /api/v1/track/update inside safe zone -> verify AES-256-GCM encryption at rest
    const insideLat = 12.0025;
    const insideLng = 8.5923;
    const updateInsideRes = await fetch(`${baseUrl}/api/v1/track/update`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify({
        latitude: insideLat,
        longitude: insideLng,
        battery_level: 84,
      }),
    });
    assert.equal(updateInsideRes.status, 201);
    const updateInsideJson = await updateInsideRes.json();
    assert.equal(updateInsideJson.encryptedAtRest, true);
    assert.equal(updateInsideJson.geofenceStatus, 'INSIDE_SAFE_ZONE');
    assert.equal(updateInsideJson.battery_level, 84);

    // Inspect raw stored child_tracking rows -> coordinates MUST be AES-256-GCM encrypted
    const rawRows = store.listRawEncryptedChildTracking(childId);
    assert.equal(rawRows.length, 1);
    assert(rawRows[0].latitude.startsWith('enc:m2gps:v1:'), 'latitude must be encrypted at rest');
    assert(rawRows[0].longitude.startsWith('enc:m2gps:v1:'), 'longitude must be encrypted at rest');
    assert.equal(rawRows[0].latitude.includes('12.0025'), false);

    // Inspect raw vault file on disk -> must never contain plaintext coordinates
    const diskVault = fs.readFileSync(
      path.join(tempVaultDir, 'm2_master_api_store.aes256gcm.json'),
      'utf8'
    );
    assert.equal(diskVault.includes('12.0025'), false);
    assert.equal(diskVault.includes('8.5923'), false);
    console.log('✓ PASS [4]: POST /api/v1/track/update stores AES-256-GCM encrypted GPS coordinates in child_tracking');

    // 5. Cross-child isolation + GET /api/v1/track/history/:child_id authorized decryption
    const crossChildHistory = await fetch(`${baseUrl}/api/v1/track/history/${otherChildId}`, {
      headers: { Authorization: `Bearer ${jwt}` },
    });
    assert.equal(crossChildHistory.status, 403, 'Cross-child history access must return 403');

    const historyRes = await fetch(`${baseUrl}/api/v1/track/history/${childId}?days=7`, {
      headers: { Authorization: `Bearer ${jwt}` },
    });
    assert.equal(historyRes.status, 200);
    const historyJson = await historyRes.json();
    assert.equal(historyJson.count, 1);
    assert.equal(historyJson.history[0].latitude, insideLat);
    assert.equal(historyJson.history[0].longitude, insideLng);
    assert.equal(historyJson.history[0].battery_level, 84);
    console.log('✓ PASS [5]: GET /api/v1/track/history/:child_id decrypts coordinates & blocks cross-child access');

    // 6. Outside safe zone -> Geofence Breach alert via Background Job & M2 Notification Gateway
    const outsideLat = 12.05; // ~5.3 km away from safe zone center
    const outsideLng = 8.64;
    const updateOutsideRes = await fetch(`${baseUrl}/api/v1/track/update`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify({
        latitude: outsideLat,
        longitude: outsideLng,
        battery_level: 62,
      }),
    });
    assert.equal(updateOutsideRes.status, 201);
    const outsideJson = await updateOutsideRes.json();
    assert.equal(outsideJson.geofenceStatus, 'OUTSIDE_SAFE_ZONE');
    assert.equal(outsideJson.geofenceAlertDispatched, true);
    assert(
      pushedNotifications.some(
        (n) => n.channel === 'GEOFENCE_ALERT' && n.parent_id === parentId && n.child_id === childId
      ),
      'Geofence breach alert pushed to parent_id via M2 Master notification gateway'
    );

    // Run background job cycle explicitly twice -> must NOT insert duplicate breach logs
    const bgCycle1 = runGeofenceBackgroundCheckCycle({
      store,
      pushMasterNotification: (n) => pushedNotifications.unshift(n),
    });
    assert.equal(bgCycle1.breachesDetected, 1);
    assert.equal(bgCycle1.alertsDispatched, 0, 'Dedupe prevents duplicate alerts for same track point');

    const jobStart = startGeofenceAlertBackgroundJob({
      intervalMs: 60000,
      service: foundationService,
      pushMasterNotification: (n) => pushedNotifications.unshift(n),
    });
    assert.equal(jobStart.started, true);
    const secondStart = startGeofenceAlertBackgroundJob({ intervalMs: 60000 });
    assert.equal(secondStart.started, false, 'Background job must be singleton');
    console.log('✓ PASS [6]: Geofence background monitor evaluates safe zone & deduplicates alerts cleanly');

    // 7. POST /api/v1/track/sos -> Instant Push Notification to parent_id
    const sosRes = await fetch(`${baseUrl}/api/v1/track/sos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify({
        latitude: outsideLat,
        longitude: outsideLng,
        battery_level: 61,
        message: 'Child pressed SOS button',
      }),
    });
    assert.equal(sosRes.status, 201);
    const sosJson = await sosRes.json();
    assert.equal(sosJson.alertSent, true);
    assert.equal(sosJson.parent_id, parentId);
    assert(
      pushedNotifications.some(
        (n) => n.id === sosJson.notificationId && n.channel === 'SOS_PUSH' && n.parent_id === parentId
      ),
      'Instant SOS push notification dispatched to parent_id'
    );
    console.log('✓ PASS [7]: POST /api/v1/track/sos sends instant push notification to parent_id');

    // 8. Read-Only Verification checks (parent link, coordinate encryption, zero duplicate logs)
    const verifyRes = await fetch(`${baseUrl}/api/v1/track/verify`, {
      headers: { Authorization: `Bearer ${jwt}` },
    });
    assert.equal(verifyRes.status, 200);
    const verifyJson = await verifyRes.json();
    assert.equal(verifyJson.success, true);
    assert.equal(verifyJson.verification.allChildrenLinkedToValidParent, true);
    assert.equal(verifyJson.verification.coordinatesEncryptedAtRest, true);
    assert.equal(verifyJson.verification.zeroDuplicatesInUserTrackingLogs, true);
    assert.equal(verifyJson.verification.userTrackingLogsDuplicatesCount, 0);
    assert.equal(verifyJson.geofenceBackgroundJob.active, true);
    console.log('✓ PASS [8]: Read-Only Verification passed (valid parent_id, encrypted GPS, 0 duplicate logs)');

    console.log('\n🎉 ALL M2-CMD-CHILD-TRACKING-MODULE-001 VERIFICATION TESTS PASSED!');
  } finally {
    stopGeofenceAlertBackgroundJob();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    if (prevDataDir === undefined) delete process.env.M2_MASTER_DATA_DIR;
    else process.env.M2_MASTER_DATA_DIR = prevDataDir;
    if (prevSigning === undefined) delete process.env.M2_MASTER_API_SIGNING_SECRET;
    else process.env.M2_MASTER_API_SIGNING_SECRET = prevSigning;
    fs.rmSync(tempVaultDir, { recursive: true, force: true });
  }
}

runTests().catch((err) => {
  console.error('❌ M2-CMD-CHILD-TRACKING-MODULE-001 TEST FAILED:', err);
  process.exit(1);
});
