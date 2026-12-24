// src/tests/m2UniversalTrackingConnector006.test.ts
// M2-CMD-UNIVERSAL-TRACKING-CONNECTOR-006 (M2-UCTC v1.0.0) — Complete Verification Suite

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import express from 'express';
import JSZip from 'jszip';
import { createM2ChildTrackingRouter } from '../server/m2ChildTrackingRouter';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { buildM2UctcPortableZip, M2_UCTC_ZIP_FILENAME } from '../services/m2UctcPackageExporter';
import {
  MemoryStorageAdapter,
  authenticateChildAppToken,
  checkM2ContractCompatibility,
  connectToM2Master,
  containsForbiddenMasterSecret,
  disconnectFromM2Master,
  getM2ConnectionStatus,
  getM2TrackingClient,
  importM2TrackingConfiguration,
  initializeM2Tracking,
  registerChildApp,
  requestTrackingPermission,
  resetM2TrackingInstancesForTests,
  revokeM2Authorization,
  startAuthorizedTracking,
  stopTracking,
  synchronizeTrackingData,
  upgradeM2ConnectorConfig,
  validateM2Connection,
} from '../../packages/m2-universal-child-tracking/index';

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
    resetM2TrackingInstancesForTests();

    // 1 & 14. Package Initialization & Duplicate Installation Prevention
    const schoolsStorage = new MemoryStorageAdapter();
    const initSchools = initializeM2Tracking({
      childAppId: 'm2-schools',
      appName: 'M2 Schools',
      packageIdentity: 'com.m2.schools.uctc',
      platform: 'Web',
      familyScopeId: 'FAM-UCTC-SCHOOLS',
      storageAdapter: schoolsStorage,
    });
    assert.equal(initSchools.success, true);
    assert.equal(initSchools.alreadyInstalled, false);
    assert.equal(initSchools.installReceipt?.connectorVersion, '1.0.0');
    assert.equal(initSchools.state.connectionStatus, 'NOT CONFIGURED');

    const dupInstall = initializeM2Tracking({
      childAppId: 'm2-schools',
      appName: 'M2 Schools',
      packageIdentity: 'com.m2.schools.uctc',
      storageAdapter: schoolsStorage,
    });
    assert.equal(dupInstall.success, false);
    assert.equal(dupInstall.alreadyInstalled, true);
    assert.equal(dupInstall.installReceipt?.duplicateBlocked, true);
    console.log('[PASS] 1,14. Package initialization & duplicate installation prevention');

    // 3 & 4. Invalid URL Rejection & Invalid JSON Rejection
    const badJsonInUrl = importM2TrackingConfiguration(
      {
        apiUrl: JSON.stringify({ apiIdentifier: 'M2-API-X', baseUrl }),
      },
      'm2-schools'
    );
    assert.equal(badJsonInUrl.success, false);
    assert.equal(badJsonInUrl.reasonCode, 'JSON_IN_URL_FIELD');
    assert.equal(badJsonInUrl.state.connectionStatus, 'INVALID CONFIGURATION');

    const badProtocolUrl = importM2TrackingConfiguration(
      { apiUrl: 'http://insecure.external-host.example/api/m2-child-tracking' },
      'm2-schools'
    );
    assert.equal(badProtocolUrl.success, false);
    assert.equal(badProtocolUrl.reasonCode, 'TLS_REQUIRED');

    const badJsonSyntax = importM2TrackingConfiguration('{broken-json', 'm2-schools');
    assert.equal(badJsonSyntax.success, false);
    assert.equal(badJsonSyntax.reasonCode, 'INVALID_JSON');

    const badVersionJson = importM2TrackingConfiguration(
      JSON.stringify({
        apiIdentifier: 'M2-FATHER-TRACKING-API',
        apiVersion: '9.9.9-INVALID',
        baseUrl,
      }),
      'm2-schools'
    );
    assert.equal(badVersionJson.success, false);
    assert.equal(badVersionJson.reasonCode, 'INCOMPATIBLE_API_VERSION');
    console.log('[PASS] 3-4. Invalid URL (incl. JSON-in-URL & non-TLS) & Invalid JSON rejections');

    // 2. Configuration Import (Option B M2-Generated JSON + Compatibility/Upgrade check)
    const genRes = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(genRes.status, 200);
    const genBody = await genRes.json();
    const generatedConfigStr = JSON.stringify({
      ...genBody.api.connectionConfig,
      baseUrl,
    });

    const imported = importM2TrackingConfiguration(generatedConfigStr, 'm2-schools');
    assert.equal(imported.success, true);
    assert.equal(imported.state.apiBaseUrl, baseUrl);
    assert.equal(imported.state.connectionStatus, 'CONFIGURED');
    assert.equal(
      imported.state.connected,
      false,
      'Importing configuration must not mark CONNECTED before HTTP validation'
    );
    assert.equal(
      checkM2ContractCompatibility({
        apiVersion: '4.0.0-M2FT',
        apiIdentifier: 'M2-FATHER-TRACKING-API',
      }).compatible,
      true
    );
    assert.equal(upgradeM2ConnectorConfig({ apiEndpoint: baseUrl }).migrated, true);
    console.log('[PASS] 2. Configuration JSON import & contract compatibility check');

    // 5. Child App Registration
    const reg = await registerChildApp({ appVersion: '2.0.0' }, 'm2-schools');
    assert.equal(reg.success, true);
    const appRegId = reg.data?.appRegistrationId;
    assert.ok(appRegId && appRegId.startsWith('M2-CA-'));
    assert.equal(reg.state.apiIdentifier, `M2-API-${appRegId}`);
    console.log('[PASS] 5. Child App registered with unique M2-CA identity');

    // 6. API Authentication & Refresh Rotation
    const client = getM2TrackingClient('m2-schools');
    const authRes = await authenticateChildAppToken({
      transport: (client as any).transport,
      apiBaseUrl: baseUrl,
      appRegistrationId: appRegId,
      accessToken: (client as any).accessToken,
    });
    assert.equal(authRes.ok, true);
    const refreshRes = await client.refreshTokens();
    assert.equal(refreshRes.ok, true);
    console.log('[PASS] 6. API authentication & short-lived token refresh rotation');

    // 7. Real HTTP Connection Validation (Tracking MUST stay INACTIVE until Consent)
    const conn = await connectToM2Master('m2-schools');
    assert.equal(conn.success, true);
    assert.equal(conn.connectionStatus, 'CONNECTED');
    assert.equal(conn.trackingActive, false, 'Tracking must NEVER start on connect alone');
    assert.equal(getM2ConnectionStatus('m2-schools').trackingActive, false);

    // Confirm startAuthorizedTracking is blocked before consent & permission
    const blockedBeforeConsent = await startAuthorizedTracking('m2-schools');
    assert.equal(blockedBeforeConsent.success, false);
    assert.equal(blockedBeforeConsent.state.trackingActive, false);
    console.log('[PASS] 7. Connection validated (CONNECTED) & tracking stayed INACTIVE prior to consent');

    // 11. Consent & OS Permission Enforcement (Cannot bypass consent or OS permission)
    const noConsent = await requestTrackingPermission(
      {
        guardianConsentGranted: false,
        osLocationPermission: 'granted',
      },
      'm2-schools'
    );
    assert.equal(noConsent.success, false);

    const noOsPerm = await requestTrackingPermission(
      {
        guardianConsentGranted: true,
        osLocationPermission: 'denied',
      },
      'm2-schools'
    );
    assert.equal(noOsPerm.success, false);

    const grantedPerm = await requestTrackingPermission(
      {
        guardianFullName: 'Zainab UCTC Guardian',
        guardianEmail: 'zainab.schools.uctc@family-m2.example',
        guardianConsentGranted: true,
        osLocationPermission: 'granted',
        foregroundGps: true,
        backgroundLocation: true,
        deviceName: 'M2 Schools Bus Node',
      },
      'm2-schools'
    );
    assert.equal(grantedPerm.success, true);
    assert.equal(grantedPerm.state.authorizationStatus, 'AUTHORIZED');
    assert.equal(grantedPerm.state.trackingPermissionStatus, 'GRANTED');
    console.log('[PASS] 11. Consent & OS location permission enforcement');

    // 12. Tracking Activation & Stop Tracking
    const started = await startAuthorizedTracking('m2-schools');
    assert.equal(started.success, true);
    assert.equal(started.state.trackingActive, true);
    console.log('[PASS] 12. Authorized tracking session started');

    // 13. Live + Offline Synchronization Safeguards
    const liveSync = await synchronizeTrackingData(
      { latitude: 12.0022, longitude: 8.592, city: 'Kano', country: 'Nigeria' },
      'm2-schools'
    );
    assert.equal(liveSync.success, true);
    assert.equal(liveSync.syncedCount, 1);

    // Simulate temporary network outage to verify offline buffering & flush
    const offlineInit = initializeM2Tracking({
      childAppId: 'm2-hotels',
      appName: 'M2 Hotels',
      packageIdentity: 'com.m2.hotels.uctc',
      familyScopeId: 'FAM-UCTC-HOTELS',
      storageAdapter: new MemoryStorageAdapter(),
    });
    assert.equal(offlineInit.success, true);
    importM2TrackingConfiguration({ apiUrl: baseUrl }, 'm2-hotels');
    const regHotels = await registerChildApp(undefined, 'm2-hotels');
    assert.equal(regHotels.success, true);
    assert.notEqual(
      regHotels.data?.appRegistrationId,
      appRegId,
      'Tenant isolation: Distinct Child Apps MUST receive independent registration IDs'
    );
    await connectToM2Master('m2-hotels');
    await requestTrackingPermission(
      {
        guardianFullName: 'Ibrahim UCTC Hotels',
        guardianEmail: 'ibrahim.hotels.uctc@family-m2.example',
        guardianConsentGranted: true,
        osLocationPermission: 'granted',
        foregroundGps: true,
        deviceName: 'M2 Hotels Concierge Shuttle',
      },
      'm2-hotels'
    );
    await startAuthorizedTracking('m2-hotels');

    // Force transport to simulate offline outage for 1 point
    const hotelsClient = getM2TrackingClient('m2-hotels') as any;
    const origFetchImpl = hotelsClient.transport.fetchImpl;
    hotelsClient.transport.fetchImpl = async () => {
      throw new Error('Simulated offline network');
    };
    const bufferedRes = await synchronizeTrackingData(
      { latitude: 9.0765, longitude: 7.3986, city: 'Abuja', country: 'Nigeria' },
      'm2-hotels'
    );
    assert.equal(bufferedRes.success, false);
    assert.equal(bufferedRes.queuedCount, 1);
    assert.equal(getM2ConnectionStatus('m2-hotels').offlineQueueLength, 1);

    // Restore transport -> queued telemetry flushes to M2 Master
    hotelsClient.transport.fetchImpl = origFetchImpl;
    const flushRes = await synchronizeTrackingData(undefined, 'm2-hotels');
    assert.equal(flushRes.success, true);
    assert.equal(flushRes.syncedCount, 1);
    assert.equal(flushRes.queuedCount, 0);
    console.log('[PASS] 13,15. Offline sync queue, reconnect flush & multi-tenant isolation');

    // 8. Disconnection & Stop Tracking
    const stopped = await stopTracking('Paused during test', 'm2-schools');
    assert.equal(stopped.success, true);
    assert.equal(stopped.state.trackingActive, false);
    const disconn = await disconnectFromM2Master('Graceful disconnect', 'm2-schools');
    assert.equal(disconn.success, true);
    assert.equal(disconn.state.connected, false);
    console.log('[PASS] 8. Graceful stop tracking & disconnection');

    // 9. Authorization Failure
    const prevToken = (client as any).accessToken;
    (client as any).accessToken = 'm2at_invalid_forged_token';
    const forgedCheck = await validateM2Connection({ requireAuthToken: true }, 'm2-schools');
    assert.equal(forgedCheck.success, false);
    assert.equal(forgedCheck.connectionStatus, 'AUTHORIZATION REQUIRED');
    assert.equal(forgedCheck.httpStatus, 401);
    (client as any).accessToken = prevToken;
    console.log('[PASS] 9. Unauthorized forged Bearer rejected (401 AUTHORIZATION REQUIRED)');

    // 10. Revocation + Offline Queue Purge
    await connectToM2Master('m2-schools');
    await startAuthorizedTracking('m2-schools');
    const revokeRes = await revokeM2Authorization('Guardian revoked access', 'm2-schools');
    assert.equal(revokeRes.success, true);
    assert.equal(revokeRes.state.authorizationStatus, 'REVOKED');
    assert.equal(revokeRes.state.trackingActive, false);
    const syncAfterRevoke = await synchronizeTrackingData(
      { latitude: 12.01, longitude: 8.6 },
      'm2-schools'
    );
    assert.equal(syncAfterRevoke.success, false);
    assert.equal(syncAfterRevoke.reasonCode, 'AUTHORIZATION_REVOKED');
    console.log('[PASS] 10. Immediate authorization revocation & telemetry block verified');

    // 16. Framework Independence & React Adapter Check
    const coreEntrySrc = fs.readFileSync(
      path.resolve(process.cwd(), 'packages/m2-universal-child-tracking/index.ts'),
      'utf8'
    );
    const coreClientSrc = fs.readFileSync(
      path.resolve(
        process.cwd(),
        'packages/m2-universal-child-tracking/core/M2UniversalChildTrackingClient.ts'
      ),
      'utf8'
    );
    assert.ok(!coreEntrySrc.includes('react') && !coreClientSrc.includes("'react'"));
    assert.equal(containsForbiddenMasterSecret(coreClientSrc), false);
    assert.ok(
      fs.existsSync(
        path.resolve(process.cwd(), 'packages/m2-universal-child-tracking/react/useM2ChildTracking.ts')
      )
    );
    console.log('[PASS] 16. Core SDK zero-React independence & optional React adapter verified');

    // 17. Portable ZIP Distribution & Express Endpoint Integrity + Single MODULE-012
    const builtZip = await buildM2UctcPortableZip();
    assert.equal(builtZip.success, true);
    assert.equal(builtZip.zipFilename, M2_UCTC_ZIP_FILENAME);
    assert.equal(builtZip.securityAuditPassed, true);
    assert.ok(builtZip.fileCount >= 20);

    const parsedZip = await JSZip.loadAsync(builtZip.zipBuffer);
    const zipNames = Object.keys(parsedZip.files);
    assert.ok(zipNames.some((n) => n.endsWith('package.json')));
    assert.ok(zipNames.some((n) => n.endsWith('m2-uctc.manifest.json')));
    assert.ok(zipNames.some((n) => n.endsWith('COMPATIBILITY.json')));
    assert.ok(zipNames.some((n) => n.endsWith('TEST_REPORT.md')));
    assert.ok(zipNames.some((n) => n.endsWith('documentation/README.md')));
    assert.ok(zipNames.some((n) => n.endsWith('documentation/API_CONTRACT.md')));
    assert.ok(zipNames.some((n) => n.endsWith('examples/m2-schools-integration.ts')));

    const manifestHttp = await fetch(`${baseUrl}/connector/manifest`);
    assert.equal(manifestHttp.status, 200);
    const manifestJson = await manifestHttp.json();
    assert.equal(manifestJson.manifest.version, '1.0.0');

    const zipHttp = await fetch(`${baseUrl}/connector/export-zip`);
    assert.equal(zipHttp.status, 200);
    assert.ok(zipHttp.headers.get('content-type')?.includes('application/zip'));
    const zipBytes = Buffer.from(await zipHttp.arrayBuffer());
    const httpParsedZip = await JSZip.loadAsync(zipBytes);
    assert.ok(Object.keys(httpParsedZip.files).some((n) => n.endsWith('core/index.ts')));

    const trackingMods = m2AuthoritativeModuleRegistryService
      .getAllModules()
      .filter((m) => m.id === 'MODULE-012' || m.name === 'Child Tracker');
    assert.equal(trackingMods.length, 1);
    console.log('[PASS] 17. Portable ZIP export integrity & single MODULE-012 authority verified');

    console.log('\nALL M2-CMD-UNIVERSAL-TRACKING-CONNECTOR-006 (M2-UCTC v1.0.0) CHECKS PASSED (17/17)!');
  } finally {
    resetM2TrackingInstancesForTests();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

runTests().catch((err) => {
  console.error('[FAIL] M2-CMD-UNIVERSAL-TRACKING-CONNECTOR-006 suite failed:', err);
  process.exit(1);
});
