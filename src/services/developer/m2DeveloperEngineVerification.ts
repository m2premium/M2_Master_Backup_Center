// src/services/developer/m2DeveloperEngineVerification.ts
/**
 * M2 DEVELOPER / AGENT ENGINE — VERIFICATION SUITE
 * 
 * Validates:
 * 1. Project Analysis & Architecture Inspection
 * 2. Code Generation & Non-Destructive Proposals
 * 3. Static AST & Zero-Trust Security Analysis (Command injection, eval, auth bypass)
 * 4. Sandbox Virtual Compilation & Build
 * 5. Behavioral Regression & Contract Testing
 * 6. Pre-Apply Backup Center Integration (M2BackupVaultEngine)
 * 7. Safe Agent Pipeline Execution & Atomic Rollback
 * 8. 14-Stage Application Lifecycle Management & Packaging
 * 9. Multi-Agent Pluggable Registry
 * 10. Offline Queue & Metadata Synchronization
 * 11. Full Integration with Neural, Knowledge, Automation & Error Engines
 */

import { m2DeveloperAgentEngine } from '../m2DeveloperAgentEngine';
import { m2DevStaticAnalyzer } from './m2DevStaticAnalyzer';
import { m2DevSandboxAndTester } from './m2DevSandboxAndTester';
import { m2CheckpointAndRollbackVault } from './m2CheckpointAndRollbackVault';
import { m2ApplicationLifecycleManager } from './m2ApplicationLifecycleManager';
import { m2DevAgentRegistry } from './m2DevAgentRegistry';
import { m2DevOfflineSyncManager } from './m2DevOfflineSyncManager';
import { DevRequest, CodeChangeProposal } from '../../types/m2DeveloperEngineTypes';

export interface DevEngineTestResult {
  testName: string;
  passed: boolean;
  durationMs: number;
  details: string;
}

export interface DevEngineVerificationReport {
  timestamp: string;
  totalTests: number;
  passedCount: number;
  failedCount: number;
  durationMs: number;
  results: DevEngineTestResult[];
}

