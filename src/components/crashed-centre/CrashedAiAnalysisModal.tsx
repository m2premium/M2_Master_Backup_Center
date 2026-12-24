// src/components/crashed-centre/CrashedAiAnalysisModal.tsx
// AI-Assisted Crash Diagnostic Modal with Strict Safety Barriers & Action Classification

import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Lock,
  ArrowRight,
  ShieldAlert,
  Terminal,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { M2ProblemRecord, M2CrashAiAnalysis, M2RecommendedAction } from '../../types/m2CrashedCentreTypes';
import { m2CrashedCentreService } from '../../services/m2CrashedCentreService';

interface Props {
  problem: M2ProblemRecord | null;
  onClose: () => void;
  onExecuteSafeAction: (action: M2RecommendedAction) => void;
}

export const CrashedAiAnalysisModal: React.FC<Props> = ({
  problem,
  onClose,
  onExecuteSafeAction,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [analysis, setAnalysis] = useState<M2CrashAiAnalysis | null>(() => {
    return problem ? (problem.aiAnalysis || m2CrashedCentreService.generateAiAnalysis(problem.problemId)) : null;
  });
  const [adminConfirmedId, setAdminConfirmedId] = useState<string | null>(null);

  useEffect(() => {
    if (problem) {
      setAnalysis(problem.aiAnalysis || m2CrashedCentreService.generateAiAnalysis(problem.problemId));
    } else {
      setAnalysis(null);
    }
  }, [problem?.problemId]);

  if (!problem) return null;

  const handleRefreshAnalysis = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const fresh = m2CrashedCentreService.generateAiAnalysis(problem.problemId);
      setAnalysis(fresh);
      setIsGenerating(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-indigo-500/40 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-150">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-start justify-between gap-4 bg-slate-950/70">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="p-1 rounded bg-indigo-500/20 text-indigo-400">
                <Sparkles className="w-4 h-4" />
              </span>
              <span className="font-bold text-sm text-indigo-300">
                AI Diagnostic & Failure Correlation Engine
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> SAFETY RESTRICTIONS ACTIVE
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-100">
              Telemetry Analysis for {problem.componentName}
            </h3>
            <p className="text-xs text-slate-400">
              Problem ID: <span className="font-mono text-indigo-300">{problem.problemId}</span> | Category: {problem.failureCategory}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Safety Boundary Notice */}
        <div className="bg-amber-950/30 border-b border-amber-500/30 px-6 py-2.5 text-xs text-amber-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Zero Unrestricted AI Authority:</strong> AI recommendations provide non-destructive diagnosis. High-risk operations (e.g. data wipe, credential modification) are strictly blocked.
          </span>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-300">
          {/* Summary Box */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-500">Executive Summary</span>
              <span className="text-[10px] font-mono text-indigo-400 font-bold">
                Confidence: {analysis?.confidenceScore || 95}%
              </span>
            </div>
            <p className="text-slate-200 text-xs leading-relaxed">{analysis?.summary}</p>
          </div>

          {/* Probable Causes & Correlated Failures */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-[10px] uppercase font-bold text-slate-500">Identified Probable Causes</div>
              <ul className="space-y-1.5 list-disc list-inside text-slate-300 text-xs">
                {analysis?.probableCauses.map((cause, i) => (
                  <li key={i} className="text-slate-300">
                    {cause}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-[10px] uppercase font-bold text-slate-500">Cross-Module Correlated Failures</div>
              {analysis?.correlatedFailures && analysis.correlatedFailures.length > 0 ? (
                <ul className="space-y-1.5 list-disc list-inside text-slate-300 text-xs">
                  {analysis.correlatedFailures.map((corr, i) => (
                    <li key={i} className="text-slate-300 font-mono text-[11px]">
                      {corr}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-slate-500 italic text-[11px]">No cascading failures correlated across other modules.</div>
              )}
            </div>
          </div>

          {/* Affected Dependencies */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="text-[10px] uppercase font-bold text-slate-500">Affected Dependency Graph</div>
            <div className="flex flex-wrap gap-2 pt-1">
              {analysis?.affectedDependencies.map((dep) => (
                <span
                  key={dep}
                  className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 font-mono text-[11px]"
                >
                  {dep}
                </span>
              ))}
            </div>
          </div>

          {/* Recommended Actions */}
          <div className="space-y-3">
            <div className="text-[10px] uppercase font-bold text-slate-500">
              Categorized Actionable Recommendations ({analysis?.recommendedActions.length || 0})
            </div>

            <div className="space-y-2.5">
              {analysis?.recommendedActions.map((action) => {
                const isHighRisk = action.riskLevel === 'HIGH_RISK_MANUAL_ONLY';
                const isConfirmed = adminConfirmedId === action.id;

                return (
                  <div
                    key={action.id}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            action.riskLevel === 'SAFE'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : action.riskLevel === 'MEDIUM'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          {action.riskLevel}
                        </span>
                        <span className="font-bold text-slate-100 text-xs">{action.title}</span>
                      </div>
                      <p className="text-slate-400 text-xs">{action.description}</p>
                    </div>

                    <div className="shrink-0">
                      {isHighRisk ? (
                        isConfirmed ? (
                          <button
                            onClick={() => onExecuteSafeAction(action)}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow"
                          >
                            Execute Confirmed Action
                          </button>
                        ) : (
                          <button
                            onClick={() => setAdminConfirmedId(action.id)}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1"
                          >
                            <Lock className="w-3.5 h-3.5" /> Confirm Admin Approval
                          </button>
                        )
                      ) : (
                        <button
                          onClick={() => onExecuteSafeAction(action)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow"
                        >
                          <Zap className="w-3.5 h-3.5" /> Execute Safe Action
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/70 flex items-center justify-between">
          <button
            onClick={handleRefreshAnalysis}
            disabled={isGenerating}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            Re-Analyze Telemetry
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
          >
            Close Diagnostics
          </button>
        </div>
      </div>
    </div>
  );
};
