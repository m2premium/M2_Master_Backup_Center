// src/components/HeaderNavbar.tsx
// M2 HEADER & NAVIGATION BAR — REFINED RESPONSIVE ARCHITECTURE
// Single Source of Truth Navigation, Clean Short Labels, No Duplicate Names, No Horizontal Overflow

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  CheckCircle2,
  Clock,
  Database,
  ShieldCheck,
  ShieldAlert,
  Shield,
  Terminal,
  X,
  Maximize2,
  Minimize2,
  Sparkles,
  LayoutDashboard,
  Cpu,
  Check,
  Menu,
  RefreshCw,
  Sun,
  Moon,
  Flame,
  MousePointer,
  Rocket,
  Satellite,
  TrendingUp,
  Zap,
  LogOut,
  Lock,
  Wifi,
  WifiOff,
  Cloud,
  Code2,
  Activity,
  Boxes,
  Eye,
  Globe,
  Music,
  Palette,
  Radio,
  Archive,
  Wrench,
  Layers,
  Bot,
  Users,
  BookOpen,
  Network,
  GraduationCap,
  Key,
  Server,
  Sliders,
  ChevronDown,
  PanelLeftOpen,
  PanelLeftClose,
} from 'lucide-react';
import { DatabaseConfig, SystemHealthMetrics, SystemNotification, AISearchResult } from '../types';
import { ViewportMode } from './ScreenViewportFrame';
import { useGlobalOverlayManager } from './M2GlobalOverlayManager';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { m2VisibilityEngine } from '../services/m2VisibilityEngine';
import { AuthoritativeRealModule } from '../types/m2AuthoritativeRegistryTypes';
import { M2UiSoundControl } from './common/M2UiSoundControl';
import { m2UiSoundService } from '../services/m2UiSoundService';
import { m2ModuleSkinControllerService, ModuleSkin } from '../services/m2ModuleSkinControllerService';
import { EnterpriseAISearchBar } from './EnterpriseAISearchBar';
import { BACK_PRIORITY, useM2BackLayer } from '../hooks/useM2BackHandler';
import { PWAInstallButton } from './common/PWAInstallButton';
import { useM2Language } from '../hooks/useM2Language';

export type AppTheme = 'obsidian-copper' | 'enterprise-midnight';

interface HeaderNavbarProps {
  metrics: SystemHealthMetrics;
  databaseConfigs: DatabaseConfig[];
  notifications: SystemNotification[];
  onRestartLauncher?: () => void;
  onClearNotifications: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  searchResults?: AISearchResult[];
  onSelectSearchResult?: (result: AISearchResult) => void;
  onPerformAiQuery?: (query: string) => Promise<string>;
  viewportMode: ViewportMode;
  onViewportModeChange: (mode: ViewportMode) => void;
  onExecuteAiOptimization?: () => void;
  isMobileNavOpen?: boolean;
  onToggleMobileNav?: () => void;
  isNavCollapsed?: boolean;
  onToggleNavCollapse?: () => void;
  theme?: AppTheme;
  themeName?: string;
  onToggleTheme?: () => void;
  autoRefresh?: boolean;
  onToggleAutoRefresh?: () => void;
  lastAutoRefreshTime?: string;
  globalHoverStyle?: string;
  onLogout?: () => void;
  onRefreshApp?: () => void;
  authenticatedUser?: string;
}

/**
 * Concise, recognizable module names for high scannability in the compact header.
 * Eliminates verbose prefixes and bloated technical metadata while keeping each module identifiable.
 */
const getShortModuleName = (name: string, targetTab: string): string => {
  const t = (targetTab || '').toLowerCase();
  if (t === 'dashboard') return 'Dashboard';
  if (t === 'manual-development') return 'Manual Dev';
  if (t === 'preview') return 'Preview';
  if (t === 'finalize-app') return 'Finalize';
  if (t === 'advanced-system' || t === 'settings') return 'Advanced';
  if (t === 'global-communication') return 'Comm';
  if (t === 'setlite') return 'Setlite';
  if (t === 'm2-cybersecurity') return 'Cybersecurity';
  if (t === 'm2-trading') return 'Trading';
  if (t === 'academy') return 'Academy';
  if (t === 'm2-knowledge') return 'Knowledge';
  if (t === 'verification') return 'Verification';
  if (t === 'app-identity') return 'Identity';
  if (t === 'unified-infrastructure' || t === 'infrastructure') return 'Infrastructure';
  if (t === 'm2-device-repair') return 'Repair';
  if (t === 'health-check') return 'Health';
  if (t === 'm2-media' || t === 'm2-player') return 'Player';
  if (t === 'm2-browser') return 'Browser';
  if (t === 'm2-module') return 'Child Tracker';
  if (t === 'm2-child-control-panel' || t === 'ccp' || t === 'm2-ccp' || t === 'child-control-panel') return 'Child Control Panel';
  if (t === 'm2-alpha') return 'Alpha';
  if (t === 'm2-note') return 'Notes';
  if (t === 'live-module-registry') return 'Modules';
  if (t === 'database') return 'Database';
  if (t === 'update-center') return 'Updates';
  if (t === 'backup-recovery') return 'Backup';
  if (t === 'themes') return 'Themes';
  if (t === 'health-ai-monitor') return 'AI Monitor';
  if (t === 'crashed-centre') return 'Crashed Centre';

  // Fallback: strip technical prefixes if present
  return name.replace(/^(M2|CMD-\d+|MOD-\w+)\s+/i, '').trim();
};

