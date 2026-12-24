// src/components/neural/NieAutomatedTestSuiteTab.tsx
import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Play,
  RefreshCw,
  ShieldCheck,
  Cpu,
  Layers,
  WifiOff,
  Activity,
  ArrowRight,
} from 'lucide-react';
import { motion } from 'motion/react';
import { m2ValidationAndTestSuite } from '../../services/m2NeuralIntelligenceEngine';
import { M2DeepLearningTestSuiteSummary } from '../../types/m2NeuralIntelligenceTypes';

export const NieAutomatedTestSuiteTab: React.FC = () => {
  const [suiteResult, setSuiteResult] = useState<M2DeepLearningTestSuiteSummary | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [activeSuiteName, setActiveSuiteName] = useState<string | null>(null);

  const handleRunFullSuite = async () => {
    setIsRunning(true);
    try {
      const summary = await m2ValidationAndTestSuite.runFullSuite((suiteName) => {
        setActiveSuiteName(suiteName);
      });
      setSuiteResult(summary);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRunning(false);
      setActiveSuiteName(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Test Suite Header & Control */}
      <div className="bg-[#0b1222] p-5 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-extrabold text-white">
                M2 Neural Deep Learning Validation & Test Suite
              </h3>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Automated end-to-end verification covering architecture integrity, module integration, offline execution, model abstraction, evaluation gating, and rollback safety.
            </p>
          </div>

          <motion.button
            type="button"
            onClick={handleRunFullSuite}
            disabled={isRunning}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 text-white font-mono text-xs font-bold shadow-lg shadow-emerald-500/20 cursor-pointer transition-all disabled:opacity-50 shrink-0"
          >
            <Play className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} />
            <span>{isRunning ? `Running ${activeSuiteName || 'Suites'}...` : 'Run Comprehensive Test Suite'}</span>
          </motion.button>
        </div>

        {/* Overall Status Banner */}
        {suiteResult && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800 font-mono text-xs">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase">SUITES PASSED</div>
              <div className="text-lg font-black text-emerald-400 mt-0.5">
                {suiteResult.suitesPassed} / {suiteResult.totalSuites}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase">TOTAL TESTS</div>
              <div className="text-lg font-black text-cyan-300 mt-0.5">
                {suiteResult.totalTests} Tests
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase">PASS RATE</div>
              <div className="text-lg font-black text-purple-300 mt-0.5">
                {suiteResult.passRatePct.toFixed(1)}%
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase">EXECUTION TIME</div>
              <div className="text-lg font-black text-slate-200 mt-0.5">
                {suiteResult.totalDurationMs}ms
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Suites Breakdown Cards */}
      {suiteResult && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              id: 'arch',
              title: '1. Architecture Validation',
              category: suiteResult.suiteCategories.architectureValidation,
            },
            {
              id: 'integration',
              title: '2. Module Integration',
              category: suiteResult.suiteCategories.moduleIntegration,
            },
            {
              id: 'offline',
              title: '3. Offline Autonomous',
              category: suiteResult.suiteCategories.offlineOperation,
            },
            {
              id: 'model',
              title: '4. Model Interface Abstraction',
              category: suiteResult.suiteCategories.modelInterface,
            },
            {
              id: 'learning',
              title: '5. Learning Gate & Memory',
              category: suiteResult.suiteCategories.learningEvaluation,
            },
            {
              id: 'rollback',
              title: '6. Rollback & Safe Repair',
              category: suiteResult.suiteCategories.rollbackSafety,
            },
            ...(suiteResult.suiteCategories.performanceBenchmarks
              ? [
                  {
                    id: 'perf',
                    title: '7. Universal Pipeline & Performance Engine',
                    category: suiteResult.suiteCategories.performanceBenchmarks,
                  },
                ]
              : []),
          ].map((suite) => {
            const passed = suite.category.tests.filter((t) => t.status === 'PASSED').length;
            const total = suite.category.tests.length;
            return (
              <div
                key={suite.id}
                className="p-4 rounded-2xl bg-[#0b1222] border border-slate-800 flex flex-col justify-between space-y-3 font-mono"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white uppercase">
                      {suite.title}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        suite.category.passed
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                          : 'bg-red-950 text-red-300 border border-red-500/40'
                      }`}
                    >
                      {suite.category.passed ? 'PASSED' : 'FAILED'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {passed}/{total} tests passed
                  </div>
                </div>

                {/* Individual Test Items */}
                <div className="space-y-1 pt-2 border-t border-slate-800 max-h-[160px] overflow-y-auto">
                  {suite.category.tests.map((testItem) => (
                    <div
                      key={testItem.testId}
                      className="flex items-start gap-1.5 text-[10px] text-slate-300"
                    >
                      {testItem.status === 'PASSED' ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-3 h-3 text-red-400 shrink-0 mt-0.5" />
                      )}
                      <span className="leading-tight">{testItem.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
