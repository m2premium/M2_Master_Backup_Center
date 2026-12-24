// src/types/m2AlphaTypes.ts
// Authoritative Type Definitions for M2 Alpha: Independent AI Voice & Interaction Assistant Module
// Governed by M2-ALPHA-INDEPENDENT-ASSISTANT-DIRECTIVE-2026

// ============================================================================
// AUTHORITATIVE TAXONOMY: SEPARATION OF MATURITY, LIFECYCLE, VERSION & STATUS
// ============================================================================

/** Independent Engineering Maturity Level */
export type AlphaMaturityLevel =
  | 'CONCEPT'
  | 'ALPHA'
  | 'BETA'
  | 'RC'
  | 'RELEASE_CANDIDATE'
  | 'GA'
  | 'ENTERPRISE';

/** Independent Project & Deployment Lifecycle Stage */
export type AlphaLifecycleStage =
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
  | 'BACKUP'
  | 'RECOVER'
  // Backwards-compatibility aliases
  | 'DISCOVERY'
  | 'DESIGN'
  | 'DEVELOPMENT'
  | 'STAGING'
  | 'PRODUCTION'
  | 'MAINTENANCE'
  | 'DEPRECATED';

/** Independent Runtime Operational Health Status */
export type AlphaOperationalStatus =
  | 'OPERATIONAL'
  | 'DEGRADED'
  | 'STANDBY'
  | 'MAINTENANCE'
  | 'OFFLINE'
  | 'FAULT';

/** Backwards-compatibility alias for older references */
export type AlphaLifecycleStatus = AlphaOperationalStatus | 'ALPHA' | 'ACTIVE' | 'DEVELOP';

/** Authoritative Semantic Versioning Structure */
export interface AlphaVersionInfo {
  major: number;
  minor: number;
  patch: number;
  preRelease?: string;
  semanticVersion: string; // e.g., '2.0.0-alpha.1'
  buildNumber: string;
  releaseDate: string;
  gitCommitSha?: string;
}

/** Complete Authoritative Single Source of Truth for M2 Alpha Identity */
export interface AlphaModuleIdentity {
  id: 'MOD-M2-ALPHA';
  canonicalCode: 'M2_ALPHA';
  name: 'Alpha' | 'M2 Alpha';
  spokenActivationName: 'Alpha';
  version: AlphaVersionInfo;
  maturity: AlphaMaturityLevel;
  lifecycleStage: AlphaLifecycleStage;
  operationalStatus: AlphaOperationalStatus;
  enabled: boolean;
  authoritativeTier: 'CORE_PLATFORM' | 'CORE_INTELLIGENCE';
  governingDirective: 'M2-ALPHA-INDEPENDENT-ASSISTANT-DIRECTIVE-2026';
  description: string;
  responsibilities: string[];
  nonResponsibilities: string[];
  dependencies: string[];
  capabilities: AlphaCapabilityRecord[];
  configurationMetadata: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  boundaries: {
    isSandboxedExecution: boolean;
    zeroTrustEnforced: boolean;
    standaloneCapable: boolean;
    crossModuleDecoupled: boolean;
  };
}

