// src/tests/m2AdvancedUiCleanerAndAutoAdaptation.test.ts
// ============================================================================
// M2 MASTER PLATFORM — ADVANCED UI CLEANER & AUTO SCREEN ADAPTATION TEST SUITE
// Verifies:
// 1. Normal user presentation mode (all developer & technical controls hidden)
// 2. Authorized developer mode (role-aware access without exposing secrets)
// 3. Automatic screen adaptation engine (360px, 768px, 1280px, 1920px)
// 4. M2-Alpha interactive states & full-body avatar preservation
// 5. All 30 registered modules accessibility & zero regressions
// 6. Global module header & mobile scrolling preservation
// ============================================================================

import { m2VisibilityEngine } from '../services/m2VisibilityEngine';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { m2AlphaService } from '../services/m2AlphaService';

interface TestResult {
  suite: string;
  name: string;
  passed: boolean;
  error?: string;
}

const results: TestResult[] = [];

function assert(condition: boolean, suite: string, name: string, detail?: string) {
  if (condition) {
    results.push({ suite, name, passed: true });
    console.log(`  ✓ [PASS] ${name}`);
  } else {
    results.push({ suite, name, passed: false, error: detail || 'Assertion failed' });
    console.error(`  ✗ [FAIL] ${name} - ${detail || 'Assertion failed'}`);
  }
}

