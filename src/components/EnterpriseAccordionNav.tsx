// src/components/EnterpriseAccordionNav.tsx
// M2-CMD-NAV-001 — Curved Glassmorphism Smart Sidebar
// Preserves m2AuthoritativeModuleRegistryService as the single source of truth,
// enforces m2VisibilityEngine & m2AuthService RBAC permissions, and implements
// Auto-Hide, Tap-to-Lock, Dropdown Persistence (including nested submenus),
// mobile touch safety, and accessible keyboard navigation.

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Activity,
  AlertTriangle,
  Archive,
  BookOpen,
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
  EyeOff,
  FileCode,
  Globe,
  GraduationCap,
  Key,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Music,
  Package,
  Palette,
  PanelLeftClose,
  Pin,
  PinOff,
  PlusCircle,
  Power,
  Radio,
  RefreshCw,
  RotateCcw,
  Satellite,
  Server,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Terminal,
  TrendingUp,
  Upload,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { NavigationGroup, NavigationGroupId, NavigationItem, AISearchResult, ModuleExportPackage } from '../types';
import { SAMPLE_AUTHORIZED_MODULE_PACKAGES } from '../data/updateCenterData';
import { isValidSemver } from '../utils/m2Semver';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { AuthoritativeRealModule } from '../types/m2AuthoritativeRegistryTypes';
import { m2ModuleSkinControllerService } from '../services/m2ModuleSkinControllerService';
import { m2VisibilityEngine } from '../services/m2VisibilityEngine';
import { m2AuthService, M2AuthSessionData } from '../services/m2AuthService';
import {
  SmartSidebarState,
  SmartSidebarGroup,
  SmartSidebarModuleEntry,
  createInitialSmartSidebarState,
  transitionPointerEnter,
  transitionPointerLeave,
  transitionTriggerTap,
  transitionTogglePin,
  transitionExplicitClose,
  transitionToggleDropdown,
  transitionToggleNestedDropdown,
  transitionSelectionStart,
  transitionSelectionEnd,
  transitionAfterSelection,
  transitionSyncActiveModule,
  transitionEscapeKey,
  buildLogicalSidebarGroups,
} from '../services/m2SmartSidebarController';
import { BACK_PRIORITY, useM2BackLayer, useM2DirtyFormGuard } from '../hooks/useM2BackHandler';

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
  onRestartApp,
  onExitApp,
}) => {
  // Single Source of Truth Registry + Visibility Engine + Auth Session Subscriptions
  const [realModules, setRealModules] = useState<AuthoritativeRealModule[]>(() =>
    m2AuthoritativeModuleRegistryService.getAllRealModules()
  );
  const [visibilityVersion, setVisibilityVersion] = useState(0);
  const [authSession, setAuthSession] = useState<M2AuthSessionData | null>(() =>
    m2AuthService.getCurrentSession()
  );

  useEffect(() => {
    const syncModules = () => {
      setRealModules(m2AuthoritativeModuleRegistryService.getAllRealModules());
    };
    syncModules();
    const unsubReg = m2AuthoritativeModuleRegistryService.subscribe(syncModules);
    const unsubVis = m2VisibilityEngine.subscribe(() => {
      setVisibilityVersion((v) => v + 1);
      syncModules();
    });
    const unsubAuth = m2AuthService.subscribe((_isAuth, session) => {
      setAuthSession(session);
    });
    return () => {
      unsubReg();
      unsubVis();
      unsubAuth();
    };
  }, []);

  const [isJarvis, setIsJarvis] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isJarvisActive()
  );
  const [isGolden, setIsGolden] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isGoldenActive()
  );
  const [isCopper, setIsCopper] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isCopperActive()
  );
  const [isAzure, setIsAzure] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isAzureActive()
  );
  const [isViolet, setIsViolet] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isVioletActive()
  );
  const [isSolar, setIsSolar] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isSolarActive()
  );

  useEffect(() => {
    const syncSkins = () => {
      setIsJarvis(m2ModuleSkinControllerService.isJarvisActive());
      setIsGolden(m2ModuleSkinControllerService.isGoldenActive());
      setIsCopper(m2ModuleSkinControllerService.isCopperActive());
      setIsAzure(m2ModuleSkinControllerService.isAzureActive());
      setIsViolet(m2ModuleSkinControllerService.isVioletActive());
      setIsSolar(m2ModuleSkinControllerService.isSolarActive());
    };
    syncSkins();
    const unsubSkin = m2ModuleSkinControllerService.subscribe(syncSkins);
    return unsubSkin;
  }, []);

  const navTheme = useMemo(() => {
    if (isAzure) {
      return {
        iconActive: 'text-sky-300 drop-shadow-[0_0_8px_rgba(14,165,233,0.9)]',
        iconBase: 'text-sky-200/70 group-hover:text-sky-300',
        rowActiveText: 'text-sky-100 font-bold',
        rowIdle: 'border border-transparent hover:border-sky-400/40 bg-[#061635]/80 hover:bg-[#0B2452]/90 text-sky-100/85 hover:text-white',
        activeBar: 'bg-gradient-to-b from-sky-300 via-sky-500 to-cyan-400 shadow-[0_0_12px_rgba(14,165,233,0.95)]',
        focusRing: 'focus-visible:ring-sky-400',
        seqActive: 'text-sky-300',
        seqIdle: 'text-sky-400/70',
        nestedToggle: 'text-sky-300/75 hover:text-sky-200 hover:bg-sky-500/15 focus-visible:ring-sky-400',
        nestedArrowOpen: 'text-sky-300',
        nestedBorder: 'border-sky-500/35',
        nestedItem: 'text-sky-100/85 hover:text-white bg-[#061635]/75 hover:bg-sky-500/20 border-sky-500/25 hover:border-sky-400/50 focus-visible:ring-sky-400',
        nestedChevron: 'text-sky-400/75',
        triggerText: 'text-sky-200 focus-visible:ring-sky-300',
        triggerIcon: 'text-sky-300',
        triggerBar: 'bg-sky-400/90 shadow-[0_0_8px_rgba(14,165,233,0.9)]',
        backdrop: 'bg-[#030B1C]/80',
        divider: 'bg-sky-500/30',
        railActive: 'm2-curved-active-item text-sky-200',
        railDashIdle: 'bg-[#061635]/85 hover:bg-[#0B2452] text-sky-200/80 hover:text-white border border-sky-500/30',
        railModIdle: 'bg-[#05122B]/80 hover:bg-[#0B2452] text-sky-200/70 hover:text-sky-200 border border-sky-500/20',
        railExpand: 'bg-sky-500/15 hover:bg-sky-500/30 border-sky-400/45 text-sky-300',
        sidebarFrame: 'text-sky-50 ring-1 ring-sky-400/40',
        arcEdge: '#0284c7',
        arcMid: '#38bdf8',
        ambient: 'from-sky-500/[0.1] via-blue-600/[0.04]',
        subtitle: 'text-sky-200/85',
        pinActive: 'bg-sky-500/30 border-sky-300/70 text-sky-100 shadow-[0_0_10px_rgba(14,165,233,0.45)]',
        installBtn: 'bg-gradient-to-r from-[#061635] via-[#0B2452] to-[#061635] hover:from-[#0B2452] hover:to-[#103270] text-sky-100 border border-sky-400/45 hover:border-sky-300 shadow-[0_4px_14px_rgba(14,165,233,0.28)] focus-visible:ring-sky-400',
        bottomBorder: 'border-sky-500/25',
        advIdle: 'border-sky-500/30 bg-[#061635]/85 hover:border-sky-400/55 hover:bg-[#0B2452] text-sky-100 hover:text-white',
        advChevron: 'text-sky-300/75 group-hover:text-sky-200',
        restartBtn: 'bg-gradient-to-r from-[#061635] via-[#0B2452] to-[#061635] hover:from-[#0B2452] hover:to-[#103270] text-sky-100 border-sky-400/70 shadow-[0_0_12px_rgba(14,165,233,0.35)] focus-visible:ring-sky-300',
        restartText: 'text-sky-100',
        footerMuted: 'text-sky-200/70',
        footerAccent: 'text-sky-300/85',
        hoverCard: 'bg-gradient-to-br from-white/20 via-sky-950/60 to-blue-950/75 backdrop-blur-3xl border border-white/40 hover:border-sky-300/80 shadow-[0_16px_50px_rgba(14,165,233,0.42),0_0_25px_rgba(0,0,0,0.9)] ring-1 ring-sky-300/50 hover:ring-sky-200/80',
        modalShell: 'border-sky-400/75 bg-[#061635] shadow-[0_0_40px_rgba(14,165,233,0.35)]',
        modalDivider: 'border-sky-500/25',
        modalIconBox: 'bg-sky-500/20 text-sky-300 border-sky-400 shadow-[0_0_12px_rgba(14,165,233,0.45)]',
        modalTitle: 'text-sky-100',
        modalSubtitle: 'text-sky-200/75',
        modalTabActive: 'bg-sky-500 text-slate-950',
        modalInput: 'bg-[#030B1C] border-sky-500/35 text-sky-50 focus:border-sky-400',
        modalIconActive: 'bg-sky-500/25 border border-sky-400',
        modalSubmitBtn: 'border-sky-300 bg-sky-500 text-slate-950 shadow-[0_0_15px_rgba(14,165,233,0.55)] hover:bg-sky-400',
        modalBodyBox: 'text-sky-100/85 bg-[#030B1C]/85 border-sky-500/25',
        overlayBg: 'bg-[#030B1C]/95',
        overlaySolid: 'bg-[#030B1C]',
        overlaySpinner: 'border-sky-500/30 border-t-sky-400 shadow-[0_0_30px_rgba(14,165,233,0.8)]',
      };
    }
    if (isViolet) {
      return {
        iconActive: 'text-fuchsia-300 drop-shadow-[0_0_8px_rgba(168,85,247,0.9)]',
        iconBase: 'text-purple-200/70 group-hover:text-fuchsia-300',
        rowActiveText: 'text-purple-100 font-bold',
        rowIdle: 'border border-transparent hover:border-fuchsia-400/40 bg-[#1A0836]/80 hover:bg-[#2A0E57]/90 text-purple-100/85 hover:text-white',
        activeBar: 'bg-gradient-to-b from-fuchsia-300 via-purple-500 to-fuchsia-500 shadow-[0_0_12px_rgba(168,85,247,0.95)]',
        focusRing: 'focus-visible:ring-purple-400',
        seqActive: 'text-fuchsia-300',
        seqIdle: 'text-purple-300/70',
        nestedToggle: 'text-purple-300/75 hover:text-fuchsia-200 hover:bg-purple-500/15 focus-visible:ring-purple-400',
        nestedArrowOpen: 'text-fuchsia-300',
        nestedBorder: 'border-purple-500/35',
        nestedItem: 'text-purple-100/85 hover:text-white bg-[#1A0836]/75 hover:bg-purple-500/20 border-purple-500/25 hover:border-fuchsia-400/50 focus-visible:ring-purple-400',
        nestedChevron: 'text-fuchsia-400/75',
        triggerText: 'text-purple-200 focus-visible:ring-fuchsia-300',
        triggerIcon: 'text-fuchsia-300',
        triggerBar: 'bg-fuchsia-400/90 shadow-[0_0_8px_rgba(168,85,247,0.9)]',
        backdrop: 'bg-[#0D041C]/80',
        divider: 'bg-purple-500/30',
        railActive: 'm2-curved-active-item text-fuchsia-200',
        railDashIdle: 'bg-[#1A0836]/85 hover:bg-[#2A0E57] text-purple-200/80 hover:text-white border border-purple-500/30',
        railModIdle: 'bg-[#14062B]/80 hover:bg-[#2A0E57] text-purple-200/70 hover:text-fuchsia-200 border border-purple-500/20',
        railExpand: 'bg-purple-500/15 hover:bg-purple-500/30 border-purple-400/45 text-fuchsia-300',
        sidebarFrame: 'text-purple-50 ring-1 ring-purple-400/40',
        arcEdge: '#7e22ce',
        arcMid: '#e879f9',
        ambient: 'from-purple-500/[0.12] via-fuchsia-600/[0.04]',
        subtitle: 'text-fuchsia-200/85',
        pinActive: 'bg-purple-500/30 border-fuchsia-300/70 text-purple-100 shadow-[0_0_10px_rgba(168,85,247,0.45)]',
        installBtn: 'bg-gradient-to-r from-[#1A0836] via-[#2A0E57] to-[#1A0836] hover:from-[#2A0E57] hover:to-[#3A1475] text-purple-100 border border-purple-400/45 hover:border-fuchsia-300 shadow-[0_4px_14px_rgba(168,85,247,0.28)] focus-visible:ring-purple-400',
        bottomBorder: 'border-purple-500/25',
        advIdle: 'border-purple-500/30 bg-[#1A0836]/85 hover:border-fuchsia-400/55 hover:bg-[#2A0E57] text-purple-100 hover:text-white',
        advChevron: 'text-purple-300/75 group-hover:text-fuchsia-200',
        restartBtn: 'bg-gradient-to-r from-[#1A0836] via-[#2A0E57] to-[#1A0836] hover:from-[#2A0E57] hover:to-[#3A1475] text-purple-100 border-purple-400/70 shadow-[0_0_12px_rgba(168,85,247,0.35)] focus-visible:ring-fuchsia-300',
        restartText: 'text-purple-100',
        footerMuted: 'text-purple-200/70',
        footerAccent: 'text-fuchsia-300/85',
        hoverCard: 'bg-gradient-to-br from-white/20 via-purple-950/60 to-fuchsia-950/70 backdrop-blur-3xl border border-white/40 hover:border-fuchsia-300/80 shadow-[0_16px_50px_rgba(168,85,247,0.42),0_0_25px_rgba(0,0,0,0.9)] ring-1 ring-purple-300/50 hover:ring-fuchsia-200/80',
        modalShell: 'border-purple-400/75 bg-[#1A0836] shadow-[0_0_40px_rgba(168,85,247,0.35)]',
        modalDivider: 'border-purple-500/25',
        modalIconBox: 'bg-purple-500/20 text-fuchsia-300 border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.45)]',
        modalTitle: 'text-purple-100',
        modalSubtitle: 'text-purple-200/75',
        modalTabActive: 'bg-purple-500 text-white',
        modalInput: 'bg-[#0D041C] border-purple-500/35 text-purple-50 focus:border-fuchsia-400',
        modalIconActive: 'bg-purple-500/25 border border-fuchsia-400',
        modalSubmitBtn: 'border-fuchsia-300 bg-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.55)] hover:bg-purple-400',
        modalBodyBox: 'text-purple-100/85 bg-[#0D041C]/85 border-purple-500/25',
        overlayBg: 'bg-[#0D041C]/95',
        overlaySolid: 'bg-[#0D041C]',
        overlaySpinner: 'border-purple-500/30 border-t-fuchsia-400 shadow-[0_0_30px_rgba(168,85,247,0.8)]',
      };
    }
    if (isSolar) {
      return {
        iconActive: 'text-amber-300 drop-shadow-[0_0_8px_rgba(249,115,22,0.9)]',
        iconBase: 'text-orange-200/70 group-hover:text-amber-300',
        rowActiveText: 'text-orange-100 font-bold',
        rowIdle: 'border border-transparent hover:border-orange-400/40 bg-[#1B0C04]/80 hover:bg-[#2D1506]/90 text-orange-100/85 hover:text-white',
        activeBar: 'bg-gradient-to-b from-amber-300 via-orange-500 to-amber-500 shadow-[0_0_12px_rgba(249,115,22,0.95)]',
        focusRing: 'focus-visible:ring-orange-400',
        seqActive: 'text-amber-300',
        seqIdle: 'text-orange-400/70',
        nestedToggle: 'text-orange-300/75 hover:text-amber-200 hover:bg-orange-500/15 focus-visible:ring-orange-400',
        nestedArrowOpen: 'text-amber-300',
        nestedBorder: 'border-orange-500/35',
        nestedItem: 'text-orange-100/85 hover:text-white bg-[#1B0C04]/75 hover:bg-orange-500/20 border-orange-500/25 hover:border-amber-400/50 focus-visible:ring-orange-400',
        nestedChevron: 'text-amber-400/75',
        triggerText: 'text-orange-200 focus-visible:ring-amber-300',
        triggerIcon: 'text-amber-300',
        triggerBar: 'bg-orange-400/90 shadow-[0_0_8px_rgba(249,115,22,0.9)]',
        backdrop: 'bg-[#0B0603]/80',
        divider: 'bg-orange-500/30',
        railActive: 'm2-curved-active-item text-amber-200',
        railDashIdle: 'bg-[#1B0C04]/85 hover:bg-[#2D1506] text-orange-200/80 hover:text-white border border-orange-500/30',
        railModIdle: 'bg-[#140903]/80 hover:bg-[#2D1506] text-orange-200/70 hover:text-amber-200 border border-orange-500/20',
        railExpand: 'bg-orange-500/15 hover:bg-orange-500/30 border-orange-400/45 text-amber-300',
        sidebarFrame: 'text-orange-50 ring-1 ring-orange-400/40',
        arcEdge: '#ea580c',
        arcMid: '#fbbf24',
        ambient: 'from-orange-500/[0.12] via-amber-500/[0.04]',
        subtitle: 'text-amber-200/85',
        pinActive: 'bg-orange-500/30 border-amber-300/70 text-orange-100 shadow-[0_0_10px_rgba(249,115,22,0.45)]',
        installBtn: 'bg-gradient-to-r from-[#1B0C04] via-[#2D1506] to-[#1B0C04] hover:from-[#2D1506] hover:to-[#411E09] text-orange-100 border border-orange-400/45 hover:border-amber-300 shadow-[0_4px_14px_rgba(249,115,22,0.28)] focus-visible:ring-orange-400',
        bottomBorder: 'border-orange-500/25',
        advIdle: 'border-orange-500/30 bg-[#1B0C04]/85 hover:border-amber-400/55 hover:bg-[#2D1506] text-orange-100 hover:text-white',
        advChevron: 'text-orange-300/75 group-hover:text-amber-200',
        restartBtn: 'bg-gradient-to-r from-[#1B0C04] via-[#2D1506] to-[#1B0C04] hover:from-[#2D1506] hover:to-[#411E09] text-orange-100 border-orange-400/70 shadow-[0_0_12px_rgba(249,115,22,0.35)] focus-visible:ring-amber-300',
        restartText: 'text-orange-100',
        footerMuted: 'text-orange-200/70',
        footerAccent: 'text-amber-300/85',
        hoverCard: 'bg-gradient-to-br from-white/20 via-orange-950/60 to-amber-950/70 backdrop-blur-3xl border border-white/40 hover:border-amber-300/80 shadow-[0_16px_50px_rgba(249,115,22,0.42),0_0_25px_rgba(0,0,0,0.9)] ring-1 ring-orange-300/50 hover:ring-amber-200/80',
        modalShell: 'border-orange-400/75 bg-[#1B0C04] shadow-[0_0_40px_rgba(249,115,22,0.35)]',
        modalDivider: 'border-orange-500/25',
        modalIconBox: 'bg-orange-500/20 text-amber-300 border-orange-400 shadow-[0_0_12px_rgba(249,115,22,0.45)]',
        modalTitle: 'text-orange-100',
        modalSubtitle: 'text-orange-200/75',
        modalTabActive: 'bg-orange-500 text-stone-950',
        modalInput: 'bg-[#0B0603] border-orange-500/35 text-orange-50 focus:border-amber-400',
        modalIconActive: 'bg-orange-500/25 border border-amber-400',
        modalSubmitBtn: 'border-amber-300 bg-orange-500 text-stone-950 shadow-[0_0_15px_rgba(249,115,22,0.55)] hover:bg-orange-400',
        modalBodyBox: 'text-orange-100/85 bg-[#0B0603]/85 border-orange-500/25',
        overlayBg: 'bg-[#0B0603]/95',
        overlaySolid: 'bg-[#0B0603]',
        overlaySpinner: 'border-orange-500/30 border-t-amber-400 shadow-[0_0_30px_rgba(249,115,22,0.8)]',
      };
    }
    if (isCopper) {
      return {
        iconActive: 'text-orange-300 drop-shadow-[0_0_8px_rgba(234,88,12,0.85)]',
        iconBase: 'text-orange-200/65 group-hover:text-orange-300',
        rowActiveText: 'text-orange-100 font-bold',
        rowIdle: 'border border-transparent hover:border-orange-400/35 bg-[#1c0d0a]/75 hover:bg-[#301711]/85 text-orange-100/85 hover:text-orange-50',
        activeBar: 'bg-gradient-to-b from-orange-300 via-orange-500 to-amber-500 shadow-[0_0_12px_rgba(234,88,12,0.95)]',
        focusRing: 'focus-visible:ring-orange-400',
        seqActive: 'text-orange-300',
        seqIdle: 'text-orange-400/70',
        nestedToggle: 'text-orange-300/70 hover:text-orange-200 hover:bg-orange-500/15 focus-visible:ring-orange-400',
        nestedArrowOpen: 'text-orange-300',
        nestedBorder: 'border-orange-500/30',
        nestedItem: 'text-orange-100/85 hover:text-orange-200 bg-[#1c0d0a]/70 hover:bg-orange-500/15 border-orange-500/20 hover:border-orange-400/45 focus-visible:ring-orange-400',
        nestedChevron: 'text-orange-400/70',
        triggerText: 'text-orange-200 focus-visible:ring-orange-300',
        triggerIcon: 'text-orange-300',
        triggerBar: 'bg-orange-400/90 shadow-[0_0_8px_rgba(234,88,12,0.9)]',
        backdrop: 'bg-[#0f0705]/80',
        divider: 'bg-orange-500/35',
        railActive: 'm2-curved-active-item text-orange-200',
        railDashIdle: 'bg-[#1c0d0a]/85 hover:bg-[#301711] text-orange-200/80 hover:text-orange-100 border border-orange-500/25',
        railModIdle: 'bg-[#1a0c08]/75 hover:bg-[#301711] text-orange-200/65 hover:text-orange-200 border border-orange-500/20',
        railExpand: 'bg-orange-500/15 hover:bg-orange-500/30 border-orange-400/45 text-orange-300',
        sidebarFrame: 'text-orange-50 ring-1 ring-orange-400/35',
        arcEdge: '#c2410c',
        arcMid: '#fb923c',
        ambient: 'from-orange-500/[0.1] via-amber-600/[0.04]',
        subtitle: 'text-orange-200/85',
        pinActive: 'bg-orange-500/30 border-orange-300/70 text-orange-100 shadow-[0_0_10px_rgba(234,88,12,0.45)]',
        installBtn: 'bg-gradient-to-r from-[#2c150c] via-[#401e11] to-[#2c150c] hover:from-[#3d1d10] hover:to-[#542817] text-orange-200 border border-orange-400/45 hover:border-orange-300 shadow-[0_4px_14px_rgba(234,88,12,0.26)] focus-visible:ring-orange-400',
        bottomBorder: 'border-orange-500/25',
        advIdle: 'border-orange-500/30 bg-[#1c0d0a]/85 hover:border-orange-400/55 hover:bg-[#301711] text-orange-100 hover:text-orange-50',
        advChevron: 'text-orange-300/75 group-hover:text-orange-200',
        restartBtn: 'bg-gradient-to-r from-[#2c150c] via-[#452012] to-[#2c150c] hover:from-[#452012] hover:to-[#5b2a18] text-orange-200 border-orange-400/65 shadow-[0_0_12px_rgba(234,88,12,0.3)] focus-visible:ring-orange-300',
        restartText: 'text-orange-100',
        footerMuted: 'text-orange-200/70',
        footerAccent: 'text-orange-300/85',
        hoverCard: 'bg-gradient-to-br from-white/20 via-orange-950/55 to-amber-950/60 backdrop-blur-3xl border border-white/40 hover:border-orange-300/80 shadow-[0_16px_50px_rgba(234,88,12,0.4),0_0_25px_rgba(0,0,0,0.9)] ring-1 ring-orange-300/50 hover:ring-orange-200/80',
        modalShell: 'border-orange-400/75 bg-[#1c0d0a] shadow-[0_0_40px_rgba(234,88,12,0.3)]',
        modalDivider: 'border-orange-500/25',
        modalIconBox: 'bg-orange-500/20 text-orange-300 border-orange-400 shadow-[0_0_12px_rgba(234,88,12,0.45)]',
        modalTitle: 'text-orange-100',
        modalSubtitle: 'text-orange-200/75',
        modalTabActive: 'bg-orange-500 text-stone-950',
        modalInput: 'bg-[#0f0705] border-orange-500/35 text-orange-50 focus:border-orange-400',
        modalIconActive: 'bg-orange-500/25 border border-orange-400',
        modalSubmitBtn: 'border-orange-300 bg-orange-500 text-stone-950 shadow-[0_0_15px_rgba(234,88,12,0.5)] hover:bg-orange-400',
        modalBodyBox: 'text-orange-100/85 bg-[#0f0705]/85 border-orange-500/20',
        overlayBg: 'bg-[#0f0705]/95',
        overlaySolid: 'bg-[#0f0705]',
        overlaySpinner: 'border-orange-500/30 border-t-orange-400 shadow-[0_0_30px_rgba(234,88,12,0.75)]',
      };
    }
    if (isGolden) {
      return {
        iconActive: 'text-amber-300 drop-shadow-[0_0_8px_rgba(245,158,11,0.85)]',
        iconBase: 'text-amber-200/60 group-hover:text-amber-300',
        rowActiveText: 'text-amber-100 font-bold',
        rowIdle: 'border border-transparent hover:border-amber-400/35 bg-[#140e06]/70 hover:bg-[#22170a]/85 text-amber-100/85 hover:text-amber-100',
        activeBar: 'bg-gradient-to-b from-amber-300 via-yellow-400 to-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.95)]',
        focusRing: 'focus-visible:ring-amber-400',
        seqActive: 'text-amber-300',
        seqIdle: 'text-amber-400/65',
        nestedToggle: 'text-amber-300/70 hover:text-amber-200 hover:bg-amber-500/15 focus-visible:ring-amber-400',
        nestedArrowOpen: 'text-amber-300',
        nestedBorder: 'border-amber-500/30',
        nestedItem: 'text-amber-100/85 hover:text-amber-200 bg-[#140e06]/70 hover:bg-amber-500/15 border-amber-500/20 hover:border-amber-400/45 focus-visible:ring-amber-400',
        nestedChevron: 'text-amber-400/70',
        triggerText: 'text-amber-200 focus-visible:ring-amber-300',
        triggerIcon: 'text-amber-300',
        triggerBar: 'bg-amber-400/85 shadow-[0_0_8px_rgba(245,158,11,0.9)]',
        backdrop: 'bg-[#070503]/80',
        divider: 'bg-amber-500/30',
        railActive: 'm2-curved-active-item text-amber-200',
        railDashIdle: 'bg-[#150e06]/80 hover:bg-[#22170a] text-amber-200/75 hover:text-amber-200 border border-amber-500/20',
        railModIdle: 'bg-[#120c05]/70 hover:bg-[#22170a] text-amber-200/60 hover:text-amber-200 border border-amber-500/15',
        railExpand: 'bg-amber-500/15 hover:bg-amber-500/30 border-amber-400/40 text-amber-300',
        sidebarFrame: 'text-amber-50 ring-1 ring-amber-400/30',
        arcEdge: '#d97706',
        arcMid: '#fbbf24',
        ambient: 'from-amber-500/[0.08] via-yellow-600/[0.03]',
        subtitle: 'text-amber-200/85',
        pinActive: 'bg-amber-500/30 border-amber-300/70 text-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.4)]',
        installBtn: 'bg-gradient-to-r from-[#241809] via-[#34230c] to-[#241809] hover:from-[#33220c] hover:to-[#442d10] text-amber-200 border border-amber-400/40 hover:border-amber-300 shadow-[0_4px_14px_rgba(245,158,11,0.22)] focus-visible:ring-amber-400',
        bottomBorder: 'border-amber-500/20',
        advIdle: 'border-amber-500/25 bg-[#150e06]/85 hover:border-amber-400/50 hover:bg-[#22170a] text-amber-100 hover:text-amber-50',
        advChevron: 'text-amber-300/70 group-hover:text-amber-200',
        restartBtn: 'bg-gradient-to-r from-[#261a08] via-[#3a260b] to-[#261a08] hover:from-[#3a260b] hover:to-[#4f3410] text-amber-200 border-amber-400/65 shadow-[0_0_12px_rgba(245,158,11,0.28)] focus-visible:ring-amber-300',
        restartText: 'text-amber-100',
        footerMuted: 'text-amber-200/65',
        footerAccent: 'text-amber-300/85',
        hoverCard: 'bg-gradient-to-br from-white/20 via-amber-950/50 to-stone-950/70 backdrop-blur-3xl border border-white/40 hover:border-amber-300/80 shadow-[0_16px_50px_rgba(245,158,11,0.38),0_0_25px_rgba(0,0,0,0.9)] ring-1 ring-amber-300/50 hover:ring-amber-200/80',
        modalShell: 'border-amber-400/75 bg-[#120d06] shadow-[0_0_40px_rgba(245,158,11,0.28)]',
        modalDivider: 'border-amber-500/20',
        modalIconBox: 'bg-amber-500/20 text-amber-300 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.4)]',
        modalTitle: 'text-amber-100',
        modalSubtitle: 'text-amber-200/70',
        modalTabActive: 'bg-amber-500 text-stone-950',
        modalInput: 'bg-[#090603] border-amber-500/30 text-amber-50 focus:border-amber-400',
        modalIconActive: 'bg-amber-500/25 border border-amber-400',
        modalSubmitBtn: 'border-amber-300 bg-amber-500 text-stone-950 shadow-[0_0_15px_rgba(245,158,11,0.5)] hover:bg-amber-400',
        modalBodyBox: 'text-amber-100/85 bg-[#090603]/85 border-amber-500/20',
        overlayBg: 'bg-[#070503]/95',
        overlaySolid: 'bg-[#070503]',
        overlaySpinner: 'border-amber-500/30 border-t-amber-400 shadow-[0_0_30px_rgba(245,158,11,0.75)]',
      };
    }
    return {
      iconActive: 'text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.85)]',
      iconBase: 'text-slate-400 group-hover:text-cyan-300',
      rowActiveText: 'text-cyan-100 font-bold',
      rowIdle: 'border border-transparent hover:border-cyan-400/30 bg-slate-900/35 hover:bg-slate-800/65 text-slate-200 hover:text-cyan-100',
      activeBar: 'bg-gradient-to-b from-cyan-300 via-blue-400 to-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.95)]',
      focusRing: 'focus-visible:ring-cyan-400',
      seqActive: 'text-cyan-300',
      seqIdle: 'text-slate-500',
      nestedToggle: 'text-slate-400 hover:text-cyan-300 hover:bg-cyan-500/15 focus-visible:ring-cyan-400',
      nestedArrowOpen: 'text-cyan-300',
      nestedBorder: 'border-cyan-500/30',
      nestedItem: 'text-slate-300 hover:text-cyan-200 bg-slate-900/50 hover:bg-cyan-500/15 border-slate-800/70 hover:border-cyan-400/40 focus-visible:ring-cyan-400',
      nestedChevron: 'text-cyan-400/70',
      triggerText: 'text-cyan-200 focus-visible:ring-cyan-300',
      triggerIcon: 'text-cyan-300',
      triggerBar: 'bg-cyan-400/80 shadow-[0_0_8px_rgba(34,211,238,0.9)]',
      backdrop: 'bg-slate-950/80',
      divider: 'bg-cyan-500/25',
      railActive: 'm2-curved-active-item text-cyan-200',
      railDashIdle: 'bg-slate-900/60 hover:bg-slate-800/80 text-slate-300 hover:text-cyan-200 border border-blue-400/15',
      railModIdle: 'bg-slate-900/50 hover:bg-slate-800/80 text-slate-400 hover:text-cyan-200 border border-blue-400/12',
      railExpand: 'bg-cyan-500/15 hover:bg-cyan-500/30 border-cyan-400/40 text-cyan-300',
      sidebarFrame: 'text-slate-100',
      arcEdge: '#3b82f6',
      arcMid: '#22d3ee',
      ambient: 'from-cyan-500/[0.06] via-blue-600/[0.04]',
      subtitle: 'text-cyan-200/85',
      pinActive: 'bg-cyan-500/30 border-cyan-300/70 text-cyan-100 shadow-[0_0_10px_rgba(34,211,238,0.4)]',
      installBtn: 'bg-gradient-to-r from-blue-950/75 via-cyan-950/65 to-blue-950/75 hover:from-blue-900/80 hover:to-cyan-900/80 text-cyan-200 border border-cyan-400/35 hover:border-cyan-300 shadow-[0_4px_14px_rgba(37,99,235,0.28)] focus-visible:ring-cyan-400',
      bottomBorder: 'border-cyan-500/20',
      advIdle: 'border-blue-400/20 bg-slate-900/65 hover:border-cyan-400/45 hover:bg-slate-800/80 text-slate-200 hover:text-cyan-200',
      advChevron: 'text-slate-400 group-hover:text-cyan-300',
      restartBtn: 'bg-gradient-to-r from-cyan-950/90 via-blue-950/90 to-cyan-950/90 hover:from-cyan-900 hover:to-blue-900 text-cyan-200 border-cyan-400/70 shadow-[0_0_12px_rgba(34,211,238,0.35)] focus-visible:ring-cyan-300',
      restartText: 'text-cyan-100',
      footerMuted: 'text-slate-400',
      footerAccent: 'text-cyan-300/80',
      hoverCard: 'bg-gradient-to-br from-white/20 via-cyan-950/45 to-blue-950/50 backdrop-blur-3xl border border-white/40 hover:border-cyan-300/80 shadow-[0_16px_50px_rgba(37,99,235,0.45),0_0_25px_rgba(0,0,0,0.9)] ring-1 ring-cyan-300/50 hover:ring-cyan-200/80',
      modalShell: 'border-cyan-400 bg-slate-900 shadow-[0_0_40px_rgba(37,99,235,0.45)]',
      modalDivider: 'border-slate-800',
      modalIconBox: 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.5)]',
      modalTitle: 'text-cyan-100',
      modalSubtitle: 'text-slate-400',
      modalTabActive: 'bg-cyan-500 text-slate-950',
      modalInput: 'bg-slate-950 border-slate-700 text-slate-200 focus:border-cyan-400',
      modalIconActive: 'bg-cyan-500/25 border border-cyan-400',
      modalSubmitBtn: 'border-cyan-400 bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(34,211,238,0.6)] hover:bg-cyan-400',
      modalBodyBox: 'text-slate-300 bg-slate-950/80 border-slate-800',
      overlayBg: 'bg-slate-950/95',
      overlaySolid: 'bg-slate-950',
      overlaySpinner: 'border-cyan-500/30 border-t-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.8)]',
    };
  }, [isAzure, isViolet, isSolar, isCopper, isGolden]);

  // =========================================================================
  // M2-CMD-NAV-001 — SMART INTERACTION STATE MACHINE
  // States: isSidebarOpen, isSidebarPinned, activeDropdown, activeNestedDropdown,
  //         activeModule, isPointerInside, isSelectionInProgress
  // =========================================================================
  const [sidebarState, setSidebarState] = useState<SmartSidebarState>(() =>
    createInitialSmartSidebarState(activeTab, !isCollapsed)
  );
  const stateRef = useRef(sidebarState);
  stateRef.current = sidebarState;

  const autoHideTimerRef = useRef<number | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const selectionGuardTimerRef = useRef<number | null>(null);

  const clearAutoHideTimer = useCallback(() => {
    if (autoHideTimerRef.current !== null) {
      window.clearTimeout(autoHideTimerRef.current);
      autoHideTimerRef.current = null;
    }
  }, []);

  const clearHoverCloseTimer = useCallback(() => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  }, []);

  const scheduleHoverClose = useCallback(() => {
    clearHoverCloseTimer();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setHoveredModuleData(null);
    }, 220);
  }, [clearHoverCloseTimer]);

  useEffect(() => {
    return () => {
      clearAutoHideTimer();
      clearHoverCloseTimer();
      if (selectionGuardTimerRef.current !== null) {
        window.clearTimeout(selectionGuardTimerRef.current);
      }
    };
  }, [clearAutoHideTimer, clearHoverCloseTimer]);

  // Sync activeTab into sidebar activeModule
  useEffect(() => {
    setSidebarState((prev) => transitionSyncActiveModule(prev, activeTab));
  }, [activeTab]);

  // Sync external collapse / pin prop (from Header button, ⌘B, or Floating Nav Button)
  const prevCollapsedPropRef = useRef(isCollapsed);
  useEffect(() => {
    if (prevCollapsedPropRef.current !== isCollapsed) {
      prevCollapsedPropRef.current = isCollapsed;
      clearAutoHideTimer();
      if (!isCollapsed) {
        // External open toggle -> Tap-to-Lock pinned open
        setSidebarState((prev) => transitionTriggerTap(prev));
      } else {
        // External collapse toggle -> return to auto-hide collapsed rail
        setSidebarState((prev) => transitionExplicitClose(prev));
      }
    }
  }, [isCollapsed, clearAutoHideTimer]);

  // Sync external mobile open toggle
  useEffect(() => {
    if (isMobileOpen) {
      clearAutoHideTimer();
      setSidebarState((prev) => transitionTriggerTap(prev));
    }
  }, [isMobileOpen, clearAutoHideTimer]);

  // Keep parent isCollapsed synced with pinned/open status when explicit pin/close happens
  const syncParentCollapsed = useCallback(
    (pinned: boolean) => {
      if (setIsCollapsed) {
        prevCollapsedPropRef.current = !pinned;
        setIsCollapsed(!pinned);
      }
    },
    [setIsCollapsed]
  );

  // Rule A: Pointer enters curved edge rail or expanded curved sidebar -> open
  const handlePointerEnterSidebar = useCallback(() => {
    clearAutoHideTimer();
    setSidebarState((prev) => transitionPointerEnter(prev));
  }, [clearAutoHideTimer]);

  // Rule A & C: Pointer leaves -> auto-hide ONLY if not pinned AND no dropdown active
  const handlePointerLeaveSidebar = useCallback(() => {
    clearAutoHideTimer();
    const cur = stateRef.current;
    if (cur.isSidebarPinned || cur.activeDropdown !== null || cur.activeNestedDropdown !== null) {
      setSidebarState((prev) => transitionPointerLeave(prev));
      return;
    }
    autoHideTimerRef.current = window.setTimeout(() => {
      setSidebarState((prev) => transitionPointerLeave(prev));
    }, 240);
  }, [clearAutoHideTimer]);

  // Rule B: Tap-to-Lock menu trigger -> open & pin
  const handleTriggerTap = useCallback(() => {
    clearAutoHideTimer();
    setSidebarState((prev) => transitionTriggerTap(prev));
    syncParentCollapsed(true);
    if (typeof window !== 'undefined' && window.innerWidth < 1024 && setIsMobileOpen) {
      setIsMobileOpen(true);
    }
  }, [clearAutoHideTimer, syncParentCollapsed, setIsMobileOpen]);

  // Explicit Pin / Unpin toggle
  const handleTogglePin = useCallback(() => {
    clearAutoHideTimer();
    setSidebarState((prev) => {
      const next = transitionTogglePin(prev);
      syncParentCollapsed(next.isSidebarPinned);
      return next;
    });
  }, [clearAutoHideTimer, syncParentCollapsed]);

  // Explicit Close control
  const handleExplicitClose = useCallback(() => {
    clearAutoHideTimer();
    setSidebarState((prev) => transitionExplicitClose(prev));
    syncParentCollapsed(false);
    if (setIsMobileOpen) {
      setIsMobileOpen(false);
    }
  }, [clearAutoHideTimer, syncParentCollapsed, setIsMobileOpen]);

  // Rule C: Dropdown toggle (persists until manually closed or item selected)
  const handleToggleSmartGroup = useCallback(
    (groupId: string) => {
      clearAutoHideTimer();
      setSidebarState((prev) => transitionToggleDropdown(prev, groupId));
    },
    [clearAutoHideTimer]
  );

  // Rule C: Nested submenu toggle (does not close parent dropdown or sidebar)
  const handleToggleNestedDropdown = useCallback(
    (nestedId: string, e: React.MouseEvent) => {
      e.stopPropagation();
      clearAutoHideTimer();
      setSidebarState((prev) => transitionToggleNestedDropdown(prev, nestedId));
    },
    [clearAutoHideTimer]
  );

  // Selection interaction guard for Escape key safety (Requirement 8)
  const markSelectionStart = useCallback(() => {
    if (selectionGuardTimerRef.current !== null) {
      window.clearTimeout(selectionGuardTimerRef.current);
    }
    setSidebarState((prev) => transitionSelectionStart(prev));
    selectionGuardTimerRef.current = window.setTimeout(() => {
      setSidebarState((prev) => transitionSelectionEnd(prev));
    }, 400);
  }, []);

  // Sidebar & modal back-dismissal layers are registered below modal state declarations via useM2BackLayer.

  // Other Modals & Legacy Compatibility States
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
    mod?: AuthoritativeRealModule;
  } | null>(null);

  // Enhanced Install Module Modal State
  type InstallModalMode = 'CUSTOM' | 'CATALOG' | 'MANIFEST';
  const [installModalMode, setInstallModalMode] = useState<InstallModalMode>('CUSTOM');
  const [newModId, setNewModId] = useState('');
  const [newModName, setNewModName] = useState('');
  const [newModLabel, setNewModLabel] = useState('');
  const [newModRoute, setNewModRoute] = useState('');
  const [newModVersion, setNewModVersion] = useState('1.0.0');
  const [newModIcon, setNewModIcon] = useState('Boxes');
  const [newModVisibleInNav, setNewModVisibleInNav] = useState(true);
  const [newModCategory, setNewModCategory] = useState('INTELLIGENCE');
  const [newModDesc, setNewModDesc] = useState('');
  const [manifestJsonInput, setManifestJsonInput] = useState('');
  const [isInstallingModule, setIsInstallingModule] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [registerSuccess, setRegisterSuccess] = useState<string | null>(null);

  const hasDirtyRegisterForm =
    showRegisterFutureModal &&
    (newModId.trim().length > 0 || newModName.trim().length > 0 || manifestJsonInput.trim().length > 0);

  useM2DirtyFormGuard(
    'nav-register-module-draft',
    'Install / Register Module Form',
    hasDirtyRegisterForm,
    () => {
      setNewModId('');
      setNewModName('');
      setManifestJsonInput('');
      setRegisterError(null);
    },
    'You have unsaved module registration details. Discard this draft and close?'
  );

  useM2BackLayer(showExitModal, {
    id: 'nav-exit-modal',
    priority: BACK_PRIORITY.MODAL,
    label: 'Exit Application Dialog',
    handler: () => {
      if (!isExited) setShowExitModal(false);
      return true;
    },
  });

  useM2BackLayer(showRestartModal, {
    id: 'nav-restart-modal',
    priority: BACK_PRIORITY.MODAL,
    label: 'Restart Application Dialog',
    handler: () => {
      if (!isRestarting) setShowRestartModal(false);
      return true;
    },
  });

  useM2BackLayer(showRegisterFutureModal, {
    id: 'nav-register-module-modal',
    priority: BACK_PRIORITY.MODAL,
    label: 'Install / Register Module Modal',
    checkGuards: true,
    handler: () => {
      if (!isInstallingModule) setShowRegisterFutureModal(false);
      return true;
    },
  });

  useM2BackLayer(hoveredModuleData !== null, {
    id: 'nav-hover-preview-card',
    priority: BACK_PRIORITY.DRAWER + 5,
    label: 'Sidebar Hover Preview Card',
    handler: () => {
      setHoveredModuleData(null);
      return true;
    },
  });

  const isSmallViewport = typeof window !== 'undefined' && window.innerWidth < 1024;
  useM2BackLayer(
    Boolean(
      isMobileOpen ||
        sidebarState.activeDropdown !== null ||
        sidebarState.activeNestedDropdown !== null ||
        (sidebarState.isSidebarOpen && (!sidebarState.isSidebarPinned || isSmallViewport))
    ),
    {
      id: 'nav-smart-sidebar-drawer',
      priority: BACK_PRIORITY.DRAWER,
      label: 'Enterprise Navigation Drawer',
      handler: () => {
        const cur = stateRef.current;
        if (cur.isSelectionInProgress) return true;
        clearAutoHideTimer();
        setSidebarState((prev) => {
          const next = transitionEscapeKey(prev);
          if (!next.isSidebarOpen && isMobileOpen && setIsMobileOpen) {
            setIsMobileOpen(false);
          }
          if (!next.isSidebarPinned && prev.isSidebarPinned) {
            syncParentCollapsed(false);
          }
          return next;
        });
        return true;
      },
    }
  );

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

  // Organize ALL visible authoritative modules into logical expandable navigation groups
  const { pinnedDashboard, groups: smartGroups, visibleModules } = useMemo(() => {
    void visibilityVersion;
    return buildLogicalSidebarGroups(
      realModules,
      navigationGroups,
      (modId) => m2VisibilityEngine.isModuleVisible(modId) && m2VisibilityEngine.isNavbarVisible(modId),
      authSession
    );
  }, [realModules, navigationGroups, visibilityVersion, authSession]);

  // Flat sequential modules list: keeps ALL visible modules lined up cleanly in order without group formatting
  const flatSequentialEntries = useMemo<SmartSidebarModuleEntry[]>(() => {
    const entryById = new Map<string, SmartSidebarModuleEntry>();
    if (pinnedDashboard) {
      entryById.set(pinnedDashboard.module.id, pinnedDashboard);
    }
    for (const grp of smartGroups) {
      for (const entry of grp.items) {
        if (!entryById.has(entry.module.id)) {
          entryById.set(entry.module.id, entry);
        }
      }
    }
    return visibleModules
      .filter((m) => !pinnedDashboard || m.id !== pinnedDashboard.module.id)
      .map((m) => entryById.get(m.id) || { module: m, nestedItems: [] });
  }, [visibleModules, smartGroups, pinnedDashboard]);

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
    const activeColor = navTheme.iconActive;
    const baseColor = navTheme.iconBase;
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
      case 'Sliders':
        return <Sliders className={cls} />;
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
      case 'ShieldCheck':
        return ShieldCheck;
      case 'Settings':
        return Settings;
      case 'Code2':
        return Code2;
      case 'Sparkles':
        return Sparkles;
      case 'Globe':
        return Globe;
      case 'Terminal':
        return Terminal;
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
    if ((t === 'm2-media' || t === 'm2-player') && (c === 'm2-media' || c === 'media' || c === 'm2media' || c === 'audio-player' || c === 'media-player' || c === 'quran' || c === 'mod-m2-media' || c === 'm2-player' || c === 'player')) return true;
    if (t === 'm2-browser' && (c === 'm2-browser' || c === 'browser' || c === 'm2browser' || c === 'm2-browser-module' || c === 'web-browser')) return true;
    if (t === 'm2-module' && (c === 'm2-module' || c === 'child-tracker' || c === 'm2-child-tracker' || c === 'tracker' || c === 'mod-012' || c === 'module-012')) return true;
    if (t === 'm2-child-control-panel' && (c === 'm2-child-control-panel' || c === 'ccp' || c === 'm2-ccp' || c === 'child-control-panel' || c === 'mod-m2-ccp')) return true;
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

  const NAV_INSTALL_ICON_OPTIONS = [
    'Boxes',
    'Cpu',
    'Globe',
    'Terminal',
    'ShieldCheck',
    'Database',
    'Bot',
    'Sparkles',
    'Wrench',
    'Activity',
    'Layers',
    'Package',
  ] as const;

  const suggestNextModuleId = useCallback(() => {
    const rawMods = m2AuthoritativeModuleRegistryService.getAllModulesRaw();
    let idx = rawMods.length + 1;
    while (m2AuthoritativeModuleRegistryService.getModuleById(`MOD-CUSTOM-${String(idx).padStart(2, '0')}`)) {
      idx += 1;
    }
    return `MOD-CUSTOM-${String(idx).padStart(2, '0')}`;
  }, []);

  const openEnhancedInstallModal = () => {
    setRegisterError(null);
    setRegisterSuccess(null);
    setInstallModalMode('CUSTOM');
    if (!newModId) {
      setNewModId(suggestNextModuleId());
    }
    if (!newModVersion) {
      setNewModVersion('1.0.0');
    }
    setShowRegisterFutureModal(true);
  };

  const resetInstallFormFields = () => {
    setNewModId('');
    setNewModName('');
    setNewModLabel('');
    setNewModRoute('');
    setNewModVersion('1.0.0');
    setNewModIcon('Boxes');
    setNewModVisibleInNav(true);
    setNewModDesc('');
    setManifestJsonInput('');
  };

  const executeInstallCandidate = async (
    candidate: Partial<AuthoritativeRealModule> & { id: string },
    displayLabel: string,
    targetTab: string,
    visibleInNav: boolean
  ) => {
    const duplicateById = m2AuthoritativeModuleRegistryService.getModuleById(candidate.id);
    if (duplicateById) {
      setRegisterError(`Module ID "${candidate.id}" is already installed.`);
      return;
    }
    const duplicateByTab = m2AuthoritativeModuleRegistryService.getModuleByTargetTab(targetTab);
    if (duplicateByTab) {
      setRegisterError(`Route "${targetTab}" is already in use by "${duplicateByTab.name}".`);
      return;
    }

    setIsInstallingModule(true);
    try {
      const res = await m2AuthoritativeModuleRegistryService.executeRegistryLifecycle(
        'REGISTER',
        candidate,
        'SUPER_ADMIN'
      );

      if (!res.success) {
        setRegisterError(res.errors?.join(' | ') || 'Module installation failed verification.');
        return;
      }

      if (!visibleInNav) {
        m2VisibilityEngine.setVisibility(candidate.id, 'MODULE', candidate.id, false);
        m2VisibilityEngine.setVisibility(candidate.id, 'NAVBAR', candidate.id, false);
      }

      setRealModules(m2AuthoritativeModuleRegistryService.getAllRealModules());
      setRegisterSuccess(
        visibleInNav
          ? `Module "${displayLabel}" installed and added to Navigation Bar!`
          : `Module "${displayLabel}" installed as a Background (Non-Visible) module and is ready for updates in Update Center.`
      );

      setTimeout(() => {
        setShowRegisterFutureModal(false);
        resetInstallFormFields();
        setRegisterSuccess(null);
        if (visibleInNav) {
          setActiveTab(targetTab);
        }
      }, 900);
    } finally {
      setIsInstallingModule(false);
    }
  };

  // Enhanced Custom Module Install Handler
  const handleRegisterFutureModule = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError(null);
    setRegisterSuccess(null);

    const formattedId = newModId.trim().toUpperCase();
    const cleanName = newModName.trim();
    const cleanLabel = (newModLabel.trim() || cleanName).trim();
    const cleanRoute = newModRoute.trim().toLowerCase().replace(/^\//, '').replace(/[^a-z0-9-_]/g, '-');
    const cleanVersion = newModVersion.trim() || '1.0.0';

    if (!formattedId || !cleanName || !cleanLabel || !cleanRoute) {
      setRegisterError('Please provide Module ID, Module Name, Display Label, and Route.');
      return;
    }

    if (!isValidSemver(cleanVersion)) {
      setRegisterError(`Invalid Semantic Version "${cleanVersion}". Use format like 1.0.0.`);
      return;
    }

    const nextSeq = Math.max(...m2AuthoritativeModuleRegistryService.getAllModulesRaw().map((m) => m.navigation?.order || 0), 24) + 1;

    const candidate: Partial<AuthoritativeRealModule> & { id: string } = {
      id: formattedId,
      name: cleanName,
      version: cleanVersion,
      status: 'ACTIVE',
      description: newModDesc.trim() || `Installed M2 module "${cleanName}" registered at position #${nextSeq}.`,
      registry: {
        registeredAt: new Date().toISOString(),
        registrationSequence: nextSeq,
        authoritativeTier: 'INTELLIGENCE',
        classification: 'FEATURE',
        checksumSha256: `sha256:${Date.now().toString(16)}`,
        isGlobalDashboard: false,
        author: 'SUPER_ADMIN',
        registrationRuleApplied: true,
        governingRule: 'GVR-GLOBAL-REAL-MODULE-REGISTRATION-RULE-2026',
      },
      navigation: {
        targetTab: cleanRoute,
        label: cleanLabel,
        iconName: newModIcon || 'Boxes',
        navGroup: (newModCategory as any) || 'INTELLIGENCE',
        navPlacement: 'M2 MASTER → DASHBOARD → NAVIGATION BAR → MODULE QUEUE',
        order: nextSeq,
        badge: `MOD ${nextSeq < 10 ? `0${nextSeq}` : nextSeq}`,
        showInAllRealModulesNav: newModVisibleInNav,
        visibleInNavbar: newModVisibleInNav,
      },
      permissions: {
        requiredRole: 'DEVELOPER',
        minTier: 2,
        authRequired: true,
        permissions: ['PERM_FEATURE_ACCESS', 'PERM_VIEW'],
        zeroTrustEnforced: true,
      },
      integration: {
        apiEndpoints: [`/api/${cleanRoute}`],
        dependencies: ['KM-001-CORE-KERNEL'],
        providesHooks: [],
        telemetryEnabled: true,
        fatherSyncCompatible: true,
        cveClassification: 'FEATURE_MODULE',
        healthPollerIntervalSeconds: 30,
      },
    };

    await executeInstallCandidate(candidate, cleanLabel, cleanRoute, newModVisibleInNav);
  };

  // Catalog Package Install Handler
  const handleInstallCatalogPackage = async (pkg: ModuleExportPackage) => {
    setRegisterError(null);
    setRegisterSuccess(null);

    const nextSeq = Math.max(...m2AuthoritativeModuleRegistryService.getAllModulesRaw().map((m) => m.navigation?.order || 0), 24) + 1;
    const modId = (pkg.technicalId || pkg.moduleNumber || `MOD-PKG-${nextSeq}`).trim().toUpperCase();
    const targetTab = (pkg.manifest?.targetTab || modId.toLowerCase()).trim().toLowerCase().replace(/^\//, '');
    const label = pkg.name;

    const candidate: Partial<AuthoritativeRealModule> & { id: string } = {
      id: modId,
      name: pkg.name,
      version: isValidSemver(pkg.version) ? pkg.version : '1.0.0',
      status: 'ACTIVE',
      description: pkg.documentation?.purpose || `${pkg.name} installed from M2 Authorized Catalog.`,
      registry: {
        registeredAt: new Date().toISOString(),
        registrationSequence: nextSeq,
        authoritativeTier: 'INTELLIGENCE',
        classification: 'REAL',
        checksumSha256: pkg.integrity?.checksum || `sha256:${Date.now().toString(16)}`,
        isGlobalDashboard: false,
        author: pkg.exportedBy || 'M2_CATALOG',
        registrationRuleApplied: true,
        governingRule: 'GVR-GLOBAL-REAL-MODULE-REGISTRATION-RULE-2026',
      },
      navigation: {
        targetTab,
        label,
        iconName: 'Package',
        navGroup: 'CORE',
        navPlacement: pkg.manifest?.navigationPath || 'M2 MASTER → NAVIGATION BAR',
        order: nextSeq,
        badge: pkg.moduleNumber || 'PKG',
        showInAllRealModulesNav: true,
        visibleInNavbar: true,
      },
      permissions: {
        requiredRole: 'SUPER_ADMIN',
        minTier: 2,
        authRequired: true,
        permissions: ['PERM_VIEW', 'PERM_EXECUTE'],
        zeroTrustEnforced: true,
      },
      integration: {
        apiEndpoints: [`/api/${targetTab}`],
        dependencies: pkg.dependencies?.length ? pkg.dependencies : ['KM-001-CORE-KERNEL'],
        providesHooks: [],
        telemetryEnabled: true,
        fatherSyncCompatible: true,
        cveClassification: 'REAL_MODULE',
        healthPollerIntervalSeconds: 30,
      },
    };

    await executeInstallCandidate(candidate, label, targetTab, true);
  };

  // JSON Manifest Install Handler
  const handleInstallManifestJson = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError(null);
    setRegisterSuccess(null);

    if (!manifestJsonInput.trim()) {
      setRegisterError('Paste a valid JSON module manifest or upload a .json package file.');
      return;
    }

    let parsed: any;
    try {
      parsed = JSON.parse(manifestJsonInput);
    } catch {
      setRegisterError('Invalid JSON syntax. Please provide a well-formed JSON module manifest.');
      return;
    }

    const rawId = parsed.id || parsed.technicalId || parsed.moduleNumber;
    const rawName = parsed.name || parsed.manifest?.name || parsed.label;
    if (!rawId || !rawName) {
      setRegisterError('Manifest must contain both module "id" (or "technicalId") and "name".');
      return;
    }

    const nextSeq = Math.max(...m2AuthoritativeModuleRegistryService.getAllModulesRaw().map((m) => m.navigation?.order || 0), 24) + 1;
    const modId = String(rawId).trim().toUpperCase();
    const targetTab = String(
      parsed.navigation?.targetTab ||
        parsed.manifest?.targetTab ||
        parsed.targetTab ||
        modId.toLowerCase().replace(/[^a-z0-9-]/g, '-')
    )
      .trim()
      .toLowerCase()
      .replace(/^\//, '');
    const version = isValidSemver(parsed.version) ? String(parsed.version).trim() : '1.0.0';
    const visibleFlag = parsed.navigation?.visibleInNavbar !== false && parsed.visible !== false;

    const candidate: Partial<AuthoritativeRealModule> & { id: string } = {
      id: modId,
      name: String(rawName).trim(),
      version,
      status: 'ACTIVE',
      description:
        parsed.description ||
        parsed.documentation?.purpose ||
        `Imported JSON manifest module (${String(rawName).trim()}).`,
      registry: {
        registeredAt: new Date().toISOString(),
        registrationSequence: nextSeq,
        authoritativeTier: 'INTELLIGENCE',
        classification: 'REAL',
        checksumSha256: parsed.integrity?.checksum || `sha256:${Date.now().toString(16)}`,
        isGlobalDashboard: false,
        author: parsed.exportedBy || 'MANIFEST_IMPORT',
        registrationRuleApplied: true,
        governingRule: 'GVR-GLOBAL-REAL-MODULE-REGISTRATION-RULE-2026',
      },
      navigation: {
        targetTab,
        label: String(parsed.navigation?.label || rawName).trim(),
        iconName: parsed.navigation?.iconName || 'FileCode',
        navGroup: parsed.navigation?.navGroup || 'CORE',
        navPlacement: 'M2 MASTER → NAVIGATION BAR',
        order: nextSeq,
        badge: parsed.moduleNumber || 'JSON',
        showInAllRealModulesNav: visibleFlag,
        visibleInNavbar: visibleFlag,
      },
      permissions: {
        requiredRole: 'SUPER_ADMIN',
        minTier: 2,
        authRequired: true,
        permissions: ['PERM_VIEW', 'PERM_EXECUTE'],
        zeroTrustEnforced: true,
      },
      integration: {
        apiEndpoints: [`/api/${targetTab}`],
        dependencies: Array.isArray(parsed.dependencies) ? parsed.dependencies : ['KM-001-CORE-KERNEL'],
        providesHooks: [],
        telemetryEnabled: true,
        fatherSyncCompatible: true,
        cveClassification: 'REAL_MODULE',
        healthPollerIntervalSeconds: 30,
      },
    };

    await executeInstallCandidate(candidate, String(rawName).trim(), targetTab, visibleFlag);
  };

  // Authoritative Navigation Flow + Rule D (After Selection)
  const handleAuthoritativeNavigation = (mod: AuthoritativeRealModule, explicitTargetTab?: string) => {
    try {
      clearAutoHideTimer();
      let resolvedTab = explicitTargetTab;
      if (!resolvedTab) {
        if (!mod || !mod.id) {
          resolvedTab = 'dashboard';
        } else {
          const registered = m2AuthoritativeModuleRegistryService.getModuleById(mod.id);
          resolvedTab = registered?.navigation?.targetTab || mod.navigation?.targetTab || 'dashboard';
        }
      }
      setActiveTab(resolvedTab);
      setSidebarState((prev) => transitionAfterSelection(prev, resolvedTab!));
      // On mobile/tablet (< 1024px), close overlay drawer cleanly after navigating
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        closeMobileNav();
      }
    } catch (err) {
      console.error('[M2 NAV] Authoritative navigation dispatch error:', err);
      setActiveTab('dashboard');
      setSidebarState((prev) => transitionAfterSelection(prev, 'dashboard'));
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        closeMobileNav();
      }
    }
  };

  // Determine whether panel is open (Desktop open via pin or pointer hover; Mobile open via isMobileOpen)
  const isDesktopExpanded = sidebarState.isSidebarOpen || sidebarState.isSidebarPinned;
  const isPanelVisibleOnMobile = isMobileOpen;

  const triggerModuleHoverCard = (mod: AuthoritativeRealModule, isActive: boolean) => {
    if (isActive) return;
    clearHoverCloseTimer();
    const items: string[] = [];
    if (mod.ownedCmds && mod.ownedCmds.length > 0) {
      for (const cmd of mod.ownedCmds) {
        for (const sec of cmd.sections || []) {
          if (sec.sectionName) items.push(sec.sectionName);
          for (const sub of sec.subsections || []) {
            items.push(sub);
          }
        }
      }
    }
    if (items.length === 0 && mod.integration?.dependencies?.length) {
      items.push(...mod.integration.dependencies.map((d: string) => `Integration: ${d}`));
    }
    const hasSummary = Boolean((mod.description && mod.description.trim()) || items.length > 0);
    if (!hasSummary) return;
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
      mod,
    });
  };

  const handleOpenFromHoverCard = (explicitTab?: string) => {
    if (!hoveredModuleData) return;
    clearHoverCloseTimer();
    const targetMod = hoveredModuleData.mod;
    const targetTab = explicitTab || hoveredModuleData.targetTab;
    setHoveredModuleData(null);
    if (targetMod) {
      handleAuthoritativeNavigation(targetMod, targetTab);
    } else if (targetTab) {
      clearAutoHideTimer();
      setActiveTab(targetTab);
      setSidebarState((prev) => transitionAfterSelection(prev, targetTab));
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        closeMobileNav();
      }
    }
  };

  const renderModuleRow = (entry: SmartSidebarModuleEntry, seqNumber?: number) => {
    const { module: mod, nestedItems } = entry;
    const isActive = isTabMatching(activeTab, mod.navigation.targetTab, mod.id);
    const hasNested = nestedItems.length > 0;
    const isNestedOpen = sidebarState.activeNestedDropdown === mod.id;
    const seqText =
      typeof seqNumber === 'number'
        ? seqNumber < 10
          ? `0${seqNumber}`
          : `${seqNumber}`
        : null;

    return (
      <div key={mod.id} className="space-y-1">
        <div
          className={`relative flex items-center rounded-2xl transition-all duration-150 ${
            isActive ? `m2-curved-active-item ${navTheme.rowActiveText}` : navTheme.rowIdle
          }`}
        >
          {/* Active Left Curved Glow Accent Bar */}
          {isActive && (
            <span
              aria-hidden="true"
              className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-full ${navTheme.activeBar}`}
            />
          )}

          <button
            type="button"
            data-no-3d="true"
            data-nav-type="authoritative-module"
            data-module-id={mod.id}
            onPointerDown={markSelectionStart}
            onMouseEnter={() => triggerModuleHoverCard(mod, isActive)}
            onMouseLeave={scheduleHoverClose}
            onClick={() => {
              clearHoverCloseTimer();
              setHoveredModuleData(null);
              handleAuthoritativeNavigation(mod);
            }}
            className={`flex-1 min-w-0 min-h-[40px] sm:min-h-[38px] flex items-center gap-2 pl-3 pr-2 py-2 text-xs font-medium cursor-pointer group text-left focus-visible:outline-none focus-visible:ring-2 rounded-2xl ${navTheme.focusRing}`}
            title={`${mod.navigation.label || mod.name}`}
            aria-label={mod.navigation.label || mod.name}
            aria-current={isActive ? 'page' : undefined}
          >
            {seqText && (
              <span
                className={`text-[10px] font-mono font-bold tabular-nums w-5 shrink-0 ${
                  isActive ? navTheme.seqActive : navTheme.seqIdle
                }`}
              >
                {seqText}
              </span>
            )}
            {getModuleIcon(mod.navigation.iconName, isActive)}
            <span className="truncate tracking-tight">
              {mod.navigation.label || mod.name}
            </span>
          </button>

          {/* Optional Nested Dropdown Toggle (Never dismisses parent dropdown or sidebar) */}
          {hasNested && (
            <button
              type="button"
              data-testid={`nested-toggle-${mod.id}`}
              onPointerDown={(e) => {
                e.stopPropagation();
                markSelectionStart();
              }}
              onClick={(e) => handleToggleNestedDropdown(mod.id, e)}
              aria-expanded={isNestedOpen}
              aria-label={`Toggle ${mod.navigation.label || mod.name} sub-sections`}
              className={`p-2 mr-1 min-w-[34px] min-h-[34px] rounded-xl transition-colors cursor-pointer flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 ${navTheme.nestedToggle}`}
              title="Expand module subsections"
            >
              {isNestedOpen ? (
                <ChevronDown className={`w-3.5 h-3.5 ${navTheme.nestedArrowOpen}`} />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>

        {/* Nested Submenu Items */}
        {hasNested && isNestedOpen && (
          <div
            role="group"
            aria-label={`${mod.navigation.label || mod.name} subsections`}
            className={`ml-5 pl-2.5 pr-1 py-1 space-y-1 border-l m2-curved-dropdown-body ${navTheme.nestedBorder}`}
          >
            {nestedItems.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onPointerDown={markSelectionStart}
                onClick={(e) => {
                  e.stopPropagation();
                  setHoveredModuleData(null);
                  handleAuthoritativeNavigation(mod, sub.targetTab);
                }}
                className={`w-full min-h-[38px] sm:min-h-[34px] flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-[11px] border transition-colors cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 ${navTheme.nestedItem}`}
              >
                <span className="truncate">{sub.label}</span>
                <ChevronRight className={`w-3 h-3 shrink-0 ${navTheme.nestedChevron}`} />
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* ===================================================================== */}
      {/* MOBILE / TABLET BACKDROP (NEVER CLOSES ACCIDENTALLY DURING DROPDOWN)  */}
      {/* ===================================================================== */}
      {isPanelVisibleOnMobile && (
        <div
          onClick={() => {
            if (sidebarState.activeDropdown !== null || sidebarState.activeNestedDropdown !== null) {
              // Requirement 7 & 3C: Keep sidebar open while dropdowns are active; require explicit Close or selection
              return;
            }
            handleExplicitClose();
          }}
          className={`fixed inset-0 backdrop-blur-sm z-[90] lg:hidden transition-opacity ${navTheme.backdrop}`}
          aria-hidden="true"
        />
      )}

      {/* ===================================================================== */}
      {/* DESKTOP PINNED SIDEBAR SPACER (ONLY WHEN OPEN & PINNED; 0px CLOSED)   */}
      {/* ===================================================================== */}
      {isDesktopExpanded && sidebarState.isSidebarPinned && (
        <div
          className="hidden lg:block shrink-0 w-[308px] transition-[width] duration-200 motion-reduce:transition-none"
          aria-hidden="true"
        />
      )}

      {/* ===================================================================== */}
      {/* EXPANDED CURVED GLASSMORPHISM SMART SIDEBAR (DESKTOP & MOBILE)        */}
      {/* ===================================================================== */}
      {(isDesktopExpanded || isPanelVisibleOnMobile) && (
        <aside
          id="m2-authoritative-sidebar"
          data-testid="m2-glassy-sidebar-v3"
          role="navigation"
          aria-label="M2 Curved Smart Sidebar"
          onPointerEnter={handlePointerEnterSidebar}
          onPointerLeave={handlePointerLeaveSidebar}
          className={`m2-curved-sidebar-panel fixed top-[62px] bottom-10 left-2.5 w-[294px] max-w-[calc(100vw-1.25rem)] flex flex-col justify-between px-3 py-3 pointer-events-auto overflow-hidden ${navTheme.sidebarFrame} ${
            isPanelVisibleOnMobile
              ? 'z-[100] flex top-2 bottom-2 left-2'
              : 'hidden lg:flex z-[75]'
          } ${
            isJarvis ? 'ring-1 ring-cyan-400/40' : ''
          }`}
        >
          {/* Curved Decorative Specular Accent Arc on Right Outer Edge */}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 200"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -right-1 top-1/2 -translate-y-1/2 h-40 w-3 opacity-80"
          >
            <path
              d="M2,10 Q20,100 2,190"
              fill="none"
              stroke="url(#m2-curved-arc)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="m2-curved-arc" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={navTheme.arcEdge} stopOpacity="0" />
                <stop offset="50%" stopColor={navTheme.arcMid} stopOpacity="0.95" />
                <stop offset="100%" stopColor={navTheme.arcEdge} stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>

          {/* Subtle Glass Interior Ambient Glow */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 bg-gradient-to-b to-transparent pointer-events-none rounded-[28px] ${navTheme.ambient}`}
          />

          {/* TOP SECTION: Navigation Control Header + Add Feature Module */}
          <div className="relative z-10 space-y-2.5 shrink-0 pb-2">
            {/* Navigation Header & Pin/Close Controls — Preserves Red/Rose Theme Classes */}
            <div className="flex items-center justify-between p-2 rounded-2xl bg-gradient-to-r from-rose-950/90 via-red-950/80 to-rose-950/90 border-2 border-rose-500/80 shadow-[0_0_14px_rgba(244,63,94,0.3)]">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1.5 rounded-xl bg-rose-500/25 text-rose-300 border border-rose-500/60 shadow-[0_0_10px_rgba(244,63,94,0.4)] shrink-0">
                  <Sliders className="h-4 w-4 text-rose-300" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xs font-mono font-black text-rose-100 tracking-wider truncate">
                    NAVIGATION BAR
                  </h2>
                  <span className={`block text-[9px] font-mono truncate ${navTheme.subtitle}`}>
                    {sidebarState.isSidebarPinned ? 'Locked · Stay Open' : 'Smart Auto-Hide'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {/* Pin / Unpin Control (Tap-to-Lock state control) */}
                <button
                  type="button"
                  id="btn-pin-sidebar"
                  data-testid="btn-pin-sidebar"
                  onClick={handleTogglePin}
                  aria-pressed={sidebarState.isSidebarPinned}
                  aria-label={sidebarState.isSidebarPinned ? 'Unpin Sidebar (Enable Auto-Hide)' : 'Pin Sidebar Open'}
                  className={`p-1.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 ${navTheme.focusRing} ${
                    sidebarState.isSidebarPinned
                      ? navTheme.pinActive
                      : 'bg-slate-900/70 border-rose-500/40 text-rose-200 hover:text-white'
                  }`}
                  title={sidebarState.isSidebarPinned ? 'Unpin Sidebar (Return to Auto-Hide)' : 'Lock / Pin Sidebar Open'}
                >
                  {sidebarState.isSidebarPinned ? (
                    <Pin className="h-3.5 w-3.5" />
                  ) : (
                    <PinOff className="h-3.5 w-3.5" />
                  )}
                </button>

                {/* Explicit Close / Collapse Control */}
                <button
                  type="button"
                  id="btn-toggle-navbar"
                  data-testid="btn-close-sidebar"
                  onClick={handleExplicitClose}
                  className="p-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900/90 text-rose-200 hover:text-white border border-rose-500/60 hover:border-rose-400 transition-colors cursor-pointer flex items-center justify-center shadow-[0_0_8px_rgba(244,63,94,0.25)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  title="Close Navigation Sidebar (Esc)"
                  aria-label="Close Navigation Sidebar"
                >
                  {isPanelVisibleOnMobile ? (
                    <X className="h-4 w-4 text-rose-200" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4 text-rose-200" />
                  )}
                </button>
              </div>
            </div>

            {/* Pinned Primary Home Route: Dashboard */}
            {pinnedDashboard && (
              <div className="pt-0.5">
                {renderModuleRow(pinnedDashboard, 1)}
              </div>
            )}

            {/* Install Module Button (Enhanced in Navigation Bar) */}
            <div className="space-y-1.5">
              <button
                type="button"
                id="btn-nav-install-module"
                data-testid="btn-nav-install-module"
                onClick={openEnhancedInstallModal}
                className={`w-full min-h-[38px] flex items-center justify-center gap-2 px-3 py-2 rounded-2xl text-xs font-semibold transition-colors cursor-pointer group active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 ${navTheme.installBtn}`}
                title="Install a custom module, authorized catalog package, or JSON manifest"
              >
                <Package className={`w-4 h-4 group-hover:scale-110 transition-transform duration-200 shrink-0 ${navTheme.triggerIcon}`} />
                <span className="truncate">Install Module</span>
              </button>
            </div>
          </div>

          {/* MIDDLE SCROLLABLE SECTION: Modules List Only (No Group Formatting) */}
          <div
            onScroll={() => {
              if (hoveredModuleData) setHoveredModuleData(null);
            }}
            className="relative z-10 flex-1 overflow-y-auto space-y-2 pr-1 min-h-0 custom-scrollbar overscroll-y-auto touch-pan-y"
          >
            <div
              className="space-y-1"
              role="list"
              aria-label="All Authoritative Modules"
              data-testid="m2-flat-modules-list"
            >
              {flatSequentialEntries.map((entry, idx) =>
                renderModuleRow(entry, (pinnedDashboard ? 2 : 1) + idx)
              )}
            </div>
          </div>

          {/* BOTTOM SECTION: Advanced & System + Restart / Exit */}
          <div className={`relative z-10 shrink-0 pt-2.5 mt-2 border-t space-y-2 ${navTheme.bottomBorder}`}>
            <button
              type="button"
              id="sidebar-advanced-system-btn"
              onPointerDown={markSelectionStart}
              onClick={() => {
                setActiveTab('advanced-system');
                setSidebarState((prev) => transitionAfterSelection(prev, 'advanced-system'));
                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                  closeMobileNav();
                }
              }}
              className={`w-full min-h-[40px] flex items-center justify-between px-3 py-2 rounded-2xl border text-xs transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 ${navTheme.focusRing} ${
                isTabMatching(activeTab, 'advanced-system')
                  ? `m2-curved-active-item ${navTheme.rowActiveText}`
                  : navTheme.advIdle
              }`}
              title="Open Advanced & System Center"
            >
              <div className="flex items-center gap-2">
                <Sliders className={`w-3.5 h-3.5 group-hover:rotate-90 transition-transform duration-200 ${navTheme.triggerIcon}`} />
                <span className="font-semibold tracking-tight">Advanced & System</span>
              </div>
              <ChevronRight className={`w-3.5 h-3.5 ${navTheme.advChevron}`} />
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowRestartModal(true)}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-2 min-h-[38px] rounded-xl border transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 ${navTheme.restartBtn}`}
                title="Restart Launcher System"
              >
                <RotateCcw className={`h-3.5 w-3.5 group-hover:rotate-180 transition-transform duration-500 ${navTheme.triggerIcon}`} />
                <span className={`font-mono text-xs font-bold tracking-wide ${navTheme.restartText}`}>RESTART</span>
              </button>

              <button
                type="button"
                onClick={() => setShowExitModal(true)}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2 min-h-[38px] rounded-xl bg-gradient-to-r from-rose-950/90 via-red-950/90 to-rose-950/90 hover:from-rose-900 hover:to-red-900 text-rose-200 border border-rose-500/80 shadow-[0_0_12px_rgba(244,63,94,0.3)] transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                title="Exit Application Session"
              >
                <LogOut className="h-3.5 w-3.5 text-rose-300" />
                <span className="font-mono text-xs font-bold tracking-wide text-rose-100">EXIT</span>
              </button>
            </div>

            <div className={`flex items-center justify-between text-[10px] font-mono px-1 tabular-nums ${navTheme.footerMuted}`}>
              <span>{visibleModules.length} Modules Ready</span>
              <span className={navTheme.footerAccent}>{sidebarState.isSidebarPinned ? 'Pinned' : 'Auto-Hide'}</span>
            </div>
          </div>
        </aside>
      )}

      {/* ===================================================================== */}
      {/* HOVER DETAIL POPUP (INTERACTIVE GLASSMORPHISM)                        */}
      {/* ===================================================================== */}
      {hoveredModuleData && (
        <div
          data-testid="m2-nav-module-hover-card"
          onPointerEnter={() => {
            clearHoverCloseTimer();
            handlePointerEnterSidebar();
          }}
          onMouseEnter={() => {
            clearHoverCloseTimer();
            handlePointerEnterSidebar();
          }}
          onPointerLeave={() => {
            scheduleHoverClose();
            handlePointerLeaveSidebar();
          }}
          onMouseLeave={() => {
            scheduleHoverClose();
            handlePointerLeaveSidebar();
          }}
          className={`fixed z-[99999999] pointer-events-auto transition-all duration-200 animate-in fade-in-50 zoom-in-95 ${
            isPanelVisibleOnMobile ? 'w-[calc(100vw-2rem)] max-w-sm' : 'w-[21rem] sm:w-[25rem] lg:pl-3'
          }`}
          style={{
            top: '70px',
            left: isPanelVisibleOnMobile ? '16px' : '304px',
          }}
        >
          <div
            role="button"
            tabIndex={0}
            onPointerDown={markSelectionStart}
            onClick={() => handleOpenFromHoverCard()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleOpenFromHoverCard();
              }
            }}
            className={`${navTheme.hoverCard} rounded-2xl p-4 text-left space-y-3 max-h-[calc(100vh-85px)] overflow-y-auto custom-scrollbar cursor-pointer transition-all group`}
          >
            <div className="flex items-start justify-between gap-2 border-b border-cyan-500/30 pb-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 font-bold shrink-0">
                    {hoveredModuleData.id}
                  </span>
                  {hoveredModuleData.badge && (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-400/40">
                      {hoveredModuleData.badge}
                    </span>
                  )}
                </div>
                <h4 className="text-xs font-mono font-black text-white tracking-wide truncate mt-1 drop-shadow-sm group-hover:text-cyan-200 transition-colors">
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

            {hoveredModuleData.description && (
              <p className="text-[11px] text-slate-100 font-sans leading-relaxed bg-slate-900/60 border border-slate-800/80 rounded-xl p-2.5">
                {hoveredModuleData.description}
              </p>
            )}

            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center justify-between text-[10px] font-mono font-bold text-cyan-200 uppercase tracking-wider">
                <span>Module Sections:</span>
                <span className="text-cyan-300/80 font-normal">
                  {hoveredModuleData.targetTab}
                </span>
              </div>
              <ul className="space-y-1 text-[11px] text-slate-100 font-sans">
                {(hoveredModuleData.items || []).map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-2 text-slate-100 bg-white/5 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 px-2.5 py-1.5 rounded-lg transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                    <span className="truncate">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 border-t border-cyan-500/20 flex items-center justify-between gap-2 text-[10px] font-mono text-cyan-200">
              <span className="text-cyan-300/75 font-semibold uppercase truncate">
                {hoveredModuleData.category || 'CORE'}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenFromHoverCard();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-500/25 hover:bg-cyan-500/40 border border-cyan-400/60 text-cyan-100 font-bold transition-all cursor-pointer shadow-sm shrink-0"
              >
                <span>Open Module</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ENHANCED INSTALL MODULE MODAL (NAVIGATION BAR) */}
      {showRegisterFutureModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div
            data-testid="nav-install-module-modal"
            className={`w-full max-w-xl rounded-2xl border-2 p-5 sm:p-6 space-y-4 text-left max-h-[90vh] overflow-y-auto custom-scrollbar ${navTheme.modalShell}`}
          >
            <div className={`flex items-center justify-between border-b pb-3 ${navTheme.modalDivider}`}>
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl border ${navTheme.modalIconBox}`}>
                  <Package className="h-5 w-5" />
                </div>
                <div>
                  <h3 className={`text-base font-extrabold tracking-wide font-mono ${navTheme.modalTitle}`}>
                    INSTALL MODULE
                  </h3>
                  <p className={`text-xs font-mono ${navTheme.modalSubtitle}`}>
                    Authoritative Module Installer • Queue Position #{m2AuthoritativeModuleRegistryService.getAllModulesRaw().length + 1}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRegisterFutureModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3 Installation Modes */}
            <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-slate-950/90 border border-slate-800 font-mono text-xs">
              <button
                type="button"
                onClick={() => {
                  setInstallModalMode('CUSTOM');
                  setRegisterError(null);
                  setRegisterSuccess(null);
                }}
                className={`py-2 px-2.5 rounded-lg font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  installModalMode === 'CUSTOM' ? navTheme.modalTabActive : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Custom</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setInstallModalMode('CATALOG');
                  setRegisterError(null);
                  setRegisterSuccess(null);
                }}
                className={`py-2 px-2.5 rounded-lg font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  installModalMode === 'CATALOG' ? navTheme.modalTabActive : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Package className="w-3.5 h-3.5" />
                <span>Catalog ({SAMPLE_AUTHORIZED_MODULE_PACKAGES.length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setInstallModalMode('MANIFEST');
                  setRegisterError(null);
                  setRegisterSuccess(null);
                }}
                className={`py-2 px-2.5 rounded-lg font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  installModalMode === 'MANIFEST' ? navTheme.modalTabActive : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>JSON Manifest</span>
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

            {installModalMode === 'CUSTOM' && (
              <form onSubmit={handleRegisterFutureModule} className="space-y-3 font-mono text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                      Module Name *
                    </label>
                    <input
                      type="text"
                      value={newModName}
                      onChange={(e) => {
                        const val = e.target.value;
                        const prevSlug = newModName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                        const nextSlug = val.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                        setNewModName(val);
                        if (!newModLabel || newModLabel === newModName) setNewModLabel(val);
                        if (!newModRoute || newModRoute === prevSlug) setNewModRoute(nextSlug);
                      }}
                      placeholder="Neural Engine"
                      className={`w-full px-3 py-2 rounded-xl border focus:outline-none ${navTheme.modalInput}`}
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                      Module ID *
                    </label>
                    <input
                      type="text"
                      value={newModId}
                      onChange={(e) => setNewModId(e.target.value)}
                      placeholder="MOD-CUSTOM-01"
                      className={`w-full px-3 py-2 rounded-xl border focus:outline-none ${navTheme.modalInput}`}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                      Display Label *
                    </label>
                    <input
                      type="text"
                      value={newModLabel}
                      onChange={(e) => setNewModLabel(e.target.value)}
                      placeholder="Neural Engine"
                      className={`w-full px-3 py-2 rounded-xl border focus:outline-none ${navTheme.modalInput}`}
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
                      className={`w-full px-3 py-2 rounded-xl border focus:outline-none ${navTheme.modalInput}`}
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                      Version (SemVer) *
                    </label>
                    <input
                      type="text"
                      value={newModVersion}
                      onChange={(e) => setNewModVersion(e.target.value)}
                      placeholder="1.0.0"
                      className={`w-full px-3 py-2 rounded-xl border focus:outline-none ${navTheme.modalInput}`}
                      required
                    />
                  </div>
                </div>

                {/* Icon Picker + Visibility Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                      Module Icon
                    </label>
                    <div className="grid grid-cols-6 gap-1.5 p-1.5 rounded-xl bg-slate-950 border border-slate-800">
                      {NAV_INSTALL_ICON_OPTIONS.map((iconKey) => (
                        <button
                          key={iconKey}
                          type="button"
                          onClick={() => setNewModIcon(iconKey)}
                          title={iconKey}
                          className={`p-1.5 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                            newModIcon === iconKey ? navTheme.modalIconActive : 'hover:bg-slate-800 border border-transparent'
                          }`}
                        >
                          {getModuleIcon(iconKey, newModIcon === iconKey)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                      Module Visibility
                    </label>
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        onClick={() => setNewModVisibleInNav(true)}
                        className={`w-full px-3 py-1.5 rounded-xl border text-left flex items-center gap-2 cursor-pointer ${
                          newModVisibleInNav
                            ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-200'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>Visible in Navigation Bar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewModVisibleInNav(false)}
                        className={`w-full px-3 py-1.5 rounded-xl border text-left flex items-center gap-2 cursor-pointer ${
                          !newModVisibleInNav
                            ? 'bg-amber-950/40 border-amber-500/60 text-amber-200'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        <EyeOff className="w-3.5 h-3.5 shrink-0" />
                        <span>Non-Visible (Background Only)</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                    Responsibility / Description
                  </label>
                  <textarea
                    value={newModDesc}
                    onChange={(e) => setNewModDesc(e.target.value)}
                    placeholder="Comprehensive description of the module's capabilities and operations."
                    className={`w-full px-3 py-2 rounded-xl border focus:outline-none h-16 resize-none ${navTheme.modalInput}`}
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
                    disabled={isInstallingModule}
                    className={`px-4 py-2 rounded-xl border-2 font-black text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50 ${navTheme.modalSubmitBtn}`}
                  >
                    <Package className="h-3.5 w-3.5" /> {isInstallingModule ? 'INSTALLING...' : 'INSTALL MODULE'}
                  </button>
                </div>
              </form>
            )}

            {installModalMode === 'CATALOG' && (
              <div className="space-y-3 font-mono text-xs">
                {SAMPLE_AUTHORIZED_MODULE_PACKAGES.map((pkg) => {
                  const alreadyInstalled = Boolean(
                    m2AuthoritativeModuleRegistryService.getModuleById(pkg.technicalId) ||
                      m2AuthoritativeModuleRegistryService.getModuleByTargetTab(pkg.manifest.targetTab)
                  );
                  return (
                    <div
                      key={pkg.technicalId}
                      className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white">{pkg.name}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300">
                            v{pkg.version}
                          </span>
                          <span className="text-[10px] text-slate-400">{pkg.technicalId}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-sans">
                          {pkg.documentation.purpose}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={alreadyInstalled || isInstallingModule}
                        onClick={() => handleInstallCatalogPackage(pkg)}
                        className={`px-3.5 py-2 rounded-xl font-bold text-xs shrink-0 cursor-pointer disabled:opacity-50 ${
                          alreadyInstalled
                            ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                            : navTheme.modalTabActive
                        }`}
                      >
                        {alreadyInstalled ? 'Installed' : 'Install Package'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {installModalMode === 'MANIFEST' && (
              <form onSubmit={handleInstallManifestJson} className="space-y-3 font-mono text-xs">
                <div>
                  <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">
                    Upload .json / .m2pkg.json Package File
                  </label>
                  <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-slate-700 bg-slate-950 hover:border-cyan-400/60 text-slate-300 cursor-pointer transition-colors">
                    <Upload className="w-4 h-4 text-cyan-400" />
                    <span>Choose JSON Manifest File</span>
                    <input
                      type="file"
                      accept=".json,.m2pkg.json,application/json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setManifestJsonInput(reader.result);
                          }
                        };
                        reader.readAsText(file);
                      }}
                    />
                  </label>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                    JSON Module Manifest *
                  </label>
                  <textarea
                    value={manifestJsonInput}
                    onChange={(e) => setManifestJsonInput(e.target.value)}
                    placeholder={`{\n  "id": "MOD-CUSTOM-99",\n  "name": "Telemetry Inspector",\n  "version": "1.0.0",\n  "targetTab": "telemetry-inspector",\n  "description": "Real-time inspection module"\n}`}
                    className={`w-full px-3 py-2 rounded-xl border focus:outline-none h-36 resize-y ${navTheme.modalInput}`}
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowRegisterFutureModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-mono font-bold transition-all cursor-pointer"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={isInstallingModule}
                    className={`px-4 py-2 rounded-xl border-2 font-black text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50 ${navTheme.modalSubmitBtn}`}
                  >
                    <Upload className="h-3.5 w-3.5" /> {isInstallingModule ? 'INSTALLING...' : 'INSTALL FROM MANIFEST'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* RESTART CONFIRMATION MODAL */}
      {showRestartModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className={`w-full max-w-md rounded-2xl border-2 p-6 space-y-4 text-left ${navTheme.modalShell}`}>
            <div className={`flex items-center gap-3 border-b pb-3 ${navTheme.modalDivider}`}>
              <div className={`p-2.5 rounded-xl border ${navTheme.modalIconBox}`}>
                <RotateCcw className="h-6 w-6 animate-spin-slow" />
              </div>
              <div>
                <h3 className={`text-base font-extrabold tracking-wide font-mono ${navTheme.modalTitle}`}>
                  RESTART LAUNCHER SYSTEM
                </h3>
                <p className={`text-xs font-mono ${navTheme.modalSubtitle}`}>
                  Soft Reboot & Re-sync Navigation State
                </p>
              </div>
            </div>

            <p className={`text-xs leading-relaxed font-mono p-3 rounded-xl border ${navTheme.modalBodyBox}`}>
              Are you sure you want to restart the application? This will re-initialize system modules, flush cached state, and reload active workspace windows.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRestartModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-mono font-bold transition-all cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={handleConfirmRestart}
                className={`px-4 py-2 rounded-xl border-2 font-black text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 ${navTheme.modalSubmitBtn}`}
              >
                <RotateCcw className="h-3.5 w-3.5" /> CONFIRM RESTART
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXIT CONFIRMATION MODAL */}
      {showExitModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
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
                type="button"
                onClick={() => setShowExitModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-mono font-bold transition-all cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="button"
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
        <div className={`fixed inset-0 z-[130] flex flex-col items-center justify-center backdrop-blur-lg p-6 space-y-4 animate-in fade-in duration-300 ${navTheme.overlayBg}`}>
          <div className="relative">
            <div className={`w-16 h-16 rounded-full border-4 animate-spin ${navTheme.overlaySpinner}`} />
            <RotateCcw className={`w-6 h-6 absolute inset-0 m-auto animate-pulse ${navTheme.triggerIcon}`} />
          </div>
          <div className="text-center space-y-1">
            <h2 className={`text-lg font-black font-mono tracking-wider ${navTheme.modalTitle}`}>
              RESTARTING APPLICATION...
            </h2>
            <p className={`text-xs font-mono ${navTheme.modalSubtitle}`}>
              Re-initializing Application Runtime & Flushing Memory Caches
            </p>
          </div>
        </div>
      )}

      {/* FULL EXIT OVERLAY */}
      {isExited && (
        <div className={`fixed inset-0 z-[130] flex flex-col items-center justify-center p-6 space-y-6 text-center animate-in fade-in duration-300 ${navTheme.overlaySolid}`}>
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
            type="button"
            onClick={() => setIsExited(false)}
            className={`px-6 py-3 rounded-2xl border-2 font-black text-sm font-mono transition-all cursor-pointer flex items-center gap-2 ${navTheme.modalSubmitBtn}`}
          >
            <Power className="w-4 h-4" /> POWER ON / RE-LAUNCH APP
          </button>
        </div>
      )}
    </>
  );
};
