import React from 'react';
import {
  Eye,
  Shield,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Camera,
  Download,
  Upload,
  Layers,
  History,
  CheckCircle2,
  Lock,
  Boxes,
  Zap,
} from 'lucide-react';
import { CveModuleState } from '../../types';

interface CveHeaderProps {
  moduleState: CveModuleState;
  onVerify: () => void;
  onSnapshot: () => void;
  onCreateRestorePoint: () => void;
  onSelfHealing: () => void;
  onExport: () => void;
  onBackup: () => void;
  onUpgrade: () => void;
  isVerifying?: boolean;
}

export const CveHeader: React.FC<CveHeaderProps> = ({
  moduleState,
  onVerify,
  onSnapshot,
  onCreateRestorePoint,
  onSelfHealing,
  onExport,
  onBackup,
  onUpgrade,
  isVerifying = false,
}) => {
  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden backdrop-blur-md">
      {/* Background ambient glow */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left: Module identity & versioning */}
        <div className="flex items-start gap-4">
          <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-cyan-500/20 via-blue-500/20 to-slate-800 border-2 border-cyan-400/50 flex items-center justify-center text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.3)] shrink-0">
            <Eye className="h-7 w-7" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-[11px] font-black font-mono uppercase tracking-widest bg-cyan-500/20 text-cyan-300 px-2.5 py-0.5 rounded-md border border-cyan-500/40 shadow-[0_0_8px_rgba(34,211,238,0.4)]">
                {moduleState.moduleNumber}
              </span>
              <span className="text-[11px] font-black font-mono uppercase tracking-wider bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md border border-slate-700">
                {moduleState.technicalId}
              </span>
              <span className="text-[11px] font-bold bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-md border border-emerald-500/40 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                V{moduleState.version} {moduleState.status}
              </span>
              <span className="text-[10px] font-mono bg-amber-500/15 text-amber-300 px-2 py-0.5 rounded-md border border-amber-500/30">
                PREVIOUS: V{moduleState.previousVersion} (SUPERSEDED)
              </span>
              <span className="text-[10px] font-mono bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-md border border-indigo-500/30 flex items-center gap-1">
                <Lock className="h-3 w-3" />
                LOCATION: {moduleState.navigationLocation}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
                {moduleState.fullName}
                <span className="text-xs font-mono text-cyan-400 font-bold px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-800/60">
                  GLOBAL VISIBILITY CONTROL LAYER
                </span>
              </h1>
            </div>

            <p className="text-xs text-slate-400 mt-1 max-w-3xl">
              Independent Real Module governing platform-wide component visibility (SHOW/HIDE), enforcement policies (CMDs hidden by default, CVE permanently protected), cryptographic audit ledger, and instant rollback vault.
            </p>
          </div>
        </div>

        {/* Right: Quick action toolbar */}
        <div className="flex flex-wrap items-center gap-2 lg:self-center">
          <button
            onClick={onVerify}
            disabled={isVerifying}
            className="px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
            title="Run complete 11-point system verification"
          >
            <ShieldCheck className={`h-4 w-4 text-cyan-400 ${isVerifying ? 'animate-spin' : ''}`} />
            <span>{isVerifying ? 'Verifying...' : 'Verify Engine'}</span>
          </button>

          <button
            onClick={onSnapshot}
            className="px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            title="Create automatic pre-change snapshot"
          >
            <Camera className="h-4 w-4 text-purple-400" />
            <span>Snapshot</span>
          </button>

          <button
            onClick={onCreateRestorePoint}
            className="px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            title="Create tagged rollback restore point"
          >
            <RotateCcw className="h-4 w-4 text-emerald-400" />
            <span>Restore Point</span>
          </button>

          <button
            onClick={onSelfHealing}
            className="px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            title="Run autonomous self-healing diagnostics"
          >
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span>Self-Healing</span>
          </button>

          <button
            onClick={onExport}
            className="px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            title="Export CVE visibility matrix & policy package"
          >
            <Download className="h-4 w-4 text-blue-400" />
            <span>Export</span>
          </button>

          <button
            onClick={onUpgrade}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(34,211,238,0.4)] cursor-pointer"
            title="Upgrade / Re-verify Module-009"
          >
            <Zap className="h-4 w-4" />
            <span>Upgrade Pipeline</span>
          </button>
        </div>
      </div>

      {/* Quick stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mt-4 pt-4 border-t border-slate-800/80">
        <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/70">
          <div className="text-[10px] uppercase font-bold text-slate-400">Managed Elements</div>
          <div className="text-base font-black text-white font-mono mt-0.5">{moduleState.totalManagedComponents}</div>
        </div>

        <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/70">
          <div className="text-[10px] uppercase font-bold text-emerald-400">Visible in Nav</div>
          <div className="text-base font-black text-emerald-300 font-mono mt-0.5">{moduleState.visibleCount}</div>
        </div>

        <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/70">
          <div className="text-[10px] uppercase font-bold text-slate-400">Hidden by Policy</div>
          <div className="text-base font-black text-slate-300 font-mono mt-0.5">{moduleState.hiddenCount}</div>
        </div>

        <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/70">
          <div className="text-[10px] uppercase font-bold text-amber-400">Protected Locks</div>
          <div className="text-base font-black text-amber-300 font-mono mt-0.5">{moduleState.protectedCount}</div>
        </div>

        <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/70">
          <div className="text-[10px] uppercase font-bold text-cyan-400">Active Policies</div>
          <div className="text-base font-black text-cyan-300 font-mono mt-0.5">{(moduleState?.policies?.length || 0)} Enforced</div>
        </div>

        <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/70">
          <div className="text-[10px] uppercase font-bold text-purple-400">Restore Points</div>
          <div className="text-base font-black text-purple-300 font-mono mt-0.5">{(moduleState?.restorePoints?.length || 0)} Checkpoints</div>
        </div>
      </div>
    </div>
  );
};
