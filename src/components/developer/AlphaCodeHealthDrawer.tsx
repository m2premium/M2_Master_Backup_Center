// src/components/developer/AlphaCodeHealthDrawer.tsx
import React, { useState } from 'react';
import {
  Sparkles,
  Shield,
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Wrench,
  Volume2,
  RefreshCw,
  Power,
  Layers,
  ArrowRight,
  Code2,
  Terminal,
  HelpCircle,
  Check,
  Flame,
  FileCode
} from 'lucide-react';
import {
  m2AlphaCodeAssistant,
  AlphaCodeHealthResult,
  AlphaCodeIssue
} from '../../services/m2AlphaCodeAssistantService';
import { DevProjectFile } from '../../types';

interface AlphaCodeHealthDrawerProps {
  files: DevProjectFile[];
  activeFileContent?: string;
  activeFileId?: string;
  activeFileName?: string;
  onAutoFixApplied: (newContent: string, summary: string) => void;
  onNavigateToTab: (tab: 'editor' | 'error-checker' | 'code-gen' | 'quality-audit') => void;
}

export const AlphaCodeHealthDrawer: React.FC<AlphaCodeHealthDrawerProps> = ({
  files,
  activeFileContent,
  activeFileId,
  activeFileName,
  onAutoFixApplied,
  onNavigateToTab
}) => {
  const [isActive, setIsActive] = useState<boolean>(() => m2AlphaCodeAssistant.getIsAlphaActive());
  const [healthResult, setHealthResult] = useState<AlphaCodeHealthResult | null>(() =>
    m2AlphaCodeAssistant.getLastHealthResult()
  );
  const [isScanning, setIsScanning] = useState(false);
  const [isFixingAll, setIsFixingAll] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const toggleAlphaAssistant = () => {
    const nextState = !isActive;
    setIsActive(nextState);
    m2AlphaCodeAssistant.setIsAlphaActive(nextState);

    const message = nextState
      ? 'Alpha AI Assistant has been activated and is ready to monitor code health and auto-fix errors.'
      : 'Alpha AI Assistant paused.';

    setStatusNotice(message);
    m2AlphaCodeAssistant.speak(message, 'en-US');
    setTimeout(() => setStatusNotice(null), 4000);
  };

  const handleScanCodeHealth = async () => {
    setIsScanning(true);
    setStatusNotice('Alpha AI is analyzing workspace AST and code health...');

    try {
      const result = await m2AlphaCodeAssistant.checkCodeHealth(
        files,
        activeFileContent,
        activeFileId,
        activeFileName
      );
      setHealthResult(result);

      const summary = result.spokenSummaryEnglish || 'Code health scan completed.';
      setStatusNotice(summary);
      m2AlphaCodeAssistant.speak(summary, 'en-US');
    } catch (e: any) {
      setStatusNotice(`Error: ${e.message}`);
    } finally {
      setIsScanning(false);
      setTimeout(() => setStatusNotice(null), 6000);
    }
  };

  const handleFixAllErrors = async () => {
    if (!activeFileContent || !healthResult) return;
    setIsFixingAll(true);

    const allIssues = [
      ...healthResult.syntaxErrors,
      ...healthResult.logicBugs,
      ...healthResult.securityFlaws
    ];

    const { fixedCode, fixedCount } = m2AlphaCodeAssistant.autoFixAllErrors(
      activeFileContent,
      allIssues
    );

    if (fixedCount > 0) {
      onAutoFixApplied(fixedCode, `Alpha AI fixed ${fixedCount} issue(s) automatically`);
      // Re-scan
      const refreshed = await m2AlphaCodeAssistant.checkCodeHealth(
        files,
        fixedCode,
        activeFileId,
        activeFileName
      );
      setHealthResult(refreshed);

      const msg = `Alpha AI successfully auto-fixed ${fixedCount} issue(s)! Code health boosted to ${refreshed.healthScore}%.`;

      setStatusNotice(msg);
      m2AlphaCodeAssistant.speak(msg, 'en-US');
    } else {
      const msg = 'Zero auto-fixable errors detected in active buffer.';
      setStatusNotice(msg);
      m2AlphaCodeAssistant.speak(msg, 'en-US');
    }

    setIsFixingAll(false);
    setTimeout(() => setStatusNotice(null), 5000);
  };

  const score = healthResult?.healthScore || 94;
  const grade = healthResult?.healthGrade || 'A';

  const getScoreColor = (sc: number) => {
    if (sc >= 90) return 'text-emerald-400 border-emerald-500/50 bg-emerald-500/10';
    if (sc >= 75) return 'text-cyan-400 border-cyan-500/50 bg-cyan-500/10';
    if (sc >= 60) return 'text-amber-400 border-amber-500/50 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/50 bg-rose-500/10';
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5 shadow-2xl relative overflow-hidden">
      {/* Background Neural Glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Banner: Status & Activation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className={`p-3 rounded-2xl border transition-all ${isActive ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.25)]' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>
              <Sparkles className={`w-6 h-6 ${isActive ? 'animate-pulse' : ''}`} />
            </div>
            {isActive && (
              <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full animate-ping" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-black text-white tracking-wide flex items-center gap-2">
                Alpha AI Assistant
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 uppercase">
                  M2 Zero-Trust
                </span>
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Intelligent code health diagnostics, real-time error detection & auto-healing engine.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Toggle Alpha AI Button */}
          <button
            onClick={toggleAlphaAssistant}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer border ${
              isActive
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            {isActive ? 'Alpha AI: Active' : 'Activate Alpha AI'}
          </button>
        </div>
      </div>

      {/* Status Notice Toast / Banner */}
      {statusNotice && (
        <div className="p-3 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-200 text-xs flex items-center justify-between gap-3 animate-fadeIn">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{statusNotice}</span>
          </div>
          <button
            onClick={() =>
              m2AlphaCodeAssistant.speak(statusNotice, 'en-US')
            }
            className="text-[10px] text-cyan-400 hover:text-cyan-300 underline font-mono shrink-0 cursor-pointer"
          >
            Re-play Voice
          </button>
        </div>
      )}

      {/* Main Grid: Code Health Radar & Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Health Score Gauge */}
        <div className={`p-4 rounded-2xl border flex flex-col justify-between ${getScoreColor(score)}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider">
              Code Health Score
            </span>
            <span className="text-xs font-mono font-black px-2 py-0.5 rounded bg-slate-950/60 border border-current">
              Grade {grade}
            </span>
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="text-4xl font-black tracking-tight">{score}%</span>
            <span className="text-xs font-mono uppercase text-slate-400">
              {healthResult?.status || 'OPTIMAL'}
            </span>
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-slate-950/60 h-2 rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-700"
              style={{ width: `${score}%` }}
            />
          </div>
        </div>

        {/* Syntax Errors Card */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Syntax Errors</span>
            <Code2 className="w-4 h-4 text-rose-400" />
          </div>
          <div className="my-2">
            <span className="text-2xl font-black text-white">
              {healthResult?.syntaxErrors.length || 0}
            </span>
            <span className="text-xs text-slate-500 ml-1.5 font-mono">detected</span>
          </div>
          <div className="text-[11px] text-slate-400 truncate">
            {healthResult?.syntaxErrors.length === 0
              ? '✓ Clean bracket & token AST'
              : `${healthResult?.syntaxErrors.length} syntax issues found`}
          </div>
        </div>

        {/* Logic Bugs Card */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Logic Bugs</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="my-2">
            <span className="text-2xl font-black text-white">
              {healthResult?.logicBugs.length || 0}
            </span>
            <span className="text-xs text-slate-500 ml-1.5 font-mono">detected</span>
          </div>
          <div className="text-[11px] text-slate-400 truncate">
            {healthResult?.logicBugs.length === 0
              ? '✓ 0 unhandled promise risks'
              : 'Potential infinite loop / deref'}
          </div>
        </div>

        {/* Zero-Trust Security Card */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>M2 Zero-Trust</span>
            <Shield className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-2">
            <span className="text-2xl font-black text-emerald-400">
              {healthResult?.securityFlaws.length === 0 ? '100%' : '90%'}
            </span>
            <span className="text-xs text-slate-500 ml-1.5 font-mono">compliant</span>
          </div>
          <div className="text-[11px] text-slate-400 truncate">
            {healthResult?.securityFlaws.length === 0
              ? '✓ Secrets & XSS protected'
              : 'Security attention required'}
          </div>
        </div>
      </div>

      {/* Primary Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          {/* Run Deep Code Health Scan */}
          <button
            onClick={handleScanCodeHealth}
            disabled={isScanning || !isActive}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs flex items-center gap-2 border border-slate-700 transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isScanning ? 'animate-spin' : ''}`} />
            {isScanning ? 'Scanning Code...' : 'Check Code Health'}
          </button>

          {/* 1-Click Fix All Errors */}
          <button
            onClick={handleFixAllErrors}
            disabled={isFixingAll || !isActive || (healthResult?.totalIssues || 0) === 0}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(34,211,238,0.3)] transition-all cursor-pointer disabled:opacity-40"
          >
            <Wrench className="w-3.5 h-3.5" />
            {isFixingAll ? 'Auto-Fixing...' : 'Fix All Errors with Alpha AI'}
          </button>
        </div>

        {/* Quick Nav to other Alpha Pillars */}
        <div className="flex items-center gap-1.5 text-xs">
          <button
            onClick={() => onNavigateToTab('error-checker')}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 font-mono text-[11px] border border-slate-800 flex items-center gap-1 cursor-pointer"
          >
            <span>🐛</span>
            <span>Real-Time Bug Checker</span>
          </button>
          <button
            onClick={() => onNavigateToTab('code-gen')}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 font-mono text-[11px] border border-slate-800 flex items-center gap-1 cursor-pointer"
          >
            <span>⚡</span>
            <span>Automated Generator</span>
          </button>
          <button
            onClick={() => onNavigateToTab('quality-audit')}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 font-mono text-[11px] border border-slate-800 flex items-center gap-1 cursor-pointer"
          >
            <span>🛡️</span>
            <span>M2 Zero-Trust Audit</span>
          </button>
        </div>
      </div>
    </div>
  );
};
