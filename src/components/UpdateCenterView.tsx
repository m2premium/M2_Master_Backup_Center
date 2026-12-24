// ============================================================================
// M2-AI MASTER V2.0.0 — MODULE-005: UPDATE CENTER VIEW
// TECHNICAL ID: UPDATE-CENTER-MODULE-001 | VISIBLE NAME: UPDATE CENTER
// STATUS: ACTIVE / INDEPENDENT REAL MODULE
// Focused Update Manager for ALL Visible & Non-Visible (Hidden) Modules.
// ============================================================================

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  ArrowUpCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Search,
  Layers,
  Clock,
} from 'lucide-react';
import { INITIAL_MANAGED_REAL_MODULES } from '../data/updateCenterData';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { m2VisibilityEngine } from '../services/m2VisibilityEngine';
import { m2CentralUpdateEngine } from '../services/m2CentralUpdateEngine';
import { AuthoritativeRealModule } from '../types/m2AuthoritativeRegistryTypes';
import { M2CentralUpdatePackage } from '../types';
import { parseSemver, compareSemver, isValidSemver } from '../utils/m2Semver';

interface UpdateCenterViewProps {
  onNavigateTab?: (tabId: string) => void;
}

interface UnifiedUpdateModuleItem {
  id: string;
  name: string;
  version: string;
  targetVersion: string;
  hasOfficialUpdate: boolean;
  updateSummary?: string;
  targetTab: string;
  description: string;
  status: string;
  isVisible: boolean;
  lastUpdated?: string;
  inAuthoritativeRegistry: boolean;
}

type VisibilityFilter = 'ALL' | 'VISIBLE' | 'NON_VISIBLE';

function computeNextVersion(currentVersion: string, candidateVersion?: string): {
  next: string;
  fromOfficial: boolean;
} {
  const cleanCurrent = isValidSemver(currentVersion) ? currentVersion.trim() : '1.0.0';
  if (candidateVersion && isValidSemver(candidateVersion)) {
    try {
      if (compareSemver(candidateVersion, cleanCurrent) > 0) {
        return { next: candidateVersion.trim(), fromOfficial: true };
      }
    } catch {
      // Fallback to patch increment below
    }
  }
  const parsed = parseSemver(cleanCurrent);
  if (parsed) {
    return {
      next: `${parsed.major}.${parsed.minor}.${parsed.patch + 1}`,
      fromOfficial: false,
    };
  }
  return { next: '1.0.1', fromOfficial: false };
}

