// src/components/common/M2UnifiedRegistryStatusBar.tsx
// M2-UMR-UNIFIED-DATA-ARCHITECTURE-001
// Live Authoritative Registry Telemetry, Counts, Sync Freshness & Shared Inventory Strip
// Consumes m2AuthoritativeModuleRegistryService as single authoritative source of truth.

import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Database,
  Layers,
  RefreshCw,
} from 'lucide-react';
import { m2AuthoritativeModuleRegistryService } from '../../services/m2AuthoritativeModuleRegistryService';
import type {
  Part1InternalAppProjection,
  Part2UniversalAppProjection,
  UnifiedSyncHealthStatus,
  UniversalApplicationCounts,
} from '../../types/m2AuthoritativeRegistryTypes';

interface M2UnifiedRegistryStatusBarProps {
  group: 'PART_1' | 'PART_2';
  moduleId: string;
  moduleTitle: string;
  onSelectAppId?: (appId: string) => void;
  selectedAppId?: string | null;
  compact?: boolean;
}

export const M2UnifiedRegistryStatusBar: React.FC<M2UnifiedRegistryStatusBarProps> = ({
  group,
  moduleId,
  moduleTitle,
  onSelectAppId,
  selectedAppId,
  compact = false,
}) => {
  const [counts, setCounts] = useState<UniversalApplicationCounts>(() =>
    m2AuthoritativeModuleRegistryService.getApplicationCounts(group)
  );
  const [syncHealth, setSyncHealth] = useState<UnifiedSyncHealthStatus>(() =>
    m2AuthoritativeModuleRegistryService.getSyncHealthStatus()
  );
  const [apps, setApps] = useState<
    Array<Part1InternalAppProjection | Part2UniversalAppProjection>
  >(() =>
    group === 'PART_1'
      ? m2AuthoritativeModuleRegistryService.getPart1InternalApps()
      : m2AuthoritativeModuleRegistryService.getPart2UniversalApps()
  );
  const [expandedInventory, setExpandedInventory] = useState(false);

  const refreshFromAuthoritativeRegistry = () => {
    setCounts(m2AuthoritativeModuleRegistryService.getApplicationCounts(group));
    setSyncHealth(m2AuthoritativeModuleRegistryService.getSyncHealthStatus());
    setApps(
      group === 'PART_1'
        ? m2AuthoritativeModuleRegistryService.getPart1InternalApps()
        : m2AuthoritativeModuleRegistryService.getPart2UniversalApps()
    );
  };

  useEffect(() => {
    refreshFromAuthoritativeRegistry();
    return m2AuthoritativeModuleRegistryService.subscribe(refreshFromAuthoritativeRegistry);
  }, [group]);

  const handleReconcileNow = () => {
    m2AuthoritativeModuleRegistryService.runReconciliation('FULL_RECONCILIATION');
    refreshFromAuthoritativeRegistry();
  };

  const checkpoint = syncHealth.moduleCheckpoints[moduleId];
  const lastSyncFormatted = checkpoint?.lastSyncedAt
    ? new Date(checkpoint.lastSyncedAt).toLocaleTimeString()
    : syncHealth.lastSyncedAt
    ? new Date(syncHealth.lastSyncedAt).toLocaleTimeString()
    : 'Now';

  return (
    <div
      data-unified-group={group}
      data-unified-module={moduleId}
      className="rounded-xl border border-amber-500/20 bg-slate-950/85 px-4 py-3 text-slate-200 shadow-sm backdrop-blur-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left Identity & Sync Health */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-300">
            <Database className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide text-amber-200">
              <span>
                {group === 'PART_1'
                  ? 'PART 1 • INTERNAL DEVELOPMENT GROUP'
                  : 'PART 2 • UNIVERSAL OPERATIONS GROUP'}
              </span>
              <span className="text-slate-500">/</span>
              <span className="text-slate-300">{moduleTitle}</span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1">
                {syncHealth.health === 'HEALTHY' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : syncHealth.health === 'RECONCILING' ? (
                  <Activity className="h-3.5 w-3.5 text-cyan-400" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                )}
                <span>Sync: {syncHealth.health}</span>
              </span>
              <span>Last Sync: {lastSyncFormatted}</span>
              <span>
                Outbox Delivered: {syncHealth.deliveredOutboxCount}
                {syncHealth.pendingOutboxCount > 0 ? ` (${syncHealth.pendingOutboxCount} pending)` : ''}
              </span>
              {syncHealth.autoHealedCount > 0 && (
                <span className="text-emerald-400">Auto-Healed: {syncHealth.autoHealedCount}</span>
              )}
            </div>
          </div>
        </div>

        {/* Right Canonical Counters (Computed by Universal Application Count Engine) */}
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          {group === 'PART_1' ? (
            <>
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1">
                <span className="text-slate-400">Internal Apps: </span>
                <span className="font-mono font-bold text-amber-300" data-count-key="totalInternal">
                  {counts.totalInternal}
                </span>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1">
                <span className="text-slate-400">Under Dev: </span>
                <span className="font-mono font-semibold text-cyan-300">
                  {counts.totalUnderDevelopment}
                </span>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1">
                <span className="text-slate-400">Preview: </span>
                <span className="font-mono font-semibold text-indigo-300">
                  {counts.totalPreview}
                </span>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1">
                <span className="text-slate-400">Finalized: </span>
                <span className="font-mono font-semibold text-emerald-300">
                  {counts.totalFinalized}
                </span>
              </div>
              {!compact && (
                <div className="rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1">
                  <span className="text-slate-400">Errors: </span>
                  <span className="font-mono font-semibold text-rose-300">
                    {counts.totalWithErrors}
                  </span>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1">
                <span className="text-slate-400">Total Registered: </span>
                <span className="font-mono font-bold text-amber-300" data-count-key="totalRegistered">
                  {counts.totalRegistered}
                </span>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1">
                <span className="text-slate-400">Internal: </span>
                <span className="font-mono font-semibold text-cyan-300" data-count-key="totalInternal">
                  {counts.totalInternal}
                </span>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1">
                <span className="text-slate-400">External: </span>
                <span className="font-mono font-semibold text-violet-300" data-count-key="totalExternal">
                  {counts.totalExternal}
                </span>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1">
                <span className="text-slate-400">Online: </span>
                <span className="font-mono font-semibold text-emerald-300">{counts.totalOnline}</span>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1">
                <span className="text-slate-400">Offline: </span>
                <span className="font-mono font-semibold text-slate-300">{counts.totalOffline}</span>
              </div>
              {!compact && (
                <div className="rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1">
                  <span className="text-slate-400">Connected/Disc: </span>
                  <span className="font-mono font-semibold text-slate-200">
                    {counts.totalConnected}/{counts.totalDisconnected}
                  </span>
                </div>
              )}
            </>
          )}

          <button
            type="button"
            onClick={handleReconcileNow}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 transition hover:bg-amber-500/20"
            title="Run full registry reconciliation & verify consistency"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Reconcile</span>
          </button>

          <button
            type="button"
            onClick={() => setExpandedInventory((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-slate-500"
          >
            <Layers className="h-3 w-3 text-cyan-400" />
            <span>Registry ({apps.length})</span>
            {expandedInventory ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </button>
        </div>
      </div>

      {/* Shared Authoritative Application Inventory Table */}
      {expandedInventory && (
        <div className="mt-3 border-t border-slate-800 pt-3">
          <div className="mb-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>
              Authoritative Shared Inventory — Scope:{' '}
              <strong className="text-slate-200">
                {group === 'PART_1' ? 'INTERNAL ONLY (Strict Boundary)' : 'INTERNAL + EXTERNAL'}
              </strong>
            </span>
            <span className="font-mono">Freshness: {syncHealth.dataFreshnessMs}ms</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {apps.map((app) => {
              const isSelected = selectedAppId === app.appId;
              const op = 'operationalState' in app ? app.operationalState : undefined;
              return (
                <div
                  key={app.appId}
                  onClick={() => onSelectAppId?.(app.appId)}
                  className={`rounded-lg border p-2.5 text-xs transition ${
                    onSelectAppId ? 'cursor-pointer' : ''
                  } ${
                    isSelected
                      ? 'border-amber-400/60 bg-amber-500/10'
                      : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-slate-100">{app.appName}</div>
                      <div className="truncate font-mono text-[10px] text-slate-400">
                        {app.appId} • v{app.currentVersion}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                        app.applicationOrigin === 'INTERNAL'
                          ? 'bg-cyan-500/15 text-cyan-300'
                          : 'bg-violet-500/15 text-violet-300'
                      }`}
                    >
                      {app.applicationOrigin}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                    <span>Dev: {app.developmentStatus}</span>
                    <span>•</span>
                    <span>Preview: {app.previewStatus}</span>
                    <span>•</span>
                    <span>Final: {app.finalizationStatus}</span>
                    {op && (
                      <>
                        <span>•</span>
                        <span
                          className={
                            op.healthStatus === 'ONLINE'
                              ? 'text-emerald-400'
                              : op.healthStatus === 'ERROR' || op.healthStatus === 'REVOKED'
                              ? 'text-rose-400'
                              : 'text-slate-400'
                          }
                        >
                          {op.healthStatus}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
