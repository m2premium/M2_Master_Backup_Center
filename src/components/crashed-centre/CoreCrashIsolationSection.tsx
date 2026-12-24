// src/components/crashed-centre/CoreCrashIsolationSection.tsx
// ============================================================================
// M2 SINGLE CMD — GLOBAL CRASH ISOLATION, SAFE STARTUP & QUOTA-SAFE RECOVERY
// Section: Centralized Crash Isolation, AI Circuit Breaker & 10-Point Invariant Tests
// ============================================================================

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Zap,
  Activity,
  Cpu,
  Lock,
  Layers,
  Sparkles,
  AlertTriangle,
  RefreshCw,
  Terminal,
} from 'lucide-react';
import {
  m2CrashIsolationLayer,
  GlobalCrashIsolationSnapshot,
  VerificationTestResult,
} from '../../services/m2CrashIsolationLayer';

export const CoreCrashIsolationSection: React.FC = () => {
  const [snapshot, setSnapshot] = useState<GlobalCrashIsolationSnapshot>(() =>
    m2CrashIsolationLayer.getSnapshot()
  );
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [testResults, setTestResults] = useState<VerificationTestResult[] | null>(null);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'TESTS' | 'CIRCUIT_BREAKER' | 'EVENT_BUS'>('OVERVIEW');

  useEffect(() => {
    const unsub = m2CrashIsolationLayer.subscribe(() => {
      setSnapshot(m2CrashIsolationLayer.getSnapshot());
    });
    return unsub;
  }, []);

  const handleRunTests = async () => {
    setIsRunningTests(true);
    try {
      const results = await m2CrashIsolationLayer.runVerificationTests();
      setTestResults(results);
      setActiveTab('TESTS');
    } finally {
      setIsRunningTests(false);
    }
  };

  const handleSimulateQuota = () => {
    m2CrashIsolationLayer.recordAiFailure(
      '429',
      'RESOURCE_EXHAUSTED: Google Gemini token limit per model per user reached (simulated test).'
    );
  };

  const handleResetCircuitBreaker = () => {
    m2CrashIsolationLayer.resetAiCircuitBreaker();
  };

  const handleSimulateModuleCrash = () => {
    m2CrashIsolationLayer.publishErrorBusEvent({
      sourceType: 'MODULE',
      sourceId: 'SIM-CRASH-TEST',
      sourceName: 'Simulated Crash Test Module',
      category: 'RENDER_EXCEPTION',
      errorCode: 'SIMULATED_FAIL',
      message: 'Simulated runtime execution fault safely caught by Error Boundary',
      isFatalToCore: false,
      quarantined: false,
      recoveryActionTaken: 'Module isolated. M2 Core & sibling modules operational.',
    });
  };

  return (
    <div className="space-y-6 text-slate-100 font-sans">
      {/* Top Banner: Core Crash Isolation & Quota Safe Guard */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-md bg-indigo-500/20 text-indigo-300 font-mono text-xs font-bold border border-indigo-500/30">
                CORE-CRASH-ISOLATION
              </span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold border border-emerald-500/30">
                SCOPE: GLOBAL
              </span>
              <span className="px-2.5 py-1 rounded-md bg-cyan-500/20 text-cyan-300 font-mono text-xs font-bold border border-cyan-500/30">
                10/10 INVARIANTS ENFORCED
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              M2 Global Crash Isolation, Safe Startup & Quota Recovery
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              No single module, external app, AI model, quota exhaustion (429), API timeout, or runtime error can crash M2 Core or prevent healthy modules from continuing to run.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              onClick={handleRunTests}
              disabled={isRunningTests}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-cyan-900/30 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{isRunningTests ? 'Running Invariant Tests...' : 'Run 10-Point Verification'}</span>
            </button>

            <button
              onClick={handleSimulateQuota}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-500/40 font-bold text-xs transition-all active:scale-95 cursor-pointer"
              title="Simulate HTTP 429 quota exhaustion to test Circuit Breaker & Quota Safe Mode"
            >
              <Zap className="w-4 h-4 text-rose-400" />
              <span>Simulate 429 Quota</span>
            </button>
          </div>
        </div>
      </div>

      {/* Global Status Grid: 4 Core Columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* 1. M2 CORE */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-md flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">M2 Core Kernel</span>
            <div className="text-lg font-bold text-white flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${snapshot.coreStatus === 'HEALTHY' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span>{snapshot.coreStatus}</span>
            </div>
          </div>
          <ShieldCheck className="w-7 h-7 text-emerald-400/80" />
        </div>

        {/* 2. AI ENGINE & CIRCUIT BREAKER */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-md flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">AI Engine / Quota</span>
            <div className="text-lg font-bold text-white flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${
                snapshot.aiStatus === 'ONLINE'
                  ? 'bg-emerald-400'
                  : snapshot.aiStatus === 'QUOTA_LIMITED'
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-rose-400'
              }`} />
              <span className="text-sm sm:text-base">{snapshot.aiStatus}</span>
            </div>
          </div>
          <Sparkles className="w-7 h-7 text-cyan-400/80" />
        </div>

        {/* 3. RUNNING MODULES */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-md flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">Isolated Modules</span>
            <div className="text-lg font-bold text-white">
              <span className="text-emerald-400">{snapshot.runningModulesCount}</span>
              <span className="text-slate-500 font-normal text-xs ml-1">Running / {snapshot.totalModules} total</span>
            </div>
          </div>
          <Layers className="w-7 h-7 text-indigo-400/80" />
        </div>

        {/* 4. CIRCUIT BREAKER STATE */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-md flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">AI Circuit Breaker</span>
            <div className="text-lg font-bold text-white flex items-center gap-2">
              <span className={`text-xs font-mono px-2 py-0.5 rounded font-bold ${
                snapshot.circuitBreaker.state === 'CLOSED'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : snapshot.circuitBreaker.state === 'HALF_OPEN'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              }`}>
                {snapshot.circuitBreaker.state}
              </span>
            </div>
          </div>
          <Activity className="w-7 h-7 text-amber-400/80" />
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
        {[
          { id: 'OVERVIEW', label: 'Architecture Overview & Runtimes' },
          { id: 'TESTS', label: `10-Point Invariant Tests ${testResults ? `(${testResults.filter(t => t.passed).length}/10 Passed)` : ''}` },
          { id: 'CIRCUIT_BREAKER', label: 'AI Circuit Breaker & Quota Controls' },
          { id: 'EVENT_BUS', label: `Error Bus Live Feed (${snapshot.recentBusEvents.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: ARCHITECTURE OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span>Independent Module Runtimes & Startup State Machine</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Each module executes in its own runtime sandbox. Failures transition through: <code className="text-cyan-300">REGISTERED → QUEUED → STARTING → HEALTH_CHECK → RUNNING</code> (Failure: <code className="text-rose-300">FAILED → ISOLATED → RECOVERY_QUEUE</code>).
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto custom-scrollbar pr-1">
              {Object.values(snapshot.moduleRuntimes).map((mod) => (
                <div
                  key={mod.moduleId}
                  className="p-3 rounded-lg bg-slate-950/80 border border-slate-800/80 text-xs flex items-center justify-between"
                >
                  <div className="min-w-0 pr-2">
                    <div className="font-semibold text-slate-200 truncate">{mod.name}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{mod.moduleId}</div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 ${
                      mod.state === 'RUNNING'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : mod.state === 'ISOLATED'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : mod.state === 'DEGRADED'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {mod.state}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 10-POINT INVARIANT TESTS */}
      {activeTab === 'TESTS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex-wrap">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>10 Mandatory Architectural Invariant Tests (Section 21)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Automatically verifies fault isolation, quota safety, non-blocking startup, and independent recovery.
              </p>
            </div>
            <button
              onClick={handleRunTests}
              disabled={isRunningTests}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRunningTests ? 'animate-spin' : ''}`} />
              <span>{isRunningTests ? 'Testing...' : 'Rerun All Tests'}</span>
            </button>
          </div>

          <div className="space-y-3">
            {(testResults || []).map((t) => (
              <div
                key={t.testId}
                className={`p-4 rounded-xl border transition-all ${
                  t.passed
                    ? 'bg-slate-900/90 border-emerald-500/30'
                    : 'bg-rose-950/20 border-rose-500/40'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-cyan-400">{t.testId}:</span>
                      <span className="font-bold text-sm text-white">{t.name}</span>
                      <span className="text-[10px] text-slate-500 font-mono">({t.durationMs}ms)</span>
                    </div>
                    <div className="text-xs text-slate-300">
                      <strong className="text-slate-400">Expected:</strong> {t.expected}
                    </div>
                    <div className="text-xs text-emerald-300/90">
                      <strong className="text-slate-400">Actual:</strong> {t.actual}
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold flex items-center gap-1 shrink-0 ${
                      t.passed
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {t.passed ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <XCircle className="w-3.5 h-3.5 text-rose-400" />}
                    <span>{t.passed ? 'PASSED' : 'FAILED'}</span>
                  </span>
                </div>

                {t.executionLogs.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-400 space-y-0.5">
                    {t.executionLogs.map((log, idx) => (
                      <div key={idx} className="truncate">{log}</div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {!testResults && !isRunningTests && (
              <div className="text-center py-10 p-6 rounded-xl bg-slate-900/60 border border-dashed border-slate-800">
                <ShieldAlert className="w-10 h-10 text-cyan-400 mx-auto mb-2 opacity-80" />
                <h4 className="text-sm font-bold text-white">Verification Engine Ready</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  Click below to execute all 10 invariant tests against the live M2 Core Crash Isolation Layer.
                </p>
                <button
                  onClick={handleRunTests}
                  className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Run 10-Point Verification
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CIRCUIT BREAKER CONTROLS */}
      {activeTab === 'CIRCUIT_BREAKER' && (
        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-400" />
                  <span>AI Quota Crash Protection & Circuit Breaker Telemetry</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Protects M2 from infinite retry loops, 429 quota exhaustion, and cascading API timeouts.
                </p>
              </div>

              <button
                onClick={handleResetCircuitBreaker}
                className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-semibold cursor-pointer active:scale-95"
              >
                Reset Circuit Breaker (CLOSED)
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-500">State:</span>
                <div className="text-sm font-bold text-white mt-1">{snapshot.circuitBreaker.state}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-500">Consecutive Fails:</span>
                <div className="text-sm font-bold text-rose-400 mt-1">{snapshot.circuitBreaker.consecutiveFailures}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-500">Blocked Requests:</span>
                <div className="text-sm font-bold text-amber-400 mt-1">{snapshot.circuitBreaker.totalBlockedRequests}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-500">Quota Safe Mode:</span>
                <div className="text-sm font-bold text-cyan-400 mt-1">
                  {snapshot.circuitBreaker.quotaSafeModeActive ? 'ACTIVE' : 'OFF'}
                </div>
              </div>
            </div>

            {snapshot.circuitBreaker.lastFailureMessage && (
              <div className="p-3 rounded-lg bg-rose-950/30 border border-rose-500/30 text-xs font-mono text-rose-300">
                <div className="font-bold mb-0.5">Last Caught Quota/API Exception:</div>
                <div className="truncate">{snapshot.circuitBreaker.lastFailureMessage}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: ERROR BUS LIVE FEED */}
      {activeTab === 'EVENT_BUS' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <span>M2_ERROR_BUS Invariant Stream</span>
              </h3>
              <button
                onClick={handleSimulateModuleCrash}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg text-slate-300 border border-slate-700 cursor-pointer"
              >
                Publish Test Event
              </button>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto custom-scrollbar font-mono text-xs">
              {snapshot.recentBusEvents.map((evt) => (
                <div key={evt.id} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {evt.sourceType}
                      </span>
                      <span className="font-bold text-slate-200">{evt.sourceName}</span>
                      <span className="text-slate-500 text-[10px]">{new Date(evt.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <div className="text-slate-400 truncate">{evt.message}</div>
                    <div className="text-[10px] text-emerald-400/90">{evt.recoveryActionTaken}</div>
                  </div>
                  <span className="text-[10px] font-bold text-cyan-400 px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800 shrink-0">
                    {evt.errorCode}
                  </span>
                </div>
              ))}

              {snapshot.recentBusEvents.length === 0 && (
                <div className="text-center py-8 text-slate-500">
                  No error events captured. All execution boundaries are healthy.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
