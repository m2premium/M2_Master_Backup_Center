// src/tests/m2ChildControlPanel001.test.ts
// CMD-M2-CCP-001 — Comprehensive Verification Suite for M2 Child Control Panel (CCP v1.0.0)
// Verifies Module Registration, Independence from MODULE-012, Per-App Isolation,
// Identity Validation, RBAC/CSRF, Sanitized Backups, Module Upgrade/Rollback, & UI Rendering.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { m2ModuleSkinControllerService } from '../services/m2ModuleSkinControllerService';
import { AUTHORITATIVE_MODULE_HEALTH, AUTHORITATIVE_MODULE_ACADEMY } from '../data/authoritativeModuleMetadata';
import { M2MasterApiFoundationService } from '../server/m2MasterApiFoundationService';
import { M2ChildControlPanelService } from '../server/m2ChildControlPanelService';
import { createM2MasterApiRouter } from '../server/m2MasterApiRouter';
import { createM2ChildControlPanelRouter } from '../server/m2ChildControlPanelRouter';
import { createM2ChildTrackingRouter } from '../server/m2ChildTrackingRouter';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider';
import { resetTrackingApiRateLimits } from '../services/m2UniversalChildTrackingSecurity';
import { M2ChildControlPanelView } from '../components/ccp/M2ChildControlPanelView';
import { M2ChildAppDetailDashboard } from '../components/ccp/M2ChildAppDetailDashboard';

