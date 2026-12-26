// src/tests/m2EcosystemAndRemoveConsole030.test.ts
// Comprehensive verification suite for CMD-029 (M2 Master Ecosystem Transformation)
// and CMD-030 (Permanent Removal of M2 Master Console MOD-M2-CONSOLE).

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import {
  isDecommissionedModule,
  m2AuthoritativeModuleRegistryService,
} from '../services/m2AuthoritativeModuleRegistryService.js';
import {
  M2_ECOSYSTEM_CHILD_APPS,
  M2_ECOSYSTEM_IDENTITY,
} from '../data/parentChildAppRegistryData.js';
import { M2EcosystemService } from '../server/m2EcosystemService.js';

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`  ✓ PASS: ${name}`);
    passed++;
  } catch (err: any) {
    console.error(`  ✗ FAIL: ${name} -> ${err?.message || err}`);
    failed++;
  }
}

console.log('\n====================================================================');
console.log(' M2 MASTER ECOSYSTEM — CMD-029 & CMD-030 VERIFICATION SUITE');
console.log('====================================================================\n');

// 1. Identity Transformation
test('Identity constants reflect M2 Master Ecosystem Solutions', () => {
  assert.equal(M2_ECOSYSTEM_IDENTITY.companyName, 'M2 Master Ecosystem Solutions');
  assert.equal(M2_ECOSYSTEM_IDENTITY.productName, 'M2 Master Ecosystem Solutions');
  assert.equal(M2_ECOSYSTEM_IDENTITY.displayNameUpper, 'M2 MASTER ECOSYSTEM SOLUTIONS');
  assert.equal(M2_ECOSYSTEM_IDENTITY.roadmapChildAppsCount, 15);
});

test('Active HTML, PWA manifest, and metadata.json use M2 Master Ecosystem Solutions', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const viteCfg = fs.readFileSync('vite.config.ts', 'utf8');
  const meta = JSON.parse(fs.readFileSync('metadata.json', 'utf8'));
  assert.match(html, /<title>M2 Master Ecosystem Solutions/);
  assert.match(viteCfg, /name:\s*'M2 Master Ecosystem Solutions'/);
  assert.equal(meta.name, 'M2 Master Ecosystem Solutions');
  assert.doesNotMatch(meta.description, /M2 Browser|M2 Academy/);
});

// 2. M2 Master Console Permanent Removal (CMD-030)
test('MOD-M2-CONSOLE is permanently absent from authoritative registry', () => {
  const mods = m2AuthoritativeModuleRegistryService.getAllModules();
  assert.equal(mods.some((m) => m.id === 'MOD-M2-CONSOLE'), false);
  assert.equal(m2AuthoritativeModuleRegistryService.getModuleById('MOD-M2-CONSOLE'), undefined);
  assert.equal(isDecommissionedModule({ id: 'MOD-M2-CONSOLE', navigation: { targetTab: 'ai-master-console' } }), true);
  assert.equal(isDecommissionedModule({ id: 'ANY', navigation: { targetTab: 'master-console' } }), true);
});

test('Dedicated M2 Master Console source files and tests are deleted', () => {
  assert.equal(fs.existsSync('src/components/console/M2MasterConsoleView.tsx'), false);
  assert.equal(fs.existsSync('src/components/LauncherConsoleView.tsx'), false);
  assert.equal(fs.existsSync('src/components/EnterpriseLauncherConsoleView.tsx'), false);
  assert.equal(fs.existsSync('src/tests/m2MasterConsoleAndFloatingNavButton.test.ts'), false);
});

test('Shared dependency m2ChildAppBridgeService.ts is preserved for Child Tracker', () => {
  assert.equal(fs.existsSync('src/services/m2ChildAppBridgeService.ts'), true);
});

// 3. Retained 13 Official Parent Platform Modules + Control Panel + AI Console
test('All 13 official Parent Platform modules remain registered and active', () => {
  const requiredIds = [
    'MODULE-002', // Advanced System Settings
    'MODULE-007', // Global Communication
    'MODULE-011', // Satellite
    'MODULE-012', // Child Tracker
    'MOD-M2-ALPHA', // Alpha
    'NAV-004', // Visible
    'MOD-005-DB', // Database
    'MODULE-005', // Update Center
    'MOD-013-BACKUP', // Backup Center
    'MODULE-003', // Themes Module
    'MOD-M2-SOCIAL-MEDIA', // Social Media
    'MOD-M2-CCP', // Control Panel
    'MOD-AI-CONSOLE', // AI Console
  ];
  const all = m2AuthoritativeModuleRegistryService.getAllModulesRaw();
  for (const id of requiredIds) {
    const found = all.find((m) => m.id === id);
    assert.ok(found, `Missing retained module ${id}`);
  }
  assert.ok(all.some((m) => m.id === 'MOD-M2-CCP' && m.status === 'ACTIVE'), 'Control Panel must remain ACTIVE');
  assert.ok(all.some((m) => m.id === 'MOD-AI-CONSOLE' && m.status === 'ACTIVE'), 'AI Console must remain ACTIVE');
});

