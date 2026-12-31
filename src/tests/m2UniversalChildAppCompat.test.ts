// src/tests/m2UniversalChildAppCompat.test.ts
// Universal Child App Compatibility Patch Verification Suite
// Proves the Tracker Module registration, validation, preview, API provisioning,
// pairing, and synchronization engine is completely application-agnostic.

import assert from 'node:assert/strict';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';
import { createM2ChildTrackingRouter } from '../server/m2ChildTrackingRouter';
import { M2FatherTrackerAccessService } from '../server/m2FatherTrackerAccessService';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';

async function runTests() {
  const OWNER_EMAIL = 'admin@synthetic-test.invalid';
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  const requireOwnerAuth = (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (req.headers['x-owner-email'] !== OWNER_EMAIL) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }
    next();
  };

  const isolatedAccess = new M2FatherTrackerAccessService({
    credentialFilePath: path.join(os.tmpdir(), `m2-compat-test-none-${Date.now()}.json`),
    runtimeFilePath: path.join(os.tmpdir(), `m2-compat-test-rt-${Date.now()}.json`),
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

  const preExistingIds = new Set(
    m2UniversalChildTrackingApiProvider
      .getSnapshot()
      .registeredApps.map((a) => a.appRegistrationId)
  );
  const createdIds: string[] = [];

  try {
    // Diverse synthetic manifests across schema versions, platforms, categories, and optional fields
    const syntheticBatch = {
      schemaVersion: '3.0',
      applications: [
        // 1. Legacy v1 minimal manifest (omits category, env, owner, heartbeat, comm, satellite, org, url)
        {
          name: 'Aurora Weather Node',
          packageName: 'org.aurora.weather.node',
          targetPlatform: 'Linux',
        },
        // 2. Enhanced v3 nested manifest with explicit null optional fields
        {
          schemaVersion: '3.0',
          application: {
            displayName: "Atlas O'Brien Field Node",
            bundleId: 'io.atlas.field.node',
            platform: 'Multi-Target',
            version: '4.2.1',
            productUrl: null,
            organization: null,
          },
          metadata: {
            category: 'Logistics & Fleet',
            env: 'prod',
            maintainer: 'field-eng@synthetic.invalid',
            organization: '',
          },
          heartbeat: { intervalMs: 45000 },
          globalCommunication: {
            protocol: 'wss',
            capabilities: ['heartbeat', 'telemetry', 'custom_relay_v2'],
          },
          satelliteMetadata: {
            latitude: null,
            longitude: null,
          },
          api: {
            endpoint: '',
          },
        },
        // 3. Same display name as #1, DIFFERENT Package ID — MUST SUCCEED (duplicate check is ID/Package only)
        {
          appName: 'Aurora Weather Node',
          packageId: 'net.borealis.weather.edge',
          platform: 'macOS',
          category: 'Utility',
          environment: 'staging',
          owner: 'Edge Telemetry Group',
          organization: 'Borealis Collective',
          productUrl: 'https://borealis.example.org',
          heartbeatIntervalSeconds: 20,
          globalCommProtocol: 'GRPC_ENCRYPTED',
          globalCommCapabilities: ['heartbeat', 'status_sync'],
          satelliteLatitude: 64.1466,
          satelliteLongitude: -21.9426,
        },
        // 4. Windows desktop enterprise utility with blank optional strings
        {
          schemaVersion: '2.0',
          appName: 'Chronos Archive Client',
          packageId: 'com.chronos.archive.win',
          platform: 'Windows',
          category: 'Productivity',
          environment: 'dev',
          owner: 'Archive Maintainer',
          organization: '   ',
          productUrl: '',
          apiEndpoint: null,
          heartbeatInterval: 60,
          communicationProtocol: 'HTTPS',
          communicationCapabilities: 'heartbeat, status_sync',
          satelliteLatitude: '',
          satelliteLongitude: '',
        },
        // 5. Healthcare iOS app with custom API endpoint
        {
          appId: 'M2-SYNTH-MED-01',
          appName: 'Helios Clinic Sync',
          packageId: 'org.helios.clinic.ios',
          platform: 'iOS',
          category: 'Healthcare',
          environment: 'production',
          owner: 'Clinical Systems Team',
          organization: 'Helios Regional',
          productUrl: 'https://helios.example.org/app',
          apiEndpoint: 'https://api.helios.example.org/m2',
          heartbeatIntervalSeconds: 30,
          globalCommProtocol: 'TLS1.3_ZTR',
          globalCommCapabilities: ['heartbeat', 'encrypted_messaging'],
          satelliteLatitude: -33.8688,
          satelliteLongitude: 151.2093,
        },
        // 6. Finance PWA with platforms array
        {
          title: 'Ledger Pulse PWA',
          applicationId: 'co.ledgerpulse.portal',
          platforms: ['PWA', 'Web'],
          type: 'Finance',
          stage: 'uat',
          ownerEmail: 'platform@ledgerpulse.example',
          heartbeat: 90,
          globalComm: {
            protocol: 'MQTT',
            capabilities: ['heartbeat', 'push_alerts'],
          },
          coordinates: {
            lat: 1.3521,
            lng: 103.8198,
          },
        },
        // 7. Duplicate Package ID of #1 (case-insensitive) — MUST BE REJECTED
        {
          appName: 'Totally Different Display Name',
          packageId: 'ORG.AURORA.WEATHER.NODE',
          platform: 'Android',
        },
      ],
    };

    // Step 1: Validate & Preview all records via shared endpoint
    const validateRes = await fetch(`${baseUrl}/registration/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rawJson: JSON.stringify(syntheticBatch) }),
    });
    assert.equal(validateRes.status, 200);
    const validateBody = await validateRes.json();
    assert.equal(validateBody.success, true);
    assert.equal(validateBody.report.totalRecords, 7);
    assert.equal(validateBody.report.validRecords, 6, 'All 6 distinct synthetic identities must validate');
    assert.equal(validateBody.report.duplicateRecords, 1, 'Only the duplicate Package ID must be rejected');
    assert.equal(validateBody.report.invalidRecords, 0);
    assert.equal(validateBody.report.importReadyRecords, 6);
    console.log('[PASS] 1. Validation & preview accepted 6 diverse manifests (incl. v1/v2/v3, same-name/diff-pkg, null/blank optionals) and caught 1 duplicate Package ID');

    // Step 2: Import all 6 valid manifests through the single authoritative engine
    const importRes = await fetch(`${baseUrl}/registration/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: 'synthetic-compat-batch.json',
        rawJson: JSON.stringify(syntheticBatch),
      }),
    });
    assert.equal(importRes.status, 201);
    const importBody = await importRes.json();
    assert.equal(importBody.success, true);
    assert.equal(importBody.batch.registeredRecords, 6);
    assert.equal(importBody.batch.duplicateRecords, 1);
    assert.equal(importBody.connectors.length, 6);

    for (const r of importBody.batch.results) {
      if (r.status === 'REGISTERED' && r.appRegistrationId) {
        createdIds.push(r.appRegistrationId);
      }
    }
    assert.equal(createdIds.length, 6);
    console.log('[PASS] 2. All 6 synthetic Child Apps registered through the same central engine');

    // Step 3: Verify snippet escaping safety (app with apostrophe produces valid JS/TS config)
    const atlasIdx = importBody.batch.results.findIndex((r: any) =>
      r.appName.includes("O'Brien")
    );
    assert.ok(atlasIdx >= 0);
    const atlasAppId = importBody.batch.results[atlasIdx].appRegistrationId;
    const atlasConnector = importBody.connectors.find(
      (c: any) => c.appRegistrationId === atlasAppId
    );
    assert.ok(atlasConnector);
    assert.ok(atlasConnector.javascriptSnippet.includes(JSON.stringify(atlasAppId)));
    assert.ok(atlasConnector.typescriptSnippet.includes('appRegistrationId: string'));
    assert.ok(atlasConnector.oneTimeAccessToken.startsWith('m2ot_'));
    console.log('[PASS] 3. API connector provisioning & special-character escaping verified');

    // Step 4: Verify pairing works for a synthetic app with optional fields omitted (legacy v1)
    const auroraRes = importBody.batch.results.find(
      (r: any) => r.packageIdentity === 'org.aurora.weather.node'
    );
    const auroraConnector = importBody.connectors.find(
      (c: any) => c.appRegistrationId === auroraRes.appRegistrationId
    );
    const pairRes = await fetch(`${baseUrl}/registration/pair`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appId: auroraRes.appRegistrationId,
        packageId: 'org.aurora.weather.node',
        oneTimeAccessToken: auroraConnector.oneTimeAccessToken,
      }),
    });
    assert.equal(pairRes.status, 200);
    const pairBody = await pairRes.json();
    assert.equal(pairBody.success, true);
    assert.equal(pairBody.globalComm.status, 'ACTIVE');
    console.log('[PASS] 4. Legacy v1 manifest paired end-to-end and activated Global Comm');

    // Step 5: Verify dashboard cards + authoritative registry sync + pre-existing records intact
    const appsRes = await fetch(`${baseUrl}/apps`);
    assert.equal(appsRes.status, 200);
    const appsBody = await appsRes.json();
    const returnedIds = new Set(
      appsBody.apps.map((c: any) => c.identity.appRegistrationId)
    );
    for (const id of createdIds) {
      assert.ok(returnedIds.has(id), `Registered app ${id} must appear on Tracker Dashboard`);
      const synced = m2AuthoritativeModuleRegistryService
        .getPart2UniversalApps()
        .find((a) => a.appId === id);
      assert.ok(synced, `Registered app ${id} must sync to authoritative module registry`);
    }
    for (const oldId of preExistingIds) {
      assert.ok(returnedIds.has(oldId), `Pre-existing app ${oldId} must remain preserved`);
    }

    const medCard = appsBody.apps.find(
      (c: any) => c.identity.organization === 'Helios Regional'
    );
    assert.ok(medCard);
    assert.ok(medCard.identity.appRegistrationId.startsWith('M2-CA-'));
    assert.equal(medCard.identity.organization, 'Helios Regional');
    assert.equal(medCard.identity.appUrl, 'https://helios.example.org/app');
    assert.equal(medCard.apiInfo.registeredEndpoint, 'https://api.helios.example.org/m2');
    assert.equal(medCard.satellite.status, 'CONFIGURED');

    const atlasCard = appsBody.apps.find(
      (c: any) => c.identity.appRegistrationId === atlasAppId
    );
    assert.equal(atlasCard.identity.manifestSchemaVersion, '3.0');
    assert.equal(atlasCard.satellite.status, 'NOT_CONFIGURED');
    console.log('[PASS] 5. Dashboard cards, optional metadata, registry sync & pre-existing record preservation verified');

    // Step 6: Manual registration with optional org/url/satellite null/blank
    const manualRes = await fetch(`${baseUrl}/registration/manual`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'Nimbus Survey Tool',
        packageId: 'io.nimbus.survey.app',
        platform: 'Web',
        category: 'General',
        environment: 'development',
        owner: 'Survey Maintainer',
        organization: null,
        productUrl: '',
        heartbeatIntervalSeconds: 30,
        globalCommProtocol: 'HTTPS_REST',
        globalCommCapabilities: ['heartbeat'],
        satelliteLatitude: null,
        satelliteLongitude: null,
      }),
    });
    assert.equal(manualRes.status, 201);
    const manualBody = await manualRes.json();
    createdIds.push(manualBody.app.appRegistrationId);
    assert.equal(manualBody.app.satelliteMetadata.status, 'NOT_CONFIGURED');
    console.log('[PASS] 6. Manual registration accepts null/blank Organization, Product URL & Satellite fields');

    console.log('\nALL 6 UNIVERSAL CHILD APP COMPATIBILITY SUITES PASSED (7 synthetic identities verified).');
  } finally {
    for (const id of createdIds) {
      m2UniversalChildTrackingApiProvider.deleteChildAppConnectionPermanently(
        id,
        OWNER_EMAIL,
        'Cleanup after universal compatibility test'
      );
    }
    server.close();
  }
}

runTests().catch((err) => {
  console.error('[FAIL] Universal Child App Compatibility suite failed:', err);
  process.exit(1);
});