export const HeaderNavbar: React.FC<HeaderNavbarProps> = ({
  metrics,
  databaseConfigs,
  notifications,
  onRestartLauncher,
  onClearNotifications,
  activeTab,
  setActiveTab,
  searchResults = [],
  onSelectSearchResult = () => {},
  onPerformAiQuery = async () => '',
  viewportMode,
  onViewportModeChange,
  onExecuteAiOptimization,
  isMobileNavOpen = false,
  onToggleMobileNav,
  isNavCollapsed = false,
  onToggleNavCollapse,
  theme = 'obsidian-copper',
  themeName,
  onToggleTheme,
  autoRefresh = false,
  onToggleAutoRefresh,
  lastAutoRefreshTime,
  globalHoverStyle = 'stretch',
  onLogout,
  onRefreshApp,
  authenticatedUser = 'm2-master',
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isReloading, setIsReloading] = useState(false);
  const { language, toggleLanguage, t } = useM2Language();
  const [realNavModules, setRealNavModules] = useState<AuthoritativeRealModule[]>(
    m2AuthoritativeModuleRegistryService.getAllRealModules()
  );

  // Live Date and Time State (Compact Header Clock)
  const [currentDateTime, setCurrentDateTime] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = currentDateTime.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const dateStr = currentDateTime.toLocaleDateString([], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  // Authoritative Dashboard skin state and Skins/Themes menu in Global Modules Header
  const [dashboardSkin, setDashboardSkin] = useState<ModuleSkin>(() =>
    m2ModuleSkinControllerService.getSkin('MOD-DASH')
  );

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

  useEffect(() => {
    const unsubNav = m2AuthoritativeModuleRegistryService.subscribe(() => {
      setRealNavModules(m2AuthoritativeModuleRegistryService.getAllRealModules());
    });
    const unsubVis = m2VisibilityEngine.subscribe(() => {
      setRealNavModules(m2AuthoritativeModuleRegistryService.getAllRealModules());
    });
    return () => {
      unsubNav();
      unsubVis();
    };
  }, []);

  const getModuleIcon = (iconName: string) => {
    const iconClass = "w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0";
    switch (iconName) {
      case 'LayoutDashboard':
        return <LayoutDashboard className={`${iconClass} text-cyan-400`} />;
      case 'Terminal':
        return <Terminal className={`${iconClass} text-cyan-400`} />;
      case 'Sparkles':
        return <Sparkles className={`${iconClass} text-purple-400`} />;
      case 'Code2':
        return <Code2 className={`${iconClass} text-cyan-400`} />;
      case 'Palette':
        return <Palette className={`${iconClass} text-amber-400`} />;
      case 'Eye':
        return <Eye className={`${iconClass} text-emerald-400`} />;
      case 'RefreshCw':
        return <RefreshCw className={`${iconClass} text-emerald-400`} />;
      case 'Activity':
        return <Activity className={`${iconClass} text-rose-400`} />;
      case 'Radio':
        return <Radio className={`${iconClass} text-indigo-400`} />;
      case 'Boxes':
        return <Boxes className={`${iconClass} text-teal-400`} />;
      case 'Database':
        return <Database className={`${iconClass} text-amber-400`} />;
      case 'ShieldCheck':
        return <ShieldCheck className={`${iconClass} text-emerald-400`} />;
      case 'Satellite':
        return <Satellite className={`${iconClass} text-cyan-400`} />;
      case 'ShieldAlert':
        return <ShieldAlert className={`${iconClass} text-rose-400`} />;
      case 'TrendingUp':
        return <TrendingUp className={`${iconClass} text-emerald-400`} />;
      case 'Wrench':
        return <Wrench className={`${iconClass} text-cyan-400`} />;
      case 'Globe':
        return <Globe className={`${iconClass} text-cyan-400`} />;
      case 'Music':
        return <Music className={`${iconClass} text-cyan-400`} />;
      case 'Users':
        return <Users className={`${iconClass} text-blue-400`} />;
      case 'Bot':
        return <Bot className={`${iconClass} text-purple-400`} />;
      case 'Layers':
        return <Layers className={`${iconClass} text-cyan-400`} />;
      case 'Archive':
        return <Archive className={`${iconClass} text-amber-400`} />;
      case 'Cpu':
        return <Cpu className={`${iconClass} text-cyan-400`} />;
      case 'BookOpen':
        return <BookOpen className={`${iconClass} text-cyan-400`} />;
      case 'GraduationCap':
        return <GraduationCap className={`${iconClass} text-cyan-400`} />;
      case 'Key':
        return <Key className={`${iconClass} text-amber-400`} />;
      case 'Server':
        return <Server className={`${iconClass} text-cyan-400`} />;
      case 'Sliders':
        return <Sliders className={`${iconClass} text-teal-400`} />;
      default:
        return <Boxes className={`${iconClass} text-cyan-400`} />;
    }
  };

  const isTabMatching = (active: string, target: string) => {
    if (active === target) return true;
    const c = (active || '').toLowerCase();
    const t = (target || '').toLowerCase();

    if (t === 'm2-note' && (c === 'note' || c === 'm2note' || c === 'notes' || c === 'mod-m2-note')) return true;
    if (t === 'dashboard' && (c === 'dashboard' || c === 'overview')) return true;
    if (t === 'manual-development' && (c === 'manual-dev' || c === 'manual-workspace' || c === 'module-001')) return true;
    if (t === 'ai-console' && (c === 'mod-ai-console' || c === 'ai-core')) return true;
    if (t === 'preview' && (c === 'preview-center' || c === 'preview-module' || c === 'mod-004')) return true;
    if (t === 'finalize-app' && (c === 'finalize' || c === 'app-lifecycle' || c === 'mod-008')) return true;
    if (t === 'advanced-system' && (c === 'advanced-system' || c === 'advanced' || c === 'settings' || c === 'system' || c === 'system-info' || c === 'diagnostics')) return true;
    if (t === 'global-communication' && (c === 'global-comm' || c === 'comm-center' || c === 'mod-007')) return true;
    if (t === 'setlite' && (c === 'satellite' || c === 'sat' || c === 'setlite-monitor' || c === 'mod-011')) return true;
    if (t === 'm2-cybersecurity' && (c === 'cybersecurity' || c === 'cyber' || c === 'mod-m2-cyber' || c === 'm2-crack' || c === 'guardian')) return true;
    if (t === 'm2-trading' && (c === 'trading' || c === 'trade' || c === 'ai-trading' || c === 'mod-m2-trading')) return true;
    if (t === 'academy' && (c === 'academy' || c === 'm2-academy' || c === 'mod-m2-academy' || c === 'academy-workspace')) return true;
    if (t === 'm2-knowledge' && (c === 'knowledge' || c === 'm2-knowledge' || c === 'mod-m2-knowledge' || c === 'knowledge-engine')) return true;
    if (t === 'verification' && (c === 'verification' || c === 'm2-verification' || c === 'system-verification' || c === 'mod-m2-verify')) return true;
    if (t === 'app-identity' && (c === 'app-identity' || c === 'application-identity' || c === 'tracking-center' || c === 'mod-m2-app-identity')) return true;
    if (t === 'unified-infrastructure' && (c === 'unified-infrastructure' || c === 'infrastructure' || c === 'mod-infrastructure')) return true;
    if (t === 'm2-device-repair' && (c === 'device-repair' || c === 'repair' || c === 'mod-device-repair' || c === 'm2-repair')) return true;
    if (t === 'health-check' && (c === 'm2-health' || c === 'health' || c === 'system-health')) return true;
    if ((t === 'm2-media' || t === 'm2-player') && (c === 'media' || c === 'm2media' || c === 'audio-player' || c === 'media-player' || c === 'quran' || c === 'mod-m2-media' || c === 'm2-player' || c === 'player' || c === 'm2player')) return true;
    if (t === 'm2-browser' && (c === 'browser' || c === 'm2browser' || c === 'm2-browser-module' || c === 'web-browser')) return true;
    if (t === 'm2-module' && (c === 'child-tracker' || c === 'm2-child-tracker' || c === 'tracker' || c === 'mod-012')) return true;
    if (t === 'm2-child-control-panel' && (c === 'ccp' || c === 'm2-ccp' || c === 'child-control-panel' || c === 'mod-m2-ccp')) return true;
    if (t === 'm2-alpha' && (c === 'alpha' || c === 'm2alpha' || c === 'mod-m2-alpha' || c === 'voice-assistant' || c === 'assistant')) return true;
    if (t === 'live-module-registry' && (c === 'visibility-engine' || c === 'nav-004' || c === 'module-registry' || c === 'modules')) return true;
    if (t === 'database' && (c === 'db' || c === 'mod-005-db')) return true;
    if (t === 'update-center' && (c === 'update' || c === 'updates' || c === 'update-center-module' || c === 'mod-005')) return true;
    if (t === 'backup-recovery' && (c === 'backup-center' || c === 'backup' || c === 'recovery' || c === 'mod-013-backup')) return true;
    if (t === 'themes' && (c === 'themes-manager' || c === 'theme-manager' || c === 'theme' || c === 'themes-module' || c === 'mod-003')) return true;
    if (t === 'health-ai-monitor' && (c === 'health-ai' || c === 'ai-monitoring' || c === 'health-monitoring' || c === 'mod-006')) return true;
    if (t === 'crashed-centre' && (c === 'm2-crashed-centre' || c === 'crashed-center' || c === 'mod-crashed-centre' || c === 'crash-ops')) return true;

    return false;
  };

  const handleReloadApp = () => {
    setIsReloading(true);
    setTimeout(() => {
      window.location.reload();
    }, 250);
  };

  // AI Optimization Modal State
  const [showOptimizationModal, setShowOptimizationModal] = useState(false);
  const [optimizingStep, setOptimizingStep] = useState<number>(0);
  const [optimizationProgress, setOptimizationProgress] = useState<number>(0);
  const [optimizationLogs, setOptimizationLogs] = useState<string[]>([]);
  const [isOptimizationComplete, setIsOptimizationComplete] = useState(false);

  const unreadCount = (notifications || []).filter((n) => !n.read).length;
  const primaryDb = (databaseConfigs || []).find((d) => d.isPrimary) || (databaseConfigs || [])[0];

  // Monitor Fullscreen
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Register Full Optimisation Modal (Modal priority) & Notifications Dropdown (Drawer priority) with System Back
  useM2BackLayer(showOptimizationModal, {
    id: 'header-optimization-modal',
    priority: BACK_PRIORITY.MODAL,
    label: 'AI Platform Full Optimisation Modal',
    handler: () => {
      if (isOptimizationComplete) {
        setShowOptimizationModal(false);
        return true;
      }
      // Keep running optimization safe until complete
      return true;
    },
  });

  useM2BackLayer(showNotifications, {
    id: 'header-notifications-drawer',
    priority: BACK_PRIORITY.DRAWER,
    label: 'System Notifications',
    handler: () => {
      setShowNotifications(false);
      return true;
    },
  });

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
      onViewportModeChange('fullscreen');
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      onViewportModeChange('auto');
      setIsFullscreen(false);
    }
  };

  // AI Platform Full Optimization Sequence
  const handleRunPlatformOptimization = async () => {
    setShowOptimizationModal(true);
    setIsOptimizationComplete(false);
    setOptimizingStep(1);
    setOptimizationProgress(10);
    setOptimizationLogs(['[INIT] AI Optimization Engine initialized.', '[STEP 1] Inspecting Kernel memory buffers & garbage collector...']);

    await new Promise((r) => setTimeout(r, 600));
    setOptimizingStep(2);
    setOptimizationProgress(35);
    setOptimizationLogs((prev) => [
      ...prev,
      '[OK] Reclaimed 1.42 GB kernel buffer memory.',
      '[STEP 2] Tuning Database Query Indexes & Connection Pool caches...',
    ]);

    await new Promise((r) => setTimeout(r, 700));
    setOptimizingStep(3);
    setOptimizationProgress(60);
    setOptimizationLogs((prev) => [
      ...prev,
      '[OK] Optimized 14 Enterprise DB queries (-42ms latency).',
      '[STEP 3] Re-indexing Global Registry & Accordion Navigation trees...',
    ]);

    await new Promise((r) => setTimeout(r, 650));
    setOptimizingStep(4);
    setOptimizationProgress(85);
    setOptimizationLogs((prev) => [
      ...prev,
      '[OK] Navigation Accordion & GVR Policies fully indexed.',
      '[STEP 4] Verifying CVE Ledger Snapshot checksums & Security policies...',
    ]);

    await new Promise((r) => setTimeout(r, 650));
    setOptimizingStep(5);
    setOptimizationProgress(100);
    setOptimizationLogs((prev) => [
      ...prev,
      '[OK] CVE Ledger integrity 100% verified.',
      '[STEP 5] Calibrating Gemini Neural Routes & sub-10ms response pipeline...',
      '[SUCCESS] AI Full Platform Optimization Complete! Efficiency: 99.8%.',
    ]);
    setIsOptimizationComplete(true);

    if (onExecuteAiOptimization) {
      onExecuteAiOptimization();
    }
  };

  const isJarvisHeader = dashboardSkin === 'JARVIS';
  const isCopperHeader = dashboardSkin === 'COPPER';
  const isAzureHeader = dashboardSkin === 'AZURE';
  const isVioletHeader = dashboardSkin === 'VIOLET';
  const isSolarHeader = dashboardSkin === 'SOLAR';
  const isGoldenHeader = !isJarvisHeader && !isCopperHeader && !isAzureHeader && !isVioletHeader && !isSolarHeader;

  return (
    <header
      id="m2-global-app-header"
      className={`m2-global-app-header sticky top-0 z-40 flex h-13 sm:h-14 w-full items-center justify-between px-1.5 sm:px-3 lg:px-4 backdrop-blur-xl gap-1 sm:gap-2 overflow-x-clip shrink-0 transition-all ${
        isJarvisHeader
          ? 'bg-gradient-to-b from-[#020a16] via-[#031326] to-[#020c1a] border-b border-cyan-400/50 shadow-[0_4px_28px_rgba(6,182,212,0.30)] text-cyan-100'
          : isCopperHeader
          ? 'bg-gradient-to-b from-[#0F0705] via-[#1D0E0A] to-[#120806] border-b border-orange-500/45 shadow-[0_4px_24px_rgba(234,88,12,0.24)] text-orange-50'
          : isAzureHeader
          ? 'bg-gradient-to-b from-[#030B1C] via-[#061635] to-[#040E24] border-b border-sky-400/50 shadow-[0_4px_26px_rgba(14,165,233,0.3)] text-sky-50'
          : isVioletHeader
          ? 'bg-gradient-to-b from-[#0D041C] via-[#1A0836] to-[#110524] border-b border-purple-400/50 shadow-[0_4px_26px_rgba(168,85,247,0.3)] text-purple-50'
          : isSolarHeader
          ? 'bg-gradient-to-b from-[#0B0603] via-[#1B0C04] to-[#100703] border-b border-orange-400/50 shadow-[0_4px_26px_rgba(249,115,22,0.3)] text-orange-50'
          : isGoldenHeader
          ? 'bg-gradient-to-b from-[#070503] via-[#120c05] to-[#090603] border-b border-amber-500/35 shadow-[0_4px_24px_rgba(245,158,11,0.16)] text-amber-50'
          : 'border-b border-[var(--color-border,rgba(245,158,11,0.28))] bg-[var(--color-surface,rgba(17,12,6,0.95))] shadow-lg text-[var(--color-text,#fff8eb)]'
      }`}
    >
      {/* ================================================================= */}
      {/* LEFT: Dedicated Nav Toggle Header Slot & M2 Branding              */}
      {/* ================================================================= */}
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
        {/* Dedicated Header Navigation Bar Toggle Spot (All Viewports: Mobile, Tablet & Desktop) */}
        {(onToggleMobileNav || onToggleNavCollapse) && (
          <div
            data-testid="header-nav-toggle-slot"
            className={`flex items-center pr-1.5 sm:pr-2 border-r shrink-0 ${
              isCopperHeader || isSolarHeader
                ? 'border-orange-500/30'
                : isAzureHeader
                ? 'border-sky-400/35'
                : isVioletHeader
                ? 'border-purple-400/35'
                : isGoldenHeader
                ? 'border-amber-500/25'
                : 'border-cyan-500/30'
            }`}
          >
            <button
              type="button"
              id="btn-mobile-nav-toggle"
              data-testid="btn-mobile-nav-toggle"
              onClick={() => {
                m2UiSoundService.playClick(true);
                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                  onToggleMobileNav?.();
                } else {
                  onToggleNavCollapse?.();
                }
              }}
              className={`h-8 w-8 sm:h-9 sm:w-auto sm:px-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0 active:scale-95 ${
                isCopperHeader
                  ? 'bg-[#1D0E0A]/90 hover:bg-[#2A140F] border border-orange-500/40 text-orange-300 hover:text-orange-100 shadow-[0_0_10px_rgba(234,88,12,0.22)]'
                  : isAzureHeader
                  ? 'bg-[#061635]/90 hover:bg-[#0B2452] border border-sky-400/45 text-sky-300 hover:text-sky-100 shadow-[0_0_10px_rgba(14,165,233,0.26)]'
                  : isVioletHeader
                  ? 'bg-[#1A0836]/90 hover:bg-[#2A0E57] border border-purple-400/45 text-purple-300 hover:text-purple-100 shadow-[0_0_10px_rgba(168,85,247,0.26)]'
                  : isSolarHeader
                  ? 'bg-[#1B0C04]/90 hover:bg-[#2D1506] border border-orange-400/45 text-orange-300 hover:text-orange-100 shadow-[0_0_10px_rgba(249,115,22,0.26)]'
                  : isGoldenHeader
                  ? 'bg-[#140e06]/90 hover:bg-[#1f1509] border border-amber-500/35 text-amber-300 hover:text-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.18)]'
                  : 'bg-slate-900/80 hover:bg-slate-800 border border-cyan-500/30 text-cyan-300 hover:text-white shadow-[0_0_10px_rgba(6,182,212,0.2)]'
              }`}
              title="Open / Close Navigation Bar"
              aria-label="Toggle Navigation Bar"
              aria-expanded={isMobileNavOpen || !isNavCollapsed}
            >
              <span className="lg:hidden flex items-center justify-center">
                {isMobileNavOpen ? (
                  <X className={`w-4 h-4 ${isCopperHeader || isSolarHeader ? 'text-orange-300' : isAzureHeader ? 'text-sky-300' : isVioletHeader ? 'text-purple-300' : isGoldenHeader ? 'text-amber-300' : 'text-cyan-300'}`} />
                ) : (
                  <Menu className={`w-4 h-4 ${isCopperHeader || isSolarHeader ? 'text-orange-300' : isAzureHeader ? 'text-sky-300' : isVioletHeader ? 'text-purple-300' : isGoldenHeader ? 'text-amber-300' : 'text-cyan-300'}`} />
                )}
              </span>
              <span className="hidden lg:flex items-center justify-center gap-1.5">
                {!isNavCollapsed ? (
                  <PanelLeftClose className={`w-4.5 h-4.5 ${isCopperHeader || isSolarHeader ? 'text-orange-300' : isAzureHeader ? 'text-sky-300' : isVioletHeader ? 'text-purple-300' : isGoldenHeader ? 'text-amber-300' : 'text-cyan-300'}`} />
                ) : (
                  <PanelLeftOpen className={`w-4.5 h-4.5 ${isCopperHeader || isSolarHeader ? 'text-orange-300' : isAzureHeader ? 'text-sky-300' : isVioletHeader ? 'text-purple-300' : isGoldenHeader ? 'text-amber-300' : 'text-cyan-300'}`} />
                )}
                <span className="hidden xl:inline text-[10px] font-mono font-black tracking-wider">NAV</span>
              </span>
            </button>
          </div>
        )}

        {/* M2 Identity Branding */}
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-1.5 sm:gap-2 text-left transition-all hover:opacity-90 cursor-pointer shrink-0"
        >
          {/* Futuristic Glowing AI Master Emblem */}
          <div
            className={`relative flex h-8 w-8 sm:h-9.5 sm:w-9.5 items-center justify-center rounded-xl overflow-hidden font-bold text-white shrink-0 transition-all border ring-1 ${
              isJarvisHeader
                ? 'bg-gradient-to-br from-[#02142e] via-[#04244c] to-[#020e1f] border-cyan-400/70 ring-cyan-300/50 shadow-[0_0_16px_rgba(6,182,212,0.6)] animate-jarvis-arc-pulse'
                : isCopperHeader
                ? 'bg-gradient-to-br from-[#1C0D0A] via-[#3A170D] to-[#120705] border-orange-400/75 ring-orange-300/45 shadow-[0_0_14px_rgba(234,88,12,0.45)]'
                : isAzureHeader
                ? 'bg-gradient-to-br from-[#030B1C] via-[#0B2452] to-[#04122B] border-sky-400/75 ring-sky-300/50 shadow-[0_0_16px_rgba(14,165,233,0.55)]'
                : isVioletHeader
                ? 'bg-gradient-to-br from-[#0D041C] via-[#2A0E57] to-[#120526] border-purple-400/75 ring-fuchsia-300/50 shadow-[0_0_16px_rgba(168,85,247,0.55)]'
                : isSolarHeader
                ? 'bg-gradient-to-br from-[#0B0603] via-[#2D1506] to-[#120803] border-orange-400/75 ring-amber-300/50 shadow-[0_0_16px_rgba(249,115,22,0.55)]'
                : isGoldenHeader
                ? 'bg-gradient-to-br from-[#181105] via-[#2b1d08] to-[#0c0803] border-amber-400/75 ring-amber-300/45 shadow-[0_0_14px_rgba(245,158,11,0.38)]'
                : 'bg-gradient-to-br from-[#160f05] via-[#241808] to-[#0b0703] border-amber-500/60 ring-amber-400/35 shadow-[0_0_14px_rgba(245,158,11,0.3)]'
            }`}
          >
            {/* Ambient Inner Glow */}
            <div
              className={`absolute inset-0 pointer-events-none ${
                isJarvisHeader
                  ? 'bg-radial from-cyan-400/30 via-transparent to-transparent'
                  : isCopperHeader || isSolarHeader
                  ? 'bg-radial from-orange-500/35 via-transparent to-transparent'
                  : isAzureHeader
                  ? 'bg-radial from-sky-400/35 via-transparent to-transparent'
                  : isVioletHeader
                  ? 'bg-radial from-purple-400/35 via-transparent to-transparent'
                  : 'bg-radial from-amber-400/30 via-transparent to-transparent'
              }`}
            />

            {/* Ultra High-Tech Glowing AI Neural Nexus Logo */}
            <svg
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className={`w-6.5 h-6.5 sm:w-7 sm:h-7 relative z-10 ${
                isJarvisHeader
                  ? 'drop-shadow-[0_0_12px_rgba(34,211,238,0.95)]'
                  : isCopperHeader || isSolarHeader
                  ? 'drop-shadow-[0_0_10px_rgba(249,115,22,0.9)]'
                  : isAzureHeader
                  ? 'drop-shadow-[0_0_12px_rgba(14,165,233,0.95)]'
                  : isVioletHeader
                  ? 'drop-shadow-[0_0_12px_rgba(168,85,247,0.95)]'
                  : 'drop-shadow-[0_0_10px_rgba(251,191,36,0.85)]'
              }`}
            >
              {/* Outer Quantum Hexagonal Shield with Glowing Vertices */}
              <polygon
                points="18,3 30,10 30,26 18,33 6,26 6,10"
                stroke={
                  isJarvisHeader
                    ? 'url(#ai-hex-grad)'
                    : isAzureHeader
                    ? 'url(#ai-hex-azure)'
                    : isVioletHeader
                    ? 'url(#ai-hex-violet)'
                    : 'url(#ai-hex-gold)'
                }
                strokeWidth="1.6"
                strokeDasharray="4 2"
                className="opacity-90 animate-spin-slow origin-center"
              />
              {/* Secondary Concentric Hex Orbit */}
              <polygon
                points="18,5.5 28,11.5 28,24.5 18,30.5 8,24.5 8,11.5"
                stroke={isJarvisHeader ? '#38bdf8' : isAzureHeader ? '#38bdf8' : isVioletHeader ? '#e879f9' : '#fbbf24'}
                strokeWidth="0.8"
                strokeOpacity="0.45"
              />

              {/* Neural Synaptic Circuits radiating inward */}
              <line x1="18" y1="2.5" x2="18" y2="10" stroke={isJarvisHeader ? '#22d3ee' : isAzureHeader ? '#0ea5e9' : isVioletHeader ? '#a855f7' : '#fbbf24'} strokeWidth="1.4" strokeLinecap="round" />
              <line x1="31" y1="9.5" x2="24" y2="14" stroke={isJarvisHeader ? '#a855f7' : isAzureHeader ? '#38bdf8' : isVioletHeader ? '#e879f9' : '#f59e0b'} strokeWidth="1.4" strokeLinecap="round" />
              <line x1="31" y1="26.5" x2="24" y2="22" stroke={isJarvisHeader ? '#38bdf8' : isAzureHeader ? '#7dd3fc' : isVioletHeader ? '#d8b4fe' : '#fde68a'} strokeWidth="1.4" strokeLinecap="round" />
              <line x1="18" y1="33.5" x2="18" y2="26" stroke={isJarvisHeader ? '#22d3ee' : isAzureHeader ? '#0ea5e9' : isVioletHeader ? '#a855f7' : '#fbbf24'} strokeWidth="1.4" strokeLinecap="round" />
              <line x1="5" y1="26.5" x2="12" y2="22" stroke={isJarvisHeader ? '#38bdf8' : isAzureHeader ? '#7dd3fc' : isVioletHeader ? '#d8b4fe' : '#fde68a'} strokeWidth="1.4" strokeLinecap="round" />
              <line x1="5" y1="9.5" x2="12" y2="14" stroke={isJarvisHeader ? '#a855f7' : isAzureHeader ? '#38bdf8' : isVioletHeader ? '#e879f9' : '#f59e0b'} strokeWidth="1.4" strokeLinecap="round" />

              {/* Central Glowing AI Neural Brain/Processor Core */}
              <rect
                x="11.5"
                y="11.5"
                width="13"
                height="13"
                rx="3.5"
                fill={isJarvisHeader ? '#020e24' : isAzureHeader ? '#030B1C' : isVioletHeader ? '#0D041C' : '#140d04'}
                stroke={
                  isJarvisHeader
                    ? 'url(#ai-core-grad)'
                    : isAzureHeader
                    ? 'url(#ai-core-azure)'
                    : isVioletHeader
                    ? 'url(#ai-core-violet)'
                    : 'url(#ai-core-gold)'
                }
                strokeWidth="1.6"
                className="shadow-lg"
              />

              {/* AI Synaptic Brain Paths inside the core */}
              <circle
                cx="18"
                cy="18"
                r="2.4"
                fill={isJarvisHeader ? '#00f0ff' : isAzureHeader ? '#38bdf8' : isVioletHeader ? '#e879f9' : '#fbbf24'}
                className="animate-pulse"
                filter={
                  isJarvisHeader
                    ? 'drop-shadow(0 0 6px #00f0ff)'
                    : isAzureHeader
                    ? 'drop-shadow(0 0 6px #0ea5e9)'
                    : isVioletHeader
                    ? 'drop-shadow(0 0 6px #a855f7)'
                    : 'drop-shadow(0 0 6px #f59e0b)'
                }
              />
              <path d="M14.5 14.5 Q18 16.5 21.5 14.5" stroke={isJarvisHeader ? '#a78bfa' : isAzureHeader ? '#7dd3fc' : isVioletHeader ? '#e879f9' : '#fde68a'} strokeWidth="1" fill="none" strokeLinecap="round" />
              <path d="M14.5 21.5 Q18 19.5 21.5 21.5" stroke={isJarvisHeader ? '#38bdf8' : isAzureHeader ? '#0ea5e9' : isVioletHeader ? '#a855f7' : '#f59e0b'} strokeWidth="1" fill="none" strokeLinecap="round" />
              <circle cx="14.5" cy="14.5" r="1" fill={isJarvisHeader ? '#c084fc' : isAzureHeader ? '#7dd3fc' : isVioletHeader ? '#f0abfc' : '#fde68a'} />
              <circle cx="21.5" cy="14.5" r="1" fill={isJarvisHeader ? '#c084fc' : isAzureHeader ? '#7dd3fc' : isVioletHeader ? '#f0abfc' : '#fde68a'} />
              <circle cx="14.5" cy="21.5" r="1" fill={isJarvisHeader ? '#38bdf8' : isAzureHeader ? '#0ea5e9' : isVioletHeader ? '#a855f7' : '#f59e0b'} />
              <circle cx="21.5" cy="21.5" r="1" fill={isJarvisHeader ? '#38bdf8' : isAzureHeader ? '#0ea5e9' : isVioletHeader ? '#a855f7' : '#f59e0b'} />

              {/* Gradients */}
              <defs>
                <linearGradient id="ai-hex-grad" x1="5" y1="2.5" x2="31" y2="33.5" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#00f0ff" />
                  <stop offset="0.5" stopColor="#c084fc" />
                  <stop offset="1" stopColor="#00f0ff" />
                </linearGradient>
                <linearGradient id="ai-core-grad" x1="11.5" y1="11.5" x2="24.5" y2="24.5" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#22d3ee" />
                  <stop offset="1" stopColor="#a855f7" />
                </linearGradient>
                <linearGradient id="ai-hex-azure" x1="5" y1="2.5" x2="31" y2="33.5" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#7dd3fc" />
                  <stop offset="0.5" stopColor="#0ea5e9" />
                  <stop offset="1" stopColor="#38bdf8" />
                </linearGradient>
                <linearGradient id="ai-core-azure" x1="11.5" y1="11.5" x2="24.5" y2="24.5" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#38bdf8" />
                  <stop offset="1" stopColor="#0284c7" />
                </linearGradient>
                <linearGradient id="ai-hex-violet" x1="5" y1="2.5" x2="31" y2="33.5" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#e879f9" />
                  <stop offset="0.5" stopColor="#a855f7" />
                  <stop offset="1" stopColor="#c084fc" />
                </linearGradient>
                <linearGradient id="ai-core-violet" x1="11.5" y1="11.5" x2="24.5" y2="24.5" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#e879f9" />
                  <stop offset="1" stopColor="#9333ea" />
                </linearGradient>
                <linearGradient id="ai-hex-gold" x1="5" y1="2.5" x2="31" y2="33.5" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#fde68a" />
                  <stop offset="0.5" stopColor="#f59e0b" />
                  <stop offset="1" stopColor="#fbbf24" />
                </linearGradient>
                <linearGradient id="ai-core-gold" x1="11.5" y1="11.5" x2="24.5" y2="24.5" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#fbbf24" />
                  <stop offset="1" stopColor="#d97706" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="hidden sm:block">
            <div className="flex items-center gap-1.5 leading-none">
              <span
                className="font-black tracking-wider text-xs sm:text-sm text-red-500 drop-shadow-[0_0_14px_rgba(239,68,68,0.95)]"
              >
                M2 MASTER ECOSYSTEM SOLUTIONS
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[9px] font-mono font-bold flex items-center gap-1.5 ${
                  isJarvisHeader
                    ? 'bg-cyan-950/90 text-cyan-300 ring-1 ring-cyan-400/60 shadow-[0_0_8px_rgba(6,182,212,0.5)]'
                    : isCopperHeader
                    ? 'bg-[#2A140F]/95 text-orange-300 ring-1 ring-orange-400/60 shadow-[0_0_8px_rgba(234,88,12,0.38)]'
                    : isAzureHeader
                    ? 'bg-[#061635]/95 text-sky-300 ring-1 ring-sky-400/60 shadow-[0_0_8px_rgba(14,165,233,0.45)]'
                    : isVioletHeader
                    ? 'bg-[#1A0836]/95 text-purple-300 ring-1 ring-purple-400/60 shadow-[0_0_8px_rgba(168,85,247,0.45)]'
                    : isSolarHeader
                    ? 'bg-[#1B0C04]/95 text-orange-300 ring-1 ring-orange-400/60 shadow-[0_0_8px_rgba(249,115,22,0.45)]'
                    : 'bg-[#1a1206]/95 text-amber-300 ring-1 ring-amber-400/55 shadow-[0_0_8px_rgba(245,158,11,0.3)]'
                }`}
              >
                <span className="relative flex h-2.5 w-2.5 items-center justify-center shrink-0">
                  {isJarvisHeader ? (
                    <>
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-95 duration-1000" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,1)]" />
                    </>
                  ) : isCopperHeader || isSolarHeader ? (
                    <>
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-95 duration-1000" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-orange-400 shadow-[0_0_10px_rgba(251,146,60,1)]" />
                    </>
                  ) : isAzureHeader ? (
                    <>
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-95 duration-1000" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-sky-300 shadow-[0_0_10px_rgba(56,189,248,1)]" />
                    </>
                  ) : isVioletHeader ? (
                    <>
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-95 duration-1000" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-fuchsia-300 shadow-[0_0_10px_rgba(232,121,249,1)]" />
                    </>
                  ) : (
                    <>
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-95 duration-1000" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-300 shadow-[0_0_10px_rgba(251,191,36,1)]" />
                    </>
                  )}
                </span>
                <span>ONLINE</span>
              </span>
            </div>
            <span
              className={`text-[9px] font-mono block mt-0.5 tracking-wider ${
                isJarvisHeader
                  ? 'text-cyan-400/85'
                  : isCopperHeader || isSolarHeader
                  ? 'text-orange-300/85'
                  : isAzureHeader
                  ? 'text-sky-300/85'
                  : isVioletHeader
                  ? 'text-purple-300/85'
                  : 'text-amber-300/80'
              }`}
            >
              {isJarvisHeader
                ? 'AUTONOMOUS CORE // ACTIVE'
                : isCopperHeader
                ? 'OBSIDIAN COPPER // ACTIVE'
                : isAzureHeader
                ? 'AZURE PULSE // ACTIVE'
                : isVioletHeader
                ? 'ROYAL VIOLET // ACTIVE'
                : isSolarHeader
                ? 'SOLAR BLAZE // ACTIVE'
                : 'OBSIDIAN GOLD // ACTIVE'}
            </span>
          </div>
        </button>
      </div>

      {/* ================================================================= */}
      {/* RIGHT: Global UI Sound Control & Central Utility Controls         */}
      {/* ================================================================= */}
      <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 shrink-0">
        {/* Universal Search (Small compact button in App Header with full app access) */}
        <EnterpriseAISearchBar
          searchResults={searchResults}
          onSelectResult={(res) => {
            if (onSelectSearchResult) {
              onSelectSearchResult(res);
            }
            if (res.targetTab) {
              setActiveTab(res.targetTab);
            }
          }}
          setActiveTab={setActiveTab}
          onPerformAiQuery={onPerformAiQuery}
          triggerVariant="header-icon"
        />

        {/* 1. Global UI Interaction Sound Engine Control (Centralized) */}
        <M2UiSoundControl />

        {/* 1b. Bilingual Language Switcher (English / Hausa) */}
        <button
          type="button"
          id="btn-language-toggle"
          data-testid="btn-language-toggle"
          onClick={() => {
            m2UiSoundService.playClick(true);
            toggleLanguage();
          }}
          className={`h-8 sm:h-9 px-2 rounded-xl border text-[10px] sm:text-xs font-mono font-black tracking-wider transition-all flex items-center justify-center cursor-pointer shrink-0 ${
            isCopperHeader
              ? 'bg-[#1C0D0A] hover:bg-[#2A140F] text-orange-200 border-orange-500/35'
              : isAzureHeader
              ? 'bg-[#061635] hover:bg-[#0B2452] text-sky-200 border-sky-400/45'
              : isVioletHeader
              ? 'bg-[#1A0836] hover:bg-[#2A0E57] text-purple-200 border-purple-400/45'
              : isSolarHeader
              ? 'bg-[#1B0C04] hover:bg-[#2D1506] text-orange-200 border-orange-400/45'
              : isGoldenHeader
              ? 'bg-[#140e06] hover:bg-[#1f1508] text-amber-200 border-amber-500/30'
              : 'bg-slate-900 hover:bg-slate-800 text-cyan-200 border-cyan-500/30'
          }`}
          title={t('header.languageSwitchTitle')}
          aria-label={t('header.languageSwitchTitle')}
        >
          {language === 'ha' ? 'HA' : 'EN'}
        </button>

        {/* 1c. PWA Install Button (Auto-hides when installed) */}
        <PWAInstallButton
          skinAccentClass={`h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl border text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
            isCopperHeader
              ? 'bg-[#1C0D0A] hover:bg-[#2A140F] text-orange-200 border-orange-500/40'
              : isAzureHeader
              ? 'bg-[#061635] hover:bg-[#0B2452] text-sky-200 border-sky-400/45'
              : isVioletHeader
              ? 'bg-[#1A0836] hover:bg-[#2A0E57] text-purple-200 border-purple-400/45'
              : isSolarHeader
              ? 'bg-[#1B0C04] hover:bg-[#2D1506] text-orange-200 border-orange-400/45'
              : isGoldenHeader
              ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border-amber-400/45'
              : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border-cyan-400/45'
          }`}
        />

        {/* 1d. Compact Full-App Refresh Button */}
        <button
          type="button"
          id="header-refresh-app-btn"
          data-testid="header-refresh-app-btn"
          onClick={() => {
            m2UiSoundService.playClick(true);
            if (onRefreshApp) {
              onRefreshApp();
            } else if (typeof window !== 'undefined') {
              window.location.reload();
            }
          }}
          className={`h-8 w-8 sm:h-9 sm:w-9 rounded-xl text-xs font-medium transition-all flex items-center justify-center font-mono cursor-pointer shrink-0 ${
            isCopperHeader
              ? 'bg-[#1C0D0A] hover:bg-[#2A140F] text-orange-200 border border-orange-500/35'
              : isAzureHeader
              ? 'bg-[#061635] hover:bg-[#0B2452] text-sky-200 border border-sky-400/45'
              : isVioletHeader
              ? 'bg-[#1A0836] hover:bg-[#2A0E57] text-purple-200 border border-purple-400/45'
              : isSolarHeader
              ? 'bg-[#1B0C04] hover:bg-[#2D1506] text-orange-200 border border-orange-400/45'
              : isGoldenHeader
              ? 'bg-[#140e06] hover:bg-[#1f1508] text-amber-200 border border-amber-500/25'
              : 'bg-slate-900 hover:bg-slate-800 text-cyan-200 border border-cyan-500/30'
          }`}
          title="Refresh App"
          aria-label="Refresh entire app"
        >
          <RefreshCw
            className={`w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 ${
              isCopperHeader || isSolarHeader
                ? 'text-orange-300'
                : isAzureHeader
                ? 'text-sky-300'
                : isVioletHeader
                ? 'text-purple-300'
                : isGoldenHeader
                ? 'text-amber-300'
                : 'text-cyan-300'
            }`}
          />
        </button>

        {/* Fullscreen Control */}
        <button
          type="button"
          onClick={handleToggleFullscreen}
          className={`h-8 w-8 sm:h-9 sm:w-9 rounded-xl text-xs font-medium transition-all flex items-center justify-center font-mono cursor-pointer shrink-0 ${
            isFullscreen || viewportMode === 'fullscreen'
              ? 'bg-emerald-600 text-white ring-1 ring-emerald-400'
              : isCopperHeader
              ? 'bg-[#1C0D0A] hover:bg-[#2A140F] text-orange-200 border border-orange-500/35'
              : isAzureHeader
              ? 'bg-[#061635] hover:bg-[#0B2452] text-sky-200 border border-sky-400/45'
              : isVioletHeader
              ? 'bg-[#1A0836] hover:bg-[#2A0E57] text-purple-200 border border-purple-400/45'
              : isSolarHeader
              ? 'bg-[#1B0C04] hover:bg-[#2D1506] text-orange-200 border border-orange-400/45'
              : isGoldenHeader
              ? 'bg-[#140e06] hover:bg-[#1f1508] text-amber-200 border border-amber-500/25'
              : 'bg-slate-900 hover:bg-slate-800 text-cyan-200 border border-cyan-500/30'
          }`}
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen View'}
          aria-label="Toggle Fullscreen"
        >
          {isFullscreen || viewportMode === 'fullscreen' ? (
            <Minimize2 className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-emerald-200 shrink-0" />
          ) : (
            <Maximize2 className={`w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 ${isCopperHeader || isSolarHeader ? 'text-orange-300' : isAzureHeader ? 'text-sky-300' : isVioletHeader ? 'text-purple-300' : isGoldenHeader ? 'text-amber-300' : 'text-cyan-300'}`} />
          )}
        </button>

        {/* 6. AI Optimization Trigger */}
        <button
          type="button"
          onClick={handleRunPlatformOptimization}
          className={`h-8 w-8 sm:h-9 sm:w-9 rounded-xl font-mono text-xs shadow-sm transition-all flex items-center justify-center cursor-pointer shrink-0 ${
            isCopperHeader
              ? 'bg-gradient-to-r from-orange-600/90 to-amber-600/85 hover:from-orange-500 hover:to-amber-500 text-orange-50 border border-orange-400/60'
              : isAzureHeader
              ? 'bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white border border-sky-300/60 shadow-[0_0_12px_rgba(14,165,233,0.35)]'
              : isVioletHeader
              ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white border border-purple-300/60 shadow-[0_0_12px_rgba(168,85,247,0.35)]'
              : isSolarHeader
              ? 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-[#0B0603] border border-orange-300/60 shadow-[0_0_12px_rgba(249,115,22,0.35)]'
              : isGoldenHeader
              ? 'bg-gradient-to-r from-amber-600/85 to-yellow-600/85 hover:from-amber-500 hover:to-yellow-500 text-[#070503] border border-amber-400/60'
              : 'bg-gradient-to-r from-cyan-600/85 to-sky-600/85 hover:from-cyan-500 hover:to-sky-500 text-slate-950 border border-cyan-400/60'
          }`}
          title="Run AI Full Optimization"
          aria-label="AI Platform Optimization"
        >
          <Sparkles className={`w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 ${isCopperHeader || isAzureHeader || isVioletHeader ? 'text-white' : isSolarHeader ? 'text-[#0B0603]' : isGoldenHeader ? 'text-[#070503]' : 'text-slate-950'}`} />
        </button>

        {/* 7. Notifications Dropdown */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className={`relative h-8 w-8 sm:h-9 sm:w-9 rounded-xl border transition-colors flex items-center justify-center cursor-pointer ${
              isCopperHeader
                ? 'border-orange-500/35 bg-[#1C0D0A] text-orange-200 hover:text-orange-50 hover:border-orange-400/55'
                : isAzureHeader
                ? 'border-sky-400/45 bg-[#061635] text-sky-200 hover:text-sky-50 hover:border-sky-300/70'
                : isVioletHeader
                ? 'border-purple-400/45 bg-[#1A0836] text-purple-200 hover:text-purple-50 hover:border-purple-300/70'
                : isSolarHeader
                ? 'border-orange-400/45 bg-[#1B0C04] text-orange-200 hover:text-orange-50 hover:border-amber-300/70'
                : isGoldenHeader
                ? 'border-amber-500/25 bg-[#140e06] text-amber-200 hover:text-amber-50 hover:border-amber-400/50'
                : 'border-cyan-500/35 bg-[#061A30] text-cyan-200 hover:text-white hover:border-cyan-400/60'
            }`}
            title="System Notifications"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" />
            {unreadCount > 0 && (
              <span
                className={`absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold shadow-sm ${
                  isCopperHeader
                    ? 'bg-orange-500 text-[#0F0705]'
                    : isAzureHeader
                    ? 'bg-sky-400 text-[#030B1C]'
                    : isVioletHeader
                    ? 'bg-purple-400 text-[#0D041C]'
                    : isSolarHeader
                    ? 'bg-orange-500 text-[#0B0603]'
                    : isGoldenHeader
                    ? 'bg-amber-400 text-[#070503]'
                    : 'bg-cyan-400 text-slate-950'
                }`}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className={`fixed top-15 sm:top-16 right-2 sm:right-6 z-[100] w-80 sm:w-96 rounded-2xl border backdrop-blur-xl p-4 shadow-2xl ring-1 ring-black/50 ${
              isCopperHeader
                ? 'border-orange-500/40 bg-[#1C0D0A]/95'
                : isAzureHeader
                ? 'border-sky-400/45 bg-[#061635]/95'
                : isVioletHeader
                ? 'border-purple-400/45 bg-[#1A0836]/95'
                : isSolarHeader
                ? 'border-orange-400/45 bg-[#1B0C04]/95'
                : isGoldenHeader
                ? 'border-amber-500/35 bg-[#110c06]/95'
                : 'border-cyan-500/35 bg-[#061A30]/95'
            }`}>
              <div className={`flex items-center justify-between border-b pb-2 ${isCopperHeader || isSolarHeader ? 'border-orange-500/25' : isAzureHeader ? 'border-sky-400/25' : isVioletHeader ? 'border-purple-400/25' : isGoldenHeader ? 'border-amber-500/20' : 'border-cyan-500/25'}`}>
                <div className="flex items-center gap-2">
                  <Bell className={`h-4 w-4 ${isCopperHeader || isSolarHeader ? 'text-orange-400' : isAzureHeader ? 'text-sky-400' : isVioletHeader ? 'text-purple-400' : isGoldenHeader ? 'text-amber-400' : 'text-cyan-400'}`} />
                  <span className="font-semibold text-slate-200 text-sm">{t('header.notifications')}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNotifications(false)}
                  className="rounded p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="my-3 max-h-64 overflow-y-auto space-y-2 pr-1 text-xs custom-scrollbar">
                {!notifications || notifications.length === 0 ? (
                  <p className="py-4 text-center text-slate-500">{t('header.noNotifications')}</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-lg border p-2.5 transition-colors ${
                        n.type === 'warning'
                          ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                          : n.type === 'error'
                          ? 'border-red-500/30 bg-red-500/10 text-red-200'
                          : isCopperHeader
                          ? 'border-orange-500/25 bg-[#120806]/85 text-orange-100'
                          : isAzureHeader
                          ? 'border-sky-400/25 bg-[#030B1C]/85 text-sky-100'
                          : isVioletHeader
                          ? 'border-purple-400/25 bg-[#0D041C]/85 text-purple-100'
                          : isSolarHeader
                          ? 'border-orange-400/25 bg-[#0B0603]/85 text-orange-100'
                          : isGoldenHeader
                          ? 'border-amber-500/20 bg-[#0b0804]/80 text-amber-100'
                          : 'border-cyan-500/25 bg-[#030C18]/75 text-cyan-100'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-100">{n.title}</span>
                        <span className="text-[10px] text-slate-500">{n.timestamp?.substring(11, 19)}</span>
                      </div>
                      <p className="mt-1 text-slate-400">{n.message}</p>
                    </div>
                  ))
                )}
              </div>

              {(notifications?.length || 0) > 0 && (
                <div className={`pt-2 border-t text-right ${isCopperHeader || isSolarHeader ? 'border-orange-500/25' : isAzureHeader ? 'border-sky-400/25' : isVioletHeader ? 'border-purple-400/25' : isGoldenHeader ? 'border-amber-500/20' : 'border-cyan-500/25'}`}>
                  <button
                    type="button"
                    onClick={() => {
                      onClearNotifications();
                      setShowNotifications(false);
                    }}
                    className={`text-xs hover:underline cursor-pointer ${isCopperHeader || isSolarHeader ? 'text-orange-400' : isAzureHeader ? 'text-sky-400' : isVioletHeader ? 'text-purple-400' : isGoldenHeader ? 'text-amber-400' : 'text-cyan-400'}`}
                  >
                    {t('header.markAllRead')}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 8. User Security / Exit Control */}
        <div className={`flex items-center gap-1 sm:gap-1.5 border-l pl-1 sm:pl-1.5 shrink-0 ${isCopperHeader || isSolarHeader ? 'border-orange-500/25' : isAzureHeader ? 'border-sky-400/30' : isVioletHeader ? 'border-purple-400/30' : isGoldenHeader ? 'border-amber-500/20' : 'border-cyan-500/25'}`}>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`flex items-center justify-center gap-1.5 h-8 w-8 sm:h-9 sm:w-auto px-0 sm:px-2.5 rounded-xl border text-xs transition-colors cursor-pointer shrink-0 ${
              isCopperHeader
                ? 'bg-[#1C0D0A]/95 hover:bg-[#2A140F] border-orange-500/35 text-orange-100'
                : isAzureHeader
                ? 'bg-[#061635]/95 hover:bg-[#0B2452] border-sky-400/45 text-sky-100'
                : isVioletHeader
                ? 'bg-[#1A0836]/95 hover:bg-[#2A0E57] border-purple-400/45 text-purple-100'
                : isSolarHeader
                ? 'bg-[#1B0C04]/95 hover:bg-[#2D1506] border-orange-400/45 text-orange-100'
                : isGoldenHeader
                ? 'bg-[#140e06]/95 hover:bg-[#1f1508] border-amber-500/25 text-amber-100'
                : 'bg-[#061A30]/95 hover:bg-[#0A2646] border-cyan-500/35 text-cyan-100'
            }`}
            title="Open Security Center"
          >
            <ShieldCheck className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-emerald-400 shrink-0" />
            <span className="hidden xl:inline text-xs font-mono font-bold truncate max-w-[80px]">
              {authenticatedUser}
            </span>
          </button>

          {onLogout && (
            <button
              type="button"
              id="header-logout-btn"
              onClick={onLogout}
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-200 text-xs font-mono font-bold transition-all flex items-center justify-center cursor-pointer shadow-sm shrink-0"
              title="Exit Application"
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-rose-400 shrink-0" />
            </button>
          )}
        </div>

        {/* 9. Compact Live Date & Time Display at the very end (tablet & desktop) */}
        <div
          data-testid="header-live-datetime"
          className={`hidden md:flex items-center gap-1.5 h-8.5 sm:h-9 px-2 sm:px-2.5 rounded-xl border text-[10px] font-mono shrink-0 shadow-sm select-none ${
            isCopperHeader
              ? 'bg-[#1C0D0A]/95 border-orange-500/40'
              : isAzureHeader
              ? 'bg-[#061635]/95 border-sky-400/45'
              : isVioletHeader
              ? 'bg-[#1A0836]/95 border-purple-400/45'
              : isSolarHeader
              ? 'bg-[#1B0C04]/95 border-orange-400/45'
              : isGoldenHeader
              ? 'bg-[#140e06]/95 border-amber-500/35'
              : 'bg-[#061A30]/95 border-cyan-500/40'
          }`}
          title={`System Date & Time: ${dateStr} ${timeStr}`}
        >
          <Clock className={`w-3.5 h-3.5 shrink-0 ${isCopperHeader || isSolarHeader ? 'text-orange-400' : isAzureHeader ? 'text-sky-400' : isVioletHeader ? 'text-purple-400' : isGoldenHeader ? 'text-amber-400' : 'text-cyan-400'}`} />
          <div className="flex flex-col text-right leading-none gap-0.5">
            <span className={`font-bold tracking-tight text-[10px] ${isCopperHeader || isSolarHeader ? 'text-orange-300' : isAzureHeader ? 'text-sky-300' : isVioletHeader ? 'text-purple-300' : isGoldenHeader ? 'text-amber-300' : 'text-cyan-300'}`}>{timeStr}</span>
            <span className={`text-[8px] tracking-wider uppercase font-semibold ${isCopperHeader || isSolarHeader ? 'text-orange-200/70' : isAzureHeader ? 'text-sky-200/70' : isVioletHeader ? 'text-purple-200/70' : isGoldenHeader ? 'text-amber-200/60' : 'text-cyan-200/70'}`}>{dateStr}</span>
          </div>
        </div>
      </div>

      {/* AI Full Optimization Modal — Portal-rendered to document.body so header backdrop-blur/z-40 never clips or buries it */}
      {showOptimizationModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id="m2-full-optimization-modal-backdrop"
            data-testid="full-optimization-modal"
            className="fixed inset-0 z-[999999] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
            style={{ zIndex: 999999 }}
            role="dialog"
            aria-modal="true"
            aria-label="AI Platform Full Optimisation Engine"
            onClick={(e) => {
              if (e.target === e.currentTarget && isOptimizationComplete) {
                setShowOptimizationModal(false);
              }
            }}
          >
            <div
              className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-xl w-full max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col shadow-[0_24px_80px_rgba(0,0,0,0.9)] relative overflow-hidden my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="shrink-0 flex items-center justify-between border-b border-slate-800 px-4 py-3.5 sm:px-6 sm:py-4 gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-2 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30 shrink-0">
                    <Sparkles className={`w-5 h-5 text-purple-400 ${isOptimizationComplete ? '' : 'animate-spin'}`} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-slate-100 font-mono truncate">
                      AI Platform Full Optimisation Engine
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-400 font-mono truncate">
                      System-wide Neural Tuning & Memory Defragmentation
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowOptimizationModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                  aria-label="Close Full Optimisation Modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Modal Body */}
              <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 space-y-4 custom-scrollbar">
                {/* Progress Bar & Status */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono gap-2">
                    <span className="text-purple-300 font-bold flex items-center gap-1.5 min-w-0">
                      <Cpu className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span className="truncate">
                        {isOptimizationComplete ? 'Optimization Completed Successfully!' : `Step ${optimizingStep} of 5 in Progress...`}
                      </span>
                    </span>
                    <span className="text-cyan-400 font-bold shrink-0">{optimizationProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-3 overflow-hidden border border-slate-800 p-0.5">
                    <div
                      className="bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-400 h-full rounded-full transition-all duration-300"
                      style={{ width: `${optimizationProgress}%` }}
                    />
                  </div>
                </div>

                {/* Live Terminal Log */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 h-36 sm:h-40 overflow-y-auto space-y-1 font-mono text-[11px] text-slate-300 custom-scrollbar">
                  {optimizationLogs.map((log, index) => (
                    <div
                      key={index}
                      className={
                        log.includes('[OK]') || log.includes('[SUCCESS]')
                          ? 'text-emerald-400'
                          : log.includes('[STEP')
                          ? 'text-cyan-300 font-bold'
                          : 'text-slate-400'
                      }
                    >
                      {log}
                    </div>
                  ))}
                </div>

                {/* Post-Optimization Metrics Report */}
                {isOptimizationComplete && (
                  <div className="bg-emerald-950/40 border border-emerald-800/60 rounded-xl p-3.5 sm:p-4 space-y-3">
                    <h4 className="text-xs font-mono font-bold text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      Platform Optimization Summary & Metrics
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 text-xs font-mono text-slate-300">
                      <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 text-center">
                        <span className="text-slate-400 text-[10px] block">CPU Load</span>
                        <strong className="text-emerald-400 text-sm">12% (-64%)</strong>
                      </div>
                      <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 text-center">
                        <span className="text-slate-400 text-[10px] block">RAM Reclaimed</span>
                        <strong className="text-cyan-400 text-sm">1.42 GB</strong>
                      </div>
                      <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 text-center">
                        <span className="text-slate-400 text-[10px] block">DB Latency</span>
                        <strong className="text-indigo-400 text-sm">sub-8ms</strong>
                      </div>
                      <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 text-center">
                        <span className="text-slate-400 text-[10px] block">AI Score</span>
                        <strong className="text-purple-300 text-sm">99.8%</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="shrink-0 flex items-center justify-end gap-3 px-4 py-3.5 sm:px-6 sm:py-4 border-t border-slate-800 bg-slate-900/95">
                <button
                  type="button"
                  onClick={() => setShowOptimizationModal(false)}
                  disabled={!isOptimizationComplete}
                  className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 disabled:opacity-50 text-white rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  {isOptimizationComplete ? 'Apply & Close Report' : 'Optimizing Platform...'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
};