// 4. Backup Safety
test('CMD-028 and CMD-030 pre-removal backup archives exist and manifests are verified', () => {
  assert.equal(fs.existsSync('backups/BCK-PRE-DEL-028-MY0XYCEB.zip'), true);
  assert.equal(fs.existsSync('backups/BCK-PRE-DEL-030-DAA8E50C.zip'), true);
  const m30 = JSON.parse(fs.readFileSync('backups/BCK-PRE-DEL-030-DAA8E50C.manifest.json', 'utf8'));
  assert.equal(m30.verified, true);
  assert.equal(m30.fileEntryCount, 13);
});

// 5. Authoritative 15-App Roadmap Registry Truthfulness
test('15 independent child apps: 7 roadmap + 8 rebuilds, zero fake ACTIVE, zero invented URLs', () => {
  assert.equal(M2_ECOSYSTEM_CHILD_APPS.length, 15);
  assert.equal(M2_ECOSYSTEM_CHILD_APPS.filter((a) => a.group === 'EXISTING_ROADMAP').length, 7);
  assert.equal(M2_ECOSYSTEM_CHILD_APPS.filter((a) => a.group === 'INDEPENDENT_REBUILD').length, 8);
  assert.equal(M2_ECOSYSTEM_CHILD_APPS.some((a) => a.lifecycleStatus === 'ACTIVE'), false);
  assert.equal(M2_ECOSYSTEM_CHILD_APPS.some((a) => a.applicationUrl !== null), false);
  assert.equal(M2_ECOSYSTEM_CHILD_APPS.some((a) => a.backupStatus === 'VERIFIED'), false);
  const names = M2_ECOSYSTEM_CHILD_APPS.map((a) => a.name.toLowerCase());
  assert.equal(names.some((n) => n.includes('manual work') || n.includes('preview') || n.includes('finalised') || n.includes('master console')), false);
});

// 6. Backend Ecosystem Service: Auth, HMAC, Dedup, Privacy, Tickets, Domains
const eco = new M2EcosystemService({ stateFilePath: null, encryptionSecret: 'test-only-secret-key-32-chars-min' });

test('Cannot mark unconnected planned app ACTIVE without verified report', () => {
  const res = eco.updateLifecycleStatus('M2-APP-WALLET', 'ACTIVE', 'owner@test');
  assert.equal(res.success, false);
  assert.equal(res.statusCode, 409);
});

let walletServiceKey = '';
let walletHmacSecret = '';

test('Provisioning per-app credentials stores only hashed key and transitions to REGISTERED', () => {
  const res = eco.provisionServiceCredentials('M2-APP-WALLET', 'owner@test');
  assert.equal(res.success, true);
  assert.equal(res.statusCode, 201);
  assert.ok(res.serviceKey && res.hmacSigningSecret);
  walletServiceKey = res.serviceKey!;
  walletHmacSecret = res.hmacSigningSecret!;
  const app = eco.getAppById('M2-APP-WALLET')!;
  assert.equal(app.lifecycleStatus, 'REGISTERED');
  assert.equal(app.hasServiceKey, true);
});

