// src/components/common/M2ExecutionSummary.tsx
// ============================================================================
// M2 MASTER — UNIVERSAL EXECUTION SUMMARY (CMD 7)
// Provides clean, user-facing summary badges and cards for operation states
// ============================================================================

import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, RefreshCw, ShieldCheck } from 'lucide-react';
import { useM2UiCleaner } from './useM2UiCleaner';

export interface M2ExecutionSummaryProps {
  moduleId: string;
  status: string;
  operationName: string;
  resultMessage?: string;
  actionRequired?: string;
  className?: string;
}

export const M2ExecutionSummary: React.FC<M2ExecutionSummaryProps> = ({
  moduleId,
  status,
  operationName,
  resultMessage,
  actionRequired,
  className = '',
}) => {
  const { formatUserStatus } = useM2UiCleaner(moduleId);
  const statusInfo = formatUserStatus(status);

  return (
    <div
      className={`p-3 rounded-xl border flex items-start gap-3 transition-all ${
        statusInfo.tone === 'success'
          ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
          : statusInfo.tone === 'error'
          ? 'bg-rose-950/30 border-rose-500/40 text-rose-200'
          : statusInfo.tone === 'warning'
          ? 'bg-amber-950/30 border-amber-500/40 text-amber-200'
          : statusInfo.tone === 'progress'
          ? 'bg-cyan-950/30 border-cyan-500/40 text-cyan-200 animate-pulse'
          : 'bg-slate-900 border-slate-800 text-slate-300'
      } ${className}`}
    >
      <div className="mt-0.5 shrink-0">
        {statusInfo.tone === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
        {statusInfo.tone === 'error' && <XCircle className="w-4 h-4 text-rose-400" />}
        {statusInfo.tone === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400" />}
        {statusInfo.tone === 'progress' && <RefreshCw className="w-4 h-4 text-cyan-400 animate-spin" />}
        {statusInfo.tone === 'normal' && <ShieldCheck className="w-4 h-4 text-slate-400" />}
      </div>
      <div className="flex-1 min-w-0 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-white tracking-tight">{operationName}</span>
          <span className="text-[11px] font-mono font-semibold">{statusInfo.label}</span>
        </div>
        {resultMessage && <p className="text-[11px] text-slate-300 mt-0.5">{resultMessage}</p>}
        {actionRequired && (
          <p className="text-[11px] text-rose-300 font-semibold mt-1">Action: {actionRequired}</p>
        )}
      </div>
    </div>
  );
};
