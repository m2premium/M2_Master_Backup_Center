// src/components/EnterpriseAccordionNav.tsx
// Authoritative M2 Master Navigation Sidebar & Mobile Drawer
// Strictly Implements the 24 Real Modules Sequence + Future Module Queue

import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  AppWindow,
  Archive,
  Bot,
  Boxes,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Code2,
  Cpu,
  Database,
  Download,
  Eye,
  Globe,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Music,
  Package,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  PlusCircle,
  Power,
  Radio,
  RefreshCw,
  RotateCcw,
  Satellite,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Terminal,
  TrendingUp,
  Users,
  Wrench,
  X,
  Zap,
  BookOpen,
  GraduationCap,
  Key,
  Server,
} from 'lucide-react';
import { NavigationGroup, NavigationGroupId, NavigationItem, AISearchResult } from '../types';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { AuthoritativeRealModule } from '../types/m2AuthoritativeRegistryTypes';
import { m2ModuleSkinControllerService } from '../services/m2ModuleSkinControllerService';

interface EnterpriseAccordionNavProps {
  navigationGroups?: NavigationGroup[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  expandedGroupId: NavigationGroupId | string;
  setExpandedGroupId: (id: NavigationGroupId) => void;
  onOpenWorkspaceWindow?: (item: NavigationItem) => void;
  isCollapsed?: boolean;
  setIsCollapsed?: (collapsed: boolean) => void;
  isMobileOpen?: boolean;
  setIsMobileOpen?: (open: boolean) => void;
  searchResults?: AISearchResult[];
  onSelectSearchResult?: (result: AISearchResult) => void;
  onPerformAiQuery?: (query: string) => Promise<string>;
  onRestartApp?: () => void;
  onExitApp?: () => void;
}

export const EnterpriseAccordionNav: React.FC<EnterpriseAccordionNavProps> = ({
  navigationGroups = [],
  activeTab,
  setActiveTab,
  expandedGroupId,
  setExpandedGroupId,
  onOpenWorkspaceWindow,
  isCollapsed = false,
  setIsCollapsed,
  isMobileOpen = false,
  setIsMobileOpen,
  searchResults = [],
  onSelectSearchResult,
  onPerformAiQuery,
  onRestartApp,
  onExitApp,
}) => {
  const [realModules, setRealModules] = useState<AuthoritativeRealModule[]>(() =>
    m2AuthoritativeModuleRegistryService.getAllRealModules()
  );
  const [showRestartModal, setShowRestartModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [showRegisterFutureModal, setShowRegisterFutureModal] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);
  const [isExited, setIsExited] = useState(false);
  const [showHierarchyAccordion, setShowHierarchyAccordion] = useState(false);
  const [hoveredModuleData, setHoveredModuleData] = useState<{
    id: string;
    name: string;
    label: string;
    version?: string;
    status?: string;
    description?: string;
    targetTab?: string;
    badge?: string;
    category?: string;
    items?: string[];
    isSubsection?: boolean;
  } | null>(null);

  // Future Module Registration Form State
  const [newModId, setNewModId] = useState('');
  const [newModName, setNewModName] = useState('');
  const [newModLabel, setNewModLabel] = useState('');
  const [newModRoute, setNewModRoute] = useState('');
  const [newModCategory, setNewModCategory] = useState('INTELLIGENCE');
  const [newModDesc, setNewModDesc] = useState('');
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [registerSuccess, setRegisterSuccess] = useState<string | null>(null);

  // Subscribe to Authoritative Module Registry updates (adds future modules in real-time)
  useEffect(() => {
    const syncModules = () => {
      setRealModules(m2AuthoritativeModuleRegistryService.getAllRealModules());
    };
    syncModules();
    const unsub = m2AuthoritativeModuleRegistryService.subscribe(syncModules);
    return unsub;
  }, []);

  const [isJarvis, setIsJarvis] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isJarvisActive()
  );

  useEffect(() => {
    setIsJarvis(m2ModuleSkinControllerService.isJarvisActive());
    const unsubSkin = m2ModuleSkinControllerService.subscribe(() => {
      setIsJarvis(m2ModuleSkinControllerService.isJarvisActive());
    });
    return unsubSkin;
  }, []);

  const isUndergroundProcess = (text: string): boolean => {
    const lower = text.toLowerCase();
    return (
      lower.includes('gvr') ||
      lower.includes('cve') ||
      lower.includes('pbf') ||
      lower.includes('kernel') ||
      lower.includes('kanel') ||
      lower.includes('architecture structure') ||
      lower.includes('component hierarchy') ||
      lower.includes('bootstrap installation') ||
      lower.includes('environments foundation') ||
      lower.includes('workspaces foundation') ||
      lower.includes('master architecture repair')
    );
  };

  const groups = useMemo(() => {
    return (navigationGroups || [])
      .map((group) => {
        const filteredItems = (group.items || []).filter((item) => {
          if (item.visible === false) return false;
          const combined = `${item.label} ${item.badge || ''} ${item.description || ''} ${item.subSection || ''} ${item.targetTab}`;
          return !isUndergroundProcess(combined);
        });
        return {
          ...group,
          items: filteredItems,
          autoRegisteredCount: filteredItems.length,
        };
      })
      .filter((group) => (group.items?.length || 0) > 0 && !isUndergroundProcess(`${group.title} ${group.description || ''}`));
  }, [navigationGroups]);

  const handleConfirmRestart = () => {
    setShowRestartModal(false);
    setIsRestarting(true);
    if (onRestartApp) {
      onRestartApp();
    }
    setTimeout(() => {
      window.location.reload();
    }, 1200);
  };

  const handleConfirmExit = () => {
    setShowExitModal(false);
    if (onExitApp) {
      onExitApp();
    } else {
      setIsExited(true);
    }
  };

