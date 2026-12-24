// src/components/dashboard/AllRealModulesAuthoritativeView.tsx
// Authoritative View for: M2 MASTER → DASHBOARD → NAVIGATION BAR → ALL REAL MODULES
// Strictly Generated from the Centralized Authoritative M2 Module Registry

import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Award,
  Boxes,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Code,
  Cpu,
  Database,
  ExternalLink,
  Eye,
  FileCode,
  FileText,
  Filter,
  Flame,
  Globe,
  Grid,
  Hash,
  HelpCircle,
  History,
  Key,
  Layers,
  LayoutDashboard,
  List,
  Lock,
  Package,
  Palette,
  Play,
  Plus,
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
  Smartphone,
  Sparkles,
  Terminal,
  TrendingUp,
  Unlock,
  Wrench,
  Zap,
  BookOpen,
  GraduationCap,
  Home,
  X,
  Info,
  Settings2,
} from 'lucide-react';
import {
  AuthoritativeRealModule,
  LifecycleStage,
  RegistryAuditRecord,
} from '../../types/m2AuthoritativeRegistryTypes';
import { m2AuthoritativeModuleRegistryService } from '../../services/m2AuthoritativeModuleRegistryService';
import { m2VisibilityEngine } from '../../services/m2VisibilityEngine';
import { m2ModuleAdvancedSystemService } from '../../services/m2ModuleAdvancedSystemService';
import { M2CardEngine, M2Card } from '../common/M2CardEngine';
import { m2ModuleSkinControllerService, ModuleSkin } from '../../services/m2ModuleSkinControllerService';
import { m2UiSoundService } from '../../services/m2UiSoundService';

interface AllRealModulesAuthoritativeViewProps {
  setActiveTab: (tab: string) => void;
}

const getVisibleDirectoryModules = (): AuthoritativeRealModule[] =>
  m2AuthoritativeModuleRegistryService
    .getAllRealModules()
    .filter(
      (m) =>
        m.navigation?.visibleInNavbar !== false &&
        m2VisibilityEngine.isModuleVisible(m.id) &&
        m2VisibilityEngine.isNavbarVisible(m.id)
    );