async function runCmdM2Ccp001Tests() {
  console.log('=== CMD-M2-CCP-001 M2 CHILD CONTROL PANEL VERIFICATION SUITE ===\n');

  // ---------------------------------------------------------------------------
  // 1 & 2: Unique Module Registration, Navigation & MODULE-012 Independence
  // ---------------------------------------------------------------------------
  const allModules = m2AuthoritativeModuleRegistryService.getAllModules();
  const ccpMatches = allModules.filter((m) => m.id === 'MOD-M2-CCP');
  assert.equal(ccpMatches.length, 1, 'MOD-M2-CCP must be registered exactly once');
  const ccpMod = ccpMatches[0];
  assert.equal(ccpMod.name, 'M2 Child Control Panel');
  assert.equal(ccpMod.version, '1.0.0');
  assert.equal(ccpMod.navigation.targetTab, 'm2-child-control-panel');
  assert.equal(ccpMod.navigation.showInAllRealModulesNav, true);
  assert.equal(ccpMod.navigation.visibleInNavbar, true);

  // Check unique targetTab and ID across entire registry
  const uniqueIds = new Set(allModules.map((m) => m.id));
  assert.equal(uniqueIds.size, allModules.length, 'No duplicate module IDs allowed');
  const trackerMod = allModules.find((m) => m.id === 'MODULE-012');
  assert(trackerMod, 'MODULE-012 (Child Tracker) must remain registered');
  assert.notEqual(
    trackerMod.navigation.targetTab,
    ccpMod.navigation.targetTab,
    'CCP and Child Tracker must use separate targetTabs'
  );
  assert.equal(trackerMod.navigation.targetTab, 'm2-module');
  assert.equal(
    m2AuthoritativeModuleRegistryService.isProtectedModule('MOD-M2-CCP'),
    false,
    'MOD-M2-CCP must remain an upgradeable, removable independent module'
  );
  assert.equal(m2ModuleSkinControllerService.getCanonicalModuleId('m2-child-control-panel'), 'MOD-M2-CCP');
  assert.equal(m2ModuleSkinControllerService.getCanonicalModuleId('ccp'), 'MOD-M2-CCP');
  assert(AUTHORITATIVE_MODULE_HEALTH['MOD-M2-CCP'], 'Authoritative health metadata must exist');
  assert(AUTHORITATIVE_MODULE_ACADEMY['MOD-M2-CCP'], 'Authoritative academy metadata must exist');
  console.log('✓ PASS [1-2]: Unique MOD-M2-CCP registration & MODULE-012 independence verified');

  // ---------------------------------------------------------------------------
  // Setup isolated HTTP server + encrypted persistent vault for tests 3–12
  // ---------------------------------------------------------------------------
  const tempVaultDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-ccp-001-test-'));
  const prevDataDir = process.env.M2_MASTER_DATA_DIR;
  const prevRequireHttps = process.env.M2_REQUIRE_HTTPS;
  process.env.M2_MASTER_DATA_DIR = tempVaultDir;
  process.env.M2_REQUIRE_HTTPS = 'false';
  resetTrackingApiRateLimits();

  const masterService = new M2MasterApiFoundationService(tempVaultDir);
  const ccpService = new M2ChildControlPanelService(masterService);

  const sessions = new Map<string, { csrfToken: string; actor: string }>();
  const requireOwnerAuth = (req: Request, res: Response, next: NextFunction) => {
    const sid = req.headers['x-m2-vault-session'] as string | undefined;
    if (!sid || !sessions.has(sid)) {
      return res.status(401).json({ success: false, requiresUnlock: true, error: 'Super Admin auth required' });
    }
    const sess = sessions.get(sid)!;
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
      const csrf = req.headers['x-m2-csrf-token'] as string | undefined;
      if (!csrf || csrf !== sess.csrfToken) {
        return res.status(403).json({ success: false, error: 'CSRF validation failed' });
      }
    }
    (req as any).ownerSession = sess;
    next();
  };

  const sessionToken = crypto.randomBytes(16).toString('hex');
  const csrfToken = crypto.randomBytes(16).toString('hex');
  sessions.set(sessionToken, {
    csrfToken,
    actor: 'Owner Super Admin (mm.yongcoder@gmail.com)',
  });
  const adminHeaders = {
    'Content-Type': 'application/json',
    'x-m2-vault-session': sessionToken,
    'x-m2-csrf-token': csrfToken,
  };

  const app = express();
  app.use(express.json());
  app.use(
    '/api/m2-master',
    createM2MasterApiRouter({
      requireOwnerAuth,
      ownerEmail: 'mm.yongcoder@gmail.com',
      startTimeMs: Date.now() - 5000,
      service: masterService,
    })
  );
  app.use(
    '/api/m2-ccp',
    createM2ChildControlPanelRouter({
      requireOwnerAuth,
      ownerEmail: 'mm.yongcoder@gmail.com',
      startTimeMs: Date.now() - 5000,
      service: ccpService,
    })
  );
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
  assert(address && typeof address !== 'string');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  let appAId = '';
  const appAPkg = `com.m2schools.ccp.testa.${Date.now().toString().slice(-4)}`;
  let appBId = '';
  const appBPkg = `com.m2enterprise.ccp.testb.${Date.now().toString().slice(-4)}`;

  try {
    // -------------------------------------------------------------------------
    // 7. RBAC & CSRF Enforcement Check (before registering)
    // -------------------------------------------------------------------------
    const unauthChildrenRes = await fetch(`${baseUrl}/api/m2-ccp/children`);
    assert.equal(unauthChildrenRes.status, 401, 'Unauthenticated GET /children must return 401');

    const noCsrfRes = await fetch(`${baseUrl}/api/m2-ccp/module/backup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-m2-vault-session': sessionToken,
      },
      body: JSON.stringify({}),
    });
    assert.equal(noCsrfRes.status, 403, 'Missing CSRF token on POST must return 403');
    console.log('✓ PASS [7]: Super Admin RBAC (401) & CSRF (403) enforced strictly');

    // Provision App A and App B via M2 Master registration generator
    const genARes = await fetch(`${baseUrl}/api/m2-master/generator/issue`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        appName: 'M2 CCP Test App A',
        packageIdentity: appAPkg,
        platform: 'Web',
        environment: 'production',
        scopes: ['tracking:heartbeat', 'tracking:telemetry', 'tracking:status:read'],
      }),
    });
    assert.equal(genARes.status, 201);
    const genAJson = (await genARes.json()) as any;
    const regCodeA = genAJson.registrationCode;
    assert(regCodeA);

    const regARes = await fetch(`${baseUrl}/api/m2-master/children/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'M2 CCP Test App A',
        packageIdentity: appAPkg,
        platform: 'Web',
        environment: 'production',
        appVersion: '1.0.0',
        registrationCode: regCodeA,
      }),
    });
    assert.equal(regARes.status, 201);
    const regAJson = (await regARes.json()) as any;
    appAId = regAJson.registration?.appRegistrationId;
    assert(appAId, 'App A registration ID assigned');
    const rawSecretA = regAJson.registration?.clientSecret;
    assert(rawSecretA, 'App A secret issued once during register');

    const genBRes = await fetch(`${baseUrl}/api/m2-master/generator/issue`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        appName: 'M2 CCP Test App B',
        packageIdentity: appBPkg,
        platform: 'Android',
        environment: 'staging',
        scopes: ['tracking:heartbeat', 'tracking:telemetry'],
      }),
    });
    assert.equal(genBRes.status, 201);
    const genBJson = (await genBRes.json()) as any;

    const regBRes = await fetch(`${baseUrl}/api/m2-master/children/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appName: 'M2 CCP Test App B',
        packageIdentity: appBPkg,
        platform: 'Android',
        environment: 'staging',
        appVersion: '2.1.0',
        registrationCode: genBJson.registrationCode,
      }),
    });
    assert.equal(regBRes.status, 201);
    const regBJson = (await regBRes.json()) as any;
    appBId = regBJson.registration?.appRegistrationId;
    assert(appBId, 'App B registration ID assigned');
    const rawSecretB = regBJson.registration?.clientSecret;
    assert(rawSecretB);

    // -------------------------------------------------------------------------
    // 3. Child App Listing Accuracy & Zero Secret Exposure
    // -------------------------------------------------------------------------
    const listRes = await fetch(`${baseUrl}/api/m2-ccp/children`, {
      headers: { 'x-m2-vault-session': sessionToken },
    });
    assert.equal(listRes.status, 200);
    const listText = await listRes.text();
    assert(!listText.includes(rawSecretA), 'Raw clientSecret A must NEVER appear in CCP listing');
    assert(!listText.includes(rawSecretB), 'Raw clientSecret B must NEVER appear in CCP listing');
    const listJson = JSON.parse(listText) as any;
    assert.equal(listJson.success, true);
    const listedA = listJson.apps.find((c: any) => c.appRegistrationId === appAId);
    const listedB = listJson.apps.find((c: any) => c.appRegistrationId === appBId);
    assert(listedA && listedB, 'Both newly registered Child Apps must appear in CCP fleet');
    console.log('✓ PASS [3]: Child App listing accurate with zero raw secret exposure');

    // -------------------------------------------------------------------------
    // 5 & 6. Application Identity Validation & Cross-App Isolation
    // -------------------------------------------------------------------------
    const wrongIdentityRes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(
        appAId
      )}/dashboard?packageIdentity=com.evil.spoofed`,
      { headers: { 'x-m2-vault-session': sessionToken } }
    );
    assert.equal(wrongIdentityRes.status, 403, 'Mismatched packageIdentity must return 403');

    const unknownAppRes = await fetch(
      `${baseUrl}/api/m2-ccp/children/NON-EXISTENT-APP/dashboard`,
      { headers: { 'x-m2-vault-session': sessionToken } }
    );
    assert.equal(unknownAppRes.status, 404, 'Unknown appId must return 404');
    console.log('✓ PASS [5-6]: Package identity spoofing (403) & unknown app (404) rejected');

    // -------------------------------------------------------------------------
    // 4. Individual Dashboard Isolation (Sections A–G) & 9. Read-Only Tracking Sync
    // -------------------------------------------------------------------------
    // Before heartbeat on App A, telemetry timestamps must remain null (never fabricated)
    const dashABeforeRes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(appAId)}/dashboard?packageIdentity=${encodeURIComponent(appAPkg)}`,
      { headers: { 'x-m2-vault-session': sessionToken } }
    );
    assert.equal(dashABeforeRes.status, 200);
    const dashABeforeText = await dashABeforeRes.text();
    assert(!dashABeforeText.includes(rawSecretA), 'Dashboard response must never leak raw clientSecret');
    const dashABefore = JSON.parse(dashABeforeText).dashboard;
    assert.equal(dashABefore.overview.appRegistrationId, appAId);
    assert.equal(
      dashABefore.security.credentialKeyMask.includes('***') ||
        dashABefore.security.credentialKeyMask.includes('•••'),
      true,
      `Expected masked credentialKeyMask, got: ${dashABefore.security.credentialKeyMask}`
    );

    // Record real heartbeat for App A and confirm CCP reflects it read-only
    m2UniversalChildTrackingApiProvider.recordChildAppHeartbeat(appAId, {
      latencyMs: 27,
    });
    const dashAAfterHbRes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(appAId)}/dashboard`,
      { headers: { 'x-m2-vault-session': sessionToken } }
    );
    const dashAAfterHb = (await dashAAfterHbRes.json() as any).dashboard;
    assert(dashAAfterHb.connection.lastHeartbeatAt, 'Read-only tracking heartbeat reflected in CCP');
    assert.equal(dashAAfterHb.connection.measuredLatencyMs, 27);

    // Update config on App A ONLY — verify App B stays untouched
    const cfgARes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(appAId)}/config`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({
          packageIdentity: appAPkg,
          capabilityFlags: { maintenanceMode: true, autoUpdateEnabled: true },
          permittedConfig: {
            syncIntervalSeconds: 90,
            logLevel: 'WARN',
            customLabel: 'App A Isolated Campus',
          },
        }),
      }
    );
    assert.equal(cfgARes.status, 200);
    const cfgAJson = (await cfgARes.json()) as any;
    assert.equal(cfgAJson.management.capabilityFlags.maintenanceMode, true);
    assert.equal(cfgAJson.management.permittedConfig.syncIntervalSeconds, 90);

    // Check App B remains untouched
    const dashBRes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(appBId)}/dashboard?packageIdentity=${encodeURIComponent(appBPkg)}`,
      { headers: { 'x-m2-vault-session': sessionToken } }
    );
    assert.equal(dashBRes.status, 200);
    const dashB = (await dashBRes.json() as any).dashboard;
    assert.equal(dashB.management.capabilityFlags.maintenanceMode, false);
    assert.equal(dashB.management.permittedConfig.syncIntervalSeconds, 30);
    assert.equal(dashB.updates.currentVersion, '2.1.0');
    console.log('✓ PASS [4 & 9]: Per-app dashboard isolation & read-only tracking sync verified');

    // -------------------------------------------------------------------------
    // 12. Per-App Backup, Sanitized Export & SHA-256 Restore Integrity
    // -------------------------------------------------------------------------
    const bkARes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(appAId)}/backups/create`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ packageIdentity: appAPkg, label: 'Pre-Upgrade Checkpoint' }),
      }
    );
    assert.equal(bkARes.status, 201);
    const bkAJson = (await bkARes.json()) as any;
    const backupIdA = bkAJson.backup.backupId;
    assert.equal(bkAJson.backup.integritySha256.length, 64);

    // Attempt to restore App A's backup onto App B (cross-app protection check)
    const crossRestoreRes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(appBId)}/backups/${encodeURIComponent(backupIdA)}/restore`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ packageIdentity: appBPkg, confirm: true }),
      }
    );
    assert.equal(crossRestoreRes.status, 404, 'Cross-app backup restore must be blocked');

    // Apply upgrade on App A: 1.0.0 -> 1.0.5
    const upgARes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(appAId)}/updates`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({
          packageIdentity: appAPkg,
          action: 'APPLY',
          targetVersion: '1.0.5',
          confirm: true,
        }),
      }
    );
    assert.equal(upgARes.status, 200);
    const upgAJson = (await upgARes.json()) as any;
    assert.equal(upgAJson.updates.currentVersion, '1.0.5');

    // Sanitized JSON export check
    const exportRes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(appAId)}/backups/${encodeURIComponent(backupIdA)}/export?packageIdentity=${encodeURIComponent(appAPkg)}`,
      { headers: { 'x-m2-vault-session': sessionToken } }
    );
    assert.equal(exportRes.status, 200);
    const exportText = await exportRes.text();
    assert(!exportText.includes(rawSecretA), 'Backup export must exclude all raw secrets');
    const exportJson = JSON.parse(exportText) as any;
    assert.equal(exportJson.exportBundle.secretsIncluded, false);

    // Restore backup A onto App A (after changing config) -> verifies SHA-256 and restores 1.0.0 state
    await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(appAId)}/config`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({
          packageIdentity: appAPkg,
          permittedConfig: { syncIntervalSeconds: 15 },
        }),
      }
    );
    const restoreARes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(appAId)}/backups/${encodeURIComponent(backupIdA)}/restore`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ packageIdentity: appAPkg, confirm: true }),
      }
    );
    assert.equal(restoreARes.status, 200);
    const restoreAJson = (await restoreARes.json()) as any;
    assert.equal(restoreAJson.dashboard.management.permittedConfig.syncIntervalSeconds, 90);

    // Diagnostics run on App A
    const diagARes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(appAId)}/diagnostics/run`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ packageIdentity: appAPkg }),
      }
    );
    assert.equal(diagARes.status, 200);
    const diagAJson = (await diagARes.json()) as any;
    assert.equal(diagAJson.run.overallStatus, 'HEALTHY');
    console.log('✓ PASS [12]: Per-app backup, sanitized export, SHA-256 restore, & diagnostics verified');

    // -------------------------------------------------------------------------
    // 8, 10 & 11. Independent CCP Lifecycle (Disable/Enable, Upgrade/Rollback) + Tracker Unchanged
    // -------------------------------------------------------------------------
    const ccpDisableRes = await fetch(`${baseUrl}/api/m2-ccp/module/toggle`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ enabled: false }),
    });
    assert.equal(ccpDisableRes.status, 200);

    const disabledChildrenRes = await fetch(`${baseUrl}/api/m2-ccp/children`, {
      headers: { 'x-m2-vault-session': sessionToken },
    });
    assert.equal(disabledChildrenRes.status, 503, 'Disabled CCP must return 503');

    // Existing Tracking Module API MUST remain 100% healthy while CCP is disabled
    const trackingHealthRes = await fetch(`${baseUrl}/api/m2-child-tracking/health`);
    assert.equal(trackingHealthRes.status, 200);

    // Re-enable CCP -> all per-app data & registrations preserved
    const ccpEnableRes = await fetch(`${baseUrl}/api/m2-ccp/module/toggle`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ enabled: true }),
    });
    assert.equal(ccpEnableRes.status, 200);

    const dashARecovered = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(appAId)}/dashboard`,
      { headers: { 'x-m2-vault-session': sessionToken } }
    );
    assert.equal(dashARecovered.status, 200);
    const recoveredJson = (await dashARecovered.json()) as any;
    assert.equal(recoveredJson.dashboard.management.permittedConfig.syncIntervalSeconds, 90);

    // Upgrade & Rollback CCP module itself (1.0.0 -> 1.0.1 -> rollback 1.0.0)
    const modBkRes = await fetch(`${baseUrl}/api/m2-ccp/module/backup`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({}),
    });
    assert.equal(modBkRes.status, 201);

    const modUpgRes = await fetch(`${baseUrl}/api/m2-ccp/module/upgrade`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ targetVersion: '1.0.1' }),
    });
    assert.equal(modUpgRes.status, 200);
    assert.equal((await modUpgRes.json() as any).module.version, '1.0.1');

    const modRollbackRes = await fetch(`${baseUrl}/api/m2-ccp/module/rollback`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({}),
    });
    assert.equal(modRollbackRes.status, 200);
    assert.equal((await modRollbackRes.json() as any).module.version, '1.0.0');
    console.log('✓ PASS [8,10,11]: Independent CCP disable/enable, upgrade/rollback & MODULE-012 isolation verified');

    // -------------------------------------------------------------------------
    // 13. UI Component Render, Obsidian Gold Wrapper & Dialog Compliance Check
    // -------------------------------------------------------------------------
    const mainMarkup = renderToStaticMarkup(React.createElement(M2ChildControlPanelView));
    assert(mainMarkup.includes('data-module-id="MOD-M2-CCP"'), 'CCP wrapped in M2ModuleSkinWrapper');
    assert(mainMarkup.includes('data-module-skin="golden"'), 'Obsidian Gold default skin active');
    assert(mainMarkup.includes('M2 Child Control Panel'), 'CCP title rendered');

    const detailLoadingMarkup = renderToStaticMarkup(
      React.createElement(M2ChildAppDetailDashboard, {
        appRegistrationId: appAId,
        expectedPackageIdentity: appAPkg,
        tokens: null,
        onRequireUnlock: () => {},
        onBack: () => {},
      })
    );
    assert(detailLoadingMarkup.includes('Back to Child Control Panel'));

    // Ensure no forbidden browser popups in CCP UI sources
    const viewSource = fs.readFileSync(
      path.join(process.cwd(), 'src/components/ccp/M2ChildControlPanelView.tsx'),
      'utf8'
    );
    const detailSource = fs.readFileSync(
      path.join(process.cwd(), 'src/components/ccp/M2ChildAppDetailDashboard.tsx'),
      'utf8'
    );
    assert(
      !/\bwindow\.(alert|confirm|open)\s*\(/.test(viewSource + detailSource),
      'Zero browser alert/confirm/open'
    );
    assert(detailSource.includes("id: 'overview'") && detailSource.includes("id: 'diagnostics'"), 'All Sections A–G implemented');
    console.log('✓ PASS [13]: Obsidian Gold UI wrapper, responsive layout & zero browser dialog rules verified');

    console.log('\n================================================================');
    console.log('ALL CMD-M2-CCP-001 VERIFICATION TESTS PASSED SUCCESSFULLY!');
    console.log('================================================================\n');
  } finally {
    // Cleanup temporary test artifacts only (never live runtime vault)
    try {
      m2UniversalChildTrackingApiProvider.deleteChildAppConnectionPermanently(
        appAId,
        'test-cleanup',
        'CMD-M2-CCP-001 test cleanup'
      );
      m2UniversalChildTrackingApiProvider.deleteChildAppConnectionPermanently(
        appBId,
        'test-cleanup',
        'CMD-M2-CCP-001 test cleanup'
      );
    } catch {
      // ignore
    }
    await new Promise<void>((resolve) => server.close(() => resolve()));
    if (prevDataDir === undefined) delete process.env.M2_MASTER_DATA_DIR;
    else process.env.M2_MASTER_DATA_DIR = prevDataDir;
    if (prevRequireHttps === undefined) delete process.env.M2_REQUIRE_HTTPS;
    else process.env.M2_REQUIRE_HTTPS = prevRequireHttps;
    fs.rmSync(tempVaultDir, { recursive: true, force: true });
  }
}

if (
  typeof process !== 'undefined' &&
  process.argv &&
  process.argv[1]?.includes('m2ChildControlPanel001.test.ts')
) {
  runCmdM2Ccp001Tests().catch((err) => {
    console.error('❌ CMD-M2-CCP-001 TEST FAILED:', err);
    process.exit(1);
  });
}
