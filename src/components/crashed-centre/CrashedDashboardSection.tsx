// src/components/crashed-centre/CrashedDashboardSection.tsx
// Crash Dashboard Overview & Vital Operational Metrics

import React from 'react';
import {
  AlertTriangle,
  ShieldCheck,
  Zap,
  Activity,
  Flame,
  LifeBuoy,
  Lock,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  Server,
  Cpu,
  Layers,
} from 'lucide-react';
import { M2CrashedCentreStats, M2ProblemRecord, CrashedCentreSectionTab } from '../../types/m2CrashedCentreTypes';

interface Props {
  stats: M2CrashedCentreStats;
  problems: M2ProblemRecord[];
  onSelectTab: (tab: CrashedCentreSectionTab) => void;
  onSelectProblem: (problem: M2ProblemRecord) => void;
  onRunSafeRecoveryAll: () => void;
}

export const CrashedDashboardSection: React.FC<Props> = ({
  stats,
  problems,
  onSelectTab,
  onSelectProblem,
  onRunSafeRecoveryAll,
}) => {
  const criticalItems = problems.filter((p) => p.severity === 'CRITICAL' || p.severity === 'FATAL');
  const isolatedItems = problems.filter((p) => p.isIsolated);

  return (
    <div className="space-y-6">
      {/* Top Banner Alert if Critical */}
      {stats.criticalProblems > 0 && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/40 flex items-center justify-between gap-4 flex-wrap text-rose-200">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400">
              <Flame className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="font-bold text-sm text-rose-100">
                {stats.criticalProblems} Critical Platform Faults Active
              </div>
              <div className="text-xs text-rose-300">
                Affected components are isolated. M2 Core remains online with blank-screen safeguards.
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onSelectTab('QUARANTINED')}
              className="px-3 py-1.5 rounded-lg bg-rose-900/60 hover:bg-rose-900 text-rose-100 text-xs font-semibold border border-rose-700/50 transition-colors"
            >
              View Quarantined ({stats.quarantined})
            </button>
            <button
              onClick={onRunSafeRecoveryAll}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Batch Safe Recovery
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {/* Total Problems */}
        <div
          onClick={() => onSelectTab('PROBLEM_CARDS')}
          className="cursor-pointer bg-slate-900/80 hover:bg-slate-850 border border-slate-800 rounded-xl p-3.5 transition-all group"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total</span>
            <Activity className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-slate-100">{stats.totalProblems}</div>
          <div className="text-[10px] text-slate-400 mt-1">Recorded Incidents</div>
        </div>

        {/* Active Problems */}
        <div
          onClick={() => onSelectTab('PROBLEM_CARDS')}
          className="cursor-pointer bg-slate-900/80 hover:bg-slate-850 border border-amber-500/30 rounded-xl p-3.5 transition-all group"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">Active</span>
            <AlertTriangle className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-amber-300">{stats.activeProblems}</div>
          <div className="text-[10px] text-slate-400 mt-1">Requiring Resolution</div>
        </div>

        {/* Critical Problems */}
        <div
          onClick={() => onSelectTab('PROBLEM_CARDS')}
          className="cursor-pointer bg-slate-900/80 hover:bg-slate-850 border border-rose-500/30 rounded-xl p-3.5 transition-all group"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-rose-400 uppercase tracking-wider">Critical</span>
            <Flame className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-rose-400">{stats.criticalProblems}</div>
          <div className="text-[10px] text-slate-400 mt-1">High Severity</div>
        </div>

        {/* Recovered */}
        <div
          onClick={() => onSelectTab('RECOVERY_STATUS')}
          className="cursor-pointer bg-slate-900/80 hover:bg-slate-850 border border-emerald-500/30 rounded-xl p-3.5 transition-all group"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">Recovered</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-emerald-300">{stats.recovered}</div>
          <div className="text-[10px] text-slate-400 mt-1">Self-Healed Items</div>
        </div>

        {/* Quarantined */}
        <div
          onClick={() => onSelectTab('QUARANTINED')}
          className="cursor-pointer bg-slate-900/80 hover:bg-slate-850 border border-purple-500/30 rounded-xl p-3.5 transition-all group"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-purple-400 uppercase tracking-wider">Quarantined</span>
            <Lock className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-purple-300">{stats.quarantined}</div>
          <div className="text-[10px] text-slate-400 mt-1">Loop Protected</div>
        </div>

        {/* Recovery Failed */}
        <div
          onClick={() => onSelectTab('RECOVERY_STATUS')}
          className="cursor-pointer bg-slate-900/80 hover:bg-slate-850 border border-slate-800 rounded-xl p-3.5 transition-all group"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Rec. Failed</span>
            <XCircle className="w-4 h-4 text-slate-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-slate-300">{stats.recoveryFailed}</div>
          <div className="text-[10px] text-slate-400 mt-1">Needs Manual Dev</div>
        </div>

        {/* Success Rate */}
        <div className="bg-slate-900/80 border border-indigo-500/30 rounded-xl p-3.5 col-span-2 md:col-span-1">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-indigo-300 uppercase tracking-wider">Success Rate</span>
            <Zap className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-indigo-300">{stats.recoverySuccessRate}%</div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-indigo-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${stats.recoverySuccessRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Active & Isolated Problem Monitor */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-400" />
              Active Failures & Isolation Sentinel
            </h3>
            <button
              onClick={() => onSelectTab('PROBLEM_CARDS')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              View All ({problems.length}) →
            </button>
          </div>

          <div className="space-y-2.5">
            {problems.slice(0, 4).map((prob) => (
              <div
                key={prob.problemId}
                onClick={() => onSelectProblem(prob)}
                className="cursor-pointer p-4 rounded-xl bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-slate-300">{prob.problemId}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        prob.severity === 'CRITICAL' || prob.severity === 'FATAL'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : prob.severity === 'HIGH'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      }`}
                    >
                      {prob.severity}
                    </span>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {prob.componentType}
                    </span>
                    {prob.isIsolated && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        ISOLATED
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-slate-100">{prob.componentName}</div>
                  <div className="text-xs text-slate-400 line-clamp-1">{prob.errorMessage}</div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div className="text-xs font-mono font-bold text-slate-300">
                      {prob.crashCount} {prob.crashCount === 1 ? 'crash' : 'crashes'}
                    </div>
                    <div className="text-[11px] text-slate-500">{prob.status}</div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProblem(prob);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Platform Safeguard Status */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Global Sentinel Safeguards
          </h3>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-4 text-xs">
            {/* Blank Screen Protection */}
            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded bg-emerald-500/20 text-emerald-400 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-slate-200">Blank Screen Protection</div>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Every M2 module is wrapped in an Authoritative Error Boundary. Render exceptions isolate the module and retain Dashboard access.
                </p>
              </div>
            </div>

            {/* Crash Loop Shield */}
            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded bg-purple-500/20 text-purple-400 shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-slate-200">Crash Loop Shield (Threshold: 3)</div>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Modules crashing ≥3 times in 60s are quarantined. Automatic reopening is blocked until developer approval.
                </p>
              </div>
            </div>

            {/* Device Repair Heavy Isolation */}
            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded bg-blue-500/20 text-blue-400 shrink-0">
                <Cpu className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-slate-200">Heavy Module Isolation</div>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  M2 Device Repair WebUSB, WebBluetooth, and firmware drivers run in a virtualized boundary to prevent UI thread freezing.
                </p>
              </div>
            </div>

            {/* Navigation State Reset */}
            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded bg-indigo-500/20 text-indigo-400 shrink-0">
                <RotateCcw className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-slate-200">Navigation Reset Policy</div>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  On severe crash recovery, failing routes and navigation stacks are cleared. User is routed safely: Authentication → Bootstrap → Dashboard.
                </p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => onSelectTab('SIMULATOR')}
                className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
              >
                <Zap className="w-3.5 h-3.5" />
                Test Ingestion Simulator
              </button>
              <button
                onClick={() => onSelectTab('TEST_SUITE')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                Run Diagnostic Suite →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
