// src/tests/m2DeveloperAgentCompleteUpgrade.test.ts
// =========================================================================
// M2 DEVELOPER AGENT COMPLETE UPGRADE — VERIFICATION TEST SUITE
// Specification: CMD 8 / M2 Developer Agent Complete Upgrade
// =========================================================================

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

import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { m2SystemDiscoveryService } from '../services/m2SystemDiscoveryService';
import { m2DeveloperAgentEngine } from '../services/m2DeveloperAgentEngine';
import { m2ProjectInspector } from '../services/developer/m2ProjectInspector';
import { m2CodeProposalEngine } from '../services/developer/m2CodeProposalEngine';
import { m2DevStaticAnalyzer } from '../services/developer/m2DevStaticAnalyzer';
import { m2DevSandboxAndTester } from '../services/developer/m2DevSandboxAndTester';
import { m2CheckpointAndRollbackVault } from '../services/developer/m2CheckpointAndRollbackVault';
import { DevRequest } from '../types/m2DeveloperEngineTypes';

async function runTests() {
  console.log('===============================================================');
  console.log('M2 DEVELOPER AGENT COMPLETE UPGRADE — VERIFICATION TEST SUITE');
  console.log('===============================================================\n');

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

  // -------------------------------------------------------------------------
  // 1. Module Identity & Registry Preservation
  // -------------------------------------------------------------------------
  console.log('--- 1. Module Identity & Single Source of Truth ---');
  const devMod = m2AuthoritativeModuleRegistryService.getModuleById('MOD-M2-DEV-ENGINE');
  assert(devMod !== undefined, 'MOD-M2-DEV-ENGINE is registered in authoritative module registry');
  assert(devMod?.id === 'MOD-M2-DEV-ENGINE', 'Stable module ID preserved: MOD-M2-DEV-ENGINE');
  assert(devMod?.status === 'ACTIVE', 'Authoritative module status is ACTIVE');
  assert(devMod?.registry.classification === 'SYSTEM', 'Classified as SYSTEM (hidden from navbar per clean UI discipline)');
  assert(devMod?.permissions.requiredRole === 'SUPER_ADMIN', 'RBAC requires SUPER_ADMIN for administrative operations');
  assert(devMod?.permissions.zeroTrustEnforced === true, 'Zero-Trust enforcement is verified active');

  // Verify no duplicate registrations
  const allModules = m2AuthoritativeModuleRegistryService.getAllModulesRaw();
  const devEngines = allModules.filter((m) => m.id === 'MOD-M2-DEV-ENGINE');
  assert(devEngines.length === 1, 'Exactly one authoritative registration exists for MOD-M2-DEV-ENGINE (no duplicate registry entries)');

  // -------------------------------------------------------------------------
  // 2. Advanced/System Settings Integration (Access Location 2 of 2)
  // -------------------------------------------------------------------------
  console.log('\n--- 2. Advanced/System Settings Inventory & Diagnostics ---');
  const inventoryObjects = m2SystemDiscoveryService.getAllSystemExplorerObjects();
  const devInventoryItem = inventoryObjects.find((item) => item.id === 'MOD-M2-DEV-ENGINE');

  assert(devInventoryItem !== undefined, 'Developer Agent is inventoried in Advanced/System Settings');
  assert(devInventoryItem?.registrationStatus === 'REGISTERED_AND_VERIFIED', 'Registration status is REGISTERED_AND_VERIFIED');
  assert(devInventoryItem?.category === 'Core Services', 'Inventoried under Core Services category');
  assert(devInventoryItem?.supportedActions?.length! >= 2, 'Detail card provides real supported administrative actions');

  const navAction = devInventoryItem?.supportedActions?.find((a) => a.actionType === 'NAVIGATE');
  assert(navAction?.targetTab === 'manual-development', 'Detail card routes user to Primary Work Area (manual-development)');

  const deepWorkbenchAction = devInventoryItem?.supportedActions?.find((a) => a.actionType === 'OPEN_DEEP_TAB');
  assert(deepWorkbenchAction?.targetTab === 'dev-engine-admin', 'Detail card provides Deep Admin & Diagnostics Workbench in Advanced Settings');

  // -------------------------------------------------------------------------
  // 3. Real Project Inspection
  // -------------------------------------------------------------------------
  console.log('\n--- 3. Real Project Inspection ---');
  const mockFiles = [
    { id: 'f1', name: 'App.tsx', path: 'src/App.tsx', content: 'export const App = () => <div>Hello</div>;' },
    {
      id: 'f2',
      name: 'package.json',
      path: 'package.json',
      content: JSON.stringify({ name: 'test-app', dependencies: { react: '^18.3.1', 'lucide-react': '^0.344.0' } }),
    },
  ];

  const inspection = await m2ProjectInspector.inspectProject('PRJ-TEST-001', mockFiles);
  assert(inspection.projectId === 'PRJ-TEST-001', 'Inspects target project ID accurately');
  assert(inspection.fileCount === 2, 'Reports exact file count from real project structure (fileCount: 2)');
  assert(inspection.dependencies.length === 2, 'Identifies real package dependencies from package.json');
  assert(inspection.structureValid === true, 'Validates clean project syntax structure');
  assert(inspection.errors.length === 0, 'Zero false-positive errors reported for clean files');

  // Test inspection with syntax error
  const brokenFiles = [
    { id: 'f1', name: 'Broken.tsx', path: 'src/Broken.tsx', content: 'export const Broken = () => { return <div>Unclosed' },
  ];
  const brokenInspection = await m2ProjectInspector.inspectProject('PRJ-BROKEN-001', brokenFiles);
  assert(brokenInspection.errors.length > 0, 'Accurately detects unbalanced braces and syntax issues');
  assert(brokenInspection.errors[0].category === 'SYNTAX', 'Categorizes detected issue as SYNTAX error');

  // -------------------------------------------------------------------------
  // 4. Safe Code Proposals & Line-by-Line Diffs
  // -------------------------------------------------------------------------
  console.log('\n--- 4. Code Proposal Engine & Diff Synthesis ---');
  const devReq: DevRequest = {
    id: 'REQ-TEST-PROPOSAL',
    timestamp: new Date().toISOString(),
    caller: {
      callerModuleId: 'MODULE-001',
      role: 'DEVELOPER',
      tier: 2,
      grantedPermissions: ['PERM_DEV_INSPECT', 'PERM_DEV_PROPOSE'],
      policyClearance: true,
    },
    intent: 'SECURITY_HARDEN',
    targetProjectId: 'PRJ-TEST-001',
    description: 'Harden input validation & add Zero-Trust check',
    options: { requireBackup: true, autoApplyIfPassed: false },
  };

  const plan = await m2DeveloperAgentEngine.planTask(devReq, inspection);
  assert(plan.planId.startsWith('PLAN-'), 'Generates structured plan with stable ID');
  assert(plan.steps.length >= 8, 'Plan encompasses M2 Safe Agent Rule stages');

  const proposal = m2CodeProposalEngine.generateProposals(devReq, plan, [
    {
      path: 'src/App.tsx',
      currentContent: 'export const App = () => <div>Hello</div>;',
      newContent: '// Hardened\nexport const App = () => <div>Hello Secure</div>;\nexport const sentinel = true;',
    },
  ]);

  assert(proposal.proposalId.startsWith('PROP-'), 'Generates proposal with stable ID');
  assert(proposal.files.length === 1, 'Proposes change to designated target file');
  assert(proposal.files[0].changeType === 'MODIFY', 'Accurately marks change type as MODIFY');
  assert(proposal.files[0].diffSummary.includes('lines'), 'Computes concise line modification summary');

  // -------------------------------------------------------------------------
  // 5. Zero-Trust Static Analysis & Isolated Sandbox Verification
  // -------------------------------------------------------------------------
  console.log('\n--- 5. Static Analysis & Virtual Sandbox Testing ---');
  const staticResult = m2DevStaticAnalyzer.analyzeProposal(proposal);
  assert(staticResult.passed === true, 'Clean proposal passes AST static analysis');
  assert(staticResult.securityScan.passed === true, 'Proposal complies with Zero-Trust security scan (0 malicious patterns)');

  // Prohibited command detection test
  const dangerousProposal = m2CodeProposalEngine.generateProposals(devReq, plan, [
    {
      path: 'src/Danger.ts',
      currentContent: '',
      newContent: 'const run = () => { eval("bad"); rm -rf / ; };',
    },
  ]);
  const dangerAnalysis = m2DevStaticAnalyzer.analyzeProposal(dangerousProposal);
  assert(dangerAnalysis.passed === false, 'Detects and rejects prohibited eval() and rm -rf commands');
  assert(dangerAnalysis.securityScan.passed === false, 'Zero-Trust security scan fails on malicious commands');

  // Sandbox build test
  const sandboxBuild = await m2DevSandboxAndTester.executeSandboxBuild(proposal);
  assert(sandboxBuild.status === 'SUCCESS', 'Virtual sandbox compilation succeeded');
  assert(sandboxBuild.isolatedEnv === true, 'Compilation strictly confined to isolated virtual container');

  // Automated behavioral test suite
  const testResults = await m2DevSandboxAndTester.runSandboxTests(proposal, sandboxBuild);
  assert(testResults.allPassed === true, 'Sandbox regression and contract test suite passed');
  assert(testResults.testCases.length >= 3, 'Executes verified behavioral test cases');

  // -------------------------------------------------------------------------
  // 6. Safe Agent Pipeline & Human Approval Boundary
  // -------------------------------------------------------------------------
  console.log('\n--- 6. Safe Agent Execution & Human Approval Gate ---');
  const execution = await m2DeveloperAgentEngine.executeSafeDevPipeline(
    devReq,
    [
      {
        path: 'src/App.tsx',
        currentContent: 'export const App = () => <div>Hello</div>;',
        newContent: '// Verified Update\nexport const App = () => <div>Hello Verified</div>;',
      },
    ],
    mockFiles
  );

  assert(
    execution.status === 'AWAITING_APPROVAL',
    'Pipeline stops at AWAITING_APPROVAL gate when autoApplyIfPassed is false (explicit human authorization enforced)'
  );
  assert(execution.safeAgentState === 'REVIEW', 'Safe agent state is REVIEW');
  assert(execution.proposal !== undefined, 'Proposal is ready for user diff inspection');

  // Rejection Test
  const rejExec = await m2DeveloperAgentEngine.executeSafeDevPipeline(
    { ...devReq, id: 'REQ-TEST-REJECT' },
    [
      {
        path: 'src/App.tsx',
        currentContent: 'original',
        newContent: 'rejected',
      },
    ],
    mockFiles
  );
  const rejectedResult = m2DeveloperAgentEngine.rejectProposal(rejExec.executionId, 'User declined proposed changes');
  assert(rejectedResult.status === 'REJECTED', 'Proposal can be rejected safely without applying modifications');

  // Approval Test
  const approvedResult = await m2DeveloperAgentEngine.approveAndApplyProposal(
    execution.executionId,
    'Owner Super Admin'
  );
  assert(approvedResult.success === true, 'Human approval commits changes successfully');
  assert(approvedResult.execution.status === 'COMPLETED', 'Execution status transitions to COMPLETED post-approval');
  assert(approvedResult.checkpointId !== undefined, 'Atomic checkpoint created before modifications were committed');
  assert(approvedResult.appliedFiles.length === 1, 'Returns verified applied file contents for project state synchronization');

  // -------------------------------------------------------------------------
  // 7. Checkpoints, Integrity Verification & Rollback Vault
  // -------------------------------------------------------------------------
  console.log('\n--- 7. Checkpoints & Instant Rollback Vault ---');
  const allCheckpoints = m2CheckpointAndRollbackVault.getAllCheckpoints();
  assert(allCheckpoints.length > 0, 'Checkpoints are persistently recorded in vault');

  const latestCheckpoint = allCheckpoints[0];
  const integrity = m2CheckpointAndRollbackVault.verifyCheckpointIntegrity(latestCheckpoint.checkpointId);
  assert(integrity.valid === true, 'Checkpoint SHA-256 and snapshot integrity verified valid');

  const rollbackResult = await m2CheckpointAndRollbackVault.rollbackToCheckpoint(latestCheckpoint.checkpointId);
  assert(rollbackResult.success === true, 'Atomic rollback to checkpoint executed successfully');
  assert(rollbackResult.restoredFiles.length > 0, 'Returns original restored file snapshots for workspace recovery');

  // -------------------------------------------------------------------------
  // Summary
  // -------------------------------------------------------------------------
  console.log('\n===============================================================');
  console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('===============================================================');

  if (failed > 0) {
    process.exit(1);
  }
  process.exit(0);
}

runTests().catch((err) => {
  console.error('Test suite uncaught error:', err);
  process.exit(1);
});
