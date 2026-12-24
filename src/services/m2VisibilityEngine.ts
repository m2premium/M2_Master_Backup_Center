// src/services/m2VisibilityEngine.ts
// Authoritative M2 Visibility Engine & Action Capability Controller
// Governs action visibility, eligibility evaluation, confirmation flows, and UI state.
// Principle:
// Visibility Engine decides: "Should DELETE_APP be visible and available?"
// App Management/System Service decides: "How is the application actually uninstalled?"

import {
  M2CardActionCapability,
  M2CapabilityConfig,
  M2AppEligibilityResult,
  M2UninstallFlowState,
  M2VisibilityEngineState,
  M2VisibilityAuditLog,
  M2AppUninstallResult,
  M2VisibilityLevel,
  M2ModuleVisibilityConfig,
  M2VisibilityQueryContext,
  M2VisibilityEvaluation,
  M2UiCleanlinessPolicy,
  M2UiCleanerProfile,
  M2ElementContext,
  M2ElementSemanticType,
  M2ModuleCleanlinessAudit,
  M2ModuleIntegrationValidationResult,
  M2VisibilityModuleContract,
  M2UiCleanerCapability,
  M2ScreenAdaptationState,
  M2ScreenBreakpoint,
  M2DisplayDensity,
  M2ScreenOrientation,
} from '../types/m2VisibilityTypes';
import { m2AppManagementService } from './m2AppManagementService';
import { m2AuthoritativeModuleRegistryService } from './m2AuthoritativeModuleRegistryService';

const VISIBILITY_STORAGE_KEY = 'm2_global_module_visibility_matrix_v1';
const UI_CLEANER_STORAGE_KEY = 'm2_ui_cleanliness_policy_v3_0';

export const DEFAULT_SCREEN_ADAPTATION_STATE: M2ScreenAdaptationState = {
  width: typeof window !== 'undefined' ? window.innerWidth : 1280,
  height: typeof window !== 'undefined' ? window.innerHeight : 800,
  breakpoint: 'desktop',
  density: 'standard',
  orientation: 'landscape',
  isTouchDevice: false,
  pixelRatio: 1,
  safeAreaInsets: { top: 0, right: 0, bottom: 0, left: 0 },
  autoAdaptedAt: new Date().toISOString(),
};

export const DEFAULT_UI_CLEANLINESS_POLICY: M2UiCleanlinessPolicy = {
  policyVersion: '3.0.0-ENTERPRISE',
  activeProfile: 'CLEAN_NORMAL',
  developerModeAuthorized: false,
  hideDeveloperTools: true,
  hideDeviceResolutionSelectors: true,
  hideScreenOrientationControls: true,
  hideZoomAdjustmentControls: true,
  hideDiagnosticOverlays: true,
  hideRawTelemetry: true,
  autoScreenAdaptationEnabled: true,
  hideInternalExecutionSteps: true,
  hideInternalWorkflowStages: true,
  hideTechnicalMetadata: true,
  hideRedundantCards: true,
  hideRawDiagnosticLogs: true,
  preserveActionableErrors: true,
  preserveSecurityWarnings: true,
  preserveUserControls: true,
  allowEducationalStepLists: true,
  moduleOverrides: {
    'MOD-ADVANCED-SYSTEM': {
      hideInternalExecutionSteps: false,
      hideTechnicalMetadata: false,
      hideRawDiagnosticLogs: false,
      isExemptTechnicalTool: true,
      hideDeveloperTools: false,
    },
    'MOD-CRASHED-CENTRE': {
      hideInternalExecutionSteps: false,
      hideTechnicalMetadata: false,
      hideRawDiagnosticLogs: false,
      isExemptTechnicalTool: true,
      hideDeveloperTools: false,
    },
  },
  lastUpdatedAt: '2026-11-01T00:00:00.000Z',
};

export const createDefaultModuleConfig = (): M2ModuleVisibilityConfig => ({
  moduleVisible: true,
  navbarVisible: true,
  sections: {},
  engines: {},
  functions: {},
  cards: {},
  actions: {},
  childComponents: {},
  overrideInheritance: {},
});

// Authoritative Protected System App Identifiers that can NEVER be deleted
export const PROTECTED_SYSTEM_APP_IDENTIFIERS: string[] = [
  'APP-001', // M2 Core Enterprise ERP
  'MOD-DASH', // Central Dashboard
  'MOD-CVE', // Command Visibility Engine
  'MOD-SEC', // Cybersecurity
  'MOD-AUTH', // Pre-Boot Authenticator & Identity Gate
  'KM-001', // Core Micro-Kernel
  'KM-002', // Kernel Event Bus
  'KM-003', // Enterprise Error Manager
  'KM-004', // State Machine Engine
  'PBF-001', // Platform Environments Foundation
  'PBF-002', // Platform Workspaces Foundation
  'GVR-001', // Governing Constitution
];

// Configuration-driven Action Capabilities (Requirement 19)
export const AUTHORITATIVE_CAPABILITY_REGISTRY: Record<
  M2CardActionCapability,
  M2CapabilityConfig
> = {
  OPEN: {
    id: 'OPEN',
    label: 'Open',
    description: 'Launch application in authoritative viewport workspace',
    dangerLevel: 'SAFE',
    requiresConfirmation: false,
    defaultVisibility: true,
    iconName: 'Play',
  },
  SHARE: {
    id: 'SHARE',
    label: 'Share',
    description: 'Generate secure cryptographically signed share link or package manifest',
    dangerLevel: 'SAFE',
    requiresConfirmation: false,
    defaultVisibility: true,
    iconName: 'Share2',
  },
  UPDATE: {
    id: 'UPDATE',
    label: 'Update',
    description: 'In-place update while preserving immutable architecture snapshots',
    dangerLevel: 'SAFE',
    requiresConfirmation: false,
    defaultVisibility: true,
    iconName: 'RefreshCw',
  },
  BACKUP: {
    id: 'BACKUP',
    label: 'Backup ZIP',
    description: 'Export and download complete backup ZIP archive',
    dangerLevel: 'SAFE',
    requiresConfirmation: false,
    defaultVisibility: true,
    iconName: 'Archive',
  },
  RESTORE: {
    id: 'RESTORE',
    label: 'Restore',
    description: 'Rollback application state to previous verified checkpoint',
    dangerLevel: 'WARN',
    requiresConfirmation: true,
    defaultVisibility: true,
    iconName: 'History',
  },
  DELETE_APP: {
    id: 'DELETE_APP',
    label: 'Uninstall App',
    description: 'Completely uninstall all code, components, and stored data for this application',
    dangerLevel: 'DESTRUCTIVE',
    requiresConfirmation: true,
    defaultVisibility: false, // Calculated strictly via eligibility rules
    iconName: 'Trash2',
  },
};

class M2VisibilityEngine {
  private static instance: M2VisibilityEngine;
  private state: M2VisibilityEngineState = {
    flowState: 'IDLE',
    activeAppId: null,
    activeApp: null,
    activeCapability: null,
    errorMessage: null,
    statusMessage: null,
    inProgressAppIds: [],
    activeBackup: null,
    storageReport: null,
    verificationReport: null,
    moduleConfigs: {},
    cleanlinessPolicy: { ...DEFAULT_UI_CLEANLINESS_POLICY },
  };

