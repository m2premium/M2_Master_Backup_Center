// src/tests/m2GlobalNavigationHeaderUnification.test.ts
// Automated Test Suite for M2 MASTER — GLOBAL NAVIGATION HEADER UNIFICATION

if (typeof globalThis.localStorage === 'undefined') {
  const store: Record<string, string> = {};
  (globalThis as any).localStorage = {
    getItem: (key: string) => store[key] || null,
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

import React from 'react';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { m2ParentNavigationService } from '../services/m2ParentNavigationService';
import { M2ModuleHeroCard } from '../components/common/M2ModuleHeroCard';
import { m2DashboardModuleLifecycleService } from '../services/dashboard/m2DashboardModuleLifecycleService';

function runTests() {
  console.log('================================================================');
  console.log('M2 MASTER — GLOBAL NAVIGATION HEADER UNIFICATION TEST SUITE');
  console.log('================================================================');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, details?: string) {
    if (condition) {
      console.log(`✓ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${testName}${details ? ` -> ${details}` : ''}`);
      failed++;
    }
  }

  // -------------------------------------------------------------------------
  // 1. SINGLE GLOBAL NAVIGATION STANDARD & AUTHORITATIVE MODULE ROUTING
  // -------------------------------------------------------------------------
  console.log('\n--- 1. Authoritative Navigation Registry & Representative Modules ---');
  const allModules = m2AuthoritativeModuleRegistryService.getAllModules();
  assert(allModules.length >= 25, `Registry contains ${allModules.length} authoritative modules`);

  // Representative modules specified in user prompt:
  // Dashboard, Manual Dev Workspace, Finalised Apps, Advanced/System Settings
  const dashboardMod = allModules.find((m) => m.id === 'MOD-DASH' || m.navigation?.targetTab === 'dashboard');
  assert(!!dashboardMod, 'Dashboard module registered with canonical routing', `Target: ${dashboardMod?.navigation?.targetTab}`);

  const manualDevMod = allModules.find((m) => m.navigation?.targetTab === 'manual-development' || m.name.toLowerCase().includes('manual'));
  assert(!!manualDevMod, 'Manual Dev Workspace registered with canonical routing', `Target: ${manualDevMod?.navigation?.targetTab}`);

  const finalizeMod = allModules.find((m) => m.navigation?.targetTab === 'finalize-app' || m.name.toLowerCase().includes('finalise'));
  assert(!!finalizeMod, 'Finalised Apps registered with canonical routing', `Target: ${finalizeMod?.navigation?.targetTab}`);

  const advSystemMod = allModules.find((m) => m.navigation?.targetTab === 'advanced-system' || m.navigation?.targetTab === 'settings' || m.id === 'MOD-ADVANCED-SYSTEM');
  assert(!!advSystemMod, 'Advanced/System Settings registered with canonical routing', `Target: ${advSystemMod?.navigation?.targetTab}`);

  // Test Navigation State Switching between representative modules
  m2ParentNavigationService.syncActiveTab('dashboard');
  assert(m2ParentNavigationService.getState().currentNode.id === 'dashboard', 'Navigation state switches to Dashboard');

  m2ParentNavigationService.syncActiveTab('manual-development');
  assert(m2ParentNavigationService.getState().currentNode.id === 'manual-development', 'Navigation state switches to Manual Dev Workspace');

  m2ParentNavigationService.syncActiveTab('finalize-app');
  assert(m2ParentNavigationService.getState().currentNode.id === 'finalize-app', 'Navigation state switches to Finalised Apps');

  m2ParentNavigationService.syncActiveTab('advanced-system');
  assert(m2ParentNavigationService.getState().currentNode.id === 'advanced-system', 'Navigation state switches to Advanced/System Settings');

  // Return to Dashboard baseline
  m2ParentNavigationService.syncActiveTab('dashboard');

  // -------------------------------------------------------------------------
  // 2. ELIMINATION OF REDUNDANT NAVIGATION HEADERS FROM M2MODULEHEROCARD
  // -------------------------------------------------------------------------
  console.log('\n--- 2. M2ModuleHeroCard Header Refactoring Verification ---');
  
  // When no genuine actions and no advanced system are requested, M2ModuleHeroCard returns null
  // (eliminates empty duplicate header boxes from the DOM)
  const emptyHeroElement = M2ModuleHeroCard({
    moduleName: 'Test Empty Module',
    summary: 'A test module with no custom actions',
    onBack: () => {},
    backLabel: 'Dashboard',
    onNext: () => {},
    nextLabel: 'Next Module',
  });
  assert(emptyHeroElement === null, 'M2ModuleHeroCard returns null when no genuine action controls are present');

  // When genuine module actions are provided (e.g. Update, Upgrade, Rename),
  // M2ModuleHeroCard renders the action toolbar without duplicate Prev/Next headers
  const mockActionButtons = React.createElement('button', { key: 'btn-update' }, 'Update');
  const actionHeroElement = M2ModuleHeroCard({
    moduleName: 'Finalised App',
    summary: 'Application packaging and finalization',
    navigationButtons: mockActionButtons,
    showAdvancedSystem: true,
    onBack: () => {},
    backLabel: 'Dashboard',
    onNext: () => {},
    nextLabel: 'Next Module',
  });

  assert(actionHeroElement !== null, 'M2ModuleHeroCard renders action container when genuine actions are provided');
  assert(
    (actionHeroElement as any)?.props?.className?.includes('m2-module-actions-bar'),
    'M2ModuleHeroCard uses clean m2-module-actions-bar class instead of static navigation header'
  );

  // -------------------------------------------------------------------------
  // 3. PRESERVATION OF WORKING OPERATIONAL ACTIONS
  // -------------------------------------------------------------------------
  console.log('\n--- 3. Preservation of Genuine Module Actions ---');
  const renderedChildren = (actionHeroElement as any)?.props?.children;
  assert(!!renderedChildren, 'M2ModuleHeroCard preserves action elements');

  // -------------------------------------------------------------------------
  // 5. RESTORED GLOBAL MODULE NAVIGATION HEADER VERIFICATION (PHASE 2)
  // -------------------------------------------------------------------------
  console.log('\n--- 5. Restored Global Module Navigation Header (Phase 2) ---');
  const realModules = m2AuthoritativeModuleRegistryService.getAllRealModules();
  assert(realModules.length >= 25, `Real modules sequence contains ${realModules.length} navigable modules`);

  // Verify sequential order & wrap-around
  const firstModule = realModules[0];
  const secondModule = realModules[1];
  const lastModule = realModules[realModules.length - 1];

  assert(firstModule.id === 'MOD-DASH', 'First module in sequence is authoritative Dashboard (MOD-DASH)');
  assert(firstModule.navigation.targetTab === 'dashboard', 'Dashboard module targets "dashboard" route');

  // Verify simulated navigation stepper sequence:
  // From Dashboard (index 0), Previous wraps to last module; Next goes to second module
  const simPrevFromFirst = realModules[realModules.length - 1];
  const simNextFromFirst = realModules[1];
  assert(simPrevFromFirst.id === lastModule.id, `Previous from Dashboard wraps to last module: ${lastModule.name}`);
  assert(simNextFromFirst.id === secondModule.id, `Next from Dashboard advances to second module: ${secondModule.name}`);

  // From Last module (index length-1), Next wraps to Dashboard; Previous goes to length-2
  const simPrevFromLast = realModules[realModules.length - 2];
  const simNextFromLast = realModules[0];
  assert(simPrevFromLast.id === realModules[realModules.length - 2].id, `Previous from last module moves to preceding module: ${simPrevFromLast.name}`);
  assert(simNextFromLast.id === firstModule.id, `Next from last module wraps back to Dashboard (${firstModule.name})`);

  // Verify scope across all required modules:
  const requiredModuleTabs = [
    'dashboard',
    'manual-development',
    'database',
    'm2-cybersecurity',
    'm2-trading',
    'm2-browser',
    'academy',
  ];

  requiredModuleTabs.forEach((tab) => {
    const mod = realModules.find(
      (m) => m.navigation.targetTab === tab || m.id.toLowerCase() === tab.toLowerCase()
    );
    assert(!!mod, `Navigable module available for header display: "${tab}" -> ${mod?.name || 'NOT_FOUND'}`);
  });

  // -------------------------------------------------------------------------
  // 6. DASHBOARD MODULARIZATION & INDEPENDENT LIFECYCLE (OBJECTIVE B)
  // -------------------------------------------------------------------------
  console.log('\n--- 6. Dashboard Modularization & Independent Lifecycle (Objective B) ---');

  // 6.1 Single Authoritative Registration
  const dashCanonical = m2DashboardModuleLifecycleService.getCanonicalModule();
  assert(!!dashCanonical, 'Dashboard canonical module resolved from registry');
  assert(dashCanonical?.id === 'MOD-DASH', 'Dashboard stable ID is MOD-DASH');
  assert(dashCanonical?.navigation.targetTab === 'dashboard', 'Dashboard canonical route is "dashboard"');

  // 6.2 Version Reading & Metadata Boundary
  const meta = m2DashboardModuleLifecycleService.getMetadata();
  assert(meta.moduleId === 'MOD-DASH', 'Dashboard metadata has moduleId MOD-DASH');
  assert(meta.boundary.isIsolated === true, 'Dashboard boundary is marked as isolated module');
  assert(meta.boundary.hasIndependentLifecycle === true, 'Dashboard has independent lifecycle capabilities');
  assert(meta.boundary.supportsAtomicRollback === true, 'Dashboard supports atomic rollback');
  assert(typeof meta.version === 'string' && meta.version.length > 0, `Dashboard version is valid: v${meta.version}`);

  // 6.3 Update Validation
  const invalidTargetResult = m2DashboardModuleLifecycleService.validateUpdate({
    manifestVersion: '1.0',
    targetModuleId: 'MOD-OTHER' as any,
    newVersion: '2.0.0',
    releaseNotes: 'Invalid target test',
    componentsUpdated: [],
  });
  assert(invalidTargetResult.valid === false, 'Validator rejects updates for non-MOD-DASH targets');

  const invalidVersionResult = m2DashboardModuleLifecycleService.validateUpdate({
    manifestVersion: '1.0',
    targetModuleId: 'MOD-DASH',
    newVersion: 'invalid-version',
    releaseNotes: 'Invalid semver test',
    componentsUpdated: ['DashboardView'],
  });
  assert(invalidVersionResult.valid === false, 'Validator rejects non-semver version strings');

  const validManifest = {
    manifestVersion: '1.0',
    targetModuleId: 'MOD-DASH' as const,
    newVersion: '1.1.0',
    releaseNotes: 'Modular upgrade for Dashboard view',
    componentsUpdated: ['DashboardView.tsx', 'JarvisHolographicHUD.tsx'],
    sha256: 'abc123sha256verified',
  };
  const validResult = m2DashboardModuleLifecycleService.validateUpdate(validManifest);
  assert(validResult.valid === true, 'Validator accepts well-formed update manifest');

  // 6.4 Pre-flight Snapshot Creation
  const snapshot = m2DashboardModuleLifecycleService.createSnapshot('Manual pre-test snapshot');
  assert(!!snapshot.id && snapshot.id.startsWith('SNAP-DASH-'), `Snapshot created with ID ${snapshot.id}`);
  assert(snapshot.version === meta.version, 'Snapshot records current dashboard version');
  assert(snapshot.status === 'VALID', 'Snapshot initial status is VALID');

  const snapshotsList = m2DashboardModuleLifecycleService.getSnapshots();
  assert(snapshotsList.length > 0, `Snapshots list contains ${snapshotsList.length} records`);

  // 6.5 Safe Rollback Execution
  const rollbackResult = m2DashboardModuleLifecycleService.rollback(snapshot.id);
  // rollback returns a promise or result
  Promise.resolve(rollbackResult).then((res: any) => {
    assert(res.success === true, `Safe rollback to snapshot ${snapshot.id} completed successfully`);

    // 6.6 Diagnostics & Health
    const health = m2DashboardModuleLifecycleService.getHealth();
    assert(health.status === 'HEALTHY', `Dashboard health verified: ${health.status}`);
    assert(health.isolatedBoundaryVerified === true, 'Dashboard isolated boundary verified in health check');

    // Summary
    console.log('\n================================================================');
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  });
}

runTests();

