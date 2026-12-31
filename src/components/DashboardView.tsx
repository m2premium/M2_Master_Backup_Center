import React, { useState, useMemo, useEffect } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  AppWindow,
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  Bot,
  Boxes,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Cpu,
  Database,
  ExternalLink,
  Eye,
  FileCode,
  FileSpreadsheet,
  FileText,
  Filter,
  Flame,
  GitBranch,
  GitCommit,
  GitFork,
  HardDrive,
  History,
  Info,
  Layers,
  Layout,
  LayoutDashboard,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  Network,
  Package,
  Play,
  Radio,
  RefreshCw,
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
  Wrench,
  Zap,
} from 'lucide-react';
import {
  AdminModule,
  DashboardAuditEntry,
  DashboardDiagnosticAlert,
  DashboardFoundationStatus,
  DashboardOperationRecord,
  DashboardSnapshot,
  DashboardVersionRecord,
  DatabaseConfig,
  HierarchyNode,
  LauncherStep,
  PlatformApplication,
  RegistryEntry,
  SystemHealthMetrics,
} from '../types';
import {
  INITIAL_DASHBOARD_ALERTS,
  INITIAL_DASHBOARD_AUDIT_LOG,
  INITIAL_DASHBOARD_FOUNDATIONS,
  INITIAL_DASHBOARD_OPERATIONS,
  INITIAL_DASHBOARD_SNAPSHOTS,
  INITIAL_DASHBOARD_VERSIONS,
} from '../data/dashboardData';
import { AllRealModulesAuthoritativeView } from './dashboard/AllRealModulesAuthoritativeView';
import { M2AlphaHolographicAvatar } from './alpha/M2AlphaHolographicAvatar';
import { m2AlphaService } from '../services/m2AlphaService';
import { M2AlphaState } from '../types/m2AlphaTypes';
import { SystemAiMonitoring } from './dashboard/SystemAiMonitoring';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { AuthoritativeRealModule } from '../types/m2AuthoritativeRegistryTypes';
import { M2AuthoritativeModuleErrorBoundary } from './common/M2AuthoritativeModuleErrorBoundary';
import { m2ModuleSkinControllerService, ModuleSkin } from '../services/m2ModuleSkinControllerService';
import { m2DashboardModuleLifecycleService } from '../services/dashboard/m2DashboardModuleLifecycleService';
import { m2UiSoundService } from '../services/m2UiSoundService';
import { m2VisibilityEngine } from '../services/m2VisibilityEngine';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider';
import { ChildTrackingInfrastructureSnapshot } from '../types/m2UniversalChildTrackingTypes';
import { useM2NestedSubTab, useM2PreservedState } from '../hooks/useM2BackHandler';
import { useM2Language } from '../hooks/useM2Language';
import { M2ReportExportMenu } from './common/M2ReportExportMenu';
import { M2TrackingEcosystemSyncPanel } from './common/M2TrackingEcosystemSyncPanel';

interface DashboardViewProps {
  metrics: SystemHealthMetrics;
  launcherSteps: LauncherStep[];
  adminModules: AdminModule[];
  databaseConfigs: DatabaseConfig[];
  registryEntries: RegistryEntry[];
  hierarchyTree: HierarchyNode;
  applications: PlatformApplication[];
  setActiveTab: (tab: string) => void;
  onRestartLauncher?: () => void;
}

/**
 * Isolated, hardware-accelerated waveform visualizer.
 * Encapsulating state here prevents DashboardView from re-rendering 11 times/sec.
 */
const AlphaCommandWaveform: React.FC<{
  activeState: 'LISTENING' | 'THINKING' | 'SPEAKING' | 'IDLE';
  isGolden?: boolean;
  isCopper?: boolean;
  isAzure?: boolean;
  isViolet?: boolean;
  isSolar?: boolean;
}> = React.memo(({ activeState, isGolden = true, isCopper = false, isAzure = false, isViolet = false, isSolar = false }) => {
  const [bars, setBars] = useState<number[]>([18, 32, 50, 65, 80, 55, 42, 68, 85, 60, 45, 30, 22, 38, 52, 35]);

  useEffect(() => {
    const isVoiceActive = activeState === 'SPEAKING' || activeState === 'LISTENING';
    const interval = setInterval(() => {
      setBars((prev) =>
        prev.map((_, i) => {
          if (activeState === 'SPEAKING') {
            return Math.floor(25 + Math.random() * 70);
          }
          if (activeState === 'LISTENING') {
            return Math.floor(18 + Math.random() * 55);
          }
          if (activeState === 'THINKING') {
            return Math.floor(20 + Math.sin(Date.now() / 250 + i) * 16 + 16);
          }
          // IDLE calm breathing baseline
          return Math.floor(10 + Math.sin(Date.now() / 700 + i * 0.4) * 6);
        })
      );
    }, isVoiceActive ? 90 : 250);
    return () => clearInterval(interval);
  }, [activeState]);

  const barColor =
    activeState === 'SPEAKING'
      ? isAzure
        ? '#38BDF8'
        : isViolet
        ? '#E879F9'
        : isSolar
        ? '#FBBF24'
        : isCopper
        ? '#FB923C'
        : isGolden
        ? '#FBBF24'
        : '#00F0FF'
      : activeState === 'LISTENING'
      ? isAzure
        ? '#0EA5E9'
        : isViolet
        ? '#A855F7'
        : isSolar
        ? '#F97316'
        : isCopper
        ? '#EA580C'
        : '#F59E0B'
      : activeState === 'THINKING'
      ? isViolet
        ? '#F472B6'
        : '#A855F7'
      : isAzure
      ? '#0284C7'
      : isViolet
      ? '#7E22CE'
      : isSolar
      ? '#C2410C'
      : isCopper
      ? '#C2410C'
      : isGolden
      ? '#B45309'
      : '#0284C7';

  const shadowGlow =
    activeState !== 'IDLE'
      ? `0 0 8px ${
          activeState === 'SPEAKING'
            ? isAzure
              ? 'rgba(56,189,248,0.8)'
              : isViolet
              ? 'rgba(232,121,249,0.8)'
              : isSolar
              ? 'rgba(251,191,36,0.8)'
              : isCopper
              ? 'rgba(251,146,60,0.75)'
              : isGolden
              ? 'rgba(251,191,36,0.75)'
              : 'rgba(0,240,255,0.7)'
            : activeState === 'LISTENING'
            ? isAzure
              ? 'rgba(14,165,233,0.75)'
              : isViolet
              ? 'rgba(168,85,247,0.75)'
              : 'rgba(245,158,11,0.7)'
            : 'rgba(168,85,247,0.7)'
        }`
      : 'none';

  return (
    <div className="flex items-center gap-1 h-7 px-2">
      {bars.map((heightPct, idx) => (
        <span
          key={idx}
          className="w-1 sm:w-1.5 rounded-full transition-all duration-100 will-change-transform"
          style={{
            height: `${Math.max(4, Math.round((heightPct / 100) * 26))}px`,
            backgroundColor: barColor,
            opacity: activeState === 'IDLE' ? 0.45 : 0.95,
            boxShadow: shadowGlow,
          }}
        />
      ))}
    </div>
  );
});

