// src/components/setlite/SetliteHeader.tsx
import React from 'react';
import {
  Satellite,
  Radio,
  ShieldCheck,
  Lock,
  Unlock,
  Sparkles,
  RefreshCw,
  Download,
  Upload,
  ArrowUpRight,
  Layers,
  Cpu,
  Eye,
  MapPin,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { SetliteModuleState } from '../../types/setliteTypes';

interface SetliteHeaderProps {
  moduleState: SetliteModuleState;
  activeSubTab: string;
  setActiveSubTab: (tab: any) => void;
  onOpenLifecycleModal: (action: 'UPDATE' | 'UPGRADE' | 'REPLACE' | 'BACKUP' | 'RESTORE' | 'FREEZE' | 'AI_VALIDATE') => void;
  isSimulatingLive: boolean;
  setIsSimulatingLive: React.Dispatch<React.SetStateAction<boolean>>;
  onRefreshAllRealData?: () => void;
  isRefreshingRealData?: boolean;
  lastRealDataSync?: string;
}

export const SetliteHeader: React.FC<SetliteHeaderProps> = ({
  moduleState,
  activeSubTab,
  setActiveSubTab,
  onOpenLifecycleModal,
  isSimulatingLive,
  setIsSimulatingLive,
  onRefreshAllRealData,
  isRefreshingRealData = false,
  lastRealDataSync,
}) => {
  const lockedCount = moduleState.satellites.filter((s) => s.isLocked).length;

  return (
    <div className="rounded-3xl border border-[rgba(99,242,201,0.25)] bg-[#071313]/90 backdrop-blur-xl p-5 sm:p-6 shadow-2xl space-y-4">
      {/* Top Bar: Module Identity, Badges, and Lifecycle Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-[#20E6B2]/15 border border-[#20E6B2]/40 text-[#20E6B2] font-mono text-[11px] font-bold flex items-center gap-1.5 shadow-sm">
              <Satellite className="w-3.5 h-3.5 text-[#20E6B2]" />
              <span>Setlite Satellite</span>
            </span>

            {moduleState.isFrozen ? (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-950/80 border border-amber-500/50 text-amber-300 font-mono text-[11px] font-bold flex items-center gap-1">
                <Lock className="w-3 h-3 text-amber-400" />
                <span>STATE FROZEN</span>
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 font-mono text-[11px] font-bold flex items-center gap-1">
                <Unlock className="w-3 h-3 text-emerald-400" />
                <span>MUTABLE / ACTIVE</span>
              </span>
            )}

            <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/70 border border-cyan-500/40 text-cyan-300 font-mono text-[11px] flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span>AI VALIDATION ACTIVE</span>
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Setlite</span>
            <span className="text-[#20E6B2] text-sm font-mono font-normal">
              // Satellite Orbit, Frequency & Earth Telemetry
            </span>
          </h1>

          <p className="text-xs text-[#9BB9B1] max-w-3xl leading-relaxed">
            Real-time geospatial tracking, public IP telemetry, multi-constellation GNSS spectra (GPS/Galileo/GLONASS/BeiDou/Starlink), interactive 3D orbital visualization, Google Maps overlay, and 360° street view with automated AI validation.
          </p>
        </div>

        {/* Top Right Quick Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Refresh Real Data Button */}
          {onRefreshAllRealData && (
            <button
              type="button"
              onClick={onRefreshAllRealData}
              disabled={isRefreshingRealData}
              className={`px-3.5 py-1.5 rounded-xl font-mono text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-lg active:scale-95 ${
                isRefreshingRealData
                  ? 'bg-[#20E6B2]/40 text-[#071313] border border-[#20E6B2] cursor-wait'
                  : 'bg-gradient-to-r from-[#20E6B2] to-[#63F2C9] hover:brightness-110 text-[#071313] shadow-[#20E6B2]/30 border border-[#20E6B2]'
              }`}
              title="Query and synchronize all real data sources (IP, WGS-84 GPS, WhereTheISS Telemetry, BigDataCloud Geocoding, and RF Spectra)"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingRealData ? 'animate-spin text-[#071313]' : 'text-[#071313]'}`} />
              <span>{isRefreshingRealData ? 'SYNCING REAL DATA...' : 'REFRESH ALL (REAL DATA)'}</span>
            </button>
          )}

          {/* Live Stream Toggle */}
          <button
            type="button"
            onClick={() => setIsSimulatingLive((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl border font-mono text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 ${
              isSimulatingLive
                ? 'bg-[#20E6B2]/20 border-[#20E6B2] text-[#20E6B2] shadow-[0_0_12px_rgba(32,230,178,0.3)]'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle continuous real-time orbital and telemetry stream"
          >
            <Radio className={`w-3.5 h-3.5 ${isSimulatingLive ? 'animate-pulse text-[#20E6B2]' : ''}`} />
            <span>{isSimulatingLive ? 'LIVE TELEMETRY' : 'PAUSED'}</span>
          </button>

          {/* AI Validate Button */}
          <button
            type="button"
            onClick={() => onOpenLifecycleModal('AI_VALIDATE')}
            className="px-3 py-1.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 font-mono text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            title="Run instant AI pre-execution validation check"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>AI Validate</span>
          </button>

          {/* Freeze / Unfreeze Button */}
          <button
            type="button"
            onClick={() => onOpenLifecycleModal('FREEZE')}
            className={`px-3 py-1.5 rounded-xl border font-mono text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 ${
              moduleState.isFrozen
                ? 'bg-amber-950/80 hover:bg-amber-900 border-amber-500/50 text-amber-200'
                : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700 text-slate-300'
            }`}
            title="Freeze/Unfreeze module state to prevent unauthorized modifications"
          >
            {moduleState.isFrozen ? <Unlock className="w-3.5 h-3.5 text-amber-400" /> : <Lock className="w-3.5 h-3.5 text-slate-400" />}
            <span>{moduleState.isFrozen ? 'Unfreeze' : 'Freeze'}</span>
          </button>

          {/* Module Lifecycle Modal Trigger */}
          <button
            type="button"
            onClick={() => onOpenLifecycleModal('UPDATE')}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#20E6B2] to-[#35E58C] hover:opacity-90 text-[#071313] font-mono text-xs font-extrabold transition-all flex items-center gap-1.5 shadow-md shadow-[#20E6B2]/20 cursor-pointer active:scale-95"
            title="Open Module Lifecycle Manager (Update, Upgrade, Replace, Backup, Restore)"
          >
            <Cpu className="w-3.5 h-3.5 text-[#071313]" />
            <span>Lifecycle Hub</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Ribbon Bar */}
      <div className="pt-2 border-t border-[rgba(99,242,201,0.15)] flex items-center justify-between gap-2 overflow-x-auto custom-scrollbar pb-1">
        <div className="flex items-center gap-1.5 shrink-0">
          {[
            { id: 'OVERVIEW', label: 'Overview & GPS', icon: MapPin },
            { id: 'MAP', label: 'Google Map', icon: Layers },
            { id: 'FREQUENCY', label: 'Frequency Spectra (RF)', icon: Radio },
            { id: '3D_GLOBE', label: '3D Earth & Satellites', icon: Satellite },
            { id: 'STREET_VIEW', label: 'Street View (360°)', icon: Eye },
            { id: 'LIFECYCLE', label: 'Lifecycle & AI Engine', icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl font-mono text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#20E6B2] text-[#071313] shadow-lg shadow-[#20E6B2]/25'
                    : 'bg-[#0b1c1a]/70 hover:bg-[#0e2422] text-[#9BB9B1] hover:text-[#F4FFFC] border border-[rgba(99,242,201,0.12)]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#071313]' : 'text-[#20E6B2]'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Live Satellite Lock HUD Chip */}
        <div className="hidden sm:flex items-center gap-3 font-mono text-[11px] shrink-0 bg-[#061211] border border-[rgba(99,242,201,0.2)] px-3 py-1.5 rounded-xl">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-bold">{lockedCount}/{(moduleState?.satellites?.length || 0)} Satellites Locked</span>
          </div>
          <div className="text-slate-500">|</div>
          <div className="text-[#9BB9B1]">
            <span>Feed: </span>
            <span className="text-[#63F2C9] font-bold">{moduleState.activeFeedSource.replace(/_/g, ' ')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
