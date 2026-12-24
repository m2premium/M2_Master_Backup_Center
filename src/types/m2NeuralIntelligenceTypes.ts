// src/types/m2NeuralIntelligenceTypes.ts
/**
 * M2 AI MASTER — NEURAL INTELLIGENCE ENGINE (M2-NIE) TYPE DEFINITIONS
 * 
 * Defines the comprehensive types for:
 * 1. Standardized Cross-Module AI APIs (AI_REQUEST, CONTEXT, LEARN, EVALUATE, DIAGNOSE, PROPOSE_FIX, VERIFY_FIX, APPLY_FIX, ROLLBACK, KNOWLEDGE_QUERY)
 * 2. Module-Aware Context Engine
 * 3. Deep Neural Network Engine (Multi-Layer NN, Transformer, Attention, Embedding, Tokenizer, Backpropagation, Optimizer)
 * 4. Learning & Memory Pipeline (Input -> Result -> Evaluation -> Feedback -> Approved Knowledge)
 * 5. Error Analysis & Diagnostic Engine
 * 6. Controlled Self-Improvement Engine (Observe -> Analyze -> Propose -> Test -> Verify -> Version -> Apply)
 * 7. Safe Self-Repair Engine (Detect -> Diagnose -> Patch -> Sandbox -> Regression -> Backup -> Apply -> Verify -> Rollback)
 * 8. Offline & Secure Synchronization Infrastructure
 */

export type M2NieApiCommand =
  | 'AI_REQUEST'
  | 'CONTEXT'
  | 'LEARN'
  | 'EVALUATE'
  | 'DIAGNOSE'
  | 'PROPOSE_FIX'
  | 'VERIFY_FIX'
  | 'APPLY_FIX'
  | 'ROLLBACK'
  | 'KNOWLEDGE_QUERY'
  | 'TRAIN_EPOCH'
  | 'VALIDATE_ARCHITECTURE'
  | 'RUN_TEST_SUITE';

// ============================================================================
// 1. MODULE-AWARE CONTEXT ENGINE
// ============================================================================

export interface ModuleContext {
  moduleId: string;
  moduleName: string;
  featureKey: string;
  currentTask?: string;
  activeDataScope?: Record<string, any>;
  sessionUser?: string;
  executionTier: 'CORE' | 'APPLICATION' | 'EXTENSION' | 'SANDBOX';
  environment: 'BROWSER_LOCAL' | 'OFFLINE_ISOLATED' | 'CLOUD_CONNECTED';
  timestamp: string;
  tags?: string[];
  recentErrors?: string[];
  metadata?: Record<string, any>;
}

// ============================================================================
// 2. STANDARDIZED AI REQUEST & RESPONSE INTERFACES
// ============================================================================

export type NieTaskIntent =
  | 'REASONING'
  | 'CODE_SYNTHESIS'
  | 'ERROR_DIAGNOSIS'
  | 'DATA_ANALYSIS'
  | 'PATTERN_RECOGNITION'
  | 'SECURITY_AUDIT'
  | 'SELF_HEALING'
  | 'EMBEDDING_SEARCH'
  | 'CLASSIFICATION';

export type M2ModelProviderType =
  | 'LOCAL_M2_DEEP_TRANSFORMER'
  | 'APPROVED_ONLINE_GEMINI_PROVIDER'
  | 'M2_OWNED_CUSTOM_MODEL'
  | 'HYBRID_INTELLIGENT_ROUTER';

export interface M2ModelProviderMetadata {
  providerId: string;
  name: string;
  type: M2ModelProviderType;
  version: string;
  isAvailableOffline: boolean;
  maxContextTokens: number;
  parametersCount: number;
  quantization?: 'FP32' | 'FP16' | 'INT8' | 'INT4';
  latencyBudgetMs: number;
  description: string;
  isActive: boolean;
}

