// src/components/AdminSidebar.tsx
// Authoritative M2 Master Sidebar Navigation
// Fully Registry-Driven & Centralized Navigation Rule Enforced (01-24 + Future Queue)

import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  AppWindow,
  Archive,
  Bot,
  Boxes,
  CheckCircle,
  Code2,
  Cpu,
  Database,
  Eye,
  GitBranch,
  Globe,
  Hammer,
  LayoutDashboard,
  Layers,
  MousePointer,
  Music,
  Package,
  Palette,
  Radio,
  RefreshCw,
  RotateCcw,
  Satellite,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Terminal,
  TrendingUp,
  Users,
  Wrench,
  BookOpen,
  Brain,
  Workflow,
  Network,
  Share2,
  GraduationCap,
  Key,
} from 'lucide-react';
import { AdminModule } from '../types';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { m2VisibilityEngine } from '../services/m2VisibilityEngine';
import { AuthoritativeRealModule } from '../types/m2AuthoritativeRegistryTypes';

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  adminModules: AdminModule[];
}

const filterVisibleRealModules = (modules: AuthoritativeRealModule[]): AuthoritativeRealModule[] =>
  (modules || []).filter(
    (mod) =>
      mod.navigation?.visibleInNavbar !== false &&
      m2VisibilityEngine.isModuleVisible(mod.id) &&
      m2VisibilityEngine.isNavbarVisible(mod.id)
  );

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  setActiveTab,
  adminModules,
}) => {
  const [realModules, setRealModules] = useState<AuthoritativeRealModule[]>(() =>
    filterVisibleRealModules(m2AuthoritativeModuleRegistryService.getAllRealModules())
  );

  useEffect(() => {
    const refreshModules = () => {
      setRealModules(filterVisibleRealModules(m2AuthoritativeModuleRegistryService.getAllRealModules()));
    };
    const unsubReg = m2AuthoritativeModuleRegistryService.subscribe(refreshModules);
    const unsubVis = m2VisibilityEngine.subscribe(refreshModules);
    return () => {
      unsubReg();
      unsubVis();
    };
  }, []);

  const getModuleIcon = (iconName: string) => {
    switch (iconName) {
      case 'LayoutDashboard':
        return <LayoutDashboard className="h-4 w-4 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />;
      case 'Terminal':
        return <Terminal className="h-4 w-4 text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]" />;
      case 'Sparkles':
        return <Sparkles className="h-4 w-4 text-purple-400 drop-shadow-[0_0_6px_rgba(168,85,247,0.6)]" />;
      case 'Code2':
        return <Code2 className="h-4 w-4 text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]" />;
      case 'Palette':
        return <Palette className="h-4 w-4 text-amber-400 drop-shadow-[0_0_6px_rgba(245,158,11,0.6)]" />;
      case 'Eye':
        return <Eye className="h-4 w-4 text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.6)]" />;
      case 'RefreshCw':
        return <RefreshCw className="h-4 w-4 text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.6)]" />;
      case 'Activity':
        return <Activity className="h-4 w-4 text-rose-400 drop-shadow-[0_0_6px_rgba(244,63,94,0.6)]" />;
      case 'Radio':
        return <Radio className="h-4 w-4 text-indigo-400 drop-shadow-[0_0_6px_rgba(99,102,241,0.6)]" />;
      case 'Boxes':
        return <Boxes className="h-4 w-4 text-teal-400 drop-shadow-[0_0_6px_rgba(45,212,191,0.6)]" />;
      case 'Package':
        return <Package className="h-4 w-4 text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]" />;
      case 'Database':
        return <Database className="h-4 w-4 text-amber-400 drop-shadow-[0_0_6px_rgba(245,158,11,0.6)]" />;
      case 'ShieldCheck':
        return <ShieldCheck className="h-4 w-4 text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.6)]" />;
      case 'Satellite':
        return <Satellite className="h-4 w-4 text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]" />;
      case 'ShieldAlert':
        return <ShieldAlert className="h-4 w-4 text-rose-400 drop-shadow-[0_0_6px_rgba(244,63,94,0.6)]" />;
      case 'TrendingUp':
        return <TrendingUp className="h-4 w-4 text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.6)]" />;
      case 'Wrench':
        return <Wrench className="h-4 w-4 text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.8)]" />;
      case 'Globe':
        return <Globe className="h-4 w-4 text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.8)]" />;
      case 'Music':
        return <Music className="h-4 w-4 text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.8)]" />;
      case 'Users':
        return <Users className="h-4 w-4 text-blue-400 drop-shadow-[0_0_6px_rgba(59,130,246,0.8)]" />;
      case 'Bot':
        return <Bot className="h-4 w-4 text-purple-400 drop-shadow-[0_0_6px_rgba(168,85,247,0.8)]" />;
      case 'Layers':
        return <Layers className="h-4 w-4 text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.8)]" />;
      case 'Archive':
        return <Archive className="h-4 w-4 text-amber-400 drop-shadow-[0_0_6px_rgba(245,158,11,0.8)]" />;
      case 'AlertTriangle':
        return <AlertTriangle className="h-4 w-4 text-rose-400 drop-shadow-[0_0_6px_rgba(244,63,94,0.8)]" />;
      case 'Cpu':
        return <Cpu className="h-4 w-4 text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.8)]" />;
      case 'BookOpen':
        return <BookOpen className="h-4 w-4 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />;
      case 'Brain':
        return <Brain className="h-4 w-4 text-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]" />;
      case 'Workflow':
        return <Workflow className="h-4 w-4 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />;
      case 'Network':
        return <Network className="h-4 w-4 text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" />;
      case 'Share2':
        return <Share2 className="h-4 w-4 text-blue-400 drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]" />;
      case 'GraduationCap':
        return <GraduationCap className="h-4 w-4 text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.8)]" />;
      case 'Key':
        return <Key className="h-4 w-4 text-teal-400 drop-shadow-[0_0_8px_rgba(45,212,191,0.8)]" />;
      case 'Sliders':
        return <Sliders className="h-4 w-4 text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.8)]" />;
      default:
        return <Boxes className="h-4 w-4 text-cyan-400" />;
    }
  };

  const isTabMatching = (active: string, target: string, moduleId?: string) => {
    if (active === target) return true;
    const c = active.toLowerCase();
    const t = target.toLowerCase();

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
    if (t === 'm2-trading' && (c === 'trading' || c === 'trade' || c === 'ai-trading' || c === 'academy' || c === 'mod-m2-trading')) return true;
    if (t === 'm2-device-repair' && (c === 'device-repair' || c === 'repair' || c === 'mod-device-repair' || c === 'm2-repair')) return true;
    if (t === 'health-check' && (c === 'm2-health' || c === 'health' || c === 'system-health')) return true;
    if (t === 'm2-media' && (c === 'media' || c === 'm2media' || c === 'audio-player' || c === 'media-player' || c === 'quran' || c === 'mod-m2-media')) return true;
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
    if (t === 'crashed-centre' && (c === 'crashed-center' || c === 'crash-centre' || c === 'm2-crashed-centre' || c === 'mod-crashed-centre')) return true;
    if (t === 'm2-knowledge' && (c === 'knowledge' || c === 'mod-m2-knowledge')) return true;
    if (t === 'academy' && (c === 'm2-academy' || c === 'mod-m2-academy')) return true;
    if (t === 'verification' && (c === 'm2-verify' || c === 'verify' || c === 'mod-m2-verify')) return true;
    if (t === 'app-identity' && (c === 'identity' || c === 'm2-app-identity' || c === 'mod-m2-app-identity')) return true;
    if (t === 'm2-social-media' && (c === 'social' || c === 'm2-social' || c === 'social-media' || c === 'mod-m2-social-media')) return true;
    if (t === 'm2-neural-intelligence' && (c === 'nie' || c === 'neural-intelligence' || c === 'm2-nie' || c === 'mod-m2-nie')) return true;
    if (t === 'm2-workflow-engine' && (c === 'workflow' || c === 'workflow-engine' || c === 'mod-m2-workflow')) return true;
    if (t === 'm2-dev-engine' && (c === 'dev-engine' || c === 'developer-engine' || c === 'mod-m2-dev-engine')) return true;
    if (t === 'universal-api' && (c === 'api-discovery' || c === 'universal-api-discovery' || c === 'mod-m2-universal-api')) return true;
    if (t === 'universal-package' && (c === '23' || c === 'packages' || c === 'universal-package-engine' || c === 'm2pkg')) return true;
    if (moduleId && c === moduleId.toLowerCase()) return true;
    return false;
  };

  const mainNavItems = [
    { id: 'live-module-registry', label: 'Live Module Registry', icon: Boxes, badge: 'NAV-004' },
    { id: 'apps', label: 'Application Lifecycle', icon: AppWindow, badge: 'Multi-Target' },
    { id: 'ai-platform', label: 'Enterprise AI Platform', icon: Sparkles, badge: 'CMD-011' },
    { id: 'database', label: 'Database Manager', icon: Database, badge: 'CMD-007' },
    { id: 'build', label: 'Build & Deployment', icon: Hammer, badge: 'CMD-009' },
    { id: 'backup-recovery', label: 'Backup & Recovery', icon: RotateCcw, badge: 'CMD-012' },
    { id: 'version-mgmt', label: 'Version & Upgrades', icon: GitBranch, badge: 'CMD-013' },
    { id: 'global-hover-styles', label: 'Global Hover Styles', icon: MousePointer, badge: 'GLOBAL' },
  ];

  return (
    <aside className="w-64 shrink-0 border-r border-slate-800 bg-slate-950/95 flex flex-col justify-between py-4 px-3">
      <div className="space-y-4">
        {/* ALL REAL MODULES ENTRY HEADER */}
        <div className="px-1 space-y-1.5">
          <div className="flex items-center justify-between px-2 mb-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400">
              M2 Real Modules ({realModules.length})
            </span>
            <button
              onClick={() => setActiveTab('modules')}
              className="text-[9px] font-mono text-slate-400 hover:text-cyan-300 hover:underline cursor-pointer"
              title="View in Dashboard"
            >
              All Matrix →
            </button>
          </div>

          {/* DYNAMIC REGISTRY-DRIVEN REAL MODULES NAVIGATION */}
          <div className="space-y-1 max-h-[400px] overflow-y-auto pr-1">
            {(realModules || []).map((mod, idx) => {
              const seq = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;
              const isActive = isTabMatching(activeTab, mod.navigation.targetTab, mod.id);
              return (
                <button
                  key={mod.id}
                  onClick={() => setActiveTab(mod.navigation.targetTab)}
                  className={`nav-module w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/30 via-slate-900 to-indigo-500/30 text-white border-2 border-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.5)] font-black ring-2 ring-cyan-300/40'
                      : mod.id === 'MOD-DASH'
                      ? 'text-cyan-400 bg-slate-900/80 hover:bg-slate-900 hover:text-cyan-300 border border-cyan-500/40 font-bold'
                      : 'text-slate-300 bg-slate-900/80 hover:bg-slate-900 hover:text-cyan-300 border border-slate-800 font-semibold'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate min-w-0">
                    <span className="text-[10px] font-mono text-cyan-400 font-bold shrink-0">{seq}</span>
                    {getModuleIcon(mod.navigation.iconName)}
                    <span className="truncate">{mod.navigation.label}</span>
                  </div>
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded border font-bold shrink-0 ${
                      isActive
                        ? 'bg-cyan-950 text-cyan-200 border-cyan-400'
                        : mod.id === 'MOD-DASH'
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    {mod.navigation.badge || mod.id}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Enterprise Governance Navigation */}
        <div>
          <div className="px-3 mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <span>Enterprise Services</span>
            <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[9px] text-slate-400 border border-slate-800">
              Admin Only
            </span>
          </div>

          <nav className="nav-sections space-y-1">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  data-no-3d="true"
                  data-nav-type="section"
                  onClick={() => setActiveTab(item.id)}
                  className={`nav-section w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-all cursor-pointer ${
                    isActive
                      ? 'active bg-gradient-to-r from-cyan-500/30 via-blue-600/35 to-cyan-500/30 text-cyan-100 border-2 border-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.5)] font-black ring-2 ring-cyan-300/40'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent font-medium'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 ${isActive ? 'text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]' : 'text-slate-500'}`} />
                    <span className={isActive ? 'text-cyan-100 font-extrabold' : ''}>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                        isActive
                          ? 'bg-cyan-950 text-cyan-200 border-2 border-cyan-400 font-bold shadow-[0_0_8px_rgba(34,211,238,0.5)]'
                          : 'bg-slate-900 text-slate-500 border border-slate-800'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Foundation Modules Quick Access */}
        <div>
          <div className="px-3 mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <span>Foundation Modules</span>
            <span className="text-[10px] text-emerald-400 font-mono">{adminModules?.length || 0} Active</span>
          </div>

          <div className="nav-sections space-y-1 max-h-32 overflow-y-auto pr-1 text-xs">
            {(adminModules || []).map((mod) => (
              <button
                key={mod.id}
                data-no-3d="true"
                data-nav-type="subsection"
                onClick={() => setActiveTab('modules')}
                className="nav-subsection w-full flex items-center justify-between px-2.5 py-1.5 rounded text-[11px] text-slate-400 hover:bg-slate-900 hover:text-slate-200 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 truncate">
                  <span className="font-mono text-cyan-400 font-semibold text-[10px]">{mod.id}</span>
                  <span className="truncate text-slate-300">{mod.name}</span>
                </div>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer System Status Card */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs">
        <div className="flex items-center gap-2 text-slate-200 font-medium mb-1">
          <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
          <span>Platform Runtime</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Operational runtime active. Global Real Module Registration rule enforced.
        </p>
      </div>
    </aside>
  );
};
