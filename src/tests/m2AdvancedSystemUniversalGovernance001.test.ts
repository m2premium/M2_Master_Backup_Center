// src/tests/m2AdvancedSystemUniversalGovernance001.test.ts
// M2-ADVANCED-SYSTEM-UNIVERSAL-GOVERNANCE-001
// Comprehensive Verification Suite: Universal Component Discovery, Hierarchy,
// Module 000 / Channel 000 Boundaries, Service Ownership, DFS Dependency Validation,
// 12-Step Onboarding Protocol, Policy Exceptions & RBAC, Safe Auto-Repair,
// Fail-Safe Continuous Monitor, Authoritative Lock, Backend API Routes, and SSR UI.

if (typeof globalThis.localStorage === 'undefined') {
  const store: Record<string, string> = {};
  (globalThis as any).localStorage = {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: (key: string, val: string) => {
      store[key] = String(val);
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      Object.keys(store).forEach((k) => delete store[k]);
    },
  };
}

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import express, { Request, Response, NextFunction } from 'express';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { m2SystemDiscoveryService } from '../services/m2SystemDiscoveryService';
import { m2SystemGovernanceEngine } from '../services/m2SystemGovernanceEngine';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { m2VisibilityEngine } from '../services/m2VisibilityEngine';
import { M2MasterApiFoundationService } from '../server/m2MasterApiFoundationService';
import { createM2MasterApiRouter } from '../server/m2MasterApiRouter';
import { resetTrackingApiRateLimits } from '../services/m2UniversalChildTrackingSecurity';
import { AdvancedSystemCenterView } from '../components/advanced/AdvancedSystemCenterView';
import { GOVERNANCE_SECTION_CATALOG } from '../components/advanced/UniversalGovernanceSections';
import { SystemExplorerObject } from '../types/m2SystemExplorerTypes';

