// src/tests/m2TrackingConnectionFix005.test.ts
// M2-CMD-TRACKING-CONNECTION-FIX-005 — Integration Contract Repair Verification Suite

import assert from 'node:assert/strict';
import express from 'express';
import http from 'node:http';
import { createM2ChildTrackingRouter } from '../server/m2ChildTrackingRouter';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import {
  classifyTrackingEndpointEnvironment,
  parseTrackingApiConfigurationInput,
  validateStrictTrackingEndpointUrl,
} from '../services/m2ChildTrackingContract';
import { m2ChildTrackingConnector } from '../services/m2ChildTrackingConnector';
import { generateChildTrackingAppBundle } from '../services/m2ChildTrackingAppGenerator';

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
    // 1. Valid Endpoint URL Validation & DEV vs PRODUCTION Environment Classification
    const validProdCheck = validateStrictTrackingEndpointUrl(
      'https://api.m2master.example/api/m2-child-tracking',
      true
    );
    assert.equal(validProdCheck.valid, true);
    assert.equal(validProdCheck.environment.environmentLabel, 'PRODUCTION API');

    const devPreviewEnv = classifyTrackingEndpointEnvironment(
      'https://ais-dev-demo-12345.us-west2.run.app/api/m2-child-tracking'
    );
    assert.equal(devPreviewEnv.environmentLabel, 'DEVELOPMENT API');
    assert.equal(devPreviewEnv.isDevelopmentOrPreview, true);
    console.log('[PASS] 1. Valid endpoint URL check & DEV vs PRODUCTION environment disclosure');

    // 2. Invalid JSON-as-URL Rejection (Option A strict boundary)
    const sampleConfigJson = JSON.stringify({
      apiIdentifier: 'M2-API-M2-CA-1001',
      apiVersion: '4.0.0-M2FT',
      baseUrl,
    });
    const jsonAsUrlCheck = validateStrictTrackingEndpointUrl(sampleConfigJson, true);
    assert.equal(jsonAsUrlCheck.valid, false);
    assert.equal(jsonAsUrlCheck.isJsonAsUrl, true);
    assert.equal(jsonAsUrlCheck.reasonCode, 'JSON_IN_URL_FIELD');

    const schoolsClient = m2ChildTrackingConnector.createClient({
      appName: 'M2 Schools',
      packageIdentity: 'com.m2.schools',
    });
    const optionAJsonReject = schoolsClient.configureWithApiUrl({ apiUrl: sampleConfigJson });
    assert.equal(optionAJsonReject.ok, false);
    assert.equal(optionAJsonReject.status, 'INVALID CONFIGURATION');

    const httpJsonReject = await fetch(`${baseUrl}/connection/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        endpointUrl: sampleConfigJson,
        apiIdentifier: 'M2-FATHER-TRACKING-API',
        apiVersion: '4.0.0-M2FT',
      }),
    });
    assert.equal(httpJsonReject.status, 400);
    const httpJsonRejectBody = await httpJsonReject.json();
    assert.equal(httpJsonRejectBody.connectionStatus, 'INVALID CONFIGURATION');
    console.log('[PASS] 2. JSON configuration pasted into URL field rejected cleanly');

    // 3. Configuration JSON Import (Option B Auto-Extract URL, Identifier, Version)
    const apiGenRes = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(apiGenRes.status, 200);
    const apiGenBody = await apiGenRes.json();
    assert.equal(apiGenBody.api.apiVersion, '4.0.0-M2FT');
    assert.ok(apiGenBody.api.connectionConfig.endpoints.validateConnection);

    const regRes = await fetch(`${baseUrl}/apps/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'M2 Schools',
        packageIdentity: 'com.m2.schools.fix005',
        appVersion: '2.1.0',
        platform: 'Web',
        appUrl: 'https://schools.m2-example.org',
        description: 'M2 Schools Child App Integration Test',
        trackingEnabled: false,
      }),
    });
    assert.equal(regRes.status, 201);
    const regBody = await regRes.json();
    const appId: string = regBody.app.appRegistrationId;
    const accessToken: string = regBody.ephemeralCredentials.accessToken;

    const appDescRes = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appRegistrationId: appId }),
    });
    const appDescBody = await appDescRes.json();
    const exportedJson = JSON.stringify({
      ...appDescBody.api.connectionConfig,
      baseUrl,
    });

    const parsedConfig = parseTrackingApiConfigurationInput(exportedJson, { requireHttpsTls: true });
    assert.equal(parsedConfig.valid, true);
    assert.equal(parsedConfig.contract?.baseUrl, baseUrl);
    assert.equal(parsedConfig.contract?.apiIdentifier, `M2-API-${appId}`);
    assert.equal(parsedConfig.contract?.apiVersion, '4.0.0-M2FT');

    const imported = schoolsClient.importApiConfiguration(exportedJson);
    assert.equal(imported.ok, true);
    assert.equal(imported.status, 'CONFIGURED');
    assert.equal(imported.state.apiEndpoint, baseUrl);
    assert.equal(imported.state.connected, false, 'Import alone must never claim CONNECTED before handshake');
    console.log('[PASS] 3. Configuration JSON import auto-extracts contract fields cleanly');

    // 4. API Identifier Validation
    const badIdRes = await fetch(`${baseUrl}/connection/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        endpointUrl: baseUrl,
        apiIdentifier: 'INVALID-CUSTOM-ID',
        apiVersion: '4.0.0-M2FT',
        appRegistrationId: appId,
      }),
    });
    assert.equal(badIdRes.status, 400);
    const badIdBody = await badIdRes.json();
    assert.equal(badIdBody.connectionStatus, 'INVALID CONFIGURATION');
    assert.equal(badIdBody.apiIdentifierCompatible, false);
    console.log('[PASS] 4. Invalid API identifier rejected cleanly');

    // 5. API Version Validation
    const badVerRes = await fetch(`${baseUrl}/connection/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        endpointUrl: baseUrl,
        apiIdentifier: `M2-API-${appId}`,
        apiVersion: '9.9.9-UNKNOWN',
        appRegistrationId: appId,
      }),
    });
    assert.equal(badVerRes.status, 400);
    const badVerBody = await badVerRes.json();
    assert.equal(badVerBody.connectionStatus, 'INVALID CONFIGURATION');
    assert.equal(badVerBody.apiVersionCompatible, false);
    console.log('[PASS] 5. Incompatible API version rejected cleanly');

    // 6 & 7. Endpoint Reachability & Successful Real HTTP Connection (Tracking Decoupled -> Remains INACTIVE)
    const connResult = await schoolsClient.connectToM2Master({
      accessToken,
      requireAuthToken: true,
    });
    assert.equal(connResult.success, true);
    assert.equal(connResult.httpStatus, 200);
    assert.equal(connResult.connectionStatus, 'CONNECTED');
    assert.equal(connResult.endpointReachable, true);
    assert.equal(connResult.apiIdentifierCompatible, true);
    assert.equal(connResult.apiVersionCompatible, true);
    assert.equal(connResult.authenticated, true);
    assert.equal(
      connResult.trackingActive,
      false,
      'Phase 8: Successful API connection MUST NOT silently enable location tracking'
    );
    assert.equal(connResult.authorizationStatus, 'AUTHORIZATION_REQUIRED');
    console.log('[PASS] 6-7. Real HTTP handshake succeeds (CONNECTED) while keeping tracking INACTIVE');

    // 8. Failed Connection Handling (Unreachable Port)
    const offlineClient = m2ChildTrackingConnector.createClient({
      apiEndpoint: 'http://127.0.0.1:59999/api/m2-child-tracking',
      apiIdentifier: 'M2-FATHER-TRACKING-API',
      appName: 'M2 Schools Offline',
      packageIdentity: 'com.m2.schools.offline',
    });
    const offlineRes = await offlineClient.connectToM2Master();
    assert.equal(offlineRes.success, false);
    assert.equal(offlineRes.connectionStatus, 'CONNECTION FAILED');
    assert.equal(offlineRes.endpointReachable, false);
    console.log('[PASS] 8. Unreachable endpoint returns CONNECTION FAILED');

    // 9. Unauthorized Connection (Invalid Bearer Token)
    const badAuthRes = await schoolsClient.connectToM2Master({
      accessToken: 'm2at_forged_invalid_token',
      requireAuthToken: true,
    });
    assert.equal(badAuthRes.success, false);
    assert.equal(badAuthRes.httpStatus, 401);
    assert.equal(badAuthRes.connectionStatus, 'AUTHORIZATION REQUIRED');
    assert.equal(badAuthRes.authenticated, false);
    console.log('[PASS] 9. Unauthorized Bearer token returns 401 AUTHORIZATION REQUIRED');

    // 10. Revoked Connection
    const revokeRes = await fetch(`${baseUrl}/apps/${encodeURIComponent(appId)}/revoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-owner-email': OWNER_EMAIL,
      },
      body: JSON.stringify({ reason: 'Revocation handshake test' }),
    });
    assert.equal(revokeRes.status, 200);

    const revokedHandshake = await schoolsClient.connectToM2Master({
      accessToken,
      requireAuthToken: true,
    });
    assert.equal(revokedHandshake.success, false);
    assert.equal(revokedHandshake.httpStatus, 401);
    assert.equal(revokedHandshake.connectionStatus, 'AUTHORIZATION REQUIRED');
    assert.equal(revokedHandshake.authorizationStatus, 'REVOKED');
    console.log('[PASS] 10. Revoked Child App rejected cleanly with AUTHORIZATION REQUIRED / REVOKED');

    // 11. Generated M2 Schools Bundle Contract & Security Audit (Option A + Option B + Zero Secrets)
    const bundle = generateChildTrackingAppBundle({
      appName: 'M2 Schools Portal',
      platform: 'Web',
      customApiEndpoint: 'https://api.m2-production.example/api/m2-child-tracking',
    });
    assert.equal(bundle.success, true);
    assert.equal(bundle.securityAudit.passed, true);
    const connectorFile = bundle.files.find((f) => f.path.includes('m2ChildTrackingConnector'));
    const uiFile = bundle.files.find((f) => f.path.includes('App.tsx'));
    assert.ok(connectorFile && uiFile);
    assert.ok(uiFile.content.includes('Option A'));
    assert.ok(uiFile.content.includes('Option B'));
    assert.ok(uiFile.content.includes('CONNECT TO M2 MASTER'));
    assert.ok(!uiFile.content.includes('M2_MASTER_SIGNING_SECRET'));
    console.log('[PASS] 11. Generated Child App includes Option A/B UI, contract validation & zero secrets');

    // 12. Registry Uniqueness Check (No Duplicate MODULE-012)
    const trackingModules = m2AuthoritativeModuleRegistryService
      .getAllModules()
      .filter((m) => m.id === 'MODULE-012' || m.name === 'Child Tracker');
    assert.equal(trackingModules.length, 1);
    console.log('[PASS] 12. No duplicate tracking module registrations');

    console.log('\nALL M2-CMD-TRACKING-CONNECTION-FIX-005 CHECKS PASSED CLEANLY (12/12).');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

runTests().catch((err) => {
  console.error('[FAIL] M2-CMD-TRACKING-CONNECTION-FIX-005 test suite failed:', err);
  process.exit(1);
});
