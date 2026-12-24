// src/tests/m2ChildTrackingAppGenerator.test.ts
// Real integration tests for the API Child Tracking App Generator inside M2 Child Tracker

import assert from 'node:assert/strict';
import express from 'express';
import http from 'node:http';
import JSZip from 'jszip';
import { createM2ChildTrackingRouter } from '../server/m2ChildTrackingRouter';
import {
  generateChildTrackingAppBundle,
  getChildTrackingAppGeneratorTemplates,
} from '../services/m2ChildTrackingAppGenerator';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider';

async function runTests() {
  const OWNER_EMAIL = 'mm.yongcoder@gmail.com';
  const app = express();
  app.use(express.json());

  const requireOwnerAuth = (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    const email = req.headers['x-owner-email'];
    if (email !== OWNER_EMAIL) {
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
    // 1. Template metadata discovery via HTTP GET
    const tmplRes = await fetch(`${baseUrl}/generator/templates`);
    assert.equal(tmplRes.status, 200);
    const tmplBody = await tmplRes.json();
    assert.equal(tmplBody.success, true);
    assert.equal(tmplBody.templates.platforms.length, 4);

    // 2. Direct service bundle generation across Android/PWA/Web/iOS
    const directRes = generateChildTrackingAppBundle({
      appName: 'M2 Direct Child Safety',
      appVersion: '2.1.0',
      platform: 'PWA',
      familyScopeId: 'FAM-GEN-DIRECT',
      customApiEndpoint: `${baseUrl}`,
      features: {
        foregroundGps: true,
        backgroundLocation: true,
        guardianConsentUi: true,
        offlineQueue: true,
        autoHeartbeat: true,
      },
    });
    assert.equal(directRes.success, true);
    assert.ok(directRes.registrationId);
    assert.equal(directRes.platform, 'PWA');
    assert.equal(directRes.files?.length, 6);
    assert.equal(directRes.securityAudit?.passed, true);

    // Confirm registered directly inside Father Registry
    const registeredInSnap = m2UniversalChildTrackingApiProvider
      .getSnapshot()
      .registeredApps.find((a) => a.appRegistrationId === directRes.registrationId);
    assert.ok(registeredInSnap, 'Generated app must exist in central Father Registry');
    assert.equal(registeredInSnap?.appVersion, '2.1.0');

    // 3. Real HTTP POST /generator/generate
    const genRes = await fetch(`${baseUrl}/generator/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'M2 Academy Kid Guardian',
        appVersion: '1.0.5',
        packageIdentity: 'com.m2.child.academyguardian',
        platform: 'Android',
        familyScopeId: 'FAM-EDU-77',
        features: {
          foregroundGps: true,
          backgroundLocation: true,
          guardianConsentUi: true,
          offlineQueue: true,
          autoHeartbeat: false,
        },
      }),
    });
    assert.equal(genRes.status, 201);
    const genBody = await genRes.json();
    assert.equal(genBody.success, true);
    assert.ok(genBody.registrationId);
    assert.equal(genBody.apiEndpoint, baseUrl);
    assert.equal(genBody.securityAudit?.passed, true);
    assert.equal(genBody.files.length, 6);

    const filePaths = genBody.files.map((f: { path: string }) => f.path);
    assert.ok(filePaths.includes('src/integrations/m2ChildTrackingConnector.ts'));
    assert.ok(filePaths.includes('src/App.tsx'));
    assert.ok(filePaths.includes('.env.example'));
    assert.ok(filePaths.includes('package.json'));
    assert.ok(filePaths.includes('public/manifest.json'));
    assert.ok(filePaths.includes('README.md'));

    // Assert zero forbidden secret patterns inside HTTP-returned files
    const combinedCode = genBody.files.map((f: { content: string }) => f.content).join('\n');
    assert.ok(!combinedCode.includes('MASTER_SECRET'));
    assert.ok(!combinedCode.includes('m2rt_'));
    assert.ok(!combinedCode.includes('approveChildApp'));
    assert.ok(!combinedCode.includes('revokeChildAppCredentials'));

    // 4. Reject insecure external HTTP custom endpoint
    const badRes = await fetch(`${baseUrl}/generator/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'Insecure Child App',
        platform: 'Android',
        customApiEndpoint: 'http://insecure.external-domain.example/api',
      }),
    });
    assert.equal(badRes.status, 400);
    const badBody = await badRes.json();
    assert.equal(badBody.success, false);

    // 5. Reject blank appName cleanly
    const emptyNameRes = await fetch(`${baseUrl}/generator/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appName: '   ', platform: 'Web' }),
    });
    assert.equal(emptyNameRes.status, 400);

    // 6. Verify real ZIP archive packaging of generated files
    const zip = new JSZip();
    const folder = zip.folder(genBody.appSlug);
    for (const f of genBody.files) {
      folder?.file(f.path, f.content);
    }
    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });
    assert.ok(zipBuffer.length > 1000, 'Generated ZIP archive should contain valid compressed bytes');

    // 7. Verify docs spec includes generator routes
    const docsRes = await fetch(`${baseUrl}/docs`);
    assert.equal(docsRes.status, 200);
    const docsBody = await docsRes.json();
    assert.ok(
      docsBody.endpoints.some((r: { path: string }) => r.path === '/api/m2-child-tracking/generator/generate')
    );

    // Also verify templates helper
    const tmpls = getChildTrackingAppGeneratorTemplates();
    assert.ok(tmpls.presets.length >= 3);

    console.log('ALL API CHILD TRACKING APP GENERATOR TESTS PASSED (7/7 scenarios).');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

runTests().catch((err) => {
  console.error('Child Tracking App Generator test failed:', err);
  process.exit(1);
});
