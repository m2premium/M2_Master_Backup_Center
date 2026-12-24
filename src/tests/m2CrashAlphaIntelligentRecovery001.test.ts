// src/tests/m2CrashAlphaIntelligentRecovery001.test.ts
// M2-CRASH-ALPHA-INTELLIGENT-RECOVERY-001
// Comprehensive Verification Suite for M2 Crash Center, M2 Alpha Crash Intelligence,
// 18-Domain Universal Monitoring, Noise Filtering, 14-Point Repair Plans, RBAC & Checkpoints,
// 10-Point Verification, Rollback, Prevention Intelligence, Non-Training Knowledge, and Restart Recovery.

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
  ALL_MONITORING_DOMAINS,
  ALPHA_ADVISOR_ID,
  ALPHA_ADVISOR_SERVICE_ID,
  CRASH_AUTHORITY_ID,
  CRASH_ENGINE_SERVICE_ID,
  M2CrashAlphaRecoveryEngine,
} from '../server/m2CrashAlphaRecoveryEngine';
import { createM2MasterApiRouter } from '../server/m2MasterApiRouter';
import { resetTrackingApiRateLimits } from '../services/m2UniversalChildTrackingSecurity';
import { m2SystemGovernanceEngine } from '../services/m2SystemGovernanceEngine';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { M2CrashedCentreMainView } from '../components/crashed-centre/M2CrashedCentreMainView';
import { CrashIntelligenceRecoveryPanel } from '../components/crashed-centre/CrashIntelligenceRecoveryPanel';
import { AlphaCrashIntelligencePanel } from '../components/alpha/AlphaCrashIntelligencePanel';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function runTests() {
  console.log('=== M2-CRASH-ALPHA-INTELLIGENT-RECOVERY-001 VERIFICATION SUITE ===\n');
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

  const tmpVaultDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-crash-alpha-vault-'));
  process.env.M2_VAULT_ENCRYPTION_KEY = 'test-crash-alpha-vault-key-32bytes-min!';

  const apiService = new M2MasterApiFoundationService(tmpVaultDir);
  const store = apiService.getStore();
  const engine = new M2CrashAlphaRecoveryEngine({
    store,
    dispatchIntervalMs: 80,
    sweepIntervalMs: 12000,
  });

  // -------------------------------------------------------------------------
  // 1. GOVERNANCE OWNERSHIP & NO DUPLICATE MODULES
  // -------------------------------------------------------------------------
  const hierarchyObjs = m2SystemGovernanceEngine.buildExtendedHierarchyObjects();
  const crashEngineObj = hierarchyObjs.find((o) => o.id === CRASH_ENGINE_SERVICE_ID);
  const alphaAdvisorObj = hierarchyObjs.find((o) => o.id === ALPHA_ADVISOR_SERVICE_ID);
  check(
    Boolean(crashEngineObj) && crashEngineObj?.owningModuleId === CRASH_AUTHORITY_ID,
    `${CRASH_ENGINE_SERVICE_ID} registered under ${CRASH_AUTHORITY_ID}`
  );
  check(
    Boolean(alphaAdvisorObj) && alphaAdvisorObj?.owningModuleId === ALPHA_ADVISOR_ID,
    `${ALPHA_ADVISOR_SERVICE_ID} registered under ${ALPHA_ADVISOR_ID}`
  );
  const allModules = m2AuthoritativeModuleRegistryService.getAllModulesRaw();
  check(
    allModules.filter((m) => m.id === CRASH_AUTHORITY_ID).length === 1 &&
      allModules.filter((m) => m.id === ALPHA_ADVISOR_ID).length === 1,
    'Existing Crash Center and M2 Alpha AI upgraded in-place with zero duplicate modules'
  );

  // -------------------------------------------------------------------------
  // 2. UNIVERSAL 18-DOMAIN MONITORING & UNREGISTERED COMPONENT BOUNDARY
  // -------------------------------------------------------------------------
  const boot = engine.start();
  check(boot.engineStatus === 'RUNNING', 'Crash-Alpha Recovery Engine booted to RUNNING');

  const sweep = engine.runUniversalMonitoringSweep({
    source: 'TEST_UNIVERSAL_SWEEP',
    unregisteredProbes: [
      {
        componentId: 'PROBE-UNREGISTERED-ROGUE-001',
        componentName: 'Unregistered Diagnostic Probe',
        domain: 'N_EXTERNAL_CONNECTORS',
      },
    ],
  });
  check(sweep.domainCount === 18, `Universal monitoring covered all ${ALL_MONITORING_DOMAINS.length} domains (A-R)`);
  check(sweep.unregisteredFlagged >= 1, 'Explicit unregistered component probe surfaced');

  const overview0 = engine.getDashboardOverview();
  const unregisteredProfile = overview0.monitoringProfiles.find(
    (p) => p.componentId === 'PROBE-UNREGISTERED-ROGUE-001'
  );
  check(
    unregisteredProfile?.registered === false &&
      unregisteredProfile?.monitoringStatus === 'NOT_MONITORED_UNREGISTERED',
    'Unregistered component marked NOT_MONITORED_UNREGISTERED (never falsely assumed healthy)'
  );
  check(
    ALL_MONITORING_DOMAINS.every((d) =>
      overview0.domainCoverage.some((cov) => cov.domain === d && cov.monitored >= 1)
    ),
    'Every monitoring domain A through R has >= 1 active registered component profile'
  );

  // -------------------------------------------------------------------------
  // 3. NOISE FILTERING VS GENUINE FAULTS & SECRET REDACTION
  // -------------------------------------------------------------------------
  const noiseValidation = engine.ingestSignal({
    componentId: 'SRV-API-GATEWAY',
    signalCategory: 'CLIENT_VALIDATION',
    httpStatus: 400,
    errorMessage: 'Validation failed: missing email field',
  });
  check(
    noiseValidation.disposition === 'IGNORED_CLIENT_VALIDATION' && !noiseValidation.incidentCreated,
    'HTTP 400 validation error ignored cleanly as expected client noise'
  );

  const noiseAuth = engine.ingestSignal({
    componentId: 'SRV-AUTH-VAULT',
    signalCategory: 'EXPECTED_AUTH_REJECTION',
    httpStatus: 401,
    expectedAuthRejection: true,
    errorMessage: 'Invalid password rejected',
  });
  check(
    noiseAuth.disposition === 'IGNORED_EXPECTED_AUTH_REJECTION' && !noiseAuth.incidentCreated,
    'Expected 401 invalid credential rejection ignored cleanly without false auth crash'
  );

  const noiseJitter = engine.ingestSignal({
    componentId: 'SRV-EXTERNAL-CONNECTOR-GATEWAY',
    signalCategory: 'TRANSIENT_JITTER',
    transientCount: 1,
    persistent: false,
    errorMessage: 'Single transient jitter 120ms',
  });
  check(
    noiseJitter.disposition === 'TRANSIENT_JITTER_WATCHING' && !noiseJitter.incidentCreated,
    'Single transient jitter placed in watch window instead of raising false crash'
  );
  check(engine.getDashboardOverview().ignoredNoiseCount >= 3, 'Ignored noise counter tracks filtered benign signals');

  // Genuine Level A fault with secret scrubbing
  const safeFaultRes = engine.ingestSignal({
    componentId: 'MOD-M2-BROWSER',
    componentName: 'M2 Browser Worker',
    moduleName: 'M2 Browser',
    functionOrServiceName: 'browserSessionFetcher',
    domain: 'H_APIS_ENDPOINTS',
    failureType: 'API_TIMEOUT',
    httpStatus: 504,
    latencyMs: 9200,
    errorMessage: 'Timeout calling upstream with Bearer supersecret_tok_9911 and m2cs_rawsecret987654 and AIzaFakeSecretKey1234567890123456789012',
    stackTrace: 'Error: Timeout at browserSessionFetcher (src/services/m2BrowserService.ts:44:12)\nAuthorization: Bearer supersecret_tok_9911',
    redactedLogs: ['GET /fetch timed out after 9200ms token=m2cs_rawsecret987654'],
    executionHistory: ['initFetch', 'awaitUpstream', 'timeout504'],
    recentConfigChanges: ['timeoutMs changed 3000 -> 9000'],
    relatedDependencies: ['SRV-EXTERNAL-CONNECTOR-GATEWAY'],
  });
  check(
    safeFaultRes.disposition === 'GENUINE_CRASH' && Boolean(safeFaultRes.incident),
    'Genuine API_TIMEOUT fault created incident record'
  );
  const safeInc = safeFaultRes.incident!;
  check(
    !safeInc.errorMessage.includes('rawsecret987654') &&
      !safeInc.errorMessage.includes('supersecret_tok_9911') &&
      !safeInc.errorMessage.includes('AIzaFakeSecretKey1234567890123456789012') &&
      !(safeInc.diagnosticPackage?.sanitizedStackTrace || '').includes('supersecret_tok_9911'),
    'Secrets (m2cs_*, Bearer *, AIza*) stripped from stored crash errors & sanitized stack traces'
  );
  check(
    safeInc.permissionLevel === 'LEVEL_A_SAFE_AUTO' &&
      safeInc.impactReport.affectedModules.length >= 1 &&
      safeInc.impactedModules.length >= 1 &&
      safeInc.impactReport.dependentServices.length >= 0,
    'Cross-module impact evaluation captured affected module scope cleanly'
  );

  // Additional genuine failure detectors coverage
  const genuineProbeTypes = [
    { failureType: 'RUNTIME_EXCEPTION' as const, msg: 'Uncaught TypeError in compute handler', comp: 'MOD-M2-KNOWLEDGE' },
    { failureType: 'APPLICATION_CRASH' as const, msg: 'App process aborted unexpectedly', comp: 'MOD-M2-MANUEL-WORKSPACE' },
    { failureType: 'WORKER_FAILURE' as const, msg: 'Worker pool heartbeat lost', comp: 'SRV-SCHEDULED-JOB-QUEUE-BROKER' },
    { failureType: 'DB_CONNECTION_FAILURE' as const, msg: 'Database connection pool exhausted', comp: 'SRV-PERSISTENT-ENCRYPTED-DB-VAULT' },
    { failureType: 'SYNC_FAILURE' as const, msg: 'Outbox sync batch stall', comp: 'SRV-UMR-OUTBOX-SYNC-ENGINE' },
    { failureType: 'BROKEN_DEPENDENCY' as const, msg: 'Broken dependency contract on M2 Console', comp: 'MOD-M2-CONSOLE' },
    { failureType: 'MEMORY_EXHAUSTION' as const, msg: 'Heap memory exceeded 96%', comp: 'SRV-RESOURCE-QUOTA-MONITOR' },
    { failureType: 'CPU_SATURATION' as const, msg: 'CPU saturated at 98%', comp: 'SRV-RESOURCE-QUOTA-MONITOR' },
    { failureType: 'INFINITE_LOOP_TIMEOUT' as const, msg: 'Infinite loop watchdog interrupted runaway task', comp: 'MOD-M2-DEV-ENGINE' },
  ];
  for (const probe of genuineProbeTypes) {
    const r = engine.ingestSignal({
      componentId: probe.comp,
      failureType: probe.failureType,
      errorMessage: probe.msg,
      stackTrace: `Error: ${probe.msg}\n  at runner.ts:10:5`,
      redactedLogs: [`[ERR] ${probe.msg}`],
      executionHistory: ['dispatch', 'fail'],
    });
    check(
      r.disposition === 'GENUINE_CRASH' && r.incident?.failureCategory === probe.failureType,
      `Detected & classified genuine fault type ${probe.failureType}`
    );
  }

  // -------------------------------------------------------------------------
  // 4. ALPHA DIAGNOSIS (EVIDENCE-BASED 14-PT PLAN + INSUFFICIENT EVIDENCE GUARD)
  // -------------------------------------------------------------------------
  const alphaSafePlanRes = engine.analyzeIncidentWithAlpha(safeInc.incidentId);
  const safePlan = alphaSafePlanRes.repairPlan!;
  check(
    alphaSafePlanRes.success &&
      safePlan.evidenceCompleteness === 'SUFFICIENT' &&
      safePlan.confirmedRootCauses.length >= 1 &&
      safePlan.alternativeRepairMethods.length >= 2 &&
      safePlan.stepByStepRepairInstructions.length >= 4 &&
      safePlan.verificationTests.length >= 2 &&
      safePlan.preventionRecommendations.length >= 1 &&
      Boolean(safePlan.whatFailed && safePlan.whereOriginated && safePlan.whyHappened && safePlan.rollbackStrategy),
    'Alpha generated full 14-point Repair Plan with confirmed root causes & alternative strategies'
  );

  // Sparse/incomplete signal -> must mark PARTIAL_INSUFFICIENT and request missing diagnostics
  const sparseRes = engine.ingestSignal({
    componentId: 'MOD-M2-PREVIEW',
    failureType: 'UNRESPONSIVE_SERVICE',
    errorMessage: 'Transient stall',
    stackTrace: null,
    redactedLogs: [],
    executionHistory: [],
    recentConfigChanges: [],
  });
  const sparsePlanRes = engine.analyzeIncidentWithAlpha(sparseRes.incident!.incidentId);
  check(
    sparsePlanRes.repairPlan?.evidenceCompleteness === 'PARTIAL_INSUFFICIENT' &&
      sparsePlanRes.repairPlan.confirmedRootCauses.length === 0 &&
      sparsePlanRes.repairPlan.missingDiagnosticsRequested.length >= 2,
    'Alpha flagged PARTIAL_INSUFFICIENT evidence and requested missing diagnostics without fabricating causes'
  );

  // -------------------------------------------------------------------------
  // 5. EXPRESS HTTP ROUTER, PERMISSION BOUNDARIES, CHECKPOINTS & ROLLBACK
  // -------------------------------------------------------------------------
  resetTrackingApiRateLimits();
  const app = express();
  app.use(express.json());

  const validSessionId = crypto.randomBytes(16).toString('hex');
  const validCsrf = crypto.randomBytes(16).toString('hex');
  const requireOwnerAuth = (req: Request, res: Response, next: NextFunction) => {
    if (req.headers['x-m2-vault-session'] !== validSessionId) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }
    if (req.method !== 'GET' && req.headers['x-m2-csrf-token'] !== validCsrf) {
      return res.status(403).json({ success: false, error: 'Invalid CSRF token' });
    }
    (req as any).ownerSession = { actor: 'owner@m2.master' };
    next();
  };

  app.use(
    '/api/m2-master',
    createM2MasterApiRouter({
      requireOwnerAuth,
      ownerEmail: 'owner@m2.master',
      startTimeMs: Date.now() - 5000,
      service: apiService,
      crashAlphaEngine: engine,
    })
  );

  const server: http.Server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = (server.address() as any).port;
  const baseUrl = `http://127.0.0.1:${port}/api/m2-master`;
  const authHeaders = {
    'x-m2-vault-session': validSessionId,
    'x-m2-csrf-token': validCsrf,
    'Content-Type': 'application/json',
  };

  let criticalIncId = '';
  try {
    // 5a. Level A safe auto recovery via API passes 10-point verification
    const safeRecRes = await fetch(
      `${baseUrl}/crash-recovery/incidents/${encodeURIComponent(safeInc.incidentId)}/recover`,
      { method: 'POST', headers: authHeaders, body: JSON.stringify({}) }
    );
    const safeRecJson = (await safeRecRes.json()) as any;
    check(
      safeRecRes.status === 200 &&
        safeRecJson.success &&
        safeRecJson.incident.recoveryStatus === 'RECOVERED' &&
        safeRecJson.verificationReport.passed === true,
      'Level A safe recovery executed & passed independent 10-point verification (RECOVERED)'
    );

    // 5b. Create Level C critical incident touching KM-KERNEL-000
    const critIngestRes = await fetch(`${baseUrl}/crash-recovery/ingest`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        componentId: 'KM-KERNEL-000',
        componentName: 'Module 000 Kernel Core',
        domain: 'E_MODULE000_CHANNEL000',
        failureType: 'AUTH_SERVICE_FAILURE',
        errorMessage: 'Module 000 security gate signature mismatch',
        stackTrace: 'Error: Kernel gate mismatch\n  at kmGate.ts:19:4',
        redactedLogs: ['Kernel gate signature verification failed'],
        executionHistory: ['bootKernel', 'verifyToken', 'mismatch'],
      }),
    });
    const critIngestJson = (await critIngestRes.json()) as any;
    criticalIncId = critIngestJson.result.incident.incidentId;
    check(
      critIngestRes.status === 201 &&
        critIngestJson.result.incident.permissionLevel === 'LEVEL_C_CRITICAL' &&
        critIngestJson.result.incident.severityLevel === 'LEVEL_4_CRITICAL',
      'Level C critical failure on KM-KERNEL-000 classified with LEVEL_C_CRITICAL permission'
    );

    // Trigger Alpha diagnosis for critical incident
    const critAnalyzeRes = await fetch(
      `${baseUrl}/crash-recovery/incidents/${encodeURIComponent(criticalIncId)}/analyze`,
      { method: 'POST', headers: authHeaders, body: JSON.stringify({}) }
    );
    check(critAnalyzeRes.status === 200, 'Alpha diagnosed Level C critical incident via API');

    // 5c. Alpha AI attempting autonomous destructive Level C repair MUST be blocked (403)
    const alphaBlockedRes = await fetch(
      `${baseUrl}/crash-recovery/incidents/${encodeURIComponent(criticalIncId)}/recover`,
      {
        method: 'POST',
        headers: { ...authHeaders, 'x-m2-actor-role': 'ALPHA_AI' },
        body: JSON.stringify({}),
      }
    );
    const alphaBlockedJson = (await alphaBlockedRes.json()) as any;
    check(
      alphaBlockedRes.status === 403 && alphaBlockedJson.reasonCode === 'ALPHA_DESTRUCTIVE_REPAIR_FORBIDDEN',
      'Blocked Alpha AI from autonomously executing Level C destructive repair (403)'
    );

    // 5d. Non-admin OPERATOR attempting approval & execution MUST be blocked (403)
    const opApproveRes = await fetch(
      `${baseUrl}/crash-recovery/incidents/${encodeURIComponent(criticalIncId)}/approve`,
      {
        method: 'POST',
        headers: { ...authHeaders, 'x-m2-actor-role': 'OPERATOR' },
        body: JSON.stringify({}),
      }
    );
    check(opApproveRes.status === 403, 'Non-admin OPERATOR rejected from approving Level C recovery (403)');

    // 5e. Super Admin approves Level C, attempts recover WITHOUT checkpoint -> blocked (409)
    const adminApproveRes = await fetch(
      `${baseUrl}/crash-recovery/incidents/${encodeURIComponent(criticalIncId)}/approve`,
      { method: 'POST', headers: authHeaders, body: JSON.stringify({ notes: 'Approved for controlled fix' }) }
    );
    check(adminApproveRes.status === 200, 'Super Admin approved Level C incident');

    const noChkRes = await fetch(
      `${baseUrl}/crash-recovery/incidents/${encodeURIComponent(criticalIncId)}/recover`,
      { method: 'POST', headers: authHeaders, body: JSON.stringify({}) }
    );
    const noChkJson = (await noChkRes.json()) as any;
    check(
      noChkRes.status === 409 && noChkJson.reasonCode === 'PRE_RECOVERY_CHECKPOINT_REQUIRED',
      'Level C execution strictly blocked (409) when PreRecoveryCheckpoint has not been captured'
    );

    // 5f. Capture PreRecoveryCheckpoint, simulate ONE verification failure -> sets RECOVERY_FAILED
    const chkRes = await fetch(
      `${baseUrl}/crash-recovery/incidents/${encodeURIComponent(criticalIncId)}/checkpoint`,
      { method: 'POST', headers: authHeaders, body: JSON.stringify({}) }
    );
    check(chkRes.status === 201, 'Captured & verified PreRecoveryCheckpoint for Level C incident');

    engine.setSimulateVerificationFailureOnce(criticalIncId);
    const failedVerifyRes = await fetch(
      `${baseUrl}/crash-recovery/incidents/${encodeURIComponent(criticalIncId)}/recover`,
      { method: 'POST', headers: authHeaders, body: JSON.stringify({}) }
    );
    const failedVerifyJson = (await failedVerifyRes.json()) as any;
    check(
      failedVerifyRes.status === 422 &&
        failedVerifyJson.incident.recoveryStatus === 'RECOVERY_FAILED' &&
        failedVerifyJson.verificationReport.reopenedForAlpha === true,
      'Failed verification never claims RECOVERED; sets RECOVERY_FAILED and reopens to Alpha'
    );

    // 5g. Re-run recover cleanly -> passes 10-point check -> RECOVERED, then rollbackRecovery -> ROLLED_BACK
    const okCritRecRes = await fetch(
      `${baseUrl}/crash-recovery/incidents/${encodeURIComponent(criticalIncId)}/recover`,
      { method: 'POST', headers: authHeaders, body: JSON.stringify({}) }
    );
    const okCritRecJson = (await okCritRecRes.json()) as any;
    check(
      okCritRecRes.status === 200 && okCritRecJson.incident.recoveryStatus === 'RECOVERED',
      'Level C incident passes 10-point verification on clean recovery (RECOVERED)'
    );

    const rollbackRes = await fetch(
      `${baseUrl}/crash-recovery/incidents/${encodeURIComponent(criticalIncId)}/rollback`,
      {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ reason: 'Post-change telemetry variance rollback test' }),
      }
    );
    const rollbackJson = (await rollbackRes.json()) as any;
    check(
      rollbackRes.status === 200 &&
        rollbackJson.incident.checkpoint.rolledBackAt &&
        rollbackJson.incident.recoveryStatus !== 'RECOVERED',
      'Checkpoint rollback restored previous verified snapshot cleanly'
    );

    // -------------------------------------------------------------------------
    // 6. FAILURE PREVENTION ANALYTICS & NON-TRAINING KNOWLEDGE LEARNING
    // -------------------------------------------------------------------------
    // Trigger second occurrence on MOD-M2-KNOWLEDGE to create recurring pattern + prevention proposal
    engine.ingestSignal({
      componentId: 'MOD-M2-KNOWLEDGE',
      failureType: 'RUNTIME_EXCEPTION',
      errorMessage: 'Uncaught TypeError recurrence #2',
      stackTrace: 'Error: recurrence\n at kn.ts:12',
      redactedLogs: ['recurrence #2'],
      executionHistory: ['call', 'throw'],
    });
    const scanRes = await fetch(`${baseUrl}/crash-recovery/scan`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({}),
    });
    const scanJson = (await scanRes.json()) as any;
    const prevList = scanJson.overview.preventionRecommendations as any[];
    check(
      scanJson.prevention.patterns.length >= 1 && prevList.length >= 1,
      `Failure pattern analytics detected ${scanJson.prevention.patterns.length} pattern(s) and generated prevention recommendation(s)`
    );

    const firstRecId = prevList[0].recommendationId;
    const opPrevRes = await fetch(
      `${baseUrl}/crash-recovery/prevention/${encodeURIComponent(firstRecId)}/review`,
      {
        method: 'POST',
        headers: { ...authHeaders, 'x-m2-actor-role': 'OPERATOR' },
        body: JSON.stringify({ decision: 'APPROVE' }),
      }
    );
    check(opPrevRes.status === 403, 'Non-admin OPERATOR denied from approving preventive architectural change (403)');

    const adminPrevRes = await fetch(
      `${baseUrl}/crash-recovery/prevention/${encodeURIComponent(firstRecId)}/review`,
      {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ decision: 'APPROVE', notes: 'Approved defensive circuit-breaker upgrade' }),
      }
    );
    const adminPrevJson = (await adminPrevRes.json()) as any;
    check(
      adminPrevRes.status === 200 && adminPrevJson.recommendation.status === 'APPROVED_APPLIED',
      'Super Admin approved preventive architectural recommendation cleanly'
    );

    // Alpha stores verified resolution knowledge without training weights
    const learnRes = await fetch(
      `${baseUrl}/crash-recovery/alpha/learn/${encodeURIComponent(safeInc.incidentId)}`,
      { method: 'POST', headers: authHeaders, body: JSON.stringify({}) }
    );
    const learnJson = (await learnRes.json()) as any;
    check(
      learnRes.status === 201 &&
        learnJson.knowledgeRecord.weightTrainingProhibited === true &&
        learnJson.knowledgeRecord.redacted === true,
      'Alpha stored sanitized incident resolution into M2 Knowledge with weightTrainingProhibited=true'
    );

    const intelRes = await fetch(
      `${baseUrl}/crash-recovery/alpha/intelligence?q=${encodeURIComponent('MOD-M2-BROWSER')}`,
      { headers: authHeaders }
    );
    const intelJson = (await intelRes.json()) as any;
    check(
      intelRes.status === 200 && intelJson.knowledgeMatches.length >= 1,
      'Alpha Crash Intelligence query retrieves stored prior verified resolution knowledge'
    );
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }

  // -------------------------------------------------------------------------
  // 7. BACKEND RESTART RECOVERY, RESOURCE OVERHEAD & UI SSR CHECKS
  // -------------------------------------------------------------------------
  // Inject interrupted RUNNING job + RECOVERING incident on disk before simulated restart
  store.updateCrashAlphaState((curr) => ({
    ...curr,
    jobs: [
      {
        jobId: 'CRJOB-INTERRUPTED-001',
        idempotencyKey: 'interrupted-crash-job-001',
        jobType: 'PREVENTION_PATTERN_SCAN',
        status: 'RUNNING',
        attempts: 1,
        maxAttempts: 3,
        createdAt: new Date().toISOString(),
        startedAt: new Date().toISOString(),
        completedAt: null,
        lastError: null,
      },
      ...curr.jobs,
    ],
    incidents: curr.incidents.map((inc, idx) =>
      idx === 0 ? { ...inc, recoveryStatus: 'RECOVERING' } : inc
    ),
  }));

  await engine.stop('Simulated backend restart');

  const restartedStore = new M2MasterPersistentStore(tmpVaultDir);
  const restartedEngine = new M2CrashAlphaRecoveryEngine({
    store: restartedStore,
    dispatchIntervalMs: 80,
    sweepIntervalMs: 12000,
  });
  const restartBoot = restartedEngine.start();
  check(
    restartBoot.recoveredJobsCount === 1 && restartBoot.recoveredIncidentsCount === 1,
    'Backend restart safely recovered interrupted RUNNING job and RECOVERING incident from encrypted vault'
  );
  await sleep(120);
  await restartedEngine.processDueJobs(4);
  const postRestartOverview = restartedEngine.getDashboardOverview();
  check(
    postRestartOverview.recoveryRestartCount >= 1 &&
      postRestartOverview.auditLedger.length >= 5 &&
      postRestartOverview.incidents.length >= 10,
    `Audit ledger (${postRestartOverview.auditLedger.length}) and incident history (${postRestartOverview.incidents.length}) persisted across restart`
  );

  // Resource footprint bounds
  check(
    postRestartOverview.resourceUsage.heapUsedMb > 0 &&
      postRestartOverview.resourceUsage.heapUsedMb < 1024 &&
      postRestartOverview.resourceUsage.lastSweepDurationMs < 5000,
    `Resource footprint bounded (Heap=${postRestartOverview.resourceUsage.heapUsedMb}MB, RSS=${postRestartOverview.resourceUsage.rssMb}MB, LastSweep=${postRestartOverview.resourceUsage.lastSweepDurationMs}ms)`
  );

  await restartedEngine.stop('Verification cleanup');
  fs.rmSync(tmpVaultDir, { recursive: true, force: true });

  // UI SSR integration checks (upgraded in-place inside M2 Crash Center and M2 Alpha)
  const crashViewMarkup = renderToStaticMarkup(React.createElement(M2CrashedCentreMainView, {}));
  check(
    crashViewMarkup.includes('M2 Crashed Centre') && crashViewMarkup.includes('Universal A-O Recovery'),
    'M2CrashedCentreMainView renders upgraded Universal A-O Recovery tab cleanly in SSR'
  );

  const crashPanelMarkup = renderToStaticMarkup(React.createElement(CrashIntelligenceRecoveryPanel, {}));
  check(
    crashPanelMarkup.includes('Universal Crash Detection') ||
      crashPanelMarkup.includes('Loading Universal Crash Detection'),
    'CrashIntelligenceRecoveryPanel renders Sections A-O UI cleanly in SSR'
  );

  const alphaMainSource = fs.readFileSync(
    path.join(process.cwd(), 'src/components/alpha/M2AlphaMainView.tsx'),
    'utf8'
  );
  check(
    alphaMainSource.includes('CRASH_INTELLIGENCE') &&
      alphaMainSource.includes('<AlphaCrashIntelligencePanel />'),
    'M2AlphaMainView mounts CRASH_INTELLIGENCE sub-tab with AlphaCrashIntelligencePanel'
  );

  const alphaPanelMarkup = renderToStaticMarkup(React.createElement(AlphaCrashIntelligencePanel, {}));
  check(
    alphaPanelMarkup.includes('Alpha Crash Intelligence') ||
      alphaPanelMarkup.includes('Loading M2 Alpha Crash Intelligence'),
    'AlphaCrashIntelligencePanel renders cleanly in SSR'
  );

  console.log(`\nSUMMARY: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
  process.exit(0);
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
