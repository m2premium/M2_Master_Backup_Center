// src/components/crashed-centre/CrashedRecoveryStatusSection.tsx
// Visual Self-Healing Recovery Pipeline & Status Stage Board

import React from 'react';
import {
  Activity,
  Search,
  ShieldAlert,
  RotateCcw,
  CheckCircle2,
  Lock,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { M2ProblemRecord, M2RecoveryStatus } from '../../types/m2CrashedCentreTypes';

interface Props {
  problems: M2ProblemRecord[];
  onSelectProblem: (problem: M2ProblemRecord) => void;
  onRunSafeRecovery: (problemId: string) => void;
}

const STAGES: Array<{ status: M2RecoveryStatus; label: string; icon: any; color: string; border: string; bg: string }> = [
  { status: 'DETECTED', label: '1. Detected', icon: Activity, color: 'text-amber-400', border: 'border-amber-500/30', bg: 'bg-amber-500/10' },
  { status: 'ANALYZING', label: '2. Analyzing', icon: Search, color: 'text-blue-400', border: 'border-blue-500/30', bg: 'bg-blue-500/10' },
  { status: 'ISOLATED', label: '3. Isolated', icon: ShieldAlert, color: 'text-purple-400', border: 'border-purple-500/30', bg: 'bg-purple-500/10' },
  { status: 'RECOVERING', label: '4. Recovering', icon: RotateCcw, color: 'text-cyan-400', border: 'border-cyan-500/30', bg: 'bg-cyan-500/10' },
  { status: 'RECOVERED', label: '5. Recovered', icon: CheckCircle2, color: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-500/10' },
  { status: 'QUARANTINED', label: 'Quarantined', icon: Lock, color: 'text-rose-400', border: 'border-rose-500/30', bg: 'bg-rose-500/10' },
  { status: 'RECOVERY FAILED', label: 'Rec. Failed', icon: XCircle, color: 'text-slate-400', border: 'border-slate-700', bg: 'bg-slate-850' },
  { status: 'REQUIRES ATTENTION', label: 'Requires Attention', icon: AlertTriangle, color: 'text-orange-400', border: 'border-orange-500/30', bg: 'bg-orange-500/10' },
];

export const CrashedRecoveryStatusSection: React.FC<Props> = ({
  problems,
  onSelectProblem,
  onRunSafeRecovery,
}) => {
  return (
    <div className="space-y-6">
      {/* Visual Pipeline Header Banner */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-4 flex-wrap text-xs">
        <div>
          <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            M2 Authoritative Self-Healing Pipeline
          </h3>
          <p className="text-slate-400 text-xs mt-0.5">
            Transitions: DETECTED → ANALYZING → ISOLATED → RECOVERING → RECOVERED. Severe loops branch to QUARANTINED.
          </p>
        </div>
        <div className="text-right text-[11px] text-slate-400 font-mono">
          Deterministic Non-Destructive Flow
        </div>
      </div>

      {/* Kanban-Style Stages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {STAGES.map(({ status, label, icon: Icon, color, border, bg }) => {
          const items = problems.filter((p) => p.status === status);

          return (
            <div key={status} className={`rounded-xl border ${border} ${bg} flex flex-col h-[480px] overflow-hidden shadow-lg`}>
              {/* Stage Header */}
              <div className="p-3 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${color}`} />
                  <span className="font-bold text-xs text-slate-200">{label}</span>
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${color} bg-slate-900 border border-slate-800`}>
                  {items.length}
                </span>
              </div>

              {/* Stage Cards Container */}
              <div className="p-3 overflow-y-auto space-y-2.5 flex-1 scrollbar-thin">
                {items.length === 0 ? (
                  <div className="h-32 flex items-center justify-center text-center text-xs text-slate-500 font-mono">
                    No items in {label}
                  </div>
                ) : (
                  items.map((prob) => (
                    <div
                      key={prob.problemId}
                      onClick={() => onSelectProblem(prob)}
                      className="cursor-pointer p-3 rounded-lg bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all space-y-2 group shadow"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold text-slate-300">
                          {prob.problemId}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                            prob.severity === 'CRITICAL' || prob.severity === 'FATAL'
                              ? 'bg-rose-500/20 text-rose-400'
                              : 'bg-amber-500/20 text-amber-400'
                          }`}
                        >
                          {prob.severity}
                        </span>
                      </div>

                      <div className="text-xs font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors line-clamp-1">
                        {prob.componentName}
                      </div>

                      <div className="text-[10px] text-slate-400 line-clamp-2">
                        {prob.errorMessage}
                      </div>

                      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                        <span className="text-slate-500">Hits: {prob.crashCount}</span>
                        {status !== 'RECOVERED' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onRunSafeRecovery(prob.problemId);
                            }}
                            className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
                          >
                            <RotateCcw className="w-3 h-3" /> Recover
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