/** Authoritative Constant for M2 Alpha Metadata */
export const M2_ALPHA_AUTHORITATIVE_IDENTITY: AlphaModuleIdentity = {
  id: 'MOD-M2-ALPHA',
  canonicalCode: 'M2_ALPHA',
  name: 'Alpha',
  spokenActivationName: 'Alpha',
  version: {
    major: 2,
    minor: 0,
    patch: 0,
    preRelease: 'alpha.1',
    semanticVersion: '2.0.0-alpha.1',
    buildNumber: 'BUILD-2026-0908-PHASE1',
    releaseDate: '2026-09-08',
    gitCommitSha: 'a1b2c3d4e5f6',
  },
  maturity: 'ALPHA',
  lifecycleStage: 'DEVELOP',
  operationalStatus: 'OPERATIONAL',
  enabled: true,
  authoritativeTier: 'CORE_INTELLIGENCE',
  governingDirective: 'M2-ALPHA-INDEPENDENT-ASSISTANT-DIRECTIVE-2026',
  description:
    'Official and only central intelligence system of M2 Master (ALPHA). Unifies voice, natural language reasoning, deep neural intelligence, omnichannel gateway, diagnostics, and automated self-healing.',
  responsibilities: [
    'Unified Central Intelligence for M2 Master Suite',
    'Voice & Natural Language Reasoning (English & Hausa)',
    'Real-time Subsystem Monitoring & Diagnostics',
    'Autonomous 7-Step Safe Self-Healing & Error Recovery',
    'Project & Package Architecture Analysis',
    'Cross-Module Command Orchestration & Tool Execution',
    'Multilingual voice interaction & recognition (English, Hausa)',
    'Extensible natural-language command interpretation & intent routing',
    'Speech speed, volume, and pitch precision control (0.5x to 2.0x)',
    'Critical Issues AI voice sentinel & automated crash healing',
    'Page reading with credential & token sanitization scrubbing',
    'Global Navigation & M2-wide registry search integration',
    'Multi-step workflow task automation',
    'Startup welcome speech with customizable personality and Hausa presets',
    'Persistent floating Alpha interaction bar',
    'Authoritative Capability Registry & Zero-Trust security auditing',
  ],
  nonResponsibilities: [
    'Arbitrary unverified code modification without verification loop',
    'Secret leakage or bypassing Zero-Trust permission layers',
    'Cloud relay infrastructure duplication',
    'Authentication & authorization bypass',
    'Global communication infrastructure bypass',
    'Arbitrary shell execution or unvalidated system scripts',
  ],
  dependencies: [
    'KM-001-CORE-KERNEL',
    'M2-MEDIA-ENGINE',
    'M2-CRASHED-CENTRE',
    'MOD-M2-NIE',
    'MOD-M2-WORKFLOW',
    'MOD-M2-KNOWLEDGE',
    'MOD-M2-DEV-ENGINE',
    'MOD-M2-UNIVERSAL-API',
  ],
  configurationMetadata: {
    defaultWakeWord: 'Alpha',
    defaultLanguage: 'en-US',
    secondaryLanguage: 'ha-NG',
    defaultRate: 1.0,
    defaultPitch: 1.08,
    defaultVolume: 1.0,
    character: 'YOUTHFUL_SOFT_FEMALE',
    autoHealEnabled: true,
    safeConfirmationGate: true,
    pageReaderSecretsFilter: true,
    maxQueueBufferSize: 500,
    offlineEngineFallback: true,
  },
  capabilities: [],
  createdAt: '2026-09-01T00:00:00.000Z',
  updatedAt: '2026-09-08T03:46:00.000Z',
  boundaries: {
    isSandboxedExecution: true,
    zeroTrustEnforced: true,
    standaloneCapable: true,
    crossModuleDecoupled: true,
  },
};

// ============================================================================
// M2 ALPHA MODULE SERVICE ARCHITECTURE INTERFACES (FOUNDATION)
// ============================================================================

export interface IAlphaModuleInfoService {
  getModuleIdentity(): AlphaModuleIdentity;
  getModuleInfo(): {
    id: string;
    name: string;
    spokenActivationName: string;
    version: string;
    lifecycle: AlphaLifecycleStage;
    maturity: AlphaMaturityLevel;
    status: AlphaOperationalStatus;
    responsibility: string[];
    nonResponsibilities: string[];
    enabled: boolean;
  };
}

export interface IAlphaConfigurationService {
  getConfiguration(): Record<string, any>;
  updateConfiguration(updates: Partial<Record<string, any>>): {
    success: boolean;
    updatedConfig: Record<string, any>;
    timestamp: string;
  };
}

export interface IAlphaHealthService {
  getHealthStatus(): {
    operationalStatus: AlphaOperationalStatus;
    healthScore: number;
    lastChecked: string;
    checks: Record<string, boolean>;
  };
  checkOperationalStatus(): Promise<AlphaOperationalStatus>;
  setOperationalStatus(status: AlphaOperationalStatus): void;
}

export interface IAlphaPermissionService {
  checkPermission(permission: string, callerTier?: string): boolean;
  validateAuthorizedAction(action: string, callerId: string): {
    authorized: boolean;
    reason?: string;
  };
}

export interface IAlphaUpdateService {
  checkForUpdates(): Promise<{
    updateAvailable: boolean;
    currentVersion: string;
    latestVersion?: string;
    changelog?: string[];
  }>;
  applyUpdate(targetVersion: string): Promise<{
    success: boolean;
    appliedVersion: string;
    message: string;
  }>;
}

export interface IAlphaUpgradeService {
  planUpgrade(targetStage: AlphaLifecycleStage): {
    eligible: boolean;
    preflightChecks: string[];
    plannedStage: AlphaLifecycleStage;
    blockers: string[];
  };
  verifyUpgradeEligibility(): {
    eligible: boolean;
    blockerReasons: string[];
  };
  setLifecycleStage(stage: AlphaLifecycleStage): void;
  setMaturityLevel(maturity: AlphaMaturityLevel): void;
}

