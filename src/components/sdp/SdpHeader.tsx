import React from 'react';
import {
  Shield,
  ShieldCheck,
  Smartphone,
  Radio,
  MapPin,
  Package,
  Download,
  Plus,
  RefreshCw,
  Sparkles,
  Layers,
  Lock,
  Eye,
  Activity,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { SdpModuleState } from '../../types';

interface SdpHeaderProps {
  moduleState: SdpModuleState;
  onOpenRegisterModal: () => void;
  onOpenExportModal: () => void;
  onOpenDispatchModal: () => void;
  onRefreshAllDevices: () => void;
  isRefreshing?: boolean;
}

export const SdpHeader: React.FC<SdpHeaderProps> = ({
  moduleState,
  onOpenRegisterModal,
  onOpenExportModal,
  onOpenDispatchModal,
  onRefreshAllDevices,
  isRefreshing = false,
}) => {
  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-950 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-2xl space-y-5 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
      <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mb-20" />

      {/* Top Banner Row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 relative z-10">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-[0_0_24px_rgba(6,182,212,0.4)] ring-2 ring-cyan-400/40 shrink-0">
            <Radio className="w-7 h-7 text-cyan-200 animate-pulse" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-black uppercase tracking-wider bg-cyan-950/80 text-cyan-300 px-2.5 py-0.5 rounded-full border border-cyan-500/40">
                MODULE IDENTITY: {moduleState.moduleId}
              </span>
              <span className="text-xs font-mono font-bold bg-indigo-950/80 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/40">
                V{moduleState.moduleVersion}
              </span>
              <span className="text-xs font-mono font-bold bg-emerald-950/80 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/40 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                {moduleState.status}
              </span>
              <span className="text-xs font-mono font-bold bg-purple-950/80 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/40">
                PRIORITY: {moduleState.priority}
              </span>
            </div>

            <h1 className="text-xl md:text-2xl font-black text-white tracking-wide mt-1.5 flex items-center gap-2">
              <span>{moduleState.moduleName}</span>
              <span className="text-cyan-400 font-mono text-base font-bold">({moduleState.shortName})</span>
            </h1>

            <p className="text-xs md:text-sm text-slate-400 max-w-3xl mt-1 leading-relaxed">
              Enterprise consent-driven device presence, telemetry synchronization & child application monitoring module for M2-AI Master. Full hardware reachability tracking, transparent OS-permissioned location visualization, and anti-exfiltration privacy boundaries.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={onRefreshAllDevices}
            disabled={isRefreshing}
            className="px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
            title="Poll device heartbeats and sync status"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Poll Heartbeats'}</span>
          </button>

          <button
            onClick={onOpenDispatchModal}
            className="px-3.5 py-2 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/40 text-indigo-200 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="Dispatch command to child devices"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Dispatch Command</span>
          </button>

          <button
            onClick={onOpenExportModal}
            className="px-3.5 py-2 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-200 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.25)]"
            title="Export M2-SDP module container as .m2pkg"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export .m2pkg</span>
          </button>

          <button
            onClick={onOpenRegisterModal}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_18px_rgba(34,211,238,0.4)]"
            title="Register a new device with voluntary user consent"
          >
            <Plus className="w-4 h-4 text-slate-950" />
            <span>Register Device</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2 border-t border-slate-800/80">
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Total Fleet</span>
            <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-black text-white font-mono mt-1">
            {moduleState.totalRegisteredDevices} <span className="text-xs font-normal text-slate-500">Devices</span>
          </div>
          <div className="text-[10px] text-cyan-400/80 font-mono mt-0.5">Android, iOS, PC, Web</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Presence Online</span>
            <Radio className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-black text-emerald-300 font-mono mt-1">
            {moduleState.onlineDevicesCount} <span className="text-xs font-normal text-slate-500">/ {moduleState.totalRegisteredDevices}</span>
          </div>
          <div className="text-[10px] text-emerald-400 font-mono mt-0.5">Hardware Reachable</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Location Permitted</span>
            <MapPin className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-black text-indigo-300 font-mono mt-1">
            {moduleState.locationPermittedDevicesCount} <span className="text-xs font-normal text-slate-500">Opted-In</span>
          </div>
          <div className="text-[10px] text-indigo-400 font-mono mt-0.5">Explicit User Consent</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Child Apps Synced</span>
            <Layers className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-xl font-black text-purple-300 font-mono mt-1">
            {moduleState.activeChildAppsCount} <span className="text-xs font-normal text-slate-500">Active</span>
          </div>
          <div className="text-[10px] text-purple-400 font-mono mt-0.5">Health Telemetry Only</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Privacy Score</span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-black text-emerald-400 font-mono mt-1">
            {moduleState.privacyComplianceScorePct}% <span className="text-xs font-normal text-slate-500">Audit</span>
          </div>
          <div className="text-[10px] text-emerald-400 font-mono mt-0.5">Zero-Exfiltration Active</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Export Interface</span>
            <Package className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xs font-black text-amber-300 font-mono mt-2 truncate">
            {moduleState.exportPackageName}
          </div>
          <div className="text-[10px] text-amber-400/80 font-mono mt-0.5">V{moduleState.moduleVersion} Ready</div>
        </div>
      </div>
    </div>
  );
};