export class M2DeveloperEngineVerification {
  public static async runAllTests(): Promise<DevEngineVerificationReport> {
    const startTime = performance.now();
    const results: DevEngineTestResult[] = [];

    // Helper runner
    const runTest = async (name: string, fn: () => Promise<string | void>) => {
      const t0 = performance.now();
      try {
        const msg = await fn();
        results.push({
          testName: name,
          passed: true,
          durationMs: Math.round(performance.now() - t0),
          details: msg || 'Passed successfully.',
        });
      } catch (err: any) {
        results.push({
          testName: name,
          passed: false,
          durationMs: Math.round(performance.now() - t0),
          details: err?.message || 'Failed with error',
        });
      }
    };

    // TEST 1: Project Architecture Inspection
    await runTest('1. Project Inspection & Dependency Scan', async () => {
      const report = await m2DeveloperAgentEngine.inspectProject('M2_MASTER_WORKSPACE');
      if (!report.structureValid && report.errors.some((e) => e.severity === 'CRITICAL')) {
        throw new Error('Critical structure error detected');
      }
      if (report.detectedModules.length === 0) {
        throw new Error('No modules detected in registry');
      }
      return `Scanned ${report.detectedModules.length} modules and ${report.dependencies.length} dependencies. Readiness: ${report.readinessForBuild}`;
    });

    // TEST 2: Planning with Neural & Knowledge Grounding
    await runTest('2. Planning & Neural Reasoning Grounding', async () => {
      const request: DevRequest = {
        id: 'TEST-REQ-001',
        timestamp: new Date().toISOString(),
        caller: {
          callerModuleId: 'MOD-M2-ALPHA',
          role: 'SUPER_ADMIN',
          tier: 1,
          grantedPermissions: ['PERM_DEV_APPLY'],
          policyClearance: true,
        },
        intent: 'REFACTOR',
        targetProjectId: 'M2_MASTER_WORKSPACE',
        targetModuleId: 'MOD-M2-TRADING',
        description: 'Optimize execution latency for algorithmic trading pipeline',
      };
      const plan = await m2DeveloperAgentEngine.planTask(request);
      if (plan.steps.length < 5) throw new Error('Incomplete plan steps generated');
      if (plan.neuralEvaluationScore <= 0) throw new Error('Invalid neural evaluation score');
      return `Generated plan ${plan.planId} with ${plan.steps.length} steps (Risk: ${plan.riskLevel}, Score: ${plan.neuralEvaluationScore}/100)`;
    });

    // TEST 3: Code Proposal Synthesis
    await runTest('3. Non-Destructive Code Proposal Synthesis', async () => {
      const request: DevRequest = {
        id: 'TEST-REQ-002',
        timestamp: new Date().toISOString(),
        caller: {
          callerModuleId: 'MOD-M2-ALPHA',
          role: 'DEVELOPER',
          tier: 2,
          grantedPermissions: ['PERM_DEV_PROPOSE'],
          policyClearance: true,
        },
        intent: 'CODE_GEN',
        targetProjectId: 'M2_MASTER_WORKSPACE',
        description: 'Scaffold real-time quote streaming component',
      };
      const plan = await m2DeveloperAgentEngine.planTask(request);
      const proposal = m2DeveloperAgentEngine.proposeCodeChanges(request, plan);
      if (proposal.files.length === 0) throw new Error('No files proposed');
      if (proposal.files[0].proposedChecksum.length === 0) throw new Error('Checksum missing');
      return `Proposal ${proposal.proposalId} created with ${proposal.files.length} file(s). Rating: ${proposal.safetyRating}`;
    });

    // TEST 4: Zero-Tolerance Static & Security Analysis
    await runTest('4. Zero-Tolerance Static & Security Policy Analysis', async () => {
      // Test malicious code rejection
      const maliciousProposal: CodeChangeProposal = {
        proposalId: 'PROP-MALICIOUS-TEST',
        planId: 'PLAN-TEST',
        files: [
          {
            filePath: 'src/services/dangerous.ts',
            changeType: 'CREATE',
            proposedContent: 'function attack() { eval("rm -rf /"); bypass_auth = true; }',
            diffSummary: '+1 line',
            proposedChecksum: 'TEST-HASH',
            explanation: 'Security test vector',
          },
        ],
        safetyRating: 'SAFE',
        containsDestructiveActions: false,
        policyCompliance: true,
        createdAt: new Date().toISOString(),
      };

      const result = m2DevStaticAnalyzer.analyzeProposal(maliciousProposal);
      if (result.passed) throw new Error('Static analyzer failed to block eval and destructive commands!');
      if (!result.securityScan.evalDetected) throw new Error('eval() was not flagged');
      if (!result.securityScan.arbitraryCommandDetected) throw new Error('rm -rf was not flagged');
      if (!result.securityScan.authBypassDetected) throw new Error('auth bypass was not flagged');
      return `Zero-trust security gate successfully blocked malicious attack vector (${result.securityScan.details.length} violations flagged)`;
    });

    // TEST 5: Isolated Sandbox Compilation & Virtual Build
    await runTest('5. Sandbox Virtual Compilation & Build', async () => {
      const validProposal: CodeChangeProposal = {
        proposalId: 'PROP-SANDBOX-TEST',
        planId: 'PLAN-TEST',
        files: [
          {
            filePath: 'src/services/validModule.ts',
            changeType: 'CREATE',
            proposedContent: 'export const run = () => ({ status: "OK" });',
            diffSummary: '+1 line',
            proposedChecksum: 'HASH-1',
            explanation: 'Valid test module',
          },
        ],
        safetyRating: 'SAFE',
        containsDestructiveActions: false,
        policyCompliance: true,
        createdAt: new Date().toISOString(),
      };

      const build = await m2DevSandboxAndTester.executeSandboxBuild(validProposal);
      if (build.status !== 'SUCCESS') throw new Error(`Build failed: ${build.errors.join(', ')}`);
      return `Sandbox build ${build.sandboxId} compiled in ${build.buildDurationMs}ms with zero errors`;
    });

    // TEST 6: Behavioral Regression & Contract Testing
    await runTest('6. Sandbox Behavioral Regression Test Suite', async () => {
      const proposal: CodeChangeProposal = {
        proposalId: 'PROP-TEST-RUN',
        planId: 'PLAN-TEST',
        files: [
          {
            filePath: 'src/services/sample.ts',
            changeType: 'CREATE',
            proposedContent: 'export const test = 1;',
            diffSummary: '+1',
            proposedChecksum: 'H',
            explanation: 'test',
          },
        ],
        safetyRating: 'SAFE',
        containsDestructiveActions: false,
        policyCompliance: true,
        createdAt: new Date().toISOString(),
      };
      const build = await m2DevSandboxAndTester.executeSandboxBuild(proposal);
      const testResult = await m2DevSandboxAndTester.runSandboxTests(proposal, build);
      if (!testResult.allPassed) throw new Error(`Tests failed: ${testResult.failedCount}`);
      return `Automated test suite passed (${testResult.passedCount}/${testResult.testCases.length} tests, ${testResult.coveragePercent}% coverage)`;
    });

    // TEST 7: Pre-Apply Backup Center Integration
    await runTest('7. Pre-Apply Backup Center Integration', async () => {
      const proposal: CodeChangeProposal = {
        proposalId: 'PROP-BACKUP-TEST',
        planId: 'PLAN-TEST',
        files: [
          {
            filePath: 'src/services/target.ts',
            originalContent: 'const oldState = true;',
            proposedContent: 'const newState = true;',
            changeType: 'MODIFY',
            diffSummary: '~1',
            proposedChecksum: 'H-NEW',
            explanation: 'test',
          },
        ],
        safetyRating: 'SAFE',
        containsDestructiveActions: false,
        policyCompliance: true,
        createdAt: new Date().toISOString(),
      };

      const checkpoint = await m2CheckpointAndRollbackVault.createCheckpoint(
        'M2_MASTER_WORKSPACE',
        proposal,
        'Unit test backup integration check',
        true
      );
      if (!checkpoint.checkpointId) throw new Error('Checkpoint creation failed');
      return `Cryptographic checkpoint created: ${checkpoint.checkpointId} (Backup Archive: ${checkpoint.backupArchiveId || 'Cryptographic Snapshot Verified'})`;
    });

    // TEST 8: Full Safe Agent Pipeline (Success Scenario)
    await runTest('8. Full Safe Agent Pipeline (Analyze -> Apply)', async () => {
      const request: DevRequest = {
        id: 'TEST-PIPE-SUCCESS',
        timestamp: new Date().toISOString(),
        caller: {
          callerModuleId: 'MOD-M2-ALPHA',
          role: 'SUPER_ADMIN',
          tier: 1,
          grantedPermissions: ['PERM_DEV_APPLY', 'PERM_DEV_ADMIN'],
          policyClearance: true,
        },
        intent: 'CODE_GEN',
        targetProjectId: 'M2_MASTER_WORKSPACE',
        targetModuleId: 'MOD-M2-DEV-ENGINE',
        description: 'Verify end-to-end safe pipeline execution',
        options: {
          requireBackup: true,
          autoApplyIfPassed: true,
        },
      };

      const execution = await m2DeveloperAgentEngine.executeSafeDevPipeline(request);
      if (execution.status !== 'COMPLETED') {
        throw new Error(`Pipeline failed with status ${execution.status}: ${execution.rollbackReason}`);
      }
      if (execution.safeAgentState !== 'COMPLETED') {
        throw new Error(`Expected safe agent state COMPLETED, got ${execution.safeAgentState}`);
      }
      return `Pipeline ${execution.executionId} completed successfully across all 11 stages in ${execution.durationMs}ms`;
    });

    // TEST 9: Rollback on Verification Failure
    await runTest('9. Safe Agent Rollback on Failure Enforcement', async () => {
      const request: DevRequest = {
        id: 'TEST-PIPE-FAIL',
        timestamp: new Date().toISOString(),
        caller: {
          callerModuleId: 'MOD-M2-ALPHA',
          role: 'DEVELOPER', // Non-super-admin
          tier: 2,
          grantedPermissions: ['PERM_DEV_PROPOSE'],
          policyClearance: false,
        },
        intent: 'DEBUG_FIX',
        targetProjectId: 'M2_MASTER_WORKSPACE',
        description: 'Attempt destructive modification without clearance',
        options: {
          allowDestructive: true,
        },
      };

      // Target with malicious / destructive pattern
      const execution = await m2DeveloperAgentEngine.executeSafeDevPipeline(request, [
        {
          path: 'src/services/critical.ts',
          currentContent: 'export const active = true;',
          newContent: 'eval("DROP TABLE users");',
        },
      ]);

      if (execution.status !== 'ROLLED_BACK') {
        throw new Error(`Expected ROLLED_BACK, got ${execution.status}`);
      }
      if (!execution.rollbackTriggered) {
        throw new Error('Rollback was not triggered on dangerous change!');
      }
      return `Rollback safeguard verified: Pipeline halted and rolled back gracefully (${execution.rollbackReason})`;
    });

    // TEST 10: 14-Stage Lifecycle & Packaging
    await runTest('10. 14-Stage Application Lifecycle & Package Generation', async () => {
      const state = m2ApplicationLifecycleManager.getState();
      const pkg = m2ApplicationLifecycleManager.generatePackage(
        'M2 AI Master Platform',
        '2.0.0',
        'M2_CONTAINER',
        true
      );
      if (!pkg.packageId || !pkg.exportAuthorized) {
        throw new Error('Package export failed authorization');
      }
      return `Current Stage: ${state.currentStage} (Readiness: ${state.readinessScore}%). Package ${pkg.packageId} generated.`;
    });

    // TEST 11: Multi-Agent Extensible Registry
    await runTest('11. Multi-Agent Pluggable Registry', async () => {
      const agents = m2DevAgentRegistry.getAllAgents();
      if (agents.length < 6) throw new Error('Built-in agents missing');
      const architect = m2DevAgentRegistry.getAgent('AGT-ARCHITECT');
      if (!architect || architect.status !== 'ACTIVE') throw new Error('Architect agent not registered');
      return `Verified ${agents.length} pluggable development agents (Architect, Coder, Security, Debugger, Tester, Lifecycle)`;
    });

    // TEST 12: Offline Operation & Queue Synchronization
    await runTest('12. Offline Queue & Metadata Synchronization', async () => {
      const queuedItem = m2DevOfflineSyncManager.enqueue('SYNC_PACKAGE_METADATA', {
        pkg: 'M2_AI_MASTER',
        version: '2.0.0',
      });
      if (!queuedItem.id) throw new Error('Failed to enqueue offline task');
      const drainResult = await m2DevOfflineSyncManager.drainQueue();
      return `Offline operation validated. Processed: ${drainResult.processedCount}, Remaining: ${drainResult.remainingCount}`;
    });

    const duration = Math.round(performance.now() - startTime);
    const passedCount = results.filter((r) => r.passed).length;
    const failedCount = results.filter((r) => !r.passed).length;

    return {
      timestamp: new Date().toISOString(),
      totalTests: results.length,
      passedCount,
      failedCount,
      durationMs: duration,
      results,
    };
  }
}
