// src/types/m2WorkflowEngineTypes.ts
/**
 * Authoritative Type Definitions for M2 Automation / Workflow Engine
 * Core Infrastructure Module: MOD-M2-WORKFLOW
 * 
 * Pipeline:
 * TRIGGER -> INTENT -> PERMISSION CHECK -> WORKFLOW PLANNER -> MODULE ACTIONS -> VALIDATION -> RESULT -> AUDIT -> RECOVERY
 * 
 * Safety:
 * VALIDATE -> EXECUTE -> VERIFY -> RECOVER/ROLLBACK
 */

export type WorkflowPipelineStage =
  | 'TRIGGER'
  | 'INTENT'
  | 'PERMISSION_CHECK'
  | 'WORKFLOW_PLANNER'
  | 'MODULE_ACTIONS'
  | 'VALIDATION'
  | 'RESULT'
  | 'AUDIT'
  | 'RECOVERY';

export type WorkflowStatus =
  | 'DRAFT'
  | 'PLANNING'
  | 'PENDING'
  | 'RUNNING'
  | 'PAUSED'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED'
  | 'ROLLING_BACK'
  | 'ROLLED_BACK'
  | 'WAITING_NETWORK';

export type WorkflowStepStatus =
  | 'PENDING'
  | 'VALIDATING'
  | 'RUNNING'
  | 'COMPLETED'
  | 'FAILED'
  | 'SKIPPED'
  | 'PAUSED'
  | 'ROLLING_BACK'
  | 'ROLLED_BACK'
  | 'WAITING_NETWORK';

export type WorkflowStepFailureBehavior =
  | 'STOP_AND_ROLLBACK'     // Immediately abort, stop dependents, rollback completed steps
  | 'RETRY_THEN_ABORT'      // Retry according to retryConfig; abort and preserve state if all fail
  | 'CONTINUE_ON_OPTIONAL'  // Non-critical step failure; log warning, continue workflow
  | 'SKIP_DEPENDENTS'       // Skip dependent steps, continue independent parallel steps
  | 'SAFE_RECOVERY';        // Trigger automatic diagnostic triage and safe repair before retry

export type NetworkRequirement =
  | 'OFFLINE_CAPABLE'       // Can execute autonomously locally without internet
  | 'REQUIRES_ONLINE';      // Requires cloud connectivity; queue if offline

export type WorkflowTriggerType =
  | 'MANUAL'
  | 'ALPHA_VOICE'
  | 'SYSTEM_EVENT'
  | 'CRON_SCHEDULE'
  | 'ERROR_DETECTED'
  | 'SECURITY_ALERT'
  | 'MODULE_DELEGATION';

export interface WorkflowTrigger {
  type: WorkflowTriggerType;
  sourceModuleId: string;
  payload?: Record<string, any>;
  timestamp: string;
}

export interface WorkflowIntent {
  intentId: string;
  rawPrompt?: string;
  parsedGoal: string;
  confidence: number;
  parameters?: Record<string, any>;
  suggestedModules?: string[];
}

export interface WorkflowRequester {
  moduleId: string;
  role: 'SUPER_ADMIN' | 'ARCHITECT' | 'DEVELOPER' | 'OPERATOR' | 'SYSTEM_CORE';
  token?: string;
  ipAddress?: string;
}

export interface WorkflowRetryConfig {
  maxRetries: number;
  retryDelayMs: number;
  backoffMultiplier?: number;
  currentRetryCount: number;
}

export interface WorkflowStepExpectedResult {
  type?: string;
  requiredFields?: string[];
  validator?: (output: any) => boolean;
  description?: string;
}

export interface WorkflowStepRollbackAction {
  action: string;
  targetModuleId?: string;
  input?: Record<string, any>;
  description?: string;
  executed?: boolean;
  executedAt?: string;
  success?: boolean;
}

export interface WorkflowStepCondition {
  field?: string;
  operator?: 'EQUALS' | 'NOT_EQUALS' | 'CONTAINS' | 'EXISTS' | 'GREATER_THAN';
  value?: any;
  customEvaluator?: (context: Record<string, any>) => boolean;
}

export interface WorkflowStep {
  stepId: string;
  name: string;
  description?: string;
  targetModuleId: string;
  action: string;
  input: Record<string, any>;
  requiredPermission: string;
  expectedResult: WorkflowStepExpectedResult;
  failureBehavior: WorkflowStepFailureBehavior;
  isCritical: boolean;
  timeoutMs: number;
  retryConfig: WorkflowRetryConfig;
  rollbackAction?: WorkflowStepRollbackAction;
  dependencies: string[]; // stepIds that must complete before this step executes
  condition?: WorkflowStepCondition;
  status: WorkflowStepStatus;
  networkRequirement: NetworkRequirement;
  output?: any;
  error?: {
    code: string;
    message: string;
    timestamp: string;
    details?: any;
  };
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
}

export interface WorkflowAuditEntry {
  auditId: string;
  workflowId: string;
  stepId?: string;
  stage: WorkflowPipelineStage;
  action: string;
  status: 'SUCCESS' | 'FAILURE' | 'WARNING' | 'INFO';
  details: string;
  metadata?: Record<string, any>;
  timestamp: string;
}

export interface WorkflowRecoverySnapshot {
  snapshotId: string;
  workflowId: string;
  lastValidStepIndex: number;
  completedStepIds: string[];
  savedState: Record<string, any>;
  reason: string;
  timestamp: string;
}

export interface WorkflowInstance {
  workflowId: string;
  name: string;
  description: string;
  trigger: WorkflowTrigger;
  intent: WorkflowIntent;
  requester: WorkflowRequester;
  idempotencyKey: string;
  steps: WorkflowStep[];
  status: WorkflowStatus;
  currentStepIndex: number;
  activeStepId?: string;
  executionState: Record<string, any>;
  auditTrail: WorkflowAuditEntry[];
  recoverySnapshots: WorkflowRecoverySnapshot[];
  isOfflineQueued: boolean;
  syncStatus: 'SYNCED' | 'PENDING_SYNC' | 'LOCAL_ONLY';
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt?: string;
  pausedAt?: string;
  cancelledAt?: string;
  totalDurationMs?: number;
  finalResult?: any;
  error?: {
    failedStepId?: string;
    code: string;
    message: string;
    timestamp: string;
  };
}

export interface ModuleActionHandlerContext {
  workflowId: string;
  stepId: string;
  requester: WorkflowRequester;
  executionState: Record<string, any>;
  stepInput: Record<string, any>;
  isOffline: boolean;
}

export interface ModuleActionDefinition {
  targetModuleId: string;
  actionName: string;
  description: string;
  requiredPermission: string;
  minTier: number;
  isOfflineCapable: boolean;
  handler: (input: any, context: ModuleActionHandlerContext) => Promise<any>;
  rollbackHandler?: (input: any, context: ModuleActionHandlerContext) => Promise<any>;
}

export interface WorkflowValidationCheckResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface WorkflowEngineTelemetry {
  totalWorkflowsCreated: number;
  totalWorkflowsExecuted: number;
  totalWorkflowsCompleted: number;
  totalWorkflowsFailed: number;
  totalWorkflowsRollbacked: number;
  totalStepsExecuted: number;
  averageExecutionDurationMs: number;
  activeWorkflowsCount: number;
  pausedWorkflowsCount: number;
  offlineQueuedCount: number;
  registeredActionsCount: number;
}