  private cleanlinessPolicy: M2UiCleanlinessPolicy = { ...DEFAULT_UI_CLEANLINESS_POLICY };
  private screenAdaptation: M2ScreenAdaptationState = { ...DEFAULT_SCREEN_ADAPTATION_STATE };
  private auditLogs: M2VisibilityAuditLog[] = [];
  private subscribers: Array<(state: M2VisibilityEngineState) => void> = [];
  private screenAdaptationListeners: Array<(state: M2ScreenAdaptationState) => void> = [];

  /**
   * M2 UI Cleaner Internal Capability (CMD 7 & CMD 8)
   * Governed authoritatively under M2VisibilityEngine
   */
  public readonly uiCleaner: M2UiCleanerCapability = {
    version: '3.0.0-ENTERPRISE',
    getPolicy: () => this.getUiCleanlinessPolicy(),
    updatePolicy: (updates) => this.updateUiCleanlinessPolicy(updates),
    resetPolicy: () => this.resetUiCleanlinessPolicy(),
    setProfile: (profile) => this.setUiCleanerProfile(profile),
    isDeveloperMode: () => this.isDeveloperMode(),
    setDeveloperMode: (enabled) => this.setDeveloperMode(enabled),
    canViewTechnicalControls: (session) => this.canViewTechnicalControls(session),
    shouldShowDeveloperControls: (ctx, modId) => this.shouldShowDeveloperControls(ctx, modId),
    shouldShowDeviceResolutionControls: () => this.shouldShowDeviceResolutionControls(),
    shouldShowOrientationControls: () => this.shouldShowOrientationControls(),
    shouldShowZoomControls: () => this.shouldShowZoomControls(),
    shouldShowDiagnosticOverlays: () => this.shouldShowDiagnosticOverlays(),
    shouldShowRawTelemetry: () => this.shouldShowRawTelemetry(),
    getScreenAdaptationState: () => this.getScreenAdaptationState(),
    updateScreenAdaptation: (metrics) => this.updateScreenAdaptation(metrics),
    shouldShowExecutionStep: (ctx, modId) => this.shouldShowExecutionStep(ctx, modId),
    shouldShowTechnicalMetadata: (ctx, modId) => this.shouldShowTechnicalMetadata(ctx, modId),
    shouldShowInternalLogs: (ctx, modId) => this.shouldShowInternalLogs(ctx, modId),
    shouldShowCard: (modId, cardId, isInternal) => this.shouldShowCard(modId, cardId, isInternal),
    shouldShowSection: (modId, sectionId, isInternal) => this.shouldShowSection(modId, sectionId, isInternal),
    formatUserStatus: (status, ctx) => this.formatUserStatus(status, ctx),
    getCleanProgress: (curr, total, name) => this.getCleanProgress(curr, total, name),
    validateModuleIntegration: (mod) => this.validateModuleVisibilityContract(mod),
    getRegisteredModulesAudit: () => this.getModuleCleanlinessAudit(),
  };

  private constructor() {
    this.loadVisibilityConfigs();
    this.loadUiCleanlinessPolicy();
    this.setupAppManagementSync();
  }

