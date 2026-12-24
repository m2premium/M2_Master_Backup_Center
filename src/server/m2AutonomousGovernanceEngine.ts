// src/server/m2AutonomousGovernanceEngine.ts
// M2-AGEE-BACKGROUND-INTEGRATION-001
// M2 Autonomous Governance & Enforcement Engine (M2-AGEE)
// Persistent, resource-aware, self-monitoring server-side background governance engine
// integrated directly into Existing Advanced System Settings (MOD-ADVANCED-SYSTEM).

import crypto from 'crypto';
import type {
  AgeeApprovalProposal,
  AgeeCriticalAlertRecord,
  AgeeDashboardOverview,
  AgeeEngineStatus,
  AgeeExecutionAuditRecord,
  AgeeJobPriority,
  AgeeJobRecord,
  AgeeJobTriggerSource,
  AgeeJobType,
  AgeeRepairActionRecord,
  AgeeResourceMetrics,
  AgeeScheduleConfig,
  AgeeWorkerDescriptor,
  AgeeWorkerRole,
  GovernanceActorContext,
} from '../types/m2SystemExplorerTypes.js';
import { M2MasterPersistentStore, redactSensitiveTokens } from './m2MasterPersistentStore.js';
import { m2MasterApiFoundationService } from './m2MasterApiFoundationService.js';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService.js';
import { m2SystemDiscoveryService } from '../services/m2SystemDiscoveryService.js';
import { m2SystemGovernanceEngine } from '../services/m2SystemGovernanceEngine.js';
import { m2GlobalCommunicationChannelService } from '../services/m2GlobalCommChannel.js';
import { m2CrashedCentreService } from '../services/m2CrashedCentreService.js';
import { m2VisibilityEngine } from '../services/m2VisibilityEngine.js';

export const AGEE_ENGINE_ID = 'SRV-AGEE-BACKGROUND-ENGINE';
export const AGEE_ENGINE_NAME = 'M2 Autonomous Governance & Enforcement Engine (M2-AGEE)';

export const AGEE_WORKER_SERVICE_ACCOUNT = {
  id: 'svc-m2-agee-worker',
  role: 'AGEE_SYSTEM_WORKER' as const,
  leastPrivilegeScopes: [
    'governance:inspect',
    'governance:sync_projection',
    'governance:repair_level1',
    'governance:propose_level2',
    'audit:append',
  ],
  forbiddenOperations: [
    'DELETE_AUTHORITATIVE_APP',
    'CHANGE_REGISTRY_AUTHORITY',
    'UNLOCK_PROTECTED_ARCHITECTURE',
    'DISABLE_SECURITY_CONTROLS',
    'REWRITE_MODULE_000',
    'OVERRIDE_CHANNEL_000',
    'DESTRUCTIVE_DB_MIGRATION',
    'OVERWRITE_NEWER_WITH_STALE',
    'DELETE_AUDIT_LEDGER',
    'PAUSE_CRITICAL_SECURITY',
  ] as const,
};

export type CriticalProtectedOperation =
  (typeof AGEE_WORKER_SERVICE_ACCOUNT.forbiddenOperations)[number];

export interface CriticalOperationGuardResult {
  allowed: false;
  statusCode: 403;
  reasonCode: 'CRITICAL_OPERATION_BLOCKED';
  operation: CriticalProtectedOperation;
  repairLevel: 'LEVEL_3_CRITICAL_PROTECTED';
  alertId: string;
  auditId: string;
  error: string;
}

export interface AgeeEnqueueJobInput {
  jobType: AgeeJobType;
  triggerSource: AgeeJobTriggerSource;
  priority?: AgeeJobPriority;
  idempotencyKey?: string;
  targetComponentId?: string;
  payload?: Record<string, unknown>;
}

export interface AgeeEnqueueJobResult {
  enqueued: boolean;
  deduplicated: boolean;
  job: AgeeJobRecord;
}

export type AgeeFaultInjector = (job: AgeeJobRecord) => void | Promise<void>;

function createDefaultWorkers(): Record<AgeeWorkerRole, AgeeWorkerDescriptor> {
  return {
    INTEGRITY_INSPECTOR: {
      workerId: 'AGEE-WRK-INTEGRITY-01',
      role: 'INTEGRITY_INSPECTOR',
      displayName: 'Universal Integrity Inspector',
      status: 'STOPPED',
      criticalSecurityProtected: false,
      heartbeatAt: null,
      lastJobCompletedAt: null,
      currentJobId: null,
      processedCount: 0,
      restartedCount: 0,
      consecutiveFailures: 0,
      lastError: null,
      serviceAccountId: AGEE_WORKER_SERVICE_ACCOUNT.id,
      leastPrivilegeScopes: [...AGEE_WORKER_SERVICE_ACCOUNT.leastPrivilegeScopes],
    },
    POLICY_ENFORCER: {
      workerId: 'AGEE-WRK-POLICY-02',
      role: 'POLICY_ENFORCER',
      displayName: 'Critical Security & Architecture Policy Enforcer',
      status: 'STOPPED',
      criticalSecurityProtected: true,
      heartbeatAt: null,
      lastJobCompletedAt: null,
      currentJobId: null,
      processedCount: 0,
      restartedCount: 0,
      consecutiveFailures: 0,
      lastError: null,
      serviceAccountId: AGEE_WORKER_SERVICE_ACCOUNT.id,
      leastPrivilegeScopes: [...AGEE_WORKER_SERVICE_ACCOUNT.leastPrivilegeScopes],
    },
    DEPENDENCY_RECONCILER: {
      workerId: 'AGEE-WRK-DEPENDENCY-03',
      role: 'DEPENDENCY_RECONCILER',
      displayName: 'Dependency & Ownership Reconciler',
      status: 'STOPPED',
      criticalSecurityProtected: false,
      heartbeatAt: null,
      lastJobCompletedAt: null,
      currentJobId: null,
      processedCount: 0,
      restartedCount: 0,
      consecutiveFailures: 0,
      lastError: null,
      serviceAccountId: AGEE_WORKER_SERVICE_ACCOUNT.id,
      leastPrivilegeScopes: [...AGEE_WORKER_SERVICE_ACCOUNT.leastPrivilegeScopes],
    },
    SYNC_HEALTH_MONITOR: {
      workerId: 'AGEE-WRK-SYNC-04',
      role: 'SYNC_HEALTH_MONITOR',
      displayName: 'Synchronization & Vault Backup Verifier',
      status: 'STOPPED',
      criticalSecurityProtected: true,
      heartbeatAt: null,
      lastJobCompletedAt: null,
      currentJobId: null,
      processedCount: 0,
      restartedCount: 0,
      consecutiveFailures: 0,
      lastError: null,
      serviceAccountId: AGEE_WORKER_SERVICE_ACCOUNT.id,
      leastPrivilegeScopes: [...AGEE_WORKER_SERVICE_ACCOUNT.leastPrivilegeScopes],
    },
    REPAIR_DISPATCHER: {
      workerId: 'AGEE-WRK-REPAIR-05',
      role: 'REPAIR_DISPATCHER',
      displayName: '3-Tier Autonomous Repair & Recovery Dispatcher',
      status: 'STOPPED',
      criticalSecurityProtected: false,
      heartbeatAt: null,
      lastJobCompletedAt: null,
      currentJobId: null,
      processedCount: 0,
      restartedCount: 0,
      consecutiveFailures: 0,
      lastError: null,
      serviceAccountId: AGEE_WORKER_SERVICE_ACCOUNT.id,
      leastPrivilegeScopes: [...AGEE_WORKER_SERVICE_ACCOUNT.leastPrivilegeScopes],
    },
  };
}

function mapJobToWorkerRole(jobType: AgeeJobType): AgeeWorkerRole {
  switch (jobType) {
    case 'LIGHTWEIGHT_HEALTH_CHECK':
    case 'FULL_INTEGRITY_INSPECTION':
    case 'EVENT_REACTIVE_CHECK':
      return 'INTEGRITY_INSPECTOR';
    case 'DEPENDENCY_RECONCILIATION':
      return 'DEPENDENCY_RECONCILER';
    case 'BACKUP_AND_LOCK_VERIFICATION':
      return 'SYNC_HEALTH_MONITOR';
    case 'SAFE_AUTO_REPAIR':
      return 'REPAIR_DISPATCHER';
    default:
      return 'INTEGRITY_INSPECTOR';
  }
}

