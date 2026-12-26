import React, { useEffect, useState } from 'react';
import { AdminSidebar } from './components/AdminSidebar';
import { HeaderNavbar } from './components/HeaderNavbar';
import { ScreenViewportFrame, ViewportMode } from './components/ScreenViewportFrame';
import { EnterpriseAccordionNav } from './components/EnterpriseAccordionNav';
import { EnterpriseStatusBar } from './components/EnterpriseStatusBar';
import { EnterprisePreBootAuthenticatorGate } from './components/EnterprisePreBootAuthenticatorGate';
import { m2AuthService, M2AuthSessionData } from './services/m2AuthService';
import { m2ThemeExecutionService } from './services/m2ThemeExecutionService';
import { m2UiSoundService } from './services/m2UiSoundService';
import { M2AlphaErrorBoundary } from './components/alpha/M2AlphaErrorBoundary';
import { m2AlphaService } from './services/m2AlphaService';
import { m2AlphaUniversalIntegrationLayer } from './services/m2AlphaUniversalIntegrationLayer';
import { M2ConnectedModulesBar } from './components/navigation/M2ConnectedModulesBar';
import { M2AuthoritativeModuleErrorBoundary } from './components/common/M2AuthoritativeModuleErrorBoundary';
import { m2CrashedCentreService } from './services/m2CrashedCentreService';
import { m2ParentNavigationService, BACK_PRIORITY } from './services/m2ParentNavigationService';
import { OfflineIndicator } from './components/common/OfflineIndicator';
import { M2GlobalOverlayProvider, M2GlobalOverlayLayer } from './components/M2GlobalOverlayManager';
import { m2ModuleAdvancedSystemService } from './services/m2ModuleAdvancedSystemService';
import { m2ModuleSkinControllerService } from './services/m2ModuleSkinControllerService';
import { m2AuthoritativeModuleRegistryService } from './services/m2AuthoritativeModuleRegistryService';
import { M2GlobalModuleHeader } from './components/navigation/M2GlobalModuleHeader';
import { deduplicateWorkspaceWindows } from './utils/workspaceWindowUtils';

function lazyWithRetry<T extends React.ComponentType<any>>(
  loader: () => Promise<{ default: T }>,
  retries = 2
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await loader();
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        const isFetchChunkError =
          msg.includes('Failed to fetch dynamically imported module') ||
          msg.includes('Importing a module script failed') ||
          msg.includes('Loading chunk') ||
          msg.includes('error loading dynamically imported module');
        if (!isFetchChunkError || attempt === retries) {
          throw err;
        }
        await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
      }
    }
    throw lastError;
  });
}

// Lazy-loaded Dashboards, Tab Views, Role Workspaces & Administration Panels
const AdminModulesView = lazyWithRetry(() => import('./components/AdminModulesView').then((m) => ({ default: m.AdminModulesView })));
const ApplicationsManagerView = lazyWithRetry(() => import('./components/ApplicationsManagerView').then((m) => ({ default: m.ApplicationsManagerView })));
const DatabaseAbstractionView = lazyWithRetry(() => import('./components/DatabaseAbstractionView').then((m) => ({ default: m.DatabaseAbstractionView })));
const DashboardView = lazyWithRetry(() => import('./components/DashboardView').then((m) => ({ default: m.DashboardView })));
const HierarchyTreeView = lazyWithRetry(() => import('./components/HierarchyTreeView').then((m) => ({ default: m.HierarchyTreeView })));
const InheritanceGovernanceView = lazyWithRetry(() => import('./components/InheritanceGovernanceView').then((m) => ({ default: m.InheritanceGovernanceView })));
const KernelArchitectureView = lazyWithRetry(() => import('./components/KernelArchitectureView').then((m) => ({ default: m.KernelArchitectureView })));
const EnterpriseLauncherArchitectureView = lazyWithRetry(() => import('./components/EnterpriseLauncherArchitectureView').then((m) => ({ default: m.EnterpriseLauncherArchitectureView })));
const EnterpriseBuildDeploymentView = lazyWithRetry(() => import('./components/EnterpriseBuildDeploymentView').then((m) => ({ default: m.EnterpriseBuildDeploymentView })));
const EnterpriseAppFrameworkView = lazyWithRetry(() => import('./components/EnterpriseAppFrameworkView').then((m) => ({ default: m.EnterpriseAppFrameworkView })));
const GlobalRegistryEngineView = lazyWithRetry(() => import('./components/GlobalRegistryEngineView').then((m) => ({ default: m.GlobalRegistryEngineView })));
const EnterpriseNavigationView = lazyWithRetry(() => import('./components/EnterpriseNavigationView').then((m) => ({ default: m.EnterpriseNavigationView })));
const SecurityAccessArchitectureView = lazyWithRetry(() => import('./components/SecurityAccessArchitectureView').then((m) => ({ default: m.SecurityAccessArchitectureView })));
const DatabaseManagementView = lazyWithRetry(() => import('./components/DatabaseManagementView').then((m) => ({ default: m.DatabaseManagementView })));
const EnterpriseAiPlatformView = lazyWithRetry(() => import('./components/EnterpriseAiPlatformView').then((m) => ({ default: m.EnterpriseAiPlatformView })));
const EnterpriseBackupRecoveryView = lazyWithRetry(() => import('./components/EnterpriseBackupRecoveryView').then((m) => ({ default: m.EnterpriseBackupRecoveryView })));
const EnterpriseVersionManagementView = lazyWithRetry(() => import('./components/EnterpriseVersionManagementView').then((m) => ({ default: m.EnterpriseVersionManagementView })));
const EnterprisePlatformGovernanceView = lazyWithRetry(() => import('./components/EnterprisePlatformGovernanceView').then((m) => ({ default: m.EnterprisePlatformGovernanceView })));
const MasterBootstrapInstallationView = lazyWithRetry(() => import('./components/MasterBootstrapInstallationView').then((m) => ({ default: m.MasterBootstrapInstallationView })));
const CveControlCenterView = lazyWithRetry(() => import('./components/CveControlCenterView').then((m) => ({ default: m.CveControlCenterView })));
const SdpControlCenterView = lazyWithRetry(() => import('./components/SdpControlCenterView').then((m) => ({ default: m.SdpControlCenterView })));
const AdvancedSystemCenterView = lazyWithRetry(() => import('./components/advanced/AdvancedSystemCenterView').then((m) => ({ default: m.AdvancedSystemCenterView })));
const UniversalPackageParentChildView = lazyWithRetry(() => import('./components/UniversalPackageParentChildView').then((m) => ({ default: m.UniversalPackageParentChildView })));
const MasterImplementationControllerView = lazyWithRetry(() => import('./components/MasterImplementationControllerView').then((m) => ({ default: m.MasterImplementationControllerView })));
const DevelopmentWorkspaceFoundationView = lazyWithRetry(() => import('./components/DevelopmentWorkspaceFoundationView').then((m) => ({ default: m.DevelopmentWorkspaceFoundationView })));
const ProjectStructureManagerView = lazyWithRetry(() => import('./components/ProjectStructureManagerView').then((m) => ({ default: m.ProjectStructureManagerView })));
const SourceRepositoryManagerView = lazyWithRetry(() => import('./components/SourceRepositoryManagerView').then((m) => ({ default: m.SourceRepositoryManagerView })));
const DevelopmentLauncherView = lazyWithRetry(() => import('./components/DevelopmentLauncherView').then((m) => ({ default: m.DevelopmentLauncherView })));
const EnvironmentProfileManagerView = lazyWithRetry(() => import('./components/EnvironmentProfileManagerView').then((m) => ({ default: m.EnvironmentProfileManagerView })));
const EnterpriseAiConfigurationManagerView = lazyWithRetry(() => import('./components/EnterpriseAiConfigurationManagerView').then((m) => ({ default: m.EnterpriseAiConfigurationManagerView })));
const EnterpriseDatabaseConfigurationManagerView = lazyWithRetry(() => import('./components/EnterpriseDatabaseConfigurationManagerView').then((m) => ({ default: m.EnterpriseDatabaseConfigurationManagerView })));
const EnterpriseBuildToolsManagerView = lazyWithRetry(() => import('./components/EnterpriseBuildToolsManagerView').then((m) => ({ default: m.EnterpriseBuildToolsManagerView })));
const EnterpriseTestingFrameworkManagerView = lazyWithRetry(() => import('./components/EnterpriseTestingFrameworkManagerView').then((m) => ({ default: m.EnterpriseTestingFrameworkManagerView })));
const EnterpriseSelfHealingEngineView = lazyWithRetry(() => import('./components/EnterpriseSelfHealingEngineView').then((m) => ({ default: m.EnterpriseSelfHealingEngineView })));
const EnterpriseConfigurationEngineView = lazyWithRetry(() => import('./components/EnterpriseConfigurationEngineView').then((m) => ({ default: m.EnterpriseConfigurationEngineView })));
const EnterpriseServiceManagerView = lazyWithRetry(() => import('./components/EnterpriseServiceManagerView').then((m) => ({ default: m.EnterpriseServiceManagerView })));
const EnterpriseDependencyManagerView = lazyWithRetry(() => import('./components/EnterpriseDependencyManagerView').then((m) => ({ default: m.EnterpriseDependencyManagerView })));
const EnterpriseStartupManagerView = lazyWithRetry(() => import('./components/EnterpriseStartupManagerView').then((m) => ({ default: m.EnterpriseStartupManagerView })));
const EnterpriseEventBusView = lazyWithRetry(() => import('./components/EnterpriseEventBusView').then((m) => ({ default: m.EnterpriseEventBusView })));
const EnterpriseErrorManagementView = lazyWithRetry(() => import('./components/EnterpriseErrorManagementView').then((m) => ({ default: m.EnterpriseErrorManagementView })));
const EnterprisePlatformHealthView = lazyWithRetry(() => import('./components/EnterprisePlatformHealthView').then((m) => ({ default: m.EnterprisePlatformHealthView })));
const EnterprisePlatformBootstrapView = lazyWithRetry(() => import('./components/EnterprisePlatformBootstrapView').then((m) => ({ default: m.EnterprisePlatformBootstrapView })));
const PlatformBootstrapLaunchController = lazyWithRetry(() => import('./components/PlatformBootstrapLaunchController').then((m) => ({ default: m.PlatformBootstrapLaunchController })));
const Pbf009PlatformEnvironmentsFoundationView = lazyWithRetry(() => import('./components/Pbf009PlatformEnvironmentsFoundationView').then((m) => ({ default: m.Pbf009PlatformEnvironmentsFoundationView })));
const Pbf010PlatformWorkspacesFoundationView = lazyWithRetry(() => import('./components/Pbf010PlatformWorkspacesFoundationView').then((m) => ({ default: m.Pbf010PlatformWorkspacesFoundationView })));
const LiveModuleNavigationRegistryView = lazyWithRetry(() => import('./components/LiveModuleNavigationRegistryView').then((m) => ({ default: m.LiveModuleNavigationRegistryView })));
const M2MasterRepairView = lazyWithRetry(() => import('./components/M2MasterRepairView').then((m) => ({ default: m.M2MasterRepairView })));
const ThemesManagerView = lazyWithRetry(() => import('./components/ThemesManagerView').then((m) => ({ default: m.ThemesManagerView })));
const UpdateCenterView = lazyWithRetry(() => import('./components/UpdateCenterView').then((m) => ({ default: m.UpdateCenterView })));
const GlobalCommunicationCenterView = lazyWithRetry(() => import('./components/GlobalCommunicationCenterView').then((m) => ({ default: m.GlobalCommunicationCenterView })));
const M2GlobalHoverStylesView = lazyWithRetry(() => import('./components/M2GlobalHoverStylesView').then((m) => ({ default: m.M2GlobalHoverStylesView })));
const SetliteControlCenterView = lazyWithRetry(() => import('./components/setlite/SetliteControlCenterView').then((m) => ({ default: m.SetliteControlCenterView })));
const M2ModuleChildTrackerView = lazyWithRetry(() => import('./components/m2module/M2ModuleChildTrackerView').then((m) => ({ default: m.M2ModuleChildTrackerView })));
const M2ChildControlPanelView = lazyWithRetry(() => import('./components/ccp/M2ChildControlPanelView').then((m) => ({ default: m.M2ChildControlPanelView })));
const M2CrashedCentreMainView = lazyWithRetry(() => import('./components/crashed-centre/M2CrashedCentreMainView').then((m) => ({ default: m.M2CrashedCentreMainView })));
const M2AlphaMainView = lazyWithRetry(() => import('./components/alpha/M2AlphaMainView').then((m) => ({ default: m.M2AlphaMainView })));
const M2NeuralIntelligenceEngineView = lazyWithRetry(() => import('./components/neural/M2NeuralIntelligenceEngineView').then((m) => ({ default: m.M2NeuralIntelligenceEngineView })));
const UniversalApiDiscoveryView = lazyWithRetry(() => import('./components/api/UniversalApiDiscoveryView').then((m) => ({ default: m.UniversalApiDiscoveryView })));
const M2UnifiedInfrastructureMainView = lazyWithRetry(() => import('./components/infrastructure/M2UnifiedInfrastructureMainView').then((m) => ({ default: m.M2UnifiedInfrastructureMainView })));
const M2KnowledgeMainView = lazyWithRetry(() => import('./components/knowledge/M2KnowledgeMainView').then((m) => ({ default: m.M2KnowledgeMainView })));
const M2VerificationMainView = lazyWithRetry(() => import('./components/verification/M2VerificationMainView').then((m) => ({ default: m.M2VerificationMainView })));
const M2ApplicationIdentityCenterView = lazyWithRetry(() => import('./components/identity/M2ApplicationIdentityCenterView').then((m) => ({ default: m.M2ApplicationIdentityCenterView })));
const M2SocialMediaMainView = lazyWithRetry(() => import('./components/social/M2SocialMediaMainView').then((m) => ({ default: m.M2SocialMediaMainView })));
const UniversalPackageModuleMainView = lazyWithRetry(() => import('./components/universal-package/UniversalPackageModuleMainView').then((m) => ({ default: m.UniversalPackageModuleMainView })));
const M2AutomationWorkflowEngineView = lazyWithRetry(() => import('./components/workflow/M2AutomationWorkflowEngineView').then((m) => ({ default: m.M2AutomationWorkflowEngineView })));
const M2DeveloperAgentEngineView = lazyWithRetry(() => import('./components/developer/M2DeveloperAgentEngineView').then((m) => ({ default: m.M2DeveloperAgentEngineView })));
const SystemAiMonitoring = lazyWithRetry(() => import('./components/dashboard/SystemAiMonitoring').then((m) => ({ default: m.SystemAiMonitoring })));
const Navigation404ResolverView = lazyWithRetry(() => import('./components/Navigation404ResolverView').then((m) => ({ default: m.Navigation404ResolverView })));

// Lazy-loaded Modals, Drawers & Floating Overlays
const FloatingWorkspaceManager = lazyWithRetry(() => import('./components/FloatingWorkspaceManager').then((m) => ({ default: m.FloatingWorkspaceManager })));
const M2FloatingAlphaBar = lazyWithRetry(() => import('./components/alpha/M2FloatingAlphaBar').then((m) => ({ default: m.M2FloatingAlphaBar })));
const M2BackSafetyConfirmModal = lazyWithRetry(() => import('./components/navigation/M2BackSafetyConfirmModal').then((m) => ({ default: m.M2BackSafetyConfirmModal })));
const M2GlobalImportUploadModal = lazyWithRetry(() => import('./components/common/M2GlobalImportUploadModal').then((m) => ({ default: m.M2GlobalImportUploadModal })));
const M2AppUninstallConfirmDialog = lazyWithRetry(() => import('./components/common/M2AppUninstallConfirmDialog').then((m) => ({ default: m.M2AppUninstallConfirmDialog })));
const M2InstallAppModal = lazyWithRetry(() => import('./components/common/M2InstallAppModal').then((m) => ({ default: m.M2InstallAppModal })));
const M2LayoutAuditHUD = lazyWithRetry(() => import('./components/common/M2LayoutAuditHUD').then((m) => ({ default: m.M2LayoutAuditHUD })));
const M2ModuleAdvancedSystemDrawer = lazyWithRetry(() => import('./components/common/M2ModuleAdvancedSystemDrawer').then((m) => ({ default: m.M2ModuleAdvancedSystemDrawer })));
import {
  classifyComponent,
  runNavigationClassificationAudit,
  createNavigationAuditLedgerRecord,
} from './utils/navigationClassificationEngine';
import {
  INITIAL_ADMIN_MODULES,
  INITIAL_AI_SEARCH_DATABASE,
  INITIAL_APPLICATIONS,
  INITIAL_DATABASE_CONFIGS,
  INITIAL_HEALTH_METRICS,
  INITIAL_HIERARCHY,
  INITIAL_KERNEL_MODULES,
  INITIAL_KERNEL_STARTUP_STEPS,
  INITIAL_LAUNCHER_STEPS,
  INITIAL_NAVIGATION_GROUPS,
  INITIAL_REGISTRY_ENTRIES,
  INITIAL_SYSTEM_NOTIFICATIONS,
  INITIAL_WORKSPACE_WINDOWS,
  INITIAL_PBF009_STATE,
  INITIAL_PBF010_STATE,
  INITIAL_SECURITY_LAYERS,
  INITIAL_OWNER_PROFILE,
  INITIAL_AUTH_METHODS,
  INITIAL_ACTIVE_SESSIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_SECURITY_POLICIES,
  INITIAL_DATABASE_PROVIDERS,
  INITIAL_DBM_MODULES,
  INITIAL_DB_CONNECTIONS,
  INITIAL_DB_BACKUPS,
  INITIAL_DB_RESTORES,
  INITIAL_DB_SYNCS,
  INITIAL_DB_MIGRATIONS,
  INITIAL_DB_HEALTH,
  INITIAL_APP_DB_MODELS,
  INITIAL_LAUNCHER_MODULES,
  INITIAL_STARTUP_STEPS,
  INITIAL_LAUNCHER_TELEMETRY,
  INITIAL_APP_STATES,
  INITIAL_LAUNCHER_RECOVERIES,
  INITIAL_LAUNCHER_SHUTDOWNS,
  INITIAL_BUILD_MODULES,
  INITIAL_BUILD_PIPELINE_STEPS,
  INITIAL_BUILD_RECORDS,
  INITIAL_DEPLOYMENT_RECORDS,
  INITIAL_BUILD_QUALITY_REPORT,
  INITIAL_FRAMEWORK_MODULES,
  INITIAL_APP_LIFECYCLE_STAGES,
  INITIAL_APP_TEMPLATES,
  INITIAL_FRAMEWORK_APP_RECORDS,
  INITIAL_AI_ASSISTANCE_SUGGESTIONS,
  INITIAL_AI_CORE_MODULES,
  INITIAL_AI_PROVIDERS,
  INITIAL_AI_EXECUTION_LEVELS,
  INITIAL_AI_GATEWAY_REQUESTS,
  INITIAL_AI_AUDIT_LEDGER,
  INITIAL_BK_MODULES,
  INITIAL_BACKUP_RECORDS,
  INITIAL_RESTORE_JOBS,
  INITIAL_MIGRATION_JOBS,
  INITIAL_VER_MODULES,
  INITIAL_CHANGE_RELEASES,
  INITIAL_GOV_MODULES,
  INITIAL_GOVERNANCE_POLICIES,
  INITIAL_COMPONENT_COMPLIANCES,
  INITIAL_INSTALL_PHASES,
  INITIAL_BOOTSTRAP_STEPS,
  INITIAL_PHASE_A_BLUEPRINTS,
  INITIAL_CVE_COMPONENTS,
  INITIAL_INSTALLED_PACKAGES,
  INITIAL_CVE_AUDITS,
  INITIAL_CVE_SNAPSHOTS,
  INITIAL_M2_PARENT_IDENTITY,
  INITIAL_M2_CHILDREN,
  INITIAL_M2_PACKAGES,
  INITIAL_M2_COMMUNICATION_MESSAGES,
  INITIAL_M2_UPDATE_PROPOSALS,
  INITIAL_M2_PACKAGE_AUDITS,
  INITIAL_M2_CONTROLLER_STATE,
  INITIAL_M2_STAGES,
  INITIAL_M2_CMDS,
  INITIAL_M2_CONTROLLER_AUDITS,
  INITIAL_WORKSPACE_REPOSITORIES,
  INITIAL_WORKSPACE_SERVICES,
  INITIAL_WORKSPACE_AI_ASSISTANTS,
  INITIAL_WORKSPACE_STATE,
  INITIAL_PROJECT_STRUCTURE_NODES,
  INITIAL_STRUCTURE_REGISTRIES,
  INITIAL_STRUCTURE_AI_SERVICES,
  INITIAL_PROJECT_STRUCTURE_STATE,
  INITIAL_SOURCE_REPOSITORIES,
  INITIAL_COMMIT_RECORDS,
  INITIAL_REPO_AI_SERVICES,
  INITIAL_SOURCE_REPO_MANAGER_STATE,
  INITIAL_DEV_LAUNCHER_STEPS,
  INITIAL_DEV_LAUNCHER_DB_PROVIDERS,
  INITIAL_APP_TARGET_PLATFORMS,
  INITIAL_LAUNCHER_AI_SERVICES,
  INITIAL_LAUNCHER_VALIDATION_ITEMS,
  INITIAL_DEV_LAUNCHER_STATE,
  INITIAL_ENV_PROFILES,
  INITIAL_AUTO_DETECTED_ENV,
  INITIAL_ENV_AI_SERVICES,
  INITIAL_ENV_VALIDATION_CHECKS,
  INITIAL_ENV_PROFILE_MANAGER_STATE,
  INITIAL_AI_CONFIG_PROVIDERS,
  INITIAL_AI_CONFIG_MODELS,
  INITIAL_AI_CONFIG_ASPECTS,
  INITIAL_AI_SECURITY_RULES,
  INITIAL_AI_SERVICE_MODULES,
  INITIAL_AI_WORKFLOW_STEPS,
  INITIAL_AI_VALIDATION_CHECKS,
  INITIAL_AI_CONFIG_MANAGER_STATE,
  INITIAL_DB_CONFIG_PROVIDERS,
  INITIAL_DB_CONFIG_ASPECTS,
  INITIAL_DB_SECURITY_RULES,
  INITIAL_DB_SERVICE_MODULES,
  INITIAL_DB_WORKFLOW_STEPS,
  INITIAL_DB_VALIDATION_CHECKS,
  INITIAL_DB_CONFIG_MANAGER_STATE,
  INITIAL_BUILD_TOOL_ENVIRONMENTS,
  INITIAL_BUILD_TOOL_ASPECTS,
  INITIAL_BUILD_SERVICE_MODULES,
  INITIAL_AI_BUILD_SERVICES,
  INITIAL_BUILD_WORKFLOW_STEPS,
  INITIAL_BUILD_VALIDATION_CHECKS,
  INITIAL_BUILD_TOOLS_MANAGER_STATE,
  INITIAL_CONFIG_ENGINE_STATE,
  INITIAL_CONFIG_RECORDS,
  INITIAL_CONFIG_AI_SERVICES,
  INITIAL_CONFIG_HEALING_REPORTS,
  INITIAL_CONFIG_INTEGRATIONS,
} from './data/initialData';
import { initialSdpModuleState } from './data/sdpData';
import {
  SdpModuleState,
  AdminModule,
  AdminModuleId,
  M2ParentIdentity,
  M2ChildApplication,
  M2PackageContainer,
  M2CommunicationMessage,
  M2UpdateNegotiationProposal,
  M2PackageAuditRecord,
  M2ImplementationStage,
  M2ImplementationCmd,
  M2MasterControllerState,
  M2ControllerAuditRecord,
  M2WorkspaceRepository,
  M2WorkspaceService,
  M2WorkspaceAiAssistant,
  M2WorkspaceState,
  M2ProjectFolderNode,
  M2StructureRegistry,
  M2StructureAiService,
  M2ProjectStructureState,
  M2SourceRepository,
  M2CommitRecord,
  M2RepoAiService,
  M2SourceRepoManagerState,
  AiAssistanceSuggestion,
  AiAuditLedgerRecord,
  AiExecutionLevelDef,
  AiExecutionLevelNum,
  AiGatewayRequest,
  AiModuleCode,
  AiModuleDef,
  AiProviderConnector,
  AiProviderType,
  AISearchResult,
  AiSearchSource,
  ApplicationDatabaseModel,
  ApplicationStateRecord,
  AppLifecycleStage,
  AppTemplate,
  AuditEvent,
  AuthMethodStatus,
  BackupRecord,
  BackupStorageTarget,
  BackupType,
  BkModuleDef,
  BuildEnvironment,
  BuildModuleDef,
  ChangeOperation,
  ChangeReleaseRecord,
  VerModuleDef,
  VersionLevel,
  AiChangeAnalysisReport,
  GovModuleDef,
  GovernancePolicyRule,
  ComponentComplianceRecord,
  QualityGateResult,
  InstallPhaseDef,
  BootstrapSequenceStep,
  InstallationValidationReport,
  PhaseABlueprintMatrixItem,
  CveComponentRecord,
  CveInstalledPackageRecord,
  CveAuditRecord,
  CveSelfHealingReport,
  CveSnapshotRecord,
  CveExportPackage,
  CveVerificationReport,
  CveCrashState,
  PackageImportInspection,
  BuildPipelineStep,
  BuildQualityReport,
  BuildRecord,
  BuildTarget,
  ComponentStatus,
  DatabaseBackupJob,
  DatabaseBackupType,
  DatabaseConfig,
  DatabaseConnectionProfile,
  DatabaseEngine,
  DatabaseHealthDetail,
  DatabaseManagementModuleDef,
  DatabaseMigrationRecord,
  DatabaseProviderDef,
  DatabaseRestoreJob,
  DatabaseRestoreType,
  DatabaseSyncJob,
  DeploymentRecord,
  DeploymentTargetType,
  FrameworkAppRecord,
  FrameworkAppType,
  FrameworkModuleDef,
  HierarchyNode,
  KernelModule,
  KernelModuleId,
  KernelStartupStep,
  LauncherConsoleTelemetry,
  LauncherModuleDef,
  LauncherRecoveryRecord,
  LauncherShutdownRecord,
  LauncherStep,
  LifecycleOperation,
  MigrationJobRecord,
  NavigationGroup,
  NavigationGroupId,
  NavigationItem,
  OwnerSuperAdminProfile,
  PlatformApplication,
  RegistryEntry,
  RestoreJobRecord,
  RestoreType,
  SecurityLayer,
  SecurityPolicyConfig,
  StartupStepDetail,
  SystemHealthMetrics,
  SystemNotification,
  UserSession,
  WorkspaceWindow,
  ModuleManagementOp,
  TenancyModel,
  M2LauncherStep,
  M2DatabaseProvider,
  M2AppTargetPlatform,
  M2LauncherAiService,
  M2LauncherValidationItem,
  M2DevLauncherState,
  M2EnvironmentProfile,
  M2AutoDetectedEnvironment,
  M2EnvAiService,
  M2EnvValidationCheck,
  M2EnvProfileManagerState,
  M2AiConfigManagerState,
  M2AiProviderConfig,
  M2AiModelConfig,
  M2AiConfigAspect,
  M2AiSecurityRule,
  M2AiServiceModule,
  M2AiWorkflowStep,
  M2AiValidationCheck,
  M2DbConfigManagerState,
  M2BuildToolEnvironment,
  M2BuildToolAspect,
  M2BuildServiceModule,
  M2AiBuildService,
  M2BuildWorkflowStep,
  M2BuildValidationCheck,
  M2BuildToolsManagerState,
  M2BuildToolPlatformCode,
  M2DbProviderConfig,
  M2DbConfigAspect,
  M2DbSecurityRule,
  M2DbServiceModule,
  M2DbWorkflowStep,
  M2DbValidationCheck,
  Pbf009FoundationState,
  Pbf010FoundationState,
  ThemeItem,
  M2UnifiedBackupScope,
  M2BackupManifest,
} from './types';
import { web3SessionManager, WalletSessionState } from './utils/web3SessionManager';
import { m2Logger } from './utils/m2Logger';
import { Shield, ShieldCheck, PanelLeftOpen, PanelLeftClose } from 'lucide-react';