  // Icon map lookup for Authoritative Real Modules
  const getModuleIcon = (iconName: string, isActive: boolean) => {
    const activeColor = 'text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]';
    const baseColor = 'text-slate-400 group-hover:text-cyan-300';
    const cls = `h-4 w-4 shrink-0 transition-colors ${isActive ? activeColor : baseColor}`;

    switch (iconName) {
      case 'LayoutDashboard':
        return <LayoutDashboard className={cls} />;
      case 'Code2':
        return <Code2 className={cls} />;
      case 'Terminal':
        return <Terminal className={cls} />;
      case 'Cpu':
        return <Cpu className={cls} />;
      case 'Eye':
        return <Eye className={cls} />;
      case 'Boxes':
        return <Boxes className={cls} />;
      case 'Sparkles':
        return <Sparkles className={cls} />;
      case 'Radio':
        return <Radio className={cls} />;
      case 'Satellite':
        return <Satellite className={cls} />;
      case 'ShieldAlert':
        return <ShieldAlert className={cls} />;
      case 'ShieldCheck':
        return <ShieldCheck className={cls} />;
      case 'TrendingUp':
        return <TrendingUp className={cls} />;
      case 'Wrench':
        return <Wrench className={cls} />;
      case 'Activity':
        return <Activity className={cls} />;
      case 'Music':
        return <Music className={cls} />;
      case 'Globe':
        return <Globe className={cls} />;
      case 'Users':
        return <Users className={cls} />;
      case 'Bot':
        return <Bot className={cls} />;
      case 'Layers':
        return <Layers className={cls} />;
      case 'Database':
        return <Database className={cls} />;
      case 'RefreshCw':
        return <RefreshCw className={cls} />;
      case 'Archive':
        return <Archive className={cls} />;
      case 'Package':
        return <Package className={cls} />;
      case 'Palette':
        return <Palette className={cls} />;
      case 'AlertTriangle':
        return <AlertTriangle className={cls} />;
      case 'BookOpen':
        return <BookOpen className={cls} />;
      case 'GraduationCap':
        return <GraduationCap className={cls} />;
      case 'Key':
        return <Key className={cls} />;
      case 'Server':
        return <Server className={cls} />;
      default:
        return <Boxes className={cls} />;
    }
  };

  const getGroupIcon = (iconName: string) => {
    switch (iconName) {
      case 'LayoutDashboard':
        return LayoutDashboard;
      case 'Download':
        return Download;
      case 'Sliders':
        return Sliders;
      case 'Boxes':
        return Boxes;
      case 'Zap':
        return Zap;
      case 'Activity':
        return Activity;
      case 'Shield':
        return Shield;
      case 'Settings':
        return Settings;
      default:
        return Layers;
    }
  };

  // Robust matching for active navigation tab
  const isTabMatching = (currentTab: string, targetTab: string, moduleId?: string): boolean => {
    if (currentTab === targetTab) return true;
    const c = currentTab.toLowerCase();
    const t = targetTab.toLowerCase();

    if (t === 'dashboard' && (c === 'dashboard' || c === 'overview')) return true;
    if ((t === 'ai-master-console' || t === 'master-console' || t === 'console') && (c === 'ai-master-console' || c === 'master-console' || c === 'console' || c === 'launcher-console' || c === 'm2-master-console')) return true;
    if (t === 'manual-development' && (c === 'manual-development' || c === 'manual-dev' || c === 'manual-workspace' || c === 'module-001')) return true;
    if (t === 'ai-console' && (c === 'ai-console' || c === 'mod-ai-console' || c === 'ai-core')) return true;
    if (t === 'preview' && (c === 'preview' || c === 'preview-center' || c === 'preview-module' || c === 'mod-004' || c === 'module-004' || c === 'preview-only')) return true;
    if (t === 'finalize-app' && (c === 'finalize-app' || c === 'finalize' || c === 'finalize-app-module' || c === 'app-finalize' || c === 'application-lifecycle' || c === 'app-lifecycle' || c === 'mod-008' || c === 'module-008')) return true;
    if (t === 'advanced-system' && (c === 'advanced-system' || c === 'advanced' || c === 'settings' || c === 'system' || c === 'system-info' || c === 'diagnostics')) return true;
    if (t === 'global-communication' && (c === 'global-communication' || c === 'global-communication-center' || c === 'communication' || c === 'global-comm' || c === 'comm-center' || c === 'mod-007' || c === 'module-007')) return true;
    if (t === 'setlite' && (c === 'setlite' || c === 'satellite' || c === 'sat' || c === 'setlite-monitor' || c === 'mod-011' || c === 'module-011' || c === 'satellite-telemetry')) return true;
    if (t === 'm2-cybersecurity' && (c === 'm2-cybersecurity' || c === 'cybersecurity' || c === 'cyber' || c === 'mod-m2-cyber' || c === 'm2-crack' || c === 'guardian')) return true;
    if (t === 'm2-trading' && (c === 'm2-trading' || c === 'trading' || c === 'trade' || c === 'ai-trading' || c === 'mod-m2-trading')) return true;
    if (t === 'academy' && (c === 'academy' || c === 'm2-academy' || c === 'mod-m2-academy' || c === 'academy-workspace')) return true;
    if (t === 'm2-knowledge' && (c === 'm2-knowledge' || c === 'knowledge' || c === 'mod-m2-knowledge' || c === 'knowledge-engine')) return true;
    if (t === 'verification' && (c === 'verification' || c === 'm2-verification' || c === 'system-verification' || c === 'mod-m2-verify')) return true;
    if (t === 'app-identity' && (c === 'app-identity' || c === 'application-identity' || c === 'tracking-center' || c === 'mod-m2-app-identity')) return true;
    if (t === 'unified-infrastructure' && (c === 'unified-infrastructure' || c === 'infrastructure' || c === 'mod-infrastructure')) return true;
    if (t === 'm2-device-repair' && (c === 'm2-device-repair' || c === 'device-repair' || c === 'repair' || c === 'mod-device-repair' || c === 'm2-repair')) return true;
    if (t === 'health-check' && (c === 'health-check' || c === 'm2-health' || c === 'health' || c === 'system-health')) return true;
    if (t === 'm2-media' && (c === 'm2-media' || c === 'media' || c === 'm2media' || c === 'audio-player' || c === 'media-player' || c === 'quran' || c === 'mod-m2-media')) return true;
    if (t === 'm2-browser' && (c === 'm2-browser' || c === 'browser' || c === 'm2browser' || c === 'm2-browser-module' || c === 'web-browser')) return true;
    if (t === 'm2-module' && (c === 'm2-module' || c === 'child-tracker' || c === 'm2-child-tracker' || c === 'tracker' || c === 'mod-012' || c === 'module-012')) return true;
    if (t === 'm2-alpha' && (c === 'm2-alpha' || c === 'alpha' || c === 'm2alpha' || c === 'mod-m2-alpha' || c === 'voice-assistant' || c === 'assistant')) return true;
    if (t === 'live-module-registry' && (c === 'live-module-registry' || c === 'visibility-engine' || c === 'nav-004' || c === 'module-registry' || c === 'modules')) return true;
    if (t === 'database' && (c === 'database' || c === 'db' || c === 'mod-005-db')) return true;
    if (t === 'update-center' && (c === 'update-center' || c === 'update' || c === 'updates' || c === 'update-center-module' || c === 'mod-005' || c === 'module-005')) return true;
    if (t === 'backup-recovery' && (c === 'backup-recovery' || c === 'backup-center' || c === 'backup' || c === 'recovery' || c === 'mod-013-backup')) return true;
    if (t === 'themes' && (c === 'themes' || c === 'themes-manager' || c === 'theme-manager' || c === 'theme' || c === 'themes-module' || c === 'mod-003' || c === 'module-003')) return true;
    if (t === 'health-ai-monitor' && (c === 'health-ai-monitor' || c === 'health-ai' || c === 'ai-monitoring' || c === 'health-monitoring' || c === 'mod-006' || c === 'module-006')) return true;
    if (t === 'crashed-centre' && (c === 'crashed-centre' || c === 'crashed-center' || c === 'crash-centre' || c === 'crash-center' || c === 'm2-crashed-centre' || c === 'mod-crashed-centre')) return true;
    if (t === 'universal-package' && (c === 'universal-package' || c === 'universal-package-engine' || c === 'package-hub' || c === 'packages' || c === 'package-engine' || c === 'm2pkg' || c === '23' || c === 'module-023' || c === 'mod-023')) return true;

    if (moduleId && c === moduleId.toLowerCase()) return true;
    return false;
  };

