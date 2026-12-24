// src/components/common/M2CleanExecutionView.tsx
// ============================================================================
// M2 MASTER — UNIVERSAL CLEAN EXECUTION VIEW COMPONENT (CMD 7)
// Authoritative presentation component enforcing UI cleanliness across operations
// ============================================================================

import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  X,
  ChevronDown,
  ChevronUp,
  Shield,
  ExternalLink,
  Terminal,
} from 'lucide-react';
import { useM2UiCleaner } from './useM2UiCleaner';

export interface M2TechnicalStep {
  stepNumber: number;
  title: string;
  description?: string;
  status: 'completed' | 'running' | 'failed' | 'pending';
  durationMs?: number;
  detail?: string;
}

export interface M2CleanExecutionViewProps {
  moduleId: string;
  title: string;
  subtitle?: string;
  currentStep: number;
  totalSteps: number;
  stageName?: string;
  status: 'IDLE' | 'RUNNING' | 'COMPLETED' | 'ERROR' | string;
  resultSummary?: string;
  errorDetails?: string;
  securityWarnings?: string[];
  technicalSteps?: M2TechnicalStep[];
  onRetry?: () => void;
  onCancel?: () => void;
  onClose?: () => void;
  onNavigateToAdvanced?: () => void;
  isModal?: boolean;
}

export const M2CleanExecutionView: React.FC<M2CleanExecutionViewProps> = ({
  moduleId,
  title,
  subtitle,
  currentStep,
  totalSteps,
  stageName,
  status,
  resultSummary,
  errorDetails,
  securityWarnings = [],
  technicalSteps = [],
  onRetry,
  onCancel,
  onClose,
  onNavigateToAdvanced,
  isModal = false,
}) => {
  const { isDiagnosticMode, shouldShowExecutionSteps, formatUserStatus, getCleanProgress } =
    useM2UiCleaner(moduleId);

  const [showTechnicalTrace, setShowTechnicalTrace] = useState<boolean>(false);

  const isCompleted = status === 'COMPLETED' || status === 'SUCCESS' || currentStep >= totalSteps;
  const isError = status === 'ERROR' || status === 'FAILED' || !!errorDetails;
  const isRunning = status === 'RUNNING' && !isCompleted && !isError;

  const { percent, label: progressLabel } = getCleanProgress(currentStep, totalSteps, stageName);
  const statusInfo = formatUserStatus(status);

  // Normal UI hides internal step list unless diagnostic profile active or user explicitly toggles
  const showSteps = isDiagnosticMode || showTechnicalTrace || shouldShowExecutionSteps(title);

  const content = (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
              isCompleted
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-400'
                : isError
                ? 'bg-rose-950/60 border-rose-500/40 text-rose-400'
                : 'bg-cyan-950/60 border-cyan-500/40 text-cyan-400'
            }`}
          >
            {isCompleted ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : isError ? (
              <XCircle className="w-5 h-5" />
            ) : isRunning ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <Shield className="w-5 h-5" />
            )}
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">{title}</h3>
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Progress Bar (Concise Overall Progress) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-300 font-medium">
            {isRunning ? progressLabel : isCompleted ? 'Operation Succeeded' : isError ? 'Operation Halted' : 'Ready'}
          </span>
          <span className="text-slate-400 font-bold">{percent}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ease-out ${
              isCompleted
                ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                : isError
                ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]'
                : 'bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]'
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Actionable Security Warnings (Always Preserved) */}
      {securityWarnings.length > 0 && (
        <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Security & Governance Policy Warning</span>
          </div>
          <ul className="list-disc list-inside text-[11px] space-y-0.5 text-amber-200/90 pl-1">
            {securityWarnings.map((warning, idx) => (
              <li key={idx}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Actionable Error Details (Always Preserved with Recovery Controls) */}
      {isError && errorDetails && (
        <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/50 text-rose-200 text-xs space-y-2">
          <div className="flex items-center gap-2 font-bold text-rose-300">
            <XCircle className="w-4 h-4 shrink-0" />
            <span>Action Required: Execution Interrupted</span>
          </div>
          <p className="text-[11px] text-slate-300 font-mono leading-relaxed bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
            {errorDetails}
          </p>
        </div>
      )}

      {/* Genuine Completion Results */}
      {isCompleted && resultSummary && (
        <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/40 text-emerald-200 text-xs space-y-1">
          <div className="flex items-center gap-2 font-bold text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Verified Operational Result</span>
          </div>
          <p className="text-[11px] text-slate-300 mt-1">{resultSummary}</p>
        </div>
      )}

      {/* Toggleable Technical Diagnostic Trace (Progressive Disclosure) */}
      {technicalSteps.length > 0 && (
        <div className="border border-slate-800/80 rounded-xl overflow-hidden bg-slate-950/60">
          <button
            type="button"
            onClick={() => setShowTechnicalTrace(!showTechnicalTrace)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 font-mono text-[11px]">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              <span>Diagnostic Pipeline Details ({technicalSteps.length} stages)</span>
            </span>
            {showSteps ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showSteps && (
            <div className="p-3 border-t border-slate-800/80 space-y-2 max-h-60 overflow-y-auto">
              {technicalSteps.map((s) => (
                <div
                  key={s.stepNumber}
                  className={`p-2 rounded-lg border text-xs flex items-start gap-2.5 ${
                    s.status === 'completed'
                      ? 'bg-slate-900/60 border-slate-800 text-slate-300'
                      : s.status === 'running'
                      ? 'bg-cyan-950/40 border-cyan-500/50 text-white animate-pulse'
                      : s.status === 'failed'
                      ? 'bg-rose-950/40 border-rose-500/50 text-rose-200'
                      : 'bg-slate-950 border-slate-850 text-slate-500'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {s.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                    {s.status === 'running' && <RefreshCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" />}
                    {s.status === 'failed' && <XCircle className="w-3.5 h-3.5 text-rose-400" />}
                    {s.status === 'pending' && (
                      <span className="w-3.5 h-3.5 rounded-full border border-slate-700 flex items-center justify-center text-[9px] font-mono text-slate-500">
                        {s.stepNumber}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs text-slate-200 truncate">{s.title}</span>
                      {s.durationMs !== undefined && (
                        <span className="text-[10px] font-mono text-slate-500 shrink-0">{s.durationMs}ms</span>
                      )}
                    </div>
                    {s.description && <p className="text-[11px] text-slate-400 mt-0.5">{s.description}</p>}
                    {s.detail && <p className="text-[11px] text-rose-300 font-mono mt-1">{s.detail}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Action Controls Bar */}
      <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {onNavigateToAdvanced && (
            <button
              type="button"
              onClick={onNavigateToAdvanced}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Advanced & System Registry</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isError && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow transition-all cursor-pointer"
            >
              Retry Operation
            </button>
          )}

          {isRunning && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
            >
              Cancel Operation
            </button>
          )}

          {isCompleted && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow transition-all cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 bg-slate-950/85 z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-slate-900 border border-blue-400/12 rounded-2xl shadow-[0_10px_24px_-4px_rgba(29,78,216,0.42),0_0_16px_rgba(96,165,250,0.28)] p-5 overflow-hidden">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full rounded-2xl border border-blue-400/10 bg-slate-900/95 p-4 sm:p-5 shadow-[0_8px_20px_-3px_rgba(37,99,235,0.36),0_0_12px_rgba(59,130,246,0.24)]">
      {content}
    </div>
  );
};