export interface M2AiRequestPayload {
  requestId: string;
  context: ModuleContext;
  prompt: string;
  intent: NieTaskIntent;
  inputData?: any;
  parameters?: {
    temperature?: number;
    maxTokens?: number;
    requireReasoningTrace?: boolean;
    confidenceThreshold?: number;
    useLocalDnnOnly?: boolean;
    preferredProvider?: M2ModelProviderType;
    modelId?: string;
    tokenizationMode?: 'SUBWORD_BPE' | 'WORD_CHAR' | 'BYTE_PAIR';
  };
  timestamp: string;
}

export interface M2AiResponse {
  requestId: string;
  moduleId: string;
  intent: NieTaskIntent;
  output: string;
  structuredOutput?: any;
  confidence: number;
  reasoningSteps?: string[];
  executionTimeMs: number;
  engineUsed: 'LOCAL_DNN_TRANSFORMER' | 'ONLINE_GEMINI_HYBRID' | 'CACHED_KNOWLEDGE_VAULT' | 'M2_OWNED_CUSTOM_MODEL';
  providerId?: string;
  tokenCount?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  evaluationScore?: number;
  passedSafetyGuard: boolean;
  safetyFlags?: string[];
  timestamp: string;
}

// ============================================================================
// 3. DEEP NEURAL NETWORK (DNN) & TRANSFORMER ENGINE SPECIFICATIONS
// ============================================================================

export type ActivationFunctionType = 'relu' | 'gelu' | 'swish' | 'sigmoid' | 'softmax' | 'tanh' | 'linear';

export interface NeuralLayerConfig {
  layerIndex: number;
  layerId: string;
  layerType: 'input' | 'dense' | 'transformer_attention' | 'feed_forward' | 'layer_norm' | 'residual_add' | 'output';
  units: number;
  activation: ActivationFunctionType;
  weights?: number[][]; // [inputDim x outputDim]
  biases?: number[];
  dropoutRate?: number;
  isTrainable: boolean;
}

export type PositionalEncodingType = 'SINUSOIDAL' | 'LEARNED' | 'ROTARY_ROPE';

export interface PositionalEncodingConfig {
  type: PositionalEncodingType;
  maxSequenceLength: number;
  embeddingDim: number;
  freqBase?: number; // e.g. 10000
}

export interface AttentionHeadWeight {
  headIndex: number;
  queryMatrix: number[][];
  keyMatrix: number[][];
  valueMatrix: number[][];
  attentionScores?: number[][];
}

export interface TransformerBlockState {
  blockIndex: number;
  numHeads: number;
  embeddingDim: number;
  headDim: number; // embeddingDim / numHeads
  heads: AttentionHeadWeight[];
  feedForwardHiddenDim: number;
  normEpsilon: number;
  dropoutRate: number;
}

export interface TokenEmbedding {
  tokenId: number;
  tokenText: string;
  vector: number[]; // normalized semantic vector
  frequency: number;
}

export interface TokenizationResult {
  tokens: string[];
  tokenIds: number[];
  attentionMask: number[];
  positionIds: number[];
  specialTokensCount: number;
  unrecognizedTokens: string[];
}

export interface DnnModelArchitecture {
  modelId: string;
  modelName: string;
  version: string;
  totalParameters: number;
  inputDimensions: number;
  embeddingDimensions: number;
  vocabularySize: number;
  learningRate: number;
  momentum: number;
  weightDecay: number;
  optimizerType: 'ADAM' | 'SGD_MOMENTUM' | 'RMSPROP';
  lossFunction: 'CROSS_ENTROPY' | 'MSE' | 'COSINE_DISTANCE';
  positionalEncoding: PositionalEncodingConfig;
  layers: NeuralLayerConfig[];
  transformerBlocks: TransformerBlockState[];
}

export interface DnnInferenceTrace {
  inputTokens: string[];
  tokenIds?: number[];
  tokenEmbeddingsSummary: { min: number; max: number; mean: number };
  positionalEncodingSummary?: { type: PositionalEncodingType; maxFrequency: number };
  attentionSummary: {
    headCount: number;
    maxAttentionTokenPair: [string, string];
    score: number;
    attentionMatrix: number[][];
  };
  layerActivations: {
    layerIndex: number;
    layerType: string;
    meanActivation: number;
    sparsity: number;
  }[];
  predictedTokenId: number;
  predictedProbability: number;
  topAlternatives: { token: string; probability: number }[];
}