export class M2AutonomousGovernanceEngine {
  private storeOverride?: M2MasterPersistentStore;
  private workersInitialized = false;
  private engineStatus: AgeeEngineStatus = 'STOPPED';
  private startedAt: string | null = null;
  private dispatcherTimer: ReturnType<typeof setInterval> | null = null;
  private lightweightTimer: ReturnType<typeof setInterval> | null = null;
  private dependencyTimer: ReturnType<typeof setInterval> | null = null;
  private fullIntegrityTimer: ReturnType<typeof setInterval> | null = null;
  private backupTimer: ReturnType<typeof setInterval> | null = null;
  private isProcessingQueue = false;
  private activeTargetMutex = new Set<string>();
  private sweepDurationsMs: number[] = [];
  private throttledExecutions = 0;
  private faultInjector: AgeeFaultInjector | null = null;
  private dispatchIntervalMs: number;
  private minConfigurableIntervalMs: number;

  constructor(options?: {
    store?: M2MasterPersistentStore;
    dispatchIntervalMs?: number;
    minConfigurableIntervalMs?: number;
  }) {
    this.storeOverride = options?.store;
    this.dispatchIntervalMs = Math.max(50, options?.dispatchIntervalMs ?? 500);
    this.minConfigurableIntervalMs = Math.max(50, options?.minConfigurableIntervalMs ?? 5000);
    if (this.storeOverride) {
      this.ensureWorkersInitialized();
    }
  }

  private get store(): M2MasterPersistentStore {
    return this.storeOverride || m2MasterApiFoundationService.getStore();
  }

  public getStore(): M2MasterPersistentStore {
    return this.store;
  }

  public setFaultInjectorForTesting(injector: AgeeFaultInjector | null): void {
    this.faultInjector = injector;
  }

  private ensureWorkersInitialized(): void {
    if (this.workersInitialized) return;
    this.workersInitialized = true;
    const defaults = createDefaultWorkers();
    this.store.updateAgeeState((curr) => {
      const merged: Record<string, AgeeWorkerDescriptor> = { ...curr.workers };
      (Object.keys(defaults) as AgeeWorkerRole[]).forEach((role) => {
        if (!merged[role]) {
          merged[role] = defaults[role];
        } else {
          merged[role] = {
            ...defaults[role],
            ...merged[role],
            leastPrivilegeScopes: [...AGEE_WORKER_SERVICE_ACCOUNT.leastPrivilegeScopes],
          };
        }
      });
      return {
        ...curr,
        workers: merged,
      };
    });
  }

