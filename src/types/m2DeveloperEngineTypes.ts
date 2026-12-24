// src/types/m2DeveloperEngineTypes.ts
/**
 * M2 DEVELOPER / AGENT ENGINE — TYPE DEFINITIONS
 * Module ID: MOD-M2-DEV-ENGINE
 * Classification: SYSTEM / CORE_PLATFORM (Hidden Core Infrastructure)
 * 
 * Defines data structures for the M2 Developer / Agent Engine:
 * - 14-Stage Application Lifecycle
 * - 12-Step Core Dev Pipeline
 * - 10-Step Safe Agent Rule States
 * - Static Analysis, Sandboxed Build, Test Execution & Verification Gates
 * - Checkpoints, Provenance & Rollback Vault
 * - Pluggable Development Agent Registry
 * - Offline Queue & Synchronization
 */

// 1. M2 Application Lifecycle (14 Formal Stages)
export type M2ApplicationLifecycleStage =
  | 'PLAN'
  | 'DEVELOP'
  | 'INTEGRATE'
  | 'TEST'
  | 'BUILD'
  | 'PACKAGE'
  | 'BACKEND'
  | 'DATABASE'
  | 'DEPLOY'
  | 'INSTALL'
  | 'VERIFY'
  | 'GO_LIVE'
  | 'MONITOR'
  | 'BACKUP_RECOVER';

// 2. Core Dev Pipeline Stages
export type DevPipelineStage =
  | 'REQUEST'
  | 'CONTEXT'
  | 'PLAN'
  | 'CODE_PROPOSAL'
  | 'STATIC_ANALYSIS'
  | 'SANDBOX_BUILD'
  | 'TEST'
  | 'VERIFY'
  | 'BACKUP_VERSION'
  | 'APPLY'
  | 'POST_VERIFY'
  | 'ROLLBACK';

// 3. Safe Agent Rule States
export type SafeAgentState =
  | 'ANALYZE'
  | 'PROPOSE'
  | 'REVIEW'
  | 'SANDBOX'
  | 'TEST'
  | 'VERIFY'
  | 'BACKUP'
  | 'APPLY'
  | 'VERIFY_AGAIN'
  | 'ROLLBACK_ON_FAILURE'
  | 'COMPLETED';

export type DevJobStatus =
  | 'IDLE'
  | 'ANALYZING'
  | 'PLANNING'
  | 'PROPOSING'
  | 'STATIC_ANALYZING'
  | 'SANDBOX_BUILDING'
  | 'TESTING'
  | 'VERIFYING'
  | 'AWAITING_APPROVAL'
  | 'BACKING_UP'
  | 'APPLYING'
  | 'POST_VERIFYING'
  | 'COMPLETED'
  | 'FAILED'
  | 'REJECTED'
  | 'ROLLED_BACK';

export type DevIntent =
  | 'INSPECT'
  | 'CODE_GEN'
  | 'DEBUG_FIX'
  | 'REFACTOR'
  | 'UPGRADE'
  | 'PACKAGE_BUILD'
  | 'LIFECYCLE_TRANSITION'
  | 'SECURITY_HARDEN';

export type DevRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface DevCallerContext {
  callerModuleId: string;
  role: 'SUPER_ADMIN' | 'ARCHITECT' | 'DEVELOPER' | 'SYSTEM' | 'GUEST';
  tier: number;
  grantedPermissions: string[];
  policyClearance: boolean;
}

export interface DevRequest {
  id: string;
  timestamp: string;
  caller: DevCallerContext;
  intent: DevIntent;
  targetProjectId: string;
  targetFiles?: string[];
  targetModuleId?: string;
  description: string;
  options?: {
    requireBackup?: boolean;
    sandboxTimeoutMs?: number;
    allowDestructive?: boolean;
    autoApplyIfPassed?: boolean;
    targetLifecycleStage?: M2ApplicationLifecycleStage;
  };
}

export interface DependencyStatus {
  name: string;
  version: string;
  status: 'VALID' | 'CONFLICT' | 'OUTDATED' | 'MISSING';
  details?: string;
}

export interface DetectedError {
  id: string;
  file: string;
  line?: number;
  message: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category: 'SYNTAX' | 'DEPENDENCY' | 'INTEGRATION' | 'TYPE' | 'SECURITY';
  suggestedFix?: string;
}

export interface ProjectInspectionReport {
  projectId: string;
  structureValid: boolean;
  fileCount: number;
  detectedModules: string[];
  dependencies: DependencyStatus[];
  errors: DetectedError[];
  integrationProblems: string[];
  securityViolations: string[];
  architectureAssessment: string;
  readinessForBuild: boolean;
  analyzedAt: string;
}

export interface DevPlanStep {
  stepIndex: number;
  title: string;
  description: string;
  targetFile?: string;
  actionType: 'INSPECT' | 'PROPOSE' | 'TEST' | 'MODIFY' | 'BUILD' | 'VERIFY';
  isReversible: boolean;
}

export interface DevPlan {
  planId: string;
  requestId: string;
  steps: DevPlanStep[];
  architectureImpact: string;
  riskLevel: DevRiskLevel;
  requiredPermissions: string[];
  rollbackStrategy: string;
  neuralEvaluationScore: number;
  knowledgeReferences: string[];
  createdAt: string;
}

export interface FileChangeProposal {
  filePath: string;
  changeType: 'CREATE' | 'MODIFY' | 'DELETE' | 'RENAME';
  originalContent?: string;
  proposedContent: string;
  diffSummary: string;
  originalChecksum?: string;
  proposedChecksum: string;
  explanation: string;
}