// Training & Parameter Management
export interface ModelCheckpoint {
  checkpointId: string;
  modelId: string;
  version: string;
  totalParameters: number;
  epoch: number;
  loss: number;
  accuracy: number;
  weightsDigestSha256: string;
  isProductionReady: boolean;
  notes: string;
  createdAt: string;
}

export interface TrainingEpochMetrics {
  epoch: number;
  loss: number;
  accuracy: number;
  validationLoss: number;
  validationAccuracy: number;
  gradientNorm: number;
  learningRate: number;
  perplexity: number;
  durationMs: number;
  samplesProcessed: number;
  timestamp: string;
}

export interface ModelVersionRecord {
  version: string;
  parentVersion?: string;
  modelId: string;
  architectureChecksum: string;
  description: string;
  evaluationGatePassed: boolean;
  benchmarkScore: number;
  approvedBy: string;
  isDeployed: boolean;
  deployedAt?: string;
  createdAt: string;
}

// ============================================================================
// 4. LEARNING & MEMORY PIPELINE (EVALUATION BEFORE LEARNING)
// ============================================================================

export interface EvaluationCriterion {
  criterionId: string;
  name: string;
  weight: number;
  minThreshold: number;
  actualScore: number;
  pass: boolean;
  notes?: string;
}

export interface EvaluationResult {
  evaluationId: string;
  targetRequestId: string;
  sourceModuleId: string;
  overallScore: number; // 0.0 to 1.0
  passedThreshold: boolean;
  passedSafety?: boolean;
  confidence: number;
  criteria: EvaluationCriterion[];
  criteriaBreakdown?: Record<string, number>;
  reviewer: 'AUTOMATED_NIE_EVALUATOR' | 'SUPERVISED_OPERATOR' | 'REGRESSION_HARNESS';
  approvedForLearning: boolean;
  blockReason?: string;
  timestamp: string;
}

export interface LearnRequest {
  sourceModuleId: string;
  taskKey?: string;
  input?: any;
  result?: any;
  evaluation?: EvaluationResult;
  operatorFeedback?: {
    isPositive: boolean;
    rating: number; // 1-5
    comment?: string;
    correction?: any;
  };
  reusablePattern?: string;
  patternSignature?: string;
  candidateSolution?: string;
  tags?: string[];
  associatedFailureEventId?: string;
  category:
    | 'SUCCESSFUL_SOLUTION'
    | 'FAILURE_CORRECTION'
    | 'OPTIMIZATION_PATTERN'
    | 'HEURISTIC_RULE'
    | 'SECURITY'
    | 'ARCHITECTURE'
    | 'SELF_REPAIR'
    | 'SYNC'
    | 'PERFORMANCE';
}

export interface ApprovedKnowledgeRecord {
  knowledgeId?: string;
  recordId?: string; // convenient alias
  sourceModuleId: string;
  category:
    | 'SUCCESSFUL_SOLUTION'
    | 'FAILURE_CORRECTION'
    | 'OPTIMIZATION_PATTERN'
    | 'HEURISTIC_RULE'
    | 'SECURITY'
    | 'ARCHITECTURE'
    | 'SELF_REPAIR'
    | 'SYNC'
    | 'PERFORMANCE';
  patternSignature: string;
  inputPattern?: string;
  approvedSolution?: string;
  learnedSolution?: string; // convenient alias
  structuredPayload?: any;
  confidence?: number;
  confidenceScore?: number; // convenient alias
  usageCount?: number;
  successRate?: number;
  lastValidatedAt?: string;
  sourceEvaluationId?: string;
  version?: number;
  tags: string[];
  isLocked?: boolean;
  timestamp?: string;
  evaluationsCount?: number;
  successfulApplications?: number;
  failedApplications?: number;
  approvedAt?: string;
  relatedDiagnosticId?: string;
}

