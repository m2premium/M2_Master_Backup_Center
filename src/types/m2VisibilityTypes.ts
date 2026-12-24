// src/types/m2VisibilityTypes.ts
// Authoritative M2 Visibility Engine & Capability Types
// Upgraded to Global Module Visibility System V1.0 (8-Tier Hierarchical Control)

export type M2CardActionCapability =
  | 'OPEN'
  | 'SHARE'
  | 'UPDATE'
  | 'BACKUP'
  | 'RESTORE'
  | 'DELETE_APP';

export type M2UninstallFlowState =
  | 'IDLE'
  | 'CHECKING_PROTECTION'
  | 'STEP1_BACKUP_REQUIRED'
  | 'CREATING_BACKUP'
  | 'VERIFYING_BACKUP'
  | 'BACKUP_FAILED'
  | 'STEP2_BACKUP_VERIFIED'
  | 'STEP3_UNINSTALLING'
  | 'STEP4_VERIFYING_REMOVAL'
  | 'SUCCESS'
  | 'FAILED'
  | 'CANCELLED'
  | 'CONFIRMING'
  | 'DELETING';

export interface M2AppUninstallBackup {
  backupId: string;
  packageName?: string;
  filename?: string;
  backupType?: string;
  appId: string;
  appName: string;
  version: string;
  environment: string;
  createdAt: string;
  backupLocation: string;
  sizeBytes: number;
  sizeFormatted: string;
  storageReclaimBytes: number;
  storageReclaimFormatted: string;
  dataManifest: {
    appConfiguration: boolean;
    appData: boolean;
    appMetadata: boolean;
    appIdentity: boolean;
    appSettings: boolean;
    appSpecificDatabaseRecords: boolean;
    appSpecificStorage: boolean;
    appSpecificPermissions: boolean;
    appSpecificRegistryMetadata: boolean;
    appSpecificRecoveryInfo: boolean;
  };
  checksum: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'FAILED';
  verificationDetails?: {
    backupExists: boolean;
    backupIsReadable: boolean;
    appIdMatch: boolean;
    versionMatch: boolean;
    requiredDataPresent: boolean;
    integrityValid: boolean;
    recoverable: boolean;
    locationConfirmed: boolean;
    verifiedAt: string;
  };
  failureReason?: string;
  failedComponent?: string;
  recoveryAction?: string;
  uninstallEventId?: string;
  payloadSnapshot?: any;
}

export interface M2UninstallStorageReport {
  storageBefore: string;
  storageReclaimed: string;
  storageRemaining: string;
  orphanedResourcesCleaned: number;
  cleanedItems: string[];
}

export interface M2PostUninstallVerification {
  verified: boolean;
  appsListRemoved: boolean;
  applicationRegistryRemoved: boolean;
  liveModuleRegistryRemoved: boolean;
  appRouteDisabled: boolean;
  navEntryRemoved: boolean;
  runtimeStopped: boolean;
  storagePurged: boolean;
  cacheCleared: boolean;
  credentialsRevoked: boolean;
  servicesStopped: boolean;
  listenersRemoved: boolean;
  orphanedReferencesCleaned: boolean;
  verifiedAt: string;
}

export interface M2UninstallAuditRecord {
  auditId: string;
  action: 'UNINSTALL_APP';
  appId: string;
  appName: string;
  version: string;
  timestamp: string;
  backupId: string;
  backupVerificationResult: 'VERIFIED' | 'FAILED';
  dependencyResult: 'PASSED' | 'FAILED';
  uninstallResult: 'SUCCESS' | 'FAILED';
  storageReclaimed: string;
  cleanupResult: string[];
  finalVerificationResult: 'VERIFIED' | 'FAILED';
}

// 8-Tier Global Visibility Hierarchy
export type M2VisibilityLevel =
  | 'MODULE'
  | 'NAVBAR'
  | 'SECTION'
  | 'ENGINE'
  | 'FUNCTION'
  | 'CARD_PANEL'
  | 'ACTION_CONTROL'
  | 'CHILD_COMPONENT';

export interface M2ModuleVisibilityConfig {
  moduleVisible: boolean; // Level 1: Module level (default: true)
  navbarVisible: boolean; // Level 2: Nav Bar level (default: true)
  sections: Record<string, boolean>; // Level 3: Section level (sectionId -> visible)
  engines: Record<string, boolean>; // Level 4: Engine level (engineId -> visible)
  functions: Record<string, boolean>; // Level 5: Function level (functionId -> visible)
  cards: Record<string, boolean>; // Level 6: Card/panel level (cardId -> visible)
  actions: Record<string, boolean>; // Level 7: Action/control level (actionId -> visible)
  childComponents: Record<string, boolean>; // Level 8: Child component level (childId -> visible)
  overrideInheritance: Record<string, boolean>; // Explicit overrides defeating parent hidden state
}