  const handleToggleGroup = (groupId: NavigationGroupId) => {
    if (expandedGroupId === groupId) {
      setExpandedGroupId('' as NavigationGroupId);
    } else {
      setExpandedGroupId(groupId);
    }
  };

  const closeMobileNav = () => {
    if (setIsMobileOpen) {
      setIsMobileOpen(false);
    }
  };

  // Register Future Module Handler
  const handleRegisterFutureModule = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError(null);
    setRegisterSuccess(null);

    if (!newModId || !newModName || !newModLabel || !newModRoute) {
      setRegisterError('Please provide Module ID, Module Name, Display Label, and Route.');
      return;
    }

    const nextSeq = Math.max(...realModules.map((m) => m.navigation.order), 24) + 1;
    const formattedId = newModId.trim().toUpperCase();

    const candidate: Partial<AuthoritativeRealModule> = {
      id: formattedId,
      name: newModName.trim(),
      version: '1.0.0',
      status: 'ACTIVE',
      description: newModDesc.trim() || `Authoritative Feature Module ${newModName} queued at position ${nextSeq}.`,
      registry: {
        registeredAt: new Date().toISOString(),
        registrationSequence: nextSeq,
        authoritativeTier: 'INTELLIGENCE',
        classification: 'FEATURE',
        checksumSha256: `sha256:${Date.now().toString(16)}`,
        isGlobalDashboard: false,
        author: 'SYSTEM_OPERATOR',
        registrationRuleApplied: true,
        governingRule: 'GVR-FUTURE-MODULE-NAV-QUEUE-2026',
      },
      navigation: {
        targetTab: newModRoute.trim().toLowerCase().replace(/^\//, ''),
        label: newModLabel.trim(),
        iconName: 'Boxes',
        navGroup: (newModCategory as any) || 'INTELLIGENCE',
        navPlacement: 'M2 MASTER → DASHBOARD → NAVIGATION BAR → FEATURE QUEUE',
        order: nextSeq,
        badge: `MOD ${nextSeq < 10 ? `0${nextSeq}` : nextSeq}`,
        showInAllRealModulesNav: true,
        visibleInNavbar: true,
      },
      permissions: {
        requiredRole: 'DEVELOPER',
        minTier: 2,
        authRequired: true,
        permissions: ['PERM_FEATURE_ACCESS', 'PERM_VIEW'],
        zeroTrustEnforced: true,
      },
      integration: {
        apiEndpoints: [`/api/${newModRoute.trim().toLowerCase()}`],
        dependencies: ['KM-001-CORE-KERNEL'],
        providesHooks: [],
        telemetryEnabled: true,
        fatherSyncCompatible: true,
        cveClassification: 'FEATURE_MODULE',
        healthPollerIntervalSeconds: 30,
      },
    };

    const res = await m2AuthoritativeModuleRegistryService.executeRegistryLifecycle(
      'REGISTER',
      candidate as AuthoritativeRealModule,
      'SYSTEM_OPERATOR'
    );

    if (res.success) {
      setRegisterSuccess(`Module "${newModLabel}" successfully registered at queue position #${nextSeq}!`);
      setRealModules(m2AuthoritativeModuleRegistryService.getAllRealModules());
      setTimeout(() => {
        setShowRegisterFutureModal(false);
        setNewModId('');
        setNewModName('');
        setNewModLabel('');
        setNewModRoute('');
        setNewModDesc('');
        setRegisterSuccess(null);
        setActiveTab(candidate.navigation!.targetTab);
      }, 1000);
    } else {
      setRegisterError(res.errors.join(' | '));
    }
  };