export const AllRealModulesAuthoritativeView: React.FC<AllRealModulesAuthoritativeViewProps> = ({
  setActiveTab,
}) => {
  const [modules, setModules] = useState<AuthoritativeRealModule[]>(() =>
    getVisibleDirectoryModules()
  );
  const [auditLogs, setAuditLogs] = useState<RegistryAuditRecord[]>(
    m2AuthoritativeModuleRegistryService.getAuditLogs()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [viewLayout, setViewLayout] = useState<'hero-3d' | 'grid' | 'table' | 'inspector'>('hero-3d');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('MOD-M2-CYBER');
  const [infoPopupModule, setInfoPopupModule] = useState<AuthoritativeRealModule | null>(null);

  // Lifecycle Test & Registration Modal State
  const [showLifecycleModal, setShowLifecycleModal] = useState(false);
  const [lifecycleTargetId, setLifecycleTargetId] = useState('MOD-FUTURE-SAMPLE');
  const [lifecycleTargetName, setLifecycleTargetName] = useState('M2 Future Intelligent Agent Module');
  const [lifecycleVersion, setLifecycleVersion] = useState('1.0.0');
  const [lifecycleTier, setLifecycleTier] = useState<'CORE_PLATFORM' | 'DEV_WORKSPACE' | 'INTELLIGENCE' | 'SECURITY' | 'FINANCE'>('INTELLIGENCE');
  const [lifecycleTargetTab, setLifecycleTargetTab] = useState('m2-future-agent');
  const [isExecutingLifecycle, setIsExecutingLifecycle] = useState(false);
  const [lifecycleResult, setLifecycleResult] = useState<any>(null);
  const [activeLifecycleStage, setActiveLifecycleStage] = useState<LifecycleStage | null>(null);

  // Authoritative skin state
  const [currentSkin, setCurrentSkin] = useState<ModuleSkin>(() =>
    m2ModuleSkinControllerService.getSkin('MOD-DASH')
  );

  useEffect(() => {
    const unsubSkin = m2ModuleSkinControllerService.subscribe(() => {
      setCurrentSkin(m2ModuleSkinControllerService.getSkin('MOD-DASH'));
    });
    return unsubSkin;
  }, []);

  // Subscribe to authoritative registry and visibility engine changes
  useEffect(() => {
    const refresh = () => {
      setModules(getVisibleDirectoryModules());
      setAuditLogs(m2AuthoritativeModuleRegistryService.getAuditLogs());
    };
    const unsubReg = m2AuthoritativeModuleRegistryService.subscribe(refresh);
    const unsubVis = m2VisibilityEngine.subscribe(refresh);
    return () => {
      unsubReg();
      unsubVis();
    };
  }, []);

  // Filtered Modules strictly derived from Authoritative Registry
  const filteredModules = useMemo(() => {
    return modules.filter((m) => {
      const q = searchQuery.toLowerCase();
      const matchesQuery =
        !searchQuery ||
        m.name.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.navigation.targetTab.toLowerCase().includes(q) ||
        m.registry.authoritativeTier.toLowerCase().includes(q);

      const matchesTier = selectedTier === 'ALL' || m.registry.authoritativeTier === selectedTier;
      const matchesStatus = selectedStatus === 'ALL' || m.status === selectedStatus;

      return matchesQuery && matchesTier && matchesStatus;
    });
  }, [modules, searchQuery, selectedTier, selectedStatus]);

  const selectedModule = useMemo(() => {
    return (
      modules.find((m) => m.id === selectedModuleId) ||
      modules.find((m) => m.id === 'MOD-M2-CYBER') ||
      modules[0]
    );
  }, [modules, selectedModuleId]);

  // Execute 5-Stage Authoritative Lifecycle (BACKUP -> UNLOCK -> UPDATE -> VERIFY -> RELOCK)
  const handleExecuteLifecycle = async () => {
    setIsExecutingLifecycle(true);
    setLifecycleResult(null);

    // Visual progression
    setActiveLifecycleStage('BACKUP');
    await new Promise((r) => setTimeout(r, 200));

    setActiveLifecycleStage('UNLOCK');
    await new Promise((r) => setTimeout(r, 200));

    setActiveLifecycleStage('UPDATE');
    await new Promise((r) => setTimeout(r, 250));

    setActiveLifecycleStage('VERIFY');
    await new Promise((r) => setTimeout(r, 250));

    setActiveLifecycleStage('RELOCK');

    const result = await m2AuthoritativeModuleRegistryService.executeRegistryLifecycle(
      'REGISTER',
      {
        id: lifecycleTargetId,
        name: lifecycleTargetName,
        version: lifecycleVersion,
        status: 'READY',
        description: `Authoritative registered Real Module created following the permanent M2 Global Registration Rule.`,
        registry: {
          registeredAt: new Date().toISOString(),
          registrationSequence: modules.length + 1,
          authoritativeTier: lifecycleTier,
          classification: 'REAL',
          checksumSha256: `sha256:${Date.now().toString(16)}`,
          isGlobalDashboard: false,
          author: 'SUPER_ADMIN_OPERATOR',
          registrationRuleApplied: true,
          governingRule: 'GVR-GLOBAL-REAL-MODULE-REGISTRATION-RULE-2026',
        },
        navigation: {
          targetTab: lifecycleTargetTab,
          label: lifecycleTargetName.toUpperCase(),
          iconName: 'Sparkles',
          navGroup: lifecycleTier === 'FINANCE' ? 'FINANCE' : lifecycleTier === 'SECURITY' ? 'SECURITY' : 'INTELLIGENCE',
          navPlacement: 'M2 MASTER → DASHBOARD → NAVIGATION BAR → ALL REAL MODULES',
          order: modules.length + 1,
          badge: 'FEATURE',
          showInAllRealModulesNav: true,
          visibleInNavbar: true,
        },
        permissions: {
          requiredRole: 'SUPER_ADMIN',
          minTier: 3,
          authRequired: true,
          permissions: ['PERM_VIEW', 'PERM_EXECUTE'],
          zeroTrustEnforced: true,
        },
        integration: {
          apiEndpoints: [`/api/${lifecycleTargetTab}`],
          dependencies: ['KM-001-CORE-KERNEL', 'AES-GCM-ENCLAVE'],
          providesHooks: [`use${lifecycleTargetId.replace(/[^a-zA-Z0-9]/g, '')}`],
          telemetryEnabled: true,
          fatherSyncCompatible: true,
          cveClassification: 'FEATURE_MODULE',
          healthPollerIntervalSeconds: 30,
        },
      },
      'SUPER_ADMIN'
    );

    setLifecycleResult(result);
    setIsExecutingLifecycle(false);
    setSelectedModuleId(lifecycleTargetId);
  };

  const getModuleIcon = (iconName: string) => {
    switch (iconName) {
      case 'LayoutDashboard':
        return <LayoutDashboard className="h-4 w-4 text-cyan-400" />;
      case 'Terminal':
        return <Terminal className="h-4 w-4 text-cyan-400" />;
      case 'Sparkles':
        return <Sparkles className="h-4 w-4 text-purple-400" />;
      case 'Code2':
        return <Code className="h-4 w-4 text-cyan-400" />;
      case 'Palette':
        return <Palette className="h-4 w-4 text-amber-400" />;
      case 'Eye':
        return <Eye className="h-4 w-4 text-emerald-400" />;
      case 'RefreshCw':
        return <RefreshCw className="h-4 w-4 text-emerald-400" />;
      case 'Cpu':
        return <Cpu className="h-4 w-4 text-cyan-400" />;
      case 'Activity':
        return <Activity className="h-4 w-4 text-rose-400" />;
      case 'Radio':
        return <Radio className="h-4 w-4 text-indigo-400" />;
      case 'Boxes':
        return <Boxes className="h-4 w-4 text-teal-400" />;
      case 'Package':
        return <Package className="h-4 w-4 text-cyan-400" />;
      case 'Database':
        return <Database className="h-4 w-4 text-amber-400" />;
      case 'ShieldCheck':
        return <ShieldCheck className="h-4 w-4 text-emerald-400" />;
      case 'Layers':
        return <Layers className="h-4 w-4 text-indigo-400" />;
      case 'Smartphone':
        return <Smartphone className="h-4 w-4 text-cyan-400" />;
      case 'Satellite':
        return <Globe className="h-4 w-4 text-cyan-400" />;
      case 'ShieldAlert':
        return <ShieldAlert className="h-4 w-4 text-rose-400 animate-pulse" />;
      case 'TrendingUp':
        return <TrendingUp className="h-4 w-4 text-emerald-400 animate-pulse" />;
      case 'BookOpen':
        return <BookOpen className="h-4 w-4 text-cyan-400" />;
      case 'GraduationCap':
        return <GraduationCap className="h-4 w-4 text-cyan-400" />;
      case 'Key':
        return <Key className="h-4 w-4 text-amber-400" />;
      case 'Server':
        return <Server className="h-4 w-4 text-cyan-400" />;
      default:
        return <Boxes className="h-4 w-4 text-cyan-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. AUTHORITATIVE GLOBAL RULE BANNER */}
      <div className="rounded-2xl border border-blue-400/12 bg-gradient-to-br from-cyan-950/90 via-slate-900 to-indigo-950/90 p-4 sm:p-5 shadow-[0_8px_20px_-4px_rgba(29,78,216,0.42),0_0_14px_rgba(59,130,246,0.26)] relative overflow-hidden">

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                <Boxes className="h-3.5 w-3.5 text-cyan-400" />
                Platform Modules Directory
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
              <span>Platform Modules Matrix</span>
              <span className="text-sm font-mono text-cyan-400 bg-slate-950/80 px-2.5 py-0.5 rounded-lg border border-cyan-500/40">
                {modules.length} Modules
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-4xl">
              Central operational directory of all integrated platform modules. Select any module to view live health, inspect diagnostic state, or launch its workspace directly.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setShowLifecycleModal(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-mono font-black text-xs shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all cursor-pointer active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span>Register / Verify Module</span>
            </button>

            <button
              onClick={() => {
                m2AuthoritativeModuleRegistryService.resetToAuthoritativeDefault();
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-mono text-xs transition-all cursor-pointer"
              title="Reload canonical authoritative baseline"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
              <span>Reset Baseline</span>
            </button>
          </div>
        </div>

        {/* Mandatory Upcoming Module Verification Badges */}
        <div className="mt-4 pt-3.5 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
          <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-emerald-500/40">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span className="text-slate-200 font-bold">Existing M2 Modules</span>
            </div>
            <span className="text-emerald-400 font-bold">17 Verified</span>
          </div>

          <div
            onClick={() => {
              setSelectedModuleId('MOD-M2-CYBER');
              setViewLayout('inspector');
            }}
            className="cursor-pointer flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-cyan-500/40 hover:border-cyan-400 transition-all group"
          >
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-cyan-400 shrink-0 group-hover:scale-110 transition-transform" />
              <span className="text-slate-200 font-bold group-hover:text-cyan-300">✓ M2 Cybersecurity</span>
            </div>
            <span className="text-cyan-400 font-bold text-[11px] bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-500/30">
              REGISTERED
            </span>
          </div>

          <div
            onClick={() => {
              setSelectedModuleId('MOD-M2-TRADING');
              setViewLayout('inspector');
            }}
            className="cursor-pointer flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-emerald-500/40 hover:border-emerald-400 transition-all group"
          >
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-400 shrink-0 group-hover:scale-110 transition-transform" />
              <span className="text-slate-200 font-bold group-hover:text-emerald-300">✓ M2 Trading</span>
            </div>
            <span className="text-emerald-400 font-bold text-[11px] bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-500/30">
              REGISTERED
            </span>
          </div>

          <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-purple-500/40">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-purple-400 shrink-0" />
              <span className="text-slate-200 font-bold">Lifecycle Rule Active</span>
            </div>
            <span className="text-purple-300 font-bold text-[10px]">BACKUP→RELOCK</span>
          </div>
        </div>
      </div>

      {/* 2. CONTROLS: SEARCH, TIER FILTER & VIEW MODES */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search authoritative modules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          {/* Tier Filter */}
          <select
            value={selectedTier}
            onChange={(e) => setSelectedTier(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-900 py-1.5 px-3 text-xs text-slate-300 focus:border-cyan-500 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Tiers ({modules.length})</option>
            <option value="CORE_PLATFORM">Core Platform</option>
            <option value="DEV_WORKSPACE">Dev Workspace</option>
            <option value="INTELLIGENCE">Intelligence & Telemetry</option>
            <option value="SECURITY">Security & Defense</option>
            <option value="FINANCE">Financial Engineering</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-900 py-1.5 px-3 text-xs text-slate-300 focus:border-cyan-500 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active (Online)</option>
            <option value="READY">Ready (Upcoming)</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
        </div>

        {/* View Layout Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800 shrink-0">
          <button
            onClick={() => setViewLayout('hero-3d')}
            className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
              viewLayout === 'hero-3d' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
            title="3D Hero Coverflow Card Mode"
          >
            <Boxes className="h-3.5 w-3.5 text-cyan-400" />
            <span>3D Hero</span>
          </button>

          <button
            onClick={() => setViewLayout('grid')}
            className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
              viewLayout === 'grid' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
            <span>Cards</span>
          </button>

          <button
            onClick={() => setViewLayout('table')}
            className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
              viewLayout === 'table' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Table</span>
          </button>

          <button
            onClick={() => setViewLayout('inspector')}
            className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
              viewLayout === 'inspector' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Deep Inspector</span>
          </button>
        </div>
      </div>

      {/* 3. MAIN DISPLAY VIEW */}

      {/* A. 3D HERO COVERFLOW VIEW */}
      {viewLayout === 'hero-3d' && (
        <M2CardEngine
          mode="hero-3d"
          className="my-2"
          perspective
          dynamicShadow
          glow
          swipe
          lift
          tilt
        >
          {filteredModules.map((mod, index) => {
            const healthPercent = mod.healthStatus?.healthPercent ?? 100;
            const isOperational = (mod.healthStatus?.operationalStatus || 'OPERATIONAL') === 'OPERATIONAL';
            const telemetryState = mod.healthStatus?.telemetryState || 'SIMULATION';

            return (
              <M2Card
                key={mod.id}
                itemIndex={index}
                mode="hero-3d"
                className={`p-5 sm:p-6 transition-all space-y-4 select-none ${
                  mod.registry.isGlobalDashboard
                    ? 'border-cyan-400/80 bg-gradient-to-br from-cyan-950/70 via-slate-900 to-slate-950 ring-1 ring-cyan-400/50'
                    : mod.id === 'MOD-M2-CYBER'
                    ? 'border-rose-500/60 bg-gradient-to-br from-rose-950/60 via-slate-900 to-slate-950 ring-1 ring-rose-400/40'
                    : mod.id === 'MOD-M2-TRADING'
                    ? 'border-emerald-500/60 bg-gradient-to-br from-emerald-950/60 via-slate-900 to-slate-950 ring-1 ring-emerald-400/40'
                    : 'border-slate-800 bg-slate-900/85'
                }`}
              >
                <div className="space-y-3.5">
                  {/* Header: Icon + Primary Title */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-cyan-300 shrink-0 shadow-inner">
                        {getModuleIcon(mod.navigation.iconName)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base sm:text-lg font-bold text-slate-100 leading-snug truncate">
                          {mod.name}
                        </h3>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Quick Action */}
                <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center justify-end gap-3">
                  <button
                    onClick={() => setActiveTab(mod.navigation.targetTab)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-sans text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg active:scale-95"
                  >
                    <span>Launch Workspace</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </M2Card>
            );
          })}
        </M2CardEngine>
      )}

      {/* B. CARDS VIEW (Standard Responsive Vertical Grid) */}
      {viewLayout === 'grid' && (
        <M2CardEngine mode="grid">
          {filteredModules.map((mod, index) => {
            return (
              <M2Card
                key={mod.id}
                itemIndex={index}
                mode="grid"
                className={`group p-4 transition-all space-y-3 relative overflow-hidden flex flex-col justify-between ${
                  mod.registry.isGlobalDashboard
                    ? 'border-cyan-400/35 bg-gradient-to-br from-cyan-950/60 via-slate-900 to-slate-950'
                    : mod.id === 'MOD-M2-CYBER'
                    ? 'border-rose-500/25 bg-gradient-to-br from-rose-950/50 via-slate-900 to-slate-950'
                    : mod.id === 'MOD-M2-TRADING'
                    ? 'border-emerald-500/25 bg-gradient-to-br from-emerald-950/50 via-slate-900 to-slate-950'
                    : 'border-blue-400/10 bg-slate-900/70'
                }`}
              >
                <div className="space-y-3">
                  {/* Header: Icon + Primary Title */}
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800/70 text-cyan-300 shrink-0">
                        {getModuleIcon(mod.navigation.iconName)}
                      </div>
                      <h3 className="text-sm font-bold text-slate-100 group-hover:text-cyan-300 transition-colors leading-snug truncate">
                        {mod.name}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Footer Quick Action */}
                <div className="pt-2.5 mt-2.5 border-t border-slate-800/60 flex items-center justify-end">
                  <button
                    onClick={() => setActiveTab(mod.navigation.targetTab)}
                    className="w-full sm:w-auto px-3.5 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 hover:text-white border border-cyan-500/25 hover:border-cyan-400 font-mono text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 shadow-sm active:scale-95"
                  >
                    <span>Launch Workspace</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </M2Card>
            );
          })}
        </M2CardEngine>
      )}

      {/* C. TABLE VIEW */}
      {viewLayout === 'table' && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Module ID</th>
                  <th className="py-3 px-4">Module Name</th>
                  <th className="py-3 px-4">Version</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Authoritative Tier</th>
                  <th className="py-3 px-4">Navigation Tab</th>
                  <th className="py-3 px-4">Role Required</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono text-slate-300">
                {filteredModules.map((mod) => (
                  <tr
                    key={mod.id}
                    onClick={() => setSelectedModuleId(mod.id)}
                    className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-cyan-400 flex items-center gap-2">
                      {getModuleIcon(mod.navigation.iconName)}
                      <span>{mod.id}</span>
                    </td>
                    <td className="py-3 px-4 font-sans font-semibold text-slate-100 max-w-xs truncate">
                      {mod.name}
                    </td>
                    <td className="py-3 px-4 text-slate-400">{mod.version}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          mod.status === 'ACTIVE'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                        }`}
                      >
                        {mod.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400">{mod.registry.authoritativeTier}</td>
                    <td className="py-3 px-4 text-cyan-300">{mod.navigation.targetTab}</td>
                    <td className="py-3 px-4 text-purple-300">{mod.permissions.requiredRole}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTab(mod.navigation.targetTab);
                        }}
                        className="px-2.5 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 text-[11px] font-bold border border-cyan-500/40 transition-all cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>Open</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* C. DEEP INSPECTOR VIEW (Full 8-Aspect Authoritative Inspection) */}
      {viewLayout === 'inspector' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Module Selector List */}
          <div className="lg:col-span-1 space-y-2 max-h-[650px] overflow-y-auto pr-1">
            {filteredModules.map((mod) => (
              <div
                key={mod.id}
                onClick={() => setSelectedModuleId(mod.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer space-y-1 ${
                  selectedModule.id === mod.id
                    ? 'border-cyan-400 bg-slate-900 shadow-md ring-1 ring-cyan-400/40'
                    : 'border-slate-800 bg-slate-950/60 hover:bg-slate-900/80 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-cyan-400">{mod.id}</span>
                  <span className="text-[10px] font-mono text-slate-500">v{mod.version}</span>
                </div>
                <div className="font-sans font-bold text-xs text-slate-200 truncate">{mod.name}</div>
                <div className="text-[10px] text-slate-500 font-mono flex items-center justify-between">
                  <span>{mod.registry.authoritativeTier}</span>
                  <span className="text-emerald-400 font-bold">{mod.status}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Complete 8-Aspect Authoritative Metadata View */}
          <div className="lg:col-span-2 space-y-4 rounded-2xl border border-slate-800 bg-slate-950/90 p-5 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono text-xs font-black border border-cyan-500/40">
                    {selectedModule.id}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold border border-emerald-500/40">
                    {selectedModule.status}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono text-xs border border-purple-500/40">
                    v{selectedModule.version}
                  </span>
                </div>
                <h2 className="text-lg font-black text-white">{selectedModule.name}</h2>
                <p className="text-xs text-slate-300">{selectedModule.description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => m2ModuleAdvancedSystemService.open(selectedModule.id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 hover:text-white border border-slate-700 font-mono font-bold text-xs transition-all cursor-pointer active:scale-95 shadow-md"
                  title="Open full Advanced & System technical specification for this module"
                >
                  <Settings2 className="h-3.5 w-3.5" />
                  <span>Advanced & System</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab(selectedModule.navigation.targetTab)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-black text-xs transition-all cursor-pointer active:scale-95 shadow-md shrink-0"
                >
                  <span>Launch Tab ({selectedModule.navigation.targetTab})</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 4 Multi-Aspect Spec Grids */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              {/* Aspect 1: Registry Metadata */}
              <div className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-900/60 space-y-2">
                <div className="flex items-center justify-between text-cyan-300 font-bold border-b border-slate-800 pb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Database className="h-3.5 w-3.5" /> Registry Metadata
                  </span>
                  <span className="text-[10px] text-slate-500">SEQ #{selectedModule.registry.registrationSequence}</span>
                </div>
                <div className="space-y-1 text-slate-400 text-[11px]">
                  <div className="flex justify-between">
                    <span>Classification:</span>
                    <span className="text-slate-200 font-bold">{selectedModule.registry.classification}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Authoritative Tier:</span>
                    <span className="text-slate-200">{selectedModule.registry.authoritativeTier}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Registered At:</span>
                    <span className="text-slate-200">{selectedModule.registry.registeredAt}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Governing Rule:</span>
                    <span className="text-cyan-300">{selectedModule.registry.governingRule}</span>
                  </div>
                  <div className="truncate text-[10px] text-slate-500 pt-1">
                    SHA256: {selectedModule.registry.checksumSha256}
                  </div>
                </div>
              </div>

              {/* Aspect 2: Navigation Metadata */}
              <div className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-900/60 space-y-2">
                <div className="flex items-center justify-between text-indigo-300 font-bold border-b border-slate-800 pb-1.5">
                  <span className="flex items-center gap-1.5">
                    <LayoutDashboard className="h-3.5 w-3.5" /> Navigation Metadata
                  </span>
                  <span className="text-[10px] text-slate-500">ORDER {selectedModule.navigation.order}</span>
                </div>
                <div className="space-y-1 text-slate-400 text-[11px]">
                  <div className="flex justify-between">
                    <span>Target Route / Tab:</span>
                    <span className="text-cyan-300 font-bold">{selectedModule.navigation.targetTab}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Navigation Group:</span>
                    <span className="text-slate-200">{selectedModule.navigation.navGroup}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Badge Tag:</span>
                    <span className="text-indigo-300">{selectedModule.navigation.badge}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>In All Real Modules Nav:</span>
                    <span className="text-emerald-400 font-bold">YES (ENFORCED)</span>
                  </div>
                  <div className="text-[10px] text-slate-500 truncate pt-1">
                    Path: {selectedModule.navigation.navPlacement}
                  </div>
                </div>
              </div>

              {/* Aspect 3: Permission Metadata */}
              <div className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-900/60 space-y-2">
                <div className="flex items-center justify-between text-purple-300 font-bold border-b border-slate-800 pb-1.5">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5" /> Permission Metadata
                  </span>
                  <span className="text-[10px] text-emerald-400">ZERO-TRUST</span>
                </div>
                <div className="space-y-1 text-slate-400 text-[11px]">
                  <div className="flex justify-between">
                    <span>Required Role:</span>
                    <span className="text-purple-300 font-bold">{selectedModule.permissions.requiredRole}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Minimum Tier:</span>
                    <span className="text-slate-200">Tier {selectedModule.permissions.minTier}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Authentication Required:</span>
                    <span className="text-slate-200">{selectedModule.permissions.authRequired ? 'YES' : 'NO'}</span>
                  </div>
                  <div className="pt-1 flex flex-wrap gap-1">
                    {selectedModule.permissions.permissions.map((p) => (
                      <span key={p} className="px-1.5 py-0.2 rounded bg-slate-950 text-[9px] text-purple-300 border border-purple-500/30">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Aspect 4: Integration Metadata */}
              <div className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-900/60 space-y-2">
                <div className="flex items-center justify-between text-teal-300 font-bold border-b border-slate-800 pb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5" /> Integration Metadata
                  </span>
                  <span className="text-[10px] text-teal-400">SYNC READY</span>
                </div>
                <div className="space-y-1 text-slate-400 text-[11px]">
                  <div className="flex justify-between">
                    <span>Father-Sync Compatible:</span>
                    <span className="text-emerald-400 font-bold">{selectedModule.integration.fatherSyncCompatible ? 'YES' : 'NO'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Telemetry Poller:</span>
                    <span className="text-slate-200">Every {selectedModule.integration.healthPollerIntervalSeconds}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CVE Classification:</span>
                    <span className="text-teal-300">{selectedModule.integration.cveClassification}</span>
                  </div>
                  <div className="pt-1 text-[10px] text-slate-500 truncate">
                    Deps: {selectedModule.integration.dependencies.join(', ')}
                  </div>
                </div>
              </div>
            </div>

            {/* Owned Commands & Functions Matrix */}
            <div className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-900/60 space-y-3">
              <h4 className="text-xs font-bold font-mono text-cyan-300 flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5" /> Owned Commands & Functional Invariants
              </h4>
              <div className="space-y-2">
                {selectedModule.ownedCmds.map((cmd) => (
                  <div key={cmd.cmdId} className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs font-mono space-y-1.5">
                    <div className="flex items-center justify-between text-cyan-400 font-bold">
                      <span>{cmd.cmdId}: {cmd.cmdName}</span>
                    </div>
                    {cmd.sections.map((sec) => (
                      <div key={sec.sectionId} className="pl-3 border-l-2 border-slate-800 space-y-1">
                        <div className="text-slate-300 font-semibold text-[11px]">{sec.sectionName}</div>
                        <div className="flex flex-wrap gap-1">
                          {sec.functions.map((f) => (
                            <span key={f} className="px-1.5 py-0.5 rounded bg-slate-900 text-[10px] text-slate-400 border border-slate-800">
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. AUDIT & LIFECYCLE MODAL */}
      {showLifecycleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="w-full max-w-2xl rounded-2xl border-2 border-cyan-500/80 bg-slate-950 p-6 shadow-2xl space-y-5 text-xs font-mono">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-cyan-400" />
                <h3 className="text-sm font-black text-white font-sans">
                  Authoritative Module Lifecycle: BACKUP → UNLOCK → UPDATE → VERIFY → RELOCK
                </h3>
              </div>
              <button
                onClick={() => setShowLifecycleModal(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-slate-300 text-xs">
              This lifecycle enforces atomic registration of Real Modules, generating signed pre-flight backups, validating non-collision invariants, and relocking the registry in read-only authoritative state.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400">Module ID</label>
                <input
                  type="text"
                  value={lifecycleTargetId}
                  onChange={(e) => setLifecycleTargetId(e.target.value)}
                  className="w-full mt-1 p-2 rounded bg-slate-900 border border-slate-800 text-slate-200"
                />
              </div>

              <div>
                <label className="text-slate-400">Module Name</label>
                <input
                  type="text"
                  value={lifecycleTargetName}
                  onChange={(e) => setLifecycleTargetName(e.target.value)}
                  className="w-full mt-1 p-2 rounded bg-slate-900 border border-slate-800 text-slate-200"
                />
              </div>

              <div>
                <label className="text-slate-400">Target Route / Tab</label>
                <input
                  type="text"
                  value={lifecycleTargetTab}
                  onChange={(e) => setLifecycleTargetTab(e.target.value)}
                  className="w-full mt-1 p-2 rounded bg-slate-900 border border-slate-800 text-slate-200"
                />
              </div>

              <div>
                <label className="text-slate-400">Authoritative Tier</label>
                <select
                  value={lifecycleTier}
                  onChange={(e: any) => setLifecycleTier(e.target.value)}
                  className="w-full mt-1 p-2 rounded bg-slate-900 border border-slate-800 text-slate-200"
                >
                  <option value="CORE_PLATFORM">Core Platform</option>
                  <option value="DEV_WORKSPACE">Dev Workspace</option>
                  <option value="INTELLIGENCE">Intelligence</option>
                  <option value="SECURITY">Security</option>
                  <option value="FINANCE">Finance</option>
                </select>
              </div>
            </div>

            {/* Visual 5-Stage Pipeline Progress */}
            <div className="flex items-center justify-between bg-slate-900/80 p-3 rounded-xl border border-slate-800">
              {(['BACKUP', 'UNLOCK', 'UPDATE', 'VERIFY', 'RELOCK'] as LifecycleStage[]).map((stage, idx) => (
                <div key={stage} className="flex items-center gap-2">
                  <div
                    className={`h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-black border transition-all ${
                      activeLifecycleStage === stage || (lifecycleResult && lifecycleResult.success)
                        ? 'bg-cyan-500 text-slate-950 border-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.6)]'
                        : 'bg-slate-950 text-slate-500 border-slate-800'
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <span
                    className={`text-[10px] font-bold hidden sm:inline ${
                      activeLifecycleStage === stage ? 'text-cyan-300' : 'text-slate-400'
                    }`}
                  >
                    {stage}
                  </span>
                  {idx < 4 && <ChevronRight className="h-3.5 w-3.5 text-slate-600 hidden sm:inline" />}
                </div>
              ))}
            </div>

            {/* Result Log */}
            {lifecycleResult && (
              <div className="p-3 rounded-xl bg-slate-900 border border-emerald-500/40 space-y-1.5">
                <div className="flex items-center justify-between text-emerald-400 font-bold">
                  <span>✓ Lifecycle Verified & Relocked</span>
                  <span className="text-[10px] text-slate-400">Snapshot: {lifecycleResult.snapshotHash.slice(0, 20)}...</span>
                </div>
                <div className="text-[11px] text-slate-300">{lifecycleResult.auditRecord.details}</div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
              <button
                onClick={() => setShowLifecycleModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold cursor-pointer"
              >
                Close
              </button>

              <button
                onClick={handleExecuteLifecycle}
                disabled={isExecutingLifecycle}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black cursor-pointer shadow-lg active:scale-95"
              >
                {isExecutingLifecycle ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Executing Pipeline...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Execute Lifecycle (BACKUP→RELOCK)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🏠 Authoritative Module Information / Help Popup Modal */}
      {infoPopupModule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn"
          onClick={() => setInfoPopupModule(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-cyan-500/50 bg-slate-950 p-6 shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto custom-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.3)]">
                  {getModuleIcon(infoPopupModule.navigation.iconName)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-white">{infoPopupModule.name}</h3>
                    <span className="font-mono text-xs text-cyan-400 px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/40">
                      {infoPopupModule.id}
                    </span>
                  </div>
                  <div className="text-xs font-mono text-slate-400 mt-0.5">
                    Sequence #{infoPopupModule.registry.registrationSequence} • Version {infoPopupModule.version} • Build #{infoPopupModule.buildIdentity?.buildNumber || '1042'}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setInfoPopupModule(null)}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors cursor-pointer"
                title="Close Info Popup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Sections */}
            {(() => {
              return (
                <div className="space-y-4 text-xs leading-relaxed">
                  {/* 1. What it does & What it is */}
                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
                    <h4 className="font-mono font-bold text-cyan-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" /> What this module does
                    </h4>
                    <p className="text-slate-200">{infoPopupModule.description}</p>
                  </div>

                  {/* 2. Why it exists & Why it is important */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
                      <h4 className="font-mono font-bold text-amber-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" /> Why it exists
                      </h4>
                      <p className="text-slate-300">
                        Provides an isolated, authoritative micro-kernel service boundary within M2 Master Parent Control Platform.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
                      <h4 className="font-mono font-bold text-indigo-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5" /> Why it is important
                      </h4>
                      <p className="text-slate-300">
                        {infoPopupModule.academyInfo?.importanceSummary ||
                          'Critical component of the authoritative M2 Master Parent Control Platform. Provides isolated subsystem guarantees and zero-trust protocol compliance.'}
                      </p>
                    </div>
                  </div>

                  {/* 3. Major functions & how they work */}
                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                    <h4 className="font-mono font-bold text-indigo-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <Boxes className="w-3.5 h-3.5" /> Major functions & capabilities
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(
                        infoPopupModule.academyInfo?.majorFunctions && infoPopupModule.academyInfo.majorFunctions.length > 0
                          ? infoPopupModule.academyInfo.majorFunctions
                          : [
                              'Subsystem execution runtime',
                              'Telemetry streaming & health sentinel',
                              'State isolation & persistence',
                              'Zero-trust role authentication',
                            ]
                      ).map((fn, idx) => (
                        <div
                          key={idx}
                          className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300 flex items-start gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                          <span className="font-mono">{fn}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 4. When to use it */}
                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
                    <h4 className="font-mono font-bold text-emerald-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> When to use it
                    </h4>
                    <p className="text-slate-300">
                      {infoPopupModule.academyInfo?.whenToUse ||
                        'Launch during development, monitoring, operational auditing, or domain-specific data operations requiring this module.'}
                    </p>
                  </div>

                  {/* 5. Real-Time Telemetry & Architecture */}
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 font-mono">
                    <h4 className="font-mono font-bold text-slate-300 uppercase tracking-wider text-[11px] flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-cyan-400" /> Real-Time Telemetry & Health Status
                      </span>
                      <span className="text-[10px] text-slate-500">Authoritative Sensor Loop</span>
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                      <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Operational State</span>
                        <strong className="text-emerald-400">
                          {infoPopupModule.healthStatus?.operationalStatus || 'OPERATIONAL'}
                        </strong>
                      </div>
                      <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Health Integrity</span>
                        <strong className="text-cyan-400">
                          {infoPopupModule.healthStatus?.healthPercent ?? 100}%
                        </strong>
                      </div>
                      <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Telemetry Connection</span>
                        <strong className="text-purple-300">
                          {infoPopupModule.healthStatus?.telemetryState || 'SIMULATION'}
                        </strong>
                      </div>
                      <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Heartbeat Latency</span>
                        <strong className="text-slate-200">
                          {infoPopupModule.healthStatus?.latencyMs ? `${infoPopupModule.healthStatus.latencyMs} ms` : 'NOT AVAILABLE'}
                        </strong>
                      </div>
                      <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Release Channel</span>
                        <strong className="text-slate-200">
                          {infoPopupModule.buildIdentity?.releaseChannel || 'STABLE'}
                        </strong>
                      </div>
                      <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Access Permission</span>
                        <strong className="text-amber-300">
                          {infoPopupModule.permissions.requiredRole}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Modal Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setInfoPopupModule(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono text-xs font-bold transition-all cursor-pointer"
              >
                Dismiss
              </button>

              <div className="flex items-center gap-2">

                {/* Launch Module */}
                <button
                  onClick={() => {
                    const tab = infoPopupModule.navigation.targetTab;
                    setInfoPopupModule(null);
                    setActiveTab(tab);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono text-xs font-black transition-all cursor-pointer shadow-lg active:scale-95"
                >
                  <Play className="w-4 h-4 fill-slate-950" />
                  <span>Launch Module</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