// ============================================================================
// 5. ERROR ANALYSIS & DIAGNOSTICS ENGINE
// ============================================================================

export interface FailureEvent {
  eventId: string;
  moduleId: string;
  errorType:
    | 'RUNTIME_EXCEPTION'
    | 'OUTPUT_DIVERGENCE'
    | 'PERFORMANCE_DROP'
    | 'TIMEOUT'
    | 'SCHEMA_VIOLATION'
    | 'SECURITY_VIOLATION';
  errorMessage: string;
  stackTrace?: string;
  triggerPayload?: any;
  failingOperation?: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  environment?: string;
  timestamp: string;
}

export interface DiagnosticReport {
  diagnosticId: string;
  sourceEventId?: string;
  failureEventId?: string; // alias
  moduleId: string;
  rootCauseCategory:
    | 'LOGIC_DEFECT'
    | 'STATE_CORRUPTION'
    | 'PARAMETER_MISMATCH'
    | 'DATA_STARVATION'
    | 'TIMING_RACE_CONDITION'
    | 'UNHANDLED_EDGE_CASE'
    | 'SECURITY_BOUNDARY';
  summary?: string;
  rootCauseDescription?: string;
  detailedAnalysis?: string[];
  confidence?: number;
  confidenceScore?: number;
  isRecurring?: boolean;
  recurrenceCount?: number;
  affectedComponents?: string[];
  recommendedStrategy?: 'AUTO_PATCH' | 'CONFIG_CORRECTION' | 'STATE_RESET' | 'OPERATOR_REVIEW_REQUIRED';
  criticalBoundaryFlag?: boolean; // True if touches auth, security, crypto, or database root
  severity?: string;
  requiresHumanIntervention?: boolean;
  proposalsAvailable?: boolean;
  analyzedAt?: string;
  timestamp?: string;
}

// ============================================================================
// 6. CONTROLLED SELF-IMPROVEMENT ENGINE
// ============================================================================
// Cycle: OBSERVE -> ANALYZE -> PROPOSE -> TEST -> VERIFY -> VERSION -> APPLY

export type ImprovementStage =
  | 'OBSERVE'
  | 'ANALYZE'
  | 'PROPOSE'
  | 'TEST'
  | 'VERIFY'
  | 'VERSION'
  | 'APPLY'
  | 'ROLLED_BACK';

export interface SelfImprovementProposal {
  proposalId: string;
  moduleId?: string;
  sourceModuleId?: string; // alias
  title?: string;
  reason?: string;
  observation?: string;
  proposedAction?: string;
  targetVersion?: string;
  safetyAudit?: any;
  sandboxPassed?: boolean;
  regressionPassed?: boolean;
  status?: string;
  createdAt?: string;
  targetSubsystem?: string;
  proposedChange?: {
    type: 'PARAMETRIC_TUNING' | 'HEURISTIC_REWEIGHTING' | 'CACHE_STRATEGY' | 'WORKFLOW_OPTIMIZATION';
    previousState: Record<string, any>;
    newState: Record<string, any>;
  };
  confidence?: number;
  stage?: ImprovementStage;
  testHarnessResult?: {
    totalTests: number;
    passed: number;
    failed: number;
    performanceDeltaPct: number;
    regressionDetected: boolean;
  };
  verificationSignature?: string;
  versionAssigned?: string;
  appliedAt?: string;
  rollbackToken?: string;
  timestamp?: string;
}

// ============================================================================
// 7. SAFE SELF-REPAIR ENGINE WITH REGRESSION PROTECTION
// ============================================================================
// Sequence: DETECT FAILURE -> DIAGNOSE -> CREATE PATCH -> SANDBOX TEST -> REGRESSION TEST -> BACKUP -> APPLY -> VERIFY -> ROLLBACK IF FAILED

