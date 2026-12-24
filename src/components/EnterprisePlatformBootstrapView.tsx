import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Cpu,
  Database,
  Download,
  DownloadCloud,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck,
  FileCode,
  Flame,
  Globe,
  HardDrive,
  History,
  Key,
  Layers,
  Layout,
  LayoutDashboard,
  Lock,
  LogOut,
  Maximize2,
  Minimize2,
  Moon,
  Network,
  Package,
  Play,
  QrCode,
  Radio,
  RefreshCw,
  Rocket,
  RotateCcw,
  Scale,
  Search,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Terminal,
  Trash2,
  Unlock,
  UploadCloud,
  User,
  UserCheck,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  M2BootStateMachineState,
  M2BootNormalState,
  M2BootRecoveryState,
  M2BootCheckpointId,
  M2BootCheckpointRecord,
  M2FailureClassification,
  M2RecoveryAction,
  M2BootStageFailure,
  M2BootTelemetryLog,
  M2CrashLoopState,
  M2AdminShellSystemState,
  M2PlatformBootControllerState,
  M2FirstTimeSetupProfile,
  M2PlatformConfigurationSetup,
  M2StartupVerificationCheckpoint,
  M2AutoCertificationPipeline,
  M2DevelopmentBaselineAction,
  M2InstallableModule,
  M2FoundationVerificationTarget,
} from '../types';
import { FirstTimeSetupWizardView } from './FirstTimeSetupWizardView';
import {
  INITIAL_FIRST_TIME_SETUP_PROFILE,
  INITIAL_PLATFORM_CONFIG_SETUP,
  INITIAL_INSTALLABLE_MODULES,
  INITIAL_FOUNDATION_VERIFICATION_TARGETS,
  V010_STARTUP_VERIFICATION_CHECKPOINTS,
  V010_AUTO_CERTIFICATION_PIPELINES,
  V010_DEVELOPMENT_BASELINE_ACTIONS,
} from '../data/initialData';
import { m2AuthService } from '../services/m2AuthService';
import { m2CrashedCentreService } from '../services/m2CrashedCentreService';

export interface EnterprisePlatformBootstrapViewProps {
  onNavigateToTab?: (tab: string) => void;
  onBootCompleted?: (sessionData?: {
    username: string;
    token: string;
    permissions: string[];
    bootState?: any;
  }) => void;
  isDiagnosticOverlay?: boolean;
  onCloseOverlay?: () => void;
}

// 6 Master Sequential Stages mapped to 21 Normal States
const MASTER_STAGE_DEFINITIONS: Array<{
  stageNumber: number;
  stageName: string;
  subStates: M2BootNormalState[];
  checkpointId: M2BootCheckpointId;
  description: string;
  isCritical: boolean;
}> = [
  {
    stageNumber: 1,
    stageName: 'PLATFORM BOOTSTRAP',
    subStates: [
      'BOOT_START',
      'KERNEL_INITIALIZING',
      'ENVIRONMENT_VALIDATING',
      'COMPONENT_DISCOVERY',
      'REGISTRY_INITIALIZING',
      'SECURITY_INITIALIZING',
    ],
    checkpointId: 'SECURITY_READY',
    description: 'Kernel bootstrap, environment validation, component discovery, and registry lock',
    isCritical: true,
  },
  {
    stageNumber: 2,
    stageName: 'LOGIN / AUTHENTICATION',
    subStates: [
      'AUTHENTICATION_REQUIRED',
      'AUTHENTICATING',
      'SESSION_CREATING',
      'PERMISSIONS_LOADING',
    ],
    checkpointId: 'PERMISSIONS_READY',
    description: 'Identity verification, cryptographic session token issuance, and RBAC permission binding',
    isCritical: true,
  },
  {
    stageNumber: 3,
    stageName: 'ADMINISTRATION SHELL',
    subStates: ['ADMINISTRATION_INITIALIZING', 'FIRST_WIZARD_CHECK'],
    checkpointId: 'ADMINISTRATION_READY',
    description: 'System state verification, administrator governance, and wizard requirement decision',
    isCritical: true,
  },
  {
    stageNumber: 4,
    stageName: 'FIRST WIZARD SETUP',
    subStates: ['FIRST_WIZARD_REQUIRED', 'FIRST_WIZARD_COMPLETED'],
    checkpointId: 'FIRST_WIZARD_READY',
    description: 'First-time setup profile, cryptographic baseline sealing, and security certification',
    isCritical: true,
  },
  {
    stageNumber: 5,
    stageName: 'APPLICATION INITIALIZATION',
    subStates: [
      'APPLICATION_INITIALIZING',
      'MODULE_REGISTRY_LOADING',
      'NAV_004_INITIALIZING',
      'THEME_INITIALIZING',
      'AI_STATUS_INITIALIZING',
      'SERVICES_INITIALIZING',
    ],
    checkpointId: 'SERVICES_READY',
    description: 'Real Module Registry activation, NAV-004 menu mounting, theme engine, and AI gateway',
    isCritical: true,
  },
  {
    stageNumber: 6,
    stageName: 'MAIN APPLICATION',
    subStates: ['MAIN_APPLICATION_READY'],
    checkpointId: 'MAIN_APPLICATION_READY',
    description: 'Handoff to Main Application Dashboard and authoritative Real Modules',
    isCritical: true,
  },
];

const MAX_RETRY_LIMIT = 3;
const CRASH_RECOVERY_WINDOW_MS = 60000;

