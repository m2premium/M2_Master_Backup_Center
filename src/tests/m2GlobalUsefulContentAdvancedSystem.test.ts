// src/tests/m2GlobalUsefulContentAdvancedSystem.test.ts
// Test suite for M2 Global Useful-Content & Advanced-System Architecture Rule

if (typeof globalThis.localStorage === 'undefined') {
  const store: Record<string, string> = {};
  (globalThis as any).localStorage = {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, val: string) => { store[key] = String(val); },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { Object.keys(store).forEach(k => delete store[k]); },
  };
}

import { m2ModuleAdvancedSystemService } from '../services/m2ModuleAdvancedSystemService';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';

function runTests() {
  console.log('--- Starting M2 Global Useful-Content & Advanced-System Tests ---');
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`✓ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${testName}`);
      failed++;
    }
  }

  // Test 1: Authoritative Registered Module Resolution (MOD-DASH)
  const dashData = m2ModuleAdvancedSystemService.getModuleAdvancedData('MOD-DASH');
  assert(dashData.moduleId === 'MOD-DASH', 'Resolves Dashboard module ID correctly');
  assert(dashData.moduleName === 'Dashboard', 'Resolves Dashboard module name');
  assert(dashData.checksumSha256 !== undefined && dashData.checksumSha256.length > 10, 'Preserves SHA-256 integrity hash');
  assert(dashData.governingRule !== undefined, 'Preserves governing architectural rule');
  assert(dashData.permissions.zeroTrustEnforced === true, 'Enforces zero-trust permissions');
  assert(dashData.apiEndpoints.length > 0, 'Preserves registered API endpoints');

  // Test 2: Standardized 5-Aspect Structure
  assert(Array.isArray(dashData.dependencies), 'Aspect 2: Dependencies array is present');
  assert(Array.isArray(dashData.providesHooks), 'Aspect 2: Exported hooks array is present');
  assert(typeof dashData.permissions.requiredRole === 'string', 'Aspect 3: RBAC role is defined');
  assert(dashData.diagnostics.healthState !== undefined, 'Aspect 4: Diagnostics health state is defined');
  assert(Array.isArray(dashData.ownedCmds), 'Aspect 5: Commands & functions tree is present');

  // Test 3: Standardized Resolution for M2 Alpha Voice Assistant
  const alphaData = m2ModuleAdvancedSystemService.getModuleAdvancedData('m2-alpha');
  assert(alphaData.moduleName.toLowerCase().includes('alpha'), 'Resolves M2 Alpha module');
  assert(alphaData.targetTab.includes('alpha'), 'Target tab preserved');
  assert(alphaData.tier !== undefined, 'Authoritative tier preserved');

  // Test 4: Custom Technical Data Registration without Information Loss
  m2ModuleAdvancedSystemService.registerCustomTechnicalData('MOD-M2-ALPHA', {
    speechEngine: 'WebSpeechAPI + Offline Neural Synthesis',
    voiceLatencyBudgetMs: 120,
    supportedLanguages: ['en-US', 'ha-NG'],
    internalPipelineGuid: 'alpha-pipe-7749-v8',
  });
  const enrichedAlphaData = m2ModuleAdvancedSystemService.getModuleAdvancedData('MOD-M2-ALPHA');
  assert(enrichedAlphaData.customTechnicalItems !== undefined, 'Custom technical items attached');
  assert(
    enrichedAlphaData.customTechnicalItems?.speechEngine === 'WebSpeechAPI + Offline Neural Synthesis',
    'Custom speechEngine property preserved in Advanced & System'
  );
  assert(
    enrichedAlphaData.customTechnicalItems?.voiceLatencyBudgetMs === 120,
    'Custom voiceLatencyBudgetMs preserved'
  );

  // Test 5: Automatic Synthesis for Future / Dynamic Modules
  const futureModData = m2ModuleAdvancedSystemService.getModuleAdvancedData('future-telemetry-module');
  assert(futureModData.moduleId !== '', 'Future module given canonical ID');
  assert(futureModData.diagnostics.crashIsolationActive === true, 'Future module inherits crash isolation');
  assert(futureModData.governingRule === 'GVR-GLOBAL-REAL-MODULE-RULE-2026', 'Future module inherits global rule');

  // Test 6: Drawer State Machine Management
  m2ModuleAdvancedSystemService.open('MOD-DASH', 'technical');
  let state = m2ModuleAdvancedSystemService.getState();
  assert(state.isOpen === true, 'Drawer opens successfully');
  assert(state.activeModuleId === 'MOD-DASH', 'Drawer targets correct module ID');
  assert(state.activeSection === 'technical', 'Drawer opens requested section');

  m2ModuleAdvancedSystemService.setSection('security');
  state = m2ModuleAdvancedSystemService.getState();
  assert(state.activeSection === 'security', 'Drawer switches sections');

  m2ModuleAdvancedSystemService.setSearchFilter('token');
  state = m2ModuleAdvancedSystemService.getState();
  assert(state.searchFilter === 'token', 'Drawer search filter updates');

  m2ModuleAdvancedSystemService.close();
  state = m2ModuleAdvancedSystemService.getState();
  assert(state.isOpen === false, 'Drawer closes cleanly');

  console.log(`\nTests finished: ${passed} passed, ${failed} failed.`);
  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests();
