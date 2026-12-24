import React, { useState } from 'react';
import {
  History,
  Shield,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Zap,
  Tag,
  Lock,
  Layers,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { CveModuleState, CveVersionRecord } from '../../types';

interface CveLifecycleHistoryViewProps {
  moduleState: CveModuleState;
  onTriggerUpgrade: () => void;
  onRestorePreviousVersion: (version: string) => void;
}

export const CveLifecycleHistoryView: React.FC<CveLifecycleHistoryViewProps> = ({
  moduleState,
  onTriggerUpgrade,
  onRestorePreviousVersion,
}) => {
  return (
    <div className="space-y-6">
      {/* Top Identity Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black font-mono uppercase tracking-widest bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/40">
              MODULE SELF-LIFECYCLE
            </span>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Independent Real Module Lifecycle Active
            </span>
          </div>
          <h2 className="text-xl font-black text-white">Module 009 Version History & Archival Ledger</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            In accordance with platform governance rules, older versions (V1.0.1) are permanently preserved as SUPERSEDED and never deleted, ensuring full auditability and instant rollback.
          </p>
        </div>

        <button
          onClick={onTriggerUpgrade}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(34,211,238,0.4)] cursor-pointer"
        >
          <Zap className="h-4 w-4" />
          <span>Execute Upgrade Pipeline</span>
        </button>
      </div>

      {/* Version History Cards */}
      <div className="space-y-4">
        {moduleState.versionHistory.map((ver) => {
          const isActive = ver.status === 'ACTIVE';

          return (
            <div
              key={ver.version}
              className={`bg-slate-900/90 border rounded-2xl p-5 shadow-xl transition-all ${
                isActive
                  ? 'border-cyan-500/80 ring-1 ring-cyan-500/40'
                  : 'border-slate-800 opacity-90'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div
                    className={`h-10 w-10 rounded-xl flex items-center justify-center font-mono font-black text-sm ${
                      isActive
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    V{ver.version}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">
                        {isActive ? 'Current Active Release' : 'Archived Legacy Release'}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                          isActive
                            ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                            : 'bg-amber-950/60 text-amber-300 border-amber-500/40'
                        }`}
                      >
                        {ver.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                      Released: {ver.releasedAt} • Operator: {ver.operator}
                    </div>
                  </div>
                </div>

                {!isActive && (
                  <button
                    onClick={() => onRestorePreviousVersion(ver.version)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer self-start sm:self-auto"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-amber-400" />
                    <span>Rollback to V{ver.version}</span>
                  </button>
                )}
              </div>

              <div className="mt-3 space-y-3">
                <p className="text-xs text-slate-300">{ver.summary}</p>

                {ver.changelog && ver.changelog.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 mb-1.5">
                      Release Changelog
                    </div>
                    <ul className="space-y-1 text-xs text-slate-300 font-mono">
                      {ver.changelog.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="text-cyan-400">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 font-mono text-[10px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">Integrity Hash:</span>
                    <span className="text-emerald-400">{ver.integrityHash}</span>
                  </div>
                  {ver.snapshotId && (
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">Snapshot Ref:</span>
                      <span className="text-purple-400">{ver.snapshotId}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