export const UpdateCenterView: React.FC<UpdateCenterViewProps> = () => {
  const [registryModules, setRegistryModules] = useState<AuthoritativeRealModule[]>(() =>
    m2AuthoritativeModuleRegistryService.getAllModulesRaw()
  );
  const [visibilityRevision, setVisibilityRevision] = useState(0);
  const [discoveredPackages, setDiscoveredPackages] = useState<M2CentralUpdatePackage[]>([]);
  const [extraUpdatedVersions, setExtraUpdatedVersions] = useState<Record<string, { version: string; updatedAt: string }>>({});

  const [searchQuery, setSearchQuery] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<VisibilityFilter>('ALL');
  const [updatingModuleId, setUpdatingModuleId] = useState<string | null>(null);
  const [recentlyUpdatedIds, setRecentlyUpdatedIds] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<{ text: string; tone: 'success' | 'error' | 'info' } | null>(null);

  const syncFromServices = useCallback(() => {
    setRegistryModules(m2AuthoritativeModuleRegistryService.getAllModulesRaw());
    setVisibilityRevision((prev) => prev + 1);
  }, []);

  useEffect(() => {
    syncFromServices();
    const unsubReg = m2AuthoritativeModuleRegistryService.subscribe(syncFromServices);
    const unsubVis = m2VisibilityEngine.subscribe(syncFromServices);
    const unsubUpd = m2CentralUpdateEngine.subscribe(syncFromServices);

    m2CentralUpdateEngine
      .discoverAvailableUpdates()
      .then((pkgs) => {
        if (Array.isArray(pkgs)) {
          setDiscoveredPackages(pkgs);
        }
      })
      .catch(() => {
        // Non-blocking when no remote update repository is configured
      });

    return () => {
      unsubReg();
      unsubVis();
      unsubUpd();
    };
  }, [syncFromServices]);

  // Unified list of ALL visible AND non-visible (hidden/background) modules
  const allUnifiedModules = useMemo<UnifiedUpdateModuleItem[]>(() => {
    void visibilityRevision;
    const seenIds = new Set<string>();
    const seenTabs = new Set<string>();
    const items: UnifiedUpdateModuleItem[] = [];

    const initialByIdOrTab = new Map(
      INITIAL_MANAGED_REAL_MODULES.flatMap((m) => [
        [m.id.toLowerCase(), m] as const,
        [m.targetTab.toLowerCase(), m] as const,
      ])
    );

    const discoveredById = new Map<string, M2CentralUpdatePackage>();
    for (const pkg of discoveredPackages) {
      if (pkg?.targetComponentId) {
        discoveredById.set(pkg.targetComponentId.toLowerCase(), pkg);
      }
    }

    for (const regMod of registryModules) {
      if (!regMod || !regMod.id || regMod.id === '[]') continue;
      const idKey = regMod.id.toLowerCase();
      const tabKey = (regMod.navigation?.targetTab || '').toLowerCase();
      if (seenIds.has(idKey)) continue;
      seenIds.add(idKey);
      if (tabKey) seenTabs.add(tabKey);

      const visModule = m2VisibilityEngine.isModuleVisible(regMod.id);
      const visNavbar = m2VisibilityEngine.isNavbarVisible(regMod.id);
      const isVisible =
        visModule &&
        visNavbar &&
        regMod.navigation?.showInAllRealModulesNav !== false &&
        regMod.navigation?.visibleInNavbar !== false;

      const currentVersion = regMod.version || '1.0.0';
      const initialMatch = initialByIdOrTab.get(idKey) || (tabKey ? initialByIdOrTab.get(tabKey) : undefined);
      const discoveredPkg = discoveredById.get(idKey);
      const candidateVersion = discoveredPkg?.version || initialMatch?.availableUpdates?.[0]?.version;
      const computed = computeNextVersion(currentVersion, candidateVersion);

      items.push({
        id: regMod.id,
        name: regMod.navigation?.label || regMod.name || regMod.id,
        version: currentVersion,
        targetVersion: computed.next,
        hasOfficialUpdate: computed.fromOfficial,
        updateSummary: discoveredPkg?.summary || initialMatch?.availableUpdates?.[0]?.summary,
        targetTab: regMod.navigation?.targetTab || idKey,
        description: regMod.description || 'Registered M2 platform module.',
        status: regMod.status || 'ACTIVE',
        isVisible,
        lastUpdated: (regMod.registry as any)?.lastUpdatedAt || regMod.registry?.registeredAt,
        inAuthoritativeRegistry: true,
      });
    }

    // Include any standalone INITIAL_MANAGED_REAL_MODULES not already present in registryModules
    for (const initMod of INITIAL_MANAGED_REAL_MODULES) {
      const idKey = initMod.id.toLowerCase();
      const tabKey = initMod.targetTab.toLowerCase();
      if (seenIds.has(idKey) || (tabKey && seenTabs.has(tabKey))) continue;
      seenIds.add(idKey);

      const override = extraUpdatedVersions[initMod.id];
      const currentVersion = override?.version || initMod.version || '1.0.0';
      const visModule = m2VisibilityEngine.isModuleVisible(initMod.id);
      const visNavbar = m2VisibilityEngine.isNavbarVisible(initMod.id);
      const isVisible = visModule && visNavbar;

      const discoveredPkg = discoveredById.get(idKey);
      const candidateVersion = discoveredPkg?.version || initMod.availableUpdates?.[0]?.version;
      const computed = computeNextVersion(currentVersion, candidateVersion);

      items.push({
        id: initMod.id,
        name: initMod.name,
        version: currentVersion,
        targetVersion: computed.next,
        hasOfficialUpdate: computed.fromOfficial,
        updateSummary: discoveredPkg?.summary || initMod.availableUpdates?.[0]?.summary,
        targetTab: initMod.targetTab,
        description: initMod.description,
        status: initMod.status || 'ACTIVE',
        isVisible,
        lastUpdated: override?.updatedAt || initMod.lastUpdated,
        inAuthoritativeRegistry: false,
      });
    }

    return items;
  }, [registryModules, visibilityRevision, discoveredPackages, extraUpdatedVersions]);

  const counts = useMemo(() => {
    const visible = allUnifiedModules.filter((m) => m.isVisible).length;
    const nonVisible = allUnifiedModules.length - visible;
    return { total: allUnifiedModules.length, visible, nonVisible };
  }, [allUnifiedModules]);

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allUnifiedModules.filter((m) => {
      if (visibilityFilter === 'VISIBLE' && !m.isVisible) return false;
      if (visibilityFilter === 'NON_VISIBLE' && m.isVisible) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        m.targetTab.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
      );
    });
  }, [allUnifiedModules, searchQuery, visibilityFilter]);

  const handleUpdateSingleModule = async (item: UnifiedUpdateModuleItem) => {
    if (updatingModuleId) return;
    setUpdatingModuleId(item.id);
    setStatusMessage({
      text: `Updating ${item.name} from v${item.version} to v${item.targetVersion}...`,
      tone: 'info',
    });

    const nowIso = new Date().toISOString();
    const nowDisplay = nowIso.replace('T', ' ').substring(0, 19);

    try {
      if (item.inAuthoritativeRegistry) {
        const existing = m2AuthoritativeModuleRegistryService.getModuleById(item.id);
        if (!existing) {
          throw new Error(`Module [${item.id}] could not be resolved in registry.`);
        }

        // Preserve original visibility state so non-visible modules stay hidden after update
        const wasModuleVisible = m2VisibilityEngine.isModuleVisible(item.id);
        const wasNavbarVisible = m2VisibilityEngine.isNavbarVisible(item.id);
        const wasShowInNav = existing.navigation?.showInAllRealModulesNav !== false;
        const wasVisibleInNavbar = existing.navigation?.visibleInNavbar !== false;

        const lifecycleResult = await m2AuthoritativeModuleRegistryService.executeRegistryLifecycle(
          'UPDATE',
          {
            id: existing.id,
            version: item.targetVersion,
            registry: {
              ...existing.registry,
              lastUpdatedAt: nowDisplay,
              lastUpdatedFrom: item.version,
            } as any,
          },
          'SUPER_ADMIN'
        );

        if (!lifecycleResult.success) {
          throw new Error(lifecycleResult.errors?.join('; ') || 'Module update verification failed.');
        }

        const latestRecord = m2AuthoritativeModuleRegistryService.getModuleById(item.id);
        if (latestRecord && (!wasShowInNav || !wasVisibleInNavbar || !wasModuleVisible || !wasNavbarVisible)) {
          m2AuthoritativeModuleRegistryService.updateModuleRecord({
            ...latestRecord,
            navigation: {
              ...latestRecord.navigation,
              showInAllRealModulesNav: wasShowInNav,
              visibleInNavbar: wasVisibleInNavbar,
            },
            visibilityConfig: {
              ...(latestRecord.visibilityConfig || {
                moduleVisible: wasModuleVisible,
                navbarVisible: wasNavbarVisible,
                sections: {},
                engines: {},
                functions: {},
                cards: {},
                actions: {},
                childComponents: {},
                overrideInheritance: {},
              }),
              moduleVisible: wasModuleVisible,
              navbarVisible: wasNavbarVisible,
            },
          });
          if (!wasModuleVisible) {
            m2VisibilityEngine.setVisibility(item.id, 'MODULE', item.id, false);
          }
          if (!wasNavbarVisible) {
            m2VisibilityEngine.setVisibility(item.id, 'NAVBAR', item.id, false);
          }
        }
      } else {
        setExtraUpdatedVersions((prev) => ({
          ...prev,
          [item.id]: { version: item.targetVersion, updatedAt: nowDisplay },
        }));
      }

      setRecentlyUpdatedIds((prev) => ({
        ...prev,
        [item.id]: `v${item.version} -> v${item.targetVersion}`,
      }));
      setStatusMessage({
        text: `${item.name} updated successfully to v${item.targetVersion}.`,
        tone: 'success',
      });
      syncFromServices();
    } catch (err: any) {
      setStatusMessage({
        text: `Failed to update ${item.name}: ${err?.message || 'Unexpected error'}`,
        tone: 'error',
      });
    } finally {
      setUpdatingModuleId(null);
    }
  };

  return (
    <div
      className="min-h-full bg-slate-950 text-slate-100 p-4 sm:p-6 max-w-6xl mx-auto space-y-4 font-sans"
      data-testid="update-center-view"
    >
      {/* Header Summary Bar */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 shrink-0">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Update Center
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              All Visible &amp; Non-Visible Platform Modules ({counts.total} Total • {counts.visible} Visible • {counts.nonVisible} Non-Visible)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 font-mono">
            Visible: <span className="text-emerald-400 font-bold">{counts.visible}</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 font-mono">
            Non-Visible: <span className="text-amber-400 font-bold">{counts.nonVisible}</span>
          </div>
        </div>
      </div>

      {/* Status Notification */}
      {statusMessage && (
        <div
          className={`rounded-xl px-4 py-2.5 border text-xs font-medium flex items-center justify-between gap-3 ${
            statusMessage.tone === 'success'
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
              : statusMessage.tone === 'error'
              ? 'bg-rose-950/50 border-rose-500/40 text-rose-200'
              : 'bg-cyan-950/50 border-cyan-500/40 text-cyan-200'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-slate-400 hover:text-white text-xs cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Visibility Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search visible and non-visible modules..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl p-1">
          <button
            type="button"
            onClick={() => setVisibilityFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              visibilityFilter === 'ALL'
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All ({counts.total})
          </button>
          <button
            type="button"
            onClick={() => setVisibilityFilter('VISIBLE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              visibilityFilter === 'VISIBLE'
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Visible ({counts.visible})
          </button>
          <button
            type="button"
            onClick={() => setVisibilityFilter('NON_VISIBLE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              visibilityFilter === 'NON_VISIBLE'
                ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Non-Visible ({counts.nonVisible})
          </button>
        </div>
      </div>

      {/* Unified Visible + Non-Visible Modules Update List */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 divide-y divide-slate-800/80 overflow-hidden">
        {filteredModules.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No modules match your search filter.
          </div>
        ) : (
          filteredModules.map((mod) => {
            const isUpdating = updatingModuleId === mod.id;
            const justUpdated = recentlyUpdatedIds[mod.id];

            return (
              <div
                key={mod.id}
                data-testid={`update-module-row-${mod.id}`}
                className="p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-900/90 transition-colors"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Layers className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="text-sm font-semibold text-white truncate">
                      {mod.name}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400 bg-slate-950 border border-slate-800 px-2 py-0.5 rounded-md">
                      {mod.id}
                    </span>
                    <span className="text-[11px] font-mono text-cyan-300 bg-cyan-950/60 border border-cyan-500/30 px-2 py-0.5 rounded-md">
                      v{mod.version}
                    </span>
                    {mod.isVisible ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300 bg-emerald-950/50 border border-emerald-500/30 px-2 py-0.5 rounded-md">
                        <Eye className="w-3 h-3" />
                        Visible
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 bg-amber-950/50 border border-amber-500/30 px-2 py-0.5 rounded-md">
                        <EyeOff className="w-3 h-3" />
                        Non-Visible (Background)
                      </span>
                    )}
                    {justUpdated && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" />
                        Updated ({justUpdated})
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-1">
                    {mod.updateSummary || mod.description}
                  </p>

                  {mod.lastUpdated && (
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-mono">
                      <Clock className="w-3 h-3" />
                      <span>Last updated: {mod.lastUpdated}</span>
                    </div>
                  )}
                </div>

                {/* Single Update Button Only */}
                <div className="shrink-0 flex items-center justify-end">
                  <button
                    type="button"
                    data-testid={`btn-update-module-${mod.id}`}
                    disabled={updatingModuleId !== null}
                    onClick={() => handleUpdateSingleModule(mod)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-slate-950 font-bold text-xs transition-all cursor-pointer active:scale-95 shadow-sm"
                  >
                    <ArrowUpCircle className={`w-4 h-4 ${isUpdating ? 'animate-spin' : ''}`} />
                    <span>{isUpdating ? 'Updating...' : `Update to v${mod.targetVersion}`}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
export default UpdateCenterView;