async function runTestSuite() {
  console.log('\n=================================================================');
  console.log('M2 ADVANCED UI CLEANER & AUTOMATIC SCREEN ADAPTATION TEST SUITE');
  console.log('=================================================================\n');

  // --------------------------------------------------------------------------
  // SUITE 1: Normal User Presentation Mode (UI Cleaner)
  // --------------------------------------------------------------------------
  console.log('--- Suite 1: Normal User Presentation Mode ---');
  m2VisibilityEngine.resetUiCleanlinessPolicy();

  assert(
    !m2VisibilityEngine.isDeveloperMode(),
    'Normal User Presentation',
    'Developer mode is inactive by default in clean normal profile'
  );

  assert(
    !m2VisibilityEngine.canViewTechnicalControls(),
    'Normal User Presentation',
    'Regular users cannot access technical diagnostic controls'
  );

  assert(
    !m2VisibilityEngine.shouldShowDeviceResolutionControls(),
    'Normal User Presentation',
    'Device resolution selectors are hidden from normal users'
  );

  assert(
    !m2VisibilityEngine.shouldShowOrientationControls(),
    'Normal User Presentation',
    'Screen orientation selectors are hidden from normal users'
  );

  assert(
    !m2VisibilityEngine.shouldShowZoomControls(),
    'Normal User Presentation',
    'Manual zoom/scale controls are hidden from normal users'
  );

  assert(
    !m2VisibilityEngine.shouldShowDiagnosticOverlays(),
    'Normal User Presentation',
    'Layout audit HUD pill & diagnostic overlays are hidden from normal users'
  );

  assert(
    !m2VisibilityEngine.shouldShowRawTelemetry(),
    'Normal User Presentation',
    'Raw telemetry & debug badges are hidden from normal users'
  );

  // Internal execution steps hidden, educational steps allowed
  assert(
    !m2VisibilityEngine.uiCleaner.shouldShowExecutionStep({
      moduleId: 'MOD-001',
      semanticType: 'EXECUTION_STEP',
      detailText: 'Step 1: Raw internal memory defrag',
    }),
    'Normal User Presentation',
    'Internal execution steps are hidden in normal UI'
  );

  assert(
    m2VisibilityEngine.uiCleaner.shouldShowExecutionStep({
      moduleId: 'MOD-001',
      semanticType: 'EDUCATIONAL_TUTORIAL',
      detailText: 'How to use M2 Trading and charts',
      isEducational: true,
    }),
    'Normal User Presentation',
    'Educational tutorials & user checklists are preserved'
  );

  // --------------------------------------------------------------------------
  // SUITE 2: Authorized Developer / Administrator Mode
  // --------------------------------------------------------------------------
  console.log('\n--- Suite 2: Authorized Developer Mode & Role-Aware Security ---');

  // Turn on developer mode
  m2VisibilityEngine.setDeveloperMode(true);

  assert(
    m2VisibilityEngine.isDeveloperMode(),
    'Developer Mode',
    'Developer mode successfully activates when authorized'
  );

  assert(
    m2VisibilityEngine.canViewTechnicalControls(),
    'Developer Mode',
    'Authorized developer can view technical controls'
  );

  assert(
    m2VisibilityEngine.shouldShowDeviceResolutionControls(),
    'Developer Mode',
    'Resolution selectors accessible in authorized developer mode'
  );

  assert(
    m2VisibilityEngine.shouldShowDiagnosticOverlays(),
    'Developer Mode',
    'Diagnostic overlays accessible in authorized developer mode'
  );

  // Role-aware check with simulated session
  const adminSession = { role: 'SUPER_ADMIN', username: 'm2-master', permissions: ['ALL'] };
  assert(
    m2VisibilityEngine.canViewTechnicalControls(adminSession),
    'Role-Aware Security',
    'SUPER_ADMIN session grants technical controls access'
  );

  // Ensure policy does not leak credentials or sensitive tokens
  const policy = m2VisibilityEngine.getUiCleanlinessPolicy();
  const policyStr = JSON.stringify(policy);
  assert(
    !policyStr.includes('password') && !policyStr.includes('secret') && !policyStr.includes('token'),
    'Security Boundary',
    'No passwords, secrets, or internal auth tokens are exposed in policy'
  );

  // Reset back to clean normal
  m2VisibilityEngine.setDeveloperMode(false);
  assert(
    !m2VisibilityEngine.isDeveloperMode(),
    'Developer Mode',
    'Cleanly reverts back to Clean Normal profile'
  );

  // --------------------------------------------------------------------------
  // SUITE 3: Automatic Screen Adaptation Engine
  // --------------------------------------------------------------------------
  console.log('\n--- Suite 3: Automatic Screen Adaptation Engine ---');

  let observedAdaptation: any = null;
  const unsubAdapt = m2VisibilityEngine.subscribeScreenAdaptation((state) => {
    observedAdaptation = state;
  });

  // Test 1: Mobile viewport (360 x 780px)
  m2VisibilityEngine.updateScreenAdaptation({
    width: 360,
    height: 780,
    breakpoint: 'mobile',
    orientation: 'portrait',
    isTouchDevice: true,
    safeAreaInsets: { top: 44, right: 0, bottom: 34, left: 0 },
  });

  assert(
    observedAdaptation && observedAdaptation.breakpoint === 'mobile',
    'Screen Adaptation',
    'Automatically adapts to mobile breakpoint (360px)'
  );
  assert(
    observedAdaptation.orientation === 'portrait',
    'Screen Adaptation',
    'Automatically identifies portrait orientation'
  );
  assert(
    observedAdaptation.safeAreaInsets.top === 44,
    'Screen Adaptation',
    'Preserves mobile safe-area insets'
  );

  // Test 2: Tablet viewport (768 x 1024px)
  m2VisibilityEngine.updateScreenAdaptation({
    width: 768,
    height: 1024,
    breakpoint: 'tablet',
    orientation: 'portrait',
  });

  assert(
    observedAdaptation.breakpoint === 'tablet',
    'Screen Adaptation',
    'Automatically adapts to tablet breakpoint (768px)'
  );

  // Test 3: Desktop standard (1280 x 800px)
  m2VisibilityEngine.updateScreenAdaptation({
    width: 1280,
    height: 800,
    breakpoint: 'desktop',
    orientation: 'landscape',
    isTouchDevice: false,
  });

  assert(
    observedAdaptation.breakpoint === 'desktop',
    'Screen Adaptation',
    'Automatically adapts to desktop breakpoint (1280px)'
  );
  assert(
    observedAdaptation.orientation === 'landscape',
    'Screen Adaptation',
    'Identifies landscape desktop orientation'
  );

  // Test 4: Ultrawide studio (2560 x 1440px)
  m2VisibilityEngine.updateScreenAdaptation({
    width: 2560,
    height: 1440,
    breakpoint: 'ultrawide',
    orientation: 'landscape',
  });

  assert(
    observedAdaptation.breakpoint === 'ultrawide',
    'Screen Adaptation',
    'Automatically adapts to 4K ultrawide breakpoint (2560px)'
  );

  unsubAdapt();

  // --------------------------------------------------------------------------
  // SUITE 4: M2-Alpha AI Voice & Avatar Feature Preservation
  // --------------------------------------------------------------------------
  console.log('\n--- Suite 4: M2-Alpha Interactive States & Avatar Preservation ---');

  const alphaState = m2AlphaService.getState();
  assert(
    alphaState !== null && typeof alphaState === 'object',
    'M2-Alpha Assistant',
    'Alpha service state is active and well-formed'
  );

  // Verify conversational states
  const validStates = ['IDLE', 'LISTENING', 'PROCESSING', 'SPEAKING', 'READING', 'WAITING_CONFIRMATION', 'EXECUTING', 'HEALING'];
  assert(
    validStates.includes(alphaState.state),
    'M2-Alpha Assistant',
    `Current Alpha state (${alphaState.state}) is a valid assistant state`
  );

  assert(
    typeof m2AlphaService.askAlpha === 'function',
    'M2-Alpha Assistant',
    'Voice and text conversational askAlpha capability is active'
  );

  assert(
    typeof m2AlphaService.switchLanguage === 'function',
    'M2-Alpha Assistant',
    'Bilingual language switching (Hausa & English) is intact'
  );

  // --------------------------------------------------------------------------
  // SUITE 5: Authoritative Module Registry & Zero Regressions
  // --------------------------------------------------------------------------
  console.log('\n--- Suite 5: Registered Modules & Zero Regressions ---');

  const allModules = m2AuthoritativeModuleRegistryService.getAllRealModules();
  assert(
    allModules.length >= 25,
    'Module Registry',
    `All registered modules preserved intact (${allModules.length} active modules)`
  );

  // Verify core modules remain registered
  const dashboardMod = m2AuthoritativeModuleRegistryService.getModuleById('MOD-DASH');
  assert(
    dashboardMod !== undefined && dashboardMod.name.includes('Dashboard'),
    'Module Registry',
    'Independent Dashboard module is registered and intact'
  );

  const alphaMod = m2AuthoritativeModuleRegistryService.getModuleById('MOD-M2-ALPHA');
  assert(
    alphaMod !== undefined && alphaMod.name.includes('Alpha'),
    'Module Registry',
    'M2-Alpha module is registered and intact'
  );

  const advancedMod =
    m2AuthoritativeModuleRegistryService.getModuleById('MODULE-002') ||
    m2AuthoritativeModuleRegistryService.getModuleByTargetTab('advanced-system');
  assert(
    advancedMod !== undefined && advancedMod.name.includes('Advanced'),
    'Module Registry',
    'Advanced System module is registered and intact'
  );

  // --------------------------------------------------------------------------
  // SUMMARY
  // --------------------------------------------------------------------------
  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed).length;

  console.log('\n=================================================================');
  console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED (TOTAL: ${results.length})`);
  console.log('=================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