export const DashboardView: React.FC<DashboardViewProps> = ({
  metrics,
  launcherSteps,
  adminModules,
  databaseConfigs,
  registryEntries,
  hierarchyTree,
  applications,
  setActiveTab,
  onRestartLauncher,
}) => {
  // Navigation & Sub-view state (step-by-step Back + preserved state)
  const [currentSubTab, setCurrentSubTab] = useM2NestedSubTab<
    'overview' | 'modules' | 'foundations' | 'operations' | 'alerts' | 'lifecycle' | 'history' | 'audit'
  >('dashboard-main', 'overview');
  const { t } = useM2Language();

  // Live Operations & Health state
  const [operations, setOperations] = useState<DashboardOperationRecord[]>(INITIAL_DASHBOARD_OPERATIONS);
  const [alerts, setAlerts] = useState<DashboardDiagnosticAlert[]>(INITIAL_DASHBOARD_ALERTS);
  const [snapshots, setSnapshots] = useState<DashboardSnapshot[]>(INITIAL_DASHBOARD_SNAPSHOTS);
  const [versions, setVersions] = useState<DashboardVersionRecord[]>(INITIAL_DASHBOARD_VERSIONS);
  const [auditLogs, setAuditLogs] = useState<DashboardAuditEntry[]>(INITIAL_DASHBOARD_AUDIT_LOG);
  const [foundations, setFoundations] = useState<DashboardFoundationStatus[]>(INITIAL_DASHBOARD_FOUNDATIONS);

  // Live Refresh and Simulation states
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isFrozen, setIsFrozen] = useState(false);
  const [isRecoveryActive, setIsRecoveryActive] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState<number>(0);
  const [recoveryLog, setRecoveryLog] = useState<string[]>([]);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Filter & Search states (preserved on back/forward)
  const [moduleSearch, setModuleSearch] = useM2PreservedState<string>('dashboard:moduleSearch', '');
  // M2-Alpha AI Global Dashboard State & Voice Interaction
  const [alphaState, setAlphaState] = useState<M2AlphaState>(m2AlphaService.getState());
  const [alphaQuery, setAlphaQuery] = useState("");
  const [isAlphaInteracting, setIsAlphaInteracting] = useState(false);

  useEffect(() => {
    const unsub = m2AlphaService.subscribe((s) => setAlphaState(s));
    return () => unsub();
  }, []);

  // Authoritative 4 Assistant States: Listening, Thinking, Speaking, Idle (Strictly 1 active at a time)
  const activeAssistantState: 'LISTENING' | 'THINKING' | 'SPEAKING' | 'IDLE' = useMemo(() => {
    if (alphaState.state === 'SPEAKING' || alphaState.state === 'READING') {
      return 'SPEAKING';
    }
    if (alphaState.state === 'LISTENING') {
      return 'LISTENING';
    }
    if (
      alphaState.state === 'PROCESSING' ||
      alphaState.state === 'EXECUTING' ||
      alphaState.state === 'HEALING' ||
      alphaState.state === 'WAITING_CONFIRMATION'
    ) {
      return 'THINKING';
    }
    return 'IDLE';
  }, [alphaState.state]);

  const [alertSeverityFilter, setAlertSeverityFilter] = useM2PreservedState<'ALL' | 'CRITICAL' | 'ERROR' | 'WARNING' | 'INFO'>('dashboard:alertFilter', 'ALL');
  const [duplicateTestPayload, setDuplicateTestPayload] = useState<string>('{\n  "name": "Alternative Dashboard",\n  "type": "GLOBAL PLATFORM DASHBOARD",\n  "version": "1.2.0"\n}');
  const [duplicateValidationResult, setDuplicateValidationResult] = useState<string | null>(null);

  // Role-aware developer control gate via centralized presentation management
  const [canViewDevControls, setCanViewDevControls] = useState<boolean>(() =>
    m2VisibilityEngine.canViewTechnicalControls()
  );

  useEffect(() => {
    const unsub = m2VisibilityEngine.subscribe(() => {
      setCanViewDevControls(m2VisibilityEngine.canViewTechnicalControls());
    });
    return unsub;
  }, []);

  // Live Child Tracking Connection Status on Dashboard (secondary list collapsed by default)
  const [showTrackingAppsDetail, setShowTrackingAppsDetail] = useState(false);
  const [trackingSnap, setTrackingSnap] = useState<ChildTrackingInfrastructureSnapshot>(() =>
    m2UniversalChildTrackingApiProvider.getSnapshot()
  );

  useEffect(() => {
    const unsubTracking = m2UniversalChildTrackingApiProvider.subscribe((next) => {
      setTrackingSnap(next);
    });
    return unsubTracking;
  }, []);

  const trackingConnectionSummary = useMemo(() => {
    const apps = trackingSnap.registeredApps || [];
    const connectedCount = apps.filter((a) => a.connectionStatus === 'CONNECTED').length;
    const disconnectedCount = apps.length - connectedCount;
    return {
      totalApps: apps.length,
      connectedCount,
      disconnectedCount,
      apps,
    };
  }, [trackingSnap]);

  // Persistent resizable Alpha Sidebar Width State (stored in localStorage)
  const [alphaSidebarWidth, setAlphaSidebarWidth] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('m2_dashboard_alpha_sidebar_width');
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed >= 260 && parsed <= 520) {
          return parsed;
        }
      }
    } catch {
      // Fallback if storage unavailable
    }
    return 330;
  });

  // Background Automatic Screen Adaptation: Auto-size Alpha sidebar based on viewport breakpoint
  useEffect(() => {
    const unsubAdapt = m2VisibilityEngine.subscribeScreenAdaptation((adaptation) => {
      if (adaptation.breakpoint === 'mobile') {
        setAlphaSidebarWidth(300);
      } else if (adaptation.breakpoint === 'tablet') {
        setAlphaSidebarWidth(280);
      } else if (adaptation.breakpoint === 'ultrawide') {
        setAlphaSidebarWidth(380);
      } else {
        setAlphaSidebarWidth(330);
      }
    });
    return unsubAdapt;
  }, []);

  const updateSidebarWidth = (newWidth: number) => {
    const clamped = Math.max(260, Math.min(520, newWidth));
    setAlphaSidebarWidth(clamped);
    try {
      localStorage.setItem('m2_dashboard_alpha_sidebar_width', String(clamped));
    } catch {
      // Ignore storage write issues
    }
  };

  const handleMouseDownResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = alphaSidebarWidth;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const delta = moveEvent.clientX - startX;
      updateSidebarWidth(startWidth + delta);
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  // Authoritative Visible Real Modules from Central Registry Service + Visibility Engine
  const getVisibleRealModules = () =>
    m2AuthoritativeModuleRegistryService
      .getAllRealModules()
      .filter(
        (m) =>
          m.navigation?.visibleInNavbar !== false &&
          m2VisibilityEngine.isModuleVisible(m.id) &&
          m2VisibilityEngine.isNavbarVisible(m.id)
      );

  const [realModules, setRealModules] = useState<AuthoritativeRealModule[]>(() =>
    getVisibleRealModules()
  );

  // Authoritative Dashboard Skin state (Obsidian Gold is default app-wide skin)
  const [dashboardSkin, setDashboardSkin] = useState<ModuleSkin>(() =>
    m2ModuleSkinControllerService.getSkin('MOD-DASH')
  );
  const isCopper = dashboardSkin === 'COPPER';
  const isAzure = dashboardSkin === 'AZURE';
  const isViolet = dashboardSkin === 'VIOLET';
  const isSolar = dashboardSkin === 'SOLAR';
  const isGolden = dashboardSkin === 'GOLDEN' || dashboardSkin === 'DEFAULT';

  const skinTheme = useMemo(() => {
    if (isAzure) {
      return {
        aside: 'bg-gradient-to-b from-[#030B1C] via-[#061635] to-[#020816] border border-sky-400/40 shadow-[0_0_24px_rgba(14,165,233,0.18)]',
        resizeHover: 'hover:bg-sky-500/25 active:bg-sky-500/45',
        resizeBar: 'bg-sky-400/45 group-hover:bg-sky-300',
        dividerBorder: 'border-sky-500/25',
        alphaTitle: 'text-sky-300',
        pingDot: 'bg-sky-400',
        pingHalo: 'bg-sky-500/35',
        coreDot: 'bg-sky-300 shadow-[0_0_12px_rgba(14,165,233,0.95)] ring-sky-200',
        subMuted: 'text-sky-200/70',
        autoLabel: 'text-sky-300/85',
        presetActive: 'bg-sky-500 text-slate-950 shadow-sm',
        presetIdle: 'bg-[#061635] text-sky-300/85 hover:bg-sky-950/80 hover:text-white border border-sky-400/35',
        askForm: 'bg-[#041028]/95 border border-sky-400/30',
        askIcon: 'text-sky-400',
        askInput: 'text-sky-50 placeholder-sky-200/45',
        askBtn: 'bg-gradient-to-r from-sky-500 to-cyan-400 hover:from-sky-400 hover:to-cyan-300 text-slate-950 shadow-[0_0_14px_rgba(14,165,233,0.45)]',
        alphaModuleBtn: 'bg-[#061635] hover:bg-[#0B2452] border border-sky-400/40 text-sky-100 hover:border-sky-300',
        alphaArrow: 'text-sky-300',
        headerBg: 'border-sky-400/35 bg-gradient-to-r from-[#041028] via-[#071D46] to-[#030B1C] shadow-[0_0_24px_rgba(14,165,233,0.16)]',
        bracket: 'border-sky-400/45',
        headerIconBox: 'bg-gradient-to-br from-sky-400 via-blue-500 to-sky-700 shadow-[0_0_18px_rgba(14,165,233,0.55)] border-sky-200/50 text-white',
        headerIconColor: 'text-white',
        headerTitle: 'text-sky-50 drop-shadow-[0_0_12px_rgba(14,165,233,0.55)]',
        noticeBox: 'bg-sky-950/90 border-sky-400 text-sky-100',
        noticeIcon: 'text-sky-300',
        noticeClose: 'text-sky-300 hover:text-white',
        tabBarBorder: 'border-sky-500/25',
        tabActive: 'bg-sky-500/20 text-sky-200 border border-sky-400/55 shadow-[0_0_12px_rgba(14,165,233,0.25)]',
        tabIdle: 'text-sky-200/75 hover:text-sky-50 hover:bg-[#061635] border border-transparent',
        card: 'border-sky-500/30 bg-[#061635]/90 hover:border-sky-400/60 hover:bg-[#0B2452]/90',
        cardHighlight: 'border-sky-400/40 bg-gradient-to-br from-[#061635] via-[#0B2452] to-[#030B1C] hover:border-sky-300/70',
        panel: 'border-sky-500/30 bg-[#061635]/90',
        panelHover: 'border-sky-500/30 bg-[#061635]/90 hover:border-sky-400/60',
        innerBox: 'bg-[#030B1C]/85 border border-sky-500/20',
        innerRow: 'bg-[#030B1C]/75 hover:bg-[#0B2452]/80',
        label: 'text-sky-200/75',
        titleText: 'text-sky-50',
        bodyText: 'text-sky-100/85',
        mutedText: 'text-sky-200/55',
        accent: 'text-sky-300',
        accentSoft: 'text-sky-400',
        pillBadge: 'bg-[#0B2452] text-sky-200',
        trackBg: 'bg-[#0B2452]',
        barPrimary: 'bg-sky-400',
        barSecondary: 'bg-cyan-400',
        barGrad: 'bg-gradient-to-r from-sky-500 to-cyan-400',
        btnSecondary: 'border-sky-400/35 bg-[#0B2452] hover:bg-[#10306B] text-sky-100',
        btnAccent: 'border-sky-400/50 bg-sky-500/20 hover:bg-sky-500/30 text-sky-200',
        btnPrimary: 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-sky-500/25',
        iconBadge: 'bg-sky-500/15 border-sky-400/40 text-sky-300',
        stepBadge: 'bg-sky-500/15 text-sky-300',
        filterActive: 'bg-[#0B2452] text-sky-200 border border-sky-400/55',
        filterIdle: 'text-sky-200/70 hover:text-sky-50',
      };
    }
    if (isViolet) {
      return {
        aside: 'bg-gradient-to-b from-[#0D041C] via-[#1A0836] to-[#080212] border border-purple-400/40 shadow-[0_0_24px_rgba(168,85,247,0.2)]',
        resizeHover: 'hover:bg-purple-500/25 active:bg-purple-500/45',
        resizeBar: 'bg-purple-400/45 group-hover:bg-fuchsia-300',
        dividerBorder: 'border-purple-500/25',
        alphaTitle: 'text-fuchsia-300',
        pingDot: 'bg-fuchsia-400',
        pingHalo: 'bg-purple-500/35',
        coreDot: 'bg-fuchsia-300 shadow-[0_0_12px_rgba(168,85,247,0.95)] ring-fuchsia-200',
        subMuted: 'text-purple-200/70',
        autoLabel: 'text-fuchsia-300/85',
        presetActive: 'bg-purple-500 text-white shadow-sm',
        presetIdle: 'bg-[#1A0836] text-purple-200/85 hover:bg-purple-950/80 hover:text-white border border-purple-400/35',
        askForm: 'bg-[#120526]/95 border border-purple-400/30',
        askIcon: 'text-fuchsia-400',
        askInput: 'text-purple-50 placeholder-purple-200/45',
        askBtn: 'bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-400 hover:to-fuchsia-400 text-white shadow-[0_0_14px_rgba(168,85,247,0.45)]',
        alphaModuleBtn: 'bg-[#1A0836] hover:bg-[#2A0E57] border border-purple-400/40 text-purple-100 hover:border-fuchsia-300',
        alphaArrow: 'text-fuchsia-300',
        headerBg: 'border-purple-400/35 bg-gradient-to-r from-[#120526] via-[#240B4B] to-[#0D041C] shadow-[0_0_24px_rgba(168,85,247,0.18)]',
        bracket: 'border-fuchsia-400/45',
        headerIconBox: 'bg-gradient-to-br from-purple-500 via-fuchsia-500 to-purple-800 shadow-[0_0_18px_rgba(168,85,247,0.55)] border-purple-200/50 text-white',
        headerIconColor: 'text-white',
        headerTitle: 'text-purple-50 drop-shadow-[0_0_12px_rgba(168,85,247,0.55)]',
        noticeBox: 'bg-purple-950/90 border-purple-400 text-purple-100',
        noticeIcon: 'text-fuchsia-300',
        noticeClose: 'text-purple-300 hover:text-white',
        tabBarBorder: 'border-purple-500/25',
        tabActive: 'bg-purple-500/25 text-fuchsia-200 border border-purple-400/55 shadow-[0_0_12px_rgba(168,85,247,0.28)]',
        tabIdle: 'text-purple-200/75 hover:text-purple-50 hover:bg-[#1A0836] border border-transparent',
        card: 'border-purple-500/30 bg-[#1A0836]/90 hover:border-fuchsia-400/60 hover:bg-[#2A0E57]/90',
        cardHighlight: 'border-purple-400/40 bg-gradient-to-br from-[#1A0836] via-[#2A0E57] to-[#0D041C] hover:border-fuchsia-300/70',
        panel: 'border-purple-500/30 bg-[#1A0836]/90',
        panelHover: 'border-purple-500/30 bg-[#1A0836]/90 hover:border-fuchsia-400/60',
        innerBox: 'bg-[#0D041C]/85 border border-purple-500/20',
        innerRow: 'bg-[#0D041C]/75 hover:bg-[#2A0E57]/80',
        label: 'text-purple-200/75',
        titleText: 'text-purple-50',
        bodyText: 'text-purple-100/85',
        mutedText: 'text-purple-200/55',
        accent: 'text-fuchsia-300',
        accentSoft: 'text-purple-300',
        pillBadge: 'bg-[#2A0E57] text-purple-200',
        trackBg: 'bg-[#2A0E57]',
        barPrimary: 'bg-purple-500',
        barSecondary: 'bg-fuchsia-400',
        barGrad: 'bg-gradient-to-r from-purple-500 to-fuchsia-400',
        btnSecondary: 'border-purple-400/35 bg-[#2A0E57] hover:bg-[#3A1475] text-purple-100',
        btnAccent: 'border-purple-400/50 bg-purple-500/20 hover:bg-purple-500/30 text-fuchsia-200',
        btnPrimary: 'bg-purple-500 hover:bg-purple-400 text-white shadow-purple-500/25',
        iconBadge: 'bg-purple-500/15 border-purple-400/40 text-fuchsia-300',
        stepBadge: 'bg-purple-500/15 text-fuchsia-300',
        filterActive: 'bg-[#2A0E57] text-fuchsia-200 border border-purple-400/55',
        filterIdle: 'text-purple-200/70 hover:text-purple-50',
      };
    }
    if (isSolar) {
      return {
        aside: 'bg-gradient-to-b from-[#0B0603] via-[#1B0C04] to-[#080402] border border-orange-500/40 shadow-[0_0_24px_rgba(249,115,22,0.18)]',
        resizeHover: 'hover:bg-orange-500/25 active:bg-orange-500/45',
        resizeBar: 'bg-orange-400/45 group-hover:bg-amber-300',
        dividerBorder: 'border-orange-500/25',
        alphaTitle: 'text-amber-300',
        pingDot: 'bg-orange-400',
        pingHalo: 'bg-orange-500/35',
        coreDot: 'bg-amber-300 shadow-[0_0_12px_rgba(249,115,22,0.95)] ring-amber-200',
        subMuted: 'text-orange-200/70',
        autoLabel: 'text-amber-300/85',
        presetActive: 'bg-orange-500 text-stone-950 shadow-sm',
        presetIdle: 'bg-[#1B0C04] text-orange-200/85 hover:bg-orange-950/80 hover:text-white border border-orange-500/35',
        askForm: 'bg-[#120703]/95 border border-orange-500/30',
        askIcon: 'text-orange-400',
        askInput: 'text-orange-50 placeholder-orange-200/45',
        askBtn: 'bg-gradient-to-r from-orange-500 to-amber-400 hover:from-orange-400 hover:to-amber-300 text-stone-950 shadow-[0_0_14px_rgba(249,115,22,0.45)]',
        alphaModuleBtn: 'bg-[#1B0C04] hover:bg-[#2D1506] border border-orange-500/40 text-orange-100 hover:border-amber-400',
        alphaArrow: 'text-amber-300',
        headerBg: 'border-orange-500/35 bg-gradient-to-r from-[#120703] via-[#261105] to-[#0B0603] shadow-[0_0_24px_rgba(249,115,22,0.18)]',
        bracket: 'border-orange-400/45',
        headerIconBox: 'bg-gradient-to-br from-orange-500 via-amber-500 to-orange-700 shadow-[0_0_18px_rgba(249,115,22,0.55)] border-amber-200/50 text-stone-950',
        headerIconColor: 'text-stone-950',
        headerTitle: 'text-orange-50 drop-shadow-[0_0_12px_rgba(249,115,22,0.55)]',
        noticeBox: 'bg-orange-950/90 border-orange-400 text-orange-100',
        noticeIcon: 'text-amber-300',
        noticeClose: 'text-orange-300 hover:text-white',
        tabBarBorder: 'border-orange-500/25',
        tabActive: 'bg-orange-500/20 text-amber-300 border border-orange-500/55 shadow-[0_0_12px_rgba(249,115,22,0.25)]',
        tabIdle: 'text-orange-200/75 hover:text-orange-50 hover:bg-[#1B0C04] border border-transparent',
        card: 'border-orange-500/30 bg-[#1B0C04]/90 hover:border-orange-400/60 hover:bg-[#2D1506]/90',
        cardHighlight: 'border-orange-400/40 bg-gradient-to-br from-[#1B0C04] via-[#2D1506] to-[#0B0603] hover:border-amber-400/65',
        panel: 'border-orange-500/30 bg-[#1B0C04]/90',
        panelHover: 'border-orange-500/30 bg-[#1B0C04]/90 hover:border-orange-400/60',
        innerBox: 'bg-[#0B0603]/85 border border-orange-500/20',
        innerRow: 'bg-[#0B0603]/75 hover:bg-[#2D1506]/80',
        label: 'text-orange-200/75',
        titleText: 'text-orange-50',
        bodyText: 'text-orange-100/85',
        mutedText: 'text-orange-200/55',
        accent: 'text-amber-300',
        accentSoft: 'text-orange-400',
        pillBadge: 'bg-[#2D1506] text-orange-200',
        trackBg: 'bg-[#2D1506]',
        barPrimary: 'bg-orange-500',
        barSecondary: 'bg-amber-400',
        barGrad: 'bg-gradient-to-r from-orange-500 to-amber-400',
        btnSecondary: 'border-orange-500/35 bg-[#2D1506] hover:bg-[#3E1D09] text-orange-100',
        btnAccent: 'border-orange-500/50 bg-orange-500/20 hover:bg-orange-500/30 text-amber-200',
        btnPrimary: 'bg-orange-500 hover:bg-orange-400 text-stone-950 shadow-orange-500/25',
        iconBadge: 'bg-orange-500/15 border-orange-500/40 text-amber-300',
        stepBadge: 'bg-orange-500/15 text-amber-300',
        filterActive: 'bg-[#2D1506] text-amber-200 border border-orange-500/55',
        filterIdle: 'text-orange-200/70 hover:text-orange-50',
      };
    }
    if (isCopper) {
      return {
        aside: 'bg-gradient-to-b from-[#1a0c07] via-[#27110a] to-[#0f0705] border border-orange-500/35',
        resizeHover: 'hover:bg-orange-500/25 active:bg-orange-500/45',
        resizeBar: 'bg-orange-400/40 group-hover:bg-orange-300',
        dividerBorder: 'border-orange-500/30',
        alphaTitle: 'text-orange-300',
        pingDot: 'bg-orange-400',
        pingHalo: 'bg-orange-500/35',
        coreDot: 'bg-orange-300 shadow-[0_0_12px_rgba(234,88,12,0.95)] ring-orange-200',
        subMuted: 'text-orange-200/65',
        autoLabel: 'text-orange-300/80',
        presetActive: 'bg-orange-500 text-stone-950 shadow-sm',
        presetIdle: 'bg-[#26120b] text-orange-300/85 hover:bg-orange-950/80 hover:text-orange-50 border border-orange-500/35',
        askForm: 'bg-[#120805]/95 border border-orange-500/25',
        askIcon: 'text-orange-400',
        askInput: 'text-orange-50 placeholder-orange-200/45',
        askBtn: 'bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-stone-950 shadow-[0_0_12px_rgba(234,88,12,0.4)]',
        alphaModuleBtn: 'bg-[#28120a] hover:bg-[#38190e] border border-orange-500/40 text-orange-100 hover:border-orange-400',
        alphaArrow: 'text-orange-400',
        headerBg: 'border-orange-500/35 bg-gradient-to-r from-[#170a06] via-[#27110a] to-[#0f0705]',
        bracket: 'border-orange-400/40',
        headerIconBox: 'bg-gradient-to-br from-orange-500 via-amber-600 to-orange-800 shadow-[0_0_18px_rgba(234,88,12,0.5)] border-orange-200/45 text-white',
        headerIconColor: 'text-orange-50',
        headerTitle: 'text-orange-50 drop-shadow-[0_0_12px_rgba(234,88,12,0.45)]',
        noticeBox: 'bg-orange-950/90 border-orange-400 text-orange-100',
        noticeIcon: 'text-orange-300',
        noticeClose: 'text-orange-300 hover:text-white',
        tabBarBorder: 'border-orange-500/25',
        tabActive: 'bg-orange-500/20 text-orange-300 border border-orange-500/50 shadow-[0_0_12px_rgba(234,88,12,0.22)]',
        tabIdle: 'text-orange-200/75 hover:text-orange-50 hover:bg-[#26110a] border border-transparent',
        card: 'border-orange-500/25 bg-[#1C0D0A]/90 hover:border-orange-400/50 hover:bg-[#28120c]',
        cardHighlight: 'border-orange-500/35 bg-gradient-to-br from-[#23100a] via-[#34180f] to-[#170a06] hover:border-orange-400/60',
        panel: 'border-orange-500/25 bg-[#1C0D0A]/90',
        panelHover: 'border-orange-500/25 bg-[#1C0D0A]/90 hover:border-orange-400/50',
        innerBox: 'bg-[#110805]/85 border border-orange-500/20',
        innerRow: 'bg-[#110805]/75 hover:bg-[#28120c]',
        label: 'text-orange-200/75',
        titleText: 'text-orange-50',
        bodyText: 'text-orange-100/85',
        mutedText: 'text-orange-200/55',
        accent: 'text-orange-300',
        accentSoft: 'text-orange-400',
        pillBadge: 'bg-[#2a130b] text-orange-200',
        trackBg: 'bg-[#2a130b]',
        barPrimary: 'bg-orange-500',
        barSecondary: 'bg-amber-500',
        barGrad: 'bg-gradient-to-r from-orange-600 to-amber-400',
        btnSecondary: 'border-orange-500/30 bg-[#26110a] hover:bg-[#35180e] text-orange-100',
        btnAccent: 'border-orange-500/45 bg-orange-500/20 hover:bg-orange-500/30 text-orange-300',
        btnPrimary: 'bg-orange-500 hover:bg-orange-400 text-stone-950 shadow-orange-500/20',
        iconBadge: 'bg-orange-500/15 border-orange-500/35 text-orange-400',
        stepBadge: 'bg-orange-500/15 text-orange-400',
        filterActive: 'bg-[#2a130b] text-orange-300 border border-orange-500/45',
        filterIdle: 'text-orange-200/65 hover:text-orange-100',
      };
    }
    if (isGolden) {
      return {
        aside: 'bg-gradient-to-b from-[#0b0804] via-[#150e06] to-[#070503] border border-amber-500/25',
        resizeHover: 'hover:bg-amber-500/25 active:bg-amber-500/45',
        resizeBar: 'bg-amber-400/40 group-hover:bg-amber-300',
        dividerBorder: 'border-amber-500/25',
        alphaTitle: 'text-amber-300',
        pingDot: 'bg-amber-400',
        pingHalo: 'bg-amber-500/35',
        coreDot: 'bg-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.95)] ring-amber-200',
        subMuted: 'text-amber-200/60',
        autoLabel: 'text-amber-400/75',
        presetActive: 'bg-amber-500 text-stone-950 shadow-sm',
        presetIdle: 'bg-[#1a1208] text-amber-300/80 hover:bg-amber-950/80 hover:text-amber-50 border border-amber-500/30',
        askForm: 'bg-[#090603]/95 border border-amber-500/20',
        askIcon: 'text-amber-400',
        askInput: 'text-amber-50 placeholder-amber-200/40',
        askBtn: 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-stone-950 shadow-[0_0_12px_rgba(245,158,11,0.35)]',
        alphaModuleBtn: 'bg-[#1c1308] hover:bg-[#261a0a] border border-amber-500/35 text-amber-200 hover:border-amber-400',
        alphaArrow: 'text-amber-400',
        headerBg: 'border-amber-500/30 bg-gradient-to-r from-[#0c0804] via-[#150e06] to-[#080502]',
        bracket: 'border-amber-400/35',
        headerIconBox: 'bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-700 shadow-[0_0_18px_rgba(245,158,11,0.45)] border-amber-200/45 text-stone-950',
        headerIconColor: 'text-stone-950',
        headerTitle: 'text-amber-50 drop-shadow-[0_0_12px_rgba(245,158,11,0.4)]',
        noticeBox: 'bg-amber-950/90 border-amber-400 text-amber-100',
        noticeIcon: 'text-amber-400',
        noticeClose: 'text-amber-300 hover:text-white',
        tabBarBorder: 'border-amber-500/20',
        tabActive: 'bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-[0_0_12px_rgba(245,158,11,0.18)]',
        tabIdle: 'text-amber-200/70 hover:text-amber-50 hover:bg-[#1a1207] border border-transparent',
        card: 'border-amber-500/20 bg-[#110c06]/90 hover:border-amber-400/45 hover:bg-[#181108]',
        cardHighlight: 'border-amber-500/30 bg-gradient-to-br from-[#161007] via-[#221809] to-[#110c06] hover:border-amber-400/55',
        panel: 'border-amber-500/20 bg-[#110c06]/90',
        panelHover: 'border-amber-500/20 bg-[#110c06]/90 hover:border-amber-400/45',
        innerBox: 'bg-[#090603]/85 border border-amber-500/20',
        innerRow: 'bg-[#090603]/75 hover:bg-[#171007]',
        label: 'text-amber-200/70',
        titleText: 'text-amber-50',
        bodyText: 'text-amber-100/85',
        mutedText: 'text-amber-200/50',
        accent: 'text-amber-300',
        accentSoft: 'text-amber-400',
        pillBadge: 'bg-[#1d1409] text-amber-200',
        trackBg: 'bg-[#22180b]',
        barPrimary: 'bg-amber-500',
        barSecondary: 'bg-yellow-500',
        barGrad: 'bg-gradient-to-r from-amber-600 to-yellow-400',
        btnSecondary: 'border-amber-500/30 bg-[#1a1207] hover:bg-[#261a0a] text-amber-100',
        btnAccent: 'border-amber-500/40 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300',
        btnPrimary: 'bg-amber-500 hover:bg-amber-400 text-stone-950 shadow-amber-500/20',
        iconBadge: 'bg-amber-500/15 border-amber-500/35 text-amber-400',
        stepBadge: 'bg-amber-500/15 text-amber-400',
        filterActive: 'bg-[#22180b] text-amber-300 border border-amber-500/45',
        filterIdle: 'text-amber-200/65 hover:text-amber-100',
      };
    }
    // JARVIS Cyber HUD
    return {
      aside: 'bg-gradient-to-b from-[#020b1e] via-[#031535] to-[#020b1e] border border-slate-800/80',
      resizeHover: 'hover:bg-cyan-500/30 active:bg-cyan-500/50',
      resizeBar: 'bg-cyan-400/40 group-hover:bg-cyan-300',
      dividerBorder: 'border-cyan-500/20',
      alphaTitle: 'text-cyan-300',
      pingDot: 'bg-cyan-400',
      pingHalo: 'bg-cyan-500/35',
      coreDot: 'bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,1)] ring-cyan-200',
      subMuted: 'text-slate-400',
      autoLabel: 'text-cyan-400/70',
      presetActive: 'bg-cyan-500 text-slate-950 shadow-sm',
      presetIdle: 'bg-slate-900/80 text-cyan-300/80 hover:bg-cyan-950/80 hover:text-white border border-cyan-500/30',
      askForm: 'bg-slate-950/95',
      askIcon: 'text-cyan-400',
      askInput: 'text-white placeholder-slate-500',
      askBtn: 'bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 shadow-[0_0_12px_rgba(6,182,212,0.4)]',
      alphaModuleBtn: 'bg-indigo-950/70 hover:bg-indigo-900/90 border border-indigo-400/40 text-indigo-200 hover:border-cyan-400',
      alphaArrow: 'text-indigo-400',
      headerBg: 'border-slate-800/85 bg-gradient-to-r from-[#031122] via-[#020b18] to-[#020814]',
      bracket: 'border-blue-400/20',
      headerIconBox: 'bg-gradient-to-br from-cyan-500 via-indigo-600 to-cyan-700 shadow-[0_0_18px_rgba(6,182,212,0.5)] border-cyan-300/40 text-white',
      headerIconColor: 'text-cyan-100',
      headerTitle: 'text-white drop-shadow-[0_0_12px_rgba(6,182,212,0.5)]',
      noticeBox: 'bg-cyan-950/90 border-cyan-400 text-cyan-200',
      noticeIcon: 'text-cyan-400',
      noticeClose: 'text-cyan-400 hover:text-white',
      tabBarBorder: 'border-slate-800/70',
      tabActive: 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-[0_0_12px_rgba(34,211,238,0.2)]',
      tabIdle: 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent',
      card: 'border-slate-800/80 bg-slate-900/85 hover:border-cyan-500/35 hover:bg-slate-900',
      cardHighlight: 'border-cyan-500/25 bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 hover:border-cyan-400/45',
      panel: 'border-slate-800/85 bg-slate-900/85',
      panelHover: 'border-slate-800/85 bg-slate-900/85 hover:border-cyan-500/30',
      innerBox: 'bg-slate-950/75',
      innerRow: 'bg-slate-950/65 hover:bg-slate-950',
      label: 'text-slate-400',
      titleText: 'text-white',
      bodyText: 'text-slate-300',
      mutedText: 'text-slate-500',
      accent: 'text-cyan-300',
      accentSoft: 'text-cyan-400',
      pillBadge: 'bg-slate-800 text-slate-300',
      trackBg: 'bg-slate-800',
      barPrimary: 'bg-cyan-500',
      barSecondary: 'bg-indigo-500',
      barGrad: 'bg-gradient-to-r from-teal-500 to-cyan-500',
      btnSecondary: 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200',
      btnAccent: 'border-cyan-500/40 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300',
      btnPrimary: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-cyan-500/20',
      iconBadge: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
      stepBadge: 'bg-cyan-500/10 text-cyan-400',
      filterActive: 'bg-slate-800 text-cyan-300 border border-cyan-500/40',
      filterIdle: 'text-slate-400 hover:text-slate-200',
    };
  }, [isAzure, isViolet, isSolar, isCopper, isGolden]);

  useEffect(() => {
    const refreshModules = () => {
      setRealModules(getVisibleRealModules());
    };
    const unsubReg = m2AuthoritativeModuleRegistryService.subscribe(refreshModules);
    const unsubVis = m2VisibilityEngine.subscribe(refreshModules);
    return () => {
      unsubReg();
      unsubVis();
    };
  }, []);

  useEffect(() => {
    setDashboardSkin(m2ModuleSkinControllerService.getSkin('MOD-DASH'));
    const unsubSkin = m2ModuleSkinControllerService.subscribe((changedModuleId) => {
      const canonical = m2ModuleSkinControllerService.getCanonicalModuleId('MOD-DASH');
      if (!changedModuleId || changedModuleId === canonical || changedModuleId === 'MOD-DASH' || changedModuleId === 'dashboard') {
        setDashboardSkin(m2ModuleSkinControllerService.getSkin('MOD-DASH'));
      }
    });
    return unsubSkin;
  }, []);

  // Authoritative Dashboard Module Lifecycle & Version State (Objective B Modularization)
  const [dashboardMeta, setDashboardMeta] = useState(() =>
    m2DashboardModuleLifecycleService.getMetadata()
  );

  useEffect(() => {
    setDashboardMeta(m2DashboardModuleLifecycleService.getMetadata());
    const unsubLifecycle = m2DashboardModuleLifecycleService.subscribe(() => {
      setDashboardMeta(m2DashboardModuleLifecycleService.getMetadata());
    });
    return unsubLifecycle;
  }, []);

  // Quick Notification Banner helper
  const showNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 4500);
  };

  // Trigger Live Refresh
  const handleManualSync = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showNotice('Dashboard telemetry synchronized across all 16 Real Modules & 30 Registries.');
    }, 600);
  };

  // Toggle Freeze State (Global Lifecycle)
  const handleToggleFreeze = () => {
    const next = !isFrozen;
    setIsFrozen(next);
    const newAudit: DashboardAuditEntry = {
      id: `AUD-DASH-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      operator: 'OWNER_SUPER_ADMIN',
      action: next ? 'FREEZE' : 'UNFREEZE',
      details: next
        ? 'Dashboard Module configuration locked into immutable FROZEN state'
        : 'Dashboard Module unfrozen for administrative operations',
      severity: next ? 'WARNING' : 'INFO',
      verified: true,
    };
    setAuditLogs((prev) => [newAudit, ...prev]);
    showNotice(next ? 'Dashboard Module FROZEN: Configuration state locked.' : 'Dashboard Module UNFROZEN: Operations permitted.');
  };

  // Create Snapshot Pre-Operation
  const handleCreateSnapshot = () => {
    const snapId = `SNAP-DASH-V100-${Math.floor(100 + Math.random() * 900)}`;
    const newSnap: DashboardSnapshot = {
      id: snapId,
      version: '1.0.0',
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      checksum: `sha256:${Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
      status: 'VERIFIED',
      metricsSnapshot: `CPU ${metrics.cpuUsagePct}%, Mem ${metrics.memoryUsageMb}MB, DB ${metrics.activeDatabaseConnections} conn`,
      registryStateHash: `reg-hash:${Math.random().toString(36).substring(2, 12)}`,
      configurationHash: `cfg-hash:${Math.random().toString(36).substring(2, 12)}`,
      notes: 'Manual pre-flight snapshot created by Owner Super Admin',
    };
    setSnapshots((prev) => [newSnap, ...prev]);

    const newAudit: DashboardAuditEntry = {
      id: `AUD-DASH-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      operator: 'OWNER_SUPER_ADMIN',
      action: 'SNAPSHOT_CREATE',
      details: `Created pre-flight snapshot ${snapId} with verified checksum`,
      severity: 'SUCCESS',
      verified: true,
    };
    setAuditLogs((prev) => [newAudit, ...prev]);
    showNotice(`Snapshot ${snapId} successfully created and verified.`);
  };

  // Crash Recovery Simulation Workflow
  const handleTriggerRecovery = () => {
    setIsRecoveryActive(true);
    setRecoveryStep(1);
    setRecoveryLog(['Initiating Crash Recovery Protocol...', 'Step 1/4: Halting all active operations to prevent partial write...']);

    setTimeout(() => {
      setRecoveryStep(2);
      setRecoveryLog((prev) => [...prev, 'Step 2/4: Restoring last verified state from SNAP-DASH-V100-001...']);

      setTimeout(() => {
        setRecoveryStep(3);
        setRecoveryLog((prev) => [...prev, 'Step 3/4: Verifying cryptographic hashes & registry consistency...']);

        setTimeout(() => {
          setRecoveryStep(4);
          setRecoveryLog((prev) => [
            ...prev,
            'Step 4/4: Restarting Dashboard Module and completing platform health check.',
            'Recovery Succeeded: Dashboard Module V1.0.0 operational (Health: 100%).',
          ]);

          const recoveryAudit: DashboardAuditEntry = {
            id: `AUD-DASH-${Date.now()}`,
            timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
            operator: 'CRASH_RECOVERY_ENGINE',
            action: 'CRASH_RECOVERY',
            details: 'Executed 4-stage crash recovery: restored verified snapshot SNAP-DASH-V100-001',
            severity: 'CRITICAL',
            verified: true,
          };
          setAuditLogs((prev) => [recoveryAudit, ...prev]);

          setTimeout(() => {
            setIsRecoveryActive(false);
            setRecoveryStep(0);
            showNotice('Crash Recovery Completed: Dashboard Module restored to verified baseline.');
          }, 2500);
        }, 1000);
      }, 1000);
    }, 1000);
  };

  // Duplicate Dashboard Rejection Tester
  const handleValidateDuplicatePayload = () => {
    try {
      const parsed = JSON.parse(duplicateTestPayload);
      if (
        parsed.type === 'GLOBAL PLATFORM DASHBOARD' ||
        parsed.isGlobalDashboard === true ||
        (parsed.name && parsed.name.toLowerCase().includes('global dashboard'))
      ) {
        setDuplicateValidationResult(
          'REJECTED (DUPLICATE_GLOBAL_DASHBOARD_PROHIBITED): M2-AI-Master enforces exactly ONE Global Dashboard. The imported component cannot register as a global dashboard and has been demoted to a local module sub-view.'
        );
      } else {
        setDuplicateValidationResult(
          'ACCEPTED AS COMPONENT: Manifest does not claim global dashboard status. Registered as standard module sub-component.'
        );
      }
    } catch {
      setDuplicateValidationResult('INVALID_JSON: Failed to parse manifest JSON payload.');
    }
  };

  // Filtered Alerts
  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (alertSeverityFilter === 'ALL') return true;
      return a.severity === alertSeverityFilter;
    });
  }, [alerts, alertSeverityFilter]);

  // Filtered Modules
  const filteredModules = useMemo(() => {
    return realModules.filter((m) => {
      if (!moduleSearch) return true;
      return (
        m.name.toLowerCase().includes(moduleSearch.toLowerCase()) ||
        m.id.toLowerCase().includes(moduleSearch.toLowerCase()) ||
        (m.registry?.authoritativeTier || '').toLowerCase().includes(moduleSearch.toLowerCase()) ||
        m.description.toLowerCase().includes(moduleSearch.toLowerCase())
      );
    });
  }, [realModules, moduleSearch]);

  const completedSteps = (launcherSteps || []).filter((s) => s.status === 'completed').length;
  const primaryDb = (databaseConfigs || []).find((d) => d.isPrimary) || (databaseConfigs || [])[0];
  const totalSubModules = (adminModules || []).reduce((acc, m) => acc + (m.subModules?.length || 0), 0);

  return (
    <div className="w-full min-h-full lg:h-full lg:min-h-0 lg:max-h-full flex flex-col lg:flex-row gap-1.5 font-sans relative items-stretch lg:overflow-hidden">
      {/* ========================================================================= */}
      {/* LEFT COLUMN: M2-ALPHA AI PANEL & FULL AVATAR (FIXED ON LARGE SCREENS)     */}
      {/* ========================================================================= */}
      <aside
        id="m2-alpha-dashboard-sidebar"
        aria-label="M2-Alpha AI Command Center"
        style={{ width: `${alphaSidebarWidth}px` }}
        className={`w-full lg:w-auto shrink-0 self-start rounded-2xl p-1 sm:p-1.5 flex flex-col justify-between gap-1 relative z-20 min-h-0 lg:h-full lg:max-h-full overflow-hidden lg:sticky lg:top-2 transition-[width] duration-75 max-w-full ${skinTheme.aside}`}
      >
        {/* Interactive Desktop Drag Resize Handle */}
        <div
          data-testid="m2-alpha-resize-handle"
          onMouseDown={handleMouseDownResize}
          title="Drag to adjust Alpha AI width (saved automatically)"
          className={`hidden lg:flex absolute right-0 top-0 bottom-0 w-3 cursor-col-resize transition-colors z-40 items-center justify-center group select-none ${skinTheme.resizeHover}`}
        >
          <div className={`w-1 h-12 rounded-full transition-colors ${skinTheme.resizeBar}`} />
        </div>

        {/* Top Control Bar: Status Indicator & Role-Aware Controls */}
        <div className={`relative z-10 flex items-center justify-between pb-0.5 mb-0 border-b text-[10px] font-mono shrink-0 ${skinTheme.dividerBorder}`}>
          <div className={`flex items-center gap-2 font-bold ${skinTheme.alphaTitle}`}>
            <span className="relative flex h-3 w-3 items-center justify-center shrink-0">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-95 duration-1000 ${skinTheme.pingDot}`} />
              <span className={`absolute inline-flex h-4 w-4 rounded-full animate-pulse ${skinTheme.pingHalo}`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ring-1 ${skinTheme.coreDot}`} />
            </span>
            <span>ALPHA AI</span>
            {canViewDevControls ? (
              <span className={`font-normal ${skinTheme.subMuted}`}>({alphaSidebarWidth}px)</span>
            ) : (
              <span className={`font-normal tracking-wide ${skinTheme.autoLabel}`}>AUTONOMOUS</span>
            )}
          </div>

          {/* Quick Resizable Presets (Authorized Developer Mode Only) */}
          {canViewDevControls && (
            <div className="flex items-center gap-1">
              {[
                { label: 'S', width: 280 },
                { label: 'M', width: 330 },
                { label: 'L', width: 390 },
                { label: 'XL', width: 450 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => updateSidebarWidth(p.width)}
                  title={`Set Alpha width to ${p.width}px`}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold transition-all cursor-pointer ${
                    alphaSidebarWidth === p.width ? skinTheme.presetActive : skinTheme.presetIdle
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Center: Complete Full-Body Female Android Avatar */}
        <div className="relative z-10 flex-1 min-h-[240px] lg:min-h-0 flex flex-col items-center justify-center w-full max-w-full overflow-hidden py-0 my-0">
          <M2AlphaHolographicAvatar
            mode="dashboard-hero"
            autoFit={true}
            borderless={false}
            isInteracting={isAlphaInteracting || activeAssistantState !== 'IDLE'}
            isSpeaking={activeAssistantState === 'SPEAKING'}
            isListening={activeAssistantState === 'LISTENING'}
            isThinking={activeAssistantState === 'THINKING'}
            scale={1}
            showBottomVisualizer={false}
            showStatusBadge={false}
            showPlatform={false}
            className="w-full h-full flex-1 min-h-[240px] lg:min-h-0"
            onClick={() => {
              setIsAlphaInteracting(true);
              m2AlphaService.triggerStartupWelcome(true);
            }}
          />
        </div>

        {/* Alpha Nameplate directly below the avatar image (always visible without scrolling on large screens) */}
        <div
          data-testid="m2-alpha-avatar-nameplate"
          className={`relative z-10 shrink-0 flex items-center justify-between gap-2 px-2.5 py-1 rounded-xl border text-[11px] font-mono ${skinTheme.dividerBorder} bg-black/35 backdrop-blur-sm`}
        >
          <span className={`font-black tracking-wider uppercase truncate ${skinTheme.alphaTitle}`}>
            M2-ALPHA AI
          </span>
          <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide shrink-0 ${skinTheme.autoLabel}`}>
            <span className={`inline-block w-1.5 h-1.5 rounded-full ${skinTheme.pingDot}`} />
            {activeAssistantState === 'SPEAKING'
              ? 'SPEAKING'
              : activeAssistantState === 'LISTENING'
              ? 'LISTENING'
              : activeAssistantState === 'THINKING'
              ? 'THINKING'
              : 'ONLINE'}
          </span>
        </div>

        {/* Bottom Panel: Streamlined Alpha Interaction — ASK Form & Alpha Module Button */}
        <div className="relative z-10 shrink-0 pt-0 space-y-1">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const query = alphaQuery.trim() || 'Hello Alpha, give me a status update';
              setIsAlphaInteracting(true);
              m2AlphaService.askAlpha(query);
              setAlphaQuery('');
            }}
            className={`flex items-center gap-1.5 p-1 rounded-xl ${skinTheme.askForm}`}
          >
            <MessageSquare className={`w-3.5 h-3.5 ml-2 shrink-0 ${skinTheme.askIcon}`} />
            <input
              type="text"
              value={alphaQuery}
              onFocus={() => setIsAlphaInteracting(true)}
              onChange={(e) => setAlphaQuery(e.target.value)}
              placeholder={t('dash.askAlphaPlaceholder')}
              className={`w-full bg-transparent px-2 py-1.5 text-xs focus:outline-none font-sans ${skinTheme.askInput}`}
            />
            <button
              type="submit"
              className={`px-4 py-1.5 rounded-lg font-black text-xs uppercase tracking-wider transition-all cursor-pointer shrink-0 ${skinTheme.askBtn}`}
              id="dashboard-alpha-ask-btn"
              title="Ask Alpha"
            >
              {t('dash.askBtn')}
            </button>
          </form>

          {/* Alpha Module Button Moved to Bottom */}
          <button
            type="button"
            onClick={() => setActiveTab('m2-alpha')}
            className={`w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm ${skinTheme.alphaModuleBtn}`}
            title="Open M2-Alpha Full Center"
          >
            <span>{t('dash.alphaModule')}</span>
            <ArrowRight className={`w-3.5 h-3.5 ${skinTheme.alphaArrow}`} />
          </button>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* RIGHT COLUMN: SCROLLABLE DASHBOARD CONTENT WITH ACTIVE SKIN & MODULES     */}
      {/* ========================================================================= */}
      <main className="flex-1 min-w-0 lg:h-full lg:min-h-0 space-y-2.5 pb-4 pr-0 lg:pr-1 overflow-y-auto overflow-x-hidden custom-scrollbar">
        {/* ========================================================================= */}
        {/* 1. M2 GLOBAL DASHBOARD HEADER                                            */}
        {/* ========================================================================= */}
        <header
          className={`relative w-full rounded-2xl border p-2 sm:p-2.5 flex items-center justify-center min-h-[56px] overflow-hidden font-mono ${skinTheme.headerBg}`}
          aria-label="M2 Global Dashboard Header"
        >
          {/* Corner Brackets */}
          <div className={`absolute top-1.5 left-1.5 w-3 h-3 border-t border-l pointer-events-none ${skinTheme.bracket}`} />
          <div className={`absolute top-1.5 right-1.5 w-3 h-3 border-t border-r pointer-events-none ${skinTheme.bracket}`} />
          <div className={`absolute bottom-1.5 left-1.5 w-3 h-3 border-b border-l pointer-events-none ${skinTheme.bracket}`} />
          <div className={`absolute bottom-1.5 right-1.5 w-3 h-3 border-b border-r pointer-events-none ${skinTheme.bracket}`} />

          {/* Centered Title Area */}
          <div className="w-full flex items-center justify-center relative z-10 min-h-[40px]">
            <div className={`sm:absolute sm:left-0 w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border shrink-0 mr-2.5 sm:mr-0 ${skinTheme.headerIconBox}`}>
              <LayoutDashboard className={`w-5 h-5 ${skinTheme.headerIconColor}`} />
            </div>
            <h1 className={`text-base sm:text-lg font-black tracking-wider uppercase text-center sm:px-12 ${skinTheme.headerTitle}`}>
              {t('dash.title')}
            </h1>
          </div>
        </header>

        {/* Unified Tracking Ecosystem Reporting & Coordination Authority */}
        <M2TrackingEcosystemSyncPanel
          activeModule="DASHBOARD"
          onNavigateToTab={setActiveTab}
          compact
        />

        {/* Action Notice Alert */}
        {actionNotice && (
          <div className={`p-3 rounded-xl border text-xs font-mono flex items-center justify-between animate-fadeIn shadow-lg ${skinTheme.noticeBox}`}>
            <div className="flex items-center gap-2">
              <CheckCircle2 className={`h-4 w-4 shrink-0 ${skinTheme.noticeIcon}`} />
              <span>{actionNotice}</span>
            </div>
            <button onClick={() => setActionNotice(null)} className={`font-bold cursor-pointer ${skinTheme.noticeClose}`}>
              ✕
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 2. SUB-VIEW NAVIGATION BAR (DASHBOARD LIST)                              */}
        {/* ========================================================================= */}
        <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-2 ${skinTheme.tabBarBorder}`}>
          <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setCurrentSubTab('overview')}
            className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              currentSubTab === 'overview' ? skinTheme.tabActive : skinTheme.tabIdle
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>{t('dash.overview')}</span>
          </button>

          <button
            onClick={() => setCurrentSubTab('modules')}
            className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              currentSubTab === 'modules' ? skinTheme.tabActive : skinTheme.tabIdle
            }`}
            title={t('dash.allModules')}
          >
            <div className="flex items-center gap-1.5">
              <Boxes className={`h-4 w-4 ${skinTheme.accentSoft}`} />
            </div>
            <span>{t('dash.allModules')} ({realModules.length})</span>
          </button>

          <button
            onClick={() => setCurrentSubTab('operations')}
            className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              currentSubTab === 'operations' ? skinTheme.tabActive : skinTheme.tabIdle
            }`}
          >
            <Radio className="h-4 w-4" />
            <span>{t('dash.activeOps')} ({operations.length})</span>
          </button>

          <button
            onClick={() => setCurrentSubTab('alerts')}
            className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              currentSubTab === 'alerts' ? skinTheme.tabActive : skinTheme.tabIdle
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
            <span>{t('dash.errorsWarnings')} ({alerts.length})</span>
          </button>

          <button
            onClick={() => setCurrentSubTab('lifecycle')}
            className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              currentSubTab === 'lifecycle' ? skinTheme.tabActive : skinTheme.tabIdle
            }`}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t('dash.lifecycle')}</span>
          </button>

          <button
            onClick={() => setCurrentSubTab('history')}
            className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              currentSubTab === 'history' ? skinTheme.tabActive : skinTheme.tabIdle
            }`}
          >
            <History className="h-4 w-4" />
            <span>{t('dash.versionHistory')}</span>
          </button>

          <button
            onClick={() => setCurrentSubTab('audit')}
            className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              currentSubTab === 'audit' ? skinTheme.tabActive : skinTheme.tabIdle
            }`}
          >
            <Scale className="h-4 w-4" />
            <span>{t('dash.auditLedger')}</span>
          </button>
          </div>

          <M2ReportExportMenu
            filenameBase="m2-dashboard-report"
            onExported={(msg) => showNotice(msg)}
            buttonClassName={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${skinTheme.btnAccent}`}
            getPayload={() => ({
              title: 'M2-AI Master Platform Status & Modules Report',
              generatedAt: new Date().toISOString(),
              summary: {
                'Active Modules': realModules.length,
                'Applications': applications.length,
                'CPU Usage %': metrics.cpuUsagePct,
                'Memory Usage MB': metrics.memoryUsageMb,
                'Active DB Connections': metrics.activeDatabaseConnections,
                'Alerts Count': alerts.length,
              },
              rows: realModules.map((mod) => ({
                ID: mod.id,
                Name: mod.name,
                Group: mod.navigation?.navGroup || 'CORE',
                Status: mod.status,
                Version: mod.version,
                Route: mod.navigation?.targetTab || '',
              })),
            })}
          />
        </div>

      {/* ========================================================================= */}
      {/* 3. SUB-VIEW 1: MASTER DASHBOARD OVERVIEW (COMPACT STATUS CARDS)          */}
      {/* ========================================================================= */}
      {currentSubTab === 'overview' && (
        <div className="space-y-2.5">
          {/* Status Cards Grid — Normal Vertical Flow & Responsive Columns */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2 sm:gap-2.5 w-full">
            {/* Card 1: PLATFORM */}
            <div
              onClick={() => setCurrentSubTab('modules')}
              className={`min-w-0 cursor-pointer group rounded-xl border p-2.5 sm:p-3 transition-colors duration-75 ${skinTheme.card}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${skinTheme.label}`}>PLATFORM STATUS</span>
                <Server className={`h-4 w-4 group-hover:scale-110 transition-transform ${skinTheme.accentSoft}`} />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-xl font-black text-emerald-400 font-mono">ONLINE</span>
              </div>
            </div>

            {/* Card 2: ALL REAL MODULES */}
            <div
              onClick={() => setCurrentSubTab('modules')}
              className={`min-w-0 cursor-pointer group rounded-xl border p-2.5 sm:p-3 transition-colors duration-75 ${skinTheme.cardHighlight}`}
              title="All Real Modules"
            >
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-bold font-mono tracking-tight flex items-center gap-1.5 ${skinTheme.accent}`}>
                  <Boxes className={`h-3.5 w-3.5 group-hover:scale-110 transition-transform ${skinTheme.accentSoft}`} />
                  <span>ALL REAL MODULES</span>
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className={`text-xl font-black font-mono ${skinTheme.titleText}`}>{realModules.length} Active</span>
                <span className={`text-xs font-mono font-semibold group-hover:underline flex items-center gap-0.5 ${skinTheme.accentSoft}`}>
                  <span>View All</span>
                  <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </div>

            {/* Card 3: APPLICATIONS */}
            <div
              onClick={() => setActiveTab('apps')}
              className={`min-w-0 cursor-pointer group rounded-xl border p-2.5 sm:p-3 transition-colors duration-75 ${skinTheme.card}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${skinTheme.label}`}>APPLICATIONS</span>
                <AppWindow className={`h-4 w-4 group-hover:scale-110 transition-transform ${skinTheme.accent}`} />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className={`text-xl font-black font-mono ${skinTheme.titleText}`}>{applications.length} Targets</span>
              </div>
            </div>

            {/* Card 4: AI PLATFORM & API-OS */}
            <div
              onClick={() => setActiveTab('ai-console')}
              className={`min-w-0 cursor-pointer group rounded-xl border p-2.5 sm:p-3 transition-colors duration-75 ${skinTheme.card}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${skinTheme.label}`}>ENTERPRISE AI & API-OS</span>
                <Sparkles className={`h-4 w-4 group-hover:scale-110 transition-transform ${skinTheme.accentSoft}`} />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className={`text-xl font-black font-mono ${skinTheme.accent}`}>ONLINE</span>
              </div>
            </div>

            {/* Card 5: M2 CYBERSECURITY */}
            <div
              onClick={() => setActiveTab('m2-cybersecurity')}
              className={`min-w-0 cursor-pointer group rounded-xl border p-2.5 sm:p-3 transition-colors duration-75 ${skinTheme.card}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${skinTheme.label}`}>M2 CYBERSECURITY</span>
                <ShieldCheck className="h-4 w-4 text-emerald-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-xl font-black text-emerald-400 font-mono">ARMED & SECURE</span>
              </div>
            </div>

            {/* Card 6: HEALTH */}
            <div
              onClick={() => setCurrentSubTab('operations')}
              className={`min-w-0 cursor-pointer group rounded-xl border p-2.5 sm:p-3 transition-colors duration-75 ${skinTheme.card}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${skinTheme.label}`}>OVERALL HEALTH</span>
                <Activity className="h-4 w-4 text-teal-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-xl font-black text-teal-300 font-mono">HEALTHY</span>
              </div>
            </div>

            {/* Card 7: BACKUP */}
            <div
              onClick={() => setActiveTab('backup-recovery')}
              className={`min-w-0 cursor-pointer group rounded-xl border p-2.5 sm:p-3 transition-colors duration-75 ${skinTheme.card}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${skinTheme.label}`}>BACKUP STATUS</span>
                <RotateCcw className={`h-4 w-4 group-hover:scale-110 transition-transform ${skinTheme.accentSoft}`} />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className={`text-xl font-black font-mono ${skinTheme.accent}`}>CURRENT</span>
              </div>
            </div>

            {/* Card 8: SNAPSHOTS */}
            <div
              onClick={() => setCurrentSubTab('lifecycle')}
              className={`min-w-0 cursor-pointer group rounded-xl border p-2.5 sm:p-3 transition-colors duration-75 ${skinTheme.card}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${skinTheme.label}`}>SNAPSHOTS</span>
                <GitCommit className={`h-4 w-4 group-hover:scale-110 transition-transform ${skinTheme.accent}`} />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className={`text-xl font-black font-mono ${skinTheme.accent}`}>READY</span>
              </div>
            </div>

            {/* Card 9: UPDATES */}
            <div
              onClick={() => setActiveTab('update-center')}
              className={`min-w-0 cursor-pointer group rounded-xl border p-2.5 sm:p-3 transition-colors duration-75 ${skinTheme.card}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${skinTheme.label}`}>UPDATE SYSTEM</span>
                <Package className={`h-4 w-4 group-hover:scale-110 transition-transform ${skinTheme.accentSoft}`} />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className={`text-xl font-black font-mono ${skinTheme.accent}`}>AVAILABLE</span>
              </div>
            </div>

            {/* Card 10: ERRORS */}
            <div
              onClick={() => setCurrentSubTab('alerts')}
              className={`min-w-0 cursor-pointer group rounded-xl border p-2.5 sm:p-3 transition-colors duration-75 ${skinTheme.card}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${skinTheme.label}`}>CRITICAL ERRORS</span>
                <AlertOctagon className="h-4 w-4 text-emerald-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-xl font-black text-emerald-400 font-mono">0 ACTIVE</span>
              </div>
            </div>

            {/* Card 11: WARNINGS */}
            <div
              onClick={() => setCurrentSubTab('alerts')}
              className={`min-w-0 cursor-pointer group rounded-xl border p-2.5 sm:p-3 transition-colors duration-75 ${skinTheme.card}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${skinTheme.label}`}>ACTIVE WARNINGS</span>
                <AlertTriangle className="h-4 w-4 text-amber-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-xl font-black text-amber-400 font-mono">{alerts.length} ADVISORIES</span>
              </div>
            </div>

            {/* Card 12: ACTIVE OPERATIONS */}
            <div
              onClick={() => setCurrentSubTab('operations')}
              className={`min-w-0 cursor-pointer group rounded-xl border p-2.5 sm:p-3 transition-colors duration-75 ${skinTheme.card}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${skinTheme.label}`}>ACTIVE OPERATIONS</span>
                <Radio className="h-4 w-4 text-teal-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-xl font-black text-teal-300 font-mono">{operations.length} DAEMONS</span>
              </div>
            </div>

            {/* Card 13: CHILD TRACKING CONNECTION STATUS */}
            <div
              onClick={() => setActiveTab('m2-module')}
              className={`min-w-0 cursor-pointer group rounded-xl border p-2.5 sm:p-3 transition-colors duration-75 ${skinTheme.card}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${skinTheme.label}`}>TRACKING CONNECTION</span>
                <Network className={`h-4 w-4 group-hover:scale-110 transition-transform ${skinTheme.accentSoft}`} />
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <span
                  className={`text-xl font-black font-mono ${
                    trackingConnectionSummary.connectedCount > 0 ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {trackingConnectionSummary.connectedCount > 0 ? 'CONNECTED' : 'DISCONNECTED'}
                </span>
                <span className={`text-[11px] font-mono ${skinTheme.subMuted}`}>
                  {trackingConnectionSummary.connectedCount}/{trackingConnectionSummary.totalApps}
                </span>
              </div>
            </div>
          </div>

          {/* Child Tracking Connection Status Summary (Details Collapsed by Default) */}
          <div id="dashboard-tracking-connection-status" className={`rounded-xl border p-3 space-y-2.5 ${skinTheme.panel}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Network className={`h-4 w-4 shrink-0 ${skinTheme.accentSoft}`} />
                <h2 className={`text-sm font-semibold truncate ${skinTheme.titleText}`}>
                  Child Tracking Connection Status
                </h2>
                <span
                  className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold shrink-0 ${
                    trackingConnectionSummary.connectedCount > 0
                      ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300'
                      : 'border-amber-500/40 bg-amber-950/50 text-amber-300'
                  }`}
                >
                  {trackingConnectionSummary.connectedCount > 0
                    ? `${trackingConnectionSummary.connectedCount} CONNECTED`
                    : 'DISCONNECTED'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono shrink-0">
                <span className={skinTheme.label}>
                  Apps: <strong className={skinTheme.titleText}>{trackingConnectionSummary.totalApps}</strong>
                </span>
                <span className="text-emerald-400">
                  Connected: <strong>{trackingConnectionSummary.connectedCount}</strong>
                </span>
                <span className="text-amber-400">
                  Disconnected: <strong>{trackingConnectionSummary.disconnectedCount}</strong>
                </span>
                <button
                  type="button"
                  aria-expanded={showTrackingAppsDetail}
                  onClick={() => setShowTrackingAppsDetail((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${skinTheme.btnSecondary}`}
                >
                  {showTrackingAppsDetail ? (
                    <ChevronDown className={`h-3 w-3 ${skinTheme.accentSoft}`} />
                  ) : (
                    <ChevronRight className={`h-3 w-3 ${skinTheme.accentSoft}`} />
                  )}
                  <span>{showTrackingAppsDetail ? 'Hide Apps' : 'Details'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('m2-module')}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${skinTheme.btnAccent}`}
                >
                  <span>Manage Apps</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>

            {showTrackingAppsDetail && (
              <div className={`pt-2.5 border-t ${skinTheme.dividerBorder}`}>
                {trackingConnectionSummary.apps.length === 0 ? (
                  <div className={`text-xs py-1.5 font-mono ${skinTheme.subMuted}`}>
                    No Child Apps registered yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                    {trackingConnectionSummary.apps.map((app) => {
                      const isConnected = app.connectionStatus === 'CONNECTED';
                      return (
                        <div
                          key={app.appRegistrationId}
                          className={`rounded-lg px-3 py-2 flex items-center justify-between gap-2 text-xs ${skinTheme.innerBox}`}
                        >
                          <div className="min-w-0">
                            <div className={`font-semibold truncate ${skinTheme.titleText}`}>{app.appName}</div>
                            <div className={`text-[11px] font-mono truncate ${skinTheme.subMuted}`}>
                              {app.appRegistrationId} · {app.platform} v{app.appVersion}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span
                              className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold ${
                                isConnected
                                  ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300'
                                  : 'border-rose-500/40 bg-rose-950/50 text-rose-300'
                              }`}
                            >
                              {app.connectionStatus}
                            </span>
                            <span className={`text-[10px] font-mono ${skinTheme.mutedText}`}>
                              {app.lastSyncedAt
                                ? app.lastSyncedAt.replace('T', ' ').slice(0, 19)
                                : 'Never synced'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Platform Operational Telemetry & Launcher Status Dual-Column */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
            {/* Startup Launcher Flow Summary (2 cols) */}
            <div className={`lg:col-span-2 rounded-xl border p-3 space-y-2.5 ${skinTheme.panel}`}>
              <div className={`flex items-center justify-between border-b pb-2 ${skinTheme.dividerBorder}`}>
                <div className="flex items-center gap-2">
                  <Terminal className={`h-4 w-4 ${skinTheme.accentSoft}`} />
                  <h2 className={`font-semibold text-sm ${skinTheme.titleText}`}>Launcher Startup Sequence (12 Steps)</h2>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                    {completedSteps} / {launcherSteps.length} Complete
                  </span>
                  {onRestartLauncher && (
                    <button
                      onClick={onRestartLauncher}
                      className={`text-xs font-medium flex items-center gap-1 cursor-pointer ${skinTheme.accentSoft}`}
                    >
                      <RefreshCw className="h-3 w-3" /> Re-trigger Boot
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {launcherSteps.map((s) => (
                  <div
                    key={s.id}
                    className={`flex items-center gap-2.5 rounded-lg p-2.5 transition-colors duration-75 ${skinTheme.innerRow}`}
                  >
                    <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded text-[10px] font-bold font-mono ${skinTheme.stepBadge}`}>
                      {s.stepNumber}
                    </div>
                    <div className="truncate flex-1">
                      <div className={`font-medium truncate ${skinTheme.titleText}`}>{s.title}</div>
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 ml-auto" />
                  </div>
                ))}
              </div>
            </div>

            {/* System Runtime Diagnostics & DB Summary (1 col) */}
            <div className={`rounded-xl border p-3 space-y-2.5 ${skinTheme.panel}`}>
              <div className={`flex items-center justify-between border-b pb-2 ${skinTheme.dividerBorder}`}>
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-emerald-400" />
                  <h2 className={`font-semibold text-sm ${skinTheme.titleText}`}>System Health & Resources</h2>
                </div>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-400 border border-emerald-500/30">
                  HEALTHY
                </span>
              </div>

              <div className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <div className={`flex justify-between ${skinTheme.label}`}>
                    <span>CPU Core Utilization</span>
                    <span className={`font-mono ${skinTheme.titleText}`}>{metrics.cpuUsagePct}%</span>
                  </div>
                  <div className={`h-1.5 w-full rounded-full overflow-hidden ${skinTheme.trackBg}`}>
                    <div
                      className={`h-full rounded-full ${skinTheme.barPrimary}`}
                      style={{ width: `${Math.min(100, metrics.cpuUsagePct * 5)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className={`flex justify-between ${skinTheme.label}`}>
                    <span>Memory Footprint</span>
                    <span className={`font-mono ${skinTheme.titleText}`}>
                      {metrics.memoryUsageMb} MB / {metrics.totalMemoryMb} MB
                    </span>
                  </div>
                  <div className={`h-1.5 w-full rounded-full overflow-hidden ${skinTheme.trackBg}`}>
                    <div
                      className={`h-full rounded-full ${skinTheme.barSecondary}`}
                      style={{ width: `${(metrics.memoryUsageMb / metrics.totalMemoryMb) * 100}%` }}
                    />
                  </div>
                </div>

                <div className={`pt-2 border-t space-y-2 font-mono text-[11px] ${skinTheme.dividerBorder}`}>
                  <div className={`flex justify-between ${skinTheme.label}`}>
                    <span>Runtime Build:</span>
                    <span className={skinTheme.titleText}>Production (Verified)</span>
                  </div>
                  <div className={`flex justify-between ${skinTheme.label}`}>
                    <span>Active DB Connections:</span>
                    <span className={skinTheme.titleText}>{metrics.activeDatabaseConnections} (Primary: {primaryDb?.provider})</span>
                  </div>
                  <div className={`flex justify-between ${skinTheme.label}`}>
                    <span>API Gateway Latency:</span>
                    <span className="text-emerald-400 font-bold">1.2 ms</span>
                  </div>
                  <div className={`flex justify-between ${skinTheme.label}`}>
                    <span>Last Snapshot Backup:</span>
                    <span className={skinTheme.titleText}>{metrics.lastBackupAt}</span>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('database')}
                  className={`w-full mt-2 py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${skinTheme.btnSecondary}`}
                >
                  <Database className={`h-3.5 w-3.5 ${skinTheme.accentSoft}`} />
                  <span>Open Database Management</span>
                </button>
              </div>
            </div>
          </div>

          {/* System AI Monitoring — Dashboard Status Only */}
          <div className="w-full pt-2">
            <SystemAiMonitoring onNavigateToTab={setActiveTab} />
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. SUB-VIEW 2: ALL REAL MODULES (M2 MASTER → DASHBOARD → NAVIGATION BAR → ALL REAL MODULES) */}
      {/* ========================================================================= */}
      {currentSubTab === 'modules' && (
        <M2AuthoritativeModuleErrorBoundary
          moduleId="MOD-M2-DASHBOARD-ALL-MODULES"
          moduleName="All Real Modules (Authoritative View)"
          activeTab="dashboard"
          onNavigateToDashboard={() => setCurrentSubTab('overview')}
        >
          <AllRealModulesAuthoritativeView setActiveTab={setActiveTab} />
        </M2AuthoritativeModuleErrorBoundary>
      )}

      {/* ========================================================================= */}
      {/* 5. SUB-VIEW 3: PROTECTED FOUNDATIONS (BACKGROUND UNDERGROUND DAEMONS)      */}
      {/* ========================================================================= */}
      {currentSubTab === 'foundations' && (
        <div className={`rounded-2xl border p-5 sm:p-6 text-center space-y-4 ${skinTheme.panel}`}>
          <div className={`mx-auto w-12 h-12 rounded-xl border flex items-center justify-center ${skinTheme.iconBadge}`}>
            <Shield className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className={`text-base font-bold font-mono ${skinTheme.titleText}`}>
              UNDERGROUND BACKGROUND PROCESSES ACTIVE
            </h3>
          </div>
          <button
            onClick={() => setCurrentSubTab('overview')}
            className={`px-4 py-2 rounded-xl font-bold text-xs font-mono transition-all cursor-pointer inline-flex items-center gap-1.5 ${skinTheme.btnPrimary}`}
          >
            <span>Return to Dashboard Overview</span>
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. SUB-VIEW 4: ACTIVE OPERATIONS MONITOR                                 */}
      {/* ========================================================================= */}
      {currentSubTab === 'operations' && (
        <div className="space-y-4">
          <div className={`flex items-center justify-between border-b pb-3 ${skinTheme.dividerBorder}`}>
            <div>
              <h2 className={`text-base font-bold flex items-center gap-2 ${skinTheme.titleText}`}>
                <Radio className={`h-4 w-4 animate-pulse ${skinTheme.accentSoft}`} />
                <span>Active Platform Operations & Live Daemons</span>
              </h2>
            </div>
            <span className="rounded-full bg-teal-500/10 px-3 py-1 text-xs font-mono text-teal-300 border border-teal-500/30">
              {operations.length} ACTIVE PROCESSES
            </span>
          </div>

          <div className="space-y-3">
            {operations.map((op) => (
              <div
                key={op.id}
                className={`rounded-xl border p-3.5 sm:p-4 space-y-3 transition-colors duration-75 ${skinTheme.panelHover}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className={`font-mono text-xs font-bold ${skinTheme.accentSoft}`}>{op.id}</span>
                    <span className={`font-semibold text-xs ${skinTheme.titleText}`}>{op.operation}</span>
                    <span className={`rounded px-2 py-0.5 text-[10px] font-mono ${skinTheme.pillBadge}`}>
                      {op.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`text-[11px] font-mono flex items-center gap-1 ${skinTheme.subMuted}`}>
                      <Clock className="h-3 w-3" /> {op.startTime}
                    </span>
                    <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-400 border border-emerald-500/20">
                      {op.status}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className={`flex justify-between text-xs ${skinTheme.label}`}>
                    <span className="truncate">{op.currentStep}</span>
                    <span className={`font-mono shrink-0 ml-2 ${skinTheme.titleText}`}>{op.progress}%</span>
                  </div>
                  <div className={`h-2 w-full rounded-full overflow-hidden ${skinTheme.trackBg}`}>
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${skinTheme.barGrad}`}
                      style={{ width: `${op.progress}%` }}
                    />
                  </div>
                </div>

                <div className={`flex items-center justify-between pt-2 border-t text-xs ${skinTheme.dividerBorder}`}>
                  <span className={`font-mono text-[11px] ${skinTheme.mutedText}`}>Component: {op.component}</span>
                  <button
                    onClick={() => setActiveTab(op.targetTab)}
                    className={`font-medium flex items-center gap-1 cursor-pointer ${skinTheme.accentSoft}`}
                  >
                    <span>Open Responsible Module</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. SUB-VIEW 5: ERRORS & WARNINGS WITH DIRECT DRILL-DOWN                   */}
      {/* ========================================================================= */}
      {currentSubTab === 'alerts' && (
        <div className="space-y-4">
          <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3 ${skinTheme.dividerBorder}`}>
            <div>
              <h2 className={`text-base font-bold flex items-center gap-2 ${skinTheme.titleText}`}>
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                <span>Errors, Warnings & Diagnostic Alerts</span>
              </h2>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              {(['ALL', 'CRITICAL', 'ERROR', 'WARNING', 'INFO'] as const).map((sev) => (
                <button
                  key={sev}
                  onClick={() => setAlertSeverityFilter(sev)}
                  className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold transition-all cursor-pointer ${
                    alertSeverityFilter === sev ? skinTheme.filterActive : skinTheme.filterIdle
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredAlerts.length === 0 ? (
              <div className={`p-6 text-center rounded-xl border text-xs font-mono ${skinTheme.panel} ${skinTheme.subMuted}`}>
                No active diagnostic alerts matching filter criteria.
              </div>
            ) : (
              filteredAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`rounded-xl border p-3.5 sm:p-4 space-y-3 transition-colors duration-75 ${skinTheme.panelHover}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-mono font-bold ${
                          alert.severity === 'CRITICAL'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                            : alert.severity === 'ERROR'
                            ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                            : alert.severity === 'WARNING'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : skinTheme.btnAccent
                        }`}
                      >
                        {alert.severity}
                      </span>
                      <span className={`font-semibold text-xs ${skinTheme.titleText}`}>{alert.component}</span>
                    </div>

                    <div className={`flex items-center gap-2 text-[11px] font-mono ${skinTheme.subMuted}`}>
                      <Clock className="h-3 w-3" />
                      <span>{alert.time}</span>
                    </div>
                  </div>

                  <p className={`text-xs leading-relaxed ${skinTheme.bodyText}`}>{alert.shortDescription}</p>

                  <div className={`pt-2 border-t flex items-center justify-between text-xs ${skinTheme.dividerBorder}`}>
                    <span className={`font-mono text-[11px] ${skinTheme.mutedText}`}>Status: {alert.status}</span>
                    <button
                      onClick={() => setActiveTab(alert.responsibleTab)}
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-bold transition-all cursor-pointer ${skinTheme.btnAccent}`}
                    >
                      <span>{alert.resolutionAction}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. SUB-VIEW 6: LIFECYCLE, SNAPSHOT PROTECTION & CRASH RECOVERY            */}
      {/* ========================================================================= */}
      {currentSubTab === 'lifecycle' && (
        <div className="space-y-6">
          <div className={`border-b pb-3 ${skinTheme.dividerBorder}`}>
            <h2 className={`text-base font-bold flex items-center gap-2 ${skinTheme.titleText}`}>
              <RotateCcw className={`h-4 w-4 ${skinTheme.accentSoft}`} />
              <span>Dashboard Module Lifecycle & Automatic Snapshot Protection</span>
            </h2>
          </div>

          {/* Action Button Strip */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleCreateSnapshot}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer shadow-md ${skinTheme.btnPrimary}`}
            >
              <GitCommit className="h-3.5 w-3.5" />
              <span>Create Verified Snapshot</span>
            </button>

            <button
              onClick={handleToggleFreeze}
              className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                isFrozen
                  ? 'border-amber-500/50 bg-amber-950/60 text-amber-200 hover:bg-amber-900/60'
                  : skinTheme.btnSecondary
              }`}
            >
              {isFrozen ? <Lock className="h-3.5 w-3.5 text-amber-400" /> : <Unlock className="h-3.5 w-3.5" />}
              <span>{isFrozen ? 'UNFREEZE MODULE' : 'FREEZE MODULE'}</span>
            </button>

            <button
              onClick={handleTriggerRecovery}
              disabled={isRecoveryActive}
              className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 hover:bg-rose-950/60 text-rose-300 px-4 py-2 text-xs font-bold transition-all cursor-pointer"
            >
              <Wrench className="h-3.5 w-3.5 text-rose-400" />
              <span>{isRecoveryActive ? 'Running Recovery...' : 'Simulate Crash Recovery'}</span>
            </button>
          </div>

          {/* Crash Recovery Workflow Display */}
          {isRecoveryActive && (
            <div className="rounded-xl border border-rose-500/50 bg-[#090603] p-5 space-y-4 animate-fadeIn">
              <div className={`flex items-center justify-between border-b pb-3 ${skinTheme.dividerBorder}`}>
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-rose-400 animate-spin" />
                  <h3 className="font-bold text-rose-300 text-xs font-mono">AUTOMATED CRASH RECOVERY IN PROGRESS</h3>
                </div>
                <span className="text-xs font-mono text-rose-400 font-bold">STAGE {recoveryStep} / 4</span>
              </div>

              <div className="space-y-1 font-mono text-xs text-slate-300 bg-slate-900/90 p-3 rounded-lg border border-slate-800 max-h-40 overflow-y-auto">
                {recoveryLog.map((line, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-slate-500">&gt;</span>
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Snapshots Table */}
          <div className="space-y-3">
            <h3 className={`text-xs font-bold uppercase tracking-wider font-mono ${skinTheme.accent}`}>
              Verified Snapshot Chain ({snapshots.length})
            </h3>
            <div className="space-y-2.5">
              {snapshots.map((snap) => (
                <div
                  key={snap.id}
                  className={`rounded-xl border p-3.5 sm:p-4 space-y-2 transition-colors duration-75 text-xs ${skinTheme.panelHover}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`font-mono font-bold ${skinTheme.accent}`}>{snap.id}</span>
                      <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-400 border border-emerald-500/20">
                        {snap.status}
                      </span>
                    </div>
                    <span className={`text-[11px] font-mono ${skinTheme.subMuted}`}>{snap.timestamp}</span>
                  </div>

                  <p className={skinTheme.bodyText}>{snap.notes}</p>
                  <div className={`pt-2 border-t font-mono text-[10px] break-all ${skinTheme.dividerBorder} ${skinTheme.mutedText}`}>
                    Checksum: {snap.checksum}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 9. SUB-VIEW 7: VERSION HISTORY & ROLLBACK MATRIX                         */}
      {/* ========================================================================= */}
      {currentSubTab === 'history' && (
        <div className="space-y-4">
          <div className={`border-b pb-3 ${skinTheme.dividerBorder}`}>
            <h2 className={`text-base font-bold flex items-center gap-2 ${skinTheme.titleText}`}>
              <History className={`h-4 w-4 ${skinTheme.accentSoft}`} />
              <span>Module Governance & Lifecycle</span>
            </h2>
          </div>

          <div className={`rounded-xl border p-5 sm:p-6 text-center space-y-4 max-w-xl mx-auto ${skinTheme.panel}`}>
            <div className={`h-12 w-12 rounded-xl border flex items-center justify-center mx-auto ${skinTheme.iconBadge}`}>
              <Sliders className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className={`text-sm font-bold ${skinTheme.titleText}`}>System Version Governance Active</h3>
            </div>
            <div>
              <button
                onClick={() => setActiveTab('advanced-system')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all ${skinTheme.btnAccent}`}
              >
                <span>Open Advanced System Settings</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 10. SUB-VIEW 8: DASHBOARD AUDIT LEDGER                                   */}
      {/* ========================================================================= */}
      {currentSubTab === 'audit' && (
        <div className="space-y-4">
          <div className={`border-b pb-3 ${skinTheme.dividerBorder}`}>
            <h2 className={`text-base font-bold flex items-center gap-2 ${skinTheme.titleText}`}>
              <Scale className={`h-4 w-4 ${skinTheme.accentSoft}`} />
              <span>Dashboard Module Audit Ledger (Chronological Records)</span>
            </h2>
          </div>

          <div className="space-y-2.5">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className={`rounded-xl border p-3.5 space-y-1.5 text-xs transition-colors duration-75 ${skinTheme.panelHover}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`font-mono font-bold ${skinTheme.accentSoft}`}>{log.id}</span>
                    <span className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10px] ${skinTheme.pillBadge}`}>
                      {log.action}
                    </span>
                    <span className={`text-[11px] font-mono ${skinTheme.subMuted}`}>By: {log.operator}</span>
                  </div>
                  <span className={`text-[11px] font-mono ${skinTheme.mutedText}`}>{log.timestamp}</span>
                </div>
                <p className={skinTheme.bodyText}>{log.details}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      </main>
    </div>
  );
};
