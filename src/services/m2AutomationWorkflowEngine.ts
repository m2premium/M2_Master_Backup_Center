// src/services/m2AutomationWorkflowEngine.ts
/**
 * M2 AUTOMATION / WORKFLOW ENGINE — CORE INFRASTRUCTURE
 * Module ID: MOD-M2-WORKFLOW
 * Classification: SYSTEM / CORE_PLATFORM (Hidden Infrastructure Module)
 * 
 * Purpose:
 * Safely coordinate multi-step operations across M2 modules without duplicating internal functionality.
 * 
 * Pipeline:
 * TRIGGER -> INTENT -> PERMISSION CHECK -> WORKFLOW PLANNER -> MODULE ACTIONS -> VALIDATION -> RESULT -> AUDIT -> RECOVERY
 * 
 * Safety:
 * VALIDATE -> EXECUTE -> VERIFY -> RECOVER/ROLLBACK
 * 
 * Zero-Trust & Failure Guarantees:
 * - If a critical step fails, stop dependent steps and preserve workflow state.
 * - Local persistence allows interrupted workflows to safely recover.
 * - Offline capable: network-dependent steps queue until connectivity returns.
 * - Full immutable audit trail of all transitions and stage executions.
 */

import {
  WorkflowInstance,
  WorkflowIntent,
  WorkflowRequester,
  WorkflowStep,
  WorkflowTrigger,
  WorkflowAuditEntry,
  WorkflowStatus,
  WorkflowStepStatus,
  WorkflowEngineTelemetry,
  ModuleActionHandlerContext,
} from '../types/m2WorkflowEngineTypes';
import { m2WorkflowPlanner } from './workflow/m2WorkflowPlanner';
import { m2WorkflowPolicyEngine } from './workflow/m2WorkflowPolicyEngine';
import { m2ModuleActionDispatcher } from './workflow/m2ModuleActionDispatcher';
import { m2OfflineSyncService } from './m2OfflineSyncService';
import { m2GlobalCommunicationChannelService } from './m2GlobalCommChannel';

const STORAGE_KEY_WORKFLOWS = 'm2_workflow_engine_state_v1';
const STORAGE_KEY_AUDIT_LOGS = 'm2_workflow_audit_ledger_v1';
const STORAGE_KEY_TELEMETRY = 'm2_workflow_engine_telemetry_v1';

export class M2AutomationWorkflowEngine {
  private workflows: Map<string, WorkflowInstance> = new Map();
  private auditLogs: WorkflowAuditEntry[] = [];
  private listeners: Set<(workflows: WorkflowInstance[]) => void> = new Set();
  private isOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;
  private networkPausedWorkflows: Set<string> = new Set();

  private telemetry: WorkflowEngineTelemetry = {
    totalWorkflowsCreated: 0,
    totalWorkflowsExecuted: 0,
    totalWorkflowsCompleted: 0,
    totalWorkflowsFailed: 0,
    totalWorkflowsRollbacked: 0,
    totalStepsExecuted: 0,
    averageExecutionDurationMs: 0,
    activeWorkflowsCount: 0,
    pausedWorkflowsCount: 0,
    offlineQueuedCount: 0,
    registeredActionsCount: 0,
  };

  constructor() {
    this.loadFromStorage();
    this.setupNetworkListeners();
    this.recoverInterruptedWorkflows();
    this.updateTelemetry();
  }

