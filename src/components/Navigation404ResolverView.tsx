import React, { useState, useMemo, useEffect } from 'react';
import {
  Compass,
  ArrowRight,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  Home,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { RegistryEntry, AdminModule } from '../types';
import { resolveComponentPath } from '../utils/m2PackageRegistryResolver';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { m2VisibilityEngine } from '../services/m2VisibilityEngine';

interface Navigation404ResolverViewProps {
  unmatchedTab: string;
  onNavigateToTab: (tab: string) => void;
  registryEntries?: RegistryEntry[];
  adminModules?: AdminModule[];
  lastValidStage?: string;
}

export const Navigation404ResolverView: React.FC<Navigation404ResolverViewProps> = ({
  unmatchedTab,
  onNavigateToTab,
  registryEntries = [],
  adminModules = [],
  lastValidStage = 'dashboard',
}) => {
  const [searchQuery, setSearchQuery] = useState(unmatchedTab);
  const [countdown, setCountdown] = useState<number>(3);
  const [isAutoRecovering, setIsAutoRecovering] = useState<boolean>(true);

  // Auto-resolve unmatched tab
  const resolvedDirect = useMemo(() => {
    return resolveComponentPath(unmatchedTab);
  }, [unmatchedTab]);

  const targetRecoveryStage = useMemo(() => {
    if (lastValidStage && lastValidStage !== unmatchedTab && lastValidStage !== '404') {
      return lastValidStage;
    }
    if (resolvedDirect?.targetTab && resolvedDirect.targetTab !== unmatchedTab) {
      return resolvedDirect.targetTab;
    }
    return 'dashboard';
  }, [lastValidStage, unmatchedTab, resolvedDirect]);

  // Automated return to valid stage countdown
  useEffect(() => {
    if (!isAutoRecovering) return;
    if (countdown <= 0) {
      onNavigateToTab(targetRecoveryStage);
      return;
    }
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown, isAutoRecovering, onNavigateToTab, targetRecoveryStage]);

  // Suggested matching modules and registry entries
  const suggestedMatches = useMemo(() => {
    const query = (searchQuery || unmatchedTab || '').toLowerCase();
    const results: Array<{
      id: string;
      name: string;
      category: string;
      targetTab: string;
      confidence: number;
    }> = [];

    // Check Authoritative Real Modules first (only visible foreground modules)
    const realModules = m2AuthoritativeModuleRegistryService
      .getAllRealModules()
      .filter(
        (m) =>
          m.navigation?.visibleInNavbar !== false &&
          m2VisibilityEngine.isModuleVisible(m.id) &&
          m2VisibilityEngine.isNavbarVisible(m.id)
      );
    realModules.forEach((m) => {
      if (!m || !m.id || m.id === '[]') return;
      const modId = (m.id || '').toLowerCase();
      const modName = (m.name || '').toLowerCase();
      const target = (m.navigation?.targetTab || '').toLowerCase();
      const matchScore =
        (modId.includes(query) ? 3 : 0) +
        (modName.includes(query) ? 2 : 0) +
        (target.includes(query) ? 3 : 0);
      if (matchScore > 0 || query === '') {
        results.push({
          id: m.id,
          name: m.name,
          category: 'Real Module',
          targetTab: m.navigation?.targetTab || 'dashboard',
          confidence: matchScore + 1,
        });
      }
    });

    // Check modules
    (adminModules || []).forEach((mod) => {
      if (!mod || !mod.id || mod.id === '[]') return;
      const modId = (mod.id || '').toLowerCase();
      const modName = (mod.name || '').toLowerCase();
      const modCode = (mod.code || '').toLowerCase();
      const matchScore =
        (modId.includes(query) ? 3 : 0) +
        (modName.includes(query) ? 2 : 0) +
        (modCode.includes(query) ? 2 : 0);
      if (matchScore > 0 || query === '') {
        const resolved = resolveComponentPath(mod.id);
        if (!results.some((r) => r.id === mod.id)) {
          results.push({
            id: mod.id,
            name: mod.name,
            category: 'Live Module',
            targetTab: resolved.targetTab,
            confidence: matchScore,
          });
        }
      }
    });

    // Check registry entries
    (registryEntries || []).forEach((entry) => {
      if (!entry || !entry.componentId) return;
      const compId = (entry.componentId || '').toLowerCase();
      const compName = (entry.componentName || '').toLowerCase();
      const matchScore =
        (compId.includes(query) ? 3 : 0) +
        (compName.includes(query) ? 2 : 0);
      if (matchScore > 0 && !results.some((r) => r.id === entry.componentId)) {
        const resolved = resolveComponentPath(entry.componentId);
        results.push({
          id: entry.componentId,
          name: entry.componentName,
          category: 'Global Registry',
          targetTab: resolved.targetTab,
          confidence: matchScore,
        });
      }
    });

    return results.sort((a, b) => b.confidence - a.confidence).slice(0, 6);
  }, [searchQuery, unmatchedTab, adminModules, registryEntries]);

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6">
      {/* 404 Header Banner */}
      <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-mono font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> ROUTE NOT FOUND (404)
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-bold">
                AUTO-RESOLVER ACTIVE
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Navigation Path Resolver
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Navigation path <code className="px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 font-mono text-xs border border-slate-800 font-bold">"{unmatchedTab}"</code> not found or interrupted.
            </p>
            {isAutoRecovering && (
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-300 bg-cyan-950/80 border border-cyan-500/40 px-3 py-1.5 rounded-lg w-fit">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                <span>Dawowa stage dinshi a cikin dakika: <strong>{countdown}s</strong> ({targetRecoveryStage})</span>
                <button
                  type="button"
                  onClick={() => setIsAutoRecovering(false)}
                  className="ml-2 text-slate-400 hover:text-white underline cursor-pointer"
                >
                  Dakata (Pause)
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              onClick={() => onNavigateToTab(targetRecoveryStage)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 text-xs font-mono font-black flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all cursor-pointer"
              title="Komawa stage dinshi nan take"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Dawowa Stage Dinshi ({targetRecoveryStage})</span>
            </button>
            <button
              onClick={() => onNavigateToTab('dashboard')}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-indigo-400" />
              <span>Dashboard</span>
            </button>
          </div>
        </div>
      </div>

      {/* Recommended Auto-Resolved Route Card */}
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950/40 border border-indigo-500/40 rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wide">
              Authoritative Canonical Resolution
            </h2>
          </div>
          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-mono flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> 100% Match
          </span>
        </div>

        <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-sm font-extrabold text-indigo-200">{resolvedDirect.componentName}</div>
              <div className="text-xs text-slate-400 font-mono mt-0.5">
                Canonical Nav Path: <span className="text-cyan-300 font-semibold">{resolvedDirect.canonicalNavPath}</span>
              </div>
              <div className="text-xs text-slate-500 mt-1">{resolvedDirect.description}</div>
            </div>

            <button
              onClick={() => onNavigateToTab(resolvedDirect.targetTab)}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer shrink-0"
            >
              <span>Open Resolved Route ({resolvedDirect.targetTab})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Global Registry Path Search & Nearby Targets */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-400" />
              Global Registry Component Matcher
            </h3>
            <p className="text-xs text-slate-400">
              Search for any component, module, or package in the platform to navigate directly.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search component ID or name..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {suggestedMatches.map((item) => (
            <div
              key={item.id}
              className="bg-slate-950/70 border border-slate-800/80 hover:border-indigo-500/40 rounded-lg p-3.5 flex items-center justify-between gap-3 transition-all"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-indigo-300">{item.id}</span>
                  <span className="bg-slate-800 text-slate-400 text-[10px] font-mono px-1.5 py-0.5 rounded">
                    {item.category}
                  </span>
                </div>
                <div className="text-xs text-slate-200 font-semibold truncate">{item.name}</div>
                <div className="text-[10px] text-slate-400 font-mono">Tab: {item.targetTab}</div>
              </div>

              <button
                onClick={() => onNavigateToTab(item.targetTab)}
                className="px-3 py-1.5 rounded bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-xs font-semibold flex items-center gap-1 transition-all shrink-0 cursor-pointer"
              >
                <span>Go</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
