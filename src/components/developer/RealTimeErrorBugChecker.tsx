// src/components/developer/RealTimeErrorBugChecker.tsx
import React, { useState, useMemo } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Wrench,
  Search,
  Filter,
  Code2,
  Flame,
  ShieldAlert,
  Play,
  RotateCcw,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  FileCode,
  Terminal,
  Info
} from 'lucide-react';
import {
  m2AlphaCodeAssistant,
  AlphaCodeIssue
} from '../../services/m2AlphaCodeAssistantService';
import { DevProjectFile } from '../../types';

interface RealTimeErrorBugCheckerProps {
  files: DevProjectFile[];
  activeFileContent?: string;
  activeFileId?: string;
  activeFileName?: string;
  onApplyFix: (newContent: string, summary: string) => void;
  onSelectFile?: (fileId: string) => void;
  onOpenPreCompletionModal?: () => void;
}

export const RealTimeErrorBugChecker: React.FC<RealTimeErrorBugCheckerProps> = ({
  files,
  activeFileContent = '',
  activeFileId = 'active-file',
  activeFileName = 'App.tsx',
  onApplyFix,
  onSelectFile,
  onOpenPreCompletionModal
}) => {
  const [filterType, setFilterType] = useState<
    'ALL' | 'SYNTAX_ERROR' | 'LOGIC_BUG' | 'ZERO_TRUST_VIOLATION' | 'WARNING'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [simulatedFixingId, setSimulatedFixingId] = useState<string | null>(null);

  // Compute live issues for the active file & project files
  const liveIssues = useMemo(() => {
    const list: AlphaCodeIssue[] = [];

    // Active file scan
    if (activeFileContent) {
      const activeIssues = m2AlphaCodeAssistant.realTimeBugScan(
        activeFileContent,
        activeFileName,
        activeFileId
      );
      list.push(...activeIssues);
    }

    // Other project files scan
    for (const f of files) {
      if (f.type === 'file' && f.content && f.id !== activeFileId) {
        const fIssues = m2AlphaCodeAssistant.realTimeBugScan(f.content, f.name, f.id);
        list.push(...fIssues);
      }
    }

    return list;
  }, [activeFileContent, activeFileName, activeFileId, files]);

  // Filter issues
  const filteredIssues = useMemo(() => {
    return liveIssues.filter((issue) => {
      const matchesSearch =
        issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.fileName.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (filterType === 'ALL') return true;
      if (filterType === 'SYNTAX_ERROR') return issue.type === 'SYNTAX_ERROR';
      if (filterType === 'LOGIC_BUG')
        return (
          issue.type === 'LOGIC_BUG' ||
          issue.type === 'UNHANDLED_EXCEPTION' ||
          issue.type === 'INFINITE_LOOP_RISK'
        );
      if (filterType === 'ZERO_TRUST_VIOLATION')
        return issue.type === 'ZERO_TRUST_VIOLATION' || issue.type === 'SECRET_LEAK';
      if (filterType === 'WARNING') return issue.severity === 'WARNING';
      return true;
    });
  }, [liveIssues, filterType, searchQuery]);

  const syntaxCount = liveIssues.filter((i) => i.type === 'SYNTAX_ERROR').length;
  const logicCount = liveIssues.filter(
    (i) =>
      i.type === 'LOGIC_BUG' ||
      i.type === 'UNHANDLED_EXCEPTION' ||
      i.type === 'INFINITE_LOOP_RISK'
  ).length;
  const securityCount = liveIssues.filter(
    (i) => i.type === 'ZERO_TRUST_VIOLATION' || i.type === 'SECRET_LEAK'
  ).length;

  const isPreCompletionBlocked = syntaxCount > 0 || securityCount > 0;

  const handleFixSingleIssue = (issue: AlphaCodeIssue) => {
    setSimulatedFixingId(issue.id);
    setTimeout(() => {
      const { fixedCode, changeSummary } = m2AlphaCodeAssistant.autoFixIssue(
        activeFileContent,
        issue
      );
      onApplyFix(fixedCode, changeSummary);
      setSimulatedFixingId(null);
    }, 400);
  };

  const handleFixAllInFile = () => {
    const { fixedCode, fixedCount, changelog } = m2AlphaCodeAssistant.autoFixAllErrors(
      activeFileContent,
      liveIssues.filter((i) => i.fileId === activeFileId)
    );
    if (fixedCount > 0) {
      onApplyFix(fixedCode, `Alpha AI resolved ${fixedCount} issue(s) automatically`);
    }
  };

  // Test bug injection helpers to demonstrate real-time detection & auto-healing
  const handleInjectTestSyntaxError = () => {
    const broken = activeFileContent + "\nconst brokenString = 'unclosed string literal;";
    onApplyFix(broken, 'Injected test unclosed string syntax bug');
  };

  const handleInjectTestBracketError = () => {
    const broken = activeFileContent + '\nfunction testUnclosedScope() {\n  console.log("missing brace");';
    onApplyFix(broken, 'Injected test missing curly brace syntax bug');
  };

  const handleInjectTestSecretLeak = () => {
    const broken = activeFileContent + "\nconst stripeApiKey = 'sk_live_9837498273498234';";
    onApplyFix(broken, 'Injected test plaintext secret leak');
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-slate-950 text-slate-100 p-6 space-y-6 overflow-y-auto">
      {/* Header & Pre-Completion Guard Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
              Real-Time Error & Bug Checker
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              AST & STATIC LINTER ACTIVE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Continuously inspects TypeScript/JavaScript AST trees for syntax errors, logic bugs, unhandled exceptions, and Zero-Trust boundary violations before project completion.
          </p>
        </div>

        {/* Pre-Completion Guard Status */}
        <div className="flex items-center gap-3">
          <div
            className={`px-3 py-2 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 ${
              isPreCompletionBlocked
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
            }`}
          >
            {isPreCompletionBlocked ? (
              <>
                <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>PRE-COMPLETION GUARD: BLOCKED ({syntaxCount} Syntax / {securityCount} Sec)</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>PRE-COMPLETION GUARD: CLEARED (BUILD READY)</span>
              </>
            )}
          </div>

          {liveIssues.length > 0 && (
            <button
              onClick={handleFixAllInFile}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition-all cursor-pointer hover:from-cyan-400 hover:to-blue-500"
            >
              <Wrench className="w-3.5 h-3.5" /> Auto-Fix Active File
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setFilterType('ALL')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              filterType === 'ALL'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Issues ({liveIssues.length})
          </button>
          <button
            onClick={() => setFilterType('SYNTAX_ERROR')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
              filterType === 'SYNTAX_ERROR'
                ? 'bg-rose-500 text-slate-950 shadow-[0_0_10px_rgba(244,63,94,0.4)]'
                : 'text-rose-400 hover:text-rose-300'
            }`}
          >
            <Code2 className="w-3 h-3" /> Syntax ({syntaxCount})
          </button>
          <button
            onClick={() => setFilterType('LOGIC_BUG')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
              filterType === 'LOGIC_BUG'
                ? 'bg-amber-500 text-slate-950 shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                : 'text-amber-400 hover:text-amber-300'
            }`}
          >
            <Flame className="w-3 h-3" /> Logic ({logicCount})
          </button>
          <button
            onClick={() => setFilterType('ZERO_TRUST_VIOLATION')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
              filterType === 'ZERO_TRUST_VIOLATION'
                ? 'bg-purple-500 text-white shadow-[0_0_10px_rgba(168,85,247,0.4)]'
                : 'text-purple-400 hover:text-purple-300'
            }`}
          >
            <ShieldAlert className="w-3 h-3" /> Security ({securityCount})
          </button>
        </div>

        {/* Search input */}
        <div className="relative w-64">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search problems by title, file..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
      </div>

      {/* Issues List Container */}
      {filteredIssues.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/60 border border-slate-800 rounded-2xl space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">Zero Defects Detected</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            All code in the active workspace conforms to TypeScript syntax rules, logic invariants, and M2 Zero-Trust architecture. Ready for compilation.
          </p>

          {/* Test Bug Injection toolbar for user test */}
          <div className="pt-4 border-t border-slate-800/80 max-w-lg mx-auto">
            <div className="text-[11px] font-mono text-slate-500 uppercase tracking-wider mb-2">
              Simulator: Inject Test Bug to verify Alpha Real-Time Checker
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={handleInjectTestSyntaxError}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-rose-500/40 text-slate-300 text-xs font-mono cursor-pointer"
              >
                + Inject Syntax Error
              </button>
              <button
                onClick={handleInjectTestBracketError}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-amber-500/40 text-slate-300 text-xs font-mono cursor-pointer"
              >
                + Inject Unclosed Scope
              </button>
              <button
                onClick={handleInjectTestSecretLeak}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-purple-500/40 text-slate-300 text-xs font-mono cursor-pointer"
              >
                + Inject Secret Leak
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredIssues.map((issue) => (
            <div
              key={issue.id}
              className={`p-4 rounded-xl border transition-all ${
                issue.severity === 'CRITICAL'
                  ? 'bg-rose-950/20 border-rose-500/40'
                  : issue.severity === 'ERROR'
                  ? 'bg-rose-950/15 border-rose-500/30'
                  : issue.type === 'ZERO_TRUST_VIOLATION'
                  ? 'bg-purple-950/20 border-purple-500/40'
                  : 'bg-amber-950/15 border-amber-500/30'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    {issue.type === 'SYNTAX_ERROR' ? (
                      <Code2 className="w-4 h-4 text-rose-400" />
                    ) : issue.type === 'ZERO_TRUST_VIOLATION' || issue.type === 'SECRET_LEAK' ? (
                      <ShieldAlert className="w-4 h-4 text-purple-400" />
                    ) : (
                      <Flame className="w-4 h-4 text-amber-400" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{issue.title}</span>
                      <span
                        className={`text-[9px] font-mono px-1.5 py-0.2 rounded uppercase font-bold ${
                          issue.severity === 'CRITICAL'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : issue.severity === 'ERROR'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {issue.severity}
                      </span>
                    </div>

                    <div className="text-xs text-slate-300 leading-relaxed">
                      {issue.description}
                    </div>

                    {/* Hausa explanation */}
                    <div className="text-[11px] text-cyan-400/90 font-mono">
                      Hausa: {issue.descriptionHausa}
                    </div>

                    <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 pt-1">
                      <span className="flex items-center gap-1 text-slate-300">
                        <FileCode className="w-3 h-3 text-cyan-400" />
                        {issue.fileName}
                      </span>
                      <span>Line: {issue.line}</span>
                      <span>Col: {issue.column}</span>
                    </div>
                  </div>
                </div>

                {/* Fix Button */}
                <div className="flex items-center gap-2">
                  {issue.autoFixable && (
                    <button
                      onClick={() => handleFixSingleIssue(issue)}
                      disabled={simulatedFixingId === issue.id}
                      className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-[0_0_10px_rgba(34,211,238,0.3)] transition-all cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
                      {simulatedFixingId === issue.id ? 'Fixing...' : 'Fix with Alpha AI'}
                    </button>
                  )}
                </div>
              </div>

              {/* Code Snippet Box */}
              {issue.originalSnippet && (
                <div className="mt-3 p-2.5 rounded-lg bg-slate-950 border border-slate-900 font-mono text-[11px] text-slate-300 overflow-x-auto">
                  <div className="text-[9px] text-slate-500 uppercase tracking-wider mb-1 font-bold">
                    Problematic Snippet:
                  </div>
                  <div className="text-rose-300 font-bold">{issue.originalSnippet}</div>
                  {issue.suggestedFix && (
                    <div className="mt-1.5 pt-1.5 border-t border-slate-900 text-emerald-400 text-[10px]">
                      Recommended Fix: {issue.suggestedFix}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