  private loadUiCleanlinessPolicy() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(UI_CLEANER_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          this.cleanlinessPolicy = {
            ...DEFAULT_UI_CLEANLINESS_POLICY,
            ...parsed,
            moduleOverrides: {
              ...DEFAULT_UI_CLEANLINESS_POLICY.moduleOverrides,
              ...(parsed.moduleOverrides || {}),
            },
            policyVersion: '3.0.0-ENTERPRISE',
          };
        }
      }
    } catch {
      this.cleanlinessPolicy = { ...DEFAULT_UI_CLEANLINESS_POLICY };
    }
    this.state.cleanlinessPolicy = this.cleanlinessPolicy;
  }

  private saveUiCleanlinessPolicy() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(UI_CLEANER_STORAGE_KEY, JSON.stringify(this.cleanlinessPolicy));
      }
    } catch {
      // Fallback
    }
  }

  private loadVisibilityConfigs() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(VISIBILITY_STORAGE_KEY);
        if (stored) {
          this.state.moduleConfigs = JSON.parse(stored);
        }
      }
    } catch {
      // Fallback to empty configs
    }
  }

  private saveVisibilityConfigs() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(VISIBILITY_STORAGE_KEY, JSON.stringify(this.state.moduleConfigs));
      }
    } catch {
      // Fallback
    }
  }

  public recordAuditLog(level: M2VisibilityLevel, moduleId: string, details: string) {
    const log: M2VisibilityAuditLog = {
      id: `VAL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      level,
      appId: moduleId,
      appName: m2AuthoritativeModuleRegistryService.getModuleById(moduleId)?.name || moduleId,
      actor: 'Super Admin',
      details,
      success: true,
    };
    this.auditLogs.unshift(log);
    if (this.auditLogs.length > 300) {
      this.auditLogs.pop();
    }
  }

  public static getInstance(): M2VisibilityEngine {
    if (!M2VisibilityEngine.instance) {
      M2VisibilityEngine.instance = new M2VisibilityEngine();
    }
    return M2VisibilityEngine.instance;
  }

  public getState(): M2VisibilityEngineState {
    return { ...this.state };
  }

  public getAuditLogs(): M2VisibilityAuditLog[] {
    return [...this.auditLogs];
  }

  public subscribe(fn: (state: M2VisibilityEngineState) => void): () => void {
    this.subscribers.push(fn);
    fn(this.getState());
    return () => {
      this.subscribers = this.subscribers.filter((s) => s !== fn);
    };
  }

  private notify(): void {
    const currentState = this.getState();
    this.subscribers.forEach((fn) => {
      try {
        fn(currentState);
      } catch (err) {
        console.error('[M2VisibilityEngine] Subscriber callback error:', err);
      }
    });
  }

  /**
   * Keep Visibility Engine state in sync with App Management service
   */
  private setupAppManagementSync(): void {
    m2AppManagementService.subscribe(() => {
      // Sync in-progress list
      if (typeof window !== 'undefined') {
        this.notify();
      }
    });
  }

  /**
   * Log state transitions (Requirement 20)
   */
  private recordTransition(
    toState: M2UninstallFlowState,
    capability: M2CardActionCapability,
    appId: string,
    appName: string,
    details: string,
    actor: string = 'Super Admin',
    success?: boolean
  ): void {
    const fromState = this.state.flowState;
    const log: M2VisibilityAuditLog = {
      id: `VAL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      capability,
      appId,
      appName,
      fromState,
      toState,
      actor,
      details,
      success,
    };
    this.auditLogs.unshift(log);
    if (this.auditLogs.length > 200) {
      this.auditLogs.pop();
    }
  }

  /**
   * Evaluates whether an application card is eligible to expose a capability.
   * Requirement 3 & 4: Application cards must expose "Delete App" only when
   * the application is actually removable/uninstallable, and never for protected/system applications.
   */
  public evaluateEligibility(
    app: {
      id: string;
      name: string;
      isProtected?: boolean;
      protectedStatus?: string;
      isSystemApp?: boolean;
      isRemovable?: boolean;
      packageIdentity?: string;
      status?: string;
      lifecycleState?: string;
      [key: string]: any;
    },
    capability: M2CardActionCapability = 'DELETE_APP'
  ): M2AppEligibilityResult {
    if (!app || !app.id) {
      return {
        capability,
        appId: '',
        appName: 'Unknown',
        eligible: false,
        visible: false,
        isProtected: false,
        reasonCode: 'PROTECTED_SYSTEM_APP',
        reasonMessage: 'Invalid application identity',
      };
    }

    if (capability !== 'DELETE_APP') {
      const config = AUTHORITATIVE_CAPABILITY_REGISTRY[capability];
      return {
        capability,
        appId: app.id,
        appName: app.name,
        eligible: true,
        visible: config ? config.defaultVisibility : true,
        isProtected: false,
        reasonCode: 'ELIGIBLE',
      };
    }

    // 1. Check if an uninstall is currently running for this app
    if (m2AppManagementService.isUninstallInProgress(app.id)) {
      return {
        capability: 'DELETE_APP',
        appId: app.id,
        appName: app.name,
        eligible: false,
        visible: true,
        isProtected: false,
        reasonCode: 'OPERATION_IN_PROGRESS',
        reasonMessage: 'Uninstallation operation is currently active.',
      };
    }

    // 2. Check if already uninstalled/deleted
    if (
      app.status === 'Deleted' ||
      app.lifecycleState === 'DELETED' ||
      app.lifecycleState === 'PURGED'
    ) {
      return {
        capability: 'DELETE_APP',
        appId: app.id,
        appName: app.name,
        eligible: false,
        visible: false,
        isProtected: false,
        reasonCode: 'ALREADY_DELETED',
        reasonMessage: 'Application is already deleted / uninstalled.',
      };
    }

    // 3. Core System App & Protected Identifiers Check
    const idMatchesProtected = PROTECTED_SYSTEM_APP_IDENTIFIERS.includes(app.id);
    const hasProtectedFlag =
      app.isProtected === true ||
      app.protectedStatus === 'PROTECTED' ||
      app.isSystemApp === true;

    // Strict check for core ERP or built-in system names
    const isCoreSystemName =
      app.name?.toLowerCase().includes('core enterprise erp') ||
      app.name?.toLowerCase().includes('kernel') ||
      app.name?.toLowerCase().includes('governing constitution');

    if (idMatchesProtected || hasProtectedFlag || isCoreSystemName) {
      return {
        capability: 'DELETE_APP',
        appId: app.id,
        appName: app.name,
        eligible: false,
        visible: false, // Never show DELETE_APP for protected/system applications
        isProtected: true,
        reasonCode: 'PROTECTED_SYSTEM_APP',
        reasonMessage: `Application "${app.name}" is protected system infrastructure and cannot be uninstalled.`,
      };
    }

    // 4. Operating System permission & governance policy check
    if (app.isRemovable === false) {
      return {
        capability: 'DELETE_APP',
        appId: app.id,
        appName: app.name,
        eligible: false,
        visible: false,
        isProtected: true,
        reasonCode: 'OS_REMOVAL_NOT_PERMITTED',
        reasonMessage: 'Operating system and platform governance policy do not permit removal.',
      };
    }

    // App passed all gates: Fully eligible to expose DELETE_APP
    return {
      capability: 'DELETE_APP',
      appId: app.id,
      appName: app.name,
      eligible: true,
      visible: true,
      isProtected: false,
      reasonCode: 'ELIGIBLE',
      reasonMessage: 'Application is eligible for full uninstallation.',
    };
  }

  /**
   * Request an action capability. For DELETE_APP, enters the Mandatory Backup-First Workflow.
   * State transitions: IDLE -> STEP1_BACKUP_REQUIRED
   */
  public initiateCapability(
    app: any,
    capability: M2CardActionCapability = 'DELETE_APP'
  ): boolean {
    const eligibility = this.evaluateEligibility(app, capability);
    if (!eligibility.eligible) {
      console.warn('[M2VisibilityEngine] Action blocked by eligibility rule:', eligibility.reasonMessage);
      this.recordTransition(
        'FAILED',
        capability,
        app.id,
        app.name,
        `Action rejected: ${eligibility.reasonMessage}`
      );
      this.state = {
        ...this.state,
        flowState: 'FAILED',
        activeAppId: app.id,
        activeApp: app,
        errorMessage: eligibility.reasonMessage || 'Action not permitted on this component.',
      };
      this.notify();
      return false;
    }

    if (capability === 'DELETE_APP') {
      // Step 1: Protection & Dependency Pre-flight Check
      const protection = m2AppManagementService.checkProtection(app);
      if (protection.isProtected) {
        this.state = {
          ...this.state,
          flowState: 'FAILED',
          activeAppId: app.id,
          activeApp: app,
          errorMessage: protection.reason || 'This component is protected core system infrastructure.',
        };
        this.notify();
        return false;
      }

      this.recordTransition(
        'STEP1_BACKUP_REQUIRED',
        capability,
        app.id,
        app.name,
        'Uninstall initiated. Mandatory backup-first protocol active.'
      );

      this.state = {
        ...this.state,
        flowState: 'STEP1_BACKUP_REQUIRED',
        activeAppId: app.id,
        activeApp: app,
        activeCapability: capability,
        errorMessage: null,
        statusMessage: `Mandatory backup required before uninstalling "${app.name}".`,
        activeBackup: null,
        storageReport: null,
        verificationReport: null,
      };
      this.notify();
      return true;
    }

    const config = AUTHORITATIVE_CAPABILITY_REGISTRY[capability];
    if (config?.requiresConfirmation) {
      this.recordTransition(
        'CONFIRMING',
        capability,
        app.id,
        app.name,
        `User requested ${config.label}. Awaiting explicit confirmation.`
      );

      this.state = {
        ...this.state,
        flowState: 'CONFIRMING',
        activeAppId: app.id,
        activeApp: app,
        activeCapability: capability,
        errorMessage: null,
        statusMessage: `Confirmation required for "${app.name}".`,
      };
      this.notify();
      return true;
    }

    return true;
  }

  /**
   * STEP 1 -> STEP 2: Execute Mandatory Backup Creation & Verification
   */
  public async startBackupCreation(failSimulation: boolean = false): Promise<boolean> {
    const app = this.state.activeApp;
    if (!app || !app.id) {
      this.cancelFlow();
      return false;
    }

    // 1. Transition to CREATING_BACKUP
    this.state = {
      ...this.state,
      flowState: 'CREATING_BACKUP',
      statusMessage: `Creating application-specific backup for "${app.name}"...`,
      errorMessage: null,
    };
    this.notify();

    try {
      // Simulate asynchronous snapshot stream
      await new Promise((r) => setTimeout(r, 650));
      const backup = await m2AppManagementService.createUninstallBackup(app, failSimulation);

      // 2. Transition to VERIFYING_BACKUP
      this.state = {
        ...this.state,
        flowState: 'VERIFYING_BACKUP',
        statusMessage: 'Verifying backup integrity, identity attestation, and recoverability...',
        activeBackup: backup,
      };
      this.notify();

      await new Promise((r) => setTimeout(r, 550));
      const verification = m2AppManagementService.verifyUninstallBackup(backup, app);

      if (!verification.verified) {
        // Section 7: BACKUP FAILURE -> STOP UNINSTALL. DO NOT CONTINUE.
        this.recordTransition(
          'BACKUP_FAILED',
          'DELETE_APP',
          app.id,
          app.name,
          `Backup verification failed: ${verification.errorReason}`
        );

        this.state = {
          ...this.state,
          flowState: 'BACKUP_FAILED',
          activeBackup: verification.backup,
          errorMessage: verification.errorReason || 'Backup verification check failed.',
          statusMessage: 'BACKUP FAILED — UNINSTALL BLOCKED',
        };
        this.notify();
        return false;
      }

      // Section 8: SECOND CONFIRMATION (STEP2_BACKUP_VERIFIED)
      this.recordTransition(
        'STEP2_BACKUP_VERIFIED',
        'DELETE_APP',
        app.id,
        app.name,
        `Backup ${backup.backupId} verified. Ready for explicit confirmation.`
      );

      this.state = {
        ...this.state,
        flowState: 'STEP2_BACKUP_VERIFIED',
        activeBackup: verification.backup,
        statusMessage: 'Backup verified ✓. Ready to confirm uninstallation.',
        errorMessage: null,
      };
      this.notify();
      return true;
    } catch (err: any) {
      this.state = {
        ...this.state,
        flowState: 'BACKUP_FAILED',
        errorMessage: err?.message || 'Failed to create application backup.',
        statusMessage: 'BACKUP FAILED — UNINSTALL BLOCKED',
      };
      this.notify();
      return false;
    }
  }

  /**
   * Retry backup creation when previous attempt failed (Section 7: [ RETRY BACKUP ])
   */
  public async retryBackup(): Promise<boolean> {
    return this.startBackupCreation(false);
  }

  /**
   * Cancel the active confirmation flow.
   * State transitions: Any -> CANCELLED -> IDLE (leave everything unchanged)
   */
  public cancelFlow(): void {
    if (this.state.flowState === 'IDLE') return;

    const appId = this.state.activeAppId || 'unknown';
    const appName = this.state.activeApp?.name || 'Application';
    const capability = this.state.activeCapability || 'DELETE_APP';

    this.recordTransition(
      'CANCELLED',
      capability,
      appId,
      appName,
      'User cancelled uninstall confirmation. Application preserved unchanged.'
    );

    this.state = {
      ...this.state,
      flowState: 'IDLE',
      activeAppId: null,
      activeApp: null,
      activeCapability: null,
      errorMessage: null,
      statusMessage: null,
      activeBackup: null,
      storageReport: null,
      verificationReport: null,
      inProgressAppIds: this.state.inProgressAppIds,
    };
    this.notify();
  }

  /**
   * Confirms and delegates actual uninstallation to m2AppManagementService.
   * Enforces Mandatory Backup Verification before execution!
   */
  public async confirmUninstall(actor: string = 'Super Admin'): Promise<M2AppUninstallResult> {
    const app = this.state.activeApp;
    if (!app || !app.id) {
      this.cancelFlow();
      return {
        success: false,
        appId: '',
        appName: 'Unknown',
        message: 'No active application selected for uninstallation',
        timestamp: new Date().toISOString(),
      };
    }

    // ABSOLUTE SAFETY RULE (Section 18):
    // Uninstall MUST NOT execute if backup was not verified!
    const activeBackup = this.state.activeBackup;
    if (!activeBackup || activeBackup.verificationStatus !== 'VERIFIED') {
      if (this.state.flowState === 'STEP1_BACKUP_REQUIRED') {
        // Automatically route user through backup first
        await this.startBackupCreation();
        return {
          success: false,
          appId: app.id,
          appName: app.name,
          message: 'Mandatory Backup First: Created backup point. Please confirm uninstallation.',
          timestamp: new Date().toISOString(),
        };
      }

      this.state = {
        ...this.state,
        flowState: 'FAILED',
        errorMessage: 'ABSOLUTE SAFETY RULE: Cannot execute uninstall without a verified backup.',
      };
      this.notify();
      return {
        success: false,
        appId: app.id,
        appName: app.name,
        message: 'Cannot execute uninstall without a verified backup.',
        timestamp: new Date().toISOString(),
      };
    }

    // Step 3: Transition to STEP3_UNINSTALLING
    this.recordTransition(
      'STEP3_UNINSTALLING',
      'DELETE_APP',
      app.id,
      app.name,
      `Executing uninstallation of "${app.name}" with verified backup ${activeBackup.backupId}.`
    );

    this.state = {
      ...this.state,
      flowState: 'STEP3_UNINSTALLING',
      statusMessage: `Cleaning up application resources and reclaiming storage...`,
      errorMessage: null,
      inProgressAppIds: [...this.state.inProgressAppIds, app.id],
    };
    this.notify();

    // Delegate execution to App Management Service
    const result = await m2AppManagementService.executeUninstall(app, activeBackup, actor);

    if (result.success) {
      // Step 4: Verification & Storage Report
      const storageReport = m2AppManagementService.calculateStorageReport(app);
      const verificationReport = m2AppManagementService.verifyPostUninstall(app.id);

      this.recordTransition(
        'SUCCESS',
        'DELETE_APP',
        app.id,
        app.name,
        `Application "${app.name}" uninstalled successfully. Cleaned artifacts: ${result.cleanedArtifacts?.join(', ') || 'all'}`
      );

      this.state = {
        ...this.state,
        flowState: 'SUCCESS',
        activeAppId: app.id,
        statusMessage: `"${app.name}" was successfully uninstalled.`,
        errorMessage: null,
        storageReport,
        verificationReport,
        inProgressAppIds: this.state.inProgressAppIds.filter((id) => id !== app.id),
      };
      this.notify();

      return result;
    } else {
      this.recordTransition(
        'FAILED',
        'DELETE_APP',
        app.id,
        app.name,
        `Uninstallation failed: ${result.message}`
      );

      this.state = {
        ...this.state,
        flowState: 'FAILED',
        errorMessage: result.message || 'Failed to uninstall application.',
        statusMessage: null,
        inProgressAppIds: this.state.inProgressAppIds.filter((id) => id !== app.id),
      };
      this.notify();
      return result;
    }
  }

  // =========================================================================
  // GLOBAL 8-TIER MODULE VISIBILITY SYSTEM (M2 Standard Architecture V1.0)
  // Governs: Module, Navbar, Section, Engine, Function, Card, Action, Child
  // Principle: Hiding an item NEVER deletes it, uninstalls it, removes its data,
  // or breaks its APIs. Child UI inherits parent hidden state unless overridden.
  // =========================================================================

  public getModuleConfig(moduleId: string): M2ModuleVisibilityConfig {
    if (!this.state.moduleConfigs[moduleId]) {
      const mod = m2AuthoritativeModuleRegistryService.getModuleById(moduleId);
      if (mod?.visibilityConfig) {
        this.state.moduleConfigs[moduleId] = { ...mod.visibilityConfig };
      } else {
        this.state.moduleConfigs[moduleId] = createDefaultModuleConfig();
      }
    }
    return this.state.moduleConfigs[moduleId];
  }

  public isModuleVisible(moduleId: string): boolean {
    const config = this.getModuleConfig(moduleId);
    return config.moduleVisible !== false;
  }

  public isNavbarVisible(moduleId: string): boolean {
    const config = this.getModuleConfig(moduleId);
    if (config.moduleVisible === false && !config.overrideInheritance['navbar']) {
      return false; // Inherited hidden from parent module
    }
    return config.navbarVisible !== false;
  }

  public isSectionVisible(moduleId: string, sectionId: string, isInternal: boolean = false): boolean {
    const config = this.getModuleConfig(moduleId);
    if (config.moduleVisible === false && !config.overrideInheritance[sectionId]) {
      return false; // Inherited hidden from parent module
    }
    if (config.sections[sectionId] === false) {
      return false;
    }
    if (isInternal && this.cleanlinessPolicy.activeProfile === 'CLEAN_NORMAL' && this.cleanlinessPolicy.hideInternalWorkflowStages) {
      const override = this.cleanlinessPolicy.moduleOverrides[moduleId];
      if (!override?.isExemptTechnicalTool) {
        return false;
      }
    }
    return true;
  }

  public isEngineVisible(moduleId: string, engineId: string): boolean {
    const config = this.getModuleConfig(moduleId);
    if (config.moduleVisible === false && !config.overrideInheritance[engineId]) {
      return false; // Inherited hidden from parent module
    }
    return config.engines[engineId] !== false;
  }

  public isFunctionVisible(moduleId: string, sectionId: string, functionId: string): boolean {
    const config = this.getModuleConfig(moduleId);
    if (config.moduleVisible === false && !config.overrideInheritance[functionId]) {
      return false; // Inherited hidden from parent module
    }
    if (sectionId && config.sections[sectionId] === false && !config.overrideInheritance[functionId]) {
      return false; // Inherited hidden from parent section
    }
    return config.functions[functionId] !== false;
  }

  public isCardVisible(moduleId: string, cardId: string, parentSectionId?: string, isInternal: boolean = false): boolean {
    const config = this.getModuleConfig(moduleId);
    if (config.moduleVisible === false && !config.overrideInheritance[cardId]) {
      return false; // Inherited hidden from parent module
    }
    if (parentSectionId && config.sections[parentSectionId] === false && !config.overrideInheritance[cardId]) {
      return false; // Inherited hidden from parent section
    }
    if (config.cards[cardId] === false) {
      return false;
    }
    if (isInternal && this.cleanlinessPolicy.activeProfile === 'CLEAN_NORMAL' && this.cleanlinessPolicy.hideRedundantCards) {
      const override = this.cleanlinessPolicy.moduleOverrides[moduleId];
      if (!override?.isExemptTechnicalTool) {
        return false;
      }
    }
    return true;
  }

  public isActionVisible(moduleId: string, actionId: string, parentCardOrSectionId?: string): boolean {
    const config = this.getModuleConfig(moduleId);
    if (config.moduleVisible === false && !config.overrideInheritance[actionId]) {
      return false; // Inherited hidden from parent module
    }
    if (parentCardOrSectionId && !config.overrideInheritance[actionId]) {
      if (config.sections[parentCardOrSectionId] === false || config.cards[parentCardOrSectionId] === false) {
        return false;
      }
    }
    return config.actions[actionId] !== false;
  }

  public isChildComponentVisible(moduleId: string, childId: string, parentId?: string): boolean {
    const config = this.getModuleConfig(moduleId);
    if (config.moduleVisible === false && !config.overrideInheritance[childId]) {
      return false; // Inherited hidden from parent module
    }
    if (parentId && !config.overrideInheritance[childId]) {
      if (
        config.sections[parentId] === false ||
        config.engines[parentId] === false ||
        config.cards[parentId] === false ||
        config.childComponents[parentId] === false
      ) {
        return false;
      }
    }
    return config.childComponents[childId] !== false;
  }

  public evaluateVisibility(ctx: M2VisibilityQueryContext): M2VisibilityEvaluation {
    const config = this.getModuleConfig(ctx.moduleId);
    const targetId = ctx.targetId || '';
    const hasOverride = targetId ? !!config.overrideInheritance[targetId] : false;

    // 1. Module Level
    if (ctx.level === 'MODULE') {
      return {
        visible: config.moduleVisible !== false,
        inherited: false,
        overridden: false,
        reason: config.moduleVisible !== false ? 'Module is active and visible.' : 'Module is explicitly hidden.',
      };
    }

    // Check parent module inheritance
    if (config.moduleVisible === false && !hasOverride) {
      return {
        visible: false,
        inherited: true,
        inheritedFrom: 'MODULE',
        overridden: false,
        reason: `Hidden inherited from parent Module (${ctx.moduleId}).`,
      };
    }

    // 2. Navbar
    if (ctx.level === 'NAVBAR') {
      const visible = config.navbarVisible !== false;
      return {
        visible,
        inherited: false,
        overridden: hasOverride,
        reason: visible ? 'Visible in Navigation Bar.' : 'Explicitly hidden from Navigation Bar.',
      };
    }

    // 3. Section
    if (ctx.level === 'SECTION') {
      const visible = targetId ? config.sections[targetId] !== false : true;
      return {
        visible,
        inherited: false,
        overridden: hasOverride,
        reason: visible ? 'Section is visible.' : 'Section is explicitly hidden.',
      };
    }

    // 4. Engine
    if (ctx.level === 'ENGINE') {
      const visible = targetId ? config.engines[targetId] !== false : true;
      return {
        visible,
        inherited: false,
        overridden: hasOverride,
        reason: visible ? 'Engine subsystem is visible.' : 'Engine subsystem is explicitly hidden.',
      };
    }

    // 5. Function
    if (ctx.level === 'FUNCTION') {
      if (ctx.parentSectionId && config.sections[ctx.parentSectionId] === false && !hasOverride) {
        return {
          visible: false,
          inherited: true,
          inheritedFrom: 'SECTION',
          overridden: false,
          reason: `Hidden inherited from parent Section (${ctx.parentSectionId}).`,
        };
      }
      const visible = targetId ? config.functions[targetId] !== false : true;
      return {
        visible,
        inherited: false,
        overridden: hasOverride,
        reason: visible ? 'Function is visible.' : 'Function is explicitly hidden.',
      };
    }

    // 6. Card / Panel
    if (ctx.level === 'CARD_PANEL') {
      if (ctx.parentSectionId && config.sections[ctx.parentSectionId] === false && !hasOverride) {
        return {
          visible: false,
          inherited: true,
          inheritedFrom: 'SECTION',
          overridden: false,
          reason: `Hidden inherited from parent Section (${ctx.parentSectionId}).`,
        };
      }
      const visible = targetId ? config.cards[targetId] !== false : true;
      return {
        visible,
        inherited: false,
        overridden: hasOverride,
        reason: visible ? 'Card/Panel is visible.' : 'Card/Panel is explicitly hidden.',
      };
    }

    // 7. Action / Control
    if (ctx.level === 'ACTION_CONTROL') {
      const visible = targetId ? config.actions[targetId] !== false : true;
      return {
        visible,
        inherited: false,
        overridden: hasOverride,
        reason: visible ? 'Action control is visible.' : 'Action control is explicitly hidden.',
      };
    }

    // 8. Child Component
    const visible = targetId ? config.childComponents[targetId] !== false : true;
    return {
      visible,
      inherited: false,
      overridden: hasOverride,
      reason: visible ? 'Child component is visible.' : 'Child component is explicitly hidden.',
    };
  }

  public setVisibility(
    moduleId: string,
    level: M2VisibilityLevel,
    targetId: string,
    visible: boolean,
    overrideInheritance: boolean = false
  ): boolean {
    const config = this.getModuleConfig(moduleId);

    switch (level) {
      case 'MODULE':
        config.moduleVisible = visible;
        m2AuthoritativeModuleRegistryService.setModuleVisibility(moduleId, visible);
        break;
      case 'NAVBAR':
        config.navbarVisible = visible;
        m2AuthoritativeModuleRegistryService.setNavbarVisibility(moduleId, visible);
        break;
      case 'SECTION':
        config.sections[targetId] = visible;
        break;
      case 'ENGINE':
        config.engines[targetId] = visible;
        break;
      case 'FUNCTION':
        config.functions[targetId] = visible;
        break;
      case 'CARD_PANEL':
        config.cards[targetId] = visible;
        break;
      case 'ACTION_CONTROL':
        config.actions[targetId] = visible;
        break;
      case 'CHILD_COMPONENT':
        config.childComponents[targetId] = visible;
        break;
    }

    if (overrideInheritance && targetId) {
      config.overrideInheritance[targetId] = true;
    } else if (!overrideInheritance && targetId) {
      delete config.overrideInheritance[targetId];
    }

    this.state.moduleConfigs[moduleId] = { ...config };

    this.recordAuditLog(
      level,
      moduleId,
      `Updated visibility for ${level} [${targetId || moduleId}] -> ${visible ? 'VISIBLE' : 'HIDDEN'}. Data and APIs remain 100% active.`
    );

    this.saveVisibilityConfigs();
    this.notify();
    return true;
  }

  public resetVisibility(moduleId?: string): boolean {
    if (moduleId) {
      this.state.moduleConfigs[moduleId] = createDefaultModuleConfig();
      m2AuthoritativeModuleRegistryService.setModuleVisibility(moduleId, true);
      m2AuthoritativeModuleRegistryService.setNavbarVisibility(moduleId, true);
      this.recordAuditLog('MODULE', moduleId, `Reset visibility to default (ALL VISIBLE) for module ${moduleId}.`);
    } else {
      Object.keys(this.state.moduleConfigs).forEach((id) => {
        this.state.moduleConfigs[id] = createDefaultModuleConfig();
        m2AuthoritativeModuleRegistryService.setModuleVisibility(id, true);
        m2AuthoritativeModuleRegistryService.setNavbarVisibility(id, true);
      });
      this.recordAuditLog('MODULE', 'ALL', 'Reset visibility to default for ALL registered modules.');
    }
    this.saveVisibilityConfigs();
    this.notify();
    return true;
  }

  public exportVisibilityMatrix(): Record<string, M2ModuleVisibilityConfig> {
    return JSON.parse(JSON.stringify(this.state.moduleConfigs));
  }

  public importVisibilityMatrix(matrix: Record<string, M2ModuleVisibilityConfig>): boolean {
    if (!matrix || typeof matrix !== 'object') return false;
    this.state.moduleConfigs = { ...matrix };
    this.saveVisibilityConfigs();
    this.notify();
    return true;
  }

  // =========================================================================
  // M2 UI CLEANER & UNIVERSAL UI GOVERNANCE (CMD 7 INTERNAL CAPABILITY)
  // Authoritative methods governing UI cleanliness across all registered modules
  // =========================================================================

  public getUiCleanlinessPolicy(): M2UiCleanlinessPolicy {
    return {
      ...this.cleanlinessPolicy,
      moduleOverrides: { ...this.cleanlinessPolicy.moduleOverrides },
    };
  }

  public updateUiCleanlinessPolicy(updates: Partial<M2UiCleanlinessPolicy>): void {
    this.cleanlinessPolicy = {
      ...this.cleanlinessPolicy,
      ...updates,
      moduleOverrides: {
        ...this.cleanlinessPolicy.moduleOverrides,
        ...(updates.moduleOverrides || {}),
      },
      lastUpdatedAt: new Date().toISOString(),
    };
    this.state.cleanlinessPolicy = this.cleanlinessPolicy;
    this.saveUiCleanlinessPolicy();
    this.recordAuditLog(
      'MODULE',
      'GLOBAL_UI_CLEANER',
      `Updated UI Cleanliness Policy. Profile: ${this.cleanlinessPolicy.activeProfile}. HideSteps: ${this.cleanlinessPolicy.hideInternalExecutionSteps}.`
    );
    this.notify();
  }

  public resetUiCleanlinessPolicy(): void {
    this.cleanlinessPolicy = {
      ...DEFAULT_UI_CLEANLINESS_POLICY,
      lastUpdatedAt: new Date().toISOString(),
    };
    this.state.cleanlinessPolicy = this.cleanlinessPolicy;
    this.saveUiCleanlinessPolicy();
    this.recordAuditLog(
      'MODULE',
      'GLOBAL_UI_CLEANER',
      'Reset UI Cleanliness Policy to DEFAULT (Clean Normal Profile v3.0.0-ENTERPRISE).'
    );
    this.notify();
  }

  public setUiCleanerProfile(profile: M2UiCleanerProfile): void {
    if (profile === 'DIAGNOSTIC_ADVANCED') {
      this.updateUiCleanlinessPolicy({
        activeProfile: profile,
        developerModeAuthorized: false,
        hideDeveloperTools: true,
        hideDeviceResolutionSelectors: true,
        hideScreenOrientationControls: true,
        hideZoomAdjustmentControls: true,
        hideDiagnosticOverlays: false,
        hideRawTelemetry: false,
        hideInternalExecutionSteps: false,
        hideInternalWorkflowStages: false,
        hideTechnicalMetadata: false,
        hideRawDiagnosticLogs: false,
        hideRedundantCards: false,
      });
    } else if (profile === 'DEVELOPER') {
      this.updateUiCleanlinessPolicy({
        activeProfile: profile,
        developerModeAuthorized: true,
        hideDeveloperTools: false,
        hideDeviceResolutionSelectors: false,
        hideScreenOrientationControls: false,
        hideZoomAdjustmentControls: false,
        hideDiagnosticOverlays: false,
        hideRawTelemetry: false,
        hideInternalExecutionSteps: false,
        hideInternalWorkflowStages: false,
        hideTechnicalMetadata: false,
        hideRawDiagnosticLogs: false,
        hideRedundantCards: false,
      });
    } else {
      // CLEAN_NORMAL
      this.updateUiCleanlinessPolicy({
        activeProfile: 'CLEAN_NORMAL',
        developerModeAuthorized: false,
        hideDeveloperTools: true,
        hideDeviceResolutionSelectors: true,
        hideScreenOrientationControls: true,
        hideZoomAdjustmentControls: true,
        hideDiagnosticOverlays: true,
        hideRawTelemetry: true,
        hideInternalExecutionSteps: true,
        hideInternalWorkflowStages: true,
        hideTechnicalMetadata: true,
        hideRawDiagnosticLogs: true,
        hideRedundantCards: true,
      });
    }
  }

  // =========================================================================
  // CENTRALIZED ROLE-AWARE VISIBILITY & DEVELOPER CONTROL GATES
  // Phase 2 & 4: Protect normal user interface from technical clutter
  // =========================================================================

  public isDeveloperMode(): boolean {
    return (
      this.cleanlinessPolicy.developerModeAuthorized === true ||
      this.cleanlinessPolicy.activeProfile === 'DEVELOPER'
    );
  }

  public setDeveloperMode(enabled: boolean): void {
    this.setUiCleanerProfile(enabled ? 'DEVELOPER' : 'CLEAN_NORMAL');
  }

  public canViewTechnicalControls(userSession?: any): boolean {
    if (this.isDeveloperMode()) return true;
    if (userSession && (userSession.role === 'SUPER_ADMIN' || userSession.role === 'DEVELOPER')) {
      return true;
    }
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        const raw = sessionStorage.getItem('m2_session_data');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && (parsed.role === 'SUPER_ADMIN' || parsed.role === 'DEVELOPER')) {
            return this.cleanlinessPolicy.developerModeAuthorized === true;
          }
        }
      }
    } catch {}
    return false;
  }

  public shouldShowDeveloperControls(context?: M2ElementContext | string, fallbackModuleId?: string): boolean {
    const modId = typeof context === 'string' ? fallbackModuleId : context?.moduleId;
    if (modId && this.cleanlinessPolicy.moduleOverrides[modId]?.hideDeveloperTools === false) {
      return true;
    }
    if (this.canViewTechnicalControls()) return true;
    return !this.cleanlinessPolicy.hideDeveloperTools;
  }

  public shouldShowDeviceResolutionControls(): boolean {
    if (this.canViewTechnicalControls()) return true;
    return !this.cleanlinessPolicy.hideDeviceResolutionSelectors;
  }

  public shouldShowOrientationControls(): boolean {
    if (this.canViewTechnicalControls()) return true;
    return !this.cleanlinessPolicy.hideScreenOrientationControls;
  }

  public shouldShowZoomControls(): boolean {
    if (this.canViewTechnicalControls()) return true;
    return !this.cleanlinessPolicy.hideZoomAdjustmentControls;
  }

  public shouldShowDiagnosticOverlays(): boolean {
    if (this.canViewTechnicalControls()) return true;
    return !this.cleanlinessPolicy.hideDiagnosticOverlays;
  }

  public shouldShowRawTelemetry(): boolean {
    if (this.canViewTechnicalControls()) return true;
    return !this.cleanlinessPolicy.hideRawTelemetry;
  }

  // =========================================================================
  // AUTOMATIC SCREEN ADAPTATION STATE ENGINE
  // Phase 3: Background viewport detection & responsive propagation
  // =========================================================================

  public getScreenAdaptationState(): M2ScreenAdaptationState {
    return { ...this.screenAdaptation };
  }

  public updateScreenAdaptation(metrics: Partial<M2ScreenAdaptationState>): void {
    let changed = false;
    const prev = this.screenAdaptation;
    const next: M2ScreenAdaptationState = {
      ...prev,
      ...metrics,
      autoAdaptedAt: new Date().toISOString(),
    };

    if (
      prev.width !== next.width ||
      prev.height !== next.height ||
      prev.breakpoint !== next.breakpoint ||
      prev.density !== next.density ||
      prev.orientation !== next.orientation
    ) {
      changed = true;
    }

    this.screenAdaptation = next;
    if (changed) {
      this.notifyScreenAdaptation();
    }
  }

  public subscribeScreenAdaptation(cb: (state: M2ScreenAdaptationState) => void): () => void {
    this.screenAdaptationListeners.push(cb);
    cb(this.getScreenAdaptationState());
    return () => {
      this.screenAdaptationListeners = this.screenAdaptationListeners.filter((fn) => fn !== cb);
    };
  }

  private notifyScreenAdaptation(): void {
    const current = this.getScreenAdaptationState();
    this.screenAdaptationListeners.forEach((fn) => {
      try {
        fn(current);
      } catch (err) {
        console.error('[M2VisibilityEngine] Screen adaptation listener error:', err);
      }
    });
  }

  /**
   * Evaluates if an execution step or sequence should be visible in the current UI context.
   * STRICT POLICY: Normal UI hides internal execution steps.
   * Educational tutorials, checklists, and user-authored guides are ALWAYS preserved.
   */
  public shouldShowExecutionStep(
    context: M2ElementContext | string,
    fallbackModuleId?: string
  ): boolean {
    const ctx: M2ElementContext =
      typeof context === 'string'
        ? {
            moduleId: fallbackModuleId || 'UNKNOWN',
            elementId: context,
            semanticType: 'EXECUTION_STEP',
            detailText: context,
          }
        : context;

    // 1. Legitimate educational tutorials, student lessons, bug reproduction steps, or user checklists
    if (ctx.isEducational || ctx.semanticType === 'EDUCATIONAL_TUTORIAL' || ctx.semanticType === 'USER_CHECKLIST') {
      return true;
    }
    const combinedText = `${ctx.elementId || ''} ${ctx.detailText || ''}`.toLowerCase();
    if (
      combinedText.includes('tutorial') ||
      combinedText.includes('lesson') ||
      combinedText.includes('curriculum') ||
      combinedText.includes('academy') ||
      combinedText.includes('reproduce') ||
      combinedText.includes('reproduction') ||
      combinedText.includes('repro') ||
      combinedText.includes('checklist') ||
      combinedText.includes('walkthrough') ||
      combinedText.includes('how to') ||
      combinedText.includes('setup guide') ||
      combinedText.includes('installation instructions') ||
      combinedText.includes('user note')
    ) {
      return true;
    }

    // 2. Check if module is an authorized exempt technical diagnostic tool
    const modOverride = this.cleanlinessPolicy.moduleOverrides[ctx.moduleId];
    if (
      modOverride?.isExemptTechnicalTool ||
      ctx.moduleId === 'MOD-ADVANCED-SYSTEM' ||
      ctx.moduleId === 'MOD-CRASHED-CENTRE'
    ) {
      return true;
    }

    // 3. Module specific override
    if (modOverride?.hideInternalExecutionSteps !== undefined) {
      return !modOverride.hideInternalExecutionSteps;
    }

    // 4. Global profile check: In DIAGNOSTIC_ADVANCED or DEVELOPER mode, show technical steps
    if (this.cleanlinessPolicy.activeProfile !== 'CLEAN_NORMAL') {
      return true;
    }

    // 5. Default Normal UI: Hide internal step-by-step executions
    return !this.cleanlinessPolicy.hideInternalExecutionSteps;
  }

  /**
   * Evaluates if technical metadata (internal UUIDs, raw identifiers, AST hashes) should be visible.
   */
  public shouldShowTechnicalMetadata(
    context: M2ElementContext | string,
    fallbackModuleId?: string
  ): boolean {
    const ctx: M2ElementContext =
      typeof context === 'string'
        ? {
            moduleId: fallbackModuleId || 'UNKNOWN',
            elementId: context,
            semanticType: 'TECHNICAL_METADATA',
            detailText: context,
          }
        : context;

    // Essential security warnings and actionable errors must ALWAYS be preserved
    if (ctx.semanticType === 'SECURITY_WARNING' || ctx.semanticType === 'ACTIONABLE_RESULT') {
      return true;
    }

    // Educational content preserved
    if (ctx.isEducational || ctx.semanticType === 'EDUCATIONAL_TUTORIAL') {
      return true;
    }

    const modOverride = this.cleanlinessPolicy.moduleOverrides[ctx.moduleId];
    if (modOverride?.isExemptTechnicalTool || ctx.moduleId === 'MOD-ADVANCED-SYSTEM') {
      return true;
    }

    if (modOverride?.hideTechnicalMetadata !== undefined) {
      return !modOverride.hideTechnicalMetadata;
    }

    if (this.cleanlinessPolicy.activeProfile !== 'CLEAN_NORMAL') {
      return true;
    }

    return !this.cleanlinessPolicy.hideTechnicalMetadata;
  }

  /**
   * Evaluates if raw diagnostic logs should be displayed.
   */
  public shouldShowInternalLogs(
    context: M2ElementContext | string,
    fallbackModuleId?: string
  ): boolean {
    const ctx: M2ElementContext =
      typeof context === 'string'
        ? {
            moduleId: fallbackModuleId || 'UNKNOWN',
            elementId: context,
            semanticType: 'INTERNAL_LOG',
            detailText: context,
          }
        : context;

    if (ctx.semanticType === 'SECURITY_WARNING' || ctx.semanticType === 'ACTIONABLE_RESULT') {
      return true;
    }

    const modOverride = this.cleanlinessPolicy.moduleOverrides[ctx.moduleId];
    if (modOverride?.isExemptTechnicalTool || ctx.moduleId === 'MOD-ADVANCED-SYSTEM') {
      return true;
    }

    if (modOverride?.hideRawDiagnosticLogs !== undefined) {
      return !modOverride.hideRawDiagnosticLogs;
    }

    if (this.cleanlinessPolicy.activeProfile !== 'CLEAN_NORMAL') {
      return true;
    }

    return !this.cleanlinessPolicy.hideRawDiagnosticLogs;
  }

  public shouldShowCard(moduleId: string, cardId: string, isInternal: boolean = false): boolean {
    return this.isCardVisible(moduleId, cardId, undefined, isInternal);
  }

  public shouldShowSection(moduleId: string, sectionId: string, isInternal: boolean = false): boolean {
    return this.isSectionVisible(moduleId, sectionId, isInternal);
  }

  /**
   * Converts raw developer execution states into clear, reassuring user-facing labels
   */
  public formatUserStatus(
    internalStatus: string,
    context?: string
  ): { label: string; tone: 'normal' | 'progress' | 'success' | 'warning' | 'error' } {
    if (!internalStatus || typeof internalStatus !== 'string') {
      return { label: 'Ready', tone: 'normal' };
    }

    const clean = internalStatus.trim().toUpperCase();

    switch (clean) {
      case 'IDLE':
      case 'STANDBY':
        return { label: 'Ready', tone: 'normal' };
      case 'STEP1_BACKUP_REQUIRED':
      case 'BACKUP_REQUIRED':
        return { label: 'Backup Required Before Proceeding', tone: 'warning' };
      case 'CREATING_BACKUP':
        return { label: 'Creating Verified Backup...', tone: 'progress' };
      case 'VERIFYING_BACKUP':
        return { label: 'Verifying Backup Integrity...', tone: 'progress' };
      case 'STEP2_BACKUP_VERIFIED':
      case 'BACKUP_VERIFIED':
        return { label: 'Backup Successfully Verified', tone: 'success' };
      case 'STEP3_UNINSTALLING':
      case 'DELETING':
        return { label: 'Uninstalling Application...', tone: 'progress' };
      case 'RUNNING':
      case 'PROCESSING':
      case 'EXECUTING':
        return { label: 'Executing Operation...', tone: 'progress' };
      case 'SUCCESS':
      case 'COMPLETED':
      case 'OPERATIONAL':
      case 'ACTIVE':
        return { label: 'Operational & Verified', tone: 'success' };
      case 'FAILED':
      case 'BACKUP_FAILED':
      case 'ERROR':
        return { label: 'Action Required: Operation Halted', tone: 'error' };
      case 'CANCELLED':
        return { label: 'Operation Cancelled', tone: 'normal' };
      default:
        // Humanize underscore/dash strings
        const formatted = internalStatus
          .replace(/[_-]+/g, ' ')
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase());
        return { label: formatted, tone: 'normal' };
    }
  }

  /**
   * Calculates a clean, concise percentage and label for overall progress
   */
  public getCleanProgress(
    currentStep: number,
    totalSteps: number,
    stageName?: string
  ): { percent: number; label: string } {
    const total = Math.max(1, totalSteps || 1);
    const curr = Math.min(total, Math.max(0, currentStep || 0));
    const percent = Math.round((curr / total) * 100);
    const label = stageName || (percent === 100 ? 'Completed' : 'Processing...');
    return { percent, label };
  }

  /**
   * Mandatory integration contract validator for existing & future modules (CMD 7 Section 6)
   */
  public validateModuleVisibilityContract(module: any): M2ModuleIntegrationValidationResult {
    const violations: string[] = [];
    const warnings: string[] = [];

    if (!module || !module.id) {
      return {
        valid: false,
        moduleId: 'UNKNOWN',
        violations: ['Missing valid moduleId.'],
        warnings: [],
      };
    }

    const modId = module.id;

    // Check 1: Exposing raw internal step sequences in normal navigation
    if (
      module.navigation &&
      module.navigation.targetTab &&
      module.navigation.targetTab.includes('step-by-step-internal')
    ) {
      violations.push('Module routes directly to internal step presentation in normal navigation.');
    }

    // Check 2: Exemption check
    const isExempt =
      this.cleanlinessPolicy.moduleOverrides[modId]?.isExemptTechnicalTool ||
      modId === 'MOD-ADVANCED-SYSTEM' ||
      modId === 'MOD-CRASHED-CENTRE';

    // Check 3: Check for declared technical workflows
    if (!isExempt && module.ownedCmds && Array.isArray(module.ownedCmds)) {
      const hasInternalPipelines = module.ownedCmds.some((c: any) =>
        c.cmdName?.toLowerCase().includes('pipeline') ||
        c.sections?.some((s: any) => s.sectionName?.toLowerCase().includes('step') || s.sectionName?.toLowerCase().includes('pipeline'))
      );
      if (hasInternalPipelines) {
        warnings.push('Module contains internal pipeline structures; ensure <M2CleanExecutionView> or useM2UiCleaner wrapper is applied.');
      }
    }

    return {
      valid: violations.length === 0,
      moduleId: modId,
      violations,
      warnings,
      recommendation:
        violations.length === 0
          ? 'Module is compliant with Universal UI Cleanliness Policy.'
          : 'Refactor exposed pipeline steps into Advanced & System or wrap with useM2UiCleaner.',
    };
  }

  /**
   * Generates a platform-wide cleanliness audit report across all registered modules
   */
  public getModuleCleanlinessAudit(): M2ModuleCleanlinessAudit[] {
    const allModules = m2AuthoritativeModuleRegistryService.getAllModules();
    const now = new Date().toISOString().substring(0, 19).replace('T', ' ');

    return allModules.map((m) => {
      const isExempt =
        this.cleanlinessPolicy.moduleOverrides[m.id]?.isExemptTechnicalTool ||
        m.id === 'MOD-ADVANCED-SYSTEM' ||
        m.id === 'MOD-CRASHED-CENTRE';

      const validation = this.validateModuleVisibilityContract(m);

      let status: 'COMPLIANT' | 'NEEDS_CLEANING' | 'EXEMPT_TECHNICAL_TOOL' = 'COMPLIANT';
      if (isExempt) {
        status = 'EXEMPT_TECHNICAL_TOOL';
      } else if (!validation.valid || validation.warnings.length > 0) {
        status = validation.valid ? 'COMPLIANT' : 'NEEDS_CLEANING';
      }

      return {
        moduleId: m.id,
        moduleName: m.name,
        status,
        internalWorkflowsCount: m.ownedCmds?.length || 0,
        activePolicyProfile: this.cleanlinessPolicy.activeProfile,
        lastInspectedAt: now,
        notes: isExempt
          ? 'Legitimate diagnostic tool exempt from execution step hiding.'
          : validation.warnings[0] || 'Clean normal UI presentation verified.',
      };
    });
  }
}

export const m2VisibilityEngine = M2VisibilityEngine.getInstance();