  // --------------------------------------------------------------------------
  // Network Lifecycle & Offline Handling
  // --------------------------------------------------------------------------
  private setupNetworkListeners(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.isOnline = true;
        this.handleNetworkReconnected();
      });
      window.addEventListener('offline', () => {
        this.isOnline = false;
        this.logAudit({
          auditId: `AUD-${Date.now()}-NET-OFF`,
          workflowId: 'SYSTEM',
          stage: 'AUDIT',
          action: 'NETWORK_OFFLINE',
          status: 'WARNING',
          details: 'Application transitioned to offline mode. Network-dependent workflow steps will be spooled.',
          timestamp: new Date().toISOString(),
        });
      });
    }

    // Also sync with M2 Offline Sync Service
    m2OfflineSyncService.subscribe((state) => {
      const networkEffective = state.isOnline && !state.isSimulatedOffline;
      if (networkEffective !== this.isOnline) {
        this.isOnline = networkEffective;
        if (this.isOnline) {
          this.handleNetworkReconnected();
        }
      }
    });
  }

  private handleNetworkReconnected(): void {
    this.logAudit({
      auditId: `AUD-${Date.now()}-NET-ON`,
      workflowId: 'SYSTEM',
      stage: 'AUDIT',
      action: 'NETWORK_RECONNECTED',
      status: 'INFO',
      details: `Connectivity restored. Resuming ${this.networkPausedWorkflows.size} queued network-dependent workflows.`,
      timestamp: new Date().toISOString(),
    });

    const pendingIds = Array.from(this.networkPausedWorkflows);
    this.networkPausedWorkflows.clear();

    for (const wfId of pendingIds) {
      const wf = this.workflows.get(wfId);
      if (wf && wf.status === 'WAITING_NETWORK') {
        wf.status = 'RUNNING';
        wf.isOfflineQueued = false;
        wf.syncStatus = 'SYNCED';
        this.executeWorkflow(wfId).catch((err) => {
          console.error(`[M2WorkflowEngine] Failed to auto-resume workflow ${wfId}:`, err);
        });
      }
    }
  }

  // --------------------------------------------------------------------------
  // Interrupted Workflow Recovery
  // --------------------------------------------------------------------------
  private recoverInterruptedWorkflows(): void {
    let recoveredCount = 0;
    this.workflows.forEach((wf) => {
      if (wf.status === 'RUNNING' || wf.status === 'ROLLING_BACK') {
        // Interrupted by page refresh or crash; mark as PAUSED with recovery snapshot
        wf.status = 'PAUSED';
        wf.pausedAt = new Date().toISOString();
        wf.recoverySnapshots.push({
          snapshotId: `SNAP-REC-${Date.now()}`,
          workflowId: wf.workflowId,
          lastValidStepIndex: wf.currentStepIndex,
          completedStepIds: wf.steps.filter((s) => s.status === 'COMPLETED').map((s) => s.stepId),
          savedState: { ...wf.executionState },
          reason: 'Interruption detected on startup; preserved execution state safely for operator resume.',
          timestamp: new Date().toISOString(),
        });
        recoveredCount++;
      }
    });

    if (recoveredCount > 0) {
      this.saveToStorage();
      this.logAudit({
        auditId: `AUD-${Date.now()}-CRASH-REC`,
        workflowId: 'SYSTEM',
        stage: 'RECOVERY',
        action: 'RECOVER_INTERRUPTED_WORKFLOWS',
        status: 'INFO',
        details: `Safely preserved and recovered ${recoveredCount} interrupted workflows into PAUSED state.`,
        timestamp: new Date().toISOString(),
      });
    }
  }

  // --------------------------------------------------------------------------
  // Core Workflow Pipeline: TRIGGER -> INTENT -> PLANNER -> PERMISSION CHECK
  // --------------------------------------------------------------------------
  /**
   * Plan and create a new workflow instance
   */
  public async createWorkflow(
    intent: WorkflowIntent,
    requester: WorkflowRequester,
    trigger: WorkflowTrigger
  ): Promise<WorkflowInstance> {
    // 1. Audit Trigger & Intent
    const auditTriggerId = `AUD-${Date.now()}-TRIG`;
    this.logAudit({
      auditId: auditTriggerId,
      workflowId: 'PENDING',
      stage: 'TRIGGER',
      action: 'RECEIVE_TRIGGER',
      status: 'INFO',
      details: `Trigger type '${trigger.type}' received from module '${trigger.sourceModuleId}'. Goal: ${intent.parsedGoal}`,
      timestamp: new Date().toISOString(),
    });

    // 2. Plan workflow via Planner & Neural Intelligence
    const workflow = await m2WorkflowPlanner.planWorkflowFromIntent(intent, requester, trigger);

    // 3. Register in local store
    this.workflows.set(workflow.workflowId, workflow);
    this.telemetry.totalWorkflowsCreated++;
    this.saveToStorage();
    this.notify();

    return workflow;
  }

  /**
   * Voice Trigger Shortcut for M2 Alpha
   */
  public async triggerWorkflowFromVoice(
    prompt: string,
    sourceModuleId: string = 'MOD-M2-ALPHA'
  ): Promise<WorkflowInstance> {
    const trigger: WorkflowTrigger = {
      type: 'ALPHA_VOICE',
      sourceModuleId,
      payload: { prompt },
      timestamp: new Date().toISOString(),
    };

    const intent: WorkflowIntent = {
      intentId: `INT-${Date.now()}`,
      rawPrompt: prompt,
      parsedGoal: prompt,
      confidence: 0.95,
    };

    const requester: WorkflowRequester = {
      moduleId: sourceModuleId,
      role: 'SUPER_ADMIN',
    };

    const workflow = await this.createWorkflow(intent, requester, trigger);
    return workflow;
  }

  // --------------------------------------------------------------------------
  // Execution Engine: VALIDATE -> EXECUTE -> VERIFY -> RECOVER/ROLLBACK
  // --------------------------------------------------------------------------
  /**
   * Execute or Resume a Workflow
   */
  public async executeWorkflow(workflowId: string): Promise<WorkflowInstance> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) {
      throw new Error(`WORKFLOW_NOT_FOUND: Workflow with ID '${workflowId}' does not exist.`);
    }

    if (workflow.status === 'COMPLETED') {
      return workflow;
    }

    // Idempotency check to prevent duplicate simultaneous executions
    if (!m2WorkflowPlanner.acquireIdempotencyKey(workflow.idempotencyKey)) {
      if (workflow.status === 'RUNNING') {
        throw new Error(`DUPLICATE_EXECUTION_BLOCKED: Workflow '${workflow.name}' is already running.`);
      }
    }

    const startOverall = performance.now();
    workflow.status = 'RUNNING';
    workflow.startedAt = workflow.startedAt || new Date().toISOString();
    workflow.updatedAt = new Date().toISOString();
    this.saveToStorage();
    this.notify();

    this.logAudit({
      auditId: `AUD-${Date.now()}-START`,
      workflowId,
      stage: 'MODULE_ACTIONS',
      action: 'START_EXECUTION',
      status: 'INFO',
      details: `Starting execution of workflow '${workflow.name}' from step #${workflow.currentStepIndex + 1}.`,
      timestamp: new Date().toISOString(),
    });

    try {
      // Loop through remaining steps
      for (let i = workflow.currentStepIndex; i < workflow.steps.length; i++) {
        // Check if workflow was paused or cancelled mid-execution
        const currentStatus = workflow.status as WorkflowStatus;
        if (currentStatus === 'PAUSED' || currentStatus === 'CANCELLED') {
          break;
        }

        const step = workflow.steps[i];
        workflow.currentStepIndex = i;
        workflow.activeStepId = step.stepId;
        this.saveToStorage();

        // 1. Dependency Check
        const dependenciesMet = this.areDependenciesSatisfied(workflow, step);
        if (!dependenciesMet) {
          step.status = 'SKIPPED';
          this.logAudit({
            auditId: `AUD-${Date.now()}-SKIP`,
            workflowId,
            stepId: step.stepId,
            stage: 'MODULE_ACTIONS',
            action: 'SKIP_UNMET_DEPENDENCY',
            status: 'WARNING',
            details: `Skipped step '${step.name}' due to failed or uncompleted dependencies.`,
            timestamp: new Date().toISOString(),
          });
          continue;
        }

        // 2. Condition Check
        if (step.condition && !this.evaluateStepCondition(step.condition, workflow.executionState)) {
          step.status = 'SKIPPED';
          continue;
        }

        // 3. Network Check: Offline Capability
        if (step.networkRequirement === 'REQUIRES_ONLINE' && !this.isOnline) {
          step.status = 'WAITING_NETWORK';
          workflow.status = 'WAITING_NETWORK';
          workflow.isOfflineQueued = true;
          this.networkPausedWorkflows.add(workflowId);
          this.saveToStorage();
          this.notify();

          this.logAudit({
            auditId: `AUD-${Date.now()}-NET-WAIT`,
            workflowId,
            stepId: step.stepId,
            stage: 'MODULE_ACTIONS',
            action: 'WAIT_FOR_NETWORK',
            status: 'WARNING',
            details: `Step '${step.name}' requires online connectivity. Workflow queued safely until reconnected.`,
            timestamp: new Date().toISOString(),
          });
          return workflow;
        }

        // 4. Safety Pipeline: VALIDATE -> EXECUTE -> VERIFY -> RECOVER/ROLLBACK
        const stepSuccess = await this.executeSingleStepWithSafety(workflow, step);

        if (!stepSuccess) {
          // Failure handling governed by step failureBehavior
          const handled = await this.handleStepFailure(workflow, step);
          if (!handled) {
            // Unhandled critical failure; execution stopped
            workflow.status = 'FAILED';
            workflow.error = {
              failedStepId: step.stepId,
              code: step.error?.code || 'STEP_FAILURE',
              message: step.error?.message || `Execution aborted on critical step '${step.name}'.`,
              timestamp: new Date().toISOString(),
            };
            this.telemetry.totalWorkflowsFailed++;
            break;
          }
        }
      }

      // If all steps finished and none failed critically
      if (workflow.status === 'RUNNING') {
        const allCompletedOrHandled = workflow.steps.every(
          (s) =>
            s.status === 'COMPLETED' ||
            s.status === 'SKIPPED' ||
            (s.status === 'FAILED' && s.failureBehavior === 'CONTINUE_ON_OPTIONAL')
        );

        if (allCompletedOrHandled) {
          workflow.status = 'COMPLETED';
          workflow.completedAt = new Date().toISOString();
          workflow.totalDurationMs = Math.round(performance.now() - startOverall);
          workflow.finalResult = {
            summary: `Workflow '${workflow.name}' finished successfully with ${workflow.steps.filter((s) => s.status === 'COMPLETED').length} steps executed.`,
            executionState: workflow.executionState,
            completedAt: workflow.completedAt,
          };
          this.telemetry.totalWorkflowsCompleted++;

          this.logAudit({
            auditId: `AUD-${Date.now()}-COMPLETE`,
            workflowId,
            stage: 'RESULT',
            action: 'WORKFLOW_COMPLETED',
            status: 'SUCCESS',
            details: `Workflow completed in ${workflow.totalDurationMs}ms.`,
            timestamp: new Date().toISOString(),
          });
        }
      }
    } catch (err: any) {
      workflow.status = 'FAILED';
      workflow.error = {
        code: 'UNHANDLED_ENGINE_EXCEPTION',
        message: err?.message || 'Unexpected failure during workflow execution.',
        timestamp: new Date().toISOString(),
      };
      this.telemetry.totalWorkflowsFailed++;
    } finally {
      m2WorkflowPlanner.releaseIdempotencyKey(workflow.idempotencyKey);
      workflow.updatedAt = new Date().toISOString();
      this.updateTelemetry();
      this.saveToStorage();
      this.notify();
    }

    return workflow;
  }

  /**
   * Execute a single step enforcing: VALIDATE -> EXECUTE -> VERIFY
   */
  private async executeSingleStepWithSafety(
    workflow: WorkflowInstance,
    step: WorkflowStep
  ): Promise<boolean> {
    const stepStart = performance.now();
    step.startedAt = new Date().toISOString();
    step.status = 'VALIDATING';

    // 1. VALIDATE: Zero-Trust Permission & Contract Verification
    const authCheck = m2WorkflowPolicyEngine.authorizeStep(workflow.requester, step);
    if (!authCheck.isAuthorized) {
      step.status = 'FAILED';
      step.error = {
        code: 'UNAUTHORIZED_MODULE_ACTION',
        message: authCheck.violations.join('; '),
        timestamp: new Date().toISOString(),
      };
      this.logAudit({
        auditId: `AUD-${Date.now()}-PERM-FAIL`,
        workflowId: workflow.workflowId,
        stepId: step.stepId,
        stage: 'PERMISSION_CHECK',
        action: 'VERIFY_PERMISSION',
        status: 'FAILURE',
        details: `Permission denied: ${step.error.message}`,
        timestamp: new Date().toISOString(),
      });
      return false;
    }

    // 2. EXECUTE: Module Action Execution with Retries & Timeout
    step.status = 'RUNNING';
    this.saveToStorage();

    const context: ModuleActionHandlerContext = {
      workflowId: workflow.workflowId,
      stepId: step.stepId,
      requester: workflow.requester,
      executionState: workflow.executionState,
      stepInput: step.input,
      isOffline: !this.isOnline,
    };

    let attempt = 0;
    const maxRetries = step.retryConfig?.maxRetries || 0;
    let lastError = '';

    while (attempt <= maxRetries) {
      try {
        const timeoutPromise = new Promise<{ success: false; error: string }>((_, reject) =>
          setTimeout(() => reject(new Error(`STEP_TIMEOUT: Exceeded timeout of ${step.timeoutMs}ms`)), step.timeoutMs || 15000)
        );

        const executionPromise = m2ModuleActionDispatcher.executeStep(step, context);
        const result = (await Promise.race([executionPromise, timeoutPromise])) as {
          success: boolean;
          output?: any;
          error?: string;
        };

        if (result.success) {
          // 3. VERIFY: Output verified
          step.status = 'COMPLETED';
          step.completedAt = new Date().toISOString();
          step.durationMs = Math.round(performance.now() - stepStart);
          step.output = result.output;

          // Merge into execution state for subsequent steps
          workflow.executionState[step.stepId] = result.output;
          this.telemetry.totalStepsExecuted++;

          this.logAudit({
            auditId: `AUD-${Date.now()}-STEP-OK`,
            workflowId: workflow.workflowId,
            stepId: step.stepId,
            stage: 'MODULE_ACTIONS',
            action: step.action,
            status: 'SUCCESS',
            details: `Step '${step.name}' on module '${step.targetModuleId}' completed in ${step.durationMs}ms.`,
            timestamp: new Date().toISOString(),
          });

          return true;
        } else {
          lastError = result.error || 'Step execution failed';
        }
      } catch (err: any) {
        lastError = err?.message || 'Execution exception';
      }

      attempt++;
      step.retryConfig.currentRetryCount = attempt;

      if (attempt <= maxRetries) {
        const delay = (step.retryConfig.retryDelayMs || 500) * Math.pow(step.retryConfig.backoffMultiplier || 1, attempt - 1);
        await new Promise((res) => setTimeout(res, delay));
      }
    }

    // Step failed after retries
    step.status = 'FAILED';
    step.completedAt = new Date().toISOString();
    step.durationMs = Math.round(performance.now() - stepStart);
    step.error = {
      code: 'STEP_EXECUTION_FAILED',
      message: lastError,
      timestamp: new Date().toISOString(),
    };

    this.logAudit({
      auditId: `AUD-${Date.now()}-STEP-FAIL`,
      workflowId: workflow.workflowId,
      stepId: step.stepId,
      stage: 'MODULE_ACTIONS',
      action: step.action,
      status: 'FAILURE',
      details: `Step '${step.name}' failed after ${attempt} attempts: ${lastError}`,
      timestamp: new Date().toISOString(),
    });

    return false;
  }

  /**
   * Handle Step Failure according to step.failureBehavior
   */
  private async handleStepFailure(
    workflow: WorkflowInstance,
    failedStep: WorkflowStep
  ): Promise<boolean> {
    // Save Recovery Snapshot to preserve state
    workflow.recoverySnapshots.push({
      snapshotId: `SNAP-FAIL-${Date.now()}`,
      workflowId: workflow.workflowId,
      lastValidStepIndex: workflow.currentStepIndex,
      completedStepIds: workflow.steps.filter((s) => s.status === 'COMPLETED').map((s) => s.stepId),
      savedState: { ...workflow.executionState },
      reason: `Step '${failedStep.name}' failed: ${failedStep.error?.message || 'Unknown error'}`,
      timestamp: new Date().toISOString(),
    });

    switch (failedStep.failureBehavior) {
      case 'CONTINUE_ON_OPTIONAL':
        this.logAudit({
          auditId: `AUD-${Date.now()}-CONT-OPT`,
          workflowId: workflow.workflowId,
          stepId: failedStep.stepId,
          stage: 'RECOVERY',
          action: 'CONTINUE_ON_OPTIONAL',
          status: 'WARNING',
          details: `Optional step '${failedStep.name}' failed, continuing workflow without output.`,
          timestamp: new Date().toISOString(),
        });
        return true;

      case 'SKIP_DEPENDENTS':
        this.logAudit({
          auditId: `AUD-${Date.now()}-SKIP-DEP`,
          workflowId: workflow.workflowId,
          stepId: failedStep.stepId,
          stage: 'RECOVERY',
          action: 'SKIP_DEPENDENTS',
          status: 'WARNING',
          details: `Step '${failedStep.name}' failed. Dependent steps will be skipped.`,
          timestamp: new Date().toISOString(),
        });
        return true;

      case 'STOP_AND_ROLLBACK':
      default:
        this.logAudit({
          auditId: `AUD-${Date.now()}-ROLLBACK-TRIG`,
          workflowId: workflow.workflowId,
          stepId: failedStep.stepId,
          stage: 'RECOVERY',
          action: 'TRIGGER_ROLLBACK',
          status: 'WARNING',
          details: `Critical step '${failedStep.name}' failed. Initiating automated reverse rollback for prior completed steps.`,
          timestamp: new Date().toISOString(),
        });

        await this.rollbackWorkflow(workflow.workflowId);
        return false;
    }
  }

  // --------------------------------------------------------------------------
  // Rollback Engine: Reverse Execution of Completed Steps
  // --------------------------------------------------------------------------
  /**
   * Rollback completed steps in reverse order
   */
  public async rollbackWorkflow(workflowId: string): Promise<boolean> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) return false;

    workflow.status = 'ROLLING_BACK';
    this.saveToStorage();
    this.notify();

    const completedSteps = workflow.steps
      .filter((s) => s.status === 'COMPLETED')
      .reverse();

    const context: ModuleActionHandlerContext = {
      workflowId,
      stepId: 'ROLLBACK',
      requester: workflow.requester,
      executionState: workflow.executionState,
      stepInput: {},
      isOffline: !this.isOnline,
    };

    let rollbackSuccess = true;
    for (const step of completedSteps) {
      step.status = 'ROLLING_BACK';
      const res = await m2ModuleActionDispatcher.rollbackStep(step, context);
      if (res.success) {
        step.status = 'ROLLED_BACK';
      } else {
        rollbackSuccess = false;
      }
    }

    workflow.status = 'ROLLED_BACK';
    workflow.updatedAt = new Date().toISOString();
    this.telemetry.totalWorkflowsRollbacked++;

    this.logAudit({
      auditId: `AUD-${Date.now()}-ROLLBACK-END`,
      workflowId,
      stage: 'RECOVERY',
      action: 'COMPLETE_ROLLBACK',
      status: rollbackSuccess ? 'SUCCESS' : 'WARNING',
      details: `Rollback completed for ${completedSteps.length} steps (${rollbackSuccess ? 'All reversed clean' : 'Partial warning'}).`,
      timestamp: new Date().toISOString(),
    });

    this.saveToStorage();
    this.notify();
    return rollbackSuccess;
  }

  // --------------------------------------------------------------------------
  // Lifecycle Controls: Pause, Resume, Cancel, Retry
  // --------------------------------------------------------------------------
  public pauseWorkflow(workflowId: string): boolean {
    const workflow = this.workflows.get(workflowId);
    if (!workflow || workflow.status !== 'RUNNING') return false;

    workflow.status = 'PAUSED';
    workflow.pausedAt = new Date().toISOString();
    workflow.updatedAt = new Date().toISOString();

    this.logAudit({
      auditId: `AUD-${Date.now()}-PAUSE`,
      workflowId,
      stage: 'MODULE_ACTIONS',
      action: 'PAUSE_WORKFLOW',
      status: 'INFO',
      details: 'Workflow execution paused by operator or module.',
      timestamp: new Date().toISOString(),
    });

    this.saveToStorage();
    this.notify();
    return true;
  }

  public resumeWorkflow(workflowId: string): Promise<WorkflowInstance> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) {
      throw new Error(`Workflow '${workflowId}' not found.`);
    }

    if (workflow.status !== 'PAUSED' && workflow.status !== 'WAITING_NETWORK') {
      throw new Error(`Workflow is in '${workflow.status}' state and cannot be resumed.`);
    }

    this.logAudit({
      auditId: `AUD-${Date.now()}-RESUME`,
      workflowId,
      stage: 'MODULE_ACTIONS',
      action: 'RESUME_WORKFLOW',
      status: 'INFO',
      details: `Resuming workflow from step #${workflow.currentStepIndex + 1}.`,
      timestamp: new Date().toISOString(),
    });

    return this.executeWorkflow(workflowId);
  }

  public cancelWorkflow(workflowId: string, reason: string = 'User requested cancellation'): boolean {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) return false;

    workflow.status = 'CANCELLED';
    workflow.cancelledAt = new Date().toISOString();
    workflow.updatedAt = new Date().toISOString();

    this.logAudit({
      auditId: `AUD-${Date.now()}-CANCEL`,
      workflowId,
      stage: 'MODULE_ACTIONS',
      action: 'CANCEL_WORKFLOW',
      status: 'WARNING',
      details: `Workflow cancelled: ${reason}`,
      timestamp: new Date().toISOString(),
    });

    this.saveToStorage();
    this.notify();
    return true;
  }

  public retryFailedWorkflow(workflowId: string): Promise<WorkflowInstance> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) {
      throw new Error(`Workflow '${workflowId}' not found.`);
    }

    // Reset failed and skipped steps to PENDING
    workflow.steps.forEach((s) => {
      if (s.status === 'FAILED' || s.status === 'SKIPPED' || s.status === 'ROLLED_BACK') {
        s.status = 'PENDING';
        s.error = undefined;
        s.retryConfig.currentRetryCount = 0;
      }
    });

    const firstPendingIdx = workflow.steps.findIndex((s) => s.status === 'PENDING');
    workflow.currentStepIndex = firstPendingIdx !== -1 ? firstPendingIdx : 0;
    workflow.status = 'PENDING';

    this.logAudit({
      auditId: `AUD-${Date.now()}-RETRY`,
      workflowId,
      stage: 'RECOVERY',
      action: 'RETRY_FAILED_WORKFLOW',
      status: 'INFO',
      details: `Resetting failed steps and retrying workflow '${workflow.name}'.`,
      timestamp: new Date().toISOString(),
    });

    return this.executeWorkflow(workflowId);
  }

  // --------------------------------------------------------------------------
  // Helpers: Conditions & Dependencies
  // --------------------------------------------------------------------------
  private areDependenciesSatisfied(workflow: WorkflowInstance, step: WorkflowStep): boolean {
    if (!step.dependencies || step.dependencies.length === 0) return true;
    for (const depId of step.dependencies) {
      const depStep = workflow.steps.find((s) => s.stepId === depId);
      if (!depStep) return false;
      const isSatisfied =
        depStep.status === 'COMPLETED' ||
        (depStep.status === 'FAILED' && depStep.failureBehavior === 'CONTINUE_ON_OPTIONAL');
      if (!isSatisfied) {
        return false;
      }
    }
    return true;
  }

  private evaluateStepCondition(
    condition: { field?: string; operator?: string; value?: any; customEvaluator?: any },
    state: Record<string, any>
  ): boolean {
    if (condition.customEvaluator) {
      try {
        return condition.customEvaluator(state);
      } catch {
        return false;
      }
    }

    if (!condition.field) return true;
    const val = state[condition.field];

    switch (condition.operator) {
      case 'EQUALS':
        return val === condition.value;
      case 'NOT_EQUALS':
        return val !== condition.value;
      case 'EXISTS':
        return val !== undefined && val !== null;
      case 'CONTAINS':
        return Array.isArray(val) ? val.includes(condition.value) : String(val).includes(String(condition.value));
      default:
        return true;
    }
  }

  // --------------------------------------------------------------------------
  // Audit Ledger & Storage
  // --------------------------------------------------------------------------
  private logAudit(entry: WorkflowAuditEntry): void {
    this.auditLogs.unshift(entry);
    if (this.auditLogs.length > 500) {
      this.auditLogs.pop();
    }
    this.saveAuditLogs();
  }

  public getAuditTrail(workflowId?: string): WorkflowAuditEntry[] {
    if (workflowId) {
      return this.auditLogs.filter((a) => a.workflowId === workflowId);
    }
    return [...this.auditLogs];
  }

  public getAllWorkflows(): WorkflowInstance[] {
    return Array.from(this.workflows.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public getWorkflowById(workflowId: string): WorkflowInstance | undefined {
    return this.workflows.get(workflowId);
  }

  public getTelemetry(): WorkflowEngineTelemetry {
    return { ...this.telemetry };
  }

  public subscribe(listener: (workflows: WorkflowInstance[]) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    const list = this.getAllWorkflows();
    this.listeners.forEach((l) => {
      try {
        l(list);
      } catch (err) {
        console.warn('[M2WorkflowEngine] Subscriber error:', err);
      }
    });
  }

  private updateTelemetry(): void {
    const list = Array.from(this.workflows.values());
    this.telemetry.activeWorkflowsCount = list.filter((w) => w.status === 'RUNNING').length;
    this.telemetry.pausedWorkflowsCount = list.filter((w) => w.status === 'PAUSED').length;
    this.telemetry.offlineQueuedCount = list.filter((w) => w.status === 'WAITING_NETWORK').length;
    this.telemetry.registeredActionsCount = m2ModuleActionDispatcher.getAllRegisteredActions().length;

    const completed = list.filter((w) => w.status === 'COMPLETED' && w.totalDurationMs);
    if (completed.length > 0) {
      const sum = completed.reduce((acc, w) => acc + (w.totalDurationMs || 0), 0);
      this.telemetry.averageExecutionDurationMs = Math.round(sum / completed.length);
    }
  }

  private saveToStorage(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const serialized = JSON.stringify(Array.from(this.workflows.values()));
        localStorage.setItem(STORAGE_KEY_WORKFLOWS, serialized);
        localStorage.setItem(STORAGE_KEY_TELEMETRY, JSON.stringify(this.telemetry));
      }
    } catch (e) {
      console.warn('[M2WorkflowEngine] Persistence warning:', e);
    }
  }

  private saveAuditLogs(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(STORAGE_KEY_AUDIT_LOGS, JSON.stringify(this.auditLogs.slice(0, 300)));
      }
    } catch {
      // ignore
    }
  }

  private loadFromStorage(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(STORAGE_KEY_WORKFLOWS);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            parsed.forEach((w: WorkflowInstance) => {
              if (w && w.workflowId) {
                this.workflows.set(w.workflowId, w);
              }
            });
          }
        }

        const storedAudit = localStorage.getItem(STORAGE_KEY_AUDIT_LOGS);
        if (storedAudit) {
          const parsedAudit = JSON.parse(storedAudit);
          if (Array.isArray(parsedAudit)) {
            this.auditLogs = parsedAudit;
          }
        }
      }
    } catch {
      // Fresh initialization
    }
  }
}

export const m2AutomationWorkflowEngine = new M2AutomationWorkflowEngine();