export interface M2VisibilityQueryContext {
  moduleId: string;
  level: M2VisibilityLevel;
  targetId?: string; // specific sectionId, engineId, functionId, cardId, actionId, or childId
  parentSectionId?: string;
  parentEngineId?: string;
}

export interface M2VisibilityEvaluation {
  visible: boolean;
  inherited: boolean;
  inheritedFrom?: M2VisibilityLevel;
  overridden: boolean;
  reason: string;
}

export interface M2IdentityMigrationRecord {
  migrationId: string;
  timestamp: string;
  operator: string;
  fromId: string;
  toId: string;
  fromName: string;
  toName: string;
  fromRoute: string;
  toRoute: string;
  affectedLocations: string[];
  referenceValidation: 'PASSED' | 'WARNING' | 'FAILED';
  snapshotId: string;
  rollbackAvailable: boolean;
  notes?: string;
}

export interface M2CapabilityConfig {
  id: M2CardActionCapability;
  label: string;
  description: string;
  dangerLevel: 'SAFE' | 'WARN' | 'DESTRUCTIVE';
  requiresConfirmation: boolean;
  defaultVisibility: boolean;
  iconName: string;
}

export interface M2AppEligibilityResult {
  capability: M2CardActionCapability;
  appId: string;
  appName: string;
  eligible: boolean;
  visible: boolean;
  isProtected: boolean;
  reasonCode?: 
    | 'ELIGIBLE'
    | 'PROTECTED_SYSTEM_APP'
    | 'PROTECTED_GOVERNANCE_RULE'
    | 'OS_REMOVAL_NOT_PERMITTED'
    | 'CORE_KERNEL_MODULE'
    | 'ACTIVE_DEPENDENCY_BLOCK'
    | 'ALREADY_DELETED'
    | 'OPERATION_IN_PROGRESS';
  reasonMessage?: string;
}

export interface M2AppUninstallResult {
  success: boolean;
  appId: string;
  appName: string;
  packageIdentity?: string;
  message: string;
  error?: string;
  cleanedArtifacts?: string[];
  auditId?: string;
  timestamp: string;
}

export interface M2VisibilityAuditLog {
  id: string;
  timestamp: string;
  capability?: M2CardActionCapability;
  level?: M2VisibilityLevel;
  appId: string;
  appName: string;
  fromState?: M2UninstallFlowState;
  toState?: M2UninstallFlowState;
  actor: string;
  details: string;
  success?: boolean;
}

export interface M2VisibilityEngineState {
  flowState: M2UninstallFlowState;
  activeAppId: string | null;
  activeApp: any | null;
  activeCapability: M2CardActionCapability | null;
  errorMessage: string | null;
  statusMessage: string | null;
  inProgressAppIds: string[];
  activeBackup: M2AppUninstallBackup | null;
  storageReport: M2UninstallStorageReport | null;
  verificationReport: M2PostUninstallVerification | null;
  // Global 8-tier visibility configs per module (moduleId -> config)
  moduleConfigs: Record<string, M2ModuleVisibilityConfig>;
  // Universal UI Cleanliness Policy State (CMD 7)
  cleanlinessPolicy?: M2UiCleanlinessPolicy;
}

// ============================================================================
// CMD 7: M2 UI CLEANER & UNIVERSAL UI GOVERNANCE TYPES
// ============================================================================

export type M2UiCleanerProfile = 'CLEAN_NORMAL' | 'DIAGNOSTIC_ADVANCED' | 'DEVELOPER';

export type M2ScreenBreakpoint = 'mobile' | 'tablet' | 'desktop' | 'ultrawide';
export type M2DisplayDensity = 'compact' | 'standard' | 'spacious';
export type M2ScreenOrientation = 'portrait' | 'landscape';

export interface M2ScreenAdaptationState {
  width: number;
  height: number;
  breakpoint: M2ScreenBreakpoint;
  density: M2DisplayDensity;
  orientation: M2ScreenOrientation;
  isTouchDevice: boolean;
  pixelRatio: number;
  safeAreaInsets: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  autoAdaptedAt: string;
}

export interface M2ModulePolicyOverride {
  hideInternalExecutionSteps?: boolean;
  hideInternalWorkflowStages?: boolean;
  hideTechnicalMetadata?: boolean;
  hideRedundantCards?: boolean;
  hideRawDiagnosticLogs?: boolean;
  isExemptTechnicalTool?: boolean;
  hideDeveloperTools?: boolean;
}