export interface CodeChangeProposal {
  proposalId: string;
  planId: string;
  files: FileChangeProposal[];
  safetyRating: 'SAFE' | 'NEEDS_REVIEW' | 'POTENTIALLY_DESTRUCTIVE';
  containsDestructiveActions: boolean;
  policyCompliance: boolean;
  createdAt: string;
}

export interface StaticAnalysisIssue {
  file: string;
  line: number;
  rule: string;
  message: string;
  severity: 'warning' | 'error';
}

export interface SecurityScanDetails {
  passed: boolean;
  evalDetected: boolean;
  arbitraryCommandDetected: boolean;
  secretLeakDetected: boolean;
  authBypassDetected: boolean;
  databaseDestructiveDetected: boolean;
  details: string[];
}

export interface StaticAnalysisResult {
  passed: boolean;
  syntaxValid: boolean;
  typeCheckPassed: boolean;
  linterIssues: StaticAnalysisIssue[];
  securityScan: SecurityScanDetails;
  circularDependencies: string[];
  score: number; // 0 - 100
  analyzedAt: string;
}

export interface SandboxBuildArtifact {
  name: string;
  sizeBytes: number;
  hash: string;
}

export interface SandboxBuildResult {
  sandboxId: string;
  status: 'SUCCESS' | 'FAILED' | 'TIMED_OUT';
  isolatedEnv: boolean;
  buildDurationMs: number;
  bundleSizeEstimateBytes: number;
  compileLogs: string[];
  errors: string[];
  artifacts: SandboxBuildArtifact[];
}

export interface TestCaseResult {
  name: string;
  status: 'PASSED' | 'FAILED' | 'SKIPPED';
  durationMs: number;
  errorMessage?: string;
}

export interface TestExecutionResult {
  suiteId: string;
  passedCount: number;
  failedCount: number;
  skippedCount: number;
  coveragePercent: number;
  durationMs: number;
  testCases: TestCaseResult[];
  allPassed: boolean;
}

export interface VerificationCheck {
  checkName: string;
  passed: boolean;
  score: number; // 0 - 100
  notes: string;
}

export interface VerificationGateResult {
  passed: boolean;
  overallScore: number; // 0 - 100
  checks: VerificationCheck[];
  securityClearance: boolean;
  backupVerified: boolean;
  recommendation: 'PROCEED' | 'HOLD_FOR_APPROVAL' | 'ABORT';
  evaluatedAt: string;
}

export interface FileSnapshot {
  path: string;
  content: string;
  checksum: string;
}

export interface ProjectCheckpoint {
  checkpointId: string;
  projectId: string;
  timestamp: string;
  previousStateChecksum: string;
  fileSnapshots: FileSnapshot[];
  backupArchiveId?: string;
  reason: string;
  metadata: Record<string, any>;
}

export interface PipelineLogEntry {
  timestamp: string;
  stage: DevPipelineStage;
  message: string;
  level: 'INFO' | 'WARN' | 'ERROR';
}

export interface DevPipelineExecution {
  executionId: string;
  requestId: string;
  currentStage: DevPipelineStage;
  safeAgentState: SafeAgentState;
  status: DevJobStatus;
  inspection?: ProjectInspectionReport;
  plan?: DevPlan;
  proposal?: CodeChangeProposal;
  staticAnalysis?: StaticAnalysisResult;
  sandboxBuild?: SandboxBuildResult;
  testResults?: TestExecutionResult;
  verification?: VerificationGateResult;
  checkpoint?: ProjectCheckpoint;
  appliedAt?: string;
  postVerification?: VerificationGateResult;
  rollbackTriggered?: boolean;
  rollbackReason?: string;
  logs: PipelineLogEntry[];
  durationMs?: number;
}

export interface ApplicationPackage {
  packageId: string;
  appName: string;
  version: string;
  targetPlatform: 'WEB' | 'DESKTOP' | 'MOBILE' | 'M2_CONTAINER';
  exportFormat: 'ZIP' | 'JSON_BUNDLE' | 'M2_PACKAGE';
  manifest: Record<string, any>;
  createdDate: string;
  checksum: string;
  exportAuthorized: boolean;
}

export interface DevAgentDefinition {
  agentId: string;
  name: string;
  specialization: 'ARCHITECT' | 'CODER' | 'SECURITY' | 'DEBUGGER' | 'REFACTOR' | 'TEST_ENGINEER' | 'LIFECYCLE';
  description: string;
  status: 'ACTIVE' | 'IDLE' | 'BUSY';
  capabilities: string[];
}

export interface OfflineDevQueueItem {
  id: string;
  action: string;
  payload: any;
  queuedAt: string;
  status: 'QUEUED' | 'SYNCED' | 'FAILED';
  attempts: number;
  lastError?: string;
}

export interface LifecycleStageHistoryEntry {
  fromStage: M2ApplicationLifecycleStage;
  toStage: M2ApplicationLifecycleStage;
  timestamp: string;
  authorizedBy: string;
  justification: string;
  verificationScore: number;
}

export interface LifecycleState {
  currentStage: M2ApplicationLifecycleStage;
  history: LifecycleStageHistoryEntry[];
  readinessScore: number;
  blockingIssues: string[];
  lastUpdated: string;
}

export interface DevEngineStats {
  totalPipelinesExecuted: number;
  activePipelinesCount: number;
  totalCheckpointsCreated: number;
  totalRollbacksPerformed: number;
  totalProposalsGenerated: number;
  totalSandboxesBuilt: number;
  isOnline: boolean;
  offlineQueueLength: number;
  currentLifecycleStage: M2ApplicationLifecycleStage;
  registeredAgentsCount: number;
}
