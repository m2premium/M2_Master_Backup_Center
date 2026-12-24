// src/components/crashed-centre/CrashedProblemCardsSection.tsx
// Comprehensive Problem Card Grid & Quick Recovery Controller

import React, { useState } from 'react';
import {
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Lock,
  CheckCircle2,
  Clock,
  Eye,
  Layers,
  Search,
  Filter,
  Flame,
  ShieldAlert,
} from 'lucide-react';
import { M2ProblemRecord, M2ProblemSeverity, M2RecoveryStatus } from '../../types/m2CrashedCentreTypes';

interface Props {
  problems: M2ProblemRecord[];
  onSelectProblem: (problem: M2ProblemRecord) => void;
  onRunSafeRecovery: (problemId: string) => void;
  onOpenAiAnalysis: (problem: M2ProblemRecord) => void;
}

export const CrashedProblemCardsSection: React.FC<Props> = ({
  problems,
  onSelectProblem,
  onRunSafeRecovery,
  onOpenAiAnalysis,
}) => {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const filtered = (problems || []).filter((p) => {
    if (severityFilter !== 'ALL' && p.severity !== severityFilter) return false;
    if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        p.problemId?.toLowerCase().includes(q) ||
        p.componentName?.toLowerCase().includes(q) ||
        p.componentId?.toLowerCase().includes(q) ||
        p.parentModule?.toLowerCase().includes(q) ||
        p.functionName?.toLowerCase().includes(q) ||
        p.errorMessage?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Filters & Search Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search problems by ID, component, function, or error message..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Severity Dropdown */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Severities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
            <option value="FATAL">Fatal</option>
          </select>

          {/* Status Dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="DETECTED">Detected</option>
            <option value="ANALYZING">Analyzing</option>
            <option value="ISOLATED">Isolated</option>
            <option value="RECOVERING">Recovering</option>
            <option value="RECOVERED">Recovered</option>
            <option value="QUARANTINED">Quarantined</option>
            <option value="RECOVERY FAILED">Recovery Failed</option>
            <option value="REQUIRES ATTENTION">Requires Attention</option>
          </select>

          <span className="text-xs text-slate-500 font-mono">
            {filtered.length} of {problems.length}
          </span>
        </div>
      </div>

      {/* Cards List */}
      <div className="space-y-4">
        {filtered.map((prob) => {
          return (
            <div
              key={prob.problemId}
              className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-xl p-5 transition-all shadow-lg space-y-4"
            >
              {/* Header Row */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {prob.problemId}
                  </span>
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
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      prob.status === 'RECOVERED'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : prob.status === 'QUARANTINED'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    STATUS: {prob.status}
                  </span>
                  {prob.quarantineStatus && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-900/60 text-purple-200 border border-purple-600 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> QUARANTINED
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenAiAnalysis(prob)}
                    className="px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Diagnostics
                  </button>

                  <button
                    onClick={() => onRunSafeRecovery(prob.problemId)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Self-Healing Recovery
                  </button>

                  <button
                    onClick={() => onSelectProblem(prob)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Inspect Details
                  </button>
                </div>
              </div>

              {/* Problem Identification Data */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-850">
                  <div className="text-slate-500 text-[10px] uppercase font-bold">Component ID & Name</div>
                  <div className="font-semibold text-slate-200 mt-0.5">{prob.componentName}</div>
                  <div className="font-mono text-[11px] text-slate-400">{prob.componentId}</div>
                  <div className="mt-1 text-[10px] text-indigo-400 font-semibold">Type: {prob.componentType}</div>
                </div>

                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-850">
                  <div className="text-slate-500 text-[10px] uppercase font-bold">Hierarchy Placement</div>
                  <div className="font-semibold text-slate-200 mt-0.5">Parent: {prob.parentModule}</div>
                  <div className="text-[11px] text-slate-400">Section: {prob.section}</div>
                  <div className="text-[11px] text-slate-400">Sub: {prob.subsection}</div>
                </div>

                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-850">
                  <div className="text-slate-500 text-[10px] uppercase font-bold">Execution Pointer</div>
                  <div className="font-mono text-[11px] text-slate-200 mt-0.5">Func: {prob.functionName}</div>
                  <div className="font-mono text-[11px] text-slate-400">Route: {prob.route}</div>
                  <div className="text-[10px] text-slate-500 mt-1">Category: {prob.failureCategory}</div>
                </div>

                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-850">
                  <div className="text-slate-500 text-[10px] uppercase font-bold">Telemetry & Attempts</div>
                  <div className="flex items-center justify-between text-[11px] text-slate-300 mt-0.5">
                    <span>Crash Count:</span>
                    <span className="font-mono font-bold text-amber-400">{prob.crashCount}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span>Recovery Attempts:</span>
                    <span className="font-mono font-bold text-slate-200">{prob.recoveryAttempts}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Last: {new Date(prob.lastDetected).toLocaleTimeString()}
                  </div>
                </div>
              </div>

              {/* Error Message & Recovery Result */}
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-850 space-y-1.5 text-xs">
                <div className="flex items-start gap-2">
                  <span className="text-rose-400 font-mono font-bold text-[11px] shrink-0">FAIL MSG:</span>
                  <span className="text-slate-300 font-mono text-[11px] break-all">{prob.errorMessage}</span>
                </div>
                <div className="flex items-start gap-2 pt-1 border-t border-slate-900">
                  <span className="text-emerald-400 font-mono font-bold text-[11px] shrink-0">REC RESULT:</span>
                  <span className="text-slate-400 text-[11px]">{prob.recoveryResult}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