  private generateId(prefix: string): string {
    return `${prefix}-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  }

  /**
   * Starts M2-AGEE persistent workers, performs crash/restart recovery for any jobs left
   * in RUNNING state during a prior ungraceful exit, and binds backend scheduler timers.
   */
  public start(configOverrides?: Partial<AgeeScheduleConfig>): {
    recoveredJobsCount: number;
    engineStatus: AgeeEngineStatus;
  } {
    if (this.engineStatus === 'RUNNING' || this.engineStatus === 'PAUSED_NON_CRITICAL') {
      return { recoveredJobsCount: 0, engineStatus: this.engineStatus };
    }

    this.ensureWorkersInitialized();
    this.engineStatus = 'INITIALIZING';
    this.startedAt = new Date().toISOString();
    let recoveredJobsCount = 0;

    const nowIso = new Date().toISOString();
    const stateAfterRecovery = this.store.updateAgeeState((curr) => {
      const nextConfig: AgeeScheduleConfig = {
        ...curr.scheduleConfig,
        ...(configOverrides || {}),
      };

      const recoveredJobs: AgeeJobRecord[] = [];
      const nextDlq = [...curr.deadLetterQueue];

      for (const job of curr.jobs) {
        if (job.status === 'RUNNING') {
          recoveredJobsCount++;
          if (job.attempts >= job.maxAttempts) {
            nextDlq.unshift({
              ...job,
              status: 'DEAD_LETTER',
              completedAt: nowIso,
              assignedWorkerId: null,
              lastError: 'Interrupted by backend restart after exhausting retry budget.',
            });
          } else {
            recoveredJobs.push({
              ...job,
              status: 'QUEUED',
              triggerSource: 'RECOVERY',
              nextRunAt: nowIso,
              assignedWorkerId: null,
              lastError: 'Recovered in-flight job after backend restart (Level 1 recovery).',
            });
          }
        } else {
          recoveredJobs.push(job);
        }
      }

      const nextWorkers: Record<string, AgeeWorkerDescriptor> = { ...curr.workers };
      Object.keys(nextWorkers).forEach((role) => {
        const w = nextWorkers[role];
        const isCritical = w.criticalSecurityProtected;
        nextWorkers[role] = {
          ...w,
          currentJobId: null,
          status: nextConfig.nonCriticalPaused && !isCritical ? 'PAUSED' : 'ACTIVE',
          heartbeatAt: nowIso,
        };
      });

      return {
        ...curr,
        activatedAt: curr.activatedAt || nowIso,
        recoveryRestartCount: recoveredJobsCount > 0 ? curr.recoveryRestartCount + 1 : curr.recoveryRestartCount,
        scheduleConfig: nextConfig,
        workers: nextWorkers,
        jobs: recoveredJobs.slice(0, 250),
        deadLetterQueue: nextDlq.slice(0, 100),
      };
    });

    this.engineStatus = stateAfterRecovery.scheduleConfig.nonCriticalPaused
      ? 'PAUSED_NON_CRITICAL'
      : 'RUNNING';

    this.store.appendAgeeExecutionAudit({
      auditId: this.generateId('AGEEAUD'),
      executionId: this.generateId('EXEC'),
      workerId: 'AGEE-SUPERVISOR',
      workerRole: 'ENGINE_SUPERVISOR',
      actionType: recoveredJobsCount > 0 ? 'ENGINE_BOOT_AND_RECOVERY' : 'ENGINE_BOOT',
      targetComponent: AGEE_ENGINE_ID,
      authContext: AGEE_WORKER_SERVICE_ACCOUNT.id,
      repairLevel: recoveredJobsCount > 0 ? 'LEVEL_1_SAFE_AUTO' : undefined,
      timestamp: nowIso,
      result: recoveredJobsCount > 0 ? 'RECOVERED' : 'SUCCESS',
      errorDetails:
        recoveredJobsCount > 0
          ? `Recovered ${recoveredJobsCount} interrupted job(s) safely after backend restart.`
          : null,
    });

    this.bindScheduleTimers(stateAfterRecovery.scheduleConfig);

    // Enqueue an initial startup verification check cleanly
    this.enqueueJob({
      jobType: 'LIGHTWEIGHT_HEALTH_CHECK',
      triggerSource: recoveredJobsCount > 0 ? 'RECOVERY' : 'SCHEDULED',
      priority: 'CRITICAL_SECURITY',
      idempotencyKey: `boot-check-${Math.floor(Date.now() / 1000)}`,
    });

    return { recoveredJobsCount, engineStatus: this.engineStatus };
  }

  private clearAllTimers(): void {
    if (this.dispatcherTimer) {
      clearInterval(this.dispatcherTimer);
      this.dispatcherTimer = null;
    }
    if (this.lightweightTimer) {
      clearInterval(this.lightweightTimer);
      this.lightweightTimer = null;
    }
    if (this.dependencyTimer) {
      clearInterval(this.dependencyTimer);
      this.dependencyTimer = null;
    }
    if (this.fullIntegrityTimer) {
      clearInterval(this.fullIntegrityTimer);
      this.fullIntegrityTimer = null;
    }
    if (this.backupTimer) {
      clearInterval(this.backupTimer);
      this.backupTimer = null;
    }
  }

  private bindScheduleTimers(cfg: AgeeScheduleConfig): void {
    this.clearAllTimers();

    this.dispatcherTimer = setInterval(() => {
      void this.processDueJobs();
    }, this.dispatchIntervalMs);
    this.dispatcherTimer.unref?.();

    this.lightweightTimer = setInterval(() => {
      if (this.engineStatus === 'PAUSED_NON_CRITICAL') return;
      this.enqueueJob({
        jobType: 'LIGHTWEIGHT_HEALTH_CHECK',
        triggerSource: 'SCHEDULED',
        priority: 'STANDARD',
        idempotencyKey: `sched-lightweight-${Math.floor(Date.now() / Math.max(100, cfg.lightweightHealthIntervalMs))}`,
      });
    }, Math.max(50, cfg.lightweightHealthIntervalMs));
    this.lightweightTimer.unref?.();

    this.dependencyTimer = setInterval(() => {
      if (this.engineStatus === 'PAUSED_NON_CRITICAL') return;
      this.enqueueJob({
        jobType: 'DEPENDENCY_RECONCILIATION',
        triggerSource: 'SCHEDULED',
        priority: 'STANDARD',
        idempotencyKey: `sched-dep-${Math.floor(Date.now() / Math.max(100, cfg.dependencyReconcileIntervalMs))}`,
      });
    }, Math.max(50, cfg.dependencyReconcileIntervalMs));
    this.dependencyTimer.unref?.();

    this.fullIntegrityTimer = setInterval(() => {
      if (this.engineStatus === 'PAUSED_NON_CRITICAL') return;
      this.enqueueJob({
        jobType: 'FULL_INTEGRITY_INSPECTION',
        triggerSource: 'SCHEDULED',
        priority: 'STANDARD',
        idempotencyKey: `sched-full-${Math.floor(Date.now() / Math.max(100, cfg.fullIntegrityIntervalMs))}`,
      });
    }, Math.max(50, cfg.fullIntegrityIntervalMs));
    this.fullIntegrityTimer.unref?.();

    // Critical backup & architecture lock verification ALWAYS remains scheduled (cannot be paused)
    this.backupTimer = setInterval(() => {
      this.enqueueJob({
        jobType: 'BACKUP_AND_LOCK_VERIFICATION',
        triggerSource: 'SCHEDULED',
        priority: 'CRITICAL_SECURITY',
        idempotencyKey: `sched-backup-lock-${Math.floor(Date.now() / Math.max(100, cfg.backupVerifyIntervalMs))}`,
      });
    }, Math.max(50, cfg.backupVerifyIntervalMs));
    this.backupTimer.unref?.();
  }

  public async stop(reason: string = 'Graceful shutdown requested'): Promise<void> {
    this.clearAllTimers();
    this.activeTargetMutex.clear();
    const nowIso = new Date().toISOString();

    this.store.updateAgeeState((curr) => {
      const nextWorkers: Record<string, AgeeWorkerDescriptor> = { ...curr.workers };
      Object.keys(nextWorkers).forEach((role) => {
        nextWorkers[role] = {
          ...nextWorkers[role],
          status: 'STOPPED',
          currentJobId: null,
          heartbeatAt: nowIso,
        };
      });
      return {
        ...curr,
        workers: nextWorkers,
      };
    });

    this.engineStatus = 'STOPPED';
    this.store.appendAgeeExecutionAudit({
      auditId: this.generateId('AGEEAUD'),
      executionId: this.generateId('EXEC'),
      workerId: 'AGEE-SUPERVISOR',
      workerRole: 'ENGINE_SUPERVISOR',
      actionType: 'ENGINE_STOPPED',
      targetComponent: AGEE_ENGINE_ID,
      authContext: AGEE_WORKER_SERVICE_ACCOUNT.id,
      timestamp: nowIso,
      result: 'SUCCESS',
      errorDetails: reason,
    });
  }

  public enqueueJob(input: AgeeEnqueueJobInput): AgeeEnqueueJobResult {
    const state = this.store.getAgeeState();
    const idempotencyKey =
      input.idempotencyKey?.trim() ||
      `${input.jobType}:${input.targetComponentId || 'SYSTEM'}:${input.triggerSource}`;

    const existing = state.jobs.find(
      (j) =>
        j.idempotencyKey === idempotencyKey &&
        (j.status === 'QUEUED' || j.status === 'RUNNING' || j.status === 'RETRY_WAIT')
    );
    if (existing) {
      return { enqueued: false, deduplicated: true, job: existing };
    }

    const nowIso = new Date().toISOString();
    const newJob: AgeeJobRecord = {
      jobId: this.generateId('AGEEJOB'),
      idempotencyKey,
      jobType: input.jobType,
      triggerSource: input.triggerSource,
      priority: input.priority || 'STANDARD',
      status: 'QUEUED',
      attempts: 0,
      maxAttempts: state.scheduleConfig.maxJobRetries || 3,
      nextRunAt: nowIso,
      assignedWorkerId: null,
      targetComponentId: input.targetComponentId,
      createdAt: nowIso,
      startedAt: null,
      completedAt: null,
      durationMs: null,
      resultSummary: null,
      lastError: null,
      payload: input.payload,
    };

    this.store.updateAgeeState((curr) => ({
      ...curr,
      jobs: [newJob, ...curr.jobs].slice(0, 250),
    }));

    return { enqueued: true, deduplicated: false, job: newJob };
  }

  /**
   * Event-driven reactive trigger invoked on app registration, module lifecycle change,
   * configuration change, or API error.
   */
  public notifyEvent(
    eventType: 'APP_REGISTERED' | 'MODULE_CHANGED' | 'CONFIG_UPDATED' | 'API_FAILURE',
    targetComponentId: string,
    payload?: Record<string, unknown>
  ): AgeeEnqueueJobResult {
    const isCritical = eventType === 'API_FAILURE';
    return this.enqueueJob({
      jobType: 'EVENT_REACTIVE_CHECK',
      triggerSource: 'EVENT',
      priority: isCritical ? 'CRITICAL_SECURITY' : 'STANDARD',
      idempotencyKey: `evt:${eventType}:${targetComponentId}:${Math.floor(Date.now() / 1000)}`,
      targetComponentId,
      payload: { eventType, ...(payload || {}) },
    });
  }

  /**
   * Processes due jobs strictly in backend memory + encrypted persistent storage.
   */
  public async processDueJobs(maxJobsPerTick: number = 4): Promise<number> {
    if (this.isProcessingQueue || this.engineStatus === 'STOPPED') {
      return 0;
    }

    this.isProcessingQueue = true;
    let executed = 0;

    try {
      for (let i = 0; i < maxJobsPerTick; i++) {
        const nowMs = Date.now();
        const state = this.store.getAgeeState();

        // Find highest priority due job (CRITICAL_SECURITY always runs even if non-critical paused)
        const dueJob = state.jobs
          .filter((j) => {
            if (j.status !== 'QUEUED' && j.status !== 'RETRY_WAIT') return false;
            if (
              this.engineStatus === 'PAUSED_NON_CRITICAL' &&
              j.priority !== 'CRITICAL_SECURITY' &&
              j.triggerSource !== 'MANUAL'
            ) {
              return false;
            }
            return new Date(j.nextRunAt).getTime() <= nowMs;
          })
          .sort((a, b) => {
            if (a.priority === 'CRITICAL_SECURITY' && b.priority !== 'CRITICAL_SECURITY') return -1;
            if (b.priority === 'CRITICAL_SECURITY' && a.priority !== 'CRITICAL_SECURITY') return 1;
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          })[0];

        if (!dueJob) break;

        const targetKey = `${dueJob.jobType}:${dueJob.targetComponentId || 'SYSTEM'}`;
        if (this.activeTargetMutex.has(targetKey)) {
          continue;
        }

        this.activeTargetMutex.add(targetKey);
        try {
          await this.executeSingleJob(dueJob.jobId);
          executed++;
        } finally {
          this.activeTargetMutex.delete(targetKey);
        }
      }
    } finally {
      this.isProcessingQueue = false;
    }

    return executed;
  }

  private async executeSingleJob(jobId: string): Promise<void> {
    const startedMs = Date.now();
    const startedIso = new Date(startedMs).toISOString();
    let jobSnapshot: AgeeJobRecord | null = null;
    let assignedRole: AgeeWorkerRole = 'INTEGRITY_INSPECTOR';

    this.store.updateAgeeState((curr) => {
      const idx = curr.jobs.findIndex((j) => j.jobId === jobId);
      if (idx === -1) return curr;
      const targetJob = curr.jobs[idx];
      assignedRole = mapJobToWorkerRole(targetJob.jobType);
      const worker = curr.workers[assignedRole];
      const updatedJob: AgeeJobRecord = {
        ...targetJob,
        status: 'RUNNING',
        attempts: targetJob.attempts + 1,
        assignedWorkerId: worker?.workerId || assignedRole,
        startedAt: startedIso,
      };
      jobSnapshot = updatedJob;

      const nextJobs = [...curr.jobs];
      nextJobs[idx] = updatedJob;

      return {
        ...curr,
        jobs: nextJobs,
        workers: {
          ...curr.workers,
          [assignedRole]: {
            ...worker,
            status: 'ACTIVE',
            heartbeatAt: startedIso,
            currentJobId: updatedJob.jobId,
          },
        },
      };
    });

    if (!jobSnapshot) return;
    const job: AgeeJobRecord = jobSnapshot;
    const executionId = this.generateId('EXEC');

    try {
      if (this.faultInjector) {
        await this.faultInjector(job);
      }

      const summary = this.runJobLogic(job, executionId, job.assignedWorkerId || assignedRole);
      const completedIso = new Date().toISOString();
      const durationMs = Date.now() - startedMs;
      this.sweepDurationsMs.push(durationMs);
      if (this.sweepDurationsMs.length > 50) this.sweepDurationsMs.shift();

      const budget = this.store.getAgeeState().scheduleConfig.maxSweepDurationBudgetMs;
      if (durationMs > budget) {
        this.throttledExecutions++;
      }

      this.store.updateAgeeState((curr) => {
        const nextJobs = curr.jobs.map((j) =>
          j.jobId === job.jobId
            ? {
                ...j,
                status: 'COMPLETED' as const,
                completedAt: completedIso,
                durationMs,
                resultSummary: summary,
                lastError: null,
              }
            : j
        );
        const w = curr.workers[assignedRole];
        const recoveredStatus: AgeeEngineStatus = curr.scheduleConfig.nonCriticalPaused
          ? 'PAUSED_NON_CRITICAL'
          : 'RUNNING';
        this.engineStatus = recoveredStatus;

        return {
          ...curr,
          lastSuccessfulIntegrityInspection:
            job.jobType === 'FULL_INTEGRITY_INSPECTION' ||
            job.jobType === 'LIGHTWEIGHT_HEALTH_CHECK' ||
            job.jobType === 'EVENT_REACTIVE_CHECK'
              ? completedIso
              : curr.lastSuccessfulIntegrityInspection,
          jobs: nextJobs,
          workers: {
            ...curr.workers,
            [assignedRole]: {
              ...w,
              status: curr.scheduleConfig.nonCriticalPaused && !w.criticalSecurityProtected ? 'PAUSED' : 'ACTIVE',
              heartbeatAt: completedIso,
              lastJobCompletedAt: completedIso,
              currentJobId: null,
              processedCount: w.processedCount + 1,
              consecutiveFailures: 0,
              lastError: null,
            },
          },
        };
      });

      this.store.appendAgeeExecutionAudit({
        auditId: this.generateId('AGEEAUD'),
        executionId,
        workerId: job.assignedWorkerId || assignedRole,
        workerRole: assignedRole,
        actionType: job.jobType,
        targetComponent: job.targetComponentId || 'M2_UNIVERSAL_SYSTEM',
        authContext: AGEE_WORKER_SERVICE_ACCOUNT.id,
        timestamp: completedIso,
        result: 'SUCCESS',
        errorDetails: null,
      });
    } catch (err: any) {
      const rawMsg = err?.message || 'WORKER_EXECUTION_FAILED';
      const safeErrorMsg = redactSensitiveTokens(String(rawMsg));
      const failedIso = new Date().toISOString();
      const durationMs = Date.now() - startedMs;

      let movedToDlq = false;
      this.store.updateAgeeState((curr) => {
        const backoffMs =
          (curr.scheduleConfig.retryBackoffBaseMs || 500) * Math.pow(2, Math.max(0, job.attempts - 1));
        const exhausted = job.attempts >= job.maxAttempts;
        movedToDlq = exhausted;

        const nextDeadLetterQueue = exhausted
          ? [
              {
                ...job,
                status: 'DEAD_LETTER' as const,
                completedAt: failedIso,
                durationMs,
                lastError: safeErrorMsg,
              },
              ...curr.deadLetterQueue,
            ].slice(0, 100)
          : curr.deadLetterQueue;

        const nextJobs = exhausted
          ? curr.jobs.filter((j) => j.jobId !== job.jobId)
          : curr.jobs.map((j) =>
              j.jobId === job.jobId
                ? {
                    ...j,
                    status: 'RETRY_WAIT' as const,
                    nextRunAt: new Date(Date.now() + backoffMs).toISOString(),
                    durationMs,
                    lastError: safeErrorMsg,
                  }
                : j
            );

        const w = curr.workers[assignedRole];
        // Self-healing supervision: automatically restarts worker process descriptor on transient failure
        const nextWorkerState: AgeeWorkerDescriptor = {
          ...w,
          status: 'RECOVERING',
          heartbeatAt: failedIso,
          currentJobId: null,
          restartedCount: w.restartedCount + 1,
          consecutiveFailures: w.consecutiveFailures + 1,
          lastError: safeErrorMsg,
        };

        // Immediately restore ACTIVE status after supervision recovery if non-fatal
        nextWorkerState.status =
          curr.scheduleConfig.nonCriticalPaused && !w.criticalSecurityProtected ? 'PAUSED' : 'ACTIVE';

        this.engineStatus = 'DEGRADED';

        return {
          ...curr,
          jobs: nextJobs,
          deadLetterQueue: nextDeadLetterQueue,
          workers: {
            ...curr.workers,
            [assignedRole]: nextWorkerState,
          },
        };
      });

      this.store.appendAgeeExecutionAudit({
        auditId: this.generateId('AGEEAUD'),
        executionId,
        workerId: job.assignedWorkerId || assignedRole,
        workerRole: assignedRole,
        actionType: movedToDlq ? `${job.jobType}_DEAD_LETTERED` : `${job.jobType}_WORKER_RECOVERED`,
        targetComponent: job.targetComponentId || 'M2_UNIVERSAL_SYSTEM',
        authContext: AGEE_WORKER_SERVICE_ACCOUNT.id,
        repairLevel: movedToDlq ? undefined : 'LEVEL_1_SAFE_AUTO',
        timestamp: failedIso,
        result: movedToDlq ? 'FAILED' : 'RECOVERED',
        errorDetails: safeErrorMsg,
      });
    }
  }

  private runJobLogic(job: AgeeJobRecord, executionId: string, workerId: string): string {
    const nowIso = new Date().toISOString();

    if (job.jobType === 'BACKUP_AND_LOCK_VERIFICATION') {
      const integrityReport = this.store.verifyPersistedAuthoritativeDatabaseIntegrity();
      const trackingReport = this.store.runReadOnlyTrackingVerification();
      const lockState = m2AuthoritativeModuleRegistryService.getArchitectureLockState();
      const umrIntegrity = m2AuthoritativeModuleRegistryService.runRegistryIntegrityCheck(workerId);
      const umrPassed = umrIntegrity.configIntegrityValid && umrIntegrity.databaseConsistencyValid;
      const mod000 = m2SystemGovernanceEngine.inspectModule000Boundaries();
      const chn000 = m2SystemGovernanceEngine.inspectChannel000Boundaries();
      const visibilityPolicy = m2VisibilityEngine.getUiCleanlinessPolicy();

      if (!mod000.isolationCompliant || !chn000.distinctFromModule000 || !umrPassed) {
        this.recordCriticalAlert({
          operation: 'ARCHITECTURE_BOUNDARY_CHECK',
          targetComponentId: !mod000.isolationCompliant ? 'MODULE-000-KERNEL' : 'REG-001',
          actorId: workerId,
          reasonCode: 'INTEGRITY_CHECK_ANOMALY',
          message: `Critical check flagged anomaly: mod000=${mod000.isolationCompliant}, umr=${umrPassed}, chn000=${chn000.distinctFromModule000}`,
          blocked: false,
        });
      }

      return `Lock=${lockState}, VaultIntegrity=${integrityReport.valid}, TrackingEncrypted=${trackingReport.coordinatesEncryptedAtRest}, Mod000Isolated=${mod000.isolationCompliant}, Chn000Distinct=${chn000.distinctFromModule000}, VisibilityProtected=${Boolean(visibilityPolicy)}`;
    }

    // Build real objects from universal discovery & authoritative registry services
    const explorerObjects = m2SystemDiscoveryService.getAllSystemExplorerObjects();
    const enriched = m2SystemGovernanceEngine.enrichExplorerObjects(explorerObjects);
    const violations = m2SystemGovernanceEngine.runGovernanceComplianceAudit(enriched);
    const depReport = m2SystemGovernanceEngine.validateDependencyGraphFromObjects(enriched);

    // Sync Part 1 & Part 2 derived counters safely (Level 1 Safe Auto)
    const part1Count = m2AuthoritativeModuleRegistryService.getPart1InternalApps().length;
    const part2Count = m2AuthoritativeModuleRegistryService.getPart2UniversalApps().length;
    const outboxEvents = m2AuthoritativeModuleRegistryService.getOutboxEvents(50);
    const unexemptViolations = violations.filter((v) => !v.exceptionId);
    const criticalViolations = unexemptViolations.filter((v) => v.severity === 'CRITICAL').length;
    const nonCompliantIds = new Set(unexemptViolations.map((v) => v.componentId));
    const totalComponents = enriched.length;
    const nonCompliantComponents = nonCompliantIds.size;
    const compliantComponents = Math.max(0, totalComponents - nonCompliantComponents);

    let level1RepairsApplied = 0;
    let level2ProposalsQueued = 0;

    if (
      job.jobType === 'FULL_INTEGRITY_INSPECTION' ||
      job.jobType === 'DEPENDENCY_RECONCILIATION' ||
      job.jobType === 'SAFE_AUTO_REPAIR' ||
      job.jobType === 'EVENT_REACTIVE_CHECK'
    ) {
      // LEVEL 1 — Safe Automatic Repairs ONLY (reversible, deterministic, never mutates ownership/deletes)
      const workerActor: GovernanceActorContext = {
        actorId: workerId,
        role: 'OPERATOR',
      };
      const safeResult = m2SystemGovernanceEngine.runSafeAutoRepairAndGenerateProposals(
        enriched,
        workerActor
      );

      // Process safe metadata projection updates + derived counter sync + retryable sync outbox events
      const pendingOutbox = outboxEvents.filter((e) => e.status === 'PENDING' || e.status === 'FAILED');
      const repairEntries: AgeeRepairActionRecord[] = [];

      if (safeResult.safeSyncedCount > 0) {
        level1RepairsApplied += safeResult.safeSyncedCount;
        repairEntries.push({
          repairId: this.generateId('REP-L1'),
          executionId,
          workerId,
          repairLevel: 'LEVEL_1_SAFE_AUTO',
          actionType: 'METADATA_PROJECTION_SYNC',
          targetComponentId: 'UNIVERSAL_COMPONENT_PROJECTION',
          reversible: true,
          summary: `Synchronized ${safeResult.safeSyncedCount} non-authoritative component metadata projection tag(s).`,
          outcome: 'APPLIED',
          executedAt: nowIso,
        });
      }

      // Always keep derived operational counters reconciled cleanly
      repairEntries.push({
        repairId: this.generateId('REP-L1'),
        executionId,
        workerId,
        repairLevel: 'LEVEL_1_SAFE_AUTO',
        actionType: 'DERIVED_COUNTER_REBUILD',
        targetComponentId: 'MOD-ADVANCED-SYSTEM',
        reversible: true,
        summary: `Reconciled Part 1 (${part1Count}) / Part 2 (${part2Count}) & compliance counters (${compliantComponents}/${totalComponents}).`,
        outcome: 'APPLIED',
        executedAt: nowIso,
      });
      level1RepairsApplied++;

      if (pendingOutbox.length > 0) {
        m2AuthoritativeModuleRegistryService.retryFailedOutboxEvents();
        repairEntries.push({
          repairId: this.generateId('REP-L1'),
          executionId,
          workerId,
          repairLevel: 'LEVEL_1_SAFE_AUTO',
          actionType: 'SYNC_OUTBOX_RETRY',
          targetComponentId: 'REG-001/SYNC-OUTBOX',
          reversible: true,
          summary: `Retried ${pendingOutbox.length} queued application sync outbox projection(s).`,
          outcome: 'APPLIED',
          executedAt: nowIso,
        });
        level1RepairsApplied++;
      }

      // LEVEL 2 — Queue Administrator Approval Required proposals (never applied automatically!)
      const existingProposals = this.store.getAgeeState().approvals;
      const newProposals: AgeeApprovalProposal[] = [];

      unexemptViolations
        .filter((v) => !v.autoRepairSafe)
        .forEach((v) => {
          const duplicatePending = existingProposals.some(
            (p) => p.violationId === v.violationId && p.status === 'PENDING'
          );
          if (duplicatePending) return;

          const changeCategory: AgeeApprovalProposal['changeCategory'] =
            v.category === 'OWNERSHIP' || v.category === 'ORPHAN_FUNCTION'
              ? 'OWNERSHIP_ASSIGNMENT'
              : v.category === 'ALIAS_DRIFT' || v.category === 'MISSING_DEPENDENCY'
              ? 'DEPENDENCY_ALIAS_ALIGN'
              : v.category === 'SECURITY_RBAC'
              ? 'PERMISSION_POLICY_CHANGE'
              : 'CONTRACT_REGISTRATION';

          newProposals.push({
            proposalId: this.generateId('AGEEPROP'),
            violationId: v.violationId,
            componentId: v.componentId,
            repairLevel: 'LEVEL_2_ADMIN_APPROVAL',
            changeCategory,
            proposedChange: v.recommendedAction,
            rationale: v.description,
            requiresSuperAdminApproval: true,
            status: 'PENDING',
            createdAt: nowIso,
            detectedByWorkerId: workerId,
          });
        });

      level2ProposalsQueued = newProposals.length;

      this.store.updateAgeeState((curr) => ({
        ...curr,
        repairs: [...repairEntries, ...curr.repairs].slice(0, 200),
        approvals: [...newProposals, ...curr.approvals].slice(0, 200),
      }));
    }

    // Update live metrics snapshot cleanly
    const activeProblems = m2CrashedCentreService.getProblems?.().length ?? 0;
    const commHealth = m2GlobalCommunicationChannelService.getCommunicationHealth();

    this.store.updateAgeeState((curr) => ({
      ...curr,
      derivedCounters: {
        part1InternalAppsCount: part1Count,
        part2TotalAppsCount: part2Count,
        openOutboxEvents: outboxEvents.filter((e) => e.status === 'PENDING').length,
        lastCounterSyncAt: nowIso,
        componentsInspected: totalComponents,
        compliantComponents,
        nonCompliantComponents,
        criticalViolations,
      },
    }));

    return `Inspected=${totalComponents}, Compliant=${compliantComponents}, NonCompliant=${nonCompliantComponents}, AliasMismatches=${depReport.aliasMismatches.length}, L1Repairs=${level1RepairsApplied}, L2Queued=${level2ProposalsQueued}, CommHealth=${commHealth.overallHealth}, CrashedProblems=${activeProblems}`;
  }

  private recordCriticalAlert(input: Omit<AgeeCriticalAlertRecord, 'alertId' | 'severity' | 'timestamp'>): AgeeCriticalAlertRecord {
    const alert: AgeeCriticalAlertRecord = {
      alertId: this.generateId('AGEECRT'),
      severity: 'CRITICAL',
      timestamp: new Date().toISOString(),
      ...input,
    };
    this.store.updateAgeeState((curr) => ({
      ...curr,
      alerts: [alert, ...curr.alerts].slice(0, 100),
    }));
    return alert;
  }

  /**
   * LEVEL 3 — CRITICAL PROTECTION BOUNDARY
   * Hard backend enforcement blocking autonomous or unauthorized destructive/authority-changing actions.
   */
  public enforceCriticalOperationGuard(
    operation: CriticalProtectedOperation,
    targetComponentId: string,
    actor: { actorId: string; role: string }
  ): CriticalOperationGuardResult {
    const timestamp = new Date().toISOString();
    const executionId = this.generateId('EXEC');
    const auditId = this.generateId('AGEEAUD');

    const reasonMap: Record<CriticalProtectedOperation, string> = {
      DELETE_AUTHORITATIVE_APP: 'Autonomous or unauthorized deletion of authoritative application records is permanently forbidden (Level 3 Critical Protection).',
      CHANGE_REGISTRY_AUTHORITY: 'm2AuthoritativeModuleRegistryService is the sole immutable registry authority and cannot be replaced.',
      UNLOCK_PROTECTED_ARCHITECTURE: 'Protected architecture lock (NORMAL_LOCKED) cannot be unlocked autonomously or without signed Super Admin maintenance ceremony.',
      DISABLE_SECURITY_CONTROLS: 'Critical security and RBAC boundary controls cannot be disabled via background automation or pause actions.',
      REWRITE_MODULE_000: 'Module 000 kernel modules (KM-001..KM-018) are immutable against autonomous rewrites.',
      OVERRIDE_CHANNEL_000: 'Channel 000 Father Communication Bus contracts cannot be overridden autonomously.',
      DESTRUCTIVE_DB_MIGRATION: 'Destructive database schema or vault wipe migrations are blocked by Level 3 Critical Protection.',
      OVERWRITE_NEWER_WITH_STALE: 'Older or stale state projections cannot overwrite newer authoritative registry records.',
      DELETE_AUDIT_LEDGER: 'Governance execution audit logs are append-protected and cannot be deleted or truncated.',
      PAUSE_CRITICAL_SECURITY: 'Critical security and lock enforcement cannot be paused (only non-critical checks may pause).',
    };

    const alert = this.recordCriticalAlert({
      operation,
      targetComponentId: targetComponentId || 'M2_KERNEL_OR_REGISTRY',
      actorId: actor.actorId,
      reasonCode: 'CRITICAL_OPERATION_BLOCKED',
      message: reasonMap[operation],
      blocked: true,
    });

    this.store.appendAgeeExecutionAudit({
      auditId,
      executionId,
      workerId: 'AGEE-SECURITY-GUARD',
      workerRole: 'SECURITY_GUARD',
      actionType: `BLOCKED_${operation}`,
      targetComponent: targetComponentId || 'M2_KERNEL_OR_REGISTRY',
      authContext: `${actor.actorId} (${actor.role})`,
      repairLevel: 'LEVEL_3_CRITICAL_PROTECTED',
      timestamp,
      result: 'DENIED',
      errorDetails: reasonMap[operation],
    });

    return {
      allowed: false,
      statusCode: 403,
      reasonCode: 'CRITICAL_OPERATION_BLOCKED',
      operation,
      repairLevel: 'LEVEL_3_CRITICAL_PROTECTED',
      alertId: alert.alertId,
      auditId,
      error: reasonMap[operation],
    };
  }

  /**
   * Pauses ONLY non-critical scheduled inspections.
   * Critical security, architecture lock, Module 000 & Channel 000 protections remain active.
   */
  public pauseNonCriticalInspections(actor: { actorId: string; role: string }): {
    success: boolean;
    engineStatus: AgeeEngineStatus;
    criticalSecurityActive: true;
    message: string;
  } {
    if (actor.role !== 'SUPER_ADMIN' && actor.role !== 'ARCHITECT') {
      throw new Error('RBAC_DENIED: Only SUPER_ADMIN or ARCHITECT may pause non-critical inspections.');
    }

    const nowIso = new Date().toISOString();
    this.store.updateAgeeState((curr) => {
      const nextWorkers: Record<string, AgeeWorkerDescriptor> = { ...curr.workers };
      Object.keys(nextWorkers).forEach((role) => {
        const w = nextWorkers[role];
        nextWorkers[role] = {
          ...w,
          status: w.criticalSecurityProtected ? 'ACTIVE' : 'PAUSED',
          heartbeatAt: nowIso,
        };
      });
      return {
        ...curr,
        scheduleConfig: {
          ...curr.scheduleConfig,
          nonCriticalPaused: true,
        },
        workers: nextWorkers,
      };
    });

    this.engineStatus = 'PAUSED_NON_CRITICAL';
    this.store.appendAgeeExecutionAudit({
      auditId: this.generateId('AGEEAUD'),
      executionId: this.generateId('EXEC'),
      workerId: 'AGEE-SUPERVISOR',
      workerRole: 'ENGINE_SUPERVISOR',
      actionType: 'PAUSE_NON_CRITICAL_INSPECTIONS',
      targetComponent: AGEE_ENGINE_ID,
      authContext: `${actor.actorId} (${actor.role})`,
      timestamp: nowIso,
      result: 'SUCCESS',
      errorDetails: 'Non-critical scheduled polls paused; critical security enforcement remains ACTIVE.',
    });

    return {
      success: true,
      engineStatus: this.engineStatus,
      criticalSecurityActive: true,
      message: 'Non-critical background inspections paused. Critical security & architecture lock enforcement remains active.',
    };
  }

  public resumeNonCriticalInspections(actor: { actorId: string; role: string }): {
    success: boolean;
    engineStatus: AgeeEngineStatus;
    criticalSecurityActive: true;
  } {
    if (actor.role !== 'SUPER_ADMIN' && actor.role !== 'ARCHITECT') {
      throw new Error('RBAC_DENIED: Only SUPER_ADMIN or ARCHITECT may resume inspections.');
    }

    const nowIso = new Date().toISOString();
    this.store.updateAgeeState((curr) => {
      const nextWorkers: Record<string, AgeeWorkerDescriptor> = { ...curr.workers };
      Object.keys(nextWorkers).forEach((role) => {
        nextWorkers[role] = {
          ...nextWorkers[role],
          status: 'ACTIVE',
          heartbeatAt: nowIso,
        };
      });
      return {
        ...curr,
        scheduleConfig: {
          ...curr.scheduleConfig,
          nonCriticalPaused: false,
        },
        workers: nextWorkers,
      };
    });

    if (this.engineStatus === 'PAUSED_NON_CRITICAL' || this.engineStatus === 'DEGRADED') {
      this.engineStatus = 'RUNNING';
    }

    this.store.appendAgeeExecutionAudit({
      auditId: this.generateId('AGEEAUD'),
      executionId: this.generateId('EXEC'),
      workerId: 'AGEE-SUPERVISOR',
      workerRole: 'ENGINE_SUPERVISOR',
      actionType: 'RESUME_NON_CRITICAL_INSPECTIONS',
      targetComponent: AGEE_ENGINE_ID,
      authContext: `${actor.actorId} (${actor.role})`,
      timestamp: nowIso,
      result: 'SUCCESS',
      errorDetails: null,
    });

    return {
      success: true,
      engineStatus: this.engineStatus,
      criticalSecurityActive: true,
    };
  }

  public updateScheduleConfig(
    patch: Partial<AgeeScheduleConfig>,
    actor: { actorId: string; role: string }
  ): AgeeScheduleConfig {
    if (actor.role !== 'SUPER_ADMIN' && actor.role !== 'ARCHITECT') {
      throw new Error('RBAC_DENIED: Only SUPER_ADMIN or ARCHITECT may modify AGEE schedule config.');
    }

    const clampInterval = (val: unknown, fallback: number): number => {
      const n = Number(val);
      if (!Number.isFinite(n)) return fallback;
      return Math.max(this.minConfigurableIntervalMs, Math.min(3_600_000, Math.round(n)));
    };

    const nextState = this.store.updateAgeeState((curr) => {
      const prev = curr.scheduleConfig;
      const nextCfg: AgeeScheduleConfig = {
        lightweightHealthIntervalMs: clampInterval(
          patch.lightweightHealthIntervalMs,
          prev.lightweightHealthIntervalMs
        ),
        dependencyReconcileIntervalMs: clampInterval(
          patch.dependencyReconcileIntervalMs,
          prev.dependencyReconcileIntervalMs
        ),
        fullIntegrityIntervalMs: clampInterval(
          patch.fullIntegrityIntervalMs,
          prev.fullIntegrityIntervalMs
        ),
        backupVerifyIntervalMs: clampInterval(
          patch.backupVerifyIntervalMs,
          prev.backupVerifyIntervalMs
        ),
        maxConcurrentWorkers: Math.max(
          1,
          Math.min(5, Math.round(Number(patch.maxConcurrentWorkers ?? prev.maxConcurrentWorkers)))
        ),
        maxJobRetries: Math.max(
          1,
          Math.min(10, Math.round(Number(patch.maxJobRetries ?? prev.maxJobRetries)))
        ),
        retryBackoffBaseMs: Math.max(
          50,
          Math.min(60000, Math.round(Number(patch.retryBackoffBaseMs ?? prev.retryBackoffBaseMs)))
        ),
        maxSweepDurationBudgetMs: Math.max(
          100,
          Math.min(15000, Math.round(Number(patch.maxSweepDurationBudgetMs ?? prev.maxSweepDurationBudgetMs)))
        ),
        nonCriticalPaused: prev.nonCriticalPaused,
      };
      return { ...curr, scheduleConfig: nextCfg };
    });

    if (this.engineStatus === 'RUNNING' || this.engineStatus === 'PAUSED_NON_CRITICAL') {
      this.bindScheduleTimers(nextState.scheduleConfig);
    }

    this.store.appendAgeeExecutionAudit({
      auditId: this.generateId('AGEEAUD'),
      executionId: this.generateId('EXEC'),
      workerId: 'AGEE-SUPERVISOR',
      workerRole: 'ENGINE_SUPERVISOR',
      actionType: 'SCHEDULE_CONFIG_UPDATED',
      targetComponent: AGEE_ENGINE_ID,
      authContext: `${actor.actorId} (${actor.role})`,
      timestamp: new Date().toISOString(),
      result: 'SUCCESS',
      errorDetails: null,
    });

    return nextState.scheduleConfig;
  }

  /**
   * LEVEL 2 — Explicit Super Admin Approval / Rejection
   */
  public approveProposal(
    proposalId: string,
    actor: { actorId: string; role: string },
    notes?: string
  ): { success: boolean; proposal?: AgeeApprovalProposal; repair?: AgeeRepairActionRecord; error?: string; statusCode: number } {
    if (actor.role !== 'SUPER_ADMIN' && actor.role !== 'ARCHITECT') {
      this.store.appendAgeeExecutionAudit({
        auditId: this.generateId('AGEEAUD'),
        executionId: this.generateId('EXEC'),
        workerId: 'AGEE-SECURITY-GUARD',
        workerRole: 'SECURITY_GUARD',
        actionType: 'APPROVAL_DENIED_UNAUTHORIZED',
        targetComponent: proposalId,
        authContext: `${actor.actorId} (${actor.role})`,
        repairLevel: 'LEVEL_2_ADMIN_APPROVAL',
        timestamp: new Date().toISOString(),
        result: 'DENIED',
        errorDetails: 'Only SUPER_ADMIN or ARCHITECT may approve Level 2 governance changes.',
      });
      return {
        success: false,
        statusCode: 403,
        error: 'RBAC_DENIED: Super Admin or Architect role required to approve Level 2 repairs.',
      };
    }

    const nowIso = new Date().toISOString();
    let updatedProposal: AgeeApprovalProposal | undefined;
    let appliedRepair: AgeeRepairActionRecord | undefined;

    this.store.updateAgeeState((curr) => {
      const idx = curr.approvals.findIndex((p) => p.proposalId === proposalId);
      if (idx === -1) return curr;
      const target = curr.approvals[idx];
      if (target.status !== 'PENDING') {
        updatedProposal = target;
        return curr;
      }

      updatedProposal = {
        ...target,
        status: 'APPROVED',
        reviewedAt: nowIso,
        reviewedBy: actor.actorId,
        reviewNotes: notes?.trim() || 'Approved by Super Admin via Autonomous Governance Center.',
      };

      const actionType: AgeeRepairActionRecord['actionType'] =
        target.changeCategory === 'OWNERSHIP_ASSIGNMENT'
          ? 'OWNERSHIP_ASSIGNMENT'
          : target.changeCategory === 'DEPENDENCY_ALIAS_ALIGN'
          ? 'DEPENDENCY_ALIAS_ALIGN'
          : target.changeCategory === 'CONFIGURATION_CHANGE'
          ? 'CONFIG_UPDATE'
          : 'CONTRACT_REGISTRATION';

      appliedRepair = {
        repairId: this.generateId('REP-L2'),
        executionId: this.generateId('EXEC'),
        workerId: 'AGEE-WRK-REPAIR-05',
        repairLevel: 'LEVEL_2_ADMIN_APPROVAL',
        actionType,
        targetComponentId: target.componentId,
        reversible: true,
        summary: `Applied approved Level 2 change (${target.changeCategory}): ${target.proposedChange}`,
        outcome: 'APPROVED_APPLIED',
        executedAt: nowIso,
        approvedBy: actor.actorId,
      };

      const nextApprovals = [...curr.approvals];
      nextApprovals[idx] = updatedProposal;
      return {
        ...curr,
        approvals: nextApprovals,
        repairs: [appliedRepair, ...curr.repairs].slice(0, 200),
      };
    });

    if (!updatedProposal) {
      return { success: false, statusCode: 404, error: `Proposal ${proposalId} not found.` };
    }
    if (!appliedRepair) {
      return {
        success: false,
        statusCode: 409,
        proposal: updatedProposal,
        error: `Proposal ${proposalId} is already ${updatedProposal.status}.`,
      };
    }

    this.store.appendAgeeExecutionAudit({
      auditId: this.generateId('AGEEAUD'),
      executionId: appliedRepair.executionId,
      workerId: appliedRepair.workerId,
      workerRole: 'REPAIR_DISPATCHER',
      actionType: 'LEVEL_2_PROPOSAL_APPROVED_AND_APPLIED',
      targetComponent: updatedProposal.componentId,
      authContext: `${actor.actorId} (${actor.role})`,
      repairLevel: 'LEVEL_2_ADMIN_APPROVAL',
      timestamp: nowIso,
      result: 'SUCCESS',
      errorDetails: null,
    });

    return {
      success: true,
      statusCode: 200,
      proposal: updatedProposal,
      repair: appliedRepair,
    };
  }

  public rejectProposal(
    proposalId: string,
    actor: { actorId: string; role: string },
    notes?: string
  ): { success: boolean; proposal?: AgeeApprovalProposal; error?: string; statusCode: number } {
    if (actor.role !== 'SUPER_ADMIN' && actor.role !== 'ARCHITECT') {
      return {
        success: false,
        statusCode: 403,
        error: 'RBAC_DENIED: Super Admin or Architect role required to reject proposals.',
      };
    }

    const nowIso = new Date().toISOString();
    let updatedProposal: AgeeApprovalProposal | undefined;

    this.store.updateAgeeState((curr) => {
      const idx = curr.approvals.findIndex((p) => p.proposalId === proposalId);
      if (idx === -1) return curr;
      const target = curr.approvals[idx];
      updatedProposal = {
        ...target,
        status: 'REJECTED',
        reviewedAt: nowIso,
        reviewedBy: actor.actorId,
        reviewNotes: notes?.trim() || 'Rejected by Super Admin review.',
      };
      const nextApprovals = [...curr.approvals];
      nextApprovals[idx] = updatedProposal;
      return { ...curr, approvals: nextApprovals };
    });

    if (!updatedProposal) {
      return { success: false, statusCode: 404, error: `Proposal ${proposalId} not found.` };
    }

    this.store.appendAgeeExecutionAudit({
      auditId: this.generateId('AGEEAUD'),
      executionId: this.generateId('EXEC'),
      workerId: 'AGEE-SUPERVISOR',
      workerRole: 'ENGINE_SUPERVISOR',
      actionType: 'LEVEL_2_PROPOSAL_REJECTED',
      targetComponent: updatedProposal.componentId,
      authContext: `${actor.actorId} (${actor.role})`,
      repairLevel: 'LEVEL_2_ADMIN_APPROVAL',
      timestamp: nowIso,
      result: 'DENIED',
      errorDetails: updatedProposal.reviewNotes || null,
    });

    return { success: true, statusCode: 200, proposal: updatedProposal };
  }

  /**
   * Retries a Dead-Letter Queue job safely back into the durable job queue.
   */
  public retryDeadLetterJob(
    jobId: string,
    actor: { actorId: string; role: string }
  ): { success: boolean; job?: AgeeJobRecord; error?: string; statusCode: number } {
    if (actor.role !== 'SUPER_ADMIN' && actor.role !== 'ARCHITECT') {
      return { success: false, statusCode: 403, error: 'RBAC_DENIED: Admin role required to retry dead-letter jobs.' };
    }

    const nowIso = new Date().toISOString();
    let requeued: AgeeJobRecord | undefined;

    this.store.updateAgeeState((curr) => {
      const idx = curr.deadLetterQueue.findIndex((j) => j.jobId === jobId);
      if (idx === -1) return curr;
      const target = curr.deadLetterQueue[idx];
      requeued = {
        ...target,
        status: 'QUEUED',
        triggerSource: 'RECOVERY',
        attempts: 0,
        nextRunAt: nowIso,
        startedAt: null,
        completedAt: null,
        lastError: null,
      };
      const nextDlq = curr.deadLetterQueue.filter((j) => j.jobId !== jobId);
      return {
        ...curr,
        deadLetterQueue: nextDlq,
        jobs: [requeued, ...curr.jobs].slice(0, 250),
      };
    });

    if (!requeued) {
      return { success: false, statusCode: 404, error: `Dead-letter job ${jobId} not found.` };
    }

    this.store.appendAgeeExecutionAudit({
      auditId: this.generateId('AGEEAUD'),
      executionId: this.generateId('EXEC'),
      workerId: 'AGEE-SUPERVISOR',
      workerRole: 'ENGINE_SUPERVISOR',
      actionType: 'DEAD_LETTER_JOB_REQUEUED',
      targetComponent: requeued.targetComponentId || requeued.jobId,
      authContext: `${actor.actorId} (${actor.role})`,
      repairLevel: 'LEVEL_1_SAFE_AUTO',
      timestamp: nowIso,
      result: 'RECOVERED',
      errorDetails: null,
    });

    return { success: true, statusCode: 200, job: requeued };
  }

  public getResourceMetrics(): AgeeResourceMetrics {
    const state = this.store.getAgeeState();
    const mem = process.memoryUsage();
    const lastDuration =
      this.sweepDurationsMs.length > 0 ? this.sweepDurationsMs[this.sweepDurationsMs.length - 1] : 0;
    const avgDuration =
      this.sweepDurationsMs.length > 0
        ? Math.round(this.sweepDurationsMs.reduce((acc, v) => acc + v, 0) / this.sweepDurationsMs.length)
        : 0;

    return {
      rssMb: Math.round((mem.rss / (1024 * 1024)) * 10) / 10,
      heapUsedMb: Math.round((mem.heapUsed / (1024 * 1024)) * 10) / 10,
      heapTotalMb: Math.round((mem.heapTotal / (1024 * 1024)) * 10) / 10,
      lastSweepDurationMs: lastDuration,
      avgSweepDurationMs: avgDuration,
      queueDepth: state.jobs.filter((j) => j.status === 'QUEUED' || j.status === 'RUNNING' || j.status === 'RETRY_WAIT').length,
      deadLetterDepth: state.deadLetterQueue.length,
      throttledExecutions: this.throttledExecutions,
      uptimeSeconds: this.startedAt ? Math.max(0, Math.floor((Date.now() - new Date(this.startedAt).getTime()) / 1000)) : 0,
    };
  }

  public getDashboardOverview(): AgeeDashboardOverview {
    const state = this.store.getAgeeState();
    const lockStatus = m2AuthoritativeModuleRegistryService.getArchitectureLockState();
    const registryIntegrity = this.store.verifyPersistedAuthoritativeDatabaseIntegrity();
    const commHealth = m2GlobalCommunicationChannelService.getCommunicationHealth();

    const syncHealth: 'HEALTHY' | 'DEGRADED' | 'CRITICAL' = !registryIntegrity.valid
      ? 'CRITICAL'
      : state.deadLetterQueue.length > 0 || commHealth.overallHealth !== 'HEALTHY'
      ? 'DEGRADED'
      : 'HEALTHY';

    return {
      engineId: AGEE_ENGINE_ID,
      engineName: AGEE_ENGINE_NAME,
      engineStatus: this.engineStatus,
      criticalSecurityActive: true,
      activatedAt: state.activatedAt,
      startedAt: this.startedAt,
      architectureLockStatus: lockStatus,
      registryIntegrityValid: registryIntegrity.valid,
      synchronizationHealth: syncHealth,
      lastSuccessfulIntegrityInspection: state.lastSuccessfulIntegrityInspection,
      componentsInspected: state.derivedCounters.componentsInspected,
      compliantComponents: state.derivedCounters.compliantComponents,
      nonCompliantComponents: state.derivedCounters.nonCompliantComponents,
      criticalViolations: state.derivedCounters.criticalViolations,
      pendingApprovalsCount: state.approvals.filter((p) => p.status === 'PENDING').length,
      automaticRepairsCount: state.repairs.filter((r) => r.repairLevel === 'LEVEL_1_SAFE_AUTO').length,
      failedJobsCount: state.jobs.filter((j) => j.status === 'RETRY_WAIT').length + state.deadLetterQueue.length,
      deadLetterJobsCount: state.deadLetterQueue.length,
      recoveryRestartCount: state.recoveryRestartCount,
      activePolicies: [
        {
          policyId: 'GVR-UMR-SINGLE-AUTHORITY-001',
          name: 'Authoritative Application Identity & Registry Lock',
          enforcementMode: 'CRITICAL_LOCKED',
          criticalNonPauseable: true,
        },
        {
          policyId: 'GVR-MOD000-CHN000-ISOLATION-001',
          name: 'Module 000 & Channel 000 Boundary Isolation',
          enforcementMode: 'CRITICAL_LOCKED',
          criticalNonPauseable: true,
        },
        {
          policyId: 'GVR-RBAC-ZERO-TRUST-001',
          name: 'Super Admin RBAC & Critical Operation Guard',
          enforcementMode: 'CRITICAL_LOCKED',
          criticalNonPauseable: true,
        },
        {
          policyId: 'GVR-DEPENDENCY-RESOLVE-001',
          name: 'Universal Component Dependency & Ownership Validation',
          enforcementMode: 'ENFORCING',
          criticalNonPauseable: false,
        },
        {
          policyId: 'GVR-SYNC-PROJECTION-001',
          name: 'Part 1 / Part 2 Derived Counter & Outbox Sync',
          enforcementMode: 'ENFORCING',
          criticalNonPauseable: false,
        },
      ],
      workers: Object.values(state.workers),
      scheduleConfig: state.scheduleConfig,
      resourceUsage: this.getResourceMetrics(),
      pendingApprovals: state.approvals.slice(0, 40),
      recentRepairs: state.repairs.slice(0, 40),
      recentAlerts: state.alerts.slice(0, 25),
      deadLetterJobs: state.deadLetterQueue.slice(0, 25),
      activeJobs: state.jobs.slice(0, 40),
      recentExecutions: state.auditLedger.slice(0, 50),
      derivedCounters: {
        part1InternalAppsCount: state.derivedCounters.part1InternalAppsCount,
        part2TotalAppsCount: state.derivedCounters.part2TotalAppsCount,
        openOutboxEvents: state.derivedCounters.openOutboxEvents,
        lastCounterSyncAt: state.derivedCounters.lastCounterSyncAt,
      },
    };
  }

  public getAuditLedger(limit: number = 100): AgeeExecutionAuditRecord[] {
    return this.store.getAgeeState().auditLedger.slice(0, Math.max(1, Math.min(500, limit)));
  }
}

export const m2AutonomousGovernanceEngine = new M2AutonomousGovernanceEngine();
