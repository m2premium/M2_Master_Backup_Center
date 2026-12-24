// src/tests/m2AgeeBackgroundIntegration001.test.ts
// M2-AGEE-BACKGROUND-INTEGRATION-001
// Comprehensive Verification Suite for M2 Autonomous Governance & Enforcement Engine (M2-AGEE).

if (typeof globalThis.localStorage === 'undefined') {
  const memStore: Record<string, string> = {};
  (globalThis as any).localStorage = {
    getItem: (k: string) => (k in memStore ? memStore[k] : null),
    setItem: (k: string, v: string) => {
      memStore[k] = String(v);
    },
    removeItem: (k: string) => {
      delete memStore[k];
    },
    clear: () => {
      Object.keys(memStore).forEach((k) => delete memStore[k]);
    },
  };
}

import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { M2MasterPersistentStore } from '../server/m2MasterPersistentStore';
import { M2MasterApiFoundationService } from '../server/m2MasterApiFoundationService';
import {
  AGEE_ENGINE_ID,
  AGEE_WORKER_SERVICE_ACCOUNT,
  M2AutonomousGovernanceEngine,
} from '../server/m2AutonomousGovernanceEngine';
import { createM2MasterApiRouter } from '../server/m2MasterApiRouter';
import { resetTrackingApiRateLimits } from '../services/m2UniversalChildTrackingSecurity';
import { m2SystemDiscoveryService } from '../services/m2SystemDiscoveryService';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { AdvancedSystemCenterView } from '../components/advanced/AdvancedSystemCenterView';
import { AutonomousGovernanceCenterPanel } from '../components/advanced/AutonomousGovernanceCenterPanel';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function runTests() {
  console.log('=== M2-AGEE-BACKGROUND-INTEGRATION-001 VERIFICATION SUITE ===\n');
  let passed = 0;
  let failed = 0;

  function check(condition: boolean, label: string) {
    if (condition) {
      console.log(`✓ PASS: ${label}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${label}`);
      failed++;
      throw new Error(`Assertion failed: ${label}`);
    }
  }

  const tmpVaultDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-agee-vault-'));
  process.env.M2_VAULT_ENCRYPTION_KEY = 'test-agee-vault-key-32bytes-minimum-secure!';

  const apiService = new M2MasterApiFoundationService(tmpVaultDir);
  const store = apiService.getStore();
  const ageeEngine = new M2AutonomousGovernanceEngine({
    store,
    dispatchIntervalMs: 80,
    minConfigurableIntervalMs: 100,
  });

  // -------------------------------------------------------------------------
  // 1. REGISTERED OWNERSHIP IN EXISTING ADVANCED SYSTEM SETTINGS (NO DUPLICATES)
  // -------------------------------------------------------------------------
  const explorerObjects = m2SystemDiscoveryService.getAllSystemExplorerObjects();
  const ageeObj = explorerObjects.find((o) => o.id === AGEE_ENGINE_ID);
  check(Boolean(ageeObj), `M2-AGEE (${AGEE_ENGINE_ID}) is registered in universal discovery`);
  check(
    ageeObj?.owningModuleId === 'MOD-ADVANCED-SYSTEM',
    'M2-AGEE is owned by MOD-ADVANCED-SYSTEM (Existing Advanced System Settings)'
  );
  const topModules = m2AuthoritativeModuleRegistryService.getAllModulesRaw();
  check(
    !topModules.some((m) => m.name.toLowerCase().includes('autonomous governance')),
    'No duplicate standalone user-facing governance module created in module registry'
  );

  // -------------------------------------------------------------------------
  // 2. BACKGROUND WORKERS START & RUN INDEPENDENTLY WITHOUT ANY UI MOUNTED
  // -------------------------------------------------------------------------
  const boot = ageeEngine.start({
    lightweightHealthIntervalMs: 150,
    dependencyReconcileIntervalMs: 250,
    fullIntegrityIntervalMs: 350,
    backupVerifyIntervalMs: 400,
  });
  check(boot.engineStatus === 'RUNNING', 'Backend M2-AGEE engine booted to RUNNING without UI');

  // Queue and process scheduled + event-driven checks cleanly in backend
  const evtRes = ageeEngine.notifyEvent('APP_REGISTERED', 'M2-TEST-APP-001', { origin: 'INTERNAL' });
  check(evtRes.enqueued && !evtRes.deduplicated, 'Event-driven background governance check enqueued');

  await sleep(450);
  await ageeEngine.processDueJobs(6);

  const overviewAfterBg = ageeEngine.getDashboardOverview();
  check(overviewAfterBg.workers.length === 5, 'All 5 persistent governance worker descriptors active');
  check(
    overviewAfterBg.workers.every((w) => w.status === 'ACTIVE' && Boolean(w.heartbeatAt)),
    'All 5 workers report ACTIVE status with live heartbeats'
  );
  check(
    overviewAfterBg.componentsInspected > 50,
    `Background inspection scanned ${overviewAfterBg.componentsInspected} real system components`
  );
  check(
    overviewAfterBg.automaticRepairsCount >= 1,
    `Level 1 safe automatic repairs executed (${overviewAfterBg.automaticRepairsCount} recorded)`
  );
  check(
    overviewAfterBg.pendingApprovalsCount >= 1,
    `Level 2 admin-approval proposals queued cleanly (${overviewAfterBg.pendingApprovalsCount} pending)`
  );

  // -------------------------------------------------------------------------
  // 3. DUPLICATE JOB PREVENTION (IDEMPOTENCY KEY DEDUPLICATION)
  // -------------------------------------------------------------------------
  const firstEnqueue = ageeEngine.enqueueJob({
    jobType: 'DEPENDENCY_RECONCILIATION',
    triggerSource: 'EVENT',
    idempotencyKey: 'dedup-test-key-001',
    targetComponentId: 'MOD-M2-DEV-ENGINE',
  });
  const duplicateEnqueue = ageeEngine.enqueueJob({
    jobType: 'DEPENDENCY_RECONCILIATION',
    triggerSource: 'EVENT',
    idempotencyKey: 'dedup-test-key-001',
    targetComponentId: 'MOD-M2-DEV-ENGINE',
  });
  check(
    firstEnqueue.enqueued && !duplicateEnqueue.enqueued && duplicateEnqueue.deduplicated,
    'Duplicate concurrent jobs with same idempotencyKey are deduplicated cleanly'
  );
  await ageeEngine.processDueJobs(4);

  // -------------------------------------------------------------------------
  // 4. PERSISTENT CRASH/RESTART RECOVERY (SIMULATED UNCLEAN BACKEND EXIT)
  // -------------------------------------------------------------------------
  // Simulate an interrupted RUNNING job left on disk before restart
  store.updateAgeeState((curr) => ({
    ...curr,
    jobs: [
      {
        jobId: 'AGEEJOB-INTERRUPTED-001',
        idempotencyKey: 'interrupted-recovery-probe-001',
        jobType: 'BACKUP_AND_LOCK_VERIFICATION',
        triggerSource: 'SCHEDULED',
        priority: 'CRITICAL_SECURITY',
        status: 'RUNNING',
        attempts: 1,
        maxAttempts: 3,
        nextRunAt: new Date().toISOString(),
        assignedWorkerId: 'AGEE-WRK-SYNC-04',
        createdAt: new Date().toISOString(),
        startedAt: new Date().toISOString(),
        completedAt: null,
        durationMs: null,
        resultSummary: null,
        lastError: null,
      },
      ...curr.jobs,
    ],
  }));

  await ageeEngine.stop('Simulated unclean process termination before restart');

  // Boot a fresh store & fresh engine instance against the same encrypted vault directory
  const restartedStore = new M2MasterPersistentStore(tmpVaultDir);
  const restartedEngine = new M2AutonomousGovernanceEngine({
    store: restartedStore,
    dispatchIntervalMs: 80,
    minConfigurableIntervalMs: 100,
  });

  const recoveryBoot = restartedEngine.start();
  check(
    recoveryBoot.recoveredJobsCount === 1,
    'Backend restart recovered 1 interrupted RUNNING job from encrypted vault'
  );
  await restartedEngine.processDueJobs(6);
  const restartedOverview = restartedEngine.getDashboardOverview();
  check(
    restartedOverview.recoveryRestartCount >= 1,
    `Recovery restart counter incremented (${restartedOverview.recoveryRestartCount})`
  );
  const recoveredJobFinal = restartedOverview.activeJobs.find(
    (j) => j.jobId === 'AGEEJOB-INTERRUPTED-001'
  );
  check(
    recoveredJobFinal?.status === 'COMPLETED' && recoveredJobFinal?.attempts === 2,
    'Interrupted job resumed and completed exactly once on restart without duplication'
  );

  // -------------------------------------------------------------------------
  // 5. WORKER FAULT INJECTION, SUPERVISION RESTART & DEAD-LETTER QUEUE
  // -------------------------------------------------------------------------
  restartedEngine.setFaultInjectorForTesting((job) => {
    if (job.idempotencyKey === 'fault-probe-dlq-001') {
      throw new Error('Simulated crash with sensitive token m2cs_secret123456789');
    }
  });

  const dlqProbe = restartedEngine.enqueueJob({
    jobType: 'SAFE_AUTO_REPAIR',
    triggerSource: 'MANUAL',
    idempotencyKey: 'fault-probe-dlq-001',
    targetComponentId: 'TEST-FAULT-TARGET',
  });
  check(dlqProbe.enqueued, 'Fault probe job queued');

  // Force retries rapidly by overriding backoff to 10ms in test config
  restartedEngine.updateScheduleConfig({ retryBackoffBaseMs: 50, maxJobRetries: 2 }, { actorId: 'owner', role: 'SUPER_ADMIN' });
  for (let i = 0; i < 4; i++) {
    await sleep(75);
    await restartedEngine.processDueJobs(2);
  }
  restartedEngine.setFaultInjectorForTesting(null);

  const afterFaultOverview = restartedEngine.getDashboardOverview();
  const dlqItem = afterFaultOverview.deadLetterJobs.find((j) => j.jobId === dlqProbe.job.jobId);
  check(Boolean(dlqItem), 'Exhausted failing job moved safely to Dead-Letter Queue (DEAD_LETTER)');
  check(
    Boolean(dlqItem?.lastError?.includes('m2cs_***[REDACTED]') && !dlqItem?.lastError?.includes('secret123456789')),
    'Dead-letter failure message scrubbed raw tokens via secret redaction'
  );
  const repairWorker = afterFaultOverview.workers.find((w) => w.role === 'REPAIR_DISPATCHER');
  check(
    (repairWorker?.restartedCount || 0) >= 2 && repairWorker?.status === 'ACTIVE',
    `Worker supervision restarted failed worker (${repairWorker?.restartedCount} restarts) and kept pool ACTIVE`
  );

  // -------------------------------------------------------------------------
  // 6. BACKEND HTTP ROUTER AUTHENTICATION, RBAC, LEVEL 2 APPROVAL & LEVEL 3 GUARD
  // -------------------------------------------------------------------------
  resetTrackingApiRateLimits();
  const app = express();
  app.use(express.json());

  const validSessionId = crypto.randomBytes(16).toString('hex');
  const validCsrf = crypto.randomBytes(16).toString('hex');

  const requireOwnerAuth = (req: Request, res: Response, next: NextFunction) => {
    const sid = req.headers['x-m2-vault-session'];
    if (sid !== validSessionId) {
      return res.status(401).json({ success: false, error: 'Unauthorized: Super Admin Vault session required.' });
    }
    if (req.method !== 'GET' && req.headers['x-m2-csrf-token'] !== validCsrf) {
      return res.status(403).json({ success: false, error: 'CSRF validation failed.' });
    }
    (req as any).ownerSession = { actor: 'owner@m2.master' };
    next();
  };

  app.use(
    '/api/m2-master',
    createM2MasterApiRouter({
      requireOwnerAuth,
      ownerEmail: 'owner@m2.master',
      startTimeMs: Date.now() - 10000,
      service: apiService,
      ageeEngine: restartedEngine,
    })
  );

  const server: http.Server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = (server.address() as any).port;
  const baseUrl = `http://127.0.0.1:${port}/api/m2-master`;

  try {
    // 6a. Unauthenticated access must fail closed with 401
    const unauthRes = await fetch(`${baseUrl}/agee/overview`);
    check(unauthRes.status === 401, 'Unauthenticated GET /agee/overview rejected with 401');

    // 6b. Authenticated GET /agee/overview succeeds across "new UI refresh/session"
    const authHeaders = {
      'x-m2-vault-session': validSessionId,
      'x-m2-csrf-token': validCsrf,
      'Content-Type': 'application/json',
    };
    const overviewRes = await fetch(`${baseUrl}/agee/overview`, { headers: authHeaders });
    const overviewJson = (await overviewRes.json()) as any;
    check(
      overviewRes.status === 200 && overviewJson.success && overviewJson.overview.engineStatus === 'DEGRADED' || overviewJson.overview.engineStatus === 'RUNNING',
      'Authenticated GET /agee/overview returns live M2-AGEE backend state'
    );

    // 6c. Non-admin role attempting Level 2 approval must be blocked (403)
    const firstPending = restartedOverview.pendingApprovals.find((p) => p.status === 'PENDING');
    check(Boolean(firstPending), 'Found pending Level 2 approval proposal for API test');
    if (firstPending) {
      const deniedApproveRes = await fetch(
        `${baseUrl}/agee/approvals/${encodeURIComponent(firstPending.proposalId)}/approve`,
        {
          method: 'POST',
          headers: { ...authHeaders, 'x-m2-actor-role': 'OPERATOR' },
          body: JSON.stringify({ notes: 'Unauthorized role probe' }),
        }
      );
      check(deniedApproveRes.status === 403, 'Non-admin OPERATOR rejected from approving Level 2 proposal (403)');

      // 6d. Super Admin approves Level 2 proposal cleanly
      const adminApproveRes = await fetch(
        `${baseUrl}/agee/approvals/${encodeURIComponent(firstPending.proposalId)}/approve`,
        {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({ notes: 'Super Admin test approval' }),
        }
      );
      const adminApproveJson = (await adminApproveRes.json()) as any;
      check(
        adminApproveRes.status === 200 &&
          adminApproveJson.success &&
          adminApproveJson.proposal.status === 'APPROVED',
        'Super Admin approved Level 2 proposal and recorded repair execution'
      );
    }

    // 6e. Pause non-critical inspections while keeping Critical Security active
    const pauseRes = await fetch(`${baseUrl}/agee/pause`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({}),
    });
    const pauseJson = (await pauseRes.json()) as any;
    check(
      pauseRes.status === 200 &&
        pauseJson.engineStatus === 'PAUSED_NON_CRITICAL' &&
        pauseJson.criticalSecurityActive === true,
      'Pause pauses non-critical inspections while criticalSecurityActive remains true'
    );

    // Attempting to pause critical security MUST be blocked with 403
    const pauseCritRes = await fetch(`${baseUrl}/agee/pause`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ includeCriticalSecurity: true }),
    });
    check(pauseCritRes.status === 403, 'Attempt to pause critical security rejected with 403');

    // Resume back to RUNNING
    const resumeRes = await fetch(`${baseUrl}/agee/resume`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({}),
    });
    const resumeJson = (await resumeRes.json()) as any;
    check(
      resumeRes.status === 200 && resumeJson.engineStatus === 'RUNNING',
      'Resume restores background worker pool to RUNNING'
    );

    // 6f. Level 3 Critical Protection Guard & Audit Tamper Resistance
    for (const op of [
      'DELETE_AUTHORITATIVE_APP',
      'UNLOCK_PROTECTED_ARCHITECTURE',
      'REWRITE_MODULE_000',
      'OVERRIDE_CHANNEL_000',
    ]) {
      const guardRes = await fetch(`${baseUrl}/agee/enforce-guard`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ operation: op, targetComponentId: 'TEST-TARGET' }),
      });
      const guardJson = (await guardRes.json()) as any;
      check(
        guardRes.status === 403 && guardJson.reasonCode === 'CRITICAL_OPERATION_BLOCKED',
        `Level 3 guard permanently blocked ${op} (403)`
      );
    }

    const deleteAuditRes = await fetch(`${baseUrl}/agee/audit`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    check(deleteAuditRes.status === 403, 'DELETE /agee/audit tamper attempt blocked with 403');

    // 6g. Manual retry of Dead-Letter Queue job recovers cleanly via API
    if (dlqItem) {
      const retryRes = await fetch(`${baseUrl}/agee/jobs/${encodeURIComponent(dlqItem.jobId)}/retry`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({}),
      });
      const retryJson = (await retryRes.json()) as any;
      check(retryRes.status === 200 && retryJson.success, 'Manual DLQ retry succeeded and processed job');
    }

    // 6h. Manual run-check endpoint & least-privilege verification
    const runCheckRes = await fetch(`${baseUrl}/agee/run-check`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ jobType: 'BACKUP_AND_LOCK_VERIFICATION' }),
    });
    const runCheckJson = (await runCheckRes.json()) as any;
    check(runCheckRes.status === 200 && runCheckJson.success, 'Manual BACKUP_AND_LOCK_VERIFICATION completed via API');

    const auditRes = await fetch(`${baseUrl}/agee/audit?limit=50`, { headers: authHeaders });
    const auditJson = (await auditRes.json()) as any;
    check(
      auditRes.status === 200 && auditJson.entries.length >= 5,
      `Audit ledger recorded ${auditJson.entries.length} execution & security events`
    );
    check(
      AGEE_WORKER_SERVICE_ACCOUNT.forbiddenOperations.includes('DELETE_AUTHORITATIVE_APP') &&
        !AGEE_WORKER_SERVICE_ACCOUNT.leastPrivilegeScopes.includes('governance:unlock_architecture'),
      'Worker service account operates under least-privilege scopes without destructive privileges'
    );
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await restartedEngine.stop('Test cleanup');
    fs.rmSync(tmpVaultDir, { recursive: true, force: true });
  }

  // -------------------------------------------------------------------------
  // 7. RESOURCE OVERHEAD & SSR UI INTEGRATION CHECK
  // -------------------------------------------------------------------------
  const metrics = restartedEngine.getResourceMetrics();
  check(
    metrics.heapUsedMb > 0 && metrics.heapUsedMb < 1024 && metrics.lastSweepDurationMs < 5000,
    `Resource metrics bounded (Heap=${metrics.heapUsedMb}MB, LastSweep=${metrics.lastSweepDurationMs}ms)`
  );

  const advMarkup = renderToStaticMarkup(React.createElement(AdvancedSystemCenterView, {}));
  check(
    advMarkup.includes('Autonomous Center') && advMarkup.includes('lg:grid-cols-3 2xl:grid-cols-4'),
    'AdvancedSystemCenterView includes Autonomous Center tab and preserves lg:grid-cols-3 2xl:grid-cols-4 grid contract'
  );

  const panelMarkup = renderToStaticMarkup(React.createElement(AutonomousGovernanceCenterPanel, {}));
  check(
    panelMarkup.includes('Autonomous Governance Center') || panelMarkup.includes('Loading Autonomous Governance Center'),
    'AutonomousGovernanceCenterPanel renders cleanly in SSR without runtime errors'
  );

  console.log(`\nSUMMARY: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
  process.exit(0);
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