export interface RepairPatch {
  patchId: string;
  diagnosticId: string;
  moduleId: string;
  targetElement: string;
  patchType: 'CONFIG_PATCH' | 'VALIDATION_FILTER' | 'FALLBACK_HANDLER' | 'STATE_SANITIZER';
  patchPayload: Record<string, any>;
  backupCheckpointId: string;
  safetyAudit: {
    touchesAuthOrSecurity: boolean; // MUST be false
    touchesDatabaseSchema: boolean; // MUST be false
    touchesCoreKernel: boolean; // MUST be false
    isPermittedAutonomous: boolean;
    safetyConfidenceScore: number; // 0.0 to 1.0, must >= 0.85
  };
  sandboxPassed: boolean;
  regressionPassed: boolean;
  status: 'PROPOSED' | 'SANDBOX_TESTED' | 'APPLIED' | 'FAILED_VERIFICATION' | 'ROLLED_BACK';
  failureCount: number;
  maxRetriesAllowed: number;
  createdAt: string;
  appliedAt?: string;
}

export interface RollbackCheckpoint {
  checkpointId: string;
  patchId?: string;
  proposalId?: string;
  moduleId: string;
  targetModuleId?: string; // alias
  snapshotState: Record<string, any>;
  reason: string;
  createdAt: string;
  restoredAt?: string;
  status: 'ACTIVE' | 'ARCHIVED' | 'RESTORED';
}

// ============================================================================
// 8. KNOWLEDGE QUERY & OFFLINE QUEUE
// ============================================================================

export interface KnowledgeQuery {
  queryText: string;
  targetModuleId?: string;
  category?: string;
  minConfidence?: number;
  limit?: number;
}

export interface KnowledgeQueryResult {
  query: string;
  matches: {
    record: ApprovedKnowledgeRecord;
    similarityScore: number;
    relevanceReason: string;
  }[];
  totalFound: number;
  executedOffline: boolean;
  latencyMs: number;
}

export interface OfflineQueuedItem {
  queueId: string;
  type: 'LEARNING_RECORD' | 'DIAGNOSTIC_TELEMETRY' | 'IMPROVEMENT_SYNC' | 'REPAIR_AUDIT';
  payload: any;
  status: 'QUEUED' | 'SYNCING' | 'SYNCED' | 'SYNC_FAILED';
  retryCount: number;
  queuedAt: string;
  syncedAt?: string;
}

export interface M2NieTelemetrySummary {
  engineStatus: 'ONLINE_OPTIMAL' | 'OFFLINE_AUTONOMOUS' | 'DEGRADED';
  totalAiRequestsProcessed: number;
  totalKnowledgeRecords: number;
  totalErrorsDiagnosed: number;
  totalPatchesApplied: number;
  totalRollbacksExecuted: number;
  activeModelParameters: number;
  modelAccuracyRatePct: number;
  averageInferenceLatencyMs: number;
  offlineQueuePendingCount: number;
  lastSynchronizedAt?: string;
}

// ============================================================================
// 9. AUTOMATED TEST SUITE & VALIDATION TYPES
// ============================================================================

export interface TestResultItem {
  testId: string;
  name: string;
  category:
    | 'ARCHITECTURE_VALIDATION'
    | 'MODULE_INTEGRATION'
    | 'OFFLINE_TEST'
    | 'MODEL_INTERFACE'
    | 'LEARNING_EVALUATION'
    | 'ROLLBACK_TEST'
    | 'PERFORMANCE_BENCHMARKS';
  status: 'PASSED' | 'FAILED' | 'SKIPPED';
  durationMs: number;
  details: string;
  metrics?: Record<string, any>;
  error?: string;
}

// ============================================================================
// 10. UNIVERSAL PIPELINE & PERFORMANCE ENGINE EXTENSION TYPES
// ============================================================================

export type QuantizationMode = 'FP32' | 'FP16' | 'INT8' | 'INT4';

export interface NeuralStreamChunk {
  chunkIndex: number;
  deltaText: string;
  isFinal: boolean;
  tokenCountSoFar: number;
  timestamp: number;
}

export interface UncertaintyAnalysis {
  entropy: number;
  perplexity: number;
  confidenceScore: number;
  uncertaintyBand: 'LOW' | 'MEDIUM' | 'HIGH';
  marginOfError: number;
  dispersionIndex: number;
}