  // Authoritative Navigation Flow:
  // NAV ITEM → MODULE ID → REGISTRY → VALIDATED MODULE DEFINITION → PERMISSION CHECK → ROUTE → MODULE COMPONENT
  const handleAuthoritativeNavigation = (mod: AuthoritativeRealModule) => {
    try {
      if (!mod || !mod.id) {
        console.warn('[M2 NAV] Missing module definition, falling back to Dashboard');
        setActiveTab('dashboard');
        closeMobileNav();
        return;
      }
      const registered = m2AuthoritativeModuleRegistryService.getModuleById(mod.id);
      if (!registered || !registered.navigation?.targetTab) {
        console.warn(`[M2 NAV] Module ${mod.id} target route unresolved, routing to dashboard.`);
        setActiveTab('dashboard');
        closeMobileNav();
        return;
      }
      setActiveTab(registered.navigation.targetTab);
      closeMobileNav();
    } catch (err) {
      console.error('[M2 NAV] Authoritative navigation dispatch error:', err);
      setActiveTab('dashboard');
      closeMobileNav();
    }
  };

  return (
    <>
      {/* Mobile / Tablet Dark Backdrop Overlay */}
      {isMobileOpen && (
        <div
          onClick={closeMobileNav}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[90] lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Authoritative Glassmorphism Navigation Aside V3:
          - Desktop (lg:): static, persistent, collapsible between expanded (w-80) and icon mode (w-16)
          - Mobile / Tablet (< lg:): fluid responsive slide-out drawer with touch scrolling and auto-close
      */}
      <aside
        id="m2-authoritative-sidebar"
        data-testid="m2-glassy-sidebar-v3"
        className={`relative border-r flex flex-col justify-between shadow-2xl transition-all duration-300 ease-in-out pointer-events-auto backdrop-blur-2xl ${
          isJarvis
            ? 'bg-gradient-to-b from-[#020a17]/95 via-[#031224]/92 to-[#020814]/95 border-cyan-500/30 text-cyan-100 shadow-[4px_0_30px_rgba(6,182,212,0.18)]'
            : 'bg-gradient-to-b from-[#050e24]/92 via-[#030c1e]/88 to-[#020716]/94 border-cyan-500/20 text-slate-100 shadow-[0_8px_32px_rgba(0,180,216,0.14)]'
        } ${
          isMobileOpen
            ? 'fixed inset-y-0 left-0 w-80 max-w-[85vw] px-3.5 z-[100] flex flex-col h-[100dvh]'
            : isCollapsed
            ? 'hidden lg:flex lg:w-16 lg:px-2 lg:static lg:shrink-0 lg:z-20'
            : 'hidden lg:flex lg:w-80 lg:px-3 lg:static lg:shrink-0 lg:z-20'
        }`}
      >
        {/* Subtle Ambient Glass Highlight Gradients */}
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-blue-500/5 to-violet-500/5 pointer-events-none rounded-inherit" />

        {/* TOP LOCKED SECTION: Header, Branding & Feature Modules Button */}
        <div className="relative z-10 space-y-2.5 shrink-0 pt-3 pb-1">
          {/* M2 Master AI Branding & Badge (Expanded Mode / Mobile) */}
          {(!isCollapsed || isMobileOpen) && (
            <div className="flex items-center justify-between px-1.5 py-1 rounded-xl bg-slate-900/40 border border-cyan-500/20 shadow-[0_0_12px_rgba(6,182,212,0.1)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500/25 via-blue-600/30 to-violet-600/25 border border-cyan-400/50 shadow-[0_0_12px_rgba(6,182,212,0.35)] shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-mono font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-blue-100 to-indigo-200">
                      M2 AI MASTER
                    </span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                      V3
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <span className="relative flex h-2 w-2 items-center justify-center shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-90 duration-1000" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,1)]" />
                </span>
                <span className="text-[9px] font-mono text-cyan-300/80 font-bold">GLASSY</span>
              </div>
            </div>
          )}

          {/* Header & Controls — Red Theme matching Nav Bar Exit Button */}
          <div className="flex items-center justify-between p-2 rounded-xl bg-gradient-to-r from-rose-950/90 via-red-950/80 to-rose-950/90 border-2 border-rose-500/80 shadow-[0_0_12px_rgba(244,63,94,0.3)]">
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1.5 rounded-lg bg-rose-500/25 text-rose-300 border border-rose-500/60 shadow-[0_0_10px_rgba(244,63,94,0.4)] shrink-0">
                <Sliders className="h-4 w-4 text-rose-300" />
              </div>
              {(!isCollapsed || isMobileOpen) && (
                <h2 className="text-xs font-mono font-black text-rose-100 tracking-wider truncate">
                  NAVIGATION BAR
                </h2>
              )}
            </div>

            {/* Exactly ONE button to toggle (close and open) the navigation bar */}
            <button
              type="button"
              id="btn-toggle-navbar"
              onClick={() => {
                if (typeof window !== "undefined" && window.innerWidth < 1024) {
                  closeMobileNav();
                } else if (setIsCollapsed) {
                  setIsCollapsed(!isCollapsed);
                }
              }}
              className="p-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900/90 text-rose-200 hover:text-white border border-rose-500/60 hover:border-rose-400 transition-all cursor-pointer flex items-center justify-center shadow-[0_0_8px_rgba(244,63,94,0.25)] active:scale-95 shrink-0"
              title={isCollapsed ? "Open / Expand Navigation Bar (⌘B)" : "Close / Collapse Navigation Bar (⌘B)"}
              aria-label="Toggle Navigation Bar"
            >
              {isCollapsed && !isMobileOpen ? (
                <PanelLeftOpen className="h-4 w-4 text-rose-300" />
              ) : isMobileOpen ? (
                <X className="h-4 w-4 text-rose-300" />
              ) : (
                <PanelLeftClose className="h-4 w-4 text-rose-300" />
              )}
            </button>
          </div>