async function runTests() {
  console.log('=== M2-ADVANCED-SYSTEM-UNIVERSAL-GOVERNANCE-001 VERIFICATION SUITE ===\n');
  let passed = 0;
  let failed = 0;

  function check(condition: boolean, name: string) {
    if (condition) {
      console.log(`✓ PASS: ${name}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${name}`);
      failed++;
      throw new Error(`Assertion failed: ${name}`);
    }
  }

  // -------------------------------------------------------------------------
  // 1. UNIVERSAL HIERARCHICAL DISCOVERY & EXPLICIT MISSING METADATA
  // -------------------------------------------------------------------------
  const allObjects = m2SystemDiscoveryService.getAllSystemExplorerObjects();
  const rawModules = m2AuthoritativeModuleRegistryService.getAllModulesRaw();
  const realModules = m2AuthoritativeModuleRegistryService.getAllRealModules();

  check(allObjects.length > 50, `Discovered universal inventory objects (${allObjects.length})`);

  const levels = new Set(allObjects.map((o) => o.hierarchyLevel));
  check(levels.has('MODULE'), 'Inventory includes MODULE level');
  check(levels.has('SUBMODULE'), 'Inventory includes SUBMODULE level');
  check(levels.has('SECTION'), 'Inventory includes SECTION level');
  check(levels.has('FUNCTION'), 'Inventory includes FUNCTION level');
  check(levels.has('KERNEL'), 'Inventory includes KERNEL (Module 000) level');
  check(levels.has('CHANNEL'), 'Inventory includes CHANNEL (Channel 000) level');
  check(levels.has('API') || levels.has('SERVICE'), 'Inventory includes API / SERVICE level');

  // Verify EVERY raw authoritative module appears in discovered inventory
  const objectIds = new Set(allObjects.map((o) => o.id));
  const missingRawModules = rawModules.filter((m) => !objectIds.has(m.id));
  check(
    missingRawModules.length === 0,
    `All ${rawModules.length} raw authoritative modules discovered (${realModules.length} REAL)`
  );

  // Verify every object has explicit hierarchyPath & owningModuleId
  check(
    allObjects.every((o) => Array.isArray(o.hierarchyPath) && o.hierarchyPath.length >= 2),
    'Every discovered object exposes explicit hierarchyPath breadcrumb'
  );

  // Verify missing metadata is explicitly marked as METADATA_UNAVAILABLE (never fabricated)
  const missingMetaProbe: SystemExplorerObject[] = [
    {
      id: 'TEST-UNSPECIFIED-OBJ',
      name: 'Unregistered Probe Item',
      type: 'Probe',
      category: 'Other',
      summary: '',
      status: 'UNKNOWN',
      statusVariant: 'warning',
      tags: [],
    },
  ];
  const enrichedProbe = m2SystemGovernanceEngine.enrichExplorerObjects(missingMetaProbe)[0];
  check(
    enrichedProbe.owningModuleId === 'METADATA_UNAVAILABLE' &&
      enrichedProbe.owningServiceId === 'METADATA_UNAVAILABLE' &&
      enrichedProbe.metadataAvailability === 'METADATA_UNAVAILABLE' &&
      enrichedProbe.governanceLifecycleStatus === 'NON_COMPLIANT',
    'Missing metadata explicitly flagged METADATA_UNAVAILABLE & NON_COMPLIANT without fabrication'
  );

  // -------------------------------------------------------------------------
  // 2. PAGINATION & SCALED EXPLORER QUERIES
  // -------------------------------------------------------------------------
  const page1 = m2SystemDiscoveryService.getPaginatedSystemExplorerObjects({ page: 1, pageSize: 24 });
  const page2 = m2SystemDiscoveryService.getPaginatedSystemExplorerObjects({ page: 2, pageSize: 24 });
  check(
    page1.items.length === 24 &&
      page1.total === allObjects.length &&
      page1.totalPages === Math.ceil(allObjects.length / 24) &&
      page2.items.length > 0 &&
      page1.items[0].id !== page2.items[0].id,
    `Pagination splits ${allObjects.length} objects across ${page1.totalPages} pages cleanly`
  );

  const fnFilter = m2SystemDiscoveryService.getPaginatedSystemExplorerObjects({
    page: 1,
    pageSize: 50,
    category: 'Functions',
  });
  check(fnFilter.total > 0 && fnFilter.items.every((i) => i.category === 'Functions'), `Functions filter returns ${fnFilter.total} declared functions`);

  // -------------------------------------------------------------------------
  // 3. MODULE 000 vs CHANNEL 000 SEPARATE BOUNDARY INSPECTION
  // -------------------------------------------------------------------------
  const mod000Report = m2SystemDiscoveryService.inspectModule000Boundaries();
  const chn000Report = m2SystemDiscoveryService.inspectChannel000Boundaries();

  check(
    mod000Report.kernelModuleCount === 18 &&
      mod000Report.globalRegistryCount === 30 &&
      mod000Report.isolationCompliant === true &&
      mod000Report.businessLogicLeakCount === 0,
    `Module 000 verified (${mod000Report.kernelModuleCount} kernel modules, ${mod000Report.globalRegistryCount} registries, 0 leaks)`
  );
  check(
    chn000Report.distinctFromModule000 === true &&
      chn000Report.channelModuleId === 'MOD-007' &&
      chn000Report.replayProtectionActive === true &&
      chn000Report.routingIsolationBoundaries.length >= 4,
    `Channel 000 verified separately from Module 000 (Father: ${chn000Report.authoritativeFatherId}, Child Channels: ${chn000Report.registeredChildChannels})`
  );

  // -------------------------------------------------------------------------
  // 4. SERVICE OWNERSHIP MATRIX & REAL DFS DEPENDENCY GRAPH VALIDATOR
  // -------------------------------------------------------------------------
  const ownershipMatrix = m2SystemDiscoveryService.getServiceOwnershipMatrix();
  check(
    ownershipMatrix.length === allObjects.length,
    `Service Ownership Matrix covers all ${ownershipMatrix.length} discovered components`
  );

  const depReport = m2SystemDiscoveryService.validateDependencyGraph();
  check(
    depReport.totalNodes === allObjects.length &&
      depReport.totalEdges > 0 &&
      depReport.circularChains.length === 0 &&
      depReport.aliasMismatches.length > 0,
    `Dependency validator analyzed ${depReport.totalNodes} nodes / ${depReport.totalEdges} edges (cycles=${depReport.circularChains.length}, real aliasDrift=${depReport.aliasMismatches.length}, missing=${depReport.missingDependencies.length})`
  );

  // Verify real 3-color DFS detects synthetic circular dependency chain (CYCLE-A -> CYCLE-B -> CYCLE-A)
  const cyclicTestGraph: SystemExplorerObject[] = [
    {
      id: 'CYCLE-A',
      name: 'Cycle Node A',
      type: 'Module',
      category: 'Modules',
      summary: 'Test node A',
      status: 'ACTIVE',
      statusVariant: 'success',
      tags: [],
      dependencies: ['CYCLE-B'],
    },
    {
      id: 'CYCLE-B',
      name: 'Cycle Node B',
      type: 'Module',
      category: 'Modules',
      summary: 'Test node B',
      status: 'ACTIVE',
      statusVariant: 'success',
      tags: [],
      dependencies: ['CYCLE-A'],
    },
  ];
  const cycleReport = m2SystemGovernanceEngine.validateDependencyGraphFromObjects(cyclicTestGraph);
  check(
    cycleReport.circularChains.length === 1 &&
      cycleReport.circularChains[0].includes('CYCLE-A') &&
      cycleReport.circularChains[0].includes('CYCLE-B') &&
      cycleReport.passedValidation === false,
    `3-color DFS correctly detected synthetic circular dependency: ${cycleReport.circularChains[0]?.join(' -> ')}`
  );

  // -------------------------------------------------------------------------
  // 5. MANDATORY 12-STEP FUTURE COMPONENT ONBOARDING PROTOCOL
  // -------------------------------------------------------------------------
  const rejectNoOwner = m2SystemDiscoveryService.onboardFutureComponent(
    {
      id: 'COMP-NO-OWNER',
      displayName: 'Unowned Test Component',
      componentType: 'CAPABILITY',
      ownerOrParent: '',
      purpose: 'Should fail step 4 due to missing owner/service',
      apiContract: { protocol: 'INTERNAL', endpoints: ['/internal/test'] },
      permissionRequirements: ['DEVELOPER'],
    },
    { actorId: 'SUPER_ADMIN', role: 'SUPER_ADMIN' }
  );
  check(
    !rejectNoOwner.success && rejectNoOwner.failedStep === 'ASSIGN_OWNER',
    '12-Step Onboarding rejects component missing owner/owningServiceId at Step 4 (ASSIGN_OWNER)'
  );

  const rejectNoContract = m2SystemDiscoveryService.onboardFutureComponent(
    {
      id: 'COMP-NO-CONTRACT',
      displayName: 'No Contract Component',
      componentType: 'CAPABILITY',
      ownerOrParent: 'MOD-M2-WORKFLOW',
      owningServiceId: 'SRV-WORKFLOW',
      purpose: 'Should fail step 6',
      permissionRequirements: ['DEVELOPER'],
    },
    { actorId: 'SUPER_ADMIN', role: 'SUPER_ADMIN' }
  );
  check(
    !rejectNoContract.success && rejectNoContract.failedStep === 'VALIDATE_CONTRACTS',
    '12-Step Onboarding rejects component missing API/capability contract at Step 6'
  );

  const rejectNoPerms = m2SystemDiscoveryService.onboardFutureComponent(
    {
      id: 'COMP-NO-PERMS',
      displayName: 'No RBAC Component',
      componentType: 'CAPABILITY',
      ownerOrParent: 'MOD-M2-WORKFLOW',
      owningServiceId: 'SRV-WORKFLOW',
      purpose: 'Should fail step 7',
      apiContract: { protocol: 'INTERNAL', endpoints: ['/api/test'] },
      permissionRequirements: [],
    },
    { actorId: 'SUPER_ADMIN', role: 'SUPER_ADMIN' }
  );
  check(
    !rejectNoPerms.success && rejectNoPerms.failedStep === 'VALIDATE_SECURITY',
    '12-Step Onboarding rejects component missing RBAC permissionRequirements at Step 7'
  );

  const rejectUiCleaner = m2SystemDiscoveryService.onboardFutureComponent(
    {
      id: 'MOD-UI-CLEANER',
      displayName: 'M2 UI Cleaner Module',
      componentType: 'MODULE',
      ownerOrParent: 'CORE',
      owningServiceId: 'M2VisibilityEngine',
      purpose: 'Attempt duplicate UI Cleaner module registration',
      apiContract: { protocol: 'INTERNAL', endpoints: ['/api/ui-cleaner'] },
      permissionRequirements: ['SUPER_ADMIN'],
    },
    { actorId: 'SUPER_ADMIN', role: 'SUPER_ADMIN' }
  );
  check(
    !rejectUiCleaner.success,
    'Visibility Single-Authority policy rejects standalone MOD-UI-CLEANER registration'
  );

  // Test Operator role queues component in PENDING_INTEGRATION
  const operatorOnboard = m2SystemDiscoveryService.onboardFutureComponent(
    {
      id: 'COMP-OPERATOR-PENDING-001',
      displayName: 'Operator Submitted Telemetry Hook',
      componentType: 'CAPABILITY',
      ownerOrParent: 'MOD-ADVANCED-SYSTEM',
      owningServiceId: 'm2SystemDiscoveryService',
      purpose: 'Queue in PENDING_INTEGRATION awaiting Super Admin approval',
      dependencies: ['MOD-ADVANCED-SYSTEM'],
      apiContract: { protocol: 'INTERNAL', endpoints: ['/internal/telemetry-hook'] },
      permissionRequirements: ['OPERATOR'],
    },
    { actorId: 'OP-USER-1', role: 'OPERATOR' }
  );
  check(
    operatorOnboard.success && operatorOnboard.finalLifecycleStatus === 'PENDING_INTEGRATION',
    'Non-admin submission queues in PENDING_INTEGRATION at Step 10 awaiting approval'
  );

  // Test Super Admin completes all 12 steps -> INTEGRATED
  const adminOnboard = m2SystemDiscoveryService.onboardFutureComponent(
    {
      id: 'COMP-ADMIN-VERIFIED-001',
      displayName: 'Verified Telemetry Governor Hook',
      componentType: 'CAPABILITY',
      ownerOrParent: 'MOD-ADVANCED-SYSTEM',
      owningServiceId: 'm2SystemDiscoveryService',
      owningModuleId: 'MOD-ADVANCED-SYSTEM',
      architectureLayer: 'LAYER_2_SERVICES',
      purpose: 'Authoritative governance hook verified end-to-end across all 12 steps',
      dependencies: ['MOD-ADVANCED-SYSTEM'],
      apiContract: { protocol: 'REST', endpoints: ['/api/m2-master/governance/overview'], authRequired: true },
      permissionRequirements: ['SUPER_ADMIN', 'ARCHITECT'],
    },
    { actorId: 'MM-SUPER-ADMIN', role: 'SUPER_ADMIN' }
  );
  check(
    adminOnboard.success &&
      adminOnboard.finalLifecycleStatus === 'INTEGRATED' &&
      adminOnboard.completedSteps.length === 12 &&
      adminOnboard.completedSteps.every((s) => s.status === 'PASSED'),
    'SUPER_ADMIN onboarding completes all 12 mandatory steps (INTEGRATED)'
  );
  check(
    m2SystemDiscoveryService.getAllSystemExplorerObjects().some((o) => o.id === 'COMP-ADMIN-VERIFIED-001'),
    'Newly onboarded component immediately discoverable in Universal System Explorer'
  );

  // Clean up synthetic onboarded test entries afterward or test lifecycle on them
  // -------------------------------------------------------------------------
  // 6. POLICY EXCEPTIONS & LIFECYCLE RBAC ENFORCEMENT
  // -------------------------------------------------------------------------
  const deniedLifecycle = m2SystemDiscoveryService.transitionComponentLifecycle(
    'COMP-ADMIN-VERIFIED-001',
    'DISABLED',
    { actorId: 'VIEWER-01', role: 'VIEWER' },
    'Unauthorized disable attempt'
  );
  check(!deniedLifecycle.success, 'RBAC denies VIEWER attempt to disable governed component');

  const allowedLifecycle = m2SystemDiscoveryService.transitionComponentLifecycle(
    'COMP-ADMIN-VERIFIED-001',
    'MAINTENANCE',
    { actorId: 'MM-SUPER-ADMIN', role: 'SUPER_ADMIN' },
    'Scheduled governance verification maintenance'
  );
  check(allowedLifecycle.success, 'RBAC allows SUPER_ADMIN lifecycle transition to MAINTENANCE');

  const deniedException = m2SystemDiscoveryService.grantPolicyException(
    {
      targetComponentId: 'M2-BROWSER',
      policyCode: 'GVR-CANONICAL-REF-001',
      scope: 'TEMP_ALIAS',
      rationale: 'Unauthorized role test',
    },
    { actorId: 'DEV-01', role: 'DEVELOPER' }
  );
  check(!deniedException.success, 'RBAC rejects DEVELOPER attempt to grant policy exception');

  const grantedException = m2SystemDiscoveryService.grantPolicyException(
    {
      targetComponentId: 'MOD-M2-DEV-ENGINE',
      policyCode: 'GVR-CANONICAL-REF-001',
      scope: 'LEGACY_ALIAS_TRANSITION',
      rationale: 'Temporary alias exemption while canonicalizing MOD-BROWSER reference.',
    },
    { actorId: 'MM-SUPER-ADMIN', role: 'SUPER_ADMIN' }
  );
  check(
    grantedException.success && grantedException.exception?.version === 1 && grantedException.exception?.status === 'ACTIVE',
    `SUPER_ADMIN granted audited policy exception ${grantedException.exception?.exceptionId}`
  );

  const revokeExc = m2SystemDiscoveryService.revokePolicyException(
    grantedException.exception!.exceptionId,
    { actorId: 'MM-SUPER-ADMIN', role: 'SUPER_ADMIN' }
  );
  check(revokeExc.success, 'SUPER_ADMIN revoked policy exception with audit trail');

  // -------------------------------------------------------------------------
  // 7. SAFE AUTO-REPAIR & SUPER ADMIN PROPOSALS (NON-DESTRUCTIVE)
  // -------------------------------------------------------------------------
  const countBeforeRepair = m2SystemDiscoveryService.getAllSystemExplorerObjects().length;
  const repairResult = m2SystemDiscoveryService.runSafeAutoRepairAndGenerateProposals({
    actorId: 'MM-SUPER-ADMIN',
    role: 'SUPER_ADMIN',
  });
  const countAfterRepair = m2SystemDiscoveryService.getAllSystemExplorerObjects().length;
  const proposals = m2SystemDiscoveryService.getRepairProposals();
  check(
    countBeforeRepair === countAfterRepair &&
      proposals.every((p) => p.requiresSuperAdminApproval === true && p.status === 'PENDING'),
    `Safe Auto-Repair preserved all ${countAfterRepair} components (0 deletions) & queued ${proposals.length} Super Admin proposals`
  );

  // -------------------------------------------------------------------------
  // 8. FAIL-SAFE CONTINUOUS GOVERNANCE MONITOR (NON-BLOCKING FAULT TOLERANCE)
  // -------------------------------------------------------------------------
  m2SystemGovernanceEngine.setMonitorFaultHookForTesting(() => {
    throw new Error('SIMULATED_MONITOR_SWEEP_FAULT');
  });
  const faultSnapshot = m2SystemDiscoveryService.getContinuousGovernanceSnapshot();
  check(
    faultSnapshot.failSafeTripped === true &&
      faultSnapshot.lastError === 'SIMULATED_MONITOR_SWEEP_FAULT' &&
      faultSnapshot.monitorActive === true,
    'Continuous monitor fault isolated in fail-safe mode without throwing or crashing'
  );

  m2SystemGovernanceEngine.setMonitorFaultHookForTesting(null);
  const recoveredSnapshot = m2SystemDiscoveryService.getContinuousGovernanceSnapshot();
  check(
    recoveredSnapshot.failSafeTripped === false &&
      recoveredSnapshot.lastError === null &&
      recoveredSnapshot.totalComponents > 50,
    `Continuous monitor recovered cleanly (${recoveredSnapshot.totalComponents} components, ${recoveredSnapshot.compliancePercentage}% compliance, ${recoveredSnapshot.openViolationsCount} open violations)`
  );

  // -------------------------------------------------------------------------
  // 9. AUTHORITATIVE REGISTRY LOCK, MANIFEST, CHECKPOINT & VISIBILITY ENGINE
  // -------------------------------------------------------------------------
  const lockAuthority = m2AuthoritativeModuleRegistryService.getRegistryAuthorityStatus();
  const manifestVerify = m2AuthoritativeModuleRegistryService.verifySignedLockManifest();
  const cpResult = m2AuthoritativeModuleRegistryService.createArchitectureRecoveryCheckpoint(
    'GOV-001 Verification Checkpoint',
    { actor: 'TEST_SUITE', role: 'SUPER_ADMIN', sourceModule: 'MOD-ADVANCED-SYSTEM' }
  );
  const visState = m2VisibilityEngine.getUiCleanlinessPolicy();

  check(
    lockAuthority.lockState === 'NORMAL_LOCKED' && manifestVerify.valid === true,
    `Authoritative Registry LOCKED & Signed Manifest verified (${lockAuthority.architectureVersion})`
  );
  check(cpResult.success, `Non-destructive architecture checkpoint created (${cpResult.checkpoint?.checkpointId})`);
  check(
    visState.activeProfile === 'CLEAN_NORMAL' || visState.activeProfile === 'DIAGNOSTIC_ADVANCED' || visState.activeProfile === 'DEVELOPER',
    `Visibility Engine remains single UI visibility governor (profile=${visState.activeProfile})`
  );

  // Clean up dynamic test components so persistent browser state remains clean
  m2SystemDiscoveryService.unregisterComponent('COMP-OPERATOR-PENDING-001');
  m2SystemDiscoveryService.unregisterComponent('COMP-ADMIN-VERIFIED-001');

  // -------------------------------------------------------------------------
  // 10. EXPRESS BACKEND GOVERNANCE API ROUTES (/api/m2-master/governance/*)
  // -------------------------------------------------------------------------
  const tempVaultDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-gov-api-test-'));
  const prevDataDir = process.env.M2_MASTER_DATA_DIR;
  const prevHttps = process.env.M2_REQUIRE_HTTPS;
  process.env.M2_MASTER_DATA_DIR = tempVaultDir;
  process.env.M2_REQUIRE_HTTPS = 'false';
  resetTrackingApiRateLimits();

  const foundationSvc = new M2MasterApiFoundationService(tempVaultDir);
  const sessions = new Map<string, { csrfToken: string; actor: string }>();
  const validSid = 'gov-test-session-001';
  const validCsrf = 'gov-test-csrf-001';
  sessions.set(validSid, { csrfToken: validCsrf, actor: 'SuperAdminTester' });

  const requireOwnerAuth = (req: Request, res: Response, next: NextFunction) => {
    const sid = req.headers['x-m2-vault-session'] as string | undefined;
    if (!sid || !sessions.has(sid)) {
      return res.status(401).json({ success: false, reasonCode: 'AUTH_REQUIRED' });
    }
    const sess = sessions.get(sid)!;
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
      const csrf = req.headers['x-m2-csrf-token'] as string | undefined;
      if (!csrf || csrf !== sess.csrfToken) {
        return res.status(403).json({ success: false, reasonCode: 'CSRF_INVALID' });
      }
    }
    (req as any).ownerSession = sess;
    next();
  };

  const app = express();
  app.use(express.json());
  app.use(
    '/api/m2-master',
    createM2MasterApiRouter({
      requireOwnerAuth,
      ownerEmail: 'mm.yongcoder@gmail.com',
      startTimeMs: Date.now() - 2000,
      service: foundationSvc,
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  assert(addr && typeof addr !== 'string');
  const apiBase = `http://127.0.0.1:${addr.port}/api/m2-master`;

  try {
    // 10a: Unauthenticated governance request rejected 401
    const unauthRes = await fetch(`${apiBase}/governance/overview`);
    check(unauthRes.status === 401, 'Backend API rejects unauthenticated GET /governance/overview with 401');

    // 10b: Docs endpoint lists governance routes with zero secrets
    const docsRes = await fetch(`${apiBase}/docs`);
    const docsJson: any = await docsRes.json();
    check(
      docsRes.status === 200 &&
        docsJson.endpoints.some((e: any) => e.path === '/api/m2-master/governance/overview') &&
        docsJson.endpoints.some((e: any) => e.path === '/api/m2-master/governance/components/register'),
      'GET /docs exposes all governance endpoint contracts'
    );

    // 10c: Invalid component contract rejected 400 GOVERNANCE_CONTRACT_REJECTED
    const badRegRes = await fetch(`${apiBase}/governance/components/register`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-m2-vault-session': validSid,
        'x-m2-csrf-token': validCsrf,
      },
      body: JSON.stringify({
        id: 'BAD-COMP',
        displayName: 'Missing Fields Probe',
      }),
    });
    const badRegJson: any = await badRegRes.json();
    check(
      badRegRes.status === 400 && badRegJson.reasonCode === 'GOVERNANCE_CONTRACT_REJECTED',
      'POST /governance/components/register rejects incomplete governance contract with 400 GOVERNANCE_CONTRACT_REJECTED'
    );

    // 10d: Valid component contract persists and increments overview
    const goodRegRes = await fetch(`${apiBase}/governance/components/register`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-m2-vault-session': validSid,
        'x-m2-csrf-token': validCsrf,
      },
      body: JSON.stringify({
        id: 'GOV-API-TEST-COMP',
        displayName: 'Governance API Test Service',
        componentType: 'CORE_SERVICE',
        ownerOrParent: 'MOD-ADVANCED-SYSTEM',
        owningServiceId: 'm2SystemDiscoveryService',
        purpose: 'Verify backend encrypted persistence of component governance contract',
        permissionRequirements: ['SUPER_ADMIN'],
        apiContract: { protocol: 'REST', endpoints: ['/api/m2-master/governance/overview'], authRequired: true },
      }),
    });
    check(goodRegRes.status === 201, 'POST /governance/components/register returns 201 for compliant contract');

    // 10e: Paginated GET /governance/components
    const compsRes = await fetch(`${apiBase}/governance/components?page=1&pageSize=10&search=GOV-API-TEST-COMP`, {
      headers: { 'x-m2-vault-session': validSid },
    });
    const compsJson: any = await compsRes.json();
    check(
      compsRes.status === 200 && compsJson.total === 1 && compsJson.items[0].id === 'GOV-API-TEST-COMP',
      'GET /governance/components pagination & search returns persisted contract'
    );

    // 10f: Lifecycle transition endpoint
    const lcRes = await fetch(`${apiBase}/governance/components/GOV-API-TEST-COMP/lifecycle`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-m2-vault-session': validSid,
        'x-m2-csrf-token': validCsrf,
      },
      body: JSON.stringify({ status: 'MAINTENANCE', reason: 'API lifecycle test' }),
    });
    const lcJson: any = await lcRes.json();
    check(lcRes.status === 200 && lcJson.state?.governanceStatus === 'MAINTENANCE', 'POST /governance/components/:id/lifecycle persists MAINTENANCE state');

    // 10g: Exception creation + Overview + Audit endpoints
    const excRes = await fetch(`${apiBase}/governance/exceptions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-m2-vault-session': validSid,
        'x-m2-csrf-token': validCsrf,
      },
      body: JSON.stringify({
        targetComponentId: 'GOV-API-TEST-COMP',
        policyCode: 'GVR-CANONICAL-REF-001',
        scope: 'API_TEST_SCOPE',
        rationale: 'Backend exception route verification',
      }),
    });
    check(excRes.status === 201, 'POST /governance/exceptions creates versioned exception (201)');

    const ovRes = await fetch(`${apiBase}/governance/overview`, {
      headers: { 'x-m2-vault-session': validSid },
    });
    const ovJson: any = await ovRes.json();
    check(
      ovRes.status === 200 &&
        ovJson.persistedContractsCount >= 1 &&
        ovJson.activeExceptionsCount >= 1 &&
        ovJson.lockState === 'NORMAL_LOCKED',
      'GET /governance/overview reports accurate persisted contracts, exceptions, and NORMAL_LOCKED status'
    );

    const audRes = await fetch(`${apiBase}/governance/audit?limit=20`, {
      headers: { 'x-m2-vault-session': validSid },
    });
    const audJson: any = await audRes.json();
    check(
      audRes.status === 200 && audJson.entries.length >= 4,
      `GET /governance/audit returns ${audJson.entries.length} persisted governance audit records`
    );
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    if (prevDataDir === undefined) delete process.env.M2_MASTER_DATA_DIR;
    else process.env.M2_MASTER_DATA_DIR = prevDataDir;
    if (prevHttps === undefined) delete process.env.M2_REQUIRE_HTTPS;
    else process.env.M2_REQUIRE_HTTPS = prevHttps;
    fs.rmSync(tempVaultDir, { recursive: true, force: true });
  }

  // -------------------------------------------------------------------------
  // 11. UI SSR RENDER & STATIC PRESERVATION CHECKS (SECTIONS A-Q)
  // -------------------------------------------------------------------------
  check(
    GOVERNANCE_SECTION_CATALOG.length === 17 &&
      GOVERNANCE_SECTION_CATALOG.map((s) => s.id).join(',') === 'A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q',
    'Universal Governance Sections A through Q completely cataloged (17 sections)'
  );

  const ssrHtml = renderToStaticMarkup(React.createElement(AdvancedSystemCenterView, {}));
  check(
    (ssrHtml.includes('Advanced &amp; System') || ssrHtml.includes('Advanced & System')) &&
      ssrHtml.includes('Governance (A-Q)'),
    'AdvancedSystemCenterView SSR renders cleanly with Governance (A-Q) switcher without runtime errors'
  );

  const advViewSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/advanced/AdvancedSystemCenterView.tsx'),
    'utf8'
  );
  const devEngineMatches = advViewSource.match(/deepWorkbenchTab === 'dev-engine-admin'/g) || [];
  check(
    advViewSource.includes('lg:grid-cols-3 2xl:grid-cols-4') && devEngineMatches.length === 1,
    'AdvancedSystemCenterView preserves 4-column card grid and removes duplicate dev-engine-admin JSX block'
  );

  // Print Verified Summary Metrics for Audit
  const auditViolations = m2SystemDiscoveryService.runGovernanceComplianceAudit();
  const byCategory: Record<string, number> = {};
  auditViolations.forEach((v) => {
    byCategory[v.category] = (byCategory[v.category] || 0) + 1;
  });

  console.log('\n--- VERIFIED GOVERNANCE METRICS SNAPSHOT ---');
  console.log(
    JSON.stringify(
      {
        totalDiscoveredObjects: allObjects.length,
        rawAuthoritativeModules: rawModules.length,
        realNavigableModules: realModules.length,
        module000KernelModules: mod000Report.kernelModuleCount,
        module000Registries: mod000Report.globalRegistryCount,
        channel000ChildNodes: chn000Report.registeredChildChannels,
        dependencyNodes: depReport.totalNodes,
        dependencyEdges: depReport.totalEdges,
        circularChains: depReport.circularChains.length,
        aliasMismatches: depReport.aliasMismatches.length,
        missingDependencies: depReport.missingDependencies.length,
        violationsTotal: auditViolations.length,
        violationsByCategory: byCategory,
        compliancePercentage: recoveredSnapshot.compliancePercentage,
        lockState: lockAuthority.lockState,
        manifestValid: manifestVerify.valid,
      },
      null,
      2
    )
  );

  console.log(`\n=== ALL TESTS PASSED: ${passed} passed, ${failed} failed ===`);
  process.exit(0);
}

runTests().catch((err) => {
  console.error('\nTEST SUITE FAILED:', err);
  process.exit(1);
});