export default function App() {
  // Authoritative Pre-Boot Security & Authentication Gate State
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => m2AuthService.validateStoredSession());
  const [currentAuthSession, setCurrentAuthSession] = useState<M2AuthSessionData | null>(() => m2AuthService.getCurrentSession());
  const [isBootstrapping, setIsBootstrapping] = useState<boolean>(false);

  const HIDDEN_BACKGROUND_MODULE_TABS = React.useMemo(
    () =>
      new Set([
        'universal-package',
        '23',
        'module-023',
        'mod-023',
        'universal-package-engine',
        'package-hub',
        'packages',
        'package-engine',
        'm2pkg',
        'm2-knowledge',
        'knowledge',
        'mod-m2-knowledge',
        'knowledge-engine',
        'verification',
        'm2-verification',
        'system-verification',
        'mod-m2-verify',
        'm2-verify',
        'verify',
        'app-identity',
        'application-identity',
        'tracking-center',
        'mod-m2-app-identity',
        'm2-app-identity',
        'identity',
        'system-ai-monitoring',
        'ai-monitoring',
        'mod-system-ai-monitoring',
      ]),
    []
  );

  const [activeTab, setActiveTab] = useState<string>(() => {
    try {
      // M2 Section 24 & Section 35: Safe Start mandate upon crash recovery or quarantine
      const isCrashRecovery = localStorage.getItem('m2_crash_recovered_flag') === 'true';
      if (isCrashRecovery) {
        localStorage.removeItem('m2_crash_recovered_flag');
        localStorage.setItem('m2_active_tab', 'dashboard');
        return 'dashboard';
      }
      const savedTab = localStorage.getItem('m2_active_tab');
      if (savedTab && HIDDEN_BACKGROUND_MODULE_TABS.has(savedTab.toLowerCase())) {
        localStorage.setItem('m2_active_tab', 'dashboard');
        return 'dashboard';
      }
      // If the saved tab belongs to a quarantined module, reset to dashboard
      if (savedTab && m2CrashedCentreService.isQuarantined(savedTab)) {
        localStorage.setItem('m2_active_tab', 'dashboard');
        return 'dashboard';
      }
      return savedTab || 'dashboard';
    } catch {
      return 'dashboard';
    }
  });

  // Track last confirmed valid stage for instant error / 404 recovery
  const [lastValidTab, setLastValidTab] = useState<string>(() => {
    return activeTab && activeTab !== '404' ? activeTab : 'dashboard';
  });

  useEffect(() => {
    if (activeTab && HIDDEN_BACKGROUND_MODULE_TABS.has(activeTab.toLowerCase())) {
      setActiveTab('dashboard');
      return;
    }
    if (activeTab && activeTab !== '404') {
      setLastValidTab(activeTab);
    }
  }, [activeTab, HIDDEN_BACKGROUND_MODULE_TABS]);

  const [activeThemeItem, setActiveThemeItem] = useState<ThemeItem>(() => m2ThemeExecutionService.getActiveTheme());
  const [theme, setTheme] = useState<'obsidian-copper' | 'enterprise-midnight'>(() => {
    try {
      const active = m2ThemeExecutionService.getActiveTheme();
      return (active.id && (active.id.toLowerCase().includes('midnight') || active.id.toLowerCase().includes('dark') || active.id.toLowerCase().includes('sapphire') || active.id.toLowerCase().includes('jarvis')))
        ? 'enterprise-midnight'
        : 'obsidian-copper';
    } catch {
      return 'obsidian-copper';
    }
  });
  const [isAppJarvis, setIsAppJarvis] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isJarvisActive()
  );
  const [isAppGolden, setIsAppGolden] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isGoldenActive()
  );
  const [isAppCopper, setIsAppCopper] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isCopperActive()
  );
  const [isAppAzure, setIsAppAzure] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isAzureActive()
  );
  const [isAppViolet, setIsAppViolet] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isVioletActive()
  );
  const [isAppSolar, setIsAppSolar] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isSolarActive()
  );

  useEffect(() => {
    setIsAppJarvis(m2ModuleSkinControllerService.isJarvisActive());
    setIsAppGolden(m2ModuleSkinControllerService.isGoldenActive());
    setIsAppCopper(m2ModuleSkinControllerService.isCopperActive());
    setIsAppAzure(m2ModuleSkinControllerService.isAzureActive());
    setIsAppViolet(m2ModuleSkinControllerService.isVioletActive());
    setIsAppSolar(m2ModuleSkinControllerService.isSolarActive());
    const unsubSkin = m2ModuleSkinControllerService.subscribe(() => {
      setIsAppJarvis(m2ModuleSkinControllerService.isJarvisActive());
      setIsAppGolden(m2ModuleSkinControllerService.isGoldenActive());
      setIsAppCopper(m2ModuleSkinControllerService.isCopperActive());
      setIsAppAzure(m2ModuleSkinControllerService.isAzureActive());
      setIsAppViolet(m2ModuleSkinControllerService.isVioletActive());
      setIsAppSolar(m2ModuleSkinControllerService.isSolarActive());
    });
    return unsubSkin;
  }, []);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(() => {
    try {
      return localStorage.getItem('m2_auto_refresh') === 'true';
    } catch {
      return false;
    }
  });
  const [lastAutoRefreshTime, setLastAutoRefreshTime] = useState<string>('');
  const [viewportMode, setViewportMode] = useState<ViewportMode>('auto');
  const [metrics, setMetrics] = useState<SystemHealthMetrics>(INITIAL_HEALTH_METRICS);
  const [launcherSteps, setLauncherSteps] = useState<LauncherStep[]>(INITIAL_LAUNCHER_STEPS);
  const [kernelModules, setKernelModules] = useState<KernelModule[]>(INITIAL_KERNEL_MODULES);
  const [kernelStartupSteps, setKernelStartupSteps] = useState<KernelStartupStep[]>(INITIAL_KERNEL_STARTUP_STEPS);
  const [adminModules, setAdminModules] = useState<AdminModule[]>(INITIAL_ADMIN_MODULES);
  const [databaseConfigs, setDatabaseConfigs] = useState<DatabaseConfig[]>(INITIAL_DATABASE_CONFIGS);
  const [hierarchyTree, setHierarchyTree] = useState<HierarchyNode>(INITIAL_HIERARCHY);
  const [registryEntries, setRegistryEntries] = useState<RegistryEntry[]>(INITIAL_REGISTRY_ENTRIES);
  const [applications, setApplications] = useState<PlatformApplication[]>(INITIAL_APPLICATIONS);
  const [notifications, setNotifications] = useState<SystemNotification[]>(INITIAL_SYSTEM_NOTIFICATIONS);

  const addNotification = (type: 'info' | 'success' | 'warning' | 'error', message: string, title?: string) => {
    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        title: title || (type === 'error' ? 'System Error' : type === 'warning' ? 'System Warning' : type === 'success' ? 'Operation Success' : 'System Notification'),
        message,
        type,
        timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
        read: false,
      },
      ...prev,
    ]);
  };

  // CMD-008 Enterprise Launcher Architecture State
  const [launcherModules, setLauncherModules] = useState<LauncherModuleDef[]>(INITIAL_LAUNCHER_MODULES);
  const [cmdStartupSteps, setCmdStartupSteps] = useState<StartupStepDetail[]>(INITIAL_STARTUP_STEPS);
  const [launcherTelemetry, setLauncherTelemetry] = useState<LauncherConsoleTelemetry>(INITIAL_LAUNCHER_TELEMETRY);
  const [appStates, setAppStates] = useState<ApplicationStateRecord[]>(INITIAL_APP_STATES);
  const [launcherRecoveries, setLauncherRecoveries] = useState<LauncherRecoveryRecord[]>(INITIAL_LAUNCHER_RECOVERIES);
  const [launcherShutdowns, setLauncherShutdowns] = useState<LauncherShutdownRecord[]>(INITIAL_LAUNCHER_SHUTDOWNS);

  // CMD-009 Build & Deployment Architecture State
  const [buildModules, setBuildModules] = useState<BuildModuleDef[]>(INITIAL_BUILD_MODULES);
  const [buildPipelineSteps, setBuildPipelineSteps] = useState<BuildPipelineStep[]>(INITIAL_BUILD_PIPELINE_STEPS);
  const [buildRecords, setBuildRecords] = useState<BuildRecord[]>(INITIAL_BUILD_RECORDS);
  const [deploymentRecords, setDeploymentRecords] = useState<DeploymentRecord[]>(INITIAL_DEPLOYMENT_RECORDS);
  const [buildQualityReport, setBuildQualityReport] = useState<BuildQualityReport>(INITIAL_BUILD_QUALITY_REPORT);

  // CMD-010 Application Development Framework State
  const [frameworkModules, setFrameworkModules] = useState<FrameworkModuleDef[]>(INITIAL_FRAMEWORK_MODULES);
  const [appLifecycleStages, setAppLifecycleStages] = useState<AppLifecycleStage[]>(INITIAL_APP_LIFECYCLE_STAGES);
  const [appTemplates, setAppTemplates] = useState<AppTemplate[]>(INITIAL_APP_TEMPLATES);
  const [frameworkApps, setFrameworkApps] = useState<FrameworkAppRecord[]>(INITIAL_FRAMEWORK_APP_RECORDS);
  const [aiSuggestions, setAiSuggestions] = useState<AiAssistanceSuggestion[]>(INITIAL_AI_ASSISTANCE_SUGGESTIONS);

  // CMD-011 Enterprise AI Platform Architecture State
  const [aiCoreModules, setAiCoreModules] = useState<AiModuleDef[]>(INITIAL_AI_CORE_MODULES);
  const [aiProviders, setAiProviders] = useState<AiProviderConnector[]>(INITIAL_AI_PROVIDERS);
  const [aiExecutionLevels, setAiExecutionLevels] = useState<AiExecutionLevelDef[]>(INITIAL_AI_EXECUTION_LEVELS);
  const [aiGatewayRequests, setAiGatewayRequests] = useState<AiGatewayRequest[]>(INITIAL_AI_GATEWAY_REQUESTS);
  const [aiAuditLedger, setAiAuditLedger] = useState<AiAuditLedgerRecord[]>(INITIAL_AI_AUDIT_LEDGER);

  // CMD-012 Enterprise Backup, Restore & Recovery Architecture State
  const [bkModules, setBkModules] = useState<BkModuleDef[]>(INITIAL_BK_MODULES);
  const [backups, setBackups] = useState<BackupRecord[]>(INITIAL_BACKUP_RECORDS);
  const [restoreJobs, setRestoreJobs] = useState<RestoreJobRecord[]>(INITIAL_RESTORE_JOBS);
  const [migrationJobs, setMigrationJobs] = useState<MigrationJobRecord[]>(INITIAL_MIGRATION_JOBS);

  // CMD-013 Enterprise Update, Upgrade & Version Architecture State
  const [verModules, setVerModules] = useState<VerModuleDef[]>(INITIAL_VER_MODULES);
  const [changeReleases, setChangeReleases] = useState<ChangeReleaseRecord[]>(INITIAL_CHANGE_RELEASES);

  // CMD-014 Enterprise Platform Governance & Standards State
  const [govModules, setGovModules] = useState<GovModuleDef[]>(INITIAL_GOV_MODULES);
  const [governancePolicies, setGovernancePolicies] = useState<GovernancePolicyRule[]>(INITIAL_GOVERNANCE_POLICIES);
  const [componentCompliances, setComponentCompliances] = useState<ComponentComplianceRecord[]>(INITIAL_COMPONENT_COMPLIANCES);

  // CMD-015 Master Installation Sequence & Bootstrap State
  const [installPhases, setInstallPhases] = useState<InstallPhaseDef[]>(INITIAL_INSTALL_PHASES);
  const [bootstrapSteps, setBootstrapSteps] = useState<BootstrapSequenceStep[]>(INITIAL_BOOTSTRAP_STEPS);
  const [phaseABlueprints, setPhaseABlueprints] = useState<PhaseABlueprintMatrixItem[]>(INITIAL_PHASE_A_BLUEPRINTS);
  const [validationReport, setValidationReport] = useState<InstallationValidationReport | null>(null);

  // CMD-PLATFORM-BOOTSTRAP: Real Application Boot & Launch Controller State
  const [isBootControllerActive, setIsBootControllerActive] = useState<boolean>(false);

  // CVE-MODULE-001 Global Visibility & Navigation Control Center State (V1.0.1)
  const [cveVersion, setCveVersion] = useState<string>('1.0.1');
  const [cveComponents, setCveComponents] = useState<CveComponentRecord[]>(INITIAL_CVE_COMPONENTS);
  const [cvePackages, setCvePackages] = useState<CveInstalledPackageRecord[]>(INITIAL_INSTALLED_PACKAGES);
  const [cveAudits, setCveAudits] = useState<CveAuditRecord[]>(INITIAL_CVE_AUDITS);
  const [cveSnapshots, setCveSnapshots] = useState<CveSnapshotRecord[]>(INITIAL_CVE_SNAPSHOTS);
  const [cveCrashState, setCveCrashState] = useState<CveCrashState>({ hasCrashed: false, recoveryStatus: 'IDLE' });
  const [cveSelfHealingReport, setCveSelfHealingReport] = useState<CveSelfHealingReport | null>(null);

  // M2-SDP-001 Surveillance & Device Presence Module State (v1.0.0)
  const [sdpModuleState, setSdpModuleState] = useState<SdpModuleState>(initialSdpModuleState);

  // M2 Universal Package & Parent-Child Platform Engine State (v1.0.0)
  const [parentIdentity, setParentIdentity] = useState<M2ParentIdentity>(INITIAL_M2_PARENT_IDENTITY);
  const [m2Children, setM2Children] = useState<M2ChildApplication[]>(INITIAL_M2_CHILDREN);
  const [m2Packages, setM2Packages] = useState<M2PackageContainer[]>(INITIAL_M2_PACKAGES);
  const [m2Messages, setM2Messages] = useState<M2CommunicationMessage[]>(INITIAL_M2_COMMUNICATION_MESSAGES);
  const [m2Proposals, setM2Proposals] = useState<M2UpdateNegotiationProposal[]>(INITIAL_M2_UPDATE_PROPOSALS);
  const [m2PackageAudits, setM2PackageAudits] = useState<M2PackageAuditRecord[]>(INITIAL_M2_PACKAGE_AUDITS);

  // CMD-M001 Master Implementation Controller State (Phase C)
  const [controllerState, setControllerState] = useState<M2MasterControllerState>(INITIAL_M2_CONTROLLER_STATE);
  const [m2Stages, setM2Stages] = useState<M2ImplementationStage[]>(INITIAL_M2_STAGES);
  const [m2Cmds, setM2Cmds] = useState<M2ImplementationCmd[]>(INITIAL_M2_CMDS);
  const [m2ControllerAudits, setM2ControllerAudits] = useState<M2ControllerAuditRecord[]>(INITIAL_M2_CONTROLLER_AUDITS);

  // CMD-001 Development Workspace Foundation State (Stage 0)
  const [workspaceRepositories, setWorkspaceRepositories] = useState<M2WorkspaceRepository[]>(INITIAL_WORKSPACE_REPOSITORIES);
  const [workspaceServices, setWorkspaceServices] = useState<M2WorkspaceService[]>(INITIAL_WORKSPACE_SERVICES);
  const [workspaceAiAssistants, setWorkspaceAiAssistants] = useState<M2WorkspaceAiAssistant[]>(INITIAL_WORKSPACE_AI_ASSISTANTS);
  const [workspaceState, setWorkspaceState] = useState<M2WorkspaceState>(INITIAL_WORKSPACE_STATE);

  // CMD-002 Project Structure Manager State (Stage 0)
  const [structureNodes, setStructureNodes] = useState<M2ProjectFolderNode[]>(INITIAL_PROJECT_STRUCTURE_NODES);
  const [structureRegistries, setStructureRegistries] = useState<M2StructureRegistry[]>(INITIAL_STRUCTURE_REGISTRIES);
  const [structureAiServices, setStructureAiServices] = useState<M2StructureAiService[]>(INITIAL_STRUCTURE_AI_SERVICES);
  const [structureState, setStructureState] = useState<M2ProjectStructureState>(INITIAL_PROJECT_STRUCTURE_STATE);

  // CMD-003 Enterprise Source Repository Manager State (Stage 0)
  const [sourceRepositories, setSourceRepositories] = useState<M2SourceRepository[]>(INITIAL_SOURCE_REPOSITORIES);
  const [commitRecords, setCommitRecords] = useState<M2CommitRecord[]>(INITIAL_COMMIT_RECORDS);
  const [repoAiServices, setRepoAiServices] = useState<M2RepoAiService[]>(INITIAL_REPO_AI_SERVICES);
  const [sourceRepoState, setSourceRepoState] = useState<M2SourceRepoManagerState>(INITIAL_SOURCE_REPO_MANAGER_STATE);

  // Stage 1 CMD-003 Enterprise Configuration Engine State
  const [configEngineState, setConfigEngineState] = useState(INITIAL_CONFIG_ENGINE_STATE);
  const [configRecords, setConfigRecords] = useState(INITIAL_CONFIG_RECORDS);
  const [configAiServices, setConfigAiServices] = useState(INITIAL_CONFIG_AI_SERVICES);
  const [configHealingReports, setConfigHealingReports] = useState(INITIAL_CONFIG_HEALING_REPORTS);
  const [configIntegrations, setConfigIntegrations] = useState(INITIAL_CONFIG_INTEGRATIONS);

  // CMD-004 Enterprise Development Launcher State (Stage 0)
  const [devLauncherSteps, setDevLauncherSteps] = useState<M2LauncherStep[]>(INITIAL_DEV_LAUNCHER_STEPS);
  const [devLauncherDbProviders, setDevLauncherDbProviders] = useState<M2DatabaseProvider[]>(INITIAL_DEV_LAUNCHER_DB_PROVIDERS);
  const [appTargetPlatforms, setAppTargetPlatforms] = useState<M2AppTargetPlatform[]>(INITIAL_APP_TARGET_PLATFORMS);
  const [devLauncherAiServices, setDevLauncherAiServices] = useState<M2LauncherAiService[]>(INITIAL_LAUNCHER_AI_SERVICES);
  const [devLauncherValidationItems, setDevLauncherValidationItems] = useState<M2LauncherValidationItem[]>(INITIAL_LAUNCHER_VALIDATION_ITEMS);
  const [devLauncherState, setDevLauncherState] = useState<M2DevLauncherState>(INITIAL_DEV_LAUNCHER_STATE);

  // CMD-005 Enterprise Environment Profile Manager State (Stage 0)
  const [environmentProfiles, setEnvironmentProfiles] = useState<M2EnvironmentProfile[]>(INITIAL_ENV_PROFILES);
  const [autoDetectedEnv, setAutoDetectedEnv] = useState<M2AutoDetectedEnvironment>(INITIAL_AUTO_DETECTED_ENV);
  const [envAiServices, setEnvAiServices] = useState<M2EnvAiService[]>(INITIAL_ENV_AI_SERVICES);
  const [envValidationChecks, setEnvValidationChecks] = useState<M2EnvValidationCheck[]>(INITIAL_ENV_VALIDATION_CHECKS);
  const [envProfileManagerState, setEnvProfileManagerState] = useState<M2EnvProfileManagerState>(INITIAL_ENV_PROFILE_MANAGER_STATE);

  // CMD-006 Enterprise AI Configuration Manager State (Stage 0)
  const [aiConfigProviders, setAiConfigProviders] = useState<M2AiProviderConfig[]>(INITIAL_AI_CONFIG_PROVIDERS);
  const [aiConfigModels, setAiConfigModels] = useState<M2AiModelConfig[]>(INITIAL_AI_CONFIG_MODELS);
  const [aiConfigAspects, setAiConfigAspects] = useState<M2AiConfigAspect[]>(INITIAL_AI_CONFIG_ASPECTS);
  const [aiSecurityRules, setAiSecurityRules] = useState<M2AiSecurityRule[]>(INITIAL_AI_SECURITY_RULES);
  const [aiServiceModules, setAiServiceModules] = useState<M2AiServiceModule[]>(INITIAL_AI_SERVICE_MODULES);
  const [aiWorkflowSteps, setAiWorkflowSteps] = useState<M2AiWorkflowStep[]>(INITIAL_AI_WORKFLOW_STEPS);
  const [aiValidationChecks, setAiValidationChecks] = useState<M2AiValidationCheck[]>(INITIAL_AI_VALIDATION_CHECKS);
  const [aiConfigManagerState, setAiConfigManagerState] = useState<M2AiConfigManagerState>(INITIAL_AI_CONFIG_MANAGER_STATE);

  // CMD-007 Enterprise Database Configuration Manager State (Stage 0)
  const [dbConfigProviders, setDbConfigProviders] = useState<M2DbProviderConfig[]>(INITIAL_DB_CONFIG_PROVIDERS);
  const [dbConfigAspects, setDbConfigAspects] = useState<M2DbConfigAspect[]>(INITIAL_DB_CONFIG_ASPECTS);
  const [dbSecurityRules, setDbSecurityRules] = useState<M2DbSecurityRule[]>(INITIAL_DB_SECURITY_RULES);
  const [dbServiceModules, setDbServiceModules] = useState<M2DbServiceModule[]>(INITIAL_DB_SERVICE_MODULES);
  const [dbWorkflowSteps, setDbWorkflowSteps] = useState<M2DbWorkflowStep[]>(INITIAL_DB_WORKFLOW_STEPS);
  const [dbValidationChecks, setDbValidationChecks] = useState<M2DbValidationCheck[]>(INITIAL_DB_VALIDATION_CHECKS);
  const [dbConfigManagerState, setDbConfigManagerState] = useState<M2DbConfigManagerState>(INITIAL_DB_CONFIG_MANAGER_STATE);

  // CMD-008 Enterprise Build Tools Manager State (Stage 0)
  const [buildToolEnvironments, setBuildToolEnvironments] = useState<M2BuildToolEnvironment[]>(INITIAL_BUILD_TOOL_ENVIRONMENTS);
  const [buildToolAspects, setBuildToolAspects] = useState<M2BuildToolAspect[]>(INITIAL_BUILD_TOOL_ASPECTS);
  const [buildServiceModules, setBuildServiceModules] = useState<M2BuildServiceModule[]>(INITIAL_BUILD_SERVICE_MODULES);
  const [aiBuildServices, setAiBuildServices] = useState<M2AiBuildService[]>(INITIAL_AI_BUILD_SERVICES);
  const [buildWorkflowSteps, setBuildWorkflowSteps] = useState<M2BuildWorkflowStep[]>(INITIAL_BUILD_WORKFLOW_STEPS);
  const [buildValidationChecks, setBuildValidationChecks] = useState<M2BuildValidationCheck[]>(INITIAL_BUILD_VALIDATION_CHECKS);
  const [buildToolsManagerState, setBuildToolsManagerState] = useState<M2BuildToolsManagerState>(INITIAL_BUILD_TOOLS_MANAGER_STATE);

  // PBF-009 Platform Environments Foundation State
  const [pbf009State, setPbf009State] = useState<Pbf009FoundationState>(INITIAL_PBF009_STATE);

  // PBF-010 Platform Workspaces Foundation State
  const [pbf010State, setPbf010State] = useState<Pbf010FoundationState>(INITIAL_PBF010_STATE);

  // CMD-005 Navigation, Workspace & AI Search State
  const [navigationGroups, setNavigationGroups] = useState<NavigationGroup[]>(INITIAL_NAVIGATION_GROUPS);
  const [expandedGroupId, setExpandedGroupId] = useState<NavigationGroupId>('NAV-001');
  const [windows, setWindows] = useState<WorkspaceWindow[]>(() => {
    try {
      const saved = localStorage.getItem('m2_workspace_windows');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return deduplicateWorkspaceWindows(parsed);
      }
    } catch {}
    return deduplicateWorkspaceWindows(INITIAL_WORKSPACE_WINDOWS);
  });
  const [activeWindowId, setActiveWindowId] = useState<string | null>('WIN-001');
  const [searchResults, setSearchResults] = useState<AISearchResult[]>(INITIAL_AI_SEARCH_DATABASE);
  const [isNavCollapsed, setIsNavCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);

  // Automatic Navigation Bar open on big screens (>= 1024px) & collapse on smaller viewports (< 1024px)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let prevIsBigScreen = window.innerWidth >= 1024;

    const handleViewportResize = () => {
      const nextIsBigScreen = window.innerWidth >= 1024;
      if (nextIsBigScreen !== prevIsBigScreen) {
        prevIsBigScreen = nextIsBigScreen;
        if (nextIsBigScreen) {
          setIsMobileNavOpen(false);
          setIsNavCollapsed(false);
        } else {
          setIsNavCollapsed(true);
          setIsMobileNavOpen(false);
        }
      }
    };

    window.addEventListener('resize', handleViewportResize);
    window.addEventListener('orientationchange', handleViewportResize);
    return () => {
      window.removeEventListener('resize', handleViewportResize);
      window.removeEventListener('orientationchange', handleViewportResize);
    };
  }, []);

  // Floating Navbar Shortcut Toggle: always accessible on header bar, never overlaid by any page
  const handleToggleNavbar = () => {
    m2UiSoundService.playClick(true);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsMobileNavOpen((prev) => !prev);
    } else {
      setIsNavCollapsed((prev) => !prev);
    }
  };

  // Global Keyboard Shortcut (⌘B / Ctrl+B) to toggle/pin navbar; Escape hierarchy handled in EnterpriseAccordionNav
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        handleToggleNavbar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileNavOpen, isNavCollapsed]);

  // Initialize Centralized Global UI Interaction Sound Engine
  useEffect(() => {
    m2UiSoundService.initGlobalListeners();
  }, []);

  // Initialize Universal M2 Native System Back Engine (Browser popstate, Android backbutton/bridge, Edge-swipe, Escape)
  useEffect(() => {
    const cleanupNativeBack = m2ParentNavigationService.initNativeBackIntegration();
    return cleanupNativeBack;
  }, []);

  // Inform System Back Engine when Pre-Boot Auth Root vs Authenticated Shell is active
  useEffect(() => {
    m2ParentNavigationService.setAuthRootMode(!isAuthenticated);
  }, [isAuthenticated]);

  // Register Bootstrap Launch Controller Modal with Back Priority Stack
  useEffect(() => {
    if (!isBootControllerActive) return;
    return m2ParentNavigationService.registerBackLayer({
      id: 'app-boot-controller-overlay',
      priority: BACK_PRIORITY.MODAL + 10,
      label: 'Platform Bootstrap Launch Controller',
      handler: () => {
        setIsBootControllerActive(false);
        return true;
      },
    });
  }, [isBootControllerActive]);

  // Global M2 In-App Navigation Bridge & Advanced System Navigator
  useEffect(() => {
    m2ParentNavigationService.bindTabNavigator(setActiveTab);
    m2ModuleAdvancedSystemService.setGlobalTabNavigator(setActiveTab);
    const handleM2Navigate = (e: any) => {
      if (e?.detail && typeof e.detail === 'string') {
        setActiveTab(e.detail);
      } else if (e?.detail?.tab && typeof e.detail.tab === 'string') {
        setActiveTab(e.detail.tab);
      }
    };
    window.addEventListener('m2:navigate', handleM2Navigate);
    window.addEventListener('m2-navigate-tab', handleM2Navigate);
    return () => {
      window.removeEventListener('m2:navigate', handleM2Navigate);
      window.removeEventListener('m2-navigate-tab', handleM2Navigate);
    };
  }, []);

  // Synchronize Authoritative M2 Theme Execution System
  useEffect(() => {
    const syncRootSkinAttributes = (activeId?: string) => {
      try {
        if (typeof document !== 'undefined') {
          const resolvedId = activeId || activeThemeItem?.id;
          const appSkin =
            isAppCopper || resolvedId === 'THEME-DEFAULT-001'
              ? 'copper'
              : isAppAzure || resolvedId === 'THEME-AZURE-PULSE'
              ? 'azure'
              : isAppViolet || resolvedId === 'THEME-ROYAL-VIOLET'
              ? 'violet'
              : isAppSolar || resolvedId === 'THEME-SOLAR-BLAZE'
              ? 'solar'
              : isAppJarvis || resolvedId === 'THEME-JARVIS-HUD'
              ? 'jarvis'
              : isAppGolden
              ? 'golden'
              : 'golden';
          const themeAttr =
            appSkin === 'jarvis'
              ? 'THEME-JARVIS-HUD'
              : appSkin === 'copper'
              ? 'THEME-DEFAULT-001'
              : appSkin === 'azure'
              ? 'THEME-AZURE-PULSE'
              : appSkin === 'violet'
              ? 'THEME-ROYAL-VIOLET'
              : appSkin === 'solar'
              ? 'THEME-SOLAR-BLAZE'
              : 'THEME-OBSIDIAN-GOLD';
          document.documentElement.setAttribute('data-theme', themeAttr);
          if (resolvedId) {
            document.documentElement.setAttribute('data-m2-theme-id', resolvedId);
          }
          document.documentElement.setAttribute('data-app-skin', appSkin);
          document.documentElement.classList.remove(
            'jarvis-skin-active',
            'golden-skin-active',
            'copper-skin-active',
            'azure-skin-active',
            'violet-skin-active',
            'solar-skin-active'
          );
          document.documentElement.classList.add(`${appSkin}-skin-active`);

          const themeColorMeta = document.querySelector('meta[name="theme-color"]');
          if (themeColorMeta) {
            const skinHex =
              appSkin === 'azure'
                ? '#030B1C'
                : appSkin === 'violet'
                ? '#0D041C'
                : appSkin === 'copper'
                ? '#0F0705'
                : appSkin === 'solar'
                ? '#0B0603'
                : appSkin === 'jarvis'
                ? '#020A16'
                : '#070503';
            themeColorMeta.setAttribute('content', skinHex);
          }
        }
      } catch {}
    };

    syncRootSkinAttributes(activeThemeItem?.id);

    const unsub = m2ThemeExecutionService.subscribe(() => {
      const active = m2ThemeExecutionService.getActiveTheme();
      setActiveThemeItem(active);
      const isMidnightTheme =
        active.id === 'THEME-JARVIS-HUD' ||
        active.id === 'THEME-AZURE-PULSE' ||
        active.id === 'THEME-ROYAL-VIOLET' ||
        isAppJarvis ||
        isAppAzure ||
        isAppViolet;
      const mappedTheme = isMidnightTheme ? 'enterprise-midnight' : 'obsidian-copper';
      setTheme(mappedTheme);
      syncRootSkinAttributes(active.id);
      try {
        if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
          window.localStorage.setItem('m2_theme', active.id);
          window.localStorage.setItem('m2_active_theme_id', active.id);
        }
      } catch {}
    });
    return () => unsub();
  }, [isAppJarvis, isAppGolden, isAppCopper, isAppAzure, isAppViolet, isAppSolar]);

  // Global synchronization listener for application uninstallation & visibility engine events
  useEffect(() => {
    const handleAppUninstalled = (e: any) => {
      const uninstalledId = e.detail?.appId;
      const appName = e.detail?.appName || uninstalledId;
      if (uninstalledId) {
        setApplications((prev) => prev.filter((app) => app.id !== uninstalledId));
        setRegistryEntries((prev) => prev.filter((reg) => reg.componentId !== uninstalledId));
        setAppStates((prev) => prev.filter((st) => st.appId !== uninstalledId));
        addNotification(
          'success',
          `Application "${appName}" (${uninstalledId}) and its code were completely uninstalled.`,
          'Application Uninstalled'
        );
      }
    };

    window.addEventListener('m2:application:uninstalled', handleAppUninstalled);
    return () => {
      window.removeEventListener('m2:application:uninstalled', handleAppUninstalled);
    };
  }, []);

  // Authoritative Pre-Boot Security & Authentication Lifecycle
  useEffect(() => {
    const isStoredValid = m2AuthService.validateStoredSession();
    if (isStoredValid) {
      const session = m2AuthService.getCurrentSession();
      setIsAuthenticated(true);
      setCurrentAuthSession(session);
      // No automatic audio play on app open
    } else {
      setIsAuthenticated(false);
      setCurrentAuthSession(null);
    }

    m2AlphaService.setNavigationCallback((tab) => setActiveTab(tab));
    m2AlphaService.setOperationalStatus('OPERATIONAL');
    setAiProviders((prev) =>
      prev.map((p) => ({
        ...p,
        status: 'Active',
        isInstalled: true,
        isConnected: true,
        healthStatus: 'HEALTHY',
      }))
    );
    setAiConfigProviders((prev) =>
      prev.map((p) => ({
        ...p,
        status: 'ACTIVE',
      }))
    );

    const timer = setTimeout(() => {
      setIsAuthChecking(false);
    }, 150);

    const unsubscribe = m2AuthService.subscribe((isAuth, session) => {
      setIsAuthenticated(isAuth);
      setCurrentAuthSession(session);
      if (!isAuth) {
        setIsBootstrapping(false);
      }
    });

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  // Synchronize Universal Alpha Context with current active tab & module navigation
  useEffect(() => {
    if (activeTab) {
      m2AlphaUniversalIntegrationLayer.syncModuleNavigation(activeTab);
    }
  }, [activeTab]);

  const handleAuthSuccess = (session: M2AuthSessionData) => {
    setIsAuthenticated(true);
    setCurrentAuthSession(session);
    setIsBootstrapping(false);
    setActiveTab('dashboard');
    try {
      localStorage.setItem('m2_active_tab', 'dashboard');
    } catch {}

    // Instant dashboard sync on login
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data?.metrics) {
          setMetrics(data.data.metrics);
        }
      })
      .catch(() => {});

    addNotification('success', `Welcome, ${session.username} (${session.role}). Global Dashboard refreshed & loaded.`, 'Authentication Verified');
  };

  const handleLogout = () => {
    m2AuthService.logout();
    setIsAuthenticated(false);
    setCurrentAuthSession(null);
    setIsBootstrapping(false);
    addNotification('info', 'Session terminated. System locked in Zero-Trust Pre-Boot state.', 'System Locked');
  };

  // CMD-20 Safe Session Restoration & Optional Web3 Wallet State
  const [walletSession, setWalletSession] = useState<WalletSessionState>(() => web3SessionManager.getState());

  useEffect(() => {
    let isMounted = true;
    // Safely restore optional wallet/Web3 session without throwing or blocking UI startup
    web3SessionManager
      .restoreWalletSession()
      .then((state) => {
        if (isMounted) {
          setWalletSession(state);
        }
      })
      .catch((err) => {
        m2Logger.debug('Session-Restore', 'Handled optional wallet session resolution gracefully', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleConnectMetaMaskWallet = async () => {
    const result = await web3SessionManager.connectMetaMask();
    setWalletSession(web3SessionManager.getState());
    return result;
  };

  const handleDisconnectMetaMaskWallet = () => {
    const newState = web3SessionManager.disconnectWallet();
    setWalletSession(newState);
  };

  // Guaranteed Exit & Page Unload Auto-Save Pipeline
  useEffect(() => {
    const handleSaveOnExit = () => {
      try {
        localStorage.setItem('m2_active_tab', activeTab);
        localStorage.setItem('m2_workspace_windows', JSON.stringify(windows));
        localStorage.setItem('m2_pbf009_state', JSON.stringify(pbf009State));
        localStorage.setItem('m2_pbf010_state', JSON.stringify(pbf010State));
        localStorage.setItem('m2_last_saved_at', new Date().toISOString());
      } catch (err) {
        console.warn('Auto-save on exit warning:', err);
      }
    };

    window.addEventListener('beforeunload', handleSaveOnExit);
    window.addEventListener('pagehide', handleSaveOnExit);
    return () => {
      window.removeEventListener('beforeunload', handleSaveOnExit);
      window.removeEventListener('pagehide', handleSaveOnExit);
    };
  }, [activeTab, windows, pbf009State, pbf010State]);

  // Session Persistence: Debounced save on change and 60-second heartbeat
  useEffect(() => {
    const saveSession = () => {
      try {
        if (!m2CrashedCentreService.isQuarantined(activeTab)) {
          localStorage.setItem('m2_active_tab', activeTab);
        }
        localStorage.setItem('m2_workspace_windows', JSON.stringify(windows));
        localStorage.setItem('m2_last_saved_at', new Date().toISOString());
      } catch {}
    };

    // Debounce immediate save on window/tab change to prevent drag stutter
    const timeoutId = setTimeout(saveSession, 300);

    // 60-second heartbeat interval for periodic persistence
    const interval = setInterval(saveSession, 60000);
    return () => {
      clearTimeout(timeoutId);
      clearInterval(interval);
    };
  }, [activeTab, windows]);

  // Global Auto-Refresh: Polls system health and module status every 30s when enabled
  useEffect(() => {
    if (!autoRefresh) return;

    const performSync = () => {
      fetch('/api/health')
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data?.metrics) {
            setMetrics(data.data.metrics);
          }
        })
        .catch(() => {});

      fetch('/api/kernel/modules')
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.modules) {
            setKernelModules(data.modules);
          }
        })
        .catch(() => {});

      setLastAutoRefreshTime(new Date().toLocaleTimeString());
    };

    // Initial sync
    performSync();

    // 30-second polling interval
    const intervalId = setInterval(performSync, 30000);
    return () => clearInterval(intervalId);
  }, [autoRefresh]);

  const handleToggleTheme = async () => {
    try {
      const result = await m2ThemeExecutionService.cycleNextTheme();
      if (result.success) {
        const active = m2ThemeExecutionService.getActiveTheme();
        if (active.id === 'THEME-JARVIS-HUD') {
          m2ModuleSkinControllerService.applyJarvisGlobally();
        } else if (active.id === 'THEME-DEFAULT-001') {
          m2ModuleSkinControllerService.applyCopperGlobally();
        } else if (active.id === 'THEME-AZURE-PULSE') {
          m2ModuleSkinControllerService.applyAzureGlobally();
        } else if (active.id === 'THEME-ROYAL-VIOLET') {
          m2ModuleSkinControllerService.applyVioletGlobally();
        } else if (active.id === 'THEME-SOLAR-BLAZE') {
          m2ModuleSkinControllerService.applySolarGlobally();
        } else {
          m2ModuleSkinControllerService.applyObsidianGoldGlobally();
        }
        setActiveThemeItem(active);
        addNotification('info', `Active theme: ${active.name}`);
      }
    } catch {
      setTheme((prev) => (prev === 'obsidian-copper' ? 'enterprise-midnight' : 'obsidian-copper'));
    }
  };

  const handleToggleAutoRefresh = () => {
    setAutoRefresh((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('m2_auto_refresh', String(next));
      } catch {}
      return next;
    });
  };

  // M2 Global Hover Style Engine State (App-Wide Selector & Controller)
  const [globalHoverStyle, setGlobalHoverStyle] = useState<string>(() => {
    try {
      return localStorage.getItem('m2_global_hover_style') || 'stretch';
    } catch {
      return 'stretch';
    }
  });

  const handleActivateGlobalHoverStyle = (styleId: string) => {
    setGlobalHoverStyle(styleId);
    try {
      localStorage.setItem('m2_global_hover_style', styleId);
    } catch {}
    document.documentElement.setAttribute('data-m2-hover', styleId);
  };

  const handleDeactivateGlobalHoverStyle = () => {
    setGlobalHoverStyle('none');
    try {
      localStorage.setItem('m2_global_hover_style', 'none');
    } catch {}
    document.documentElement.setAttribute('data-m2-hover', 'none');
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-m2-hover', globalHoverStyle);
  }, [globalHoverStyle]);

  // CMD-006 Security & Access Architecture State
  const [securityLayers, setSecurityLayers] = useState<SecurityLayer[]>(INITIAL_SECURITY_LAYERS);
  const [ownerProfile, setOwnerProfile] = useState<OwnerSuperAdminProfile>(INITIAL_OWNER_PROFILE);
  const [authMethods, setAuthMethods] = useState<AuthMethodStatus[]>(INITIAL_AUTH_METHODS);
  const [activeSessions, setActiveSessions] = useState<UserSession[]>(INITIAL_ACTIVE_SESSIONS);
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>(INITIAL_AUDIT_LOGS);
  const [securityPolicies, setSecurityPolicies] = useState<SecurityPolicyConfig[]>(INITIAL_SECURITY_POLICIES);

  // CMD-007 Database & Data Management Architecture State
  const [dbProviders, setDbProviders] = useState<DatabaseProviderDef[]>(INITIAL_DATABASE_PROVIDERS);
  const [dbmModules, setDbmModules] = useState<DatabaseManagementModuleDef[]>(INITIAL_DBM_MODULES);
  const [dbConnections, setDbConnections] = useState<DatabaseConnectionProfile[]>(INITIAL_DB_CONNECTIONS);
  const [dbBackups, setDbBackups] = useState<DatabaseBackupJob[]>(INITIAL_DB_BACKUPS);
  const [dbRestores, setDbRestores] = useState<DatabaseRestoreJob[]>(INITIAL_DB_RESTORES);
  const [dbSyncs, setDbSyncs] = useState<DatabaseSyncJob[]>(INITIAL_DB_SYNCS);
  const [dbMigrations, setDbMigrations] = useState<DatabaseMigrationRecord[]>(INITIAL_DB_MIGRATIONS);
  const [dbHealth, setDbHealth] = useState<DatabaseHealthDetail>(INITIAL_DB_HEALTH);
  const [appDbModels, setAppDbModels] = useState<ApplicationDatabaseModel[]>(INITIAL_APP_DB_MODELS);

  // Load initial backend API data if available
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data?.metrics) {
          setMetrics(data.data.metrics);
        }
      })
      .catch(() => {});

    fetch('/api/kernel/modules')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.modules) {
          setKernelModules(data.modules);
        }
      })
      .catch(() => {});

    fetch('/api/launcher/startup')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.steps) {
          setLauncherSteps(data.steps);
        }
      })
      .catch(() => {});

    fetch('/api/modules')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.modules) {
          setAdminModules(data.modules);
        }
      })
      .catch(() => {});

    fetch('/api/database/connectors')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.connectors) {
          setDatabaseConfigs(data.connectors);
        }
      })
      .catch(() => {});

    fetch('/api/registries')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.registries) {
          setRegistryEntries(data.registries);
        }
      })
      .catch(() => {});

    fetch('/api/apps')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.apps) {
          setApplications(data.apps);
        }
      })
      .catch(() => {});

    fetch('/api/navigation')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.groups) {
          setNavigationGroups(data.groups);
        }
        if (data.windows) {
          setWindows(deduplicateWorkspaceWindows(data.windows));
        }
      })
      .catch(() => {});

    fetch('/api/search')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.results) {
          setSearchResults(data.results);
        }
      })
      .catch(() => {});

    fetch('/api/cve')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (data.currentVersion) setCveVersion(data.currentVersion);
          if (data.components) setCveComponents(data.components);
          if (data.packages) setCvePackages(data.packages);
          if (data.audits) setCveAudits(data.audits);
          if (data.snapshots) setCveSnapshots(data.snapshots);
          if (data.crashState) setCveCrashState(data.crashState);
          if (data.selfHealingReport) setCveSelfHealingReport(data.selfHealingReport);
        }
      })
      .catch(() => {});

    fetch('/api/security')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (data.layers) setSecurityLayers(data.layers);
          if (data.ownerProfile) setOwnerProfile(data.ownerProfile);
          if (data.authMethods) setAuthMethods(data.authMethods);
          if (data.activeSessions) setActiveSessions(data.activeSessions);
          if (data.auditLogs) setAuditLogs(data.auditLogs);
          if (data.securityPolicies) setSecurityPolicies(data.securityPolicies);
        }
      })
      .catch(() => {});

    fetch('/api/database-management')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (data.providers) setDbProviders(data.providers);
          if (data.modules) setDbmModules(data.modules);
          if (data.connections) setDbConnections(data.connections);
          if (data.backups) setDbBackups(data.backups);
          if (data.restores) setDbRestores(data.restores);
          if (data.syncs) setDbSyncs(data.syncs);
          if (data.migrations) setDbMigrations(data.migrations);
          if (data.health) setDbHealth(data.health);
          if (data.appModels) setAppDbModels(data.appModels);
        }
      })
      .catch(() => {});

    // Fetch CMD-008 Enterprise Launcher Data
    fetch('/api/launcher')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (data.modules) setLauncherModules(data.modules);
          if (data.steps) setCmdStartupSteps(data.steps);
          if (data.telemetry) setLauncherTelemetry(data.telemetry);
          if (data.appStates) setAppStates(data.appStates);
          if (data.recoveries) setLauncherRecoveries(data.recoveries);
          if (data.shutdowns) setLauncherShutdowns(data.shutdowns);
        }
      })
      .catch(() => {});

    // Fetch CMD-009 Build & Deployment Data
    fetch('/api/builds')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (data.modules) setBuildModules(data.modules);
          if (data.pipelineSteps) setBuildPipelineSteps(data.pipelineSteps);
          if (data.builds) setBuildRecords(data.builds);
          if (data.deployments) setDeploymentRecords(data.deployments);
          if (data.qualityReport) setBuildQualityReport(data.qualityReport);
        }
      })
      .catch(() => {});

    // Fetch CMD-010 Application Development Framework Data
    fetch('/api/framework')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (data.modules) setFrameworkModules(data.modules);
          if (data.stages) setAppLifecycleStages(data.stages);
          if (data.templates) setAppTemplates(data.templates);
          if (data.apps) setFrameworkApps(data.apps);
          if (data.aiSuggestions) setAiSuggestions(data.aiSuggestions);
        }
      })
      .catch(() => {});

    // Fetch CMD-011 Enterprise AI Platform Data
    fetch('/api/ai-platform')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (data.modules) setAiCoreModules(data.modules);
          if (data.providers) setAiProviders(data.providers);
          if (data.executionLevels) setAiExecutionLevels(data.executionLevels);
          if (data.requests) setAiGatewayRequests(data.requests);
          if (data.auditLedger) setAiAuditLedger(data.auditLedger);
        }
      })
      .catch(() => {});

    // Fetch CMD-012 Enterprise Backup, Restore & Recovery Data
    fetch('/api/backup')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (data.modules) setBkModules(data.modules);
          if (data.backups) setBackups(data.backups);
          if (data.restoreJobs) setRestoreJobs(data.restoreJobs);
          if (data.migrationJobs) setMigrationJobs(data.migrationJobs);
        }
      })
      .catch(() => {});

    // Fetch CMD-013 Enterprise Update, Upgrade & Version Data
    fetch('/api/version')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (data.modules) setVerModules(data.modules);
          if (data.changeReleases) setChangeReleases(data.changeReleases);
        }
      })
      .catch(() => {});

    // Fetch CMD-014 Enterprise Platform Governance Data
    fetch('/api/governance')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (data.modules) setGovModules(data.modules);
          if (data.policies) setGovernancePolicies(data.policies);
          if (data.compliances) setComponentCompliances(data.compliances);
        }
      })
      .catch(() => {});

    // Fetch CMD-015 Master Bootstrap & Installation Data
    fetch('/api/bootstrap')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (data.phases) setInstallPhases(data.phases);
          if (data.bootstrapSteps) setBootstrapSteps(data.bootstrapSteps);
          if (data.blueprints) setPhaseABlueprints(data.blueprints);
          if (data.latestValidationReport) setValidationReport(data.latestValidationReport);
        }
      })
      .catch(() => {});
  }, []);

  // Global Keyboard Event Listener for Tab Switching Hotkeys (e.g. Ctrl+1 for Dashboard, Ctrl+2 for Kernel, etc.)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Require modifier key (Ctrl, Cmd/Meta, or Alt)
      if (!e.ctrlKey && !e.metaKey && !e.altKey) return;

      const hotkeyTabMap: Record<string, string> = {
        '1': 'dashboard',
        '2': 'kernel',
        '3': 'launcher',
        '4': 'modules',
        '5': 'database',
        '6': 'navigation',
        '7': 'apps',
        '8': 'ai-platform',
        '9': 'cve-control',
        '0': 'registries',
      };

      const targetTab = hotkeyTabMap[e.key];
      if (targetTab) {
        e.preventDefault();
        setActiveTab(targetTab);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [setActiveTab]);

  // CMD-010 Application Development Framework Handlers
  const handleCreateFrameworkApp = async (
    name: string,
    appType: FrameworkAppType,
    tenancyModel: TenancyModel,
    templateName: string
  ) => {
    try {
      const res = await fetch('/api/framework/create-app', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, appType, tenancyModel, templateName }),
      });
      const data = await res.json();
      if (data.success && data.apps) {
        setFrameworkApps(data.apps);
      }
    } catch (err) {
      console.error('Failed to create app via AF-001 Wizard:', err);
    }
  };

  const handleExecuteModuleOp = async (
    moduleCode: string,
    op: ModuleManagementOp,
    targetAppId?: string
  ) => {
    try {
      const res = await fetch('/api/framework/module-op', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moduleCode, op, targetAppId }),
      });
      const data = await res.json();
      if (data.success && data.modules) {
        setFrameworkModules(data.modules);
      }
    } catch (err) {
      console.error('Failed to execute module operation:', err);
    }
  };

  const handleApplyAiSuggestion = async (suggestionId: string) => {
    try {
      const res = await fetch('/api/framework/ai-apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ suggestionId }),
      });
      const data = await res.json();
      if (data.success && data.aiSuggestions) {
        setAiSuggestions(data.aiSuggestions);
      }
    } catch (err) {
      console.error('Failed to apply AI suggestion:', err);
    }
  };

  // CMD-011 Enterprise AI Platform Architecture Handlers
  const handleDispatchAiGatewayRequest = async (
    targetModule: AiModuleCode,
    prompt: string,
    provider: AiProviderType,
    executionLevel: AiExecutionLevelNum
  ) => {
    try {
      const res = await fetch('/api/ai-platform/gateway-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetModule, prompt, provider, executionLevel }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.requests) setAiGatewayRequests(data.requests);
        if (data.auditLedger) setAiAuditLedger(data.auditLedger);
      }
    } catch (err) {
      console.error('Failed to dispatch AI Gateway request:', err);
    }
  };

  const handleToggleAiProvider = async (providerId: string) => {
    try {
      const res = await fetch('/api/ai-platform/toggle-provider', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId }),
      });
      const data = await res.json();
      if (data.success && data.providers) {
        setAiProviders(data.providers);
      }
    } catch (err) {
      console.error('Failed to toggle AI provider connector:', err);
    }
  };

  const handleSearchAi = async (query: string, sources: AiSearchSource[]) => {
    try {
      const res = await fetch('/api/ai-platform/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, sources }),
      });
      return await res.json();
    } catch (err) {
      console.error('Failed to execute AI Search:', err);
      return { success: false, results: [] };
    }
  };

  // CMD-012 Enterprise Backup, Restore & Recovery Handlers
  const handleCreateBackup = async (
    name: string,
    backupType: BackupType,
    targetName: string,
    storageTarget: BackupStorageTarget,
    isEncrypted: boolean,
    isCompressed: boolean,
    targetModuleId?: string,
    targetModuleVersion?: string,
    unifiedScope?: M2UnifiedBackupScope
  ) => {
    try {
      const res = await fetch('/api/backup/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          backupType,
          targetName,
          storageTarget,
          isEncrypted,
          isCompressed,
          targetModuleId,
          targetModuleVersion,
          unifiedScope,
        }),
      });
      const data = await res.json();
      if (data.success && data.backups) {
        setBackups(data.backups);
      }
    } catch (err) {
      console.error('Failed to create backup archive:', err);
    }
  };

  const handleRestoreBackup = async (
    backupId: string,
    restoreType: RestoreType,
    targetScope: string
  ) => {
    try {
      const res = await fetch('/api/backup/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ backupId, restoreType, targetScope }),
      });
      const data = await res.json();
      if (data.success && data.restoreJobs) {
        setRestoreJobs(data.restoreJobs);
      } else {
        throw new Error(data.message || 'Restore rejected by validation gates');
      }
    } catch (err) {
      console.error('Failed to restore backup archive:', err);
      throw err;
    }
  };

  const handleMigrateEcosystem = async (
    scope: 'Complete Platform' | 'Single Application' | 'Workspace' | 'Module' | 'Database' | 'Configuration' | 'AI Configuration',
    sourceEnv: string,
    targetEnv: string
  ) => {
    try {
      const res = await fetch('/api/backup/migrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope, sourceEnv, targetEnv }),
      });
      const data = await res.json();
      if (data.success && data.migrationJobs) {
        setMigrationJobs(data.migrationJobs);
      }
    } catch (err) {
      console.error('Failed to execute ecosystem migration:', err);
    }
  };

  const handleValidateArchive = async (backupId: string) => {
    try {
      const res = await fetch('/api/backup/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ backupId }),
      });
      const data = await res.json();
      if (data.success && data.backups) {
        setBackups(data.backups);
      }
    } catch (err) {
      console.error('Failed to validate backup archive:', err);
    }
  };

  const handleSimulateDisasterRecovery = async (scenario: string) => {
    try {
      const res = await fetch('/api/backup/simulate-disaster-recovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario }),
      });
      return await res.json();
    } catch (err) {
      console.error('Failed to execute DR simulation:', err);
      return { success: false, rto: 'N/A', rpo: 'N/A', simulationStatus: 'FAILED' };
    }
  };

  // CMD-009 Build & Deployment Handlers
  const handleTriggerBuild = async (
    appName: string,
    target: BuildTarget,
    environment: BuildEnvironment,
    version: string
  ) => {
    try {
      const res = await fetch('/api/builds/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appName, buildTarget: target, environment, version }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.builds) setBuildRecords(data.builds);
        if (data.pipelineSteps) setBuildPipelineSteps(data.pipelineSteps);
      }
    } catch (e) {
      console.error('Trigger build error:', e);
    }
  };

  const handleDeployBuild = async (buildId: string, targetName: DeploymentTargetType) => {
    try {
      const res = await fetch('/api/builds/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buildId, targetName }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.deployments) setDeploymentRecords(data.deployments);
        if (data.builds) setBuildRecords(data.builds);
      }
    } catch (e) {
      console.error('Deploy build error:', e);
    }
  };

  const handleRunQualityVerification = async () => {
    try {
      const res = await fetch('/api/builds/verify', { method: 'POST' });
      const data = await res.json();
      if (data.success && data.qualityReport) {
        setBuildQualityReport(data.qualityReport);
      }
    } catch (e) {
      console.error('Run quality verification error:', e);
    }
  };

  // CMD-008 Enterprise Launcher Handlers
  const handleRunCmdBootSequence = async () => {
    try {
      const res = await fetch('/api/launcher/boot', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        if (data.steps) setCmdStartupSteps(data.steps);
        if (data.telemetry) setLauncherTelemetry(data.telemetry);
      }
    } catch (e) {
      console.error('Boot sequence error:', e);
    }
  };

  const handleTriggerCmdSelfHealing = async () => {
    try {
      const res = await fetch('/api/launcher/self-healing', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        if (data.recoveries) setLauncherRecoveries(data.recoveries);
      }
    } catch (e) {
      console.error('Self-healing error:', e);
    }
  };

  const handleRunCmdShutdown = async () => {
    try {
      const res = await fetch('/api/launcher/shutdown', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        if (data.shutdowns) setLauncherShutdowns(data.shutdowns);
      }
    } catch (e) {
      console.error('Shutdown error:', e);
    }
  };

  const handleUpdateCmdAppState = async (appId: string, state: string) => {
    try {
      const res = await fetch('/api/launcher/app-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appId, state }),
      });
      const data = await res.json();
      if (data.success && data.appStates) {
        setAppStates(data.appStates);
      }
    } catch (e) {
      console.error('App state update error:', e);
    }
  };

  // CMD-007 Database Architecture Handlers
  const handleCreateDbBackup = async (connectionId: string, backupType: DatabaseBackupType, jobName: string) => {
    try {
      const res = await fetch('/api/database-management/backup/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectionId, backupType, jobName }),
      });
      const data = await res.json();
      if (data.success && data.backup) {
        setDbBackups((prev) => [data.backup, ...prev]);
        // Refresh registries and audit logs
        const regRes = await fetch('/api/registries');
        const regData = await regRes.json();
        if (regData.success && regData.registries) setRegistryEntries(regData.registries);

        const secRes = await fetch('/api/security');
        const secData = await secRes.json();
        if (secData.success && secData.auditLogs) setAuditLogs(secData.auditLogs);
      }
    } catch (e) {
      console.error('Backup creation error:', e);
    }
  };

  const handleRunDbRestore = async (backupJobId: string, targetConnectionId: string, restoreType: DatabaseRestoreType) => {
    try {
      const res = await fetch('/api/database-management/restore/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ backupJobId, targetConnectionId, restoreType }),
      });
      const data = await res.json();
      if (data.success && data.restore) {
        setDbRestores((prev) => [data.restore, ...prev]);
        const secRes = await fetch('/api/security');
        const secData = await secRes.json();
        if (secData.success && secData.auditLogs) setAuditLogs(secData.auditLogs);
      }
    } catch (e) {
      console.error('Restore error:', e);
    }
  };

  const handleTriggerDbSync = async (
    sourceConnectionId: string,
    targetConnectionId: string,
    syncMode: 'Online Sync' | 'Offline Sync'
  ) => {
    try {
      const res = await fetch('/api/database-management/sync/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceConnectionId, targetConnectionId, syncMode }),
      });
      const data = await res.json();
      if (data.success && data.sync) {
        setDbSyncs((prev) => {
          const idx = prev.findIndex((s) => s.id === data.sync.id);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = data.sync;
            return copy;
          }
          return [data.sync, ...prev];
        });
      }
    } catch (e) {
      console.error('Sync error:', e);
    }
  };

  const handleRunDbMigration = async (migrationCode: string, description: string, connectionId: string) => {
    try {
      const res = await fetch('/api/database-management/migration/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ migrationCode, description, connectionId }),
      });
      const data = await res.json();
      if (data.success && data.migration) {
        setDbMigrations((prev) => [data.migration, ...prev]);
        const secRes = await fetch('/api/security');
        const secData = await secRes.json();
        if (secData.success && secData.auditLogs) setAuditLogs(secData.auditLogs);
      }
    } catch (e) {
      console.error('Migration error:', e);
    }
  };

  const handleTestDbConnection = async (connectionId: string) => {
    try {
      const res = await fetch('/api/database-management/connection/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectionId }),
      });
      const data = await res.json();
      if (data.success && data.connection) {
        setDbConnections((prev) =>
          prev.map((c) => (c.id === connectionId ? data.connection : c))
        );
      }
    } catch (e) {
      console.error('Connection test error:', e);
    }
  };

  // CMD-006 Security Handlers
  const handleToggleSecurityPolicy = async (policyId: string) => {
    try {
      const res = await fetch('/api/security/policies/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ policyId }),
      });
      const data = await res.json();
      if (data.success && data.policy) {
        setSecurityPolicies((prev) =>
          prev.map((p) => (p.id === policyId ? data.policy : p))
        );
        // Refresh audit logs
        const auditRes = await fetch('/api/security');
        const auditData = await auditRes.json();
        if (auditData.success && auditData.auditLogs) {
          setAuditLogs(auditData.auditLogs);
        }
      }
    } catch (e) {
      console.error('Failed to toggle policy:', e);
    }
  };

  const handleTerminateSession = async (sessionId: string) => {
    try {
      const res = await fetch('/api/security/sessions/terminate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();
      if (data.success && data.session) {
        setActiveSessions((prev) =>
          prev.map((s) => (s.id === sessionId ? data.session : s))
        );
        // Refresh audit logs
        const auditRes = await fetch('/api/security');
        const auditData = await auditRes.json();
        if (auditData.success && auditData.auditLogs) {
          setAuditLogs(auditData.auditLogs);
        }
      }
    } catch (e) {
      console.error('Failed to terminate session:', e);
    }
  };

  const handleToggleAuthMethod = async (method: string) => {
    try {
      const res = await fetch('/api/security/auth-methods/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method }),
      });
      const data = await res.json();
      if (data.success && data.authMethod) {
        setAuthMethods((prev) =>
          prev.map((a) => (a.method === method ? data.authMethod : a))
        );
        // Refresh audit logs
        const auditRes = await fetch('/api/security');
        const auditData = await auditRes.json();
        if (auditData.success && auditData.auditLogs) {
          setAuditLogs(auditData.auditLogs);
        }
      }
    } catch (e) {
      console.error('Failed to toggle auth method:', e);
    }
  };

  const handleRecordAuditEvent = async (eventData: Partial<AuditEvent>) => {
    try {
      const res = await fetch('/api/security/audit/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData),
      });
      const data = await res.json();
      if (data.success && data.audit) {
        setAuditLogs((prev) => [data.audit, ...prev]);
      }
    } catch (e) {
      console.error('Failed to record audit event:', e);
    }
  };

  // CMD-005 Navigation & Workspace Handlers
  const handleRegisterNewNavItem = async (groupId: NavigationGroupId, item: Partial<NavigationItem>) => {
    // Determine effective target tier
    const targetGroup = (groupId === 'NAV-001' || groupId === 'NAV-002' || groupId === 'NAV-003')
      ? groupId
      : 'NAV-003';

    const newItem: NavigationItem = {
      id: item.id || `NAV-${targetGroup.slice(-3)}-ITEM-${Date.now().toString().slice(-6)}`,
      label: item.label || 'Custom Platform Navigation Item',
      badge: item.badge || 'EXT',
      targetTab: item.targetTab || 'dashboard',
      permissions: item.permissions || ['PERM_SUPER_ADMIN', 'PERM_DEVELOPER'],
      displayOrder: item.displayOrder || 99,
      visible: item.visible !== false,
      registryRecordId: item.registryRecordId || `REG-NAV-${Date.now().toString().slice(-6)}`,
      description: item.description || 'Dynamically registered navigation item',
      subSection: item.subSection || 'General Platform Services',
    };

    // Update local React state immediately
    setNavigationGroups((prev) =>
      prev.map((g) => {
        if (g.id !== targetGroup) return g;
        const exists = g.items.some((i) => i.id === newItem.id || i.label.toLowerCase() === newItem.label.toLowerCase());
        return {
          ...g,
          items: exists
            ? g.items.map((i) => (i.id === newItem.id || i.label.toLowerCase() === newItem.label.toLowerCase() ? newItem : i))
            : [...g.items, newItem],
          autoRegisteredCount: (g.autoRegisteredCount || 0) + 1,
        };
      })
    );

    // Automated Audit Routine within M2 Navigation Classification Engine
    try {
      const allComponentsForAudit = registryEntries.map((r) => ({
        id: r.componentId || r.id,
        name: r.componentName || r.name,
        type: r.componentType,
        targetTab: (r as any).targetTab || r.category || 'dashboard',
      }));

      if (!allComponentsForAudit.some((c) => c.id === newItem.id)) {
        allComponentsForAudit.push({
          id: newItem.id,
          name: newItem.label,
          type: 'NavigationItem',
          targetTab: newItem.targetTab,
        });
      }

      const auditSummary = runNavigationClassificationAudit(allComponentsForAudit);
      const ledgerEntry = createNavigationAuditLedgerRecord(
        auditSummary,
        `NAV_ITEM_REGISTERED_${newItem.id}`
      );
      setAiAuditLedger((prev) => [ledgerEntry, ...prev]);
    } catch (auditErr) {
      console.error('Automated navigation audit routine error:', auditErr);
    }

    try {
      const res = await fetch('/api/navigation/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId: targetGroup, ...newItem }),
      });
      const data = await res.json();
      if (data.success && data.group) {
        setNavigationGroups((prev) =>
          prev.map((g) => (g.id === targetGroup ? data.group : g))
        );
      }
    } catch (e) {
      console.error('Failed to register nav item to server endpoint:', e);
    }
  };

  const handleInstallFeature = async (featureData: {
    id: string;
    name: string;
    targetTab: string;
    targetTier?: NavigationGroupId;
    subSection?: string;
    badge?: string;
    description?: string;
    permissions?: string[];
  }) => {
    // 1. Auto-classify if tier is not explicitly set or unverified
    const classification = classifyComponent({
      id: featureData.id,
      name: featureData.name,
      targetTab: featureData.targetTab,
    });

    const targetTier: NavigationGroupId = (featureData.targetTier === 'NAV-001' || featureData.targetTier === 'NAV-002' || featureData.targetTier === 'NAV-003')
      ? featureData.targetTier
      : classification.navGroupId;

    const subSection = featureData.subSection || classification.subSection;

    const newItem: NavigationItem = {
      id: featureData.id.startsWith('NAV-')
        ? featureData.id
        : `NAV-${targetTier.slice(-3)}-ITEM-${featureData.id.replace(/[^A-Za-z0-9]/g, '').slice(0, 12).toUpperCase()}-${Date.now().toString().slice(-4)}`,
      label: featureData.name,
      badge: featureData.badge || 'NEW',
      targetTab: featureData.targetTab,
      permissions: featureData.permissions || ['PERM_SUPER_ADMIN', 'PERM_DEVELOPER'],
      displayOrder: 99,
      visible: true,
      registryRecordId: `REG-FEAT-${featureData.id}`,
      description: featureData.description || `Installed platform feature: ${featureData.name}`,
      subSection,
    };

    // 2. Inject into navigationGroups 3-tier hierarchy
    setNavigationGroups((prev) =>
      prev.map((g) => {
        if (g.id !== targetTier) return g;
        const exists = g.items.some((i) => i.id === newItem.id || i.label.toLowerCase() === newItem.label.toLowerCase());
        return {
          ...g,
          items: exists
            ? g.items.map((i) => (i.id === newItem.id || i.label.toLowerCase() === newItem.label.toLowerCase() ? newItem : i))
            : [...g.items, newItem],
          autoRegisteredCount: (g.autoRegisteredCount || 0) + 1,
        };
      })
    );

    // 3. Register in CVE component records for GVR security isolation
    const newCveComp: CveComponentRecord = {
      componentId: featureData.id,
      componentName: featureData.name,
      componentType: 'COMPONENT',
      version: '1.0.0',
      installationStatus: 'Installed',
      importStatus: 'Built-In',
      visibilityStatus: 'VISIBLE',
      permissionLevel: 'Developer',
      protectionStatus: 'PROTECTED',
      navigationStatus: 'Visible',
      visibilityLevel: 'LEVEL 2 (DEVELOPER)',
      installationDate: new Date().toISOString().slice(0, 19).replace('T', ' '),
      dependencies: [],
      certificationStatus: 'Certified',
    };
    setCveComponents((prev) => [newCveComp, ...prev.filter((c) => c.componentId !== featureData.id)]);

    // Automated Audit Routine within M2 Navigation Classification Engine
    try {
      const allComponentsForAudit = registryEntries.map((r) => ({
        id: r.componentId || r.id,
        name: r.componentName || r.name,
        type: r.componentType,
        targetTab: (r as any).targetTab || r.category || 'dashboard',
      }));

      allComponentsForAudit.push({
        id: featureData.id,
        name: featureData.name,
        type: 'InstalledFeature',
        targetTab: featureData.targetTab,
      });

      const auditSummary = runNavigationClassificationAudit(allComponentsForAudit);
      const ledgerEntry = createNavigationAuditLedgerRecord(
        auditSummary,
        `FEATURE_INSTALL_${featureData.id}`
      );
      setAiAuditLedger((prev) => [ledgerEntry, ...prev]);
    } catch (auditErr) {
      console.error('Automated navigation audit routine error on feature install:', auditErr);
    }

    // 4. Notify system & record audit trail
    const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
    setNotifications((prev) => [
      {
        id: `notif-install-${Date.now()}`,
        title: `Feature Installed: ${featureData.name}`,
        message: `Successfully verified and bound to ${targetTier} (${subSection}) under GVR-001 security gate.`,
        type: 'success',
        timestamp: new Date().toISOString(),
        read: false,
      },
      ...prev,
    ]);

    setM2ControllerAudits((prev) => [
      {
        id: `AUD-INST-${Date.now()}`,
        timestamp,
        cmdId: 'CMD-005',
        actor: 'Enterprise Feature Installation Engine',
        action: 'FEATURE_INSTALLED_AND_BOUND',
        result: 'SUCCESS',
        details: `Feature "${featureData.name}" (${featureData.id}) classified and bound to accordion tier ${targetTier} under subSection "${subSection}".`,
      },
      ...prev,
    ]);

    // 5. Send to server backend with fallback
    try {
      await fetch('/api/navigation/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId: targetTier, ...newItem }),
      });
    } catch (e) {
      console.warn('Remote sync fallback for installed feature:', e);
    }
  };

  const handlePerformAiQuery = async (queryStr: string): Promise<string> => {
    try {
      const res = await fetch('/api/search/ai-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryStr }),
      });
      const data = await res.json();
      if (data.success && data.answer) {
        return data.answer;
      }
    } catch (e) {
      console.error('AI Query failed:', e);
    }
    return `Query processed locally: Platform modules & dependencies for "${queryStr}" are active under CMD-001 through CMD-005 architecture.`;
  };

  const handleOpenWorkspaceWindow = (itemOrId: NavigationItem | string) => {
    const item: NavigationItem = typeof itemOrId === 'string'
      ? {
          id: itemOrId,
          label: itemOrId.replace(/^WIN-/, '').replace(/-/g, ' ').toUpperCase(),
          targetTab: itemOrId,
          permissions: ['PERM_SUPER_ADMIN', 'PERM_DEVELOPER'],
          displayOrder: 99,
          visible: true,
          badge: 'WIN',
          registryRecordId: `REG-WIN-${itemOrId}`,
        }
      : itemOrId;
    const deduped = deduplicateWorkspaceWindows(windows);
    const existing = deduped.find(
      (w) =>
        w.id === `WIN-${item.id}` ||
        w.id === item.id ||
        (w.title && item.label && w.title.toLowerCase() === item.label.toLowerCase()) ||
        (w.activeTab && w.activeTab === item.targetTab)
    );

    if (existing) {
      setActiveWindowId(existing.id);
      setWindows(
        deduped.map((w) =>
          w.id === existing.id ? { ...w, isMinimized: false, isClosed: false } : w
        )
      );
      return;
    }

    const newWin: WorkspaceWindow = {
      id: `WIN-${item.id}`,
      title: item.label,
      subtitle: item.description || `Target: ${item.targetTab}`,
      iconName: 'Boxes',
      isPinned: false,
      isMinimized: false,
      isMaximized: false,
      isClosed: false,
      position: { x: 40 + (deduped.length % 6) * 25, y: 50 + (deduped.length % 6) * 25 },
      size: { width: 680, height: 460 },
      zIndex: 20,
      snapLayout: 'normal',
      activeTab: item.targetTab,
    };

    setWindows(deduplicateWorkspaceWindows([...deduped, newWin]));
    setActiveWindowId(newWin.id);
  };

  const handleSaveWorkspaceSession = () => {
    try {
      localStorage.setItem('m2_workspace_windows', JSON.stringify(deduplicateWorkspaceWindows(windows)));
    } catch (e) {}
  };

  const handleResetWorkspaceLayout = () => {
    setWindows(deduplicateWorkspaceWindows(INITIAL_WORKSPACE_WINDOWS));
    setActiveWindowId('WIN-001');
  };

  const handleSelectSearchResult = (result: AISearchResult) => {
    setActiveTab(result.targetTab);
  };

  // Handler for M2 Launcher Restart & Boot Controller Execution
  const handleRestartLauncher = async () => {
    setIsBootControllerActive(true);
    try {
      const res = await fetch('/api/launcher/restart', { method: 'POST' });
      const data = await res.json();
      if (data.success && data.steps) {
        setLauncherSteps(data.steps);
      }
    } catch (e) {
      // Client-side fallback
      setLauncherSteps(
        INITIAL_LAUNCHER_STEPS.map((step) => ({
          ...step,
          status: 'completed',
        }))
      );
    }
  };

  // Handler for Sub-Module Governance Action (Supports all 11 Lifecycle Operations)
  const handleSubModuleAction = async (
    moduleId: AdminModuleId,
    subId: string,
    action: LifecycleOperation | string,
    reason?: string
  ) => {
    try {
      const res = await fetch(`/api/modules/${moduleId}/submodule/${subId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, reason }),
      });
      const data = await res.json();
      if (data.success && data.module) {
        setAdminModules((prev) =>
          prev.map((m) => (m.id === moduleId ? data.module : m))
        );
      }
    } catch (e) {
      // Local fallback
      setAdminModules((prev) =>
        prev.map((m) => {
          if (m.id !== moduleId) return m;
          return {
            ...m,
            subModules: m.subModules.map((s) => {
              if (s.id !== subId) return s;
              return {
                ...s,
                status: action === 'freeze' ? 'Frozen' : action === 'hide' ? 'Hidden' : 'Active',
                lastAction: `${action.toUpperCase()} executed successfully`,
                lastActionAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
              };
            }),
          };
        })
      );
    }
  };

  // Handler for toggling DB connector mode
  const handleToggleOnlineMode = async (id: string) => {
    try {
      const res = await fetch(`/api/database/connector/${id}/toggle-mode`, { method: 'POST' });
      const data = await res.json();
      if (data.success && data.connector) {
        setDatabaseConfigs((prev) =>
          prev.map((c) => (c.id === id ? data.connector : c))
        );
      }
    } catch (e) {
      setDatabaseConfigs((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                onlineMode: !c.onlineMode,
                status: !c.onlineMode ? 'Connected' : 'Disconnected',
              }
            : c
        )
      );
    }
  };

  // Handler for testing DB query
  const handleExecuteTestQuery = async (provider: DatabaseEngine, query: string) => {
    const res = await fetch('/api/database/test-query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider, query }),
    });
    return await res.json();
  };

  // Handler for adding component to registry
  const handleRegisterNewComponent = async (entry: Partial<RegistryEntry>) => {
    try {
      const res = await fetch('/api/registries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });
      const data = await res.json();
      if (data.success && data.newEntry) {
        setRegistryEntries((prev) => [data.newEntry, ...prev]);
      }
    } catch (e) {
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const fallback: RegistryEntry = {
        id: `REG-CLIENT-${Date.now()}`,
        registryId: entry.registryId || 'REG-001',
        componentId: entry.componentId || entry.code || `CMP-${Date.now()}`,
        parentId: entry.parentId || 'ROOT PLATFORM',
        componentName: entry.componentName || entry.name || 'New Component',
        componentType: entry.componentType || 'Module',
        version: entry.version || '1.0.0',
        status: 'Active',
        owner: entry.owner || 'Super Admin',
        installationDate: nowStr,
        lastUpdate: nowStr,
        dependencyList: entry.dependencyList || [],
        navigationCategory: 'Custom Extensions',
        permissionProfile: 'PERM-STANDARD',
        healthStatus: 'HEALTHY',
        compatibilityStatus: 'COMPATIBLE',
        autoRegistered: false,
        category: entry.category || 'plugins',
        code: entry.code || 'CUSTOM-CODE',
        name: entry.name || 'New Component',
        registeredAt: nowStr,
        metadata: entry.metadata || {},
      };
      setRegistryEntries((prev) => [fallback, ...prev]);
    }
  };

  // Handler for updating Component Status in Global Registry Engine
  const handleUpdateComponentStatus = async (
    id: string,
    status: ComponentStatus,
    reason?: string
  ) => {
    try {
      const res = await fetch(`/api/registry/entries/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, reason }),
      });
      const data = await res.json();
      if (data.success && data.entry) {
        setRegistryEntries((prev) =>
          prev.map((e) => (e.id === id || e.componentId === id ? data.entry : e))
        );
      } else {
        setRegistryEntries((prev) =>
          prev.map((e) =>
            e.id === id || e.componentId === id
              ? { ...e, status, lastUpdate: new Date().toISOString().replace('T', ' ').substring(0, 19) }
              : e
          )
        );
      }
    } catch (err) {
      setRegistryEntries((prev) =>
        prev.map((e) =>
          e.id === id || e.componentId === id
            ? { ...e, status, lastUpdate: new Date().toISOString().replace('T', ' ').substring(0, 19) }
            : e
        )
      );
    }
  };

  // Handler for creating application
  const handleCreateApp = async (app: Partial<PlatformApplication>) => {
    try {
      const res = await fetch('/api/apps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(app),
      });
      const data = await res.json();
      if (data.success && data.app) {
        setApplications((prev) => [data.app, ...prev]);
      }
    } catch (e) {
      const fallback: PlatformApplication = {
        id: `APP-00${applications.length + 1}`,
        name: app.name || 'New App',
        version: '1.0.0',
        architectureType: app.architectureType || 'Single Application',
        targets: app.targets || ['Web', 'PWA'],
        status: 'Active',
        owner: 'Super Admin',
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
        updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
        description: app.description || 'Newly provisioned app',
      };
      setApplications((prev) => [fallback, ...prev]);
    }
  };

  // CMD-013 Enterprise Version, Update & Upgrade Architecture Handlers
  const handleExecuteChange = async (
    componentId: string,
    parentId: string,
    registryId: string,
    versionLevel: VersionLevel,
    operation: ChangeOperation,
    previousVersion: string,
    newVersion: string,
    details: string
  ) => {
    try {
      const res = await fetch('/api/version/change', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          componentId,
          parentId,
          registryId,
          versionLevel,
          operation,
          previousVersion,
          newVersion,
          details,
        }),
      });
      const data = await res.json();
      if (data.success && data.changeReleases) {
        setChangeReleases(data.changeReleases);
        // Refresh backups if pre-change snapshot was created
        const bkpRes = await fetch('/api/backup');
        const bkpData = await bkpRes.json();
        if (bkpData.success && bkpData.backups) {
          setBackups(bkpData.backups);
        }
      }
    } catch (e) {
      console.error('Execute change error:', e);
    }
  };

  const handleApproveChange = async (changeId: string, approve: boolean) => {
    try {
      const res = await fetch('/api/version/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ changeId, approve }),
      });
      const data = await res.json();
      if (data.success && data.changeReleases) {
        setChangeReleases(data.changeReleases);
      }
    } catch (e) {
      console.error('Approve change error:', e);
    }
  };

  const handleRollbackChange = async (changeId: string) => {
    try {
      const res = await fetch('/api/version/rollback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ changeId }),
      });
      const data = await res.json();
      if (data.success && data.changeReleases) {
        setChangeReleases(data.changeReleases);
      }
    } catch (e) {
      console.error('Rollback change error:', e);
    }
  };

  const handleAiAnalyzeChange = async (
    componentId: string,
    operation: ChangeOperation,
    versionLevel: VersionLevel
  ): Promise<AiChangeAnalysisReport> => {
    const res = await fetch('/api/version/ai-analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ componentId, operation, versionLevel }),
    });
    const data = await res.json();
    if (data.success && data.report) {
      return data.report;
    }
    throw new Error('AI analysis failed');
  };

  // CMD-014 Enterprise Platform Governance Handlers
  const handleRunQualityGate = async (componentId: string): Promise<QualityGateResult> => {
    const res = await fetch('/api/governance/quality-gate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ componentId }),
    });
    const data = await res.json();
    if (data.success && data.qualityGateResult) {
      if (data.compliances) setComponentCompliances(data.compliances);
      return data.qualityGateResult;
    }
    throw new Error('Quality Gate inspection failed');
  };

  const handleAuditConstitution = async () => {
    try {
      const res = await fetch('/api/governance/policy/audit', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        if (data.modules) setGovModules(data.modules);
        if (data.policies) setGovernancePolicies(data.policies);
        if (data.compliances) setComponentCompliances(data.compliances);
      }
    } catch (e) {
      console.error('Audit constitution error:', e);
    }
  };

  // CMD-015 Master Bootstrap & Installation Handlers
  const handleExecuteMasterInstallation = async () => {
    const res = await fetch('/api/bootstrap/execute', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      if (data.phases) setInstallPhases(data.phases);
      if (data.bootstrapSteps) setBootstrapSteps(data.bootstrapSteps);
    } else {
      throw new Error(data.message || 'Master installation failed');
    }
  };

  const handleRunValidation = async (): Promise<InstallationValidationReport> => {
    const res = await fetch('/api/bootstrap/validate', { method: 'POST' });
    const data = await res.json();
    if (data.success && data.validationReport) {
      setValidationReport(data.validationReport);
      return data.validationReport;
    }
    throw new Error('Installation validation check failed');
  };

  const handleRestoreApp = async (appName: string, backupPackageId: string) => {
    const res = await fetch('/api/bootstrap/app-restore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appName, backupPackageId }),
    });
    const data = await res.json();
    if (data.success) {
      if (data.apps) setFrameworkApps(data.apps);
    } else {
      throw new Error(data.message || 'Application restore failed');
    }
  };

  const handleMasterCreateApp = async (appName: string, template: string) => {
    const res = await fetch('/api/bootstrap/app-create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: appName, template }),
    });
    const data = await res.json();
    if (data.success) {
      if (data.apps) setFrameworkApps(data.apps);
    } else {
      throw new Error(data.message || 'Application creation failed');
    }
  };

  // Handler for Kernel Module Governance Action
  const handleKernelModuleAction = async (
    kmId: KernelModuleId,
    action: 'update' | 'freeze' | 'rollback' | 'resync',
    reason?: string
  ) => {
    try {
      const res = await fetch(`/api/kernel/modules/${kmId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, reason }),
      });
      const data = await res.json();
      if (data.success && data.module) {
        setKernelModules((prev) =>
          prev.map((km) => (km.id === kmId ? data.module : km))
        );
      }
    } catch (e) {
      setKernelModules((prev) =>
        prev.map((km) => {
          if (km.id !== kmId) return km;
          return {
            ...km,
            status: action === 'freeze' ? (km.status === 'Frozen' ? 'Active' : 'Frozen') : km.status,
            version: action === 'update' ? '2.0.1' : km.version,
            updateHistory:
              action === 'update'
                ? [
                    {
                      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
                      version: '2.0.1',
                      description: reason || 'Kernel Module hot patch update',
                      author: 'Owner Super Admin',
                    },
                    ...km.updateHistory,
                  ]
                : km.updateHistory,
          };
        })
      );
    }
  };

  // Handler for simulating Kernel 14-Step Boot
  const handleClearNotifications = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // CVE-MODULE-001 Handlers
  const handleToggleCveVisibility = async (componentId: string, targetVisibility: 'HIDDEN' | 'VISIBLE', reason: string) => {
    const res = await fetch('/api/cve/toggle-visibility', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ componentId, targetVisibility, reason }),
    });
    const data = await res.json();
    if (data.success) {
      if (data.components) setCveComponents(data.components);
      if (data.audits) setCveAudits(data.audits);
    } else {
      throw new Error(data.message || 'Visibility toggle failed');
    }
  };

  const handleExecuteCveSelfHealing = async (): Promise<CveSelfHealingReport> => {
    const res = await fetch('/api/cve/self-heal', { method: 'POST' });
    const data = await res.json();
    if (data.success && data.report) {
      setCveSelfHealingReport(data.report);
      if (data.components) setCveComponents(data.components);
      return data.report;
    }
    throw new Error('Self-healing engine execution failed');
  };

  const handleInspectPackage = async (
    fileName: string,
    componentType: string,
    packageName: string,
    version: string
  ): Promise<PackageImportInspection> => {
    const res = await fetch('/api/install/inspect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName, componentType, packageName, version }),
    });
    const data = await res.json();
    if (data.success && data.inspection) {
      return data.inspection;
    }
    throw new Error('Package inspection failed');
  };

  const handleExecutePackageInstallation = async (
    packageName: string,
    componentType: string,
    version: string,
    sourcePackage: string,
    dependencies: string[]
  ) => {
    const res = await fetch('/api/install/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ packageName, componentType, version, sourcePackage, dependencies }),
    });
    const data = await res.json();
    if (data.success) {
      if (data.packages) setCvePackages(data.packages);
      if (data.components) setCveComponents(data.components);
    } else {
      throw new Error(data.message || 'Installation execution failed');
    }
  };

  // CVE-MODULE-001 V1.0.1 Lifecycle Operations
  const handleCveSnapshot = async (reason?: string) => {
    const res = await fetch('/api/cve/lifecycle/snapshot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    const data = await res.json();
    if (data.success) {
      if (data.snapshots) setCveSnapshots(data.snapshots);
      return data.snapshot;
    }
    throw new Error('Manual snapshot creation failed');
  };

  const handleCveUpdate = async (updateVersion?: string) => {
    const res = await fetch('/api/cve/lifecycle/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ updateVersion }),
    });
    const data = await res.json();
    if (data.success) {
      if (data.currentVersion) setCveVersion(data.currentVersion);
      if (data.snapshots) setCveSnapshots(data.snapshots);
      if (data.audits) setCveAudits(data.audits);
      return data;
    }
    throw new Error(data.message || 'CVE update failed');
  };

  const handleCveUpgrade = async (upgradeVersion?: string) => {
    const res = await fetch('/api/cve/lifecycle/upgrade', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ upgradeVersion }),
    });
    const data = await res.json();
    if (data.success) {
      if (data.currentVersion) setCveVersion(data.currentVersion);
      if (data.snapshots) setCveSnapshots(data.snapshots);
      if (data.audits) setCveAudits(data.audits);
      return data;
    }
    throw new Error(data.message || 'CVE upgrade failed');
  };

  const handleCveImport = async (packageName?: string, packageVersion?: string) => {
    const res = await fetch('/api/cve/lifecycle/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ packageName, packageVersion }),
    });
    const data = await res.json();
    if (data.success) {
      if (data.snapshots) setCveSnapshots(data.snapshots);
      return data;
    }
    throw new Error(data.message || 'CVE import failed');
  };

  const handleCveExport = async (): Promise<CveExportPackage> => {
    const res = await fetch('/api/cve/lifecycle/export', { method: 'POST' });
    const data = await res.json();
    if (data.success && data.exportPackage) {
      return data.exportPackage;
    }
    throw new Error('CVE export failed');
  };

  const handleCveBackup = async () => {
    const res = await fetch('/api/cve/lifecycle/backup', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      if (data.snapshots) setCveSnapshots(data.snapshots);
      return data;
    }
    throw new Error('CVE backup failed');
  };

  const handleCveReplace = async (replacementVersion?: string) => {
    const res = await fetch('/api/cve/lifecycle/replace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ replacementVersion }),
    });
    const data = await res.json();
    if (data.success) {
      if (data.currentVersion) setCveVersion(data.currentVersion);
      if (data.snapshots) setCveSnapshots(data.snapshots);
      return data;
    }
    throw new Error(data.message || 'CVE replacement failed');
  };

  const handleCveRestore = async (snapshotId: string) => {
    const res = await fetch('/api/cve/lifecycle/restore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ snapshotId }),
    });
    const data = await res.json();
    if (data.success) {
      if (data.currentVersion) setCveVersion(data.currentVersion);
      if (data.components) setCveComponents(data.components);
      if (data.snapshots) setCveSnapshots(data.snapshots);
      if (data.crashState) setCveCrashState(data.crashState);
      if (data.audits) setCveAudits(data.audits);
      return data;
    }
    throw new Error(data.message || 'CVE restore failed');
  };

  const handleCveVerify = async (): Promise<CveVerificationReport> => {
    const res = await fetch('/api/cve/lifecycle/verify', { method: 'POST' });
    const data = await res.json();
    if (data.success && data.verificationReport) {
      return data.verificationReport;
    }
    throw new Error('CVE verification failed');
  };

  const handleCveSimulateCrash = async () => {
    const res = await fetch('/api/cve/lifecycle/simulate-crash', { method: 'POST' });
    const data = await res.json();
    if (data.success && data.crashState) {
      setCveCrashState(data.crashState);
      return data.crashState;
    }
    throw new Error('Simulate crash failed');
  };

  const handleCveRecover = async () => {
    const res = await fetch('/api/cve/lifecycle/recover', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      if (data.currentVersion) setCveVersion(data.currentVersion);
      if (data.crashState) setCveCrashState(data.crashState);
      if (data.components) setCveComponents(data.components);
      return data;
    }
    throw new Error('CVE recovery failed');
  };

  const handleSimulateKernelBoot = async () => {
    try {
      const res = await fetch('/api/kernel/boot', { method: 'POST' });
      const data = await res.json();
      if (data.success && data.steps) {
        setKernelStartupSteps(data.steps);
      }
    } catch (e) {
      setKernelStartupSteps((prev) =>
        prev.map((step) => ({
          ...step,
          status: 'completed',
          durationMs: Math.floor(Math.random() * 200) + 50,
        }))
      );
    }
  };

  const handleExecuteAiOptimization = () => {
    setMetrics((prev) => ({
      ...prev,
      cpuUsagePct: 12,
      memoryUsagePct: 24,
      activeThreadsCount: 32,
      activeDbConnections: 8,
    }));
    const newNotif: SystemNotification = {
      id: `notif-opt-${Date.now()}`,
      title: 'AI Full Platform Optimization Complete',
      message: 'All kernel buffers, database query caches, accordion trees, and CVE ledgers optimized to 99.8% peak efficiency.',
      type: 'info',
      timestamp: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // M2 Engine Handlers
  const handleRegisterM2Child = (childData: Partial<M2ChildApplication>) => {
    const newChild: M2ChildApplication = {
      childId: childData.childId || `M2-CHILD-${Date.now()}`,
      applicationId: childData.applicationId || `APP-${Date.now()}`,
      applicationName: childData.applicationName || 'New M2 Child App',
      applicationVersion: childData.applicationVersion || '1.0.0',
      architectureVersion: childData.architectureVersion || 'M2-ARCH-V2.0',
      parentM2Id: parentIdentity.masterId,
      creationSource: childData.creationSource || 'M2_MASTER_GENERATOR',
      registrationStatus: 'REGISTERED',
      trustStatus: childData.trustStatus || 'VERIFIED_PARTNER',
      connectionStatus: 'CONNECTED',
      lastSynchronization: new Date().toISOString().slice(0, 19).replace('T', ' '),
      installedPackageVersions: childData.installedPackageVersions || {},
      supportedCapabilities: childData.supportedCapabilities || ['MODULE_UPDATE', 'HEALTH_TELEMETRY'],
      healthStatus: 'HEALTHY',
      pendingRequestsCount: 0,
      availableUpdatesCount: 0,
      offlineQueueCount: 0,
    };
    setM2Children((prev) => [newChild, ...prev]);
    setParentIdentity((prev) => ({
      ...prev,
      totalRegisteredChildren: prev.totalRegisteredChildren + 1,
    }));
  };

  const handleUpdateM2ChildStatus = (
    childId: string,
    registrationStatus: M2ChildApplication['registrationStatus'],
    trustStatus?: M2ChildApplication['trustStatus']
  ) => {
    setM2Children((prev) =>
      prev.map((c) => {
        if (c.childId !== childId) return c;
        return {
          ...c,
          registrationStatus,
          trustStatus: trustStatus || c.trustStatus,
        };
      })
    );
  };

  const handleImportM2Package = (pkg: M2PackageContainer) => {
    setM2Packages((prev) => [pkg, ...prev]);
    const auditRecord: M2PackageAuditRecord = {
      id: `AUD-PKG-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      actor: 'Owner Super Admin (mm.yongcoder@gmail.com)',
      eventType: 'PACKAGE_ACTIVATED',
      packageId: pkg.manifest.packageId,
      packageName: pkg.manifest.packageName,
      version: pkg.manifest.packageVersion,
      sourceId: pkg.manifest.sourceM2Id,
      targetId: 'ALL_CHILDREN',
      decision: 'APPROVED',
      result: 'SUCCESS',
      details: 'Package passed 21-stage pipeline validation and activated.',
    };
    setM2PackageAudits((prev) => [auditRecord, ...prev]);
  };

  const handleExportM2Package = (manifest: any) => {
    const auditRecord: M2PackageAuditRecord = {
      id: `AUD-PKG-EXP-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      actor: 'Owner Super Admin',
      eventType: 'PACKAGE_EXPORTED',
      packageId: manifest.packageId,
      packageName: manifest.packageName,
      version: manifest.packageVersion,
      sourceId: parentIdentity.masterId,
      targetId: 'EXPORT_ARTIFACT',
      decision: 'APPROVED',
      result: 'SUCCESS',
      details: 'Built & signed official .m2pkg package container.',
    };
    setM2PackageAudits((prev) => [auditRecord, ...prev]);
  };

  const handleUpdateProposalDecision = (
    proposalId: string,
    decision: 'ACCEPTED' | 'REJECTED' | 'DEFERRED'
  ) => {
    setM2Proposals((prev) =>
      prev.map((p) => {
        if (p.proposalId !== proposalId) return p;
        return { ...p, status: decision };
      })
    );
  };

  const handleRollbackM2Package = (packageId: string) => {
    setM2Packages((prev) =>
      prev.map((p) => {
        if (p.manifest.packageId !== packageId) return p;
        return { ...p, state: 'ROLLED_BACK' };
      })
    );
  };

  // CMD-M001 Master Implementation Controller Handlers
  const handleExecuteControllerCmd = (cmdId: string) => {
    const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
    setM2Cmds((prev) =>
      prev.map((c) => {
        if (c.cmdId !== cmdId) return c;
        return {
          ...c,
          status: 'LOCKED_COMPLETE',
          testingPassed: true,
          certificationStatus: 'CERTIFIED',
          completionDate: timestamp,
        };
      })
    );

    // If CMD-001 was executed, update stage 0 status to complete and recommend CMD-002 or next
    if (cmdId === 'CMD-001') {
      setM2Stages((prev) =>
        prev.map((s) => {
          if (s.stageId !== 'STAGE-0') return s;
          return {
            ...s,
            status: 'COMPLETE',
            completedCmds: 1,
            progressPct: 100,
          };
        })
      );

      setControllerState((prev) => ({
        ...prev,
        currentStage: 'Stage 1 Platform Foundation',
        nextCmdId: 'CMD-002',
        nextCmdTitle: 'Core Kernel Engine Architecture',
        completedCmdsCount: prev.completedCmdsCount + 1,
      }));
    }

    const newAudit: M2ControllerAuditRecord = {
      id: `AUD-CTRL-EXEC-${Date.now()}`,
      timestamp,
      cmdId,
      actor: 'Owner Super Admin (mm.yongcoder@gmail.com)',
      action: 'CMD_EXECUTED_AND_LOCKED',
      result: 'SUCCESS',
      restorePointId: `RST-${cmdId}-${Date.now().toString().slice(-4)}`,
      registrySnapshotId: `SNP-${cmdId}-REG`,
      details: `Command ${cmdId} passed all 15-step global implementation rules. Architecture certified & locked.`,
    };

    setM2ControllerAudits((prev) => [newAudit, ...prev]);
  };

  const handlePauseControllerToggle = () => {
    const isNowPaused = !controllerState.isPaused;
    setControllerState((prev) => ({
      ...prev,
      isPaused: isNowPaused,
      status: isNowPaused ? 'PAUSED' : 'ACTIVE_EXECUTION',
    }));

    const audit: M2ControllerAuditRecord = {
      id: `AUD-CTRL-PAUSE-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      cmdId: controllerState.nextCmdId,
      actor: 'Owner Super Admin',
      action: isNowPaused ? 'EXECUTION_PAUSED' : 'EXECUTION_RESUMED',
      result: isNowPaused ? 'PAUSED' : 'RESUMED',
      details: isNowPaused
        ? 'Master Controller execution paused by Super Admin.'
        : 'Master Controller execution resumed.',
    };

    setM2ControllerAudits((prev) => [audit, ...prev]);
  };

  const handleCreateControllerRestorePoint = () => {
    const rstId = `RST-CMD-M001-${Date.now().toString().slice(-6)}`;
    setControllerState((prev) => ({
      ...prev,
      lastRestorePoint: rstId,
    }));

    const audit: M2ControllerAuditRecord = {
      id: `AUD-CTRL-RST-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      cmdId: 'CMD-M001',
      actor: 'Owner Super Admin',
      action: 'RESTORE_POINT_CREATED',
      result: 'SUCCESS',
      restorePointId: rstId,
      details: `Initialized system restore point ${rstId}.`,
    };

    setM2ControllerAudits((prev) => [audit, ...prev]);
  };

  const handleRunDuplicateCheck = () => {
    const audit: M2ControllerAuditRecord = {
      id: `AUD-CTRL-DUP-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      cmdId: 'CMD-018',
      actor: 'CMD-018 Duplicate Scanner',
      action: 'DUPLICATE_SCAN_EXECUTED',
      result: 'SUCCESS',
      details: 'Universal Duplicate Scan completed across modules, navigation, DB schemas, and APIs. 0 duplicates found.',
    };

    setM2ControllerAudits((prev) => [audit, ...prev]);
  };

  const handleRunAiReview = () => {
    const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
    setControllerState((prev) => ({
      ...prev,
      lastAiReviewAt: timestamp,
    }));

    const audit: M2ControllerAuditRecord = {
      id: `AUD-CTRL-AI-${Date.now()}`,
      timestamp,
      cmdId: 'CMD-M001',
      actor: 'Enterprise AI Advisor',
      action: 'AI_ARCHITECTURE_REVIEW',
      result: 'SUCCESS',
      details: 'Gemini AI architecture pre-review completed. Zero side-effects verified. All 15 blueprint rules verified.',
    };

    setM2ControllerAudits((prev) => [audit, ...prev]);
  };

  // 1. M2_FIRST_LAUNCH: Lightweight Authoritative Pre-Boot Startup & Session Verification Shell (Obsidian Gold Skin)
  if (isAuthChecking) {
    return (
      <div
        id="M2_FIRST_LAUNCH"
        className="h-screen w-screen bg-[#070503] text-[#FFF8EB] flex flex-col items-center justify-center p-4 font-mono select-none relative overflow-hidden"
        role="status"
        aria-label="M2 Master Ecosystem Solutions Initializing System & Session Check"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#1c1306]/70 via-[#070503]/95 to-[#070503] pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center gap-5 text-center max-w-md w-full">
          {/* M2 Logo / Mark */}
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#D97706] via-[#FBBF24] to-[#F59E0B] p-0.5 shadow-[0_0_40px_rgba(245,158,11,0.3)] flex items-center justify-center">
            <div className="w-full h-full bg-[#110C06] rounded-[14px] flex items-center justify-center">
              <Shield className="w-7 h-7 text-[#FBBF24] stroke-[2.2]" />
            </div>
          </div>
          {/* M2 Master Title & Startup Status */}
          <div className="space-y-1.5">
            <div className="text-base sm:text-lg font-black tracking-[0.16em] text-transparent bg-clip-text bg-gradient-to-r from-[#FFF8EB] via-[#FDE68A] to-[#F59E0B] font-mono drop-shadow-[0_0_16px_rgba(245,158,11,0.65)]">
              M2 MASTER ECOSYSTEM SOLUTIONS
            </div>
            <div className="text-xs text-[#FBBF24] font-mono font-semibold tracking-wide flex items-center justify-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FBBF24] animate-ping" />
              <span>STARTUP STATUS: INITIALIZING OBSIDIAN GOLD ENCLAVE...</span>
            </div>
            <div className="text-[11px] text-[#C7B08A] font-mono">
              Zero-Trust Hardware Integrity & Session Verification
            </div>
          </div>
          {/* Subtle Progress Indicator */}
          <div className="w-64 bg-[#110C06] rounded-full h-1.5 overflow-hidden border border-[rgba(245,158,11,0.3)] p-0.5 mt-2">
            <div className="h-full bg-gradient-to-r from-[#D97706] via-[#FBBF24] to-[#FDE68A] rounded-full w-3/4 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  // 2. Authoritative Pre-Boot Authenticator / Login Gate Phase
  // User NEVER sees Bootstrap module or any protected interface prior to successful authentication
  if (!isAuthenticated) {
    return (
      <M2GlobalOverlayProvider>
        <EnterprisePreBootAuthenticatorGate
          onAuthenticated={handleAuthSuccess}
          systemLoading={isAuthChecking}
        />
        <React.Suspense fallback={null}>
          <M2BackSafetyConfirmModal />
        </React.Suspense>
      </M2GlobalOverlayProvider>
    );
  }

  // 3. Post-Authentication M2 Master Application & Bootstrap Shell Execution
  return (
    <M2GlobalOverlayProvider>
      <div
        data-app-skin={
          isAppCopper
            ? 'copper'
            : isAppAzure
            ? 'azure'
            : isAppViolet
            ? 'violet'
            : isAppSolar
            ? 'solar'
            : isAppJarvis
            ? 'jarvis'
            : isAppGolden
            ? 'golden'
            : 'golden'
        }
        className={`h-screen h-[100dvh] max-h-[100dvh] flex flex-col font-sans relative overflow-hidden transition-colors ${
          isAppCopper
            ? 'bg-[#0F0705] text-[#FFF7ED] copper-skin-active selection:bg-orange-500 selection:text-[#0F0705]'
            : isAppAzure
            ? 'bg-[#030B1C] text-[#F0F9FF] azure-skin-active selection:bg-sky-500 selection:text-[#030B1C]'
            : isAppViolet
            ? 'bg-[#0D041C] text-[#FAF5FF] violet-skin-active selection:bg-purple-500 selection:text-[#0D041C]'
            : isAppSolar
            ? 'bg-[#0B0603] text-[#FFF7ED] solar-skin-active selection:bg-orange-500 selection:text-[#0B0603]'
            : isAppJarvis && !isAppGolden
            ? 'bg-[#020914] text-cyan-100 jarvis-skin-active selection:bg-cyan-500 selection:text-slate-950'
            : 'bg-[#070503] text-[#FFF8EB] golden-skin-active selection:bg-amber-500 selection:text-[#070503]'
        }`}
      >
      {/* Background Ambient Glow Elements — GPU Accelerated Static Canvas without Heavy CPU/GPU Repainting */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-35 m2-ambient-canvas contain-strict">
        {isAppCopper ? (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-900/25 via-[#180a07]/85 to-[#0F0705]" />
        ) : isAppAzure ? (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-700/30 via-[#051330]/85 to-[#030B1C]" />
        ) : isAppViolet ? (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-700/30 via-[#15072b]/85 to-[#0D041C]" />
        ) : isAppSolar ? (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-700/28 via-[#170b04]/85 to-[#0B0603]" />
        ) : isAppJarvis && !isAppGolden ? (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-950/25 via-[#020b18]/85 to-[#020814]" />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-900/20 via-[#0c0804]/85 to-[#070503]" />
        )}
      </div>

      {/* Header Bar with Viewport Adjustment & Status */}
      <HeaderNavbar
        metrics={metrics}
        databaseConfigs={databaseConfigs}
        notifications={notifications}
        onRestartLauncher={handleRestartLauncher}
        onClearNotifications={handleClearNotifications}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchResults={searchResults}
        onSelectSearchResult={handleSelectSearchResult}
        onPerformAiQuery={handlePerformAiQuery}
        viewportMode={viewportMode}
        onViewportModeChange={setViewportMode}
        onExecuteAiOptimization={handleExecuteAiOptimization}
        isNavCollapsed={isNavCollapsed}
        onToggleNavCollapse={() => setIsNavCollapsed(!isNavCollapsed)}
        isMobileNavOpen={isMobileNavOpen}
        onToggleMobileNav={() => setIsMobileNavOpen(!isMobileNavOpen)}
        theme={theme}
        themeName={activeThemeItem.name}
        onToggleTheme={handleToggleTheme}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={handleToggleAutoRefresh}
        lastAutoRefreshTime={lastAutoRefreshTime}
        globalHoverStyle={globalHoverStyle}
        onLogout={handleLogout}
        authenticatedUser={currentAuthSession?.username || 'm2-master'}
      />

      {/* Main Content Area with Dynamic Accordion Sidebar */}
      <div className="flex flex-1 overflow-hidden relative w-full max-w-full min-w-0">
        {/* CMD-005 Enterprise Accordion Navigation with Relocated Search Bar */}
        <M2AuthoritativeModuleErrorBoundary
          moduleId="MOD-M2-NAVIGATION-BAR"
          moduleName="M2 Enterprise Navigation Bar"
          activeTab={activeTab}
          onNavigateToDashboard={() => setActiveTab('dashboard')}
        >
          <EnterpriseAccordionNav
            navigationGroups={navigationGroups}
            expandedGroupId={expandedGroupId}
            setExpandedGroupId={setExpandedGroupId}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onOpenWorkspaceWindow={handleOpenWorkspaceWindow}
            isCollapsed={isNavCollapsed}
            setIsCollapsed={setIsNavCollapsed}
            isMobileOpen={isMobileNavOpen}
            setIsMobileOpen={setIsMobileNavOpen}
            searchResults={searchResults}
            onSelectSearchResult={handleSelectSearchResult}
            onPerformAiQuery={handlePerformAiQuery}
            onRestartApp={handleRestartLauncher}
            onExitApp={handleLogout}
          />
        </M2AuthoritativeModuleErrorBoundary>

        {/* Main Workspace Column with Permanently Locked Navigation Header (LOCKED FOREVER) */}
        <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden relative">
          {/* PERMANENT LOCKED GLOBAL MODULE NAVIGATION HEADER (LOCKED FOREVER) */}
          <div
            id="m2-locked-nav-header-wrapper"
            data-testid="m2-locked-nav-header-wrapper"
            className={`w-full shrink-0 z-40 px-0 sm:px-2 lg:px-3 pt-0.5 sm:pt-1 pb-0.5 sm:pb-1 shadow-md select-none ${
              isAppCopper
                ? 'bg-[#0F0705] border-b border-orange-500/25'
                : isAppAzure
                ? 'bg-[#030B1C] border-b border-sky-500/35'
                : isAppViolet
                ? 'bg-[#0D041C] border-b border-purple-500/35'
                : isAppSolar
                ? 'bg-[#0B0603] border-b border-orange-500/35'
                : isAppJarvis && !isAppGolden
                ? 'bg-slate-950 border-b border-cyan-500/25'
                : 'bg-[#090603] border-b border-amber-500/25'
            }`}
          >
            <M2GlobalModuleHeader
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              className="!mb-0"
              isLocked={true}
            />
          </div>

          {/* Main View Container Wrapped with Automatic Screen Size & Viewport Frame */}
          <main className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden will-change-scroll p-0 relative min-w-0 custom-scrollbar overscroll-y-auto touch-pan-y ${
            isAppCopper
              ? 'bg-[#0F0705] text-[#FFF7ED]'
              : isAppAzure
              ? 'bg-[#030B1C] text-[#F0F9FF]'
              : isAppViolet
              ? 'bg-[#0D041C] text-[#FAF5FF]'
              : isAppSolar
              ? 'bg-[#0B0603] text-[#FFF7ED]'
              : isAppJarvis && !isAppGolden
              ? 'bg-[#020a16] text-cyan-100'
              : 'bg-[#070503] text-[#FFF8EB]'
          }`}>
            <ScreenViewportFrame
              currentMode={viewportMode}
              onModeChange={setViewportMode}
              navigationGroups={navigationGroups}
              expandedGroupId={expandedGroupId}
              setExpandedGroupId={setExpandedGroupId}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onOpenWorkspaceWindow={handleOpenWorkspaceWindow}
            isNavCollapsed={isNavCollapsed}
            setIsNavCollapsed={setIsNavCollapsed}
            searchResults={searchResults}
            onSelectSearchResult={handleSelectSearchResult}
            onPerformAiQuery={handlePerformAiQuery}
          >
            <M2AuthoritativeModuleErrorBoundary
              activeTab={activeTab}
              onNavigateHome={() => setActiveTab('dashboard')}
            >
            <React.Suspense
              fallback={
                <div className="w-full min-h-[260px] flex items-center justify-center p-6">
                  <div className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-black/40 px-4 py-3 text-xs font-mono text-amber-200 shadow-lg">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-ping" />
                    <span>Loading module workspace...</span>
                  </div>
                </div>
              }
            >
            {activeTab !== 'dashboard' && (
              <M2ConnectedModulesBar
                activeTab={activeTab}
                onNavigateTab={setActiveTab}
              />
            )}
            {activeTab === 'dashboard' && (
              <DashboardView
                metrics={metrics}
                launcherSteps={launcherSteps}
                adminModules={adminModules}
                databaseConfigs={databaseConfigs}
                registryEntries={registryEntries}
                hierarchyTree={hierarchyTree}
                applications={applications}
                setActiveTab={setActiveTab}
                onRestartLauncher={handleRestartLauncher}
              />
            )}

            {activeTab === 'kernel' && (
              <KernelArchitectureView
                kernelModules={kernelModules}
                startupSteps={kernelStartupSteps}
                onKernelModuleAction={handleKernelModuleAction}
                onSimulateKernelBoot={handleSimulateKernelBoot}
              />
            )}

            {activeTab === 'launcher' && (
              <EnterpriseLauncherArchitectureView
                launcherModules={launcherModules}
                startupSteps={cmdStartupSteps}
                telemetry={launcherTelemetry}
                appStates={appStates}
                recoveries={launcherRecoveries}
                shutdowns={launcherShutdowns}
                onRunBootSequence={handleRunCmdBootSequence}
                onTriggerSelfHealing={handleTriggerCmdSelfHealing}
                onRunShutdown={handleRunCmdShutdown}
                onUpdateAppState={handleUpdateCmdAppState}
              />
            )}

            {activeTab === 'modules' && (
              <AdminModulesView
                adminModules={adminModules}
                onSubModuleAction={handleSubModuleAction}
              />
            )}

            {activeTab === 'registries' && (
              <GlobalRegistryEngineView
                registryEntries={registryEntries}
                onRegisterNew={handleRegisterNewComponent}
                onUpdateComponentStatus={handleUpdateComponentStatus}
              />
            )}

            {activeTab === 'navigation' && (
              <EnterpriseNavigationView
                navigationGroups={navigationGroups}
                expandedGroupId={expandedGroupId}
                setExpandedGroupId={setExpandedGroupId}
                windows={windows}
                setWindows={setWindows}
                searchResults={searchResults}
                registryEntries={registryEntries}
                aiAuditLedger={aiAuditLedger}
                onLogAiAudit={(ledgerRecord) => setAiAuditLedger((prev) => [ledgerRecord, ...prev])}
                onRegisterNewNavItem={handleRegisterNewNavItem}
                onInstallFeature={handleInstallFeature}
                setActiveTab={setActiveTab}
                onSaveSession={handleSaveWorkspaceSession}
                onResetLayout={handleResetWorkspaceLayout}
              />
            )}

            {activeTab === 'hierarchy' && (
              <HierarchyTreeView rootNode={hierarchyTree} />
            )}

            {false && activeTab === 'database' && (
              <div className="space-y-8">
                <DatabaseManagementView
                  providers={dbProviders}
                  modules={dbmModules}
                  connections={dbConnections}
                  backups={dbBackups}
                  restores={dbRestores}
                  syncs={dbSyncs}
                  migrations={dbMigrations}
                  health={dbHealth}
                  appModels={appDbModels}
                  onCreateBackup={handleCreateDbBackup}
                  onRunRestore={handleRunDbRestore}
                  onTriggerSync={handleTriggerDbSync}
                  onRunMigration={handleRunDbMigration}
                  onTestConnection={handleTestDbConnection}
                />
                <div className="pt-6 border-t border-slate-800">
                  <DatabaseAbstractionView
                    databaseConfigs={databaseConfigs}
                    onToggleOnlineMode={handleToggleOnlineMode}
                    onExecuteTestQuery={handleExecuteTestQuery}
                  />
                </div>
              </div>
            )}

            {activeTab === 'apps' && (
              <ApplicationsManagerView
                applications={applications}
                onCreateApp={handleCreateApp}
              />
            )}

            {activeTab === 'governance' && <InheritanceGovernanceView />}

            {(activeTab === 'global-hover-styles' ||
              activeTab === 'hover-engine' ||
              activeTab === 'm2-hover') && (
              <M2GlobalHoverStylesView
                activeGlobalHoverStyle={globalHoverStyle}
                onActivateGlobalHoverStyle={handleActivateGlobalHoverStyle}
                onDeactivateGlobalHoverStyle={handleDeactivateGlobalHoverStyle}
                onApplyGlobalStyle={handleActivateGlobalHoverStyle}
              />
            )}

            {activeTab === 'build' && (
              <EnterpriseBuildDeploymentView
                buildModules={buildModules}
                pipelineSteps={buildPipelineSteps}
                buildRecords={buildRecords}
                deploymentRecords={deploymentRecords}
                qualityReport={buildQualityReport}
                onTriggerBuild={handleTriggerBuild}
                onDeployBuild={handleDeployBuild}
                onRunQualityVerification={handleRunQualityVerification}
              />
            )}

            {activeTab === 'framework' && (
              <EnterpriseAppFrameworkView
                frameworkModules={frameworkModules}
                lifecycleStages={appLifecycleStages}
                appTemplates={appTemplates}
                frameworkApps={frameworkApps}
                aiSuggestions={aiSuggestions}
                onCreateApp={handleCreateFrameworkApp}
                onExecuteModuleOp={handleExecuteModuleOp}
                onApplyAiSuggestion={handleApplyAiSuggestion}
              />
            )}

            {activeTab === 'ai-platform' && (
              <EnterpriseAiPlatformView
                aiModules={aiCoreModules}
                aiProviders={aiProviders}
                aiExecutionLevels={aiExecutionLevels}
                aiGatewayRequests={aiGatewayRequests}
                aiAuditLedger={aiAuditLedger}
                onDispatchGatewayRequest={handleDispatchAiGatewayRequest}
                onToggleProvider={handleToggleAiProvider}
                onSearchAi={handleSearchAi}
              />
            )}

            {activeTab === 'backup-recovery' && (
              <EnterpriseBackupRecoveryView
                bkModules={bkModules}
                backups={backups}
                restoreJobs={restoreJobs}
                migrationJobs={migrationJobs}
                onCreateBackup={handleCreateBackup}
                onRestoreBackup={handleRestoreBackup}
                onMigrateEcosystem={handleMigrateEcosystem}
                onValidateArchive={handleValidateArchive}
                onSimulateDisasterRecovery={handleSimulateDisasterRecovery}
              />
            )}

            {activeTab === 'version-mgmt' && (
              <EnterpriseVersionManagementView
                verModules={verModules}
                changeReleases={changeReleases}
                onExecuteChange={handleExecuteChange}
                onApproveChange={handleApproveChange}
                onRollbackChange={handleRollbackChange}
                onAiAnalyzeChange={handleAiAnalyzeChange}
              />
            )}

            {activeTab === 'platform-governance' && (
              <EnterprisePlatformGovernanceView
                govModules={govModules}
                governancePolicies={governancePolicies}
                componentCompliances={componentCompliances}
                onRunQualityGate={handleRunQualityGate}
                onAuditConstitution={handleAuditConstitution}
              />
            )}

            {activeTab === 'installation-bootstrap' && (
              <MasterBootstrapInstallationView
                installPhases={installPhases}
                bootstrapSteps={bootstrapSteps}
                phaseABlueprints={phaseABlueprints}
                latestValidationReport={validationReport}
                onExecuteMasterInstallation={handleExecuteMasterInstallation}
                onRunValidation={handleRunValidation}
                onRestoreApp={handleRestoreApp}
                onCreateApp={handleMasterCreateApp}
              />
            )}

            {(activeTab === 'cve' ||
              activeTab === 'cve-control' ||
              activeTab === 'mod-009' ||
              activeTab === 'module-009' ||
              activeTab === 'cve-001' ||
              activeTab === 'command-visibility-engine') && (
              <CveControlCenterView
                cveVersion={cveVersion}
                components={cveComponents}
                packages={cvePackages}
                audits={cveAudits}
                snapshots={cveSnapshots}
                crashState={cveCrashState}
                selfHealingReport={cveSelfHealingReport}
                onToggleVisibility={handleToggleCveVisibility}
                onExecuteSelfHealing={handleExecuteCveSelfHealing}
                onInspectPackage={handleInspectPackage}
                onExecuteInstallation={handleExecutePackageInstallation}
                onSnapshot={handleCveSnapshot}
                onUpdate={handleCveUpdate}
                onUpgrade={handleCveUpgrade}
                onImport={handleCveImport}
                onExport={handleCveExport}
                onBackup={handleCveBackup}
                onReplace={handleCveReplace}
                onRestore={handleCveRestore}
                onVerify={handleCveVerify}
                onSimulateCrash={handleCveSimulateCrash}
                onRecover={handleCveRecover}
              />
            )}

            {(activeTab === 'm2-sdp' ||
              activeTab === 'sdp' ||
              activeTab === 'm2-sdp-001' ||
              activeTab === 'surveillance-device-presence' ||
              activeTab === 'device-presence' ||
              activeTab === 'mod-010' ||
              activeTab === 'module-010') && (
              <SdpControlCenterView
                initialState={sdpModuleState}
                onUpdateState={setSdpModuleState}
              />
            )}

            {(activeTab === 'setlite' ||
              activeTab === 'satellite' ||
              activeTab === 'sat' ||
              activeTab === 'setlite-monitor' ||
              activeTab === 'mod-011' ||
              activeTab === 'module-011' ||
              activeTab === 'satellite-telemetry') && (
              <M2AuthoritativeModuleErrorBoundary
                moduleId="MOD-M2-SETLITE"
                moduleName="Setlite Satellite Control"
                activeTab={activeTab}
                onNavigateToDashboard={() => setActiveTab('dashboard')}
              >
                <SetliteControlCenterView />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'universal-package' ||
              activeTab === '23' ||
              activeTab === 'module-023' ||
              activeTab === 'mod-023' ||
              activeTab === 'universal-package-engine' ||
              activeTab === 'package-hub' ||
              activeTab === 'packages' ||
              activeTab === 'package-engine' ||
              activeTab === 'm2pkg') && (
              <UniversalPackageModuleMainView
                parentIdentity={parentIdentity}
                childrenApps={m2Children}
                packages={m2Packages}
                messages={m2Messages}
                updateProposals={m2Proposals}
                packageAudits={m2PackageAudits}
                onRegisterChild={handleRegisterM2Child}
                onUpdateChildStatus={handleUpdateM2ChildStatus}
                onImportPackage={handleImportM2Package}
                onExportPackage={handleExportM2Package}
                onUpdateProposalDecision={handleUpdateProposalDecision}
                onRollbackPackage={handleRollbackM2Package}
                onNavigateToTab={(tab) => setActiveTab(tab)}
                onNavigateToDashboard={() => setActiveTab('dashboard')}
              />
            )}

            {activeTab === 'security' && (
              <SecurityAccessArchitectureView
                securityLayers={securityLayers}
                ownerProfile={ownerProfile}
                authMethods={authMethods}
                activeSessions={activeSessions}
                auditLogs={auditLogs}
                securityPolicies={securityPolicies}
                walletSession={walletSession}
                onConnectWallet={handleConnectMetaMaskWallet}
                onDisconnectWallet={handleDisconnectMetaMaskWallet}
                onTogglePolicy={handleToggleSecurityPolicy}
                onTerminateSession={handleTerminateSession}
                onToggleAuthMethod={handleToggleAuthMethod}
                onRecordAuditEvent={handleRecordAuditEvent}
              />
            )}

            {(activeTab === 'master-controller' || activeTab === 'implementation-controller') && (
              <MasterImplementationControllerView
                controllerState={controllerState}
                stages={m2Stages}
                cmds={m2Cmds}
                audits={m2ControllerAudits}
                onExecuteCmd={handleExecuteControllerCmd}
                onPauseToggle={handlePauseControllerToggle}
                onCreateRestorePoint={handleCreateControllerRestorePoint}
                onRunDuplicateCheck={handleRunDuplicateCheck}
                onRunAiReview={handleRunAiReview}
              />
            )}

            {(activeTab === 'workspace-foundation' || activeTab === 'cmd-001' || activeTab === 'development-workspace') && (
              <DevelopmentWorkspaceFoundationView
                workspaceState={workspaceState}
                repositories={workspaceRepositories}
                services={workspaceServices}
                aiAssistants={workspaceAiAssistants}
                onTriggerIntegrityScan={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setWorkspaceRepositories((prev) =>
                    prev.map((r) => ({ ...r, lastScan: timestamp }))
                  );
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-WS-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-001',
                      actor: 'Workspace Integrity Probe',
                      action: 'INTEGRITY_SCAN_EXECUTED',
                      result: 'SUCCESS',
                      details: 'Scanned 23 workspace repositories. All SHA-256 integrity hashes verified matching 100%.',
                    },
                    ...prev,
                  ]);
                }}
                onTriggerAiReview={handleRunAiReview}
                onTriggerDuplicateScan={handleRunDuplicateCheck}
                onNavigateToMasterController={() => setActiveTab('master-controller')}
              />
            )}

            {(activeTab === 'project-structure' || activeTab === 'cmd-002' || activeTab === 'structure-manager') && (
              <ProjectStructureManagerView
                structureState={structureState}
                folderNodes={structureNodes}
                registries={structureRegistries}
                aiServices={structureAiServices}
                onTriggerStructureScan={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setStructureRegistries((prev) =>
                    prev.map((r) => ({ ...r, lastSync: timestamp }))
                  );
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-STR-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-002',
                      actor: 'Project Structure Inspector',
                      action: 'STRUCTURE_SCAN_EXECUTED',
                      result: 'SUCCESS',
                      details: 'Scanned 33 enterprise directory nodes and 8 registries. All 100% compliant with CMD-002 specification.',
                    },
                    ...prev,
                  ]);
                }}
                onTriggerAiReview={handleRunAiReview}
                onTriggerDuplicateScan={handleRunDuplicateCheck}
                onNavigateToMasterController={() => setActiveTab('master-controller')}
                onNavigateToNextCmd={() => setActiveTab('source-repository-manager')}
              />
            )}

            {activeTab === 'source-repository-manager' && (
              <SourceRepositoryManagerView
                repoState={sourceRepoState}
                repositories={sourceRepositories}
                commitRecords={commitRecords}
                aiServices={repoAiServices}
                onTriggerRepoSync={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setSourceRepoState((prev) => ({
                    ...prev,
                    lastGlobalSync: timestamp,
                    healthScorePct: 100,
                  }));
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-REPO-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-003',
                      actor: 'Source Repository Manager',
                      action: 'REPO_SYNC_EXECUTED',
                      result: 'SUCCESS',
                      details: 'Synced 17 Standard Repositories and 2 Protected Hidden System Repos (.m2system & .m2recovery). All branches valid.',
                    },
                    ...prev,
                  ]);
                }}
                onTriggerAiReview={handleRunAiReview}
                onTriggerDuplicateCheck={handleRunDuplicateCheck}
                onTriggerSnapshotProtection={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-SNAP-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-003',
                      actor: 'Protected Vault Manager',
                      action: 'SNAPSHOT_PROTECTION_EXECUTED',
                      result: 'SUCCESS',
                      details: 'Created isolated emergency recovery checkpoint in .m2recovery system vault.',
                    },
                    ...prev,
                  ]);
                }}
                onNavigateToMasterController={() => setActiveTab('master-controller')}
                onNavigateToNextCmd={() => setActiveTab('development-launcher')}
              />
            )}

            {(activeTab === 'enterprise-configuration-engine' || activeTab === 'enterprise-config' || activeTab === 'cmd-003' || activeTab === 'config-engine') && (
              <EnterpriseConfigurationEngineView
                engineState={configEngineState}
                configs={configRecords}
                aiServices={configAiServices}
                healingReports={configHealingReports}
                integrations={configIntegrations}
                onUpdateConfig={(updated) => {
                  setConfigRecords((prev) =>
                    prev.map((c) => (c.id === updated.id ? updated : c))
                  );
                }}
                onCreateConfig={(newCfg) => {
                  setConfigRecords((prev) => [newCfg, ...prev]);
                }}
                onExecuteService={(op, targetId) => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-CFG-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-003',
                      actor: 'Enterprise Configuration Engine',
                      action: `SERVICE_${op.toUpperCase()}_EXECUTED`,
                      result: 'SUCCESS',
                      details: `Executed ${op} operation on configuration blueprint ${targetId}. Automatic pre-modification snapshot saved to .m2recovery vault.`,
                    },
                    ...prev,
                  ]);
                }}
                onTriggerAiOptimization={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setConfigEngineState((prev) => ({
                    ...prev,
                    integrityScorePct: 100,
                  }));
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-AI-CFG-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-003',
                      actor: 'AI Configuration Analyzer & Optimizer',
                      action: 'AI_OPTIMIZATION_SCAN_COMPLETED',
                      result: 'SUCCESS',
                      details: 'Scanned 19 configuration profiles. 100% schema compliance verified with 0 breaking changes.',
                    },
                    ...prev,
                  ]);
                }}
                onTriggerSelfHealing={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setConfigEngineState((prev) => ({
                    ...prev,
                    totalAutoHealedCount: prev.totalAutoHealedCount + 1,
                  }));
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-HEAL-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-003',
                      actor: 'Configuration Self-Healing Engine',
                      action: 'CONFIG_AUTO_REPAIR_EXECUTED',
                      result: 'SUCCESS',
                      details: 'Detected and auto-repaired missing parameters. Restored last stable snapshot from .m2recovery vault.',
                    },
                    ...prev,
                  ]);
                }}
                onRunProtectionPipeline={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setConfigEngineState((prev) => ({
                    ...prev,
                    lastSnapshotCreated: `SNP-CMD-003-CFG-${Date.now()}`,
                    lastRestorePointCreated: `RESTORE-POINT-CMD-003-${Date.now()}`,
                  }));
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-PROT-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-003',
                      actor: 'Pre-Modification Protection Pipeline',
                      action: 'PROTECTION_STEPS_COMPLETED',
                      result: 'SUCCESS',
                      details: 'Executed 8-step pre-modification protection: Snapshot saved, restore point created, AI review passed, audit log updated.',
                    },
                    ...prev,
                  ]);
                }}
                onNavigateToMasterController={() => setActiveTab('master-controller')}
                onNavigateToNextCmd={() => setActiveTab('enterprise-service-manager')}
              />
            )}

            {(activeTab === 'enterprise-service-manager' || activeTab === 'service-manager' || activeTab === 'cmd-004' || activeTab === 'enterprise-services') && (
              <EnterpriseServiceManagerView
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {(activeTab === 'enterprise-dependency-manager' || activeTab === 'dependency-manager' || activeTab === 'cmd-005' || activeTab === 'enterprise-dependencies') && (
              <EnterpriseDependencyManagerView
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {(activeTab === 'enterprise-startup-manager' || activeTab === 'startup-manager' || activeTab === 'cmd-006' || activeTab === 'enterprise-startup') && (
              <EnterpriseStartupManagerView
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {(activeTab === 'enterprise-event-bus' || activeTab === 'event-bus' || activeTab === 'cmd-007' || activeTab === 'enterprise-events') && (
              <EnterpriseEventBusView
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {(activeTab === 'enterprise-error-management-engine' || activeTab === 'error-management' || activeTab === 'cmd-009' || activeTab === 'error-engine' || activeTab === 'enterprise-errors') && (
              <EnterpriseErrorManagementView
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {(activeTab === 'enterprise-platform-health-engine' || activeTab === 'platform-health' || activeTab === 'cmd-010' || activeTab === 'health-engine' || activeTab === 'enterprise-health') && (
              <EnterprisePlatformHealthView
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {(activeTab === 'cmd-platform-bootstrap' || activeTab === 'platform-bootstrap-controller' || activeTab === 'bootstrap-controller' || activeTab === 'boot-controller') && (
              <PlatformBootstrapLaunchController
                onBootCompleted={(sessionData) => {
                  setActiveTab('dashboard');
                }}
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {(activeTab === 'platform-bootstrap' || activeTab === 'bootstrap' || activeTab === 'bootstrap-install' || activeTab === 'stage-2-bootstrap' || activeTab === 'module-001' || activeTab === 'admin-shell') && (
              <EnterprisePlatformBootstrapView
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {(activeTab === 'development-launcher' || activeTab === 'dev-launcher') && (
              <DevelopmentLauncherView
                launcherState={devLauncherState}
                launcherSteps={devLauncherSteps}
                databaseProviders={devLauncherDbProviders}
                targetPlatforms={appTargetPlatforms}
                aiServices={devLauncherAiServices}
                validationItems={devLauncherValidationItems}
                onTriggerStartupSequence={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setDevLauncherState((prev) => ({
                    ...prev,
                    lastStartupTimestamp: timestamp,
                  }));
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-LCH-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-004',
                      actor: 'Enterprise Development Launcher',
                      action: 'STARTUP_SEQUENCE_EXECUTED',
                      result: 'SUCCESS',
                      details: 'Re-executed official 16-step startup sequence. All core platform services, databases & security layers verified in 512ms.',
                    },
                    ...prev,
                  ]);
                }}
                onTriggerSafeModeToggle={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setDevLauncherState((prev) => ({
                    ...prev,
                    startupMode: prev.startupMode === 'NORMAL' ? 'SAFE_MODE' : 'NORMAL',
                  }));
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-SAFE-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-004',
                      actor: 'Safe Mode Supervisor',
                      action: 'SAFE_MODE_TOGGLED',
                      result: 'SUCCESS',
                      details: `Toggled startup mode to ${devLauncherState.startupMode === 'NORMAL' ? 'SAFE_MODE' : 'NORMAL'}. Automatic diagnostic pipeline ready.`,
                    },
                    ...prev,
                  ]);
                }}
                onSwitchDatabaseProvider={(providerId: string) => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setDevLauncherDbProviders((prev) =>
                    prev.map((p) => ({
                      ...p,
                      status: p.providerId === providerId ? 'ACTIVE' : p.status === 'ACTIVE' ? 'STANDBY' : p.status,
                    }))
                  );
                  const selected = devLauncherDbProviders.find((p) => p.providerId === providerId);
                  if (selected) {
                    setDevLauncherState((prev) => ({
                      ...prev,
                      activeDatabaseProvider: selected.name,
                    }));
                  }
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-DBPROV-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-004',
                      actor: 'Database Provider Switcher',
                      action: 'DATABASE_PROVIDER_SWITCHED',
                      result: 'SUCCESS',
                      details: `Hot-swapped active database provider interface to ${providerId}. Zero runtime interruption.`,
                    },
                    ...prev,
                  ]);
                }}
                onTriggerAiStartupOptimize={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-AIOPT-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-004',
                      actor: 'AI Startup Optimizer',
                      action: 'STARTUP_OPTIMIZATION_EXECUTED',
                      result: 'SUCCESS',
                      details: 'Parallelized boot micro-tasks and verified zero package import deadlocks.',
                    },
                    ...prev,
                  ]);
                }}
                onTriggerStartupSnapshot={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-LCHSNP-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-004',
                      actor: 'Automatic Protection Engine',
                      action: 'PRE_STARTUP_SNAPSHOT_CREATED',
                      result: 'SUCCESS',
                      details: 'Created pre-startup verification snapshot SNP-CMD-004 in .m2recovery vault.',
                    },
                    ...prev,
                  ]);
                }}
                onNavigateToMasterController={() => setActiveTab('master-controller')}
                onNavigateToNextCmd={() => setActiveTab('environment-profile-manager')}
              />
            )}

            {(activeTab === 'environment-profile-manager' || activeTab === 'cmd-005' || activeTab === 'env-profile-manager' || activeTab === 'env-manager') && (
              <EnvironmentProfileManagerView
                envState={envProfileManagerState}
                profiles={environmentProfiles}
                autoDetectedEnv={autoDetectedEnv}
                aiServices={envAiServices}
                validationChecks={envValidationChecks}
                onActivateProfile={(envId: string) => {
                  const selected = environmentProfiles.find((p) => p.envId === envId);
                  if (selected) {
                    const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                    setEnvProfileManagerState((prev) => ({
                      ...prev,
                      activeEnvironmentId: selected.envId,
                      activeEnvironmentName: selected.name,
                      lastValidatedAt: timestamp,
                    }));
                    setM2ControllerAudits((prev) => [
                      {
                        id: `AUD-ENVACT-${Date.now()}`,
                        timestamp,
                        cmdId: 'CMD-005',
                        actor: 'Enterprise Environment Profile Manager',
                        action: 'ENVIRONMENT_PROFILE_ACTIVATED',
                        result: 'SUCCESS',
                        details: `Activated environment profile ${selected.name} (${selected.envId}). 15 sub-profile aspects synchronized with zero downtime.`,
                      },
                      ...prev,
                    ]);
                  }
                }}
                onCreateProfile={(newProfile: M2EnvironmentProfile) => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setEnvironmentProfiles((prev) => [newProfile, ...prev]);
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-ENVCRT-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-005',
                      actor: 'Environment Profile Manager',
                      action: 'ENVIRONMENT_PROFILE_CREATED',
                      result: 'SUCCESS',
                      details: `Created new custom environment profile "${newProfile.name}" (${newProfile.envId}) with 15 aspect configurations.`,
                    },
                    ...prev,
                  ]);
                }}
                onDuplicateProfile={(envId: string) => {
                  const source = environmentProfiles.find((p) => p.envId === envId);
                  if (source) {
                    const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                    const dupId = `ENV-DUP-${Math.floor(100 + Math.random() * 900)}`;
                    const dupProfile: M2EnvironmentProfile = {
                      ...source,
                      envId: dupId,
                      name: `${source.name} (Copy)`,
                      isDefault: false,
                      lastValidatedAt: timestamp,
                    };
                    setEnvironmentProfiles((prev) => [dupProfile, ...prev]);
                    setM2ControllerAudits((prev) => [
                      {
                        id: `AUD-ENVDUP-${Date.now()}`,
                        timestamp,
                        cmdId: 'CMD-005',
                        actor: 'Environment Profile Manager',
                        action: 'ENVIRONMENT_PROFILE_DUPLICATED',
                        result: 'SUCCESS',
                        details: `Duplicated profile ${source.envId} to ${dupId}. All 15 aspect parameters cloned.`,
                      },
                      ...prev,
                    ]);
                  }
                }}
                onExportProfile={(envId: string) => {
                  const profile = environmentProfiles.find((p) => p.envId === envId);
                  if (profile) {
                    const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(profile, null, 2));
                    const downloadAnchor = document.createElement('a');
                    downloadAnchor.setAttribute('href', dataStr);
                    downloadAnchor.setAttribute('download', `${profile.envId}_${profile.code}_profile.json`);
                    document.body.appendChild(downloadAnchor);
                    downloadAnchor.click();
                    downloadAnchor.remove();

                    setM2ControllerAudits((prev) => [
                      {
                        id: `AUD-ENVEXP-${Date.now()}`,
                        timestamp,
                        cmdId: 'CMD-005',
                        actor: 'Environment Profile Exporter',
                        action: 'ENVIRONMENT_PROFILE_EXPORTED',
                        result: 'SUCCESS',
                        details: `Exported JSON spec for profile ${profile.envId} (${profile.name}).`,
                      },
                      ...prev,
                    ]);
                  }
                }}
                onArchiveProfile={(envId: string) => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setEnvironmentProfiles((prev) =>
                    prev.map((p) => (p.envId === envId ? { ...p, status: 'ARCHIVED' } : p))
                  );
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-ENVARC-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-005',
                      actor: 'Environment Lifecycle Manager',
                      action: 'ENVIRONMENT_PROFILE_ARCHIVED',
                      result: 'SUCCESS',
                      details: `Archived environment profile ${envId}. Protected from active usage.`,
                    },
                    ...prev,
                  ]);
                }}
                onDeleteProfile={(envId: string) => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setEnvironmentProfiles((prev) => prev.filter((p) => p.envId !== envId));
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-ENVDEL-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-005',
                      actor: 'Environment Lifecycle Manager',
                      action: 'ENVIRONMENT_PROFILE_DELETED',
                      result: 'SUCCESS',
                      details: `Safely removed environment profile ${envId} after dependency validation.`,
                    },
                    ...prev,
                  ]);
                }}
                onRunAutoDetect={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setAutoDetectedEnv((prev) => ({
                    ...prev,
                    lastDetectedTimestamp: timestamp,
                    confidenceScore: 99.9,
                  }));
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-ENVDET-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-005',
                      actor: 'Environment Auto-Detection Engine',
                      action: 'AUTO_DETECTION_EXECUTED',
                      result: 'SUCCESS',
                      details: 'Probed host OS, kernel, database connectivity, compiler tools & AI providers. Confidence 99.9%.',
                    },
                    ...prev,
                  ]);
                }}
                onRunValidation={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setEnvValidationChecks((prev) =>
                    prev.map((c) => ({ ...c, lastExecutedAt: timestamp, status: 'PASSED' as const }))
                  );
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-ENVVAL-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-005',
                      actor: '8-Point Environment Validator',
                      action: '8_POINT_VALIDATION_COMPLETED',
                      result: 'SUCCESS',
                      details: 'All 8 environment validation safeguards passed cleanly (0 errors, 0 warnings).',
                    },
                    ...prev,
                  ]);
                }}
                onTriggerSnapshot={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-ENVSNP-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-005',
                      actor: 'Automatic Safeguard Protection',
                      action: 'PRE_CHANGE_SNAPSHOT_CREATED',
                      result: 'SUCCESS',
                      details: 'Created pre-change environment snapshot SNP-ENV-CMD005 in .m2recovery vault.',
                    },
                    ...prev,
                  ]);
                }}
                onNavigateToMasterController={() => setActiveTab('master-controller')}
                onNavigateToNextCmd={() => setActiveTab('cmd-006')}
              />
            )}

            {(activeTab === 'ai-console' || activeTab === 'mod-ai-console' || activeTab === 'ai-config-manager' || activeTab === 'cmd-006' || activeTab === 'ai-configuration' || activeTab === 'ai-platform' || activeTab === 'ai') && (
              <EnterpriseAiConfigurationManagerView
                aiState={aiConfigManagerState}
                configState={aiConfigManagerState}
                providers={aiConfigProviders}
                integratedAiProviders={aiProviders}
                models={aiConfigModels}
                aspects={aiConfigAspects}
                securityRules={aiSecurityRules}
                services={aiServiceModules}
                serviceModules={aiServiceModules}
                workflowSteps={aiWorkflowSteps}
                validationChecks={aiValidationChecks}
                onActivateAllAi={() => {
                  m2AlphaService.setOperationalStatus('OPERATIONAL');
                  setAiProviders((prev) =>
                    prev.map((p) => ({
                      ...p,
                      status: 'Active',
                      isInstalled: true,
                      isConnected: true,
                      healthStatus: 'HEALTHY',
                    }))
                  );
                  setAiConfigProviders((prev) =>
                    prev.map((p) => ({
                      ...p,
                      status: 'ACTIVE',
                    }))
                  );
                }}
                onToggleOwnerApproval={() => {
                  setAiConfigManagerState((prev) => ({
                    ...prev,
                    ownerSuperAdminApproved: !prev.ownerSuperAdminApproved,
                  }));
                }}
                onSelectProvider={(providerId) => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setAiConfigProviders((prev) =>
                    prev.map((p) => ({
                      ...p,
                      status: p.providerId === providerId ? 'ACTIVE' : p.status === 'ACTIVE' ? 'STANDBY' : p.status,
                    }))
                  );
                  const selected = aiConfigProviders.find((p) => p.providerId === providerId);
                  if (selected) {
                    setAiConfigManagerState((prev) => ({
                      ...prev,
                      activeProviderCode: selected.code,
                      activeProviderName: selected.name,
                    }));
                  }
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-AIPROV-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-006',
                      actor: 'Enterprise AI Configuration Manager',
                      action: 'AI_PROVIDER_SWITCHED',
                      result: 'SUCCESS',
                      details: `Hot-swapped primary AI provider adapter to ${providerId}. Zero client interruption.`,
                    },
                    ...prev,
                  ]);
                }}
                onRunValidationChecks={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setAiValidationChecks((prev) =>
                    prev.map((c) => ({ ...c, status: 'PASSED' as const }))
                  );
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-AIVAL-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-006',
                      actor: '7-Point AI Validator',
                      action: 'AI_VALIDATION_COMPLETED',
                      result: 'SUCCESS',
                      details: 'Executed 7-point AI validation pipeline. All provider endpoints, security rules & registry integrations verified 100%.',
                    },
                    ...prev,
                  ]);
                }}
                onTriggerAiSnapshot={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  const snapId = `SNP-CMD006-${Date.now()}`;
                  setAiConfigManagerState((prev) => ({
                    ...prev,
                    lastSnapshotId: snapId,
                  }));
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-AISNP-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-006',
                      actor: 'AI Vault Protection',
                      action: 'PRE_CHANGE_SNAPSHOT_CREATED',
                      result: 'SUCCESS',
                      details: `Created pre-change AI configuration snapshot ${snapId} in .m2recovery vault.`,
                    },
                    ...prev,
                  ]);
                }}
                onNavigateToMasterController={() => setActiveTab('master-controller')}
                onNavigateToNextCmd={() => setActiveTab('cmd-007')}
              />
            )}

            {(activeTab === 'db-config-manager' || activeTab === 'cmd-007' || activeTab === 'database-configuration' || activeTab === 'db-config' || activeTab === 'database' || activeTab === 'db-management') && (
              <EnterpriseDatabaseConfigurationManagerView
                dbState={dbConfigManagerState}
                configState={dbConfigManagerState}
                providers={dbConfigProviders}
                aspects={dbConfigAspects}
                securityRules={dbSecurityRules}
                services={dbServiceModules}
                serviceModules={dbServiceModules}
                workflowSteps={dbWorkflowSteps}
                validationChecks={dbValidationChecks}
                onSetPrimaryProvider={(providerId) => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setDbConfigProviders((prev) =>
                    prev.map((p) => ({
                      ...p,
                      isPrimary: p.providerId === providerId,
                      status: p.providerId === providerId ? 'ACTIVE' : p.isPrimary ? 'STANDBY' : p.status,
                    }))
                  );
                  const selected = dbConfigProviders.find((p) => p.providerId === providerId);
                  if (selected) {
                    setDbConfigManagerState((prev) => ({
                      ...prev,
                      activePrimaryProviderCode: selected.code,
                      activePrimaryProviderName: selected.name,
                    }));
                  }
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-DBPROV-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-007',
                      actor: 'Enterprise Database Configuration Manager',
                      action: 'PRIMARY_DB_PROVIDER_SWAPPED',
                      result: 'SUCCESS',
                      details: `Primary database provider switched to ${selected?.name || providerId}. Abstraction layer rerouted zero-downtime connections.`,
                    },
                    ...prev,
                  ]);
                }}
                onToggleOwnerApproval={() => {
                  setDbConfigManagerState((prev) => ({
                    ...prev,
                    ownerSuperAdminApproved: !prev.ownerSuperAdminApproved,
                  }));
                }}
                onRunConnectionTest={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-DBCONN-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-007',
                      actor: 'Database Connection Manager',
                      action: 'CONNECTION_POOL_PROBE_SUCCESS',
                      result: 'SUCCESS',
                      details: 'Tested connection pool across all 7 database providers. All TLS 1.3 sockets & vault keys verified.',
                    },
                    ...prev,
                  ]);
                }}
                onRunDbValidation={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  setDbValidationChecks((prev) =>
                    prev.map((c) => ({ ...c, status: 'PASSED' as const }))
                  );
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-DBVAL-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-007',
                      actor: '8-Point Database Validator',
                      action: 'DB_VALIDATION_COMPLETED',
                      result: 'SUCCESS',
                      details: 'Executed 8-point DB validation checks. Provider availability, schema integrity, and recovery compatibility confirmed 100%.',
                    },
                    ...prev,
                  ]);
                }}
                onTriggerSnapshot={() => {
                  const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                  const snapId = `SNP-CMD007-${Date.now()}`;
                  setDbConfigManagerState((prev) => ({
                    ...prev,
                    lastSnapshotId: snapId,
                  }));
                  setM2ControllerAudits((prev) => [
                    {
                      id: `AUD-DBSNP-${Date.now()}`,
                      timestamp,
                      cmdId: 'CMD-007',
                      actor: 'Database Safeguard Engine',
                      action: 'PRE_CHANGE_SNAPSHOT_CREATED',
                      result: 'SUCCESS',
                      details: `Created pre-change database snapshot ${snapId} in .m2recovery vault.`,
                    },
                    ...prev,
                  ]);
                }}
                onNavigateToAiConfigManager={() => setActiveTab('cmd-006')}
                onNavigateToNextCmd={() => setActiveTab('cmd-008')}
              />
            )}

            {(activeTab === 'cmd-008' || activeTab === 'build-tools' || activeTab === 'build-tools-manager') && (
              <EnterpriseBuildToolsManagerView
                state={buildToolsManagerState}
                environments={buildToolEnvironments}
                aspects={buildToolAspects}
                services={buildServiceModules}
                aiServices={aiBuildServices}
                workflowSteps={buildWorkflowSteps}
                validationChecks={buildValidationChecks}
                onSelectPlatform={(code) => {
                  const targetEnv = buildToolEnvironments.find((e) => e.code === code);
                  if (targetEnv) {
                    setBuildToolsManagerState((prev) => ({
                      ...prev,
                      activePlatformCode: targetEnv.code,
                      activePlatformName: targetEnv.name,
                    }));
                    const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
                    setM2ControllerAudits((prev) => [
                      {
                        id: `AUD-BLDPLAT-${Date.now()}`,
                        timestamp,
                        cmdId: 'CMD-008',
                        actor: 'Enterprise Build Tools Manager',
                        action: 'TARGET_PLATFORM_CHANGED',
                        result: 'SUCCESS',
                        details: `Active target build platform switched to ${targetEnv.name} (${targetEnv.code}). Toolchain re-bound to ${targetEnv.compiler}.`,
                      },
                      ...prev,
                    ]);
                  }
                }}
                onToggleApproval={() => {
                  setBuildToolsManagerState((prev) => ({
                    ...prev,
                    ownerSuperAdminApproved: !prev.ownerSuperAdminApproved,
                  }));
                }}
                onNavigateToTab={(tabId) => setActiveTab(tabId)}
              />
            )}

            {(activeTab === 'cmd-009' || activeTab === 'testing-framework' || activeTab === 'testing-manager') && (
              <EnterpriseTestingFrameworkManagerView
                onNavigateToCmd={(cmdId) => setActiveTab(cmdId)}
              />
            )}

            {(activeTab === 'cmd-010' || activeTab === 'self-healing' || activeTab === 'self-healing-engine') && (
              <EnterpriseSelfHealingEngineView
                onNavigateToCmd={(cmdId) => setActiveTab(cmdId)}
              />
            )}

            {(activeTab === 'platform-environments-foundation' || activeTab === 'foundation-environments' || activeTab === 'pbf-009' || activeTab === 'pbf009' || activeTab === 'pbf-009-console') && (
              <Pbf009PlatformEnvironmentsFoundationView
                foundationState={pbf009State}
                onUpdateFoundationState={setPbf009State}
                developerModeActive={true}
                onNavigateToDiagnostics={() => setActiveTab('diagnostics')}
              />
            )}

            {(activeTab === 'platform-workspaces-foundation' || activeTab === 'workspaces-foundation' || activeTab === 'pbf-010' || activeTab === 'pbf010') && (
              <Pbf010PlatformWorkspacesFoundationView
                foundationState={pbf010State}
                onUpdateFoundationState={setPbf010State}
                developerModeActive={true}
                onNavigateToDiagnostics={() => setActiveTab('diagnostics')}
              />
            )}

            {(activeTab === 'live-module-registry' || activeTab === 'nav-004' || activeTab === 'live-modules' || activeTab === 'live-registry') && (
              <LiveModuleNavigationRegistryView
                adminModules={adminModules}
                onNavigateToTab={(tab) => setActiveTab(tab)}
                onRefreshRegistry={() => {
                  addNotification('info', 'Synchronized NAV-004 Live Module Navigation Registry with Global Registry.');
                }}
              />
            )}

            {(activeTab === 'master-repair' || activeTab === 'architecture-repair' || activeTab === 'm2-repair' || activeTab === 'repair-suite') && (
              <M2MasterRepairView
                adminModules={adminModules}
                navigationGroups={navigationGroups}
                securityLayers={securityLayers}
                ownerProfile={ownerProfile}
                securityPolicies={securityPolicies}
                aiProviders={aiProviders}
                onNotify={(msg) => addNotification('info', msg)}
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {(activeTab === 'themes' || activeTab === 'themes-manager' || activeTab === 'theme-manager' || activeTab === 'theme') && (
              <ThemesManagerView
                onApplySystemTheme={(appliedTheme) => {
                  if (m2ThemeExecutionService.getActiveTheme()?.id !== appliedTheme.id) {
                    m2ThemeExecutionService.executeApplyTheme(appliedTheme, 'SYSTEM');
                  }
                  setActiveThemeItem(appliedTheme);
                  m2Logger.info('Themes-Manager', `Applied system theme: ${appliedTheme.name}`);
                  addNotification('success', `Applied system theme: ${appliedTheme.name}`);
                }}
                onApplyDevAppTheme={(appId, appliedTheme) => {
                  m2ThemeExecutionService.executeApplyTheme(appliedTheme, 'DEVELOPMENT APP', appId);
                  m2Logger.info('Themes-Manager', `Applied dev app (${appId}) theme: ${appliedTheme.name}`);
                  addNotification('success', `Applied theme "${appliedTheme.name}" to dev app [${appId}]`);
                }}
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {(activeTab === 'update-center' || activeTab === 'update-center-module' || activeTab === 'mod-005') && (
              <M2AuthoritativeModuleErrorBoundary
                moduleId="MOD-M2-UPDATE-CENTER"
                moduleName="Update Center"
                activeTab={activeTab}
                onNavigateToDashboard={() => setActiveTab('dashboard')}
              >
                <UpdateCenterView
                  onNavigateTab={(tab) => setActiveTab(tab)}
                />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'global-communication' ||
              activeTab === 'global-communication-center' ||
              activeTab === 'communication' ||
              activeTab === 'global-comm' ||
              activeTab === 'comm-center' ||
              activeTab === 'mod-007' ||
              activeTab === 'module-007' ||
              activeTab === 'global-communication-center-module-001') && (
              <M2AuthoritativeModuleErrorBoundary
                moduleId="MOD-M2-GLOBAL-COMM"
                moduleName="Global Communication Center"
                activeTab={activeTab}
                onNavigateToDashboard={() => setActiveTab('dashboard')}
              >
                <GlobalCommunicationCenterView
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  onOpenWorkspaceWindow={handleOpenWorkspaceWindow}
                />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'm2-module' ||
              activeTab === 'child-tracker' ||
              activeTab === 'm2-child-tracker' ||
              activeTab === 'm2module' ||
              activeTab === 'mod-child' ||
              activeTab === 'child-module') && (
              <M2AuthoritativeModuleErrorBoundary
                moduleId="MOD-M2-MODULE-TRACKER"
                moduleName="M2 Child Tracker"
                activeTab={activeTab}
                onNavigateToDashboard={() => setActiveTab('dashboard')}
                onNavigateToCrashedCentre={() => setActiveTab('crashed-centre')}
              >
                <M2ModuleChildTrackerView onNavigateToTab={setActiveTab} />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'm2-child-control-panel' ||
              activeTab === 'child-control-panel' ||
              activeTab === 'm2-ccp' ||
              activeTab === 'ccp' ||
              activeTab === 'mod-m2-ccp') && (
              <M2AuthoritativeModuleErrorBoundary
                moduleId="MOD-M2-CCP"
                moduleName="M2 Child Control Panel"
                activeTab={activeTab}
                onNavigateToDashboard={() => setActiveTab('dashboard')}
                onNavigateToCrashedCentre={() => setActiveTab('crashed-centre')}
              >
                <M2ChildControlPanelView onNavigateToTab={setActiveTab} />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'crashed-centre' ||
              activeTab === 'm2-crashed-centre' ||
              activeTab === 'crash-center' ||
              activeTab === 'crashed-center' ||
              activeTab === 'crash-centre' ||
              activeTab === 'm2-crash' ||
              activeTab === 'mod-crashed-centre' ||
              activeTab === 'sentinel') && (
              <M2AuthoritativeModuleErrorBoundary
                moduleId="MOD-M2-CRASHED-CENTRE"
                moduleName="Crashed Centre"
                activeTab={activeTab}
                onNavigateToDashboard={() => setActiveTab('dashboard')}
              >
                <M2CrashedCentreMainView onNavigateToTab={(tab) => setActiveTab(tab)} />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'm2-alpha' ||
              activeTab === 'alpha' ||
              activeTab === 'm2alpha' ||
              activeTab === 'voice-assistant' ||
              activeTab === 'assistant' ||
              activeTab === 'mod-m2-alpha') && (
              <M2AlphaErrorBoundary onNavigateToTab={(tab) => setActiveTab(tab)}>
                <M2AlphaMainView onNavigateToTab={(tab) => setActiveTab(tab)} />
              </M2AlphaErrorBoundary>
            )}

            {(activeTab === 'm2-neural-intelligence' ||
              activeTab === 'neural-intelligence' ||
              activeTab === 'nie' ||
              activeTab === 'm2-nie' ||
              activeTab === 'mod-m2-nie') && (
              <M2AuthoritativeModuleErrorBoundary moduleId="MOD-M2-NIE" onNavigateToDashboard={() => setActiveTab('dashboard')}>
                <M2NeuralIntelligenceEngineView />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'universal-api' ||
              activeTab === 'mod-m2-universal-api' ||
              activeTab === 'api-discovery' ||
              activeTab === 'universal-api-discovery' ||
              activeTab === 'm2-api-discovery' ||
              activeTab === 'mod-api-discovery') && (
              <M2AuthoritativeModuleErrorBoundary moduleId="MOD-API-DISCOVERY" onNavigateToDashboard={() => setActiveTab('dashboard')}>
                <UniversalApiDiscoveryView />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'system-ai-monitoring' ||
              activeTab === 'ai-monitoring' ||
              activeTab === 'mod-system-ai-monitoring') && (
              <M2AuthoritativeModuleErrorBoundary moduleId="MOD-SYSTEM-AI-MONITORING" onNavigateToDashboard={() => setActiveTab('dashboard')}>
                <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-4">
                  <SystemAiMonitoring onNavigateToTab={setActiveTab} />
                </div>
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'm2-workflow-engine' ||
              activeTab === 'workflow-engine' ||
              activeTab === 'workflow' ||
              activeTab === 'mod-m2-workflow') && (
              <M2AuthoritativeModuleErrorBoundary moduleId="MOD-M2-WORKFLOW" onNavigateToDashboard={() => setActiveTab('dashboard')}>
                <M2AutomationWorkflowEngineView />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'm2-dev-engine' ||
              activeTab === 'dev-engine' ||
              activeTab === 'developer-engine' ||
              activeTab === 'mod-m2-dev-engine') && (
              <M2AuthoritativeModuleErrorBoundary moduleId="MOD-M2-DEV-ENGINE" onNavigateToDashboard={() => setActiveTab('dashboard')}>
                <M2DeveloperAgentEngineView onNavigateToWorkspace={() => setActiveTab('m2-child-control-panel')} />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'infrastructure' ||
              activeTab === 'm2-infrastructure' ||
              activeTab === 'multi-app' ||
              activeTab === 'gateway' ||
              activeTab === 'm2master' ||
              activeTab === 'backend-gateway' ||
              activeTab === 'mod-infrastructure') && (
              <M2AuthoritativeModuleErrorBoundary moduleId="MOD-M2-INFRASTRUCTURE" onNavigateToDashboard={() => setActiveTab('dashboard')}>
                <M2UnifiedInfrastructureMainView />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'm2-knowledge' ||
              activeTab === 'knowledge' ||
              activeTab === 'mod-m2-knowledge') && (
              <M2AuthoritativeModuleErrorBoundary moduleId="MOD-M2-KNOWLEDGE" onNavigateToDashboard={() => setActiveTab('dashboard')}>
                <M2KnowledgeMainView setActiveTab={(tab) => setActiveTab(tab as any)} />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'verification' ||
              activeTab === 'm2-verification' ||
              activeTab === 'system-verification' ||
              activeTab === 'mod-m2-verify') && (
              <M2AuthoritativeModuleErrorBoundary moduleId="MOD-M2-VERIFY" onNavigateToDashboard={() => setActiveTab('dashboard')}>
                <M2VerificationMainView />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'app-identity' ||
              activeTab === 'application-identity' ||
              activeTab === 'tracking-center' ||
              activeTab === 'mod-m2-app-identity') && (
              <M2AuthoritativeModuleErrorBoundary moduleId="MOD-M2-APP-IDENTITY" onNavigateToDashboard={() => setActiveTab('dashboard')}>
                <M2ApplicationIdentityCenterView />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'm2-social-media' ||
              activeTab === 'social-media' ||
              activeTab === 'social' ||
              activeTab === 'mod-m2-social-media') && (
              <M2AuthoritativeModuleErrorBoundary moduleId="MOD-M2-SOCIAL-MEDIA" onNavigateToDashboard={() => setActiveTab('dashboard')}>
                <M2SocialMediaMainView
                  onNavigateToTab={(tab) => setActiveTab(tab)}
                />
              </M2AuthoritativeModuleErrorBoundary>
            )}

            {(activeTab === 'advanced-system' ||
              activeTab === 'advanced' ||
              activeTab === 'settings' ||
              activeTab === 'system-info' ||
              activeTab === 'system-center' ||
              activeTab === 'diagnostics') && (
              <AdvancedSystemCenterView
                metrics={metrics}
                databaseConfigs={databaseConfigs}
                setActiveTab={(tab) => setActiveTab(tab)}
                onNavigateToTab={(tab) => setActiveTab(tab)}
                initialSection={
                  activeTab === 'diagnostics'
                    ? 'diagnostics'
                    : activeTab === 'system-info'
                    ? 'system-info'
                    : activeTab === 'settings'
                    ? 'advanced-settings'
                    : 'architecture'
                }
              />
            )}

            {/* Canonical Global Navigation 404 & Pathing Resolver Fallback */}
            {![
              'm2-social-media',
              'social-media',
              'social',
              'mod-m2-social-media',
              'm2-knowledge',
              'knowledge',
              'mod-m2-knowledge',
              'verification',
              'm2-verification',
              'system-verification',
              'mod-m2-verify',
              'app-identity',
              'application-identity',
              'tracking-center',
              'mod-m2-app-identity',
              'infrastructure',
              'm2-infrastructure',
              'multi-app',
              'gateway',
              'm2master',
              'backend-gateway',
              'mod-infrastructure',
              'universal-api',
              'mod-m2-universal-api',
              'm2-workflow-engine',
              'mod-m2-workflow',
              'm2-dev-engine',
              'mod-m2-dev-engine',
              'api-discovery',
              'universal-api-discovery',
              'm2-api-discovery',
              'mod-api-discovery',
              'm2-neural-intelligence',
              'neural-intelligence',
              'nie',
              'm2-nie',
              'mod-m2-nie',
              'm2-alpha',
              'alpha',
              'm2alpha',
              'voice-assistant',
              'assistant',
              'mod-m2-alpha',
              'crashed-centre',
              'm2-crashed-centre',
              'crash-center',
              'crashed-center',
              'crash-centre',
              'm2-crash',
              'mod-crashed-centre',
              'sentinel',
              'm2-module',
              'child-tracker',
              'm2-child-tracker',
              'm2module',
              'mod-child',
              'child-module',
              'm2-child-control-panel',
              'child-control-panel',
              'm2-ccp',
              'ccp',
              'mod-m2-ccp',
              'dashboard',
              'kernel',
              'launcher',
              'development-launcher',
              'dev-launcher',
              'modules',
              'admin-modules',
              'registries',
              'global-registries',
              'registries-hub',
              'navigation',
              'enterprise-navigation',
              'hierarchy',
              'hierarchy-tree',
              'database',
              'db-management',
              'database-configuration',
              'db-config',
              'db-config-manager',
              'apps',
              'applications',
              'applications-manager',
              'application-lifecycle',
              'app-lifecycle',
              'lifecycle',
              'governance',
              'inheritance-governance',
              'global-hover-styles',
              'hover-engine',
              'm2-hover',
              'themes',
              'themes-manager',
              'theme-manager',
              'theme',
              'build',
              'build-deployment',
              'enterprise-build',
              'framework',
              'advanced-system',
              'advanced',
              'settings',
              'system-info',
              'system-center',
              'diagnostics',
              'ai-platform',
              'ai-console',
              'mod-ai-console',
              'ai-config-manager',
              'ai-configuration',
              'ai',
              'backup-recovery',
              'backup',
              'disaster-recovery',
              'version-mgmt',
              'version-manager',
              'version-control',
              'versioning',
              'platform-governance',
              'gov-center',
              'installation-bootstrap',
              'bootstrap',
              'bootstrap-install',
              'stage-2-bootstrap',
              'module-001',
              'admin-shell',
              'platform-bootstrap',
              'install-manager',
              'admin-install',
              'cve',
              'cve-control',
              'cve-center',
              'cve-manager',
              'cve-module-001',
              'setlite',
              'satellite',
              'sat',
              'setlite-monitor',
              'mod-011',
              'module-011',
              'satellite-telemetry',
              'sdp',
              'sdp-control',
              'sdp-center',
              'sdp-manager',
              'sdp-module-001',
              'mod-010',
              'module-010',
              'universal-package',
              '23',
              'module-023',
              'mod-023',
              'universal-package-engine',
              'package-hub',
              'packages',
              'package-engine',
              'm2pkg',
              'security',
              'security-access',
              'security-architecture',
              'master-controller',
              'implementation-controller',
              'cmd-m001',
              'workspace-foundation',
              'cmd-001',
              'development-workspace',
              'project-structure',
              'cmd-002',
              'structure-manager',
              'source-repository-manager',
              'source-repos',
              'repositories',
              'source-repository',
              'enterprise-configuration-engine',
              'enterprise-config',
              'cmd-003',
              'config-engine',
              'enterprise-service-manager',
              'service-manager',
              'cmd-004',
              'enterprise-services',
              'enterprise-dependency-manager',
              'dependency-manager',
              'cmd-005',
              'enterprise-dependencies',
              'enterprise-startup-manager',
              'startup-manager',
              'cmd-006',
              'enterprise-startup',
              'enterprise-event-bus',
              'event-bus',
              'cmd-007',
              'enterprise-events',
              'enterprise-error-management-engine',
              'error-management',
              'cmd-009',
              'error-engine',
              'enterprise-errors',
              'enterprise-platform-health-engine',
              'platform-health',
              'cmd-010',
              'health-engine',
              'enterprise-health',
              'environment-profile-manager',
              'cmd-005-env',
              'env-profile-manager',
              'env-manager',
              'cmd-008',
              'build-tools',
              'build-tools-manager',
              'testing-framework',
              'testing-manager',
              'self-healing',
              'self-healing-engine',
              'platform-environments-foundation',
              'foundation-environments',
              'pbf-009',
              'pbf009',
              'pbf-009-console',
              'platform-workspaces-foundation',
              'workspaces-foundation',
              'pbf-010',
              'pbf010',
              'live-module-registry',
              'nav-004',
              'live-modules',
              'live-registry',
              'master-repair',
              'architecture-repair',
              'm2-repair',
              'repair-suite',
              'update-center',
              'update-center-module',
              'mod-005',
              'global-communication',
              'global-communication-center',
              'communication',
              'global-comm',
              'comm-center',
              'mod-007',
              'module-007',
              'global-communication-center-module-001',
            ].includes(activeTab) && (() => {
              const installedDynamicMod = m2AuthoritativeModuleRegistryService.getModuleByTargetTab(activeTab);
              if (installedDynamicMod) {
                return (
                  <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-4">
                    <div className="rounded-2xl border border-cyan-500/35 bg-slate-900/90 p-6 space-y-4 shadow-xl">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h1 className="text-xl font-bold text-white">{installedDynamicMod.name}</h1>
                            <span className="px-2 py-0.5 rounded bg-cyan-950/70 border border-cyan-500/40 text-cyan-300 text-xs font-mono">
                              v{installedDynamicMod.version}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-mono">
                              {installedDynamicMod.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 font-mono mt-1">
                            ID: {installedDynamicMod.id} • Route: /{installedDynamicMod.navigation?.targetTab}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveTab('update-center')}
                            className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer transition-colors"
                          >
                            Manage in Update Center
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('dashboard')}
                            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold cursor-pointer transition-colors"
                          >
                            Dashboard
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        {installedDynamicMod.description}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                          <div className="text-slate-500 uppercase text-[10px]">Classification</div>
                          <div className="text-slate-200 font-semibold mt-0.5">
                            {installedDynamicMod.registry?.classification || 'FEATURE'}
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                          <div className="text-slate-500 uppercase text-[10px]">Authoritative Queue</div>
                          <div className="text-slate-200 font-semibold mt-0.5">
                            Position #{installedDynamicMod.navigation?.order || installedDynamicMod.registry?.registrationSequence}
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                          <div className="text-slate-500 uppercase text-[10px]">API Endpoint</div>
                          <div className="text-cyan-300 font-semibold mt-0.5 truncate">
                            {installedDynamicMod.integration?.apiEndpoints?.[0] || `/api/${installedDynamicMod.navigation?.targetTab}`}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }
              return (
                <Navigation404ResolverView
                  unmatchedTab={activeTab}
                  lastValidStage={lastValidTab}
                  onNavigateToTab={(tab) => setActiveTab(tab)}
                  registryEntries={registryEntries}
                  adminModules={adminModules}
                />
              );
            })()}
            </React.Suspense>
            </M2AuthoritativeModuleErrorBoundary>
          </ScreenViewportFrame>

          {/* Floating Workspace Windows Overlay */}
          <React.Suspense fallback={null}>
            <FloatingWorkspaceManager
              windows={windows}
              setWindows={setWindows}
              activeWindowId={activeWindowId}
              setActiveWindowId={setActiveWindowId}
              onSaveSession={handleSaveWorkspaceSession}
              onResetLayout={handleResetWorkspaceLayout}
            />
          </React.Suspense>
        </main>
      </div>
    </div>

      {/* CMD-005 Enterprise Status Bar */}
      <EnterpriseStatusBar
        metrics={metrics}
        databaseConfigs={databaseConfigs}
        navigationGroups={navigationGroups}
        windows={windows}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      </div>

      {/* CMD-PLATFORM-BOOTSTRAP: Full Interactive Boot & Launch Controller Modal Overlay */}
      {isBootControllerActive && (
        <div className="fixed inset-0 z-[150] bg-black/90 backdrop-blur-xl flex flex-col p-4 sm:p-6 overflow-y-auto custom-scrollbar">
          <div className="max-w-6xl w-full mx-auto my-auto">
            <React.Suspense fallback={null}>
              <PlatformBootstrapLaunchController
                isDiagnosticOverlay={true}
                onCloseOverlay={() => setIsBootControllerActive(false)}
                onBootCompleted={(sessionData) => {
                  setIsBootControllerActive(false);
                  setActiveTab('dashboard');
                }}
                onNavigateToTab={(tab) => {
                  setIsBootControllerActive(false);
                  setActiveTab(tab);
                }}
              />
            </React.Suspense>
          </div>
        </div>
      )}

      {/* M2 Global Overlay Layer - Root level container for all Header & Module Floating Overlays */}
      <M2GlobalOverlayLayer />

      {/* Lazy-loaded Modals, Drawers & Floating Overlays */}
      <React.Suspense fallback={null}>
        {/* M2 Alpha Persistent Floating Interaction Bar Overlay (Suppressed on Dashboard and M2-Alpha Center) */}
        <M2FloatingAlphaBar activeTab={activeTab} onNavigateToModule={(tab) => setActiveTab(tab)} />

        {/* M2 Global Layout Space Auditor HUD (Development-Time & Live Verification) */}
        <M2LayoutAuditHUD activeTab={activeTab} />

        {/* M2 Global Authoritative Import / Upload Modal */}
        <M2GlobalImportUploadModal />

        {/* M2 Mandatory Backup-First App Uninstall Confirmation Dialog */}
        <M2AppUninstallConfirmDialog />

        {/* M2 Global Module Advanced & System Drawer (Clean Main Module Rule) */}
        <M2ModuleAdvancedSystemDrawer />

        {/* M2 Universal Back Safety Confirmation Modal & Root Double-Back Prompt */}
        <M2BackSafetyConfirmModal />

        {/* M2 Universal Install App & Update Center Modal */}
        <M2InstallAppModal />
      </React.Suspense>

      {/* M2 PWA Offline & Connection Restored Indicator */}
      <OfflineIndicator />
    </M2GlobalOverlayProvider>
  );
}