export interface M2UiCleanlinessPolicy {
  policyVersion: string; // e.g. "3.0.0-ENTERPRISE"
  activeProfile: M2UiCleanerProfile;
  developerModeAuthorized: boolean;
  hideDeveloperTools: boolean;
  hideDeviceResolutionSelectors: boolean;
  hideScreenOrientationControls: boolean;
  hideZoomAdjustmentControls: boolean;
  hideDiagnosticOverlays: boolean;
  hideRawTelemetry: boolean;
  autoScreenAdaptationEnabled: boolean;
  hideInternalExecutionSteps: boolean;
  hideInternalWorkflowStages: boolean;
  hideTechnicalMetadata: boolean;
  hideRedundantCards: boolean;
  hideRawDiagnosticLogs: boolean;
  preserveActionableErrors: boolean;
  preserveSecurityWarnings: boolean;
  preserveUserControls: boolean;
  allowEducationalStepLists: boolean;
  moduleOverrides: Record<string, M2ModulePolicyOverride>;
  lastUpdatedAt: string;
}

export type M2ElementSemanticType =
  | 'EXECUTION_STEP'
  | 'WORKFLOW_STAGE'
  | 'TECHNICAL_METADATA'
  | 'INTERNAL_LOG'
  | 'DEVELOPER_CONTROL'
  | 'DEVICE_ADJUSTMENT'
  | 'DIAGNOSTIC_OVERLAY'
  | 'RAW_TELEMETRY'
  | 'EDUCATIONAL_TUTORIAL'
  | 'USER_CHECKLIST'
  | 'ACTIONABLE_RESULT'
  | 'SECURITY_WARNING'
  | 'REDUNDANT_CARD'
  | 'UNKNOWN';

export interface M2ElementContext {
  moduleId: string;
  elementId?: string;
  semanticType: M2ElementSemanticType;
  userFacing?: boolean;
  isEducational?: boolean;
  detailText?: string;
}

export interface M2ModuleCleanlinessAudit {
  moduleId: string;
  moduleName: string;
  status: 'COMPLIANT' | 'NEEDS_CLEANING' | 'EXEMPT_TECHNICAL_TOOL';
  internalWorkflowsCount: number;
  activePolicyProfile: string;
  lastInspectedAt: string;
  notes?: string;
}

export interface M2ModuleIntegrationValidationResult {
  valid: boolean;
  moduleId: string;
  violations: string[];
  warnings: string[];
  recommendation?: string;
}

export interface M2VisibilityModuleContract {
  moduleId: string;
  visibilityCompliant: boolean;
  internalWorkflowsExposedInNormalUi: boolean;
  registeredWithAdvancedDiscovery: boolean;
  actionableErrorsPreserved: boolean;
  securityWarningsPreserved: boolean;
  diagnosticsPath?: string;
}

export interface M2UiCleanerCapability {
  readonly version: string;
  getPolicy(): M2UiCleanlinessPolicy;
  updatePolicy(updates: Partial<M2UiCleanlinessPolicy>): void;
  resetPolicy(): void;
  setProfile(profile: M2UiCleanerProfile): void;
  isDeveloperMode(): boolean;
  setDeveloperMode(enabled: boolean): void;
  canViewTechnicalControls(session?: any): boolean;
  shouldShowDeveloperControls(context?: M2ElementContext | string, moduleId?: string): boolean;
  shouldShowDeviceResolutionControls(): boolean;
  shouldShowOrientationControls(): boolean;
  shouldShowZoomControls(): boolean;
  shouldShowDiagnosticOverlays(): boolean;
  shouldShowRawTelemetry(): boolean;
  getScreenAdaptationState(): M2ScreenAdaptationState;
  updateScreenAdaptation(metrics: Partial<M2ScreenAdaptationState>): void;
  shouldShowExecutionStep(context: M2ElementContext | string, moduleId?: string): boolean;
  shouldShowTechnicalMetadata(context: M2ElementContext | string, moduleId?: string): boolean;
  shouldShowInternalLogs(context: M2ElementContext | string, moduleId?: string): boolean;
  shouldShowCard(moduleId: string, cardId: string, isInternal?: boolean): boolean;
  shouldShowSection(moduleId: string, sectionId: string, isInternal?: boolean): boolean;
  formatUserStatus(internalStatus: string, context?: string): { label: string; tone: 'normal' | 'progress' | 'success' | 'warning' | 'error' };
  getCleanProgress(currentStep: number, totalSteps: number, stageName?: string): { percent: number; label: string };
  validateModuleIntegration(module: any): M2ModuleIntegrationValidationResult;
  getRegisteredModulesAudit(): M2ModuleCleanlinessAudit[];
}