test('HMAC-SHA256 authenticated report accepted, duplicate deduplicated, sensitive fields blocked', () => {
  const ts = String(Date.now());
  const reportId = 'RPT-TEST-0001';
  const bodyObj = {
    version: '1.0.0',
    environment: 'PRODUCTION',
    deploymentStatus: 'DEPLOYED',
    healthStatus: 'HEALTHY',
    backupStatus: 'VERIFIED',
    // No backupVerifiedProofRef -> must NOT claim VERIFIED
    summary: 'Wallet healthy check',
  };
  const rawBody = JSON.stringify(bodyObj);
  const sig = crypto
    .createHmac('sha256', walletHmacSecret)
    .update(`${ts}.${reportId}.${rawBody}`, 'utf8')
    .digest('hex');

  // Invalid signature rejected
  const badAuth = eco.verifyChildRequestAuth({
    appId: 'M2-APP-WALLET',
    signature: '00'.repeat(32),
    timestamp: ts,
    reportId,
    rawBody,
    requireReplayHeaders: true,
  });
  assert.equal(badAuth.authenticated, false);
  assert.equal(badAuth.statusCode, 401);

  // Stale timestamp rejected
  const staleAuth = eco.verifyChildRequestAuth({
    appId: 'M2-APP-WALLET',
    serviceKey: walletServiceKey,
    timestamp: String(Date.now() - 10 * 60 * 1000),
    reportId,
    rawBody,
    requireReplayHeaders: true,
  });
  assert.equal(staleAuth.authenticated, false);
  assert.equal(staleAuth.reasonCode, 'TIMESTAMP_OUT_OF_WINDOW');

  // Valid HMAC accepted
  const goodAuth = eco.verifyChildRequestAuth({
    appId: 'M2-APP-WALLET',
    signature: sig,
    timestamp: ts,
    reportId,
    rawBody,
    requireReplayHeaders: true,
  });
  assert.equal(goodAuth.authenticated, true);
  assert.equal(goodAuth.authMethod, 'HMAC_SHA256');

  const ingested = eco.ingestChildReport({
    app: goodAuth.app!,
    reportId,
    timestamp: ts,
    authMethod: goodAuth.authMethod!,
    body: bodyObj,
  });
  assert.equal(ingested.success, true);
  assert.equal(ingested.duplicate, false);
  assert.equal(ingested.report?.backupStatus, 'PENDING_VERIFICATION');
  assert.equal(eco.getAppById('M2-APP-WALLET')?.lifecycleStatus, 'ACTIVE');

  // Idempotent duplicate ignored
  const dup = eco.ingestChildReport({
    app: goodAuth.app!,
    reportId,
    timestamp: ts,
    authMethod: goodAuth.authMethod!,
    body: bodyObj,
  });
  assert.equal(dup.success, true);
  assert.equal(dup.duplicate, true);

  // Sensitive payload rejected
  const badField = eco.ingestChildReport({
    app: goodAuth.app!,
    reportId: 'RPT-TEST-0002',
    timestamp: ts,
    authMethod: goodAuth.authMethod!,
    body: { ...bodyObj, password: 'leaked-value' },
  });
  assert.equal(badField.success, false);
  assert.equal(badField.reasonCode, 'PROHIBITED_SENSITIVE_FIELD');
});

test('Complaint/Incident ticket full lifecycle + cross-app isolation', () => {
  const created = eco.createTicket({
    appId: 'M2-APP-WALLET',
    title: 'Checkout webhook timeout',
    description: 'Intermittent 504 on webhook dispatch from regional relay.',
    category: 'HEALTH_INCIDENT',
    severity: 'HIGH',
    submittedBy: 'M2-APP-WALLET',
    originType: 'CHILD_APP_REPORT',
    actorRole: 'CHILD_SERVICE',
  });
  assert.equal(created.success, true);
  const ref = created.ticket!.ticketRef;
  assert.match(ref, /^M2-TKT-\d{8}-[A-F0-9]{4}$/);
  assert.equal(created.ticket?.status, 'RECEIVED');

  // Cross-app child note rejected
  const cross = eco.addChildTicketNote(ref, 'M2-APP-SCHOOLS', 'Trying to read/comment cross app');
  assert.equal(cross.success, false);
  assert.equal(cross.statusCode, 403);

  // Parent updates status and responds
  const ack = eco.updateTicketByParent(ref, { status: 'ACKNOWLEDGED', parentResponse: 'Investigating relay pool.' }, 'owner@test');
  assert.equal(ack.success, true);
  assert.ok(ack.ticket?.acknowledgedAt);

  const res = eco.updateTicketByParent(ref, { status: 'RESOLVED', parentResponse: 'Relay pool scaled and verified.' }, 'owner@test');
  assert.equal(res.success, true);
  assert.ok(res.ticket?.resolvedAt);
  assert.equal(res.ticket?.auditHistory.length, 3);
  assert.equal(eco.getAppById('M2-APP-WALLET')?.openTicketsCount, 0);
});

test('Domain management validates HTTPS and rejects javascript:/localhost', () => {
  const badJs = eco.updateDomainConfig('M2-APP-WALLET', { freeDomain: 'javascript:alert(1)' }, 'owner@test');
  assert.equal(badJs.success, false);
  const badLocal = eco.updateDomainConfig('M2-APP-WALLET', { freeDomain: 'http://localhost:3000' }, 'owner@test');
  assert.equal(badLocal.success, false);
  const okHttps = eco.updateDomainConfig(
    'M2-APP-WALLET',
    { freeDomain: 'https://m2-wallet-example.run.app', stage: 'STAGE_A_ACTIVE' },
    'owner@test'
  );
  assert.equal(okHttps.success, true);
  assert.equal(okHttps.app?.domain.stage, 'STAGE_A_ACTIVE');
});

console.log('\n====================================================================');
console.log(` SUMMARY: ${passed} PASSED, ${failed} FAILED`);
console.log('====================================================================\n');

if (failed > 0) process.exit(1);