export interface NeuralCacheStats {
  hits: number;
  misses: number;
  size: number;
  memoryBytesEstimate: number;
  avgLookupMs: number;
  hitRatioPct: number;
}

export interface UniversalPipelineStageLog {
  stage:
    | 'CONTEXT_OPTIMIZATION'
    | 'NEURAL_ANALYSIS'
    | 'MODEL_SELECTION'
    | 'TOOL_SELECTION'
    | 'EXECUTION'
    | 'RESULT_VALIDATION'
    | 'RESPONSE_NORMALIZATION';
  durationMs: number;
  status: 'COMPLETED' | 'SKIPPED' | 'FAILED' | 'CACHED';
  details?: string;
}

export interface UniversalAiPipelineRequest {
  requestId?: string;
  context: ModuleContext;
  prompt: string;
  intent: NieTaskIntent;
  preferredModelId?: string;
  allowTools?: boolean;
  stream?: boolean;
  quantization?: QuantizationMode;
  temperature?: number;
  maxTokens?: number;
  securityTier?: 'ZERO_TRUST_RESTRICTED' | 'STANDARD_CONFIDENTIAL' | 'PUBLIC';
  parameters?: Record<string, any>;
}

export interface UniversalAiPipelineResult {
  requestId: string;
  output: string;
  confidence: number;
  uncertainty: UncertaintyAnalysis;
  stages: UniversalPipelineStageLog[];
  modelUsed: string;
  modelAdapterType: string;
  fallbackChainApplied?: string[];
  toolCallsExecuted?: {
    toolId: string;
    parameters: any;
    result: any;
    durationMs: number;
    success: boolean;
  }[];
  cacheStatus: 'HIT' | 'MISS' | 'STORED';
  tokenStats: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    speedTokensPerSec: number;
  };
  contextCompressionRatio: number;
  totalLatencyMs: number;
  safetyPassed: boolean;
  safetyFlags?: string[];
  timestamp: string;
}

export interface INeuralModelAdapter {
  readonly adapterId: string;
  readonly name: string;
  readonly providerType: M2ModelProviderType;
  readonly isLocal: boolean;
  readonly supportsStreaming: boolean;
  readonly supportedQuantizations: QuantizationMode[];

  execute(
    request: UniversalAiPipelineRequest,
    contextSummary: string
  ): Promise<{
    output: string;
    confidence: number;
    reasoningTrace?: string[];
    tokensGenerated: number;
    rawTrace?: any;
  }>;

  executeStream?(
    request: UniversalAiPipelineRequest,
    contextSummary: string,
    onChunk: (chunk: NeuralStreamChunk) => void
  ): Promise<{
    output: string;
    confidence: number;
    reasoningTrace?: string[];
    tokensGenerated: number;
  }>;

  estimateLatency(request: UniversalAiPipelineRequest): number;
}

export interface M2DeepLearningTestSuiteSummary {
  runId: string;
  timestamp: string;
  allPassed: boolean;
  totalTests: number;
  passedCount: number;
  failedCount: number;
  durationMs: number;
  totalDurationMs?: number; // convenience alias
  suitesPassed?: number;
  totalSuites?: number;
  passRatePct?: number;
  results?: TestResultItem[];
  suiteCategories: {
    architectureValidation: { passed: boolean; score: number; tests: TestResultItem[] };
    moduleIntegration: { passed: boolean; connectedModulesCount: number; tests: TestResultItem[] };
    offlineOperation: { passed: boolean; queueVerified: boolean; tests: TestResultItem[] };
    modelInterface: { passed: boolean; providersTested: number; tests: TestResultItem[] };
    learningEvaluation: { passed: boolean; gateIntegrityScore: number; tests: TestResultItem[] };
    rollbackSafety: { passed: boolean; restoredCleanly: boolean; tests: TestResultItem[] };
    performanceBenchmarks?: { passed: boolean; benchmarksCompleted: number; tests: TestResultItem[] };
  };
}
