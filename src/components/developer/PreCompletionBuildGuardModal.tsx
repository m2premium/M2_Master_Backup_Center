// src/components/developer/PreCompletionBuildGuardModal.tsx
import React from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  XCircle,
  Wrench,
  Play,
  ArrowRight,
  Code2,
  Sparkles
} from 'lucide-react';
import { AlphaCodeIssue } from '../../services/m2AlphaCodeAssistantService';

interface PreCompletionBuildGuardModalProps {
  isOpen: boolean;
  issues: AlphaCodeIssue[];
  onClose: () => void;
  onAutoFixAndProceed: () => void;
  onProceedAnyway: () => void;
  onReviewProblems: () => void;
}

export const PreCompletionBuildGuardModal: React.FC<PreCompletionBuildGuardModalProps> = ({
  isOpen,
  issues,
  onClose,
  onAutoFixAndProceed,
  onProceedAnyway,
  onReviewProblems
}) => {
  if (!isOpen) return null;

  const syntaxCount = issues.filter((i) => i.type === 'SYNTAX_ERROR').length;
  const securityCount = issues.filter(
    (i) => i.type === 'ZERO_TRUST_VIOLATION' || i.type === 'SECRET_LEAK'
  ).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-rose-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-scaleUp">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 shrink-0">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-base font-black text-white">
              Pre-Completion Guard: Defects Detected
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Alpha AI Real-Time Checker flagged issues that may cause compilation failure or violate M2 Zero-Trust policies before build completion.
            </p>
          </div>
        </div>

        {/* Issue summary badge */}
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">Syntax Errors:</span>
            <span className="text-rose-400 font-bold">{syntaxCount} blocker(s)</span>
          </div>
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">Security / Zero-Trust Flaws:</span>
            <span className="text-purple-400 font-bold">{securityCount} issue(s)</span>
          </div>
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">Total Flagged Defects:</span>
            <span className="text-amber-400 font-bold">{issues.length} item(s)</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-2">
          {/* Recommended Auto-Fix with Alpha AI */}
          <button
            onClick={onAutoFixAndProceed}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(34,211,238,0.3)] transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 fill-slate-950" />
            Auto-Fix with Alpha AI & Complete Build
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onReviewProblems}
              className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5" /> Review Defects
            </button>
            <button
              onClick={onProceedAnyway}
              className="py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs font-mono cursor-pointer border border-slate-800"
            >
              Force Build Anyway
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