          {/* + Feature Modules Button */}
          <div className="px-0.5 pt-0.5">
            <button
              onClick={() => setShowRegisterFutureModal(true)}
              className={`w-full flex items-center justify-center gap-2 ${
                isCollapsed && !isMobileOpen ? 'p-2' : 'px-3 py-2'
              } rounded-xl bg-gradient-to-r from-cyan-950/80 via-blue-950/70 to-cyan-950/80 hover:from-cyan-900/90 hover:to-blue-900/90 text-cyan-200 border border-cyan-400/50 hover:border-cyan-300 text-xs font-mono font-bold transition-all shadow-[0_0_12px_rgba(6,182,212,0.2)] cursor-pointer group active:scale-[0.98]`}
              title="Add a new feature module to the navigation registry"
            >
              <PlusCircle className="w-4 h-4 text-cyan-400 group-hover:rotate-90 transition-transform duration-300 shrink-0" />
              {(!isCollapsed || isMobileOpen) && <span className="truncate">Add Feature Module</span>}
            </button>
          </div>
        </div>

        {/* MIDDLE SCROLLABLE SECTION: 30 Real Modules List + Hierarchy Groups */}
        <div
          onScroll={() => {
            if (hoveredModuleData) setHoveredModuleData(null);
          }}
          className="relative z-10 flex-1 overflow-y-auto space-y-1.5 pr-1 min-h-0 custom-scrollbar overscroll-y-auto touch-pan-y"
        >
          {/* Authoritative Real Modules 1-30 with Glassmorphism V3 Styling */}
          <div className="space-y-1">
            {realModules.map((mod) => {
              try {
                const isActive = isTabMatching(activeTab, mod.navigation.targetTab, mod.id);
                return (
                  <button
                    key={mod.id}
                    data-no-3d="true"
                    data-nav-type="authoritative-module"
                    onMouseEnter={() => {
                      if (isActive) return;
                      const items: string[] = [];
                      if (mod.ownedCmds && mod.ownedCmds.length > 0) {
                        for (const cmd of mod.ownedCmds) {
                          if (cmd.sections) {
                            for (const sec of cmd.sections) {
                              if (sec.sectionName) items.push(sec.sectionName);
                              if (sec.subsections) {
                                for (const sub of sec.subsections) {
                                  items.push(sub);
                                }
                              }
                            }
                          }
                        }
                      }
                      if (items.length === 0 && mod.integration?.dependencies?.length) {
                        items.push(...mod.integration.dependencies.map((d: string) => `Integration: ${d}`));
                      }
                      if (items.length === 0) {
                        items.push(
                          'Operational dashboard controls',
                          'Real-time metrics & health poller',
                          'Security authorization rules'
                        );
                      }

                      setHoveredModuleData({
                        id: mod.id,
                        name: mod.name,
                        label: mod.navigation.label || mod.name,
                        version: mod.version,
                        status: mod.status,
                        description: mod.description,
                        targetTab: mod.navigation.targetTab,
                        category: mod.registry?.authoritativeTier || 'CORE',
                        badge: mod.navigation.badge,
                        items: items.slice(0, 5),
                        isSubsection: false,
                      });
                    }}
                    onMouseLeave={() => setHoveredModuleData(null)}
                    onClick={() => {
                      setHoveredModuleData(null);
                      handleAuthoritativeNavigation(mod);
                    }}
                    className={`relative w-full flex items-center ${
                      isCollapsed && !isMobileOpen ? 'justify-center p-2.5' : 'justify-between px-2.5 py-2'
                    } rounded-xl text-xs font-mono transition-all duration-200 cursor-pointer group ${
                      isActive
                        ? "border border-cyan-400/80 bg-gradient-to-r from-cyan-500/25 via-blue-500/20 to-cyan-950/40 text-cyan-100 shadow-[0_0_16px_rgba(6,182,212,0.35),inset_0_1px_1px_rgba(255,255,255,0.2)] font-bold ring-1 ring-cyan-400/30"
                        : "border border-cyan-500/10 hover:border-cyan-400/40 bg-slate-900/35 hover:bg-slate-800/60 text-slate-300 hover:text-cyan-100 hover:shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                    }`}
                    title={`${mod.name} (${mod.id})`}
                    aria-label={mod.navigation.label || mod.name}
                  >
                    {/* Active Cyan Neon Indicator Bar */}
                    {isActive && (
                      <div className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.95)]" />
                    )}

                    <div className="flex items-center gap-2.5 min-w-0 pl-1">
                      {getModuleIcon(mod.navigation.iconName, isActive)}
                      {(!isCollapsed || isMobileOpen) && (
                        <span className="truncate font-semibold tracking-wide text-left">
                          {mod.navigation.label || mod.name}
                        </span>
                      )}
                    </div>
                    {(!isCollapsed || isMobileOpen) && mod.navigation.badge && (
                      <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border shrink-0 transition-colors ${
                        isActive
                          ? "bg-cyan-500/30 text-cyan-200 border-cyan-400/60 shadow-[0_0_8px_rgba(34,211,238,0.3)] font-bold"
                          : "bg-slate-900/80 text-cyan-300/80 border-slate-700/80"
                      }`}>
                        {mod.navigation.badge}
                      </span>
                    )}
                  </button>
                );
              } catch (err) {
                console.error(`[M2 NAV] Error rendering module ${mod?.id}:`, err);
                return null;
              }
            })}
          </div>

                {/* Optional Hierarchy Accordion Toggle */}
                <div className="pt-2">
                  <button
                    onClick={() => setShowHierarchyAccordion(!showHierarchyAccordion)}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[10px] font-mono text-slate-400 hover:text-slate-200 bg-slate-900/50 border border-slate-800/80 hover:border-slate-700 transition-all cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-cyan-400" />
                      NAV SERIAL GROUPS (NAV-001..003)
                    </span>
                    {showHierarchyAccordion ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  {showHierarchyAccordion && (
                    <div className="nav-sections mt-2 space-y-1.5 pl-1 border-l-2 border-slate-800">
                      {groups.map((group) => {
                        const IconComponent = getGroupIcon(group.iconName);
                        const isExpanded = expandedGroupId === group.id;
                        const hasActiveChild = group.items.some((item) => item.targetTab === activeTab);
                        const isGroupActive = hasActiveChild || group.id === activeTab;

                        return (
                          <div
                            key={group.id}
                            className={`rounded-lg transition-all duration-200 ${
                              isGroupActive
                                ? 'border-2 border-cyan-400 bg-slate-900/95'
                                : isExpanded
                                ? 'border border-slate-700 bg-slate-900/60'
                                : 'border border-slate-800/80 bg-slate-950/60'
                            }`}
                          >
                            <button
                              data-no-3d="true"
                              data-nav-type="section"
                              onClick={() => handleToggleGroup(group.id)}
                              className="nav-section w-full flex items-center justify-between p-2 text-xs font-bold focus:outline-none rounded-lg cursor-pointer text-left"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <IconComponent className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1">
                                    <span className="font-mono text-[9px] text-blue-400 font-bold">{group.code}</span>
                                    <span className="text-[11px] font-bold text-slate-200 truncate">{group.title}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="text-[9px] font-mono text-slate-400 bg-slate-900 px-1 py-0.2 rounded border border-slate-800">
                                  {group.items?.length || 0}
                                </span>
                                {isExpanded ? (
                                  <ChevronDown className="h-3.5 w-3.5 text-cyan-300" />
                                ) : (
                                  <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                                )}
                              </div>
                            </button>

                            {isExpanded && (
                              <div className="nav-sections px-2 pb-2 pt-1 space-y-1 border-t border-slate-800/60">
                                {(group.items || []).map((item) => {
                                  const isActive = activeTab === item.targetTab;
                                  return (
                                    <button
                                      key={item.id}
                                      data-no-3d="true"
                                      data-nav-type="subsection"
                                      onMouseEnter={() => {
                                        if (isActive) return;
                                        setHoveredModuleData({
                                          id: item.id,
                                          name: item.label,
                                          label: item.label,
                                          version: '1.0.0',
                                          status: 'ACTIVE',
                                          description: item.description || `M2 Workspace Function & Navigation Route: ${item.label}`,
                                          targetTab: item.targetTab,
                                          badge: item.badge,
                                          category: group.title || 'WORKSPACES',
                                          items: [
                                            `Target Route: ${item.targetTab}`,
                                            item.badge ? `Classification: ${item.badge}` : 'Integrated Module View',
                                            'Direct Click-To-Open Navigation Route'
                                          ],
                                          isSubsection: true,
                                        });
                                      }}
                                      onMouseLeave={() => setHoveredModuleData(null)}
                                      onClick={() => {
                                        setHoveredModuleData(null);
                                        setActiveTab(item.targetTab);
                                        if (onOpenWorkspaceWindow) {
                                          onOpenWorkspaceWindow(item);
                                        }
                                        closeMobileNav();
                                      }}
                                      className={`nav-subsection w-full flex items-center justify-between px-2 py-1 rounded-md text-[11px] transition-all cursor-pointer text-left ${
                                        isActive
                                          ? 'active bg-cyan-500/20 text-cyan-200 font-bold border border-cyan-400'
                                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                                      }`}
                                    >
                                      <span className="truncate">{item.label}</span>
                                      {item.badge && (
                                        <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-slate-900 text-slate-400 border border-slate-800 shrink-0">
                                          {item.badge}
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

        {/* Collapsed Mode Bottom Controls */}
        {isCollapsed && !isMobileOpen && (
          <div className="relative z-10 pt-2 border-t border-cyan-500/20 flex flex-col items-center gap-2">
            <button
              id="sidebar-collapsed-advanced-system-btn"
              onClick={() => setActiveTab('advanced-system')}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isTabMatching(activeTab, 'advanced-system')
                  ? 'bg-cyan-950/90 text-cyan-200 border-cyan-400 shadow-[0_0_14px_rgba(6,182,212,0.45)] ring-1 ring-cyan-300'
                  : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-cyan-300 border-cyan-500/20 hover:border-cyan-400/50'
              }`}
              title="Advanced & System Information Center"
            >
              <Sliders className="h-4 w-4" />
            </button>
            <button
              onClick={() => setShowRestartModal(true)}
              className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-cyan-950/80 text-cyan-400 hover:text-cyan-200 border border-cyan-500/20 hover:border-cyan-400/50 transition-all cursor-pointer shadow-sm"
              title="Restart Launcher System"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              onClick={() => setShowExitModal(true)}
              className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-rose-950/80 text-rose-400 hover:text-rose-200 border border-rose-500/25 hover:border-rose-400/60 transition-all cursor-pointer shadow-sm"
              title="Exit Application Session"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Expanded Mode: LOCKED BOTTOM SECTION (Advanced & System + Restart & Exit Always Visible) */}
        {(!isCollapsed || isMobileOpen) && (
          <div className="relative z-10 shrink-0 sticky bottom-0 z-30 pt-2.5 pb-2 border-t border-cyan-500/20 bg-[#020a17]/95 backdrop-blur-2xl mt-auto space-y-2 shadow-[0_-12px_28px_rgba(0,0,0,0.6)]">
            {/* Centralized Advanced & System Information Center Navigation Button */}
            <button
              id="sidebar-advanced-system-btn"
              onClick={() => {
                setActiveTab('advanced-system');
                if (setIsMobileOpen) setIsMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-mono transition-all cursor-pointer group ${
                isTabMatching(activeTab, 'advanced-system')
                  ? 'border-cyan-400 bg-gradient-to-r from-cyan-950/90 via-slate-900 to-cyan-950/90 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.35)] ring-1 ring-cyan-400/50'
                  : 'border-cyan-500/20 bg-slate-900/70 hover:border-cyan-400/50 hover:bg-slate-800/80 text-slate-300 hover:text-cyan-200 shadow-sm'
              }`}
              title="Open the Centralized Advanced & System Information Center"
            >
              <div className="flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-cyan-400 group-hover:rotate-90 transition-transform duration-300" />
                <span className="font-bold tracking-wide">Advanced & System</span>
              </div>
              <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-transform" />
            </button>

            {/* Exit and Restart Buttons Locked Directly Under Advanced & System */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setShowRestartModal(true)}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-gradient-to-r from-cyan-950/90 via-blue-950/90 to-cyan-950/90 hover:from-cyan-900 hover:to-blue-900 text-cyan-200 border-2 border-cyan-400/80 shadow-[0_0_12px_rgba(34,211,238,0.4)] transition-all cursor-pointer group"
                title="Restart Launcher System"
              >
                <RotateCcw className="h-3.5 w-3.5 text-cyan-300 group-hover:rotate-180 transition-transform duration-500" />
                <span className="font-mono text-xs font-black tracking-wide text-cyan-100">RESTART</span>
              </button>

              <button
                onClick={() => setShowExitModal(true)}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-gradient-to-r from-rose-950/90 via-red-950/90 to-rose-950/90 hover:from-rose-900 hover:to-red-900 text-rose-200 border-2 border-rose-500/80 shadow-[0_0_12px_rgba(244,63,94,0.3)] transition-all cursor-pointer group"
                title="Exit Application Session"
              >
                <LogOut className="h-3.5 w-3.5 text-rose-300 group-hover:translate-x-0.5 transition-transform" />
                <span className="font-mono text-xs font-black tracking-wide text-rose-100">EXIT</span>
              </button>
            </div>
          </div>
        )}

      </aside>

      {/* ========================================================================= */}
      {/* HOVER DETAIL POPUP: ALWAYS ANCHORED AT TOP OF PAGE NEAR NAVIGATION HEADER  */}
      {/* ULTRA-HIGH Z-INDEX (z-[99999999]) - NEVER UNDER AVATARS OR FOOTER BARS    */}
      {/* ========================================================================= */}
      {hoveredModuleData && (
        <div
          data-testid="m2-nav-module-hover-card"
          className="fixed z-[99999999] w-80 sm:w-96 pointer-events-none transition-all duration-200 animate-in fade-in-50 zoom-in-95"
          style={{
            top: '70px',
            left: isCollapsed && !isMobileOpen ? '76px' : isMobileOpen ? '16px' : '330px',
          }}
        >
          <div className="bg-gradient-to-br from-[#020b1c]/95 via-[#031938]/92 to-[#010916]/96 backdrop-blur-3xl border-2 border-cyan-400/80 rounded-2xl p-4 shadow-[0_16px_50px_rgba(6,182,212,0.45),0_0_25px_rgba(0,0,0,0.9)] ring-1 ring-cyan-300/50 text-left space-y-3 max-h-[calc(100vh-85px)] overflow-y-auto custom-scrollbar">
            {/* Top Banner Tag */}
            <div className="flex items-start justify-between gap-2 border-b border-cyan-500/30 pb-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 font-bold shrink-0">
                    {hoveredModuleData.id}
                  </span>
                  {hoveredModuleData.version && (
                    <span className="text-[9px] font-mono text-cyan-300/80">
                      v{hoveredModuleData.version}
                    </span>
                  )}
                  {hoveredModuleData.badge && (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-400/40">
                      {hoveredModuleData.badge}
                    </span>
                  )}
                </div>
                <h4 className="text-xs font-mono font-black text-white tracking-wide truncate mt-1 drop-shadow-sm">
                  {hoveredModuleData.label}
                </h4>
              </div>

              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-[9px] font-mono font-bold shrink-0 backdrop-blur-md shadow-[0_0_12px_rgba(16,185,129,0.35)]">
                <span className="relative flex h-2 w-2 items-center justify-center shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-95 duration-1000" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-300 shadow-[0_0_10px_rgba(52,211,153,1)]" />
                </span>
                <span>{hoveredModuleData.status || 'ACTIVE'}</span>
              </div>
            </div>

            {/* Description */}
            {hoveredModuleData.description && (
              <p className="text-[11px] text-slate-100 font-sans leading-relaxed bg-slate-900/60 border border-slate-800/80 rounded-xl p-2.5">
                {hoveredModuleData.description}
              </p>
            )}

            {/* Contents & Capabilities List */}
            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center justify-between text-[10px] font-mono font-bold text-cyan-200 uppercase tracking-wider">
                <span>Abubuwan Ciki (Contents):</span>
                <span className="text-cyan-300/80 font-normal">
                  {hoveredModuleData.targetTab}
                </span>
              </div>
              <ul className="space-y-1 text-[11px] text-slate-100 font-sans">
                {(hoveredModuleData.items || []).map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-slate-100 bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-lg">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                    <span className="truncate">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer Tip */}
            <div className="pt-2 border-t border-cyan-500/20 flex items-center justify-between text-[9px] font-mono text-cyan-200">
              <span>
                {isTabMatching(activeTab, hoveredModuleData.targetTab, hoveredModuleData.id)
                  ? '● Currently Active'
                  : 'Click to open module / function'}
              </span>
              <span className="text-cyan-300/70 font-semibold uppercase">
                {hoveredModuleData.category || 'CORE'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* REGISTER FUTURE MODULE MODAL */}
      {showRegisterFutureModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-2xl border-2 border-cyan-400 bg-slate-900 p-6 shadow-[0_0_40px_rgba(34,211,238,0.4)] space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.5)]">
                  <PlusCircle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-cyan-100 tracking-wide font-mono">
                    REGISTER FUTURE MODULE
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Append new Feature Module to Navigation Bar Queue (Position #{realModules.length + 1})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowRegisterFutureModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {registerError && (
              <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/60 text-rose-300 text-xs font-mono">
                {registerError}
              </div>
            )}

            {registerSuccess && (
              <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/60 text-emerald-300 text-xs font-mono">
                {registerSuccess}
              </div>
            )}

            <form onSubmit={handleRegisterFutureModule} className="space-y-3 font-mono text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                    Module ID *
                  </label>
                  <input
                    type="text"
                    value={newModId}
                    onChange={(e) => setNewModId(e.target.value)}
                    placeholder="MOD-CUSTOM-01"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 focus:border-cyan-400 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                    Module Name *
                  </label>
                  <input
                    type="text"
                    value={newModName}
                    onChange={(e) => {
                      setNewModName(e.target.value);
                      if (!newModLabel) setNewModLabel(e.target.value);
                    }}
                    placeholder="Neural Engine"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 focus:border-cyan-400 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                    Display Label (Nav Bar) *
                  </label>
                  <input
                    type="text"
                    value={newModLabel}
                    onChange={(e) => setNewModLabel(e.target.value)}
                    placeholder="Neural Engine"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 focus:border-cyan-400 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                    Route / TargetTab *
                  </label>
                  <input
                    type="text"
                    value={newModRoute}
                    onChange={(e) => setNewModRoute(e.target.value)}
                    placeholder="neural-engine"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 focus:border-cyan-400 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                  Category / Navigation Group
                </label>
                <select
                  value={newModCategory}
                  onChange={(e) => setNewModCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 focus:border-cyan-400 focus:outline-none"
                >
                  <option value="INTELLIGENCE">INTELLIGENCE (AI, Neural, Analytics)</option>
                  <option value="BUILD">BUILD (Workspaces, Compilation, Tools)</option>
                  <option value="CORE">CORE (System Foundations, Master Controls)</option>
                  <option value="COMMUNICATION">COMMUNICATION (Telemetry, RPC, Orbit)</option>
                  <option value="OPERATIONS">OPERATIONS (Repair, Health, Diagnostics)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                  Responsibility / Description
                </label>
                <textarea
                  value={newModDesc}
                  onChange={(e) => setNewModDesc(e.target.value)}
                  placeholder="Comprehensive description of the feature module's capabilities and operations."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 focus:border-cyan-400 focus:outline-none h-18 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRegisterFutureModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-mono font-bold transition-all cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl border-2 border-cyan-400 bg-cyan-500 text-slate-950 font-black text-xs font-mono shadow-[0_0_15px_rgba(34,211,238,0.6)] hover:bg-cyan-400 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <PlusCircle className="h-3.5 w-3.5" /> REGISTER TO QUEUE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESTART CONFIRMATION MODAL */}
      {showRestartModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border-2 border-cyan-400 bg-slate-900 p-6 shadow-[0_0_40px_rgba(34,211,238,0.4)] space-y-4 text-left">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.5)]">
                <RotateCcw className="h-6 w-6 animate-spin-slow" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-cyan-100 tracking-wide font-mono">
                  RESTART LAUNCHER SYSTEM
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  Soft Reboot & Re-sync Navigation State
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-mono bg-slate-950/80 p-3 rounded-xl border border-slate-800">
              Are you sure you want to restart the application? This will re-initialize system modules, flush cached state, and reload active workspace windows.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowRestartModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-mono font-bold transition-all cursor-pointer"
              >
                CANCEL
              </button>
              <button
                onClick={handleConfirmRestart}
                className="px-4 py-2 rounded-xl border-2 border-cyan-400 bg-cyan-500 text-slate-950 font-black text-xs font-mono shadow-[0_0_15px_rgba(34,211,238,0.6)] hover:bg-cyan-400 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" /> CONFIRM RESTART
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXIT CONFIRMATION MODAL */}
      {showExitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border-2 border-rose-500 bg-slate-900 p-6 shadow-[0_0_40px_rgba(244,63,94,0.4)] space-y-4 text-left">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.5)]">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-rose-100 tracking-wide font-mono">
                  EXIT APPLICATION SESSION
                </h3>
                <p className="text-xs text-rose-300/80 font-mono">
                  Power Down Launcher Services
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-mono bg-slate-950/80 p-3 rounded-xl border border-slate-800">
              Are you sure you want to quit the application? System background processes and navigation state will be suspended.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowExitModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-mono font-bold transition-all cursor-pointer"
              >
                CANCEL
              </button>
              <button
                onClick={handleConfirmExit}
                className="px-4 py-2 rounded-xl border-2 border-rose-400 bg-rose-600 text-white font-black text-xs font-mono shadow-[0_0_15px_rgba(244,63,94,0.6)] hover:bg-rose-500 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <LogOut className="h-3.5 w-3.5" /> CONFIRM EXIT
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL REBOOT OVERLAY */}
      {isRestarting && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 backdrop-blur-lg p-6 space-y-4 animate-in fade-in duration-300">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-cyan-500/30 border-t-cyan-400 animate-spin shadow-[0_0_30px_rgba(34,211,238,0.8)]" />
            <RotateCcw className="w-6 h-6 text-cyan-300 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="text-center space-y-1">
            <h2 className="text-lg font-black text-cyan-200 font-mono tracking-wider">
              RESTARTING APPLICATION...
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Re-initializing Application Runtime & Flushing Memory Caches
            </p>
          </div>
        </div>
      )}

      {/* FULL EXIT OVERLAY */}
      {isExited && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 p-6 space-y-6 text-center animate-in fade-in duration-300">
          <div className="p-5 rounded-3xl bg-rose-950/40 border-2 border-rose-500/80 shadow-[0_0_50px_rgba(244,63,94,0.4)]">
            <Power className="w-12 h-12 text-rose-400 animate-pulse" />
          </div>
          <div className="max-w-md space-y-2">
            <h1 className="text-2xl font-black text-rose-100 font-mono tracking-widest">
              SYSTEM POWERED OFF
            </h1>
            <p className="text-xs text-slate-400 font-mono leading-relaxed">
              The application session has been terminated safely. All navigation services and background registry workers are suspended.
            </p>
          </div>
          <button
            onClick={() => setIsExited(false)}
            className="px-6 py-3 rounded-2xl border-2 border-cyan-400 bg-cyan-500 text-slate-950 font-black text-sm font-mono shadow-[0_0_25px_rgba(34,211,238,0.7)] hover:bg-cyan-300 transition-all cursor-pointer flex items-center gap-2"
          >
            <Power className="w-4 h-4" /> POWER ON / RE-LAUNCH APP
          </button>
        </div>
      )}
    </>
  );
};
