// src/tests/m2VisibilityEngineUiCleaner.test.ts
// Automated Test Suite for M2 MASTER — CMD 7:
// Visibility Engine Upgrade with M2 UI Cleaner & Universal UI Governance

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

import { m2VisibilityEngine } from '../services/m2VisibilityEngine';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';

function runTests() {
  console.log('================================================================');
  console.log('M2 MASTER — CMD 7: VISIBILITY ENGINE UPGRADE & UI CLEANER TESTS');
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
  // 1. PRESERVATION OF EXISTING VISIBILITY ENGINE IDENTITY
  // -------------------------------------------------------------------------
  console.log('\n--- 1. Authoritative Identity & Single Source of Truth ---');
  const allModules = m2AuthoritativeModuleRegistryService.getAllModules();
  const visibilityModule = allModules.find(
    (m) => m.id === 'NAV-004' || m.id === 'MOD-CVE' || m.name.toLowerCase().includes('visibility')
  );

  assert(
    !!visibilityModule,
    'Existing Visibility Engine identity preserved in Authoritative Registry',
    `Found: ${visibilityModule?.id} - ${visibilityModule?.name}`
  );

  assert(
    visibilityModule?.id === 'NAV-004',
    'Visibility Engine preserves canonical module ID NAV-004',
    `Actual: ${visibilityModule?.id}`
  );

  // Ensure M2 UI Cleaner is NOT registered as a competing/separate module
  const separateCleanerModule = allModules.find(
    (m) => m.id === 'MOD-UI-CLEANER' || m.id === 'M2-UI-CLEANER' || m.name === 'M2 UI Cleaner'
  );
  assert(
    !separateCleanerModule,
    'M2 UI Cleaner is NOT registered as a standalone module (strictly internal capability)'
  );

  // -------------------------------------------------------------------------
  // 2. M2 UI CLEANER INTERNAL CAPABILITY ON VISIBILITY ENGINE
  // -------------------------------------------------------------------------
  console.log('\n--- 2. Internal Capability Integration on M2VisibilityEngine ---');
  assert(
    typeof m2VisibilityEngine.uiCleaner === 'object' && m2VisibilityEngine.uiCleaner !== null,
    'm2VisibilityEngine.uiCleaner capability object exists'
  );

  assert(
    m2VisibilityEngine.uiCleaner.version === '3.0.0-ENTERPRISE',
    'm2VisibilityEngine.uiCleaner version is 3.0.0-ENTERPRISE',
    `Actual: ${m2VisibilityEngine.uiCleaner.version}`
  );

  // Ensure default profile is CLEAN_NORMAL
  m2VisibilityEngine.uiCleaner.resetPolicy();
  const initialPolicy = m2VisibilityEngine.uiCleaner.getPolicy();
  assert(
    initialPolicy.activeProfile === 'CLEAN_NORMAL',
    'Default UI Cleaner profile is CLEAN_NORMAL'
  );
  assert(
    initialPolicy.hideInternalExecutionSteps === true,
    'Internal execution steps are hidden by default'
  );
  assert(
    initialPolicy.preserveActionableErrors === true,
    'Actionable errors are preserved by default'
  );
  assert(
    initialPolicy.preserveSecurityWarnings === true,
    'Security warnings are preserved by default'
  );

  // -------------------------------------------------------------------------
  // 3. EXECUTION STEP VISIBILITY IN NORMAL VS DIAGNOSTIC PROFILES
  // -------------------------------------------------------------------------
  console.log('\n--- 3. Execution Step Visibility in Normal vs Diagnostic Profiles ---');
  m2VisibilityEngine.uiCleaner.setProfile('CLEAN_NORMAL');

  const normalStepResult = m2VisibilityEngine.uiCleaner.shouldShowExecutionStep({
    moduleId: 'MOD-DASH',
    elementId: 'step_1_orchestration',
    semanticType: 'EXECUTION_STEP',
    detailText: 'Step 1: Initializing internal pipeline',
  });
  assert(
    normalStepResult === false,
    'CLEAN_NORMAL profile hides internal execution steps'
  );

  const stringStepResult = m2VisibilityEngine.uiCleaner.shouldShowExecutionStep(
    'Phase 2: Executing database sync',
    'MOD-FINANCE'
  );
  assert(
    stringStepResult === false,
    'CLEAN_NORMAL profile hides string-based execution step'
  );

  // Switch to DIAGNOSTIC_ADVANCED
  m2VisibilityEngine.uiCleaner.setProfile('DIAGNOSTIC_ADVANCED');
  const diagnosticPolicy = m2VisibilityEngine.uiCleaner.getPolicy();
  assert(
    diagnosticPolicy.activeProfile === 'DIAGNOSTIC_ADVANCED',
    'Profile switched to DIAGNOSTIC_ADVANCED'
  );

  const diagStepResult = m2VisibilityEngine.uiCleaner.shouldShowExecutionStep({
    moduleId: 'MOD-DASH',
    elementId: 'step_1_orchestration',
    semanticType: 'EXECUTION_STEP',
    detailText: 'Step 1: Initializing internal pipeline',
  });
  assert(
    diagStepResult === true,
    'DIAGNOSTIC_ADVANCED profile shows internal execution steps for diagnostic inspection'
  );

  // Switch back to CLEAN_NORMAL
  m2VisibilityEngine.uiCleaner.setProfile('CLEAN_NORMAL');

  // -------------------------------------------------------------------------
  // 4. PRESERVATION OF EDUCATIONAL CONTENT & USER CHECKLISTS
  // -------------------------------------------------------------------------
  console.log('\n--- 4. Educational Content & User Checklist Preservation ---');
  // Educational content must NEVER be filtered out even in CLEAN_NORMAL
  const eduTutorialResult = m2VisibilityEngine.uiCleaner.shouldShowExecutionStep({
    moduleId: 'MOD-ACADEMY',
    elementId: 'lesson-step-1',
    semanticType: 'EDUCATIONAL_TUTORIAL',
    detailText: 'Step 1: Open your journal ledger',
    isEducational: true,
  });
  assert(
    eduTutorialResult === true,
    'Educational tutorials are preserved and visible in normal UI'
  );

  const userChecklistResult = m2VisibilityEngine.uiCleaner.shouldShowExecutionStep({
    moduleId: 'MOD-NOTES',
    elementId: 'user-task-1',
    semanticType: 'USER_CHECKLIST',
    detailText: 'Checklist Step 1: Submit quarterly review',
  });
  assert(
    userChecklistResult === true,
    'User checklists and notes are preserved and visible in normal UI'
  );

  const bugReproResult = m2VisibilityEngine.uiCleaner.shouldShowExecutionStep(
    'Bug Reproduction Step 1: Click the Disconnect button',
    'MOD-NOTES'
  );
  assert(
    bugReproResult === true,
    'Bug reproduction steps in notes are recognized and preserved'
  );

  // -------------------------------------------------------------------------
  // 5. PRESERVATION OF ACTIONABLE ERRORS & SECURITY WARNINGS
  // -------------------------------------------------------------------------
  console.log('\n--- 5. Actionable Errors & Security Warnings Preservation ---');
  const secWarnResult = m2VisibilityEngine.uiCleaner.shouldShowTechnicalMetadata({
    moduleId: 'MOD-SEC',
    elementId: 'sec-rule-violation',
    semanticType: 'SECURITY_WARNING',
    detailText: 'Warning: TLS certificate expires in 2 days. Renew immediately.',
  });
  assert(
    secWarnResult === true,
    'Security warnings are NEVER hidden in normal UI'
  );

  const actionableErrResult = m2VisibilityEngine.uiCleaner.shouldShowTechnicalMetadata({
    moduleId: 'MOD-UPDATE',
    elementId: 'err-disk-space',
    semanticType: 'ACTIONABLE_RESULT',
    detailText: 'Disk storage full (98%). Free 1.2 GB to enable updates.',
  });
  assert(
    actionableErrResult === true,
    'Actionable error results are NEVER hidden in normal UI'
  );

  // -------------------------------------------------------------------------
  // 6. EXEMPT TECHNICAL DIAGNOSTIC TOOLS
  // -------------------------------------------------------------------------
  console.log('\n--- 6. Exempt Technical Diagnostic Tools ---');
  const advSystemStepResult = m2VisibilityEngine.uiCleaner.shouldShowExecutionStep({
    moduleId: 'MOD-ADVANCED-SYSTEM',
    elementId: 'cve_pipeline_trace',
    semanticType: 'EXECUTION_STEP',
    detailText: 'CVE Step 1: Verify sha256 checksum',
  });
  assert(
    advSystemStepResult === true,
    'MOD-ADVANCED-SYSTEM is exempt: allows detailed diagnostic pipeline display'
  );

  const crashedCentreStepResult = m2VisibilityEngine.uiCleaner.shouldShowExecutionStep({
    moduleId: 'MOD-CRASHED-CENTRE',
    elementId: 'stack_trace_step_1',
    semanticType: 'EXECUTION_STEP',
    detailText: 'Crash analysis frame 0',
  });
  assert(
    crashedCentreStepResult === true,
    'MOD-CRASHED-CENTRE is exempt: allows crash triage trace display'
  );

  // -------------------------------------------------------------------------
  // 7. USER-FACING STATUS FORMATTING & PROGRESS NORMALIZATION
  // -------------------------------------------------------------------------
  console.log('\n--- 7. User-Facing Status Formatting & Progress ---');
  const backupReq = m2VisibilityEngine.uiCleaner.formatUserStatus('STEP1_BACKUP_REQUIRED');
  assert(
    backupReq.label === 'Backup Required Before Proceeding' && backupReq.tone === 'warning',
    'STEP1_BACKUP_REQUIRED formats to user-friendly label with warning tone',
    JSON.stringify(backupReq)
  );

  const runningStatus = m2VisibilityEngine.uiCleaner.formatUserStatus('RUNNING');
  assert(
    runningStatus.label === 'Executing Operation...' && runningStatus.tone === 'progress',
    'RUNNING formats to user-friendly label with progress tone',
    JSON.stringify(runningStatus)
  );

  const completedStatus = m2VisibilityEngine.uiCleaner.formatUserStatus('COMPLETED');
  assert(
    completedStatus.label === 'Operational & Verified' && completedStatus.tone === 'success',
    'COMPLETED formats to user-friendly label with success tone',
    JSON.stringify(completedStatus)
  );

  const failedStatus = m2VisibilityEngine.uiCleaner.formatUserStatus('BACKUP_FAILED');
  assert(
    failedStatus.label === 'Action Required: Operation Halted' && failedStatus.tone === 'error',
    'BACKUP_FAILED formats to actionable label with error tone',
    JSON.stringify(failedStatus)
  );

  // Progress normalization
  const progress30 = m2VisibilityEngine.uiCleaner.getCleanProgress(3, 10, 'Processing Assets');
  assert(
    progress30.percent === 30 && progress30.label === 'Processing Assets',
    'getCleanProgress computes 30% progress with label',
    JSON.stringify(progress30)
  );

  const progress100 = m2VisibilityEngine.uiCleaner.getCleanProgress(5, 5);
  assert(
    progress100.percent === 100 && progress100.label === 'Completed',
    'getCleanProgress handles 100% completion label',
    JSON.stringify(progress100)
  );

  // -------------------------------------------------------------------------
  // 8. MODULE INTEGRATION CONTRACT & PLATFORM CLEANLINESS AUDIT
  // -------------------------------------------------------------------------
  console.log('\n--- 8. Module Integration Contract & Platform Cleanliness Audit ---');
  // Test valid contract
  const validModContract = m2VisibilityEngine.uiCleaner.validateModuleIntegration({
    id: 'MOD-ERP-ANALYTICS',
    name: 'ERP Analytics',
    navigation: { targetTab: 'analytics' },
    ownedCmds: [],
  });
  assert(
    validModContract.valid === true,
    'validateModuleIntegration approves compliant module'
  );

  // Test violating module (attempting to expose internal steps directly in navigation)
  const invalidModContract = m2VisibilityEngine.uiCleaner.validateModuleIntegration({
    id: 'MOD-BAD-PIPELINE',
    name: 'Bad Pipeline',
    navigation: { targetTab: 'step-by-step-internal-view' },
  });
  assert(
    invalidModContract.valid === false && invalidModContract.violations.length > 0,
    'validateModuleIntegration detects raw step-by-step navigation violation',
    invalidModContract.violations.join('; ')
  );

  // Full platform audit
  const platformAudit = m2VisibilityEngine.uiCleaner.getRegisteredModulesAudit();
  assert(
    platformAudit.length >= 20,
    `Platform audit evaluates all registered modules (count: ${platformAudit.length})`
  );

  const allHaveValidStatus = platformAudit.every(
    (a) => a.status === 'COMPLIANT' || a.status === 'EXEMPT_TECHNICAL_TOOL' || a.status === 'NEEDS_CLEANING'
  );
  assert(
    allHaveValidStatus,
    'All audited modules have a valid cleanliness status'
  );

  // Summary
  console.log('\n================================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