export interface IAlphaVerificationService {
  verifyModuleIntegrity(): {
    isValid: boolean;
    checksumMatches: boolean;
    dependenciesResolved: boolean;
    timestamp: string;
  };
  runSelfDiagnostics(): Promise<{
    passed: boolean;
    results: Array<{ test: string; status: 'PASS' | 'FAIL'; latencyMs: number; details?: string }>;
  }>;
}

export interface IAlphaBackupRecord {
  backupId: string;
  timestamp: string;
  checksum: string;
  stateSnapshot: Partial<M2AlphaState>;
  description?: string;
}

export interface IAlphaBackupService {
  createStateBackup(description?: string): IAlphaBackupRecord;
  listBackups(): Array<{ backupId: string; timestamp: string; checksum: string; description?: string }>;
}

export interface IAlphaRecoveryService {
  recoverFromBackup(backupId: string): Promise<{
    recovered: boolean;
    backupId: string;
    message: string;
  }>;
  safeModeReset(): {
    resetComplete: boolean;
    timestamp: string;
  };
}

export interface IAlphaExportPackage {
  packageId: string;
  formatVersion: '1.0';
  moduleIdentity: AlphaModuleIdentity;
  stateSnapshot: Partial<M2AlphaState>;
  exportedAt: string;
  checksumSha256: string;
}

export interface IAlphaExportPackageService {
  exportModulePackage(): IAlphaExportPackage;
  importModulePackage(pkg: IAlphaExportPackage): Promise<{
    imported: boolean;
    packageId: string;
    message: string;
  }>;
}

export interface IAlphaAuditService {
  getAuditHistory(limit?: number): AlphaCommandAuditRecord[];
  appendAuditRecord(record: Partial<AlphaCommandAuditRecord>): AlphaCommandAuditRecord;
  exportAuditLog(): string;
}

// ============================================================================
// 6-STAGE CENTRALIZED AUTHORIZATION PIPELINE
// AUTHENTICATION → AUTHORIZATION → COMMAND VALIDATION → EXECUTION → VERIFICATION → AUDIT
// ============================================================================

export type AlphaSecuredPipelineStage =
  | 'AUTHENTICATION'
  | 'AUTHORIZATION'
  | 'COMMAND_VALIDATION'
  | 'EXECUTION'
  | 'VERIFICATION'
  | 'AUDIT';

export interface AlphaSecuredPipelineRequest {
  callerId: string;
  callerRole?: string;
  callerAuthToken?: string;
  action: string;
  category: AlphaCommandCategory;
  riskLevel?: AlphaRiskLevel;
  payload: Record<string, any>;
  requiredPermission: string;
  minTier?: number;
}

export interface AlphaSecuredPipelineResult<T = any> {
  success: boolean;
  stageCompleted: AlphaSecuredPipelineStage;
  executionResult?: T;
  verificationPassed: boolean;
  auditId: string;
  errorMessage?: string;
  timestamp: string;
}

export type AlphaInteractionState =
  | 'IDLE'
  | 'LISTENING'
  | 'PROCESSING'
  | 'SPEAKING'
  | 'READING'
  | 'HEALING'
  | 'WAITING_CONFIRMATION'
  | 'EXECUTING'
  | 'ERROR'
  | 'OFFLINE';

export type AlphaVoiceGender = 'FEMALE' | 'MALE' | 'SYSTEM_DEFAULT';

export type AlphaLanguageCode = 'en-US' | 'ha-NG';

export type AlphaOnlineStatus = 'ONLINE_AI' | 'OFFLINE_AI' | 'LIMITED_OFFLINE';

export type AlphaResponseVerbosity = 'CONCISE' | 'DETAILED' | 'DEEP_REASONING';

export type AlphaCommandCategory =
  | 'NAVIGATION'
  | 'SEARCH'
  | 'OPEN_MODULE'
  | 'OPEN_SECTION'
  | 'PAGE_READING'
  | 'MEDIA_CONTROL'
  | 'STATUS'
  | 'HELP'
  | 'CRITICAL_HEALING'
  | 'TRANSLATION'
  | 'AUTOMATION_WORKFLOW'
  | 'LANGUAGE_SWITCH'
  | 'SETTINGS_CONTROL'
  | 'HIGH_RISK_COMMUNICATION'
  | 'SAFE_UI_ACTION'
  | 'CONVERSATION'
  | 'INFORMATION_REQUEST'
  | 'ANALYSIS'
  | 'BLOCKED_ACTION'
  | 'UNKNOWN';