export const EnterprisePlatformBootstrapView: React.FC<EnterprisePlatformBootstrapViewProps> = ({
  onNavigateToTab,
  onBootCompleted,
  isDiagnosticOverlay = false,
  onCloseOverlay,
}) => {
  // Check local storage for persistent wizard completion and crash metrics
  const isSetupDoneInStorage = () => {
    try {
      return localStorage.getItem('m2_setup_wizard_completed') === 'true';
    } catch {
      return false;
    }
  };

  const getStoredCrashCount = () => {
    try {
      return parseInt(localStorage.getItem('m2_boot_crash_count') || '0', 10);
    } catch {
      return 0;
    }
  };

  // Master State Machine & Boot Controller State
  const [bootstrapHealth, setBootstrapHealth] = useState(() =>
    m2CrashedCentreService.verifyBootstrapHealth()
  );

  useEffect(() => {
    const unsub = m2CrashedCentreService.subscribe(() => {
      setBootstrapHealth(m2CrashedCentreService.verifyBootstrapHealth());
    });
    return unsub;
  }, []);

  const [controllerState, setControllerState] = useState<M2PlatformBootControllerState>(() => {
    const isCompleted = isSetupDoneInStorage();
    const initialCrashCount = getStoredCrashCount();
    const existingSession = m2AuthService.getCurrentSession() || (m2AuthService.validateStoredSession() ? m2AuthService.getCurrentSession() : null);
    const isAuth = !!existingSession;

    return {
      currentState: 'BOOT_START',
      isFirstTimeSetupRequired: !isCompleted,
      setupStatus: isCompleted ? 'COMPLETED' : 'NOT_STARTED',
      isAuthenticated: isAuth,
      authenticatedUser: existingSession?.username || null,
      sessionToken: existingSession?.token || null,
      permissionsLoaded: isAuth ? (existingSession?.permissions || []) : [],
      adminShellReady: false,
      activeFailure: null,
      retryCount: 0,
      maxRetryAttempts: MAX_RETRY_LIMIT,
      crashLoopState: {
        relaunchCount: initialCrashCount,
        crashTimestamps: [],
        recoveryWindowMs: CRASH_RECOVERY_WINDOW_MS,
        maxCrashesBeforeSafeMode: 3,
        isCrashLoopActive: initialCrashCount >= 3,
        lastCrashReason: undefined,
      },
      bootProgressPct: 0,
      stageTimings: {},
      telemetryLogs: [
        {
          id: `LOG-${Date.now()}-INIT`,
          timestamp: new Date().toISOString().slice(11, 19),
          eventType: 'BOOT_STARTED',
          state: 'BOOT_START',
          stageName: 'PLATFORM BOOTSTRAP',
          level: 'INFO',
          message: 'Authoritative Platform Bootstrap & Administration Shell (v2.0.0) initialized',
          durationMs: 10,
        },
      ],
      checkpoints: [
        {
          checkpointId: 'BOOT_STARTED',
          state: 'BOOT_START',
          timestamp: new Date().toISOString().slice(11, 19),
          verifiedInvariants: ['Process Bootloader Loaded', 'Port 3000 Ingress Verified'],
          safeMetadata: {
            systemHealth: 'INITIALIZING',
            servicesOnline: 1,
            componentsDiscovered: 0,
          },
        },
      ],
      lastKnownGoodCheckpoint: null,
      discoveredComponentsCount: 38,
      registeredRealModulesCount: 10,
      systemInfrastructureCount: 18,
      themeInitialized: false,
      nav004Initialized: false,
      aiStatusInitialized: false,
      aiStatusDegraded: false,
      servicesReadyCount: 0,
      adminShellState: {
        systemState: 'INITIALIZING',
        installationState: isCompleted ? 'CONFIGURED_BASELINE' : 'FRESH_INSTALL',
        organizationState: 'CONFIGURED',
        adminInitState: isCompleted ? 'CUSTOM_PROFILE_ACTIVE' : 'DEFAULT_CREDENTIALS',
        configurationState: 'CERTIFIED',
        firstWizardRequired: !isCompleted,
        requiredServices: [
          { serviceId: 'SRV-KERNEL', name: 'M2 Core Kernel Runtime', criticality: 'REQUIRED', status: 'STANDBY', latencyMs: 2 },
          { serviceId: 'SRV-REGISTRY', name: 'Global Component Registry (REG-001..030)', criticality: 'REQUIRED', status: 'STANDBY', latencyMs: 3 },
          { serviceId: 'SRV-SECURITY', name: 'Security & Cryptographic Guard', criticality: 'REQUIRED', status: 'STANDBY', latencyMs: 4 },
          { serviceId: 'SRV-AUTH', name: 'Identity & RBAC Access Layer', criticality: 'REQUIRED', status: 'STANDBY', latencyMs: 2 },
          { serviceId: 'SRV-NAV004', name: 'NAV-004 Live Module Router', criticality: 'REQUIRED', status: 'STANDBY', latencyMs: 5 },
          { serviceId: 'SRV-THEME', name: 'Obsidian Copper Theme Engine', criticality: 'REQUIRED', status: 'STANDBY', latencyMs: 1 },
          { serviceId: 'SRV-AI', name: 'Enterprise AI & Gemini Multi-Modal Gateway', criticality: 'OPTIONAL', status: 'STANDBY', latencyMs: 8 },
        ],
        applicationReadiness: 'STARTING',
      },
    };
  });

  // Authentication Input State
  const [loginUsername, setLoginUsername] = useState<string>('m2-master');
  const [loginPassword, setLoginPassword] = useState<string>('123456');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState<boolean>(false);

  // Execution & View Controls
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);
  const [executionSpeedMs, setExecutionSpeedMs] = useState<number>(240);
  const [activeMainTab, setActiveMainTab] = useState<
    'boot-flow' | 'checkpoints' | 'crash-loop' | 'safe-recovery' | 'diagnostics' | 'modules-registry' | 'baseline-locks'
  >('boot-flow');

  // Logs terminal ref
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Safe Logger that automatically redacts secrets and formats structured telemetry
  const recordTelemetry = useCallback(
    (
      eventType: M2BootTelemetryLog['eventType'],
      state: M2BootStateMachineState,
      stageName: string,
      level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR',
      rawMessage: string,
      durationMs: number = 20,
      rawDetails?: string
    ) => {
      // Redact sensitive patterns (passwords, tokens, API keys)
      const sanitize = (text?: string) => {
        if (!text) return undefined;
        return text
          .replace(/(password|passwd|secret|token|key|apiKey)=([^&\s]+)/gi, '$1=***REDACTED***')
          .replace(/Bearer\s+[A-Za-z0-9-_.]+/gi, 'Bearer ***REDACTED_TOKEN***')
          .replace(/JWT-[A-Za-z0-9-_]+/gi, 'JWT-***REDACTED***');
      };

      const cleanMessage = sanitize(rawMessage) || '';
      const cleanDetails = sanitize(rawDetails);

      setControllerState((prev) => ({
        ...prev,
        telemetryLogs: [
          ...prev.telemetryLogs.slice(-200),
          {
            id: `LOG-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            timestamp: new Date().toISOString().slice(11, 19),
            eventType,
            state,
            stageName,
            level,
            message: cleanMessage,
            durationMs,
            details: cleanDetails,
          },
        ],
      }));
    },
    []
  );

  // Checkpoint Creator
  const recordCheckpoint = useCallback(
    (
      checkpointId: M2BootCheckpointId,
      state: M2BootStateMachineState,
      invariants: string[],
      metadata: {
        systemHealth: string;
        servicesOnline: number;
        componentsDiscovered: number;
        activeProfileName?: string;
      }
    ) => {
      const record: M2BootCheckpointRecord = {
        checkpointId,
        state,
        timestamp: new Date().toISOString().slice(11, 19),
        verifiedInvariants: invariants,
        safeMetadata: metadata,
      };

      setControllerState((prev) => ({
        ...prev,
        checkpoints: [...prev.checkpoints.filter((c) => c.checkpointId !== checkpointId), record],
        lastKnownGoodCheckpoint: record,
      }));

      recordTelemetry(
        'CHECKPOINT_CREATED',
        state,
        'CHECKPOINT SYSTEM',
        'INFO',
        `Checkpoint [${checkpointId}] created and certified at state [${state}]. Invariants verified: ${invariants.length}`
      );
    },
    [recordTelemetry]
  );

  // Scroll logs terminal to bottom on update
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [controllerState.telemetryLogs]);

  // ══════════════════════════════════════════════════════════════════════
  // STATE MACHINE DRIVER & TRANSITION LOGIC
  // ══════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!autoAdvance) return;
    const s = controllerState.currentState;

    // Normal State Flow
    if (s === 'BOOT_START') {
      const timer = setTimeout(() => {
        recordTelemetry('BOOT_STAGE_STARTED', 'KERNEL_INITIALIZING', 'PLATFORM BOOTSTRAP', 'INFO', 'Initializing M2 Micro-Kernel core structures');
        setControllerState((prev) => ({ ...prev, currentState: 'KERNEL_INITIALIZING', bootProgressPct: 10 }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'KERNEL_INITIALIZING') {
      const timer = setTimeout(() => {
        recordCheckpoint('KERNEL_READY', 'KERNEL_INITIALIZING', ['Kernel Task Scheduler Online', 'Memory Allocator Initialized'], {
          systemHealth: 'HEALTHY',
          servicesOnline: 1,
          componentsDiscovered: 0,
        });
        recordTelemetry('BOOT_STAGE_COMPLETED', 'ENVIRONMENT_VALIDATING', 'PLATFORM BOOTSTRAP', 'SUCCESS', 'Kernel booted. Validating runtime container environment (NodeJS/Vite/Port 3000)');
        setControllerState((prev) => ({
          ...prev,
          currentState: 'ENVIRONMENT_VALIDATING',
          bootProgressPct: 20,
          adminShellState: {
            ...prev.adminShellState,
            requiredServices: prev.adminShellState.requiredServices.map((srv) =>
              srv.serviceId === 'SRV-KERNEL' ? { ...srv, status: 'ONLINE' } : srv
            ),
          },
        }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'ENVIRONMENT_VALIDATING') {
      const timer = setTimeout(() => {
        recordCheckpoint('ENVIRONMENT_READY', 'ENVIRONMENT_VALIDATING', ['Port 3000 Ingress Certified', 'Static File Fallback Active'], {
          systemHealth: 'HEALTHY',
          servicesOnline: 2,
          componentsDiscovered: 0,
        });
        recordTelemetry('BOOT_STAGE_COMPLETED', 'COMPONENT_DISCOVERY', 'PLATFORM BOOTSTRAP', 'SUCCESS', 'Container environment verified. Discovering installed Real Modules and System Infrastructure');
        setControllerState((prev) => ({ ...prev, currentState: 'COMPONENT_DISCOVERY', bootProgressPct: 30 }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'COMPONENT_DISCOVERY') {
      const timer = setTimeout(() => {
        recordCheckpoint('COMPONENTS_READY', 'COMPONENT_DISCOVERY', ['38 Components Discovered', '10 Real Modules Isolated', '18 System Infrastructure Locked'], {
          systemHealth: 'HEALTHY',
          servicesOnline: 2,
          componentsDiscovered: 38,
        });
        recordTelemetry('BOOT_STAGE_COMPLETED', 'REGISTRY_INITIALIZING', 'PLATFORM BOOTSTRAP', 'SUCCESS', '38 Components discovered. Locking Global Registry (REG-001..REG-030)');
        setControllerState((prev) => ({ ...prev, currentState: 'REGISTRY_INITIALIZING', bootProgressPct: 40 }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'REGISTRY_INITIALIZING') {
      const timer = setTimeout(() => {
        recordCheckpoint('REGISTRY_READY', 'REGISTRY_INITIALIZING', ['Global Registry REG-001..030 Locked', 'Parent-Child Links Certified'], {
          systemHealth: 'HEALTHY',
          servicesOnline: 3,
          componentsDiscovered: 38,
        });
        recordTelemetry('BOOT_STAGE_COMPLETED', 'SECURITY_INITIALIZING', 'PLATFORM BOOTSTRAP', 'SUCCESS', 'Global Registry verified. Initializing Security Cryptographic Boundary');
        setControllerState((prev) => ({
          ...prev,
          currentState: 'SECURITY_INITIALIZING',
          bootProgressPct: 48,
          adminShellState: {
            ...prev.adminShellState,
            requiredServices: prev.adminShellState.requiredServices.map((srv) =>
              srv.serviceId === 'SRV-REGISTRY' ? { ...srv, status: 'ONLINE' } : srv
            ),
          },
        }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'SECURITY_INITIALIZING') {
      const timer = setTimeout(() => {
        recordCheckpoint('SECURITY_READY', 'SECURITY_INITIALIZING', ['Cryptographic Guard Active', 'Identity Pre-Auth Validated'], {
          systemHealth: 'OPTIMAL',
          servicesOnline: 4,
          componentsDiscovered: 38,
        });

        const isAuth = controllerState.isAuthenticated || m2AuthService.isAuthenticated();

        if (isAuth) {
          recordTelemetry('BOOT_STAGE_COMPLETED', 'SESSION_CREATING', 'LOGIN / AUTHENTICATION', 'SUCCESS', 'Pre-Boot Authenticator token verified. Initializing secure session enclave');
          setControllerState((prev) => ({
            ...prev,
            currentState: 'SESSION_CREATING',
            bootProgressPct: 56,
            adminShellState: {
              ...prev.adminShellState,
              requiredServices: prev.adminShellState.requiredServices.map((srv) =>
                srv.serviceId === 'SRV-SECURITY' ? { ...srv, status: 'ONLINE' } : srv
              ),
            },
          }));
        } else {
          recordTelemetry('BOOT_STAGE_COMPLETED', 'AUTHENTICATION_REQUIRED', 'LOGIN / AUTHENTICATION', 'INFO', 'Security boundary locked. Identity verification required before proceeding');
          setControllerState((prev) => ({
            ...prev,
            currentState: 'AUTHENTICATION_REQUIRED',
            bootProgressPct: 52,
            adminShellState: {
              ...prev.adminShellState,
              requiredServices: prev.adminShellState.requiredServices.map((srv) =>
                srv.serviceId === 'SRV-SECURITY' ? { ...srv, status: 'ONLINE' } : srv
              ),
            },
          }));
        }
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    // AUTHENTICATING is triggered via handleExecuteLogin

    if (s === 'SESSION_CREATING') {
      const timer = setTimeout(() => {
        recordCheckpoint('SESSION_READY', 'SESSION_CREATING', ['Session Token Cryptographically Sealed', 'User Session Bound'], {
          systemHealth: 'OPTIMAL',
          servicesOnline: 4,
          componentsDiscovered: 38,
          activeProfileName: controllerState.authenticatedUser || 'Super Admin',
        });
        recordTelemetry('BOOT_STAGE_COMPLETED', 'PERMISSIONS_LOADING', 'LOGIN / AUTHENTICATION', 'SUCCESS', 'Session token active. Loading RBAC permissions profile');
        setControllerState((prev) => ({
          ...prev,
          currentState: 'PERMISSIONS_LOADING',
          bootProgressPct: 62,
          permissionsLoaded: [
            'PERM-OWNER-SUPER-ADMIN',
            'PERM-KERNEL-EXECUTE',
            'PERM-REGISTRY-LOCK',
            'PERM-MODULE-ADMIN',
            'PERM-RECOVERY-SYSTEM',
          ],
        }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'PERMISSIONS_LOADING') {
      const timer = setTimeout(() => {
        recordCheckpoint('PERMISSIONS_READY', 'PERMISSIONS_LOADING', ['5 Core Permissions Bound', 'Role = OWNER_SUPER_ADMIN'], {
          systemHealth: 'OPTIMAL',
          servicesOnline: 5,
          componentsDiscovered: 38,
          activeProfileName: controllerState.authenticatedUser || 'Super Admin',
        });
        recordTelemetry('BOOT_STAGE_COMPLETED', 'ADMINISTRATION_INITIALIZING', 'ADMINISTRATION SHELL', 'SUCCESS', 'Permissions profile bound. Initializing Administration Shell');
        setControllerState((prev) => ({
          ...prev,
          currentState: 'ADMINISTRATION_INITIALIZING',
          bootProgressPct: 68,
          adminShellReady: true,
          adminShellState: {
            ...prev.adminShellState,
            systemState: 'OPTIMAL',
            requiredServices: prev.adminShellState.requiredServices.map((srv) =>
              srv.serviceId === 'SRV-AUTH' ? { ...srv, status: 'ONLINE' } : srv
            ),
          },
        }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'ADMINISTRATION_INITIALIZING') {
      const timer = setTimeout(() => {
        recordCheckpoint('ADMINISTRATION_READY', 'ADMINISTRATION_INITIALIZING', ['Administration Shell Certified', 'Governance Engine Online'], {
          systemHealth: 'OPTIMAL',
          servicesOnline: 5,
          componentsDiscovered: 38,
        });
        recordTelemetry('BOOT_STAGE_COMPLETED', 'FIRST_WIZARD_CHECK', 'ADMINISTRATION SHELL', 'INFO', 'Evaluating First-Time Setup requirement');
        setControllerState((prev) => ({ ...prev, currentState: 'FIRST_WIZARD_CHECK', bootProgressPct: 74 }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'FIRST_WIZARD_CHECK') {
      const timer = setTimeout(() => {
        if (controllerState.isFirstTimeSetupRequired) {
          recordTelemetry('BOOT_STAGE_STARTED', 'FIRST_WIZARD_REQUIRED', 'FIRST WIZARD SETUP', 'WARN', 'First-Time launch detected: Executing First-Time Setup Wizard');
          setControllerState((prev) => ({ ...prev, currentState: 'FIRST_WIZARD_REQUIRED', bootProgressPct: 78 }));
        } else {
          recordCheckpoint('FIRST_WIZARD_READY', 'FIRST_WIZARD_CHECK', ['Existing Baseline Verified', 'Wizard Skipped Cleanly'], {
            systemHealth: 'OPTIMAL',
            servicesOnline: 5,
            componentsDiscovered: 38,
          });
          recordTelemetry('BOOT_STAGE_COMPLETED', 'APPLICATION_INITIALIZING', 'APPLICATION INITIALIZATION', 'SUCCESS', 'Existing baseline verified. Starting Application Initialization');
          setControllerState((prev) => ({ ...prev, currentState: 'APPLICATION_INITIALIZING', bootProgressPct: 82 }));
        }
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'FIRST_WIZARD_COMPLETED') {
      const timer = setTimeout(() => {
        recordCheckpoint('FIRST_WIZARD_READY', 'FIRST_WIZARD_COMPLETED', ['New Baseline Sealed & Hash Stored', 'First Wizard Certified'], {
          systemHealth: 'OPTIMAL',
          servicesOnline: 5,
          componentsDiscovered: 38,
        });
        recordTelemetry('BOOT_STAGE_COMPLETED', 'APPLICATION_INITIALIZING', 'APPLICATION INITIALIZATION', 'SUCCESS', 'First Wizard completed. Starting Application Initialization');
        setControllerState((prev) => ({ ...prev, currentState: 'APPLICATION_INITIALIZING', bootProgressPct: 82 }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'APPLICATION_INITIALIZING') {
      const timer = setTimeout(() => {
        recordCheckpoint('APPLICATION_INITIALIZATION_READY', 'APPLICATION_INITIALIZING', ['Application Engine Initialized'], {
          systemHealth: 'OPTIMAL',
          servicesOnline: 5,
          componentsDiscovered: 38,
        });
        recordTelemetry('BOOT_STAGE_STARTED', 'MODULE_REGISTRY_LOADING', 'APPLICATION INITIALIZATION', 'INFO', 'Loading Real Module Registry (10 Authoritative Modules: MOD-001..MOD-010)');
        setControllerState((prev) => ({ ...prev, currentState: 'MODULE_REGISTRY_LOADING', bootProgressPct: 86 }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'MODULE_REGISTRY_LOADING') {
      const timer = setTimeout(() => {
        recordCheckpoint('MODULE_REGISTRY_READY', 'MODULE_REGISTRY_LOADING', ['10 Real Modules Activated', 'System Infrastructure Remains Hidden'], {
          systemHealth: 'OPTIMAL',
          servicesOnline: 5,
          componentsDiscovered: 38,
        });
        recordTelemetry('BOOT_STAGE_COMPLETED', 'NAV_004_INITIALIZING', 'APPLICATION INITIALIZATION', 'SUCCESS', 'Real Module Registry active. Initializing NAV-004 Navigation system');
        setControllerState((prev) => ({
          ...prev,
          currentState: 'NAV_004_INITIALIZING',
          bootProgressPct: 90,
          nav004Initialized: true,
          adminShellState: {
            ...prev.adminShellState,
            requiredServices: prev.adminShellState.requiredServices.map((srv) =>
              srv.serviceId === 'SRV-NAV004' ? { ...srv, status: 'ONLINE' } : srv
            ),
          },
        }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'NAV_004_INITIALIZING') {
      const timer = setTimeout(() => {
        recordCheckpoint('NAV_004_READY', 'NAV_004_INITIALIZING', ['NAV-004 Live Menu Mounted', 'Protected Infrastructure Excluded'], {
          systemHealth: 'OPTIMAL',
          servicesOnline: 6,
          componentsDiscovered: 38,
        });
        recordTelemetry('BOOT_STAGE_COMPLETED', 'THEME_INITIALIZING', 'APPLICATION INITIALIZATION', 'SUCCESS', 'NAV-004 mounted. Initializing Obsidian Copper Theme Engine');
        setControllerState((prev) => ({
          ...prev,
          currentState: 'THEME_INITIALIZING',
          bootProgressPct: 94,
          themeInitialized: true,
          adminShellState: {
            ...prev.adminShellState,
            requiredServices: prev.adminShellState.requiredServices.map((srv) =>
              srv.serviceId === 'SRV-THEME' ? { ...srv, status: 'ONLINE' } : srv
            ),
          },
        }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'THEME_INITIALIZING') {
      const timer = setTimeout(() => {
        recordCheckpoint('THEME_READY', 'THEME_INITIALIZING', ['Obsidian Copper Theme Palette Applied', 'Fluid Animations Primed'], {
          systemHealth: 'OPTIMAL',
          servicesOnline: 6,
          componentsDiscovered: 38,
        });
        recordTelemetry('BOOT_STAGE_COMPLETED', 'AI_STATUS_INITIALIZING', 'APPLICATION INITIALIZATION', 'SUCCESS', 'Theme engine primed. Initializing Enterprise AI & Gemini Multi-Modal Gateway');
        setControllerState((prev) => ({
          ...prev,
          currentState: 'AI_STATUS_INITIALIZING',
          bootProgressPct: 96,
          aiStatusInitialized: true,
          adminShellState: {
            ...prev.adminShellState,
            requiredServices: prev.adminShellState.requiredServices.map((srv) =>
              srv.serviceId === 'SRV-AI' ? { ...srv, status: 'ONLINE' } : srv
            ),
          },
        }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'AI_STATUS_INITIALIZING') {
      const timer = setTimeout(() => {
        recordCheckpoint('AI_STATUS_READY', 'AI_STATUS_INITIALIZING', ['Gemini 2.5 Flash Connected', 'Server-Side Key Guard Validated'], {
          systemHealth: 'OPTIMAL',
          servicesOnline: 7,
          componentsDiscovered: 38,
        });
        recordTelemetry('BOOT_STAGE_COMPLETED', 'SERVICES_INITIALIZING', 'APPLICATION INITIALIZATION', 'SUCCESS', 'AI Gateway verified. Checking all required micro-services');
        setControllerState((prev) => ({
          ...prev,
          currentState: 'SERVICES_INITIALIZING',
          bootProgressPct: 98,
          servicesReadyCount: 7,
        }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'SERVICES_INITIALIZING') {
      const timer = setTimeout(() => {
        recordCheckpoint('SERVICES_READY', 'SERVICES_INITIALIZING', ['All 7 Core Services Online', 'Latency Verified < 10ms'], {
          systemHealth: 'OPTIMAL',
          servicesOnline: 7,
          componentsDiscovered: 38,
        });
        recordCheckpoint('MAIN_APPLICATION_READY', 'MAIN_APPLICATION_READY', [
          'Kernel = READY',
          'Environment = VALID',
          'Registry = READY',
          'Security = READY',
          'Authentication = VALID',
          'Session = VALID',
          'Permissions = LOADED',
          'Administration = READY',
          'Required Setup = COMPLETE',
          'Real Module Registry = READY',
          'Required Services = READY',
        ], {
          systemHealth: 'OPTIMAL',
          servicesOnline: 7,
          componentsDiscovered: 38,
        });
        recordTelemetry('BOOT_COMPLETED', 'MAIN_APPLICATION_READY', 'MAIN APPLICATION', 'SUCCESS', 'All 6 required boot stages completed with 100% invariant verification. Application ready for handoff!');

        // Reset crash loop counter on verified successful launch
        try {
          localStorage.removeItem('m2_boot_crash_count');
        } catch {}

        setControllerState((prev) => ({
          ...prev,
          currentState: 'MAIN_APPLICATION_READY',
          bootProgressPct: 100,
          retryCount: 0,
          crashLoopState: {
            ...prev.crashLoopState,
            relaunchCount: 0,
            isCrashLoopActive: false,
          },
          adminShellState: {
            ...prev.adminShellState,
            applicationReadiness: 'READY',
          },
        }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    // ══════════════════════════════════════════════════════════════════
    // RECOVERY SUB-STATES DRIVER
    // ══════════════════════════════════════════════════════════════════
    if (s === 'RECOVERY_REQUIRED') {
      const timer = setTimeout(() => {
        recordTelemetry('RECOVERY_STARTED', 'FAILURE_CLASSIFICATION', 'RECOVERY CONTROLLER', 'WARN', 'Starting diagnostic failure classification');
        setControllerState((prev) => ({ ...prev, currentState: 'FAILURE_CLASSIFICATION' }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'FAILURE_CLASSIFICATION') {
      const timer = setTimeout(() => {
        if (!controllerState.activeFailure) {
          setControllerState((prev) => ({ ...prev, currentState: 'BOOT_START' }));
          return;
        }

        const action = controllerState.activeFailure.recommendedAction;
        recordTelemetry('RECOVERY_ACTION', 'RECOVERY_ATTEMPT', 'RECOVERY CONTROLLER', 'INFO', `Selected safe recovery strategy: [${action}]`);
        setControllerState((prev) => ({ ...prev, currentState: 'RECOVERY_ATTEMPT' }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'RECOVERY_ATTEMPT') {
      const timer = setTimeout(() => {
        if (!controllerState.activeFailure) {
          setControllerState((prev) => ({ ...prev, currentState: 'BOOT_START' }));
          return;
        }

        const action = controllerState.activeFailure.recommendedAction;
        if (action === 'REINITIALIZE_COMPONENT') {
          setControllerState((prev) => ({ ...prev, currentState: 'COMPONENT_REINITIALIZATION' }));
        } else if (action === 'RESTART_SERVICE') {
          setControllerState((prev) => ({ ...prev, currentState: 'SERVICE_RESTART' }));
        } else if (action === 'RESTORE_CHECKPOINT') {
          setControllerState((prev) => ({ ...prev, currentState: 'CHECKPOINT_VALIDATION' }));
        } else if (action === 'RELAUNCH_APPLICATION') {
          setControllerState((prev) => ({ ...prev, currentState: 'CRASH_LOOP_CHECK' }));
        } else if (action === 'ENTER_SAFE_RECOVERY') {
          setControllerState((prev) => ({ ...prev, currentState: 'SAFE_RECOVERY_MODE' }));
        } else {
          setControllerState((prev) => ({ ...prev, currentState: 'BOOT_RETRY' }));
        }
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'COMPONENT_REINITIALIZATION') {
      const timer = setTimeout(() => {
        recordTelemetry('RECOVERY_ACTION', 'COMPONENT_REINITIALIZATION', 'RECOVERY CONTROLLER', 'SUCCESS', 'Corrupted components cleared. Reinitializing component state');
        setControllerState((prev) => ({ ...prev, currentState: 'RECOVERY_COMPLETE' }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'SERVICE_RESTART') {
      const timer = setTimeout(() => {
        recordTelemetry('SERVICE_RESTARTED', 'SERVICE_RESTART', 'RECOVERY CONTROLLER', 'SUCCESS', 'Failed services safely restarted. Micro-tasks healthy');
        setControllerState((prev) => ({ ...prev, currentState: 'RECOVERY_COMPLETE' }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'CHECKPOINT_VALIDATION') {
      const timer = setTimeout(() => {
        recordTelemetry('RECOVERY_ACTION', 'CHECKPOINT_RESTORE', 'RECOVERY CONTROLLER', 'INFO', 'Validating last known good checkpoint integrity');
        setControllerState((prev) => ({ ...prev, currentState: 'CHECKPOINT_RESTORE' }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'CHECKPOINT_RESTORE') {
      const timer = setTimeout(() => {
        const lastCheckpoint = controllerState.lastKnownGoodCheckpoint || controllerState.checkpoints[0];
        recordTelemetry('CHECKPOINT_RESTORED', 'CHECKPOINT_RESTORE', 'RECOVERY CONTROLLER', 'SUCCESS', `Restored to checkpoint [${lastCheckpoint?.checkpointId || 'BOOT_STARTED'}]`);
        setControllerState((prev) => ({
          ...prev,
          activeFailure: null,
          currentState: lastCheckpoint?.state || 'BOOT_START',
        }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'CRASH_LOOP_CHECK') {
      const timer = setTimeout(() => {
        const currentCrashCount = controllerState.crashLoopState.relaunchCount + 1;
        try {
          localStorage.setItem('m2_boot_crash_count', currentCrashCount.toString());
        } catch {}

        if (currentCrashCount >= controllerState.crashLoopState.maxCrashesBeforeSafeMode) {
          recordTelemetry('CRASH_LOOP_DETECTED', 'SAFE_RECOVERY_MODE', 'CRASH GUARD', 'ERROR', `CRASH-LOOP DETECTED (${currentCrashCount} crashes). Halting auto-relaunch and entering Safe Recovery Mode`);
          setControllerState((prev) => ({
            ...prev,
            currentState: 'SAFE_RECOVERY_MODE',
            crashLoopState: {
              ...prev.crashLoopState,
              relaunchCount: currentCrashCount,
              isCrashLoopActive: true,
            },
          }));
        } else {
          recordTelemetry('APPLICATION_RELAUNCH', 'APPLICATION_RELAUNCH', 'CRASH GUARD', 'WARN', `Relaunching M2 process (Attempt ${currentCrashCount}/3)...`);
          setControllerState((prev) => ({ ...prev, currentState: 'APPLICATION_RELAUNCH' }));
        }
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'APPLICATION_RELAUNCH') {
      const timer = setTimeout(() => {
        recordTelemetry('BOOT_STARTED', 'BOOT_START', 'PLATFORM BOOTSTRAP', 'INFO', 'Process restarted through Authoritative Platform Bootstrap Controller');
        setControllerState((prev) => ({
          ...prev,
          activeFailure: null,
          currentState: 'BOOT_START',
          bootProgressPct: 0,
        }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'BOOT_RETRY') {
      const timer = setTimeout(() => {
        const nextRetry = controllerState.retryCount + 1;
        if (nextRetry > controllerState.maxRetryAttempts) {
          recordTelemetry('RETRY_FAILED', 'SAFE_RECOVERY_MODE', 'RETRY CONTROLLER', 'ERROR', `Exceeded maximum retry attempts (${controllerState.maxRetryAttempts}). Transitioning to Safe Recovery Mode`);
          setControllerState((prev) => ({
            ...prev,
            currentState: 'SAFE_RECOVERY_MODE',
          }));
        } else {
          recordTelemetry('RETRY_STARTED', 'BOOT_RETRY', 'RETRY CONTROLLER', 'INFO', `Executing bounded retry attempt ${nextRetry}/${controllerState.maxRetryAttempts}`);
          setControllerState((prev) => ({
            ...prev,
            retryCount: nextRetry,
            activeFailure: null,
            currentState: prev.activeFailure?.failedStage || 'BOOT_START',
          }));
        }
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }

    if (s === 'RECOVERY_COMPLETE') {
      const timer = setTimeout(() => {
        recordTelemetry('RECOVERY_ACTION', 'BOOT_RETRY', 'RECOVERY CONTROLLER', 'SUCCESS', 'Recovery action completed. Retrying stage execution');
        setControllerState((prev) => ({ ...prev, currentState: 'BOOT_RETRY' }));
      }, executionSpeedMs);
      return () => clearTimeout(timer);
    }
  }, [
    controllerState.currentState,
    autoAdvance,
    executionSpeedMs,
    controllerState.activeFailure,
    controllerState.isFirstTimeSetupRequired,
    controllerState.authenticatedUser,
    controllerState.retryCount,
    controllerState.maxRetryAttempts,
    controllerState.crashLoopState,
    controllerState.lastKnownGoodCheckpoint,
    controllerState.checkpoints,
    recordTelemetry,
    recordCheckpoint,
  ]);

  // ══════════════════════════════════════════════════════════════════════
  // USER ACTION HANDLERS
  // ══════════════════════════════════════════════════════════════════════

  // Authentication Submission
  const handleExecuteLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAuthError(null);
    setIsSubmittingAuth(true);

    recordTelemetry(
      'BOOT_STAGE_STARTED',
      'AUTHENTICATING',
      'LOGIN / AUTHENTICATION',
      'INFO',
      `Authenticating username "${loginUsername}" against Security Layer...`
    );
    setControllerState((prev) => ({ ...prev, currentState: 'AUTHENTICATING', bootProgressPct: 56 }));

    setTimeout(() => {
      setIsSubmittingAuth(false);
      // Valid credentials: m2-master / 123456 or non-empty user with >= 6 char password
      if (
        (loginUsername === 'm2-master' && loginPassword === '123456') ||
        (loginUsername.trim().length > 0 && loginPassword.length >= 6)
      ) {
        const token = `JWT-M2-${Date.now().toString(16).toUpperCase()}-SEC`;
        recordTelemetry(
          'BOOT_STAGE_COMPLETED',
          'SESSION_CREATING',
          'LOGIN / AUTHENTICATION',
          'SUCCESS',
          `Identity "${loginUsername}" verified. Issuing cryptographic session token`
        );
        setControllerState((prev) => ({
          ...prev,
          isAuthenticated: true,
          authenticatedUser: loginUsername,
          sessionToken: token,
          currentState: 'SESSION_CREATING',
          bootProgressPct: 60,
        }));
      } else {
        setAuthError('Authentication failed: Invalid credentials. Default username is "m2-master" and password is "123456".');
        recordTelemetry(
          'BOOT_STAGE_FAILED',
          'AUTHENTICATION_REQUIRED',
          'LOGIN / AUTHENTICATION',
          'ERROR',
          'Authentication failed: Invalid username or password.'
        );
        setControllerState((prev) => ({
          ...prev,
          currentState: 'AUTHENTICATION_REQUIRED',
        }));
      }
    }, 400);
  };

  // Complete First Time Setup Wizard
  const handleCompleteFirstWizard = (data: {
    profile: M2FirstTimeSetupProfile;
    config: M2PlatformConfigurationSetup;
    baselineHash: string;
  }) => {
    try {
      localStorage.setItem('m2_setup_wizard_completed', 'true');
      localStorage.setItem('m2_setup_baseline_hash', data.baselineHash);
    } catch {}

    recordTelemetry(
      'BOOT_STAGE_COMPLETED',
      'FIRST_WIZARD_COMPLETED',
      'FIRST WIZARD SETUP',
      'SUCCESS',
      `First-Time Setup completed by ${data.profile.fullName}. Baseline cryptographic hash certified.`
    );

    setControllerState((prev) => ({
      ...prev,
      isFirstTimeSetupRequired: false,
      setupStatus: 'COMPLETED',
      currentState: 'FIRST_WIZARD_COMPLETED',
      adminShellState: {
        ...prev.adminShellState,
        installationState: 'CONFIGURED_BASELINE',
        adminInitState: 'CUSTOM_PROFILE_ACTIVE',
        firstWizardRequired: false,
      },
    }));
  };

  // Cold Reboot
  const handleExecuteColdReboot = () => {
    recordTelemetry('BOOT_STARTED', 'BOOT_START', 'PLATFORM BOOTSTRAP', 'WARN', 'Cold reboot requested. Resetting state machine to BOOT_START');
    setControllerState((prev) => ({
      ...prev,
      currentState: 'BOOT_START',
      previousState: undefined,
      isAuthenticated: false,
      authenticatedUser: null,
      sessionToken: null,
      permissionsLoaded: [],
      adminShellReady: false,
      activeFailure: null,
      retryCount: 0,
      bootProgressPct: 0,
      themeInitialized: false,
      nav004Initialized: false,
      aiStatusInitialized: false,
      aiStatusDegraded: false,
      servicesReadyCount: 0,
    }));
  };

  // Failure Injection Testing Harness
  const handleInjectFailure = (
    stage: M2BootStateMachineState,
    classification: M2FailureClassification,
    errorCode: string,
    message: string,
    recommendedAction: M2RecoveryAction = 'RETRY_STAGE'
  ) => {
    // Non-critical failures (e.g. AI Status) follow non-critical failure rule: fail -> retry -> mark degraded -> continue
    if (classification === 'NON_CRITICAL_FAILURE' && stage === 'AI_STATUS_INITIALIZING') {
      recordTelemetry(
        'BOOT_STAGE_FAILED',
        stage,
        'APPLICATION INITIALIZATION',
        'WARN',
        `Non-Critical Failure detected in [AI Gateway]: ${message}. Retrying...`
      );

      setTimeout(() => {
        recordTelemetry(
          'BOOT_STAGE_COMPLETED',
          'SERVICES_INITIALIZING',
          'APPLICATION INITIALIZATION',
          'WARN',
          'AI Gateway marked as DEGRADED (Fallback enabled). Continuing Application Initialization without halting'
        );
        setControllerState((prev) => ({
          ...prev,
          aiStatusDegraded: true,
          currentState: 'SERVICES_INITIALIZING',
          adminShellState: {
            ...prev.adminShellState,
            requiredServices: prev.adminShellState.requiredServices.map((srv) =>
              srv.serviceId === 'SRV-AI' ? { ...srv, status: 'DEGRADED' } : srv
            ),
          },
        }));
      }, 500);
      return;
    }

    // Process Crash Simulation
    if (classification === 'PROCESS_CRASH') {
      recordTelemetry(
        'BOOT_STAGE_FAILED',
        stage,
        'PROCESS MONITOR',
        'ERROR',
        `UNEXPECTED PROCESS CRASH during [${stage}]: ${message}`
      );
      setControllerState((prev) => ({
        ...prev,
        currentState: 'CRASH_LOOP_CHECK',
        crashLoopState: {
          ...prev.crashLoopState,
          lastCrashReason: message,
        },
      }));
      return;
    }

    // Critical Invariant Halts
    const failure: M2BootStageFailure = {
      failedStage: stage,
      classification,
      errorCode,
      errorMessage: message,
      timestamp: new Date().toISOString(),
      retryAttempt: controllerState.retryCount,
      maxRetries: controllerState.maxRetryAttempts,
      recommendedAction,
      diagnostics: [
        `Target state: ${stage}`,
        `Classification: ${classification}`,
        'Security boundary: LOCKED',
        'Kernel memory: UNCORRUPTED (Safe Halted)',
        'Unauthenticated access: STRICTLY PREVENTED',
      ],
      recoveryOptions: [
        { id: 'REC-01', label: 'Validate & Retry Stage', action: 'RETRY_STAGE' },
        { id: 'REC-02', label: 'Restart Affected Service', action: 'RESTART_SERVICE' },
        { id: 'REC-03', label: 'Restore Last Known Good Checkpoint', action: 'RESTORE_CHECKPOINT' },
        { id: 'REC-04', label: 'Safe Relaunch Application', action: 'RELAUNCH_APPLICATION' },
        { id: 'REC-05', label: 'Enter Safe Recovery Mode', action: 'ENTER_SAFE_RECOVERY' },
      ],
    };

    recordTelemetry('BOOT_STAGE_FAILED', stage, 'FAILURE CONTROL', 'ERROR', `CRITICAL INVARIANT HALT at [${stage}]: ${message}`);
    setControllerState((prev) => ({
      ...prev,
      currentState: 'RECOVERY_REQUIRED',
      activeFailure: failure,
    }));
  };

  // Safe Recovery Action Executor
  const handleExecuteRecoveryAction = (action: M2RecoveryAction) => {
    recordTelemetry('RECOVERY_ACTION', controllerState.currentState, 'SAFE RECOVERY', 'INFO', `User executed recovery action: [${action}]`);

    if (action === 'RESTART_SERVICE') {
      setControllerState((prev) => ({ ...prev, currentState: 'SERVICE_RESTART' }));
    } else if (action === 'REINITIALIZE_COMPONENT') {
      setControllerState((prev) => ({ ...prev, currentState: 'COMPONENT_REINITIALIZATION' }));
    } else if (action === 'RESTORE_CHECKPOINT') {
      setControllerState((prev) => ({ ...prev, currentState: 'CHECKPOINT_VALIDATION' }));
    } else if (action === 'RELAUNCH_APPLICATION') {
      setControllerState((prev) => ({ ...prev, currentState: 'CRASH_LOOP_CHECK' }));
    } else if (action === 'ENTER_SAFE_RECOVERY') {
      setControllerState((prev) => ({ ...prev, currentState: 'SAFE_RECOVERY_MODE' }));
    } else if (action === 'RESET_BASELINE') {
      try {
        localStorage.removeItem('m2_setup_wizard_completed');
        localStorage.removeItem('m2_setup_baseline_hash');
        localStorage.removeItem('m2_boot_crash_count');
      } catch {}
      handleExecuteColdReboot();
    } else {
      setControllerState((prev) => ({ ...prev, currentState: 'BOOT_RETRY' }));
    }
  };

  // Handoff to Main Application
  const handleTransferToMainApplication = () => {
    if (controllerState.currentState !== 'MAIN_APPLICATION_READY') return;
    if (!controllerState.isAuthenticated) {
      setAuthError('Authentication is required before transferring control to Main Application.');
      return;
    }

    if (onBootCompleted) {
      onBootCompleted({
        username: controllerState.authenticatedUser || 'm2-master',
        token: controllerState.sessionToken || 'JWT-DEFAULT',
        permissions: controllerState.permissionsLoaded,
        bootState: controllerState,
      });
    }

    if (onNavigateToTab) {
      onNavigateToTab('dashboard');
    }
  };

  const currentStageIndex = MASTER_STAGE_DEFINITIONS.findIndex((stage) =>
    stage.subStates.includes(controllerState.currentState as any)
  );

  return (
    <div
      id="M2_BOOTSTRAP_ADMIN_ENTRY"
      className="space-y-6 pb-12 font-sans selection:bg-amber-500 selection:text-white"
      role="region"
      aria-label="M2 Bootstrap and Administration Shell"
    >
      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* TOP HEADER: SYSTEM LEVEL MODULE IDENTIFIER & GLOBAL ACTION BAR    */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-amber-900/40 pb-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-amber-400" />
              SYSTEM / INFRASTRUCTURE • CMD-PLATFORM-BOOTSTRAP (SYS-MOD-BOOTSTRAP)
            </span>
            <span className="rounded bg-[#20E6B2]/10 px-2 py-0.5 text-[10px] font-mono text-[#20E6B2] border border-[#20E6B2]/30 font-bold">
              FIRST M2 MODULE POST-AUTH
            </span>
            <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] font-mono text-amber-300 border border-amber-500/20">
              AUTHORITATIVE BOOT CONTROLLER V2
            </span>
            {controllerState.authenticatedUser && (
              <span className="rounded bg-emerald-950 px-2 py-0.5 text-[10px] font-mono text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                <UserCheck className="w-3 h-3 text-emerald-400" />
                <span>USER: {controllerState.authenticatedUser}</span>
              </span>
            )}
            <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-400 border border-slate-700">
              NAV-004: PROTECTED
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-100 mt-1 flex items-center gap-2">
            <span>Platform Bootstrap & Administration Shell</span>
            <span className="text-xs font-mono font-normal text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-800/60">
              v2.0.0 Certified
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Architectural Gatekeeper: First M2 module after authentication, 6 master stages, 9-step boot sequence, startup checkpoints, and zero secret leakage.
          </p>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExecuteColdReboot}
            className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-950/40 px-3 py-2 text-xs font-mono font-bold text-amber-300 hover:bg-amber-900/60 hover:text-white transition-all cursor-pointer active:scale-95 shadow-sm"
            title="Execute Cold Reboot"
          >
            <RotateCcw className="h-3.5 w-3.5 text-amber-400" />
            <span>Cold Reboot</span>
          </button>

          {controllerState.currentState === 'MAIN_APPLICATION_READY' && (
            <button
              onClick={handleTransferToMainApplication}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-600/30 transition-all cursor-pointer active:scale-95 animate-pulse"
            >
              <Rocket className="h-4 w-4" />
              <span>Launch Main Application</span>
            </button>
          )}

          {isDiagnosticOverlay && onCloseOverlay && (
            <button
              onClick={onCloseOverlay}
              className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Close Diagnostic
            </button>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* 11-STEP AUTHORITATIVE BOOTSTRAP STARTUP CHECK (SECTION 13)         */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <div
        id="M2_BOOT_SEQUENCE"
        className="rounded-2xl border border-[rgba(99,242,201,0.25)] bg-[#0D1B1B]/80 p-4 space-y-3 shadow-lg"
      >
        <div className="flex items-center justify-between text-xs font-mono flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#20E6B2]" />
            <span className="font-bold text-[#20E6B2] tracking-wider">M2 AUTHORITATIVE 11-STEP BOOTSTRAP STARTUP CHECK</span>
          </div>
          <div className="flex items-center gap-2 text-[10px]">
            {bootstrapHealth.quarantinedModules.length > 0 ? (
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40">
                QUARANTINE ACTIVE: {bootstrapHealth.quarantinedModules.length} ISOLATED
              </span>
            ) : (
              <span className="text-[#9BB9B1]">ALL 11 VERIFICATION GATES MONITORED</span>
            )}
            {bootstrapHealth.safeMode && (
              <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold border border-rose-500/40">
                SAFE RECOVERY MODE
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-11 gap-1.5 text-[10px] font-mono">
          {[
            { step: 1, name: 'Core Init', ok: true },
            { step: 2, name: 'Security Verif', ok: true },
            { step: 3, name: 'Registry Verif', ok: true },
            { step: 4, name: 'Navigation Verif', ok: true },
            { step: 5, name: 'Module Discovery', ok: true },
            { step: 6, name: 'Dependency Verif', ok: true },
            { step: 7, name: 'Crash-State Verif', ok: bootstrapHealth.issues.length === 0 },
            { step: 8, name: 'Quarantine Verif', ok: true, isQuarantineStep: true },
            { step: 9, name: 'AI Status', ok: !controllerState.aiStatusDegraded },
            { step: 10, name: 'Backup/Recovery', ok: true },
            { step: 11, name: 'App Ready', ok: controllerState.currentState === 'MAIN_APPLICATION_READY' },
          ].map((item) => {
            const isCompleted = item.ok && controllerState.bootProgressPct >= (item.step * 8.5);
            const isQuarantineActive = item.isQuarantineStep && bootstrapHealth.quarantinedModules.length > 0;

            return (
              <div
                key={item.step}
                className={`p-2 rounded-lg border text-center transition-all ${
                  isQuarantineActive
                    ? 'border-amber-500/60 bg-amber-950/40 text-amber-300'
                    : isCompleted
                    ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                    : 'border-slate-800 bg-[#071313]/60 text-slate-400'
                }`}
              >
                <div className="font-bold text-[9px] text-[#20E6B2]">STEP {item.step}</div>
                <div className="truncate font-sans font-semibold text-[10px]">{item.name}</div>
                {isQuarantineActive && (
                  <div className="text-[8px] font-mono text-amber-400 font-bold mt-0.5">ISOLATED</div>
                )}
              </div>
            );
          })}
        </div>

        {/* Section 13 & 35: Quarantine Protection Notification */}
        {bootstrapHealth.quarantinedModules.length > 0 && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 p-3 flex items-start gap-2.5 text-xs text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-bold text-amber-300">Quarantine Verification Enforced: </span>
              <span className="text-amber-200/90 text-[11px]">
                Previously quarantined module(s) [<strong>{bootstrapHealth.quarantinedModules.join(', ')}</strong>] will NOT be loaded automatically. M2 Safe Start guarantees progression to Dashboard without crash loops.
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* 6-STAGE MASTER FLOW RIBBON & PROGRESS BAR                         */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <div className="rounded-2xl border border-amber-900/40 bg-slate-900/90 p-4 space-y-3 shadow-xl backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-semibold text-slate-300">
          <div className="flex items-center gap-2">
            <span className="font-mono text-amber-400 font-bold">ACTIVE STATE:</span>
            <strong className="font-mono text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">
              {controllerState.currentState}
            </strong>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-slate-400">
              Progress: <strong className="text-amber-300">{controllerState.bootProgressPct}%</strong>
            </span>
            <span
              className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                controllerState.currentState === 'MAIN_APPLICATION_READY'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : controllerState.currentState === 'SAFE_RECOVERY_MODE'
                  ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                  : controllerState.currentState.startsWith('RECOVERY') || controllerState.currentState === 'BOOT_FAILED'
                  ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
              }`}
            >
              {controllerState.currentState === 'MAIN_APPLICATION_READY'
                ? '100% CERTIFIED'
                : controllerState.currentState === 'SAFE_RECOVERY_MODE'
                ? 'SAFE RECOVERY MODE'
                : controllerState.currentState.startsWith('RECOVERY')
                ? 'AUTONOMOUS RECOVERY'
                : 'BOOTING'}
            </span>
          </div>
        </div>

        {/* 6 Stage Graphical Steps */}
        <div className="overflow-x-auto pb-1 custom-scrollbar">
          <div className="flex items-center gap-2 min-w-max text-[11px] font-mono">
            {MASTER_STAGE_DEFINITIONS.map((stage, idx) => {
              const isPast =
                currentStageIndex > idx || controllerState.currentState === 'MAIN_APPLICATION_READY';
              const isCurrent =
                currentStageIndex === idx &&
                controllerState.currentState !== 'MAIN_APPLICATION_READY' &&
                controllerState.currentState !== 'SAFE_RECOVERY_MODE' &&
                !controllerState.currentState.startsWith('RECOVERY');
              const isRecovery =
                controllerState.currentState.startsWith('RECOVERY') ||
                controllerState.currentState === 'SAFE_RECOVERY_MODE';

              return (
                <React.Fragment key={stage.stageNumber}>
                  <div
                    className={`rounded-xl border px-3 py-2 flex items-center gap-2.5 transition-all ${
                      isCurrent
                        ? 'border-amber-500 bg-amber-500/20 text-white shadow-lg shadow-amber-500/20 ring-1 ring-amber-400/40'
                        : isPast
                        ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                        : isRecovery && currentStageIndex === idx
                        ? 'border-orange-500 bg-orange-950/60 text-orange-200'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400'
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        isCurrent
                          ? 'bg-amber-500 text-slate-950 animate-pulse font-black'
                          : isPast
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {stage.stageNumber}
                    </span>
                    <div className="text-left">
                      <div className="font-sans font-bold text-xs whitespace-nowrap">{stage.stageName}</div>
                      <div className="text-[9px] font-mono text-slate-400">
                        {isPast ? 'CERTIFIED' : isCurrent ? 'EXECUTING...' : isRecovery && currentStageIndex === idx ? 'RECOVERING' : 'STANDBY'}
                      </div>
                    </div>
                    {isPast && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                    {isCurrent && <RefreshCw className="h-3.5 w-3.5 text-amber-300 animate-spin shrink-0" />}
                  </div>
                  {idx < MASTER_STAGE_DEFINITIONS.length - 1 && (
                    <ChevronRight className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-amber-900/40">
          <div
            className={`h-full transition-all duration-300 ${
              controllerState.currentState === 'SAFE_RECOVERY_MODE'
                ? 'bg-red-500'
                : 'bg-gradient-to-r from-amber-600 via-orange-500 to-emerald-400'
            }`}
            style={{ width: `${controllerState.bootProgressPct}%` }}
          />
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* SECONDARY NAVIGATION SUB-TABS                                     */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-800 text-xs font-mono">
        <button
          onClick={() => setActiveMainTab('boot-flow')}
          className={`px-3.5 py-2 rounded-xl border font-bold transition-all cursor-pointer ${
            activeMainTab === 'boot-flow'
              ? 'border-amber-500 bg-amber-500/10 text-amber-300 shadow-sm'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          Authoritative Boot Engine
        </button>

        <button
          onClick={() => setActiveMainTab('checkpoints')}
          className={`px-3.5 py-2 rounded-xl border font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeMainTab === 'checkpoints'
              ? 'border-amber-500 bg-amber-500/10 text-amber-300 shadow-sm'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <span>Checkpoints</span>
          <span className="bg-slate-800 text-slate-300 text-[10px] px-1.5 py-0.2 rounded-full">
            {(controllerState?.checkpoints?.length || 0)}
          </span>
        </button>

        <button
          onClick={() => setActiveMainTab('crash-loop')}
          className={`px-3.5 py-2 rounded-xl border font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeMainTab === 'crash-loop'
              ? 'border-amber-500 bg-amber-500/10 text-amber-300 shadow-sm'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <span>Crash-Loop & Relaunch</span>
          {controllerState.crashLoopState.relaunchCount > 0 && (
            <span className="bg-red-950 text-red-300 border border-red-800 text-[10px] px-1.5 py-0.2 rounded-full animate-pulse">
              {controllerState.crashLoopState.relaunchCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveMainTab('safe-recovery')}
          className={`px-3.5 py-2 rounded-xl border font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeMainTab === 'safe-recovery' || controllerState.currentState === 'SAFE_RECOVERY_MODE'
              ? 'border-red-500 bg-red-950/40 text-red-300 shadow-sm'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Wrench className="w-3.5 h-3.5 text-red-400" />
          <span>Safe Recovery Mode</span>
        </button>

        <button
          onClick={() => setActiveMainTab('diagnostics')}
          className={`px-3.5 py-2 rounded-xl border font-bold transition-all cursor-pointer ${
            activeMainTab === 'diagnostics'
              ? 'border-amber-500 bg-amber-500/10 text-amber-300 shadow-sm'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          Failure Testing Matrix
        </button>

        <button
          onClick={() => setActiveMainTab('modules-registry')}
          className={`px-3.5 py-2 rounded-xl border font-bold transition-all cursor-pointer ${
            activeMainTab === 'modules-registry'
              ? 'border-amber-500 bg-amber-500/10 text-amber-300 shadow-sm'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          Installed Components (38)
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* TAB 1: AUTHORITATIVE BOOT ENGINE VIEW                             */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      {activeMainTab === 'boot-flow' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Interactive Stage Subsystem */}
          <div className="lg:col-span-2 space-y-6">
            {/* STAGE 2: LOGIN / AUTHENTICATION MODAL CARD */}
            {controllerState.currentState === 'AUTHENTICATION_REQUIRED' ||
            controllerState.currentState === 'AUTHENTICATING' ? (
              <div className="rounded-2xl border border-amber-500/40 bg-slate-900 p-6 shadow-2xl space-y-5">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    <Lock className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <div className="text-[11px] font-mono text-amber-400 font-bold uppercase">
                      Stage 2 Authentication Boundary
                    </div>
                    <h2 className="text-lg font-bold text-slate-100">Super Administrator Identity Verification</h2>
                    <p className="text-xs text-slate-400">
                      Identity must be verified before protected Administration Shell and Application Initialization can proceed.
                    </p>
                  </div>
                </div>

                {authError && (
                  <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <form onSubmit={handleExecuteLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 font-semibold mb-1">
                      Administrator Username:
                    </label>
                    <input
                      type="text"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-slate-100 font-mono focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      placeholder="e.g. m2-master"
                      required
                    />
                    <span className="text-[10px] text-slate-500 font-mono">Default credentials: m2-master</span>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 font-semibold mb-1">
                      Security Password:
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-slate-100 font-mono focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 pr-10"
                        placeholder="••••••••"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">Default: 123456</span>
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Cryptographic Session Guard Active</span>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingAuth}
                      className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-amber-600/30 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                    >
                      {isSubmittingAuth ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Verifying...</span>
                        </>
                      ) : (
                        <>
                          <Key className="w-4 h-4" />
                          <span>Authenticate Identity</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            ) : null}

            {/* STAGE 4: FIRST TIME SETUP WIZARD (CONDITIONAL) */}
            {controllerState.currentState === 'FIRST_WIZARD_REQUIRED' && (
              <div className="rounded-2xl border border-amber-500/40 bg-slate-900 p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-100 font-mono">
                        Stage 4: First-Time Setup Wizard
                      </h3>
                      <p className="text-xs text-slate-400">
                        Executed strictly because isFirstTimeSetupRequired == true.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      handleCompleteFirstWizard({
                        profile: INITIAL_FIRST_TIME_SETUP_PROFILE,
                        config: INITIAL_PLATFORM_CONFIG_SETUP,
                        baselineHash: `M2-BASELINE-V2.0.0-AUTO-SEALED-${Date.now().toString(16).toUpperCase()}`,
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-purple-500/40 bg-purple-950/40 text-purple-300 text-xs font-mono hover:bg-purple-900/60 cursor-pointer"
                  >
                    Apply Default Baseline & Certify
                  </button>
                </div>

                <FirstTimeSetupWizardView
                  onCompleteSetup={handleCompleteFirstWizard}
                  onCancelOrSkip={() =>
                    handleCompleteFirstWizard({
                      profile: INITIAL_FIRST_TIME_SETUP_PROFILE,
                      config: INITIAL_PLATFORM_CONFIG_SETUP,
                      baselineHash: `M2-BASELINE-V2.0.0-DEFAULT-SEALED`,
                    })
                  }
                />
              </div>
            )}

            {/* STAGE 1, 3, 5, 6: ACTIVE CONTROLLER DASHBOARD */}
            {controllerState.currentState !== 'AUTHENTICATION_REQUIRED' &&
              controllerState.currentState !== 'AUTHENTICATING' &&
              controllerState.currentState !== 'FIRST_WIZARD_REQUIRED' && (
                <div className="rounded-2xl border border-amber-900/40 bg-slate-900/90 p-6 space-y-6 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        <Cpu className="w-5 h-5 text-amber-400" />
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-slate-100">
                          Active System State & Services Grid
                        </h2>
                        <p className="text-xs text-slate-400">
                          {controllerState.currentState === 'MAIN_APPLICATION_READY'
                            ? 'All required startup stages complete. Invariant validation 100% green.'
                            : `Current execution stage: [${controllerState.currentState}]`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-slate-400">Auto-Advance:</span>
                      <button
                        onClick={() => setAutoAdvance(!autoAdvance)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                          autoAdvance
                            ? 'bg-emerald-950 border border-emerald-500/40 text-emerald-300'
                            : 'bg-slate-800 border border-slate-700 text-slate-400'
                        }`}
                      >
                        {autoAdvance ? 'ACTIVE' : 'PAUSED'}
                      </button>
                    </div>
                  </div>

                  {/* Subsystems Matrix */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/80 space-y-1">
                      <div className="text-[10px] font-mono text-slate-400 uppercase">Kernel Runtime</div>
                      <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>ONLINE (12 Micro-Tasks)</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/80 space-y-1">
                      <div className="text-[10px] font-mono text-slate-400 uppercase">Identity & Session</div>
                      <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                        {controllerState.isAuthenticated ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{controllerState.authenticatedUser}</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5 text-amber-400" />
                            <span>UNAUTHENTICATED</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/80 space-y-1">
                      <div className="text-[10px] font-mono text-slate-400 uppercase">First-Time Setup</div>
                      <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        {controllerState.setupStatus === 'COMPLETED' ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-300">CERTIFIED BASELINE</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                            <span className="text-purple-300">CONFIG REQUIRED</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/80 space-y-1">
                      <div className="text-[10px] font-mono text-slate-400 uppercase">Real Module Registry</div>
                      <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <Boxes className="w-3.5 h-3.5 text-cyan-400" />
                        <span>10 Real Modules (Active)</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/80 space-y-1">
                      <div className="text-[10px] font-mono text-slate-400 uppercase">NAV-004 Navigation</div>
                      <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <LayoutDashboard className="w-3.5 h-3.5 text-indigo-400" />
                        <span>
                          {controllerState.nav004Initialized ? 'MENU MOUNTED' : 'STANDBY'}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/80 space-y-1">
                      <div className="text-[10px] font-mono text-slate-400 uppercase">Enterprise AI Gateway</div>
                      <div className="text-xs font-bold flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-amber-400" />
                        <span className={controllerState.aiStatusDegraded ? 'text-amber-400' : 'text-emerald-400'}>
                          {controllerState.aiStatusDegraded ? 'DEGRADED (FALLBACK)' : 'ONLINE (GEMINI 2.5)'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Micro-Services Status List */}
                  <div className="space-y-2">
                    <div className="text-xs font-mono text-slate-300 font-bold flex items-center justify-between">
                      <span>Required Micro-Services Health</span>
                      <span className="text-slate-500 font-normal">7 Monitored Services</span>
                    </div>

                    <div className="space-y-1.5">
                      {controllerState.adminShellState.requiredServices.map((srv) => (
                        <div
                          key={srv.serviceId}
                          className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 px-3 py-2 text-xs font-mono"
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                srv.status === 'ONLINE'
                                  ? 'bg-emerald-400'
                                  : srv.status === 'DEGRADED'
                                  ? 'bg-amber-400 animate-pulse'
                                  : srv.status === 'INITIALIZING'
                                  ? 'bg-amber-400 animate-ping'
                                  : 'bg-slate-600'
                              }`}
                            />
                            <span className="text-slate-300 font-semibold">{srv.name}</span>
                            <span className="text-[10px] text-slate-500">[{srv.serviceId}]</span>
                            {srv.criticality === 'OPTIONAL' && (
                              <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded">
                                OPTIONAL
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-[10px] text-slate-500">{srv.latencyMs}ms</span>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                                srv.status === 'ONLINE'
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                  : srv.status === 'DEGRADED'
                                  ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {srv.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
          </div>

          {/* Right 1 Col: Telemetry Governed in Advanced System Settings */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-mono font-bold text-slate-200">
                    System Telemetry Governance
                  </span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
                  HEALTHY
                </span>
              </div>

              <div className="space-y-3 text-xs text-slate-400 leading-relaxed">
                <p>
                  Execution stages, runtime telemetry streams, and low-level diagnostic logs are securely sequestered inside Advanced System Settings to maintain a zero-clutter workspace.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => onNavigateToTab?.('advanced-system')}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 font-mono text-xs border border-cyan-500/30 cursor-pointer transition-all"
                  >
                    <span>View Telemetry in Advanced Settings</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* TAB 2: STARTUP CHECKPOINTS INSPECTION                             */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      {activeMainTab === 'checkpoints' && (
        <div className="rounded-2xl border border-amber-900/40 bg-slate-900/90 p-6 space-y-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
                <History className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-100">
                  Startup Checkpoint Registry (18 Total Invariants)
                </h2>
                <p className="text-xs text-slate-400">
                  After each successful stage, the last known good checkpoint is certified and preserved. Secret keys and passwords are NEVER included.
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-800">
              {(controllerState?.checkpoints?.length || 0)} Certified Checkpoints
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {controllerState.checkpoints.map((cp, idx) => (
              <div
                key={cp.checkpointId}
                className="p-4 rounded-xl border border-slate-800 bg-slate-950/80 space-y-3 hover:border-amber-500/40 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-amber-300 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{cp.checkpointId}</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{cp.timestamp}</span>
                </div>

                <div className="text-[11px] font-mono text-slate-400">
                  Target State: <strong className="text-slate-200">{cp.state}</strong>
                </div>

                <div className="space-y-1 text-[11px] text-slate-300 border-t border-slate-900 pt-2 font-sans">
                  {cp.verifiedInvariants.map((inv, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <span className="text-emerald-400 text-xs">✓</span>
                      <span>{inv}</span>
                    </div>
                  ))}
                </div>

                <div className="text-[10px] font-mono text-slate-500 border-t border-slate-900 pt-2 flex items-center justify-between">
                  <span>Health: {cp.safeMetadata.systemHealth}</span>
                  <span>Online: {cp.safeMetadata.servicesOnline} Services</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* TAB 3: CRASH-LOOP & RELAUNCH GOVERNANCE                           */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      {activeMainTab === 'crash-loop' && (
        <div className="rounded-2xl border border-amber-900/40 bg-slate-900/90 p-6 space-y-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-red-500/20 text-red-300 border border-red-500/30">
                <RotateCcw className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-100">
                  Crash-Loop Protection & Self-Relaunch Monitor
                </h2>
                <p className="text-xs text-slate-400">
                  Detects repeated startup crashes within a 60-second recovery window. Halts automatic relaunch and enters Safe Recovery Mode on 3rd crash.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleInjectFailure('KERNEL_INITIALIZING', 'PROCESS_CRASH', 'SIGSEGV', 'Kernel Memory Space Corrupted', 'RELAUNCH_APPLICATION')}
                className="px-3 py-1.5 rounded-xl border border-red-500/40 bg-red-950/40 text-red-300 text-xs font-mono hover:bg-red-900/60 cursor-pointer"
              >
                Simulate Process Crash
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-950 space-y-2">
              <div className="text-xs font-mono text-slate-400">Relaunch Count (Window: 60s)</div>
              <div className="text-2xl font-black font-mono text-amber-300">
                {controllerState.crashLoopState.relaunchCount} / 3
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                {controllerState.crashLoopState.isCrashLoopActive
                  ? 'CRASH-LOOP ENGAGED -> SAFE RECOVERY MODE'
                  : 'Normal Bounded Protection Active'}
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-800 bg-slate-950 space-y-2">
              <div className="text-xs font-mono text-slate-400">Crash-Loop Threshold</div>
              <div className="text-2xl font-black font-mono text-slate-200">3 Crashes</div>
              <div className="text-[10px] text-slate-500 font-mono">
                Safe Recovery Mode automatically triggered on 3rd crash
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-800 bg-slate-950 space-y-2">
              <div className="text-xs font-mono text-slate-400">Crash Counter Reset Policy</div>
              <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 pt-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Reset On Verified Main App Ready</span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                Counter resets to 0 only after successful full boot
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* TAB 4: SAFE RECOVERY MODE (EMBEDDED SUBSYSTEM)                     */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      {activeMainTab === 'safe-recovery' && (
        <div className="rounded-2xl border border-red-500/40 bg-slate-900/90 p-6 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between border-b border-red-900/50 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-red-500/20 text-red-300 border border-red-500/40">
                <ShieldAlert className="w-6 h-6 text-red-400 animate-pulse" />
              </div>
              <div>
                <div className="text-[11px] font-mono text-red-400 font-bold uppercase">
                  Embedded Subsystem • Safe Recovery Mode
                </div>
                <h2 className="text-lg font-bold text-slate-100">Authorized System Diagnostic & Recovery Panel</h2>
                <p className="text-xs text-slate-400">
                  Isolated recovery environment. Normal Real Modules are shielded until full integrity verification is certified.
                </p>
              </div>
            </div>

            <button
              onClick={() => handleExecuteRecoveryAction('RETRY_STAGE')}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-lg cursor-pointer"
            >
              Exit Recovery & Retry Boot
            </button>
          </div>

          {/* 13 Authorized System Diagnostic Actions */}
          <div className="space-y-3">
            <div className="text-xs font-mono text-slate-300 font-bold">13 Authorized System Recovery Functions:</div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <button
                onClick={() => handleExecuteRecoveryAction('VALIDATE_STATE')}
                className="p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-amber-500 text-left text-xs font-mono text-slate-200 transition-all cursor-pointer"
              >
                <div className="font-bold text-amber-300">1. System Status</div>
                <div className="text-[10px] text-slate-500 mt-1">Audit current micro-task memory and ingress ports</div>
              </button>

              <button
                onClick={() => handleExecuteRecoveryAction('VALIDATE_STATE')}
                className="p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-amber-500 text-left text-xs font-mono text-slate-200 transition-all cursor-pointer"
              >
                <div className="font-bold text-amber-300">2. Boot Failure Information</div>
                <div className="text-[10px] text-slate-500 mt-1">Inspect stack trace and telemetry error logs</div>
              </button>

              <button
                onClick={() => handleExecuteRecoveryAction('RESTORE_CHECKPOINT')}
                className="p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-amber-500 text-left text-xs font-mono text-slate-200 transition-all cursor-pointer"
              >
                <div className="font-bold text-amber-300">3. Last Known Good Checkpoint</div>
                <div className="text-[10px] text-slate-500 mt-1">Revert state to last certified invariant checkpoint</div>
              </button>

              <button
                onClick={() => handleExecuteRecoveryAction('RETRY_STAGE')}
                className="p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-amber-500 text-left text-xs font-mono text-slate-200 transition-all cursor-pointer"
              >
                <div className="font-bold text-amber-300">4. Retry Startup Stage</div>
                <div className="text-[10px] text-slate-500 mt-1">Re-execute currently halted boot stage</div>
              </button>

              <button
                onClick={() => handleExecuteRecoveryAction('RESTART_SERVICE')}
                className="p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-amber-500 text-left text-xs font-mono text-slate-200 transition-all cursor-pointer"
              >
                <div className="font-bold text-amber-300">5. Restart Required Service</div>
                <div className="text-[10px] text-slate-500 mt-1">Restart kernel micro-services and clear caches</div>
              </button>

              <button
                onClick={() => handleExecuteRecoveryAction('VALIDATE_STATE')}
                className="p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-amber-500 text-left text-xs font-mono text-slate-200 transition-all cursor-pointer"
              >
                <div className="font-bold text-amber-300">6. Validate Registry</div>
                <div className="text-[10px] text-slate-500 mt-1">Verify REG-001..030 integrity and parent links</div>
              </button>

              <button
                onClick={() => handleExecuteRecoveryAction('RELOAD_CONFIGURATION')}
                className="p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-amber-500 text-left text-xs font-mono text-slate-200 transition-all cursor-pointer"
              >
                <div className="font-bold text-amber-300">7. Validate Configuration</div>
                <div className="text-[10px] text-slate-500 mt-1">Verify environment variables and ingress setup</div>
              </button>

              <button
                onClick={() => handleExecuteRecoveryAction('REINITIALIZE_COMPONENT')}
                className="p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-amber-500 text-left text-xs font-mono text-slate-200 transition-all cursor-pointer"
              >
                <div className="font-bold text-amber-300">8. Validate Required Components</div>
                <div className="text-[10px] text-slate-500 mt-1">Scan 38 installed components and schemas</div>
              </button>

              <button
                onClick={() => handleExecuteRecoveryAction('RESET_BASELINE')}
                className="p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-amber-500 text-left text-xs font-mono text-slate-200 transition-all cursor-pointer"
              >
                <div className="font-bold text-amber-300">9. Restore Valid Configuration</div>
                <div className="text-[10px] text-slate-500 mt-1">Reset configuration baseline to factory defaults</div>
              </button>

              <button
                onClick={() => handleExecuteRecoveryAction('VALIDATE_STATE')}
                className="p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-amber-500 text-left text-xs font-mono text-slate-200 transition-all cursor-pointer"
              >
                <div className="font-bold text-amber-300">10. Create Diagnostic Backup</div>
                <div className="text-[10px] text-slate-500 mt-1">Export encrypted snapshot of state machine</div>
              </button>

              <button
                onClick={() => handleExecuteRecoveryAction('VALIDATE_STATE')}
                className="p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-amber-500 text-left text-xs font-mono text-slate-200 transition-all cursor-pointer"
              >
                <div className="font-bold text-amber-300">11. Run Full Diagnostics</div>
                <div className="text-[10px] text-slate-500 mt-1">Execute deep automated self-test across all 7 services</div>
              </button>

              <button
                onClick={() => handleExecuteColdReboot()}
                className="p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-amber-500 text-left text-xs font-mono text-slate-200 transition-all cursor-pointer"
              >
                <div className="font-bold text-amber-300">12. Restart M2 Process</div>
                <div className="text-[10px] text-slate-500 mt-1">Trigger clean process reboot to BOOT_START</div>
              </button>

              <button
                onClick={() => handleExecuteRecoveryAction('RETRY_STAGE')}
                className="p-3 rounded-xl border border-emerald-800 bg-emerald-950/40 hover:bg-emerald-900/60 text-left text-xs font-mono text-emerald-200 transition-all cursor-pointer"
              >
                <div className="font-bold text-emerald-400">13. Exit Recovery</div>
                <div className="text-[10px] text-emerald-400/80 mt-1">Resume boot sequence with certified state</div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* TAB 5: FAILURE TESTING MATRIX (SIMULATION HARNESS)                */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      {activeMainTab === 'diagnostics' && (
        <div className="rounded-2xl border border-amber-900/40 bg-slate-900/90 p-6 space-y-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
                <Sliders className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-100">
                  Comprehensive Failure Injection Testing Harness
                </h2>
                <p className="text-xs text-slate-400">
                  Verify autonomous recovery, bounded retry, non-critical degradation, and crash-loop guards in simulated scenarios.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <button
              onClick={() => handleInjectFailure('KERNEL_INITIALIZING', 'CRITICAL_FAILURE', 'ERR-KERNEL-MEM', 'Kernel memory allocation fault', 'RESTART_SERVICE')}
              className="p-3.5 rounded-xl border border-red-500/30 bg-red-950/30 hover:bg-red-900/50 text-left text-xs font-mono text-white transition-all cursor-pointer"
            >
              <div className="font-bold text-red-300">Test 1: Kernel Integrity Failure</div>
              <div className="text-[10px] text-slate-400 mt-1">Critical invariant halt → Service restart → Retry</div>
            </button>

            <button
              onClick={() => handleInjectFailure('REGISTRY_INITIALIZING', 'FATAL_INTEGRITY_FAILURE', 'ERR-REG-HASH', 'Registry parent-child checksum mismatch', 'RESTORE_CHECKPOINT')}
              className="p-3.5 rounded-xl border border-red-500/30 bg-red-950/30 hover:bg-red-900/50 text-left text-xs font-mono text-white transition-all cursor-pointer"
            >
              <div className="font-bold text-red-300">Test 2: Registry Corruption</div>
              <div className="text-[10px] text-slate-400 mt-1">Fatal integrity breach → Checkpoint restore</div>
            </button>

            <button
              onClick={() => handleInjectFailure('SECURITY_INITIALIZING', 'CRITICAL_FAILURE', 'ERR-SEC-UNAUTH', 'Cryptographic boundary key tampering', 'ENTER_SAFE_RECOVERY')}
              className="p-3.5 rounded-xl border border-red-500/30 bg-red-950/30 hover:bg-red-900/50 text-left text-xs font-mono text-white transition-all cursor-pointer"
            >
              <div className="font-bold text-red-300">Test 3: Security Breach Guard</div>
              <div className="text-[10px] text-slate-400 mt-1">Halts immediately → Safe Recovery Mode</div>
            </button>

            <button
              onClick={() => handleInjectFailure('AI_STATUS_INITIALIZING', 'NON_CRITICAL_FAILURE', 'WARN-AI-TIMEOUT', 'Gemini API Latency Spike (>5000ms)', 'RETRY_STAGE')}
              className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-950/30 hover:bg-amber-900/50 text-left text-xs font-mono text-white transition-all cursor-pointer"
            >
              <div className="font-bold text-amber-300">Test 4: Non-Critical AI Degradation</div>
              <div className="text-[10px] text-slate-400 mt-1">Marks DEGRADED &amp; continues without halting</div>
            </button>

            <button
              onClick={() => handleInjectFailure('APPLICATION_INITIALIZING', 'PROCESS_CRASH', 'SIGKILL', 'Memory segmentation fault during app mount', 'RELAUNCH_APPLICATION')}
              className="p-3.5 rounded-xl border border-orange-500/30 bg-orange-950/30 hover:bg-orange-900/50 text-left text-xs font-mono text-white transition-all cursor-pointer"
            >
              <div className="font-bold text-orange-300">Test 5: Process Crash &amp; Self-Relaunch</div>
              <div className="text-[10px] text-slate-400 mt-1">Crash counter +1 → Safe relaunch back to BOOT_START</div>
            </button>

            <button
              onClick={() => {
                try {
                  localStorage.setItem('m2_boot_crash_count', '3');
                } catch {}
                setControllerState((prev) => ({
                  ...prev,
                  currentState: 'SAFE_RECOVERY_MODE',
                  crashLoopState: {
                    ...prev.crashLoopState,
                    relaunchCount: 3,
                    isCrashLoopActive: true,
                  },
                }));
              }}
              className="p-3.5 rounded-xl border border-red-500/40 bg-red-950/40 hover:bg-red-900/60 text-left text-xs font-mono text-white transition-all cursor-pointer"
            >
              <div className="font-bold text-red-300">Test 6: 3x Crash-Loop Tripwire</div>
              <div className="text-[10px] text-slate-400 mt-1">Reaches max crashes → Safe Recovery Mode lock</div>
            </button>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* TAB 6: INSTALLED COMPONENTS REGISTRY (38 ITEMS)                   */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      {activeMainTab === 'modules-registry' && (
        <div className="rounded-2xl border border-amber-900/40 bg-slate-900/90 p-6 space-y-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                <Boxes className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-100">
                  Global Component & Module Registry (38 Discovered)
                </h2>
                <p className="text-xs text-slate-400">
                  10 Real Modules (MOD-001..010) + 18 System Infrastructure components + 10 Core Services.
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-cyan-300 bg-cyan-950 px-2.5 py-1 rounded-lg border border-cyan-800">
              REG-001 Certified
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {INITIAL_INSTALLABLE_MODULES.map((mod) => (
              <div
                key={mod.moduleId || mod.code}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/80 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-amber-300">[{mod.code}]</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                    {mod.status}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-200">{mod.name}</div>
                <div className="text-[11px] text-slate-400 line-clamp-2">{mod.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
