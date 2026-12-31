// src/components/common/M2TrackingEcosystemSyncPanel.tsx
// Compact unified reporting & synchronization strip mounted inside all 5 M2 tracking modules:
// Dashboard, Control Panel, Child Tracker, Global Communication, and Satellite.
// Derives 100% of counts and statuses from the single authoritative ecosystem snapshot.

import React, { useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Database,
  Globe,
  LayoutDashboard,
  MapPin,
  Radio,
  RefreshCw,
  Satellite,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { useM2TrackingEcosystem } from '../../hooks/useM2TrackingEcosystem';
import { M2TrackingEcosystemModuleId } from '../../services/m2TrackingEcosystemSync';

interface M2TrackingEcosystemSyncPanelProps {
  activeModule: M2TrackingEcosystemModuleId;
  onNavigateToTab?: (tab: string) => void;
  compact?: boolean;
}

const MODULE_ICONS: Record<M2TrackingEcosystemModuleId, React.ComponentType<{ className?: string }>> = {
  DASHBOARD: LayoutDashboard,
  CONTROL_PANEL: Sliders,
  CHILD_TRACKER: ShieldCheck,
  GLOBAL_COMMUNICATION: Radio,
  SATELLITE: Satellite,
};

export const M2TrackingEcosystemSyncPanel: React.FC<M2TrackingEcosystemSyncPanelProps> = ({
  activeModule,
  onNavigateToTab,
  compact = false,
}) => {
  const { snapshot, loading, error, connectedLive, refresh } = useM2TrackingEcosystem();
  const [showEvents, setShowEvents] = useState(false);

  const headlineStyle =
    snapshot.statusHeadline === 'LIVE CHILD APP VERIFIED'
      ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-200'
      : snapshot.statusHeadline === 'LIVE TELEMETRY PENDING'
      ? 'border-amber-500/40 bg-amber-950/50 text-amber-200'
      : 'border-cyan-500/35 bg-cyan-950/40 text-cyan-200';

  const kpis = [
    { label: 'Registered Apps', value: snapshot.registeredApps, tone: 'text-slate-100', border: 'border-cyan-400/55' },
    { label: 'Online Apps', value: snapshot.onlineApps, tone: snapshot.onlineApps > 0 ? 'text-emerald-300' : 'text-slate-400', border: 'border-emerald-400/55' },
    { label: 'Offline Apps', value: snapshot.offlineApps, tone: snapshot.offlineApps > 0 ? 'text-rose-300' : 'text-slate-400', border: 'border-rose-400/55' },
    { label: 'Healthy Apps', value: snapshot.healthyApps, tone: snapshot.healthyApps > 0 ? 'text-cyan-300' : 'text-slate-400', border: 'border-sky-400/55' },
    { label: 'Available GPS Locations', value: snapshot.availableGpsLocations, tone: snapshot.availableGpsLocations > 0 ? 'text-emerald-300' : 'text-slate-400', border: 'border-teal-400/55' },
    { label: 'Pending Pairings', value: snapshot.pendingPairings, tone: snapshot.pendingPairings > 0 ? 'text-amber-300' : 'text-slate-400', border: 'border-amber-400/55' },
  ];

  return (
    <section
      data-m2-ecosystem-panel="true"
      aria-label="M2 Unified Tracking Ecosystem Synchronization"
      className={`rounded-xl border-2 border-cyan-400/75 bg-slate-900/95 text-slate-100 shadow-lg shadow-cyan-950/25 ${
        compact ? 'p-3 space-y-2.5' : 'p-3.5 space-y-3'
      }`}
    >
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-cyan-500/40">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-cyan-400/60 bg-cyan-950/50 text-xs font-semibold text-cyan-200">
            <Activity className="w-3.5 h-3.5 shrink-0 text-cyan-300" />
            <span>M2 Unified Tracking Ecosystem</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-mono font-semibold ${headlineStyle}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                snapshot.statusHeadline === 'LIVE CHILD APP VERIFIED'
                  ? 'bg-emerald-400'
                  : snapshot.statusHeadline === 'LIVE TELEMETRY PENDING'
                  ? 'bg-amber-400'
                  : 'bg-cyan-400'
              }`}
            />
            <span>{snapshot.statusHeadline}</span>
          </span>
          <span className="px-2 py-0.5 rounded-md border border-slate-500/70 bg-slate-950/70 text-[11px] font-mono text-slate-200">
            Rev #{snapshot.revision}
          </span>
          <span
            className={`px-2 py-0.5 rounded-md border text-[11px] font-mono ${
              connectedLive
                ? 'border-emerald-400/60 bg-emerald-950/40 text-emerald-300'
                : 'border-slate-500/70 bg-slate-950/70 text-slate-300'
            }`}
          >
            {connectedLive ? 'Live Stream' : 'Polling'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowEvents((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-cyan-400/60 bg-slate-800/90 hover:bg-slate-800 hover:border-cyan-300 text-[11px] font-mono text-slate-100 cursor-pointer transition-colors"
          >
            <span>Events ({snapshot.recentEvents.length})</span>
            {showEvents ? (
              <ChevronUp className="w-3 h-3" />
            ) : (
              <ChevronDown className="w-3 h-3" />
            )}
          </button>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-cyan-400/75 bg-cyan-950/60 hover:bg-cyan-900/70 hover:border-cyan-200 text-[11px] font-mono text-cyan-200 cursor-pointer disabled:opacity-50 transition-colors"
            title="Refresh unified tracking state"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-amber-400/70 bg-amber-950/40 px-2.5 py-1.5 text-[11px] font-mono text-amber-200">
          Central sync unreachable ({error}). Showing last local authoritative snapshot.
        </div>
      )}

      {/* 6 Zero-Report Initial State KPI Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {kpis.map((item) => (
          <div
            key={item.label}
            data-m2-eco-tile="true"
            className={`rounded-lg border ${item.border} bg-slate-950/80 px-2.5 py-2`}
          >
            <div className="text-[10px] font-mono text-slate-300 truncate">
              {item.label}
            </div>
            <div className={`text-lg font-bold font-mono leading-tight mt-0.5 ${item.tone}`}>
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Secondary Truthful Operational Indicators */}
      <div className="flex flex-wrap items-center gap-1.5 py-2 border-y border-slate-600/60 text-[11px] font-mono text-slate-200">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-500/70 bg-slate-950/70">
          <MapPin className="w-3 h-3 text-cyan-400" />
          <span>{snapshot.googleMapsConfigured ? 'Google Maps ready' : 'Map not configured'}</span>
        </span>
        <span className="px-2 py-0.5 rounded-md border border-slate-500/70 bg-slate-950/70">
          Awaiting Deploy: {snapshot.awaitingDeploymentApps}
        </span>
        <span className="px-2 py-0.5 rounded-md border border-slate-500/70 bg-slate-950/70">
          Permission Denied: {snapshot.permissionDeniedApps}
        </span>
        <span className="px-2 py-0.5 rounded-md border border-slate-500/70 bg-slate-950/70">
          Stale GPS: {snapshot.staleGpsLocations}
        </span>
        <span className="px-2 py-0.5 rounded-md border border-slate-500/70 bg-slate-950/70">
          Legacy Records Preserved: {snapshot.legacyReferenceRecordsCount}
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-emerald-500/50 bg-slate-950/70">
          <Database className="w-3 h-3 text-emerald-400" />
          <span>
            Persistence: {snapshot.durablePersistenceEnabled ? 'Durable (disk)' : 'Memory'}
          </span>
        </span>
        {snapshot.lastEvent && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-cyan-500/55 bg-slate-950/70 text-cyan-200 truncate max-w-[320px]">
            <Globe className="w-3 h-3 text-cyan-400 shrink-0" />
            <span className="truncate">
              Last: {snapshot.lastEvent.type} ({snapshot.lastEvent.eventId})
            </span>
          </span>
        )}
      </div>

      {/* Synchronized 5-Module Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        {snapshot.modules.map((mod) => {
          const Icon = MODULE_ICONS[mod.moduleId];
          const isCurrent = mod.moduleId === activeModule;
          const canNavigate = Boolean(onNavigateToTab && !isCurrent);

          return (
            <button
              key={mod.moduleId}
              type="button"
              onClick={() => {
                if (canNavigate && onNavigateToTab) {
                  onNavigateToTab(mod.navTab);
                }
              }}
              disabled={!canNavigate}
              data-m2-eco-mod={isCurrent ? 'active' : 'item'}
              className={`text-left rounded-lg px-2.5 py-2 transition-colors ${
                isCurrent
                  ? 'border-2 border-cyan-300 bg-cyan-950/60 text-cyan-50'
                  : canNavigate
                  ? 'border border-cyan-500/50 bg-slate-950/75 hover:border-cyan-300 text-slate-100 cursor-pointer'
                  : 'border border-slate-500/75 bg-slate-950/65 text-slate-200 cursor-default'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold truncate">
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isCurrent ? 'text-cyan-200' : 'text-cyan-400'}`} />
                  <span className="truncate">{mod.label}</span>
                </span>
                <span
                  className={`w-2 h-2 rounded-full shrink-0 border border-slate-950 ${
                    mod.synchronized ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                  title={mod.synchronized ? 'Synchronized' : 'Sync pending'}
                />
              </div>
              <div className="text-[10px] font-mono text-slate-300 truncate mt-1 pt-1 border-t border-slate-700/70">
                {mod.statusSummary}
              </div>
            </button>
          );
        })}
      </div>

      {/* Collapsible Confirmed Event Feed */}
      {showEvents && (
        <div className="rounded-lg border border-cyan-500/50 bg-slate-950/85 p-2.5 space-y-1.5 max-h-48 overflow-y-auto">
          {snapshot.recentEvents.length === 0 ? (
            <p className="text-[11px] font-mono text-slate-300">
              No confirmed ecosystem events recorded yet.
            </p>
          ) : (
            snapshot.recentEvents.map((evt) => (
              <div
                key={evt.eventId}
                className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono border-b border-slate-600/70 last:border-b-0 pb-1 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <span className="text-cyan-300 font-semibold">{evt.type}</span>
                  <span className="text-slate-500 mx-1.5">•</span>
                  <span className="text-slate-200">{evt.summary}</span>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">
                  r{evt.revision} · {evt.eventId}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
};