export type AlphaRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface AlphaVoiceSettings {
  enabled: boolean;
  voiceURI: string | null;
  voiceName: string;
  lang: string;
  preferredGender: AlphaVoiceGender;
  volume: number; // 0.0 to 1.0
  rate: number; // 0.5 to 2.0 (default 1.0)
  pitch: number; // 0.5 to 2.0 (default 1.08 for soft youthful female tone)
  warmth: number; // 0.0 to 1.0 (warmth rating)
  expressiveness: number; // 0.0 to 1.0
  character: 'YOUTHFUL_SOFT_FEMALE' | 'PROFESSIONAL_GENTLE' | 'SYSTEM_DEFAULT';
  enableAudioVisualizer: boolean;
  speakingSpeedPreset: 'SLOW' | 'NORMAL' | 'FAST' | 'VERY_FAST' | 'CUSTOM';
}

export interface AlphaStartupWelcomeOption {
  id: string;
  label: string;
  category: 'PROFESSIONAL' | 'WARM' | 'SHORT' | 'PROFESSIONAL_PERSONAL' | 'FUTURISTIC' | 'FRIENDLY' | 'HAUSA_DEFAULT';
  text: string;
  hausaText?: string;
  isDefault?: boolean;
}

export interface AlphaStartupWelcomeSettings {
  enabled: boolean;
  selectedOptionId: string;
  playOncePerSession: boolean;
  hasPlayedThisSession: boolean;
  customGreeting?: string;
}

