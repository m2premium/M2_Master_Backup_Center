// src/tests/m2DualAppRegistration.test.ts
// Verification suite for Dual App Registration System (Manual + JSON Import)
// Covers all 12 required scenarios through the authoritative Express router & engine.

import assert from 'node:assert/strict';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';
import { createM2ChildTrackingRouter } from '../server/m2ChildTrackingRouter';
import { M2FatherTrackerAccessService } from '../server/m2FatherTrackerAccessService';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider';

async function runTests() {
  const OWNER_EMAIL = 'm2.owner@example.com';
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  const requireOwnerAuth = (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (req.headers['x-owner-email'] !== OWNER_EMAIL) {
      return res.status(401).json({
        success: false,
        requiresUnlock: true,
        error: 'Unauthorized Owner Admin',
      });
    }
    next();
  };

  const isolatedAccess = new M2FatherTrackerAccessService({
    credentialFilePath: path.join(os.tmpdir(), `m2-dual-test-none-${Date.now()}.json`),
    runtimeFilePath: path.join(os.tmpdir(), `m2-dual-test-rt-${Date.now()}.json`),
    persistToDisk: false,
  });
  app.use(
    '/api/m2-child-tracking',
    createM2ChildTrackingRouter({
      requireOwnerAuth,
      ownerEmail: OWNER_EMAIL,
      accessService: isolatedAccess,
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${address.port}/api/m2-child-tracking`;

  const createdAppIds: string[] = [];

  try {
    // 1. Manual single-app registration
    const manualRes = await fetch(`${baseUrl}/registration/manual`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'M2 Dual Manual Test App',
        packageId: 'com.m2.dual.manual.one',
        platform: 'Android',
        category: 'Education',
        environment: 'production',
        owner: 'M2 Platform Ops',
        heartbeatInterval: 45,
        globalCommProtocol: 'WSS_SECURE',
        globalCommCapabilities: ['HEARTBEAT', 'TELEMETRY', 'REALTIME_SYNC'],
        satelliteLatitude: 37.7749,
        satelliteLongitude: -122.4194,
      }),
    });
    assert.equal(manualRes.status, 201);
    assert.equal(manualRes.headers.get('cache-control'), 'no-store');
    const manualBody = await manualRes.json();
    assert.equal(manualBody.success, true);
    assert.ok(manualBody.app.appRegistrationId.startsWith('M2-'));
    assert.equal(manualBody.app.registrationSource, 'MANUAL');
    assert.equal(manualBody.app.category, 'Education');
    assert.equal(manualBody.app.owner, 'M2 Platform Ops');
    assert.equal(manualBody.app.environment, 'production');
    assert.equal(manualBody.app.satelliteMetadata.status, 'CONFIGURED');
    assert.equal(manualBody.app.satelliteMetadata.latitude, 37.7749);
    assert.equal(manualBody.app.satelliteMetadata.longitude, -122.4194);
    createdAppIds.push(manualBody.app.appRegistrationId);
    console.log('[PASS] 1. Manual single-app registration');

    // 9. API Connector generation & zero plaintext token persistence
    const connector = manualBody.connector;
    assert.ok(connector);
    assert.equal(connector.appRegistrationId, manualBody.app.appRegistrationId);
    assert.ok(connector.apiBaseEndpoint.includes('/api/m2-child-tracking'));
    assert.ok(typeof connector.oneTimeAccessToken === 'string' && connector.oneTimeAccessToken.startsWith('m2ot_'));
    assert.ok(connector.jsonConfig.includes(manualBody.app.appRegistrationId));
    assert.ok(connector.javascriptSnippet.includes('oneTimeAccessToken'));
    assert.ok(connector.typescriptSnippet.includes('interface'));

    const storedSnapshotStr = JSON.stringify(m2UniversalChildTrackingApiProvider.getSnapshot());
    assert.ok(
      !storedSnapshotStr.includes(connector.oneTimeAccessToken),
      'Plaintext one-time token must NEVER be persisted in snapshot'
    );
    assert.ok(manualBody.app.apiConnector.oneTimeTokenHashSha256.length === 64);
    console.log('[PASS] 9. API Connector generation & hashed-only token persistence');

    // 11. Global Communication integration check
    assert.equal(manualBody.app.globalComm.protocol, 'WSS_SECURE');
    assert.deepEqual(manualBody.app.globalComm.capabilities, [
      'heartbeat',
      'telemetry',
      'realtime_sync',
    ]);
    assert.ok(manualBody.app.globalComm.channelId.includes(manualBody.app.appRegistrationId));
    assert.equal(manualBody.app.globalComm.status, 'CONFIGURED');

    // 10. Authenticated Child App pairing, replay protection, package mismatch, revocation & rotation
    const badPkgPair = await fetch(`${baseUrl}/registration/pair`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appId: manualBody.app.appRegistrationId,
        packageId: 'com.m2.wrong.package',
        oneTimeAccessToken: connector.oneTimeAccessToken,
      }),
    });
    assert.equal(badPkgPair.status, 403);

    const badTokenPair = await fetch(`${baseUrl}/registration/pair`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appId: manualBody.app.appRegistrationId,
        packageId: 'com.m2.dual.manual.one',
        oneTimeAccessToken: 'm2ot_000000000000000000000000000000000000000000000000',
      }),
    });
    assert.equal(badTokenPair.status, 401);

    const goodPair = await fetch(`${baseUrl}/registration/pair`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appId: manualBody.app.appRegistrationId,
        packageId: 'com.m2.dual.manual.one',
        oneTimeAccessToken: connector.oneTimeAccessToken,
        deviceId: 'DEV-DUAL-001',
      }),
    });
    assert.equal(goodPair.status, 200);
    assert.equal(goodPair.headers.get('cache-control'), 'no-store');
    const goodPairBody = await goodPair.json();
    assert.equal(goodPairBody.success, true);
    assert.ok(goodPairBody.pairedAt);
    assert.equal(goodPairBody.globalComm?.status, 'ACTIVE');
    assert.ok(goodPairBody.sessionAccessToken);

    // Replay must be rejected
    const replayPair = await fetch(`${baseUrl}/registration/pair`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appId: manualBody.app.appRegistrationId,
        packageId: 'com.m2.dual.manual.one',
        oneTimeAccessToken: connector.oneTimeAccessToken,
      }),
    });
    assert.equal(replayPair.status, 409);

    // Rotation requires Owner Auth
    const unauthRotate = await fetch(
      `${baseUrl}/registration/${encodeURIComponent(manualBody.app.appRegistrationId)}/connector/rotate`,
      { method: 'POST' }
    );
    assert.equal(unauthRotate.status, 401);

    const rotateRes = await fetch(
      `${baseUrl}/registration/${encodeURIComponent(manualBody.app.appRegistrationId)}/connector/rotate`,
      {
        method: 'POST',
        headers: { 'x-owner-email': OWNER_EMAIL },
      }
    );
    assert.equal(rotateRes.status, 200);
    const rotateBody = await rotateRes.json();
    assert.equal(rotateBody.success, true);
    assert.notEqual(rotateBody.connector.oneTimeAccessToken, connector.oneTimeAccessToken);

    // Revoke immediately blocks pairing with rotated token
    const revokeRes = await fetch(
      `${baseUrl}/registration/${encodeURIComponent(manualBody.app.appRegistrationId)}/connector/revoke`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-owner-email': OWNER_EMAIL },
        body: JSON.stringify({ reason: 'Test revocation' }),
      }
    );
    assert.equal(revokeRes.status, 200);
    const revokedPair = await fetch(`${baseUrl}/registration/pair`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appId: manualBody.app.appRegistrationId,
        packageId: 'com.m2.dual.manual.one',
        oneTimeAccessToken: rotateBody.connector.oneTimeAccessToken,
      }),
    });
    assert.equal(revokedPair.status, 401);
    console.log('[PASS] 10-11. Child App pairing, replay/mismatch checks, rotation, revocation & Global Comm');

    // 2. Single-app JSON import
    const singleJsonRes = await fetch(`${baseUrl}/registration/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: 'single-app.json',
        rawJson: JSON.stringify({
          appId: 'M2-DUAL-JSON-SINGLE',
          appName: 'M2 Dual JSON Single App',
          packageId: 'com.m2.dual.json.single',
          platform: 'iOS',
          category: 'Family Safety',
          environment: 'staging',
          owner: 'Mobile QA',
          heartbeatInterval: 60,
          globalCommProtocol: 'HTTPS_REST',
          globalCommCapabilities: ['HEARTBEAT', 'ALERTING'],
          satelliteLatitude: 51.5074,
          satelliteLongitude: -0.1278,
        }),
      }),
    });
    assert.equal(singleJsonRes.status, 201);
    const singleJsonBody = await singleJsonRes.json();
    assert.equal(singleJsonBody.success, true);
    assert.equal(singleJsonBody.batch.registeredRecords, 1);
    const singleJsonId = singleJsonBody.batch.results[0].appRegistrationId as string;
    assert.ok(singleJsonId && singleJsonId.startsWith('M2-CA-'));
    assert.notEqual(singleJsonId, 'M2-DUAL-JSON-SINGLE');
    createdAppIds.push(singleJsonId);
    console.log('[PASS] 2. Single-app JSON import (Master-assigned M2-CA-* ID)');

    // 3. Bulk JSON import (valid + invalid + duplicate mix)
    const bulkRes = await fetch(`${baseUrl}/registration/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: 'bulk-mix.json',
        rawJson: JSON.stringify([
          {
            appId: 'M2-DUAL-BULK-001',
            appName: 'M2 Bulk Valid Alpha',
            packageId: 'com.m2.dual.bulk.alpha',
            platform: 'Web',
            category: 'Analytics',
            environment: 'development',
            owner: 'Core Eng',
            heartbeatInterval: 30,
            globalCommProtocol: 'TLS1.3_ZTR',
            globalCommCapabilities: ['HEARTBEAT', 'TELEMETRY'],
            satelliteLatitude: 40.7128,
            satelliteLongitude: -74.006,
          },
          {
            appId: 'M2-DUAL-BULK-002',
            appName: 'M2 Bulk Valid Beta',
            packageId: 'com.m2.dual.bulk.beta',
            platform: 'PWA',
            category: 'Operations',
            environment: 'production',
            owner: 'Ops Team',
            heartbeatInterval: 30,
            globalCommProtocol: 'MQTT_TLS',
            globalCommCapabilities: ['HEARTBEAT'],
          },
          {
            // Invalid: missing packageId & invalid coords
            appName: 'Broken Bulk Record',
            platform: 'Android',
            satelliteLatitude: 120,
            satelliteLongitude: -200,
          },
          {
            // Duplicate of existing single JSON import
            appId: 'M2-DUAL-JSON-SINGLE',
            appName: 'Dup Existing App',
            packageId: 'com.m2.dual.json.single',
            platform: 'iOS',
            category: 'Family Safety',
            environment: 'staging',
            owner: 'Mobile QA',
            heartbeatInterval: 60,
            globalCommProtocol: 'HTTPS_REST',
            globalCommCapabilities: ['HEARTBEAT'],
          },
          {
            // Intra-batch duplicate of Bulk Alpha
            appId: 'M2-DUAL-BULK-001',
            appName: 'Intra-batch Dup',
            packageId: 'com.m2.dual.bulk.alpha',
            platform: 'Web',
            category: 'Analytics',
            environment: 'development',
            owner: 'Core Eng',
            heartbeatInterval: 30,
            globalCommProtocol: 'TLS1.3_ZTR',
            globalCommCapabilities: ['HEARTBEAT'],
          },
        ]),
      }),
    });
    assert.equal(bulkRes.status, 201);
    const bulkBody = await bulkRes.json();
    assert.equal(bulkBody.batch.totalRecords, 5);
    assert.equal(bulkBody.batch.registeredRecords, 2);
    assert.equal(bulkBody.batch.invalidRecords, 1);
    assert.equal(bulkBody.batch.duplicateRecords, 2);
    assert.equal(bulkBody.connectors.length, 2);
    const registeredBulkIds = bulkBody.batch.results
      .filter((r: any) => r.status === 'REGISTERED' && r.appRegistrationId)
      .map((r: any) => r.appRegistrationId as string);
    assert.equal(registeredBulkIds.length, 2);
    createdAppIds.push(...registeredBulkIds);
    console.log('[PASS] 3. Bulk JSON import (independent processing + invalid/duplicate skip)');

    // 4. Invalid JSON syntax
    const badSyntaxRes = await fetch(`${baseUrl}/registration/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rawJson: '{ invalid json: [1, 2' }),
    });
    assert.equal(badSyntaxRes.status, 400);
    const badSyntaxBody = await badSyntaxRes.json();
    assert.equal(badSyntaxBody.success, false);
    assert.equal(badSyntaxBody.report.syntaxValid, false);

    const badSyntaxImport = await fetch(`${baseUrl}/registration/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rawJson: '{ invalid json' }),
    });
    assert.equal(badSyntaxImport.status, 400);
    console.log('[PASS] 4. Invalid JSON syntax rejected cleanly');

    // 5. Missing required fields
    const missingFieldsRes = await fetch(`${baseUrl}/registration/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rawJson: JSON.stringify({ appName: '' }) }),
    });
    assert.equal(missingFieldsRes.status, 200);
    const missingBody = await missingFieldsRes.json();
    assert.equal(missingBody.report.invalidRecords, 1);
    assert.ok(missingBody.report.records[0].errors.length >= 2);
    console.log('[PASS] 5. Missing required fields detected');

    // 6. Duplicate App ID
    const dupAppIdRes = await fetch(`${baseUrl}/registration/manual`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appId: singleJsonId,
        appName: 'Dup ID Test',
        packageId: 'com.m2.dual.unique.pkg1',
        platform: 'Android',
        category: 'Other',
        environment: 'development',
        owner: 'Test',
        heartbeatInterval: 30,
        globalCommProtocol: 'HTTPS_REST',
        globalCommCapabilities: ['HEARTBEAT'],
      }),
    });
    assert.equal(dupAppIdRes.status, 409);
    const dupAppIdBody = await dupAppIdRes.json();
    assert.equal(dupAppIdBody.isDuplicate, true);
    console.log('[PASS] 6. Duplicate App ID blocked');

    // 7. Duplicate Package ID
    const dupPkgRes = await fetch(`${baseUrl}/registration/manual`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'Dup Pkg Test',
        packageId: 'com.m2.dual.manual.one',
        platform: 'Android',
        category: 'Other',
        environment: 'development',
        owner: 'Test',
        heartbeatInterval: 30,
        globalCommProtocol: 'HTTPS_REST',
        globalCommCapabilities: ['HEARTBEAT'],
      }),
    });
    assert.equal(dupPkgRes.status, 409);
    const dupPkgBody = await dupPkgRes.json();
    assert.equal(dupPkgBody.isDuplicate, true);
    console.log('[PASS] 7. Duplicate Package ID blocked');

    // 8. Invalid satellite coordinates (out of bounds & unpaired latitude)
    const badCoordRes = await fetch(`${baseUrl}/registration/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rawJson: JSON.stringify([
          {
            appName: 'Bad Lat',
            packageId: 'com.m2.dual.badcoord.one',
            platform: 'Android',
            satelliteLatitude: 95.5,
            satelliteLongitude: 10.0,
          },
          {
            appName: 'Bad Lng',
            packageId: 'com.m2.dual.badcoord.two',
            platform: 'Android',
            satelliteLatitude: 10.0,
            satelliteLongitude: -195.0,
          },
          {
            appName: 'Unpaired Lat',
            packageId: 'com.m2.dual.badcoord.three',
            platform: 'Android',
            satelliteLatitude: 10.0,
          },
        ]),
      }),
    });
    assert.equal(badCoordRes.status, 200);
    const badCoordBody = await badCoordRes.json();
    assert.equal(badCoordBody.report.invalidRecords, 3);
    console.log('[PASS] 8. Invalid & unpaired satellite coordinates rejected');

    // 12. Existing Tracker Dashboard compatibility & summary KPIs + history audit trail
    const appsRes = await fetch(`${baseUrl}/apps`);
    assert.equal(appsRes.status, 200);
    const appsBody = await appsRes.json();
    assert.equal(appsBody.success, true);
    assert.ok(appsBody.summary.manualRegistrations >= 1);
    assert.ok(appsBody.summary.jsonRegistrations >= 3);
    assert.ok(typeof appsBody.summary.activeApps === 'number');
    assert.ok(typeof appsBody.summary.inactiveApps === 'number');
    assert.ok(typeof appsBody.summary.connectedApps === 'number');
    assert.ok(appsBody.summary.satelliteConfiguredApps >= 3);
    assert.ok(appsBody.summary.connectorActiveApps >= 3);

    const jsonCard = appsBody.apps.find(
      (c: any) => c.identity.appRegistrationId === singleJsonId
    );
    assert.ok(jsonCard);
    assert.equal(jsonCard.identity.registrationSource, 'JSON_IMPORT');
    assert.equal(jsonCard.globalComm.protocol, 'HTTPS_REST');
    assert.equal(jsonCard.satellite.status, 'CONFIGURED');
    assert.equal(jsonCard.apiConnector.status, 'AWAITING_PAIRING');
    assert.ok(!JSON.stringify(appsBody).includes('oneTimeTokenHashSha256'));

    const histRes = await fetch(`${baseUrl}/registration/history`);
    assert.equal(histRes.status, 200);
    const histBody = await histRes.json();
    assert.ok(histBody.history.length >= 4);
    assert.ok(histBody.batches.length >= 2);
    console.log('[PASS] 12. Existing Tracker Dashboard compatibility, KPIs & audit history verified');

    console.log('\nALL 12 DUAL APP REGISTRATION SCENARIOS PASSED.');
  } finally {
    // Clean up test registrations from in-memory singleton
    for (const id of createdAppIds) {
      m2UniversalChildTrackingApiProvider.deleteChildAppConnectionPermanently(
        id,
        OWNER_EMAIL,
        'Cleanup after dual registration verification'
      );
    }
    server.close();
  }
}

runTests().catch((err) => {
  console.error('[FAIL] Dual App Registration Verification failed:', err);
  process.exit(1);
});
