// src/components/crashed-centre/CrashedProblemDetailsModal.tsx
// Comprehensive Problem Deep Inspection Modal with Sanitized Diagnostics

import React from 'react';
import {
  X,
  ShieldAlert,
  Clock,
  RotateCcw,
  Sparkles,
  Lock,
  Layers,
  CheckCircle2,
  FileText,
  Copy,
  Radio,
  Server,
  AlertTriangle,
} from 'lucide-react';
import { M2ProblemRecord } from '../../types/m2CrashedCentreTypes';

interface Props {
  problem: M2ProblemRecord | null;
  onClose: () => void;
  onRunSafeRecovery: (problemId: string) => void;
  onOpenAiAnalysis: (problem: M2ProblemRecord) => void;
  onToggleQuarantine?: (componentId: string) => void;
}

export const CrashedProblemDetailsModal: React.FC<Props> = ({
  problem,
  onClose,
  onRunSafeRecovery,
  onOpenAiAnalysis,
  onToggleQuarantine,
}) => {
  if (!problem) return null;

  const copyToClipboard = (text: string) => {
    navigator.clipboard?.writeText(text);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-150">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-start justify-between gap-4 bg-slate-950/60">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {problem.problemId}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  problem.severity === 'CRITICAL' || problem.severity === 'FATAL'
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}
              >
                {problem.severity}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                {problem.componentType}
              </span>
              {problem.quarantineStatus && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-900/60 text-purple-200 border border-purple-600 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> QUARANTINED
                </span>
              )}
            </div>
            <h3 className="text-lg font-bold text-slate-100">{problem.componentName}</h3>
            <p className="text-xs text-slate-400">Parent Module: {problem.parentModule}</p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-300">
          {/* Section 1: Failure Classification & Timing */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] uppercase font-bold text-slate-500 mb-1">What Failed</div>
              <div className="font-semibold text-slate-200">{problem.failureCategory}</div>
              <div className="text-slate-400 text-[11px] mt-1">{problem.errorMessage}</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] uppercase font-bold text-slate-500 mb-1">Where It Failed</div>
              <div className="font-mono text-slate-200 text-[11px]">Func: {problem.functionName}</div>
              <div className="font-mono text-slate-400 text-[11px] mt-0.5">Route: {problem.route}</div>
              <div className="text-slate-400 text-[11px] mt-0.5">Section: {problem.section} &gt; {problem.subsection}</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] uppercase font-bold text-slate-500 mb-1">When It Failed</div>
              <div className="text-slate-200">First: {new Date(problem.firstDetected).toLocaleString()}</div>
              <div className="text-slate-400 mt-0.5">Last: {new Date(problem.lastDetected).toLocaleString()}</div>
              <div className="text-amber-400 font-bold mt-1">Total Hits: {problem.crashCount}</div>
            </div>
          </div>

          {/* Section 2: Related Dependencies & Current State */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-indigo-400" />
                Related Dependencies
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {problem.relatedDependencies.map((dep) => (
                  <span
                    key={dep}
                    className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 font-mono text-[11px]"
                  >
                    {dep}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-emerald-400" />
                Current State & Recovery Attempts
              </div>
              <div className="text-slate-200 font-semibold">{problem.currentState}</div>
              <div className="text-slate-400 text-[11px]">
                Recovery Attempts: <span className="font-bold text-slate-200">{problem.recoveryAttempts}</span> | Action:{' '}
                {problem.recoveryActionTaken}
              </div>
            </div>
          </div>

          {/* Section 3: Sanitized Stack Trace */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-rose-400" />
                Sanitized Stack Trace (Zero Exposed Secrets)
              </div>
              <button
                onClick={() => copyToClipboard(problem.sanitizedStackTrace)}
                className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1"
              >
                <Copy className="w-3 h-3" /> Copy
              </button>
            </div>
            <pre className="p-3 rounded-lg bg-black/70 border border-slate-850 font-mono text-[11px] text-rose-300/90 whitespace-pre-wrap max-h-40 overflow-y-auto">
              {problem.sanitizedStackTrace}
            </pre>
          </div>

          {/* Section 4: Previous Occurrences Timeline */}
          <div className="space-y-3">
            <div className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              Previous Occurrences History ({(problem?.history?.length || 0)})
            </div>

            <div className="space-y-2">
              {problem.history.map((evt) => (
                <div
                  key={evt.id}
                  className="p-3 rounded-lg bg-slate-950/80 border border-slate-850 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-slate-500">{new Date(evt.timestamp).toLocaleString()}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                        {evt.status}
                      </span>
                    </div>
                    <div className="text-slate-300 text-[11px] mt-0.5">{evt.details}</div>
                  </div>
                  <div className="text-right text-[11px] text-emerald-400 font-mono shrink-0">
                    {evt.recoveryResult}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenAiAnalysis(problem)}
              className="px-3 py-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              AI Diagnostics
            </button>

            {onToggleQuarantine && (
              <button
                onClick={() => onToggleQuarantine(problem.componentId)}
                className="px-3 py-2 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Lock className="w-4 h-4" />
                {problem.quarantineStatus ? 'Release Quarantine' : 'Apply Quarantine'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            >
              Close
            </button>

            <button
              onClick={() => {
                onRunSafeRecovery(problem.problemId);
              }}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Execute Safe Recovery
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