export interface AlphaVoiceRecognitionSettings {
  enabled: boolean;
  wakeWord: string; // Default "Alpha"
  requireWakeWord: boolean; // false for push-to-talk, true for continuous wake-word
  language: AlphaLanguageCode; // 'en-US' | 'ha-NG' | 'AUTO'
  continuous: boolean;
  interimResults: boolean;
  microphonePermission: 'prompt' | 'granted' | 'denied';
  confirmHighRiskCommands: boolean;
  noiseSuppression: boolean;
  echoCancellation: boolean;
  sensitivity: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface AlphaPageReaderState {
  status: 'IDLE' | 'READING' | 'PAUSED' | 'STOPPED';
  targetScope: 'FULL_PAGE' | 'ACTIVE_SECTION' | 'SELECTED_TEXT';
  currentText: string;
  cleanTextSanitized: string;
  currentIndex: number;
  totalLength: number;
  progressPercent: number;
  currentSentence: string;
  isReadingSecretsFiltered: boolean;
  readingSpeedMultiplier: number;
}

export interface AlphaPendingConfirmation {
  id: string;
  timestamp: string;
  commandRaw: string;
  interpretedCategory: AlphaCommandCategory;
  intentAction: string;
  targetModuleOrFunction: string;
  riskLevel: AlphaRiskLevel;
  spokenPrompt: string;
  displayMessage: string;
  payload?: Record<string, any>;
  expiresAt: number;
  isExecuting?: boolean;
}

export interface AlphaCommandAuditRecord {
  id: string;
  timestamp: string;
  commandRaw: string;
  wakeWordDetected: boolean;
  category: AlphaCommandCategory;
  intent: string;
  languageUsed: AlphaLanguageCode;
  permissionGranted: boolean;
  riskLevel: AlphaRiskLevel;
  confirmedByUser: boolean;
  executionStatus: 'SUCCESS' | 'FAILED' | 'BLOCKED' | 'CANCELLED' | 'PENDING_CONFIRMATION';
  spokenFeedback: string;
  routedSubsystem: string;
  errorMessage?: string;
}

export interface AlphaFloatingBarState {
  isOpen: boolean;
  isMinimized: boolean;
  isExpandedConsole: boolean;
  position: { x: number; y: number };
  size: { width: number; height: number };
  pinned: boolean;
  showWaveform: boolean;
  quickLanguageToggle: boolean;
}

export interface AlphaCapabilityRecord {
  capabilityId: string;
  name: string;
  version: string;
  category: string;
  permission: string;
  dependency: string;
  status: 'ACTIVE' | 'STANDBY' | 'DEGRADED';
  compatibility: 'STABLE' | 'ALPHA' | 'EXPERIMENTAL';
  description: string;
  enabled: boolean;
}

export interface AlphaChartInsight {
  title: string;
  summary: string;
  keyTrends: string[];
  recommendation: string;
  chartType?: string;
  analyzedAt?: string;
}

// ==========================================
// M2 ALPHA UNIVERSAL INTEGRATION LAYER TYPES
// ==========================================

export interface AlphaCapability {
  capabilityId: string;
  moduleId: string;
  functionId?: string;
  name: string;
  permission: string;
  dependency?: string;
  version: string;
  status: 'ACTIVE' | 'STANDBY' | 'DEGRADED';
  compatibility: 'STABLE' | 'ALPHA' | 'EXPERIMENTAL';
  description?: string;
  registrationState: 'VALIDATED' | 'PENDING' | 'REVOKED';
  isHighRisk?: boolean;
  requiresConfirmation?: boolean;
  actionHandler?: (params?: Record<string, any>) => Promise<any> | any;
}

export interface AlphaContext {
  moduleId: string;
  moduleName: string;
  sectionId?: string;
  sectionName?: string;
  subsectionId?: string;
  subsectionName?: string;
  pageId?: string;
  pageName?: string;
  featureId?: string;
  featureName?: string;
  functionId?: string;
  functionName?: string;
  currentTask?: string;
  currentState?: Record<string, any>;
  visibleContent?: string;
  availableCapabilities?: AlphaCapability[];
  permissions?: string[];
  timestamp: string;
}

export interface AlphaContextProvider {
  moduleId: string;
  getAlphaContext: () => AlphaContext;
  onAlphaAction?: (capabilityId: string, params?: Record<string, any>) => Promise<any>;
}

export interface AlphaContextState {
  activeSessionId: string;
  activeModuleTab: string;
  activeSectionName: string;
  currentUniversalContext?: AlphaContext;
  contextHistory?: AlphaContext[];
  activeMediaContext: {
    isPlaying: boolean;
    trackTitle?: string;
    artist?: string;
    mode?: string;
  } | null;
  activeReadingContext: {
    isReading: boolean;
    scope?: string;
    progress?: number;
  } | null;
  activeCriticalContext: {
    lastDiagnosedAt?: string;
    problemCount: number;
    activeDiagnosis?: string;
    triageInProgress: boolean;
    lastHealedComponent?: string;
    deepAdvice?: string;
  };
  activeChartAnalysis?: AlphaChartInsight | null;
  conversationMemory: Array<{
    id: string;
    role: 'USER' | 'ALPHA';
    text: string;
    displayText?: string;
    timestamp: string;
    intent?: string;
    language?: AlphaLanguageCode;
    chartInsight?: AlphaChartInsight;
    cannotHandleReason?: string;
    modelUsed?: string;
  }>;
  lastInteractionTime: number;
}

export interface AlphaWorkflowStep {
  stepIndex: number;
  action: string;
  target: string;
  label: string;
  spokenAnnounce: string;
  status: 'PENDING' | 'EXECUTING' | 'COMPLETED' | 'FAILED';
}

export interface AlphaWorkflowDefinition {
  id: string;
  name: string;
  spokenTrigger: string;
  hausaTrigger?: string;
  description: string;
  requiresConfirmation: boolean;
  steps: AlphaWorkflowStep[];
}

export interface AlphaCriticalIssuesVoiceSettings {
  enabled: boolean; // Toggles Alpha voice assistant inside Critical Issues module
  autoHealOnDiagnosis: boolean; // Automatically heal recoverable issues
  verbosity: AlphaResponseVerbosity;
  spokenLanguage: AlphaLanguageCode;
  lastDiagnosisAudio: string;
  deepThinkingEnabled: boolean;
}

export interface AlphaTranslationSession {
  sourceLanguage: 'en-US' | 'ha-NG';
  targetLanguage: 'en-US' | 'ha-NG';
  inputText: string;
  translatedText: string;
  status: 'IDLE' | 'TRANSLATING' | 'COMPLETED' | 'ERROR';
}

export interface AlphaFaultDiagnosticSuggestion {
  id: string;
  faultId: string;
  moduleCode: string;
  moduleName: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  titleHausa: string;
  rootCause: string;
  rootCauseHausa: string;
  suggestedAction: string;
  suggestedActionHausa: string;
  remediationSteps: string[];
  remediationStepsHausa: string[];
  autoRemediable: boolean;
  actionCode: string;
  targetTab: string;
  status: 'DETECTED' | 'HEALING' | 'RESOLVED' | 'IGNORED';
}

export interface AlphaSupervisorReport {
  timestamp: string;
  totalModulesSupervised: number;
  healthyModulesCount: number;
  faultedModulesCount: number;
  overallHealthScore: number; // 0-100%
  activeFaults: AlphaFaultDiagnosticSuggestion[];
  supervisorSummary: string;
  supervisorSummaryHausa: string;
  suggestedTopAction: string;
  suggestedTopActionHausa: string;
  lastSupervisorRun: number;
}

export interface M2AlphaState {
  moduleIdentity: AlphaModuleIdentity;
  moduleInfo: {
    id: string;
    name: string;
    spokenActivationName: string;
    version: string;
    lifecycle: AlphaLifecycleStage;
    maturity: AlphaMaturityLevel;
    status: AlphaOperationalStatus;
    responsibility: string[];
    nonResponsibilities: string[];
  };
  state: AlphaInteractionState;
  activeLanguage: AlphaLanguageCode;
  onlineAiStatus: AlphaOnlineStatus;
  responseVerbosity: AlphaResponseVerbosity;
  lastSpokenText: string;
  currentTranscript: string;
  isRecognizing: boolean;
  voiceSettings: AlphaVoiceSettings;
  startupWelcome: AlphaStartupWelcomeSettings;
  recognitionSettings: AlphaVoiceRecognitionSettings;
  pageReader: AlphaPageReaderState;
  pendingConfirmation: AlphaPendingConfirmation | null;
  floatingBar: AlphaFloatingBarState;
  auditLedger: AlphaCommandAuditRecord[];
  capabilities: AlphaCapabilityRecord[];
  context: AlphaContextState;
  criticalIssuesVoice: AlphaCriticalIssuesVoiceSettings;
  workflows: AlphaWorkflowDefinition[];
  translation: AlphaTranslationSession;
  supervisorReport?: AlphaSupervisorReport;
  isSpeechSynthesisSupported: boolean;
  isSpeechRecognitionSupported: boolean;
  availableVoices: Array<{
    id?: string;
    name: string;
    lang: string;
    voiceURI: string;
    gender?: AlphaVoiceGender;
    isDefault?: boolean;
  }>;
  audioLevels: number[]; // For live waveform
  errorMessage: string | null;
  lastChartInsight?: AlphaChartInsight | null;
  aiIntelligenceModel?: string;
  lastAiLatencyMs?: number;
  channelGateway: AlphaChannelGatewayState;
  memoryFoundation: AlphaMemoryFoundationState;
  knowledgeBase: AlphaKnowledgeBaseState;
  providersHealth: Record<string, AlphaProviderHealth>;
  selfHealingIncidents: AlphaSelfHealingIncident[];
  recentChatSessions: AlphaRecentChatSession[];
  activeChatSessionId: string;
  selectedAiModel: string;
  attachedFiles: AlphaAttachment[];
  activeToolsExecuting: string[];
  researchHistory?: AlphaResearchSession[];
  activeResearchSessionId?: string;
}

// ==========================================
// ALPHA UNIFIED SELF-HEALING ARCHITECTURE
// Safe Recovery Loop:
// DETECT → DIAGNOSE → PLAN → REPAIR → VERIFY → RECOVER/ROLLBACK → REPORT
// ==========================================

export type AlphaSelfHealingSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type AlphaSelfHealingStatus =
  | 'DETECTED'
  | 'DIAGNOSING'
  | 'PLANNED'
  | 'REPAIRING'
  | 'VERIFYING'
  | 'RECOVERED'
  | 'ROLLED_BACK'
  | 'ESCALATED_TO_CRASHED_CENTRE';

export type AlphaSelfHealingSource =
  | 'MODULE_CRASH'
  | 'SERVICE_FAULT'
  | 'API_FAILURE'
  | 'CONFIG_ERROR'
  | 'STATE_INCONSISTENCY'
  | 'MANUAL_TRIGGER';

export interface AlphaSelfHealingIncident {
  incidentId: string;
  source: AlphaSelfHealingSource;
  componentId: string;
  componentName: string;
  componentType: 'MODULE' | 'SERVICE' | 'API' | 'CONFIG' | 'FEATURE';
  severity: AlphaSelfHealingSeverity;
  status: AlphaSelfHealingStatus;
  detectedAt: string;
  errorMessage: string;
  stackTrace?: string;
  diagnosis?: {
    diagnosticId: string;
    probableCause: string;
    affectedDependencies: string[];
    riskLevel: 'SAFE' | 'CONTROLLED' | 'MANUAL_REQUIRED';
    confidence: number;
    recommendedActionTitle: string;
  };
  recoveryPlan?: {
    planId: string;
    actionType: 'RESTART_SERVICE' | 'PURGE_CORRUPT_CACHE' | 'RESET_STATE' | 'FALLBACK_CONNECTOR' | 'ROLLBACK_CHECKPOINT' | 'QUARANTINE';
    description: string;
    isSafeToAutoExecute: boolean;
    rollbackSnapshotId?: string;
  };
  executionResult?: {
    success: boolean;
    verificationDetails: string;
    executedAt: string;
    repairedBy: string;
    rollbackTriggered?: boolean;
  };
  repairAttempts: number;
  maxAttempts: number;
}

// ==========================================
// CHAT SESSIONS & MULTIMODAL ATTACHMENTS
// ==========================================

export interface AlphaAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  contentPreview?: string;
  analysisSummary?: string;
  uploadedAt: string;
}

export interface AlphaRecentChatSession {
  sessionId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  selectedModel: string;
}

export interface AlphaProjectAnalysisResult {
  analysisId: string;
  timestamp: string;
  totalFilesAnalyzed: number;
  architectureQualityScore: number;
  subsystemsDetected: string[];
  securityIntegrity: 'STABLE' | 'WARNING' | 'CRITICAL';
  recommendations: string[];
  summary: string;
}

export interface AlphaPackageAnalysisResult {
  packageId: string;
  packageName: string;
  version?: string;
  isValidStructure: boolean;
  checksumVerified: boolean;
  manifestDetected: boolean;
  detectedDependencies: string[];
  safetyRating: 'APPROVED' | 'REQUIRES_SUPER_ADMIN_REVIEW' | 'QUARANTINED';
  analysisSummary: string;
}

// ==========================================
// 1. OMNICHANNEL ADAPTER REGISTRY & UNIFIED MESSAGES
// ==========================================
export type AlphaChannelType =
  | 'WEBSITE'
  | 'WHATSAPP'
  | 'TELEGRAM'
  | 'MESSENGER'
  | 'INSTAGRAM'
  | 'X_TWITTER'
  | 'DISCORD'
  | 'YOUTUBE';

export interface UnifiedMessage {
  channel: AlphaChannelType;
  channelUserId: string;
  conversationId: string;
  messageId: string;
  messageType: 'TEXT' | 'AUDIO' | 'VOICE_NOTE' | 'COMMAND' | 'MEDIA_METADATA';
  text: string;
  media?: {
    type: 'IMAGE' | 'AUDIO' | 'VIDEO' | 'DOCUMENT';
    url?: string;
    mimeType?: string;
  };
  audio?: {
    durationMs?: number;
    encoding?: string;
    sampleRate?: number;
  };
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface UnifiedResponse {
  conversationId: string;
  channel: AlphaChannelType;
  text: string;
  audio?: {
    ttsGenerated: boolean;
    audioUrl?: string;
    spokenText?: string;
  };
  attachments?: Array<{
    type: string;
    url: string;
    label?: string;
  }>;
  actions?: Array<{
    actionType: string;
    targetTab?: string;
    status: 'EXECUTED' | 'PROPOSED' | 'BLOCKED';
  }>;
  metadata?: {
    latencyMs?: number;
    intentIdentified?: string;
    riskEvaluated?: AlphaRiskLevel;
    modelUsed?: string;
  };
}

export interface AlphaChannelAdapterRecord {
  channelId: string;
  channelType: AlphaChannelType;
  name: string;
  icon?: string;
  status: 'CONNECTED' | 'STANDBY' | 'AUTHENTICATED' | 'DISABLED' | 'RATE_LIMITED';
  webhookConfigured: boolean;
  officialApiVersion: string;
  inboundCount: number;
  outboundCount: number;
  latencyMs?: number;
  lastActiveTimestamp?: string;
  rateLimitRemaining?: number;
  safetyBoundaryActive: boolean; // Must always be true to prevent token leak
  supportedMessageTypes: string[];
}

export interface AlphaChannelGatewayState {
  enabled: boolean;
  adapters: AlphaChannelAdapterRecord[];
  activeSessionsCount: number;
  totalMessagesProcessed: number;
  lastDispatchedAt?: string;
}

// ==========================================
// 2. CONTROLLED MEMORY FOUNDATION
// ==========================================
export type AlphaMemoryType =
  | 'SESSION'
  | 'SHORT_TERM'
  | 'CONTROLLED_LONG_TERM'
  | 'USER_PREFERENCES'
  | 'PROJECT_KNOWLEDGE';

export interface AlphaMemoryRecord {
  id: string;
  type: AlphaMemoryType;
  key: string;
  value: string;
  relevanceScore: number; // 0.0 - 1.0
  createdAt: string;
  expiresAt?: number; // timestamp in ms, undefined if permanent
  isSensitiveScrubbed: boolean;
  sourceContext?: string;
}

export interface AlphaMemoryFoundationState {
  totalRecords: number;
  sessionMemoryCount: number;
  shortTermCount: number;
  longTermCount: number;
  preferencesCount: number;
  lastScrubbedAt: string;
  isPasswordStorageBlocked: boolean; // Hardcoded true
  records: AlphaMemoryRecord[];
}

// ==========================================
// 3. KNOWLEDGE BASE & RETRIEVAL LAYER
// ==========================================
export interface AlphaKnowledgeDocument {
  docId: string;
  title: string;
  category: 'M2_ARCHITECTURE' | 'MODULE_DOCS' | 'APPROVED_DOCS' | 'SECURITY_RULES' | 'CRITICAL_HEALING';
  summary: string;
  content: string;
  tags: string[];
  lastUpdated: string;
  isOfficialM2Doc: boolean;
}

export interface AlphaKnowledgeSearchResult {
  doc: AlphaKnowledgeDocument;
  matchScore: number;
  relevantSnippet: string;
}

export interface AlphaKnowledgeBaseState {
  totalDocuments: number;
  categories: string[];
  documents: AlphaKnowledgeDocument[];
  lastQueriedAt?: string;
}

// ==========================================
// 4. PROVIDER ABSTRACTION INTERFACES
// ==========================================
export interface AlphaProviderHealth {
  providerId: string;
  providerType: 'AI' | 'SPEECH_RECOGNITION' | 'TTS' | 'TRANSLATION' | 'KNOWLEDGE';
  name: string;
  status: 'ONLINE' | 'STANDBY' | 'DEGRADED' | 'OFFLINE';
  isLocalFallback: boolean;
  latencyMs: number;
  lastChecked: string;
}

export interface IAlphaAiProvider {
  providerId: string;
  generateResponse: (prompt: string, context?: any) => Promise<string>;
  analyzeIntent: (userInput: string) => Promise<{ intent: string; category: AlphaCommandCategory; risk: AlphaRiskLevel }>;
}

export interface IAlphaSpeechProvider {
  providerId: string;
  startRecognition: (lang: string, onResult: (text: string, isFinal: boolean) => void) => void;
  stopRecognition: () => void;
}

export interface IAlphaTtsProvider {
  providerId: string;
  speak: (text: string, options: AlphaVoiceSettings) => Promise<void>;
  stop: () => void;
}

export interface IAlphaTranslationProvider {
  providerId: string;
  translate: (text: string, fromLang: string, toLang: string) => Promise<string>;
}

export interface IAlphaKnowledgeProvider {
  providerId: string;
  searchKnowledge: (query: string) => Promise<AlphaKnowledgeSearchResult[]>;
}

// ==========================================
// 5. GLOBAL INTELLIGENCE & DEEP RESEARCH ORCHESTRATION
// ==========================================

export type AlphaEvidenceCategory = 'VERIFIED_FACT' | 'REPORTED_CLAIM' | 'UNCERTAIN_INFERENCE';

export interface AlphaExtractedEvidence {
  id: string;
  statement: string;
  category: AlphaEvidenceCategory;
  sourceUri: string;
  sourceTitle: string;
  sourceType: string;
  confidence: number;
  provenanceHash?: string;
  evidencePointer?: {
    excerpt: string;
    startOffset?: number;
    endOffset?: number;
  };
  verificationStatus: string;
}

export interface AlphaCrossSourceComparison {
  aspect: string;
  sourcesCompared: Array<{
    sourceTitle: string;
    sourceUri: string;
    claim: string;
    category: AlphaEvidenceCategory;
  }>;
  consensus: 'UNANIMOUS' | 'MAJORITY' | 'CONFLICTING' | 'SINGLE_SOURCE';
  synthesis: string;
}

export interface AlphaResearchOptions {
  includeKnowledgeBase?: boolean;
  includeBrowser?: boolean;
  includeProjectCode?: boolean;
  includeNotes?: boolean;
  requireVerifiedOnly?: boolean;
  maxSources?: number;
  actor?: string;
}

export interface AlphaResearchSession {
  sessionId: string;
  query: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'PAUSED' | 'FAILED';
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
  currentStage: 'DISCOVERY' | 'INGESTION' | 'EVALUATION' | 'SYNTHESIS' | 'REPORT_READY';
  checkpoints: Array<{
    stage: string;
    timestamp: string;
    detail: string;
  }>;
  options: AlphaResearchOptions;
  sourcesConsulted: Array<{
    sourceTitle: string;
    sourceUri: string;
    sourceType: string;
    trustLevel: string;
    accessedAt: string;
    authorized: boolean;
  }>;
  evidence: AlphaExtractedEvidence[];
  comparisons: AlphaCrossSourceComparison[];
  verifiedFacts: string[];
  reportedClaims: string[];
  uncertainties: string[];
  executiveSummary: string;
  reportId?: string;
  durationMs: number;
  error?: string;
}


