// src/components/neural/M2NeuralIntelligenceEngineView.tsx
import React, { useState, useEffect } from 'react';
import {
  Brain,
  Cpu,
  Layers,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ArrowRight,
  Terminal,
  Activity,
  Zap,
  Sliders,
  Database,
  Lock,
  Search,
  Check,
  Wifi,
  WifiOff,
  History,
  Send,
  Plus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  m2NeuralIntelligenceEngine,
} from '../../services/m2NeuralIntelligenceEngine';
import {
  M2NieTelemetrySummary,
  DnnModelArchitecture,
  ApprovedKnowledgeRecord,
  SelfImprovementProposal,
  RepairPatch,
  RollbackCheckpoint,
  OfflineQueuedItem,
  NieTaskIntent,
  M2AiResponse,
} from '../../types/m2NeuralIntelligenceTypes';

// Modular Sub-Tabs
import { NieDnnArchitectureTab } from './NieDnnArchitectureTab';
import { NieTrainingOptimizationTab } from './NieTrainingOptimizationTab';
import { NieModelAgnosticConsoleTab } from './NieModelAgnosticConsoleTab';
import { NieEvaluationLearningTab } from './NieEvaluationLearningTab';
import { NieSafeSelfRepairTab } from './NieSafeSelfRepairTab';
import { NieAutomatedTestSuiteTab } from './NieAutomatedTestSuiteTab';
import { NieUniversalPerformanceTab } from './NieUniversalPerformanceTab';
import { UniversalApiDiscoveryView } from '../api/UniversalApiDiscoveryView';

export const M2NeuralIntelligenceEngineView: React.FC = () => {
  // Telemetry & Architecture State
  const [telemetry, setTelemetry] = useState<M2NieTelemetrySummary>(() =>
    m2NeuralIntelligenceEngine.getTelemetry()
  );

  // Active Sub-Tab
  type NieSubTab =
    | 'universal-performance'
    | 'api-discovery'
    | 'dnn-architecture'
    | 'training-optimization'
    | 'cross-module-api'
    | 'learning-memory'
    | 'error-analysis'
    | 'self-improvement'
    | 'safe-repair'
    | 'test-suite'
    | 'offline-sync';

  const [activeTab, setActiveTab] = useState<NieSubTab>('universal-performance');

  // Live Records & Queues
  const [knowledgeRecords, setKnowledgeRecords] = useState<ApprovedKnowledgeRecord[]>(() =>
    m2NeuralIntelligenceEngine.getAllKnowledgeRecords()
  );
  const [proposals, setProposals] = useState<SelfImprovementProposal[]>(() =>
    m2NeuralIntelligenceEngine.getAllProposals()
  );
  const [patches, setPatches] = useState<RepairPatch[]>(() =>
    m2NeuralIntelligenceEngine.getAllPatches()
  );
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueuedItem[]>(() =>
    m2NeuralIntelligenceEngine.getOfflineQueue()
  );

  // Status Banners
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [isTrainingEpoch, setIsTrainingEpoch] = useState<boolean>(false);

  useEffect(() => {
    const unsub = m2NeuralIntelligenceEngine.subscribe(() => {
      setTelemetry(m2NeuralIntelligenceEngine.getTelemetry());
      setKnowledgeRecords(m2NeuralIntelligenceEngine.getAllKnowledgeRecords());
      setProposals(m2NeuralIntelligenceEngine.getAllProposals());
      setPatches(m2NeuralIntelligenceEngine.getAllPatches());
      setOfflineQueue(m2NeuralIntelligenceEngine.getOfflineQueue());
    });
    return () => unsub();
  }, []);

  const showNotification = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 4000);
  };

  // Action: Trigger Quick Training Epoch from banner
  const handleRunEpoch = () => {
    setIsTrainingEpoch(true);
    setTimeout(() => {
      const metrics = m2NeuralIntelligenceEngine.runTrainingEpoch();
      setIsTrainingEpoch(false);
      showNotification(`Completed Epoch #${metrics.epoch} • Loss: ${metrics.loss} • Accuracy: ${metrics.accuracy}%`);
    }, 450);
  };

  // Action: Simulate Failure & Safe Self-Repair Pipeline
  const handleSimulateSelfRepair = async () => {
    try {
      showNotification('Step 1: Detecting simulated runtime failure in MOD-M2-ALPHA...');
      const diag = await m2NeuralIntelligenceEngine.diagnose({
        eventId: `FAIL-${Date.now()}`,
        moduleId: 'MOD-M2-ALPHA',
        errorType: 'OUTPUT_DIVERGENCE',
        errorMessage: 'Simulated parameter divergence in speech synthesis stream buffer',
        severity: 'MEDIUM',
        environment: 'BROWSER_LOCAL',
        timestamp: new Date().toISOString(),
      });

      showNotification('Step 2 & 3: Diagnosed anomaly. Creating proposed patch & sandbox test...');
      const patch = await m2NeuralIntelligenceEngine.proposeFix(diag.diagnosticId);
      await m2NeuralIntelligenceEngine.verifyFix(patch.patchId);

      showNotification('Step 4 & 5: Taking backup checkpoint & applying patch with regression test...');
      const res = await m2NeuralIntelligenceEngine.applyFix(patch.patchId);

      showNotification(`Repair Complete! Patch ${res.patch.patchId} applied safely with Checkpoint ${res.checkpointId}`);
    } catch (err: any) {
      showNotification(`Repair error: ${err.message}`);
    }
  };

  // Action: Flush Offline Queue
  const handleFlushSync = async () => {
    const res = await m2NeuralIntelligenceEngine.flushOfflineQueue();
    showNotification(`Synchronized ${res.synced} items to M2 Global Comm Channel (${res.failed} failed)`);
  };

  return (
    <div
      id="M2_NEURAL_INTELLIGENCE_ENGINE_ROOT"
      className="w-full flex-1 bg-[#070b14] text-slate-100 p-3 sm:p-5 space-y-4 font-sans select-text pb-4"
      role="main"
      aria-label="M2 Neural Intelligence Engine Core Dashboard"
    >
      {/* ========================================================================= */}
      {/* 1. TOP HEADER & TELEMETRY DASHBOARD BANNER                                 */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-r from-[#0d1527] via-[#091120] to-[#0d1527] p-6 rounded-3xl border border-cyan-500/30 shadow-2xl relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute -top-16 -right-16 w-80 h-80 rounded-full bg-cyan-500/10 blur-[100px] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
              <Brain className="w-6 h-6 text-cyan-400" />
              M2 Neural Intelligence Engine (M2-NIE)
            </h1>
          </div>

          {/* Quick Execution Actions */}
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <motion.button
              type="button"
              onClick={handleRunEpoch}
              disabled={isTrainingEpoch}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-mono text-xs font-bold shadow-lg shadow-cyan-500/20 cursor-pointer transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTrainingEpoch ? 'animate-spin' : ''}`} />
              <span>Train DNN Epoch</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={handleSimulateSelfRepair}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-mono text-xs font-bold shadow-lg shadow-emerald-500/20 cursor-pointer transition-all"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Simulate Self-Repair</span>
            </motion.button>
          </div>
        </div>

        {/* Telemetry Metric Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mt-6 pt-4 border-t border-slate-800/80 text-xs font-mono">
          <div className="bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800 flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase">AI REQUESTS</span>
            <span className="text-base font-black text-cyan-300 mt-0.5">
              {telemetry.totalAiRequestsProcessed}
            </span>
          </div>

          <div className="bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800 flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase">KNOWLEDGE VAULT</span>
            <span className="text-base font-black text-emerald-400 mt-0.5">
              {knowledgeRecords.length} Rules
            </span>
          </div>

          <div className="bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800 flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase">ACCURACY RATE</span>
            <span className="text-base font-black text-purple-300 mt-0.5">
              {telemetry.modelAccuracyRatePct}%
            </span>
          </div>

          <div className="bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800 flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase">LATENCY</span>
            <span className="text-base font-black text-amber-300 mt-0.5">
              {telemetry.averageInferenceLatencyMs}ms
            </span>
          </div>

          <div className="bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800 flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase">DIAGNOSTICS</span>
            <span className="text-base font-black text-rose-300 mt-0.5">
              {telemetry.totalErrorsDiagnosed} Events
            </span>
          </div>

          <div className="bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800 flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase">PATCHES APPLIED</span>
            <span className="text-base font-black text-teal-300 mt-0.5">
              {patches.length} Safe
            </span>
          </div>

          <div className="bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800 flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase">OFFLINE QUEUE</span>
            <span className="text-base font-black text-cyan-300 mt-0.5">
              {offlineQueue.length} Queued
            </span>
          </div>
        </div>
      </div>

      {/* Action Notification Banner */}
      <AnimatePresence>
        {actionNotice && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3.5 rounded-2xl bg-cyan-950/90 border border-cyan-500/50 text-cyan-200 text-xs font-mono flex items-center gap-3 shadow-lg"
          >
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <div className="flex-1 font-bold">{actionNotice}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* 2. SUB-NAVIGATION TABS                                                     */}
      {/* ========================================================================= */}
      <div className="bg-[#0b1222] border-b border-slate-800 px-3 py-2 rounded-2xl flex items-center gap-2 overflow-x-auto">
        {[
          { id: 'universal-performance', label: 'Universal Pipeline & Benchmarks', icon: Zap, badge: '7-Stage' },
          { id: 'api-discovery', label: 'API Discovery & Onboarding', icon: Sparkles, badge: 'Universal' },
          { id: 'dnn-architecture', label: '1. Deep Learning & Transformer', icon: Brain, badge: 'Transformer' },
          { id: 'training-optimization', label: '2. Training & Optimization', icon: Sliders, badge: 'Backprop' },
          { id: 'cross-module-api', label: '3. Model-Agnostic Console', icon: Terminal, badge: 'All Modules' },
          { id: 'learning-memory', label: '4. Evaluation-Gated Learning', icon: Sparkles, badge: `${knowledgeRecords.length}` },
          { id: 'error-analysis', label: '5. Error Analysis & Diagnostics', icon: AlertTriangle, badge: 'Anomaly Radar' },
          { id: 'self-improvement', label: '6. Controlled Self-Improvement', icon: RefreshCw, badge: '7-Stage Cycle' },
          { id: 'safe-repair', label: '7. Safe Self-Repair & Rollback', icon: ShieldCheck, badge: `${patches.length} Patches` },
          { id: 'test-suite', label: '8. Automated Test Suite', icon: CheckCircle2, badge: '7 Suites' },
          { id: 'offline-sync', label: '9. Offline & Sync Engine', icon: Wifi, badge: 'Autonomous' },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as NieSubTab)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/20 via-blue-500/10 to-cyan-500/20 text-cyan-300 border-2 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border border-transparent'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              <span>{tab.label}</span>
              <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                isActive ? 'bg-cyan-500/30 text-cyan-200' : 'bg-slate-800 text-slate-400'
              }`}>
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 0: UNIVERSAL NEURAL PIPELINE & PERFORMANCE ENGINE                     */}
      {/* ========================================================================= */}
      {activeTab === 'universal-performance' && <NieUniversalPerformanceTab />}

      {/* ========================================================================= */}
      {/* TAB: UNIVERSAL API DISCOVERY & ONBOARDING LAYER                           */}
      {/* ========================================================================= */}
      {activeTab === 'api-discovery' && <UniversalApiDiscoveryView />}

      {/* ========================================================================= */}
      {/* TAB 1: DEEP NEURAL NETWORK & TRANSFORMER ARCHITECTURE                      */}
      {/* ========================================================================= */}
      {activeTab === 'dnn-architecture' && <NieDnnArchitectureTab />}

      {/* ========================================================================= */}
      {/* TAB 2: TRAINING, OPTIMIZATION & MODEL CHECKPOINTS                           */}
      {/* ========================================================================= */}
      {activeTab === 'training-optimization' && <NieTrainingOptimizationTab />}

      {/* ========================================================================= */}
      {/* TAB 3: STANDARDIZED CROSS-MODULE AI CONSOLE (MODEL-AGNOSTIC)               */}
      {/* ========================================================================= */}
      {activeTab === 'cross-module-api' && <NieModelAgnosticConsoleTab />}

      {/* ========================================================================= */}
      {/* TAB 4: EVALUATION-GATED LEARNING & TRUSTED KNOWLEDGE VAULT                 */}
      {/* ========================================================================= */}
      {activeTab === 'learning-memory' && <NieEvaluationLearningTab />}

      {/* ========================================================================= */}
      {/* TAB 4: ERROR ANALYSIS & DIAGNOSTICS ENGINE                                 */}
      {/* ========================================================================= */}
      {activeTab === 'error-analysis' && (
        <div className="space-y-6">
          <div className="bg-[#0b1222] p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  Error Analysis &amp; Anomaly Detection
                </h3>
                <p className="text-xs text-slate-400 font-sans mt-0.5">
                  Monitors runtime exceptions, performance degradation, and schema violations across modules.
                </p>
              </div>

              <button
                type="button"
                onClick={handleSimulateSelfRepair}
                className="px-4 py-2 rounded-xl bg-amber-600/80 hover:bg-amber-600 text-white font-mono text-xs font-bold transition-all cursor-pointer"
              >
                Trigger Diagnostic Test
              </button>
            </div>

            {/* Diagnostic Categories Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="text-xs font-mono text-slate-400 uppercase">Recurring Anomalies</div>
                <div className="text-2xl font-black text-rose-400">0 Active</div>
                <div className="text-[11px] text-slate-500 font-sans">No chronic defects detected across cluster</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="text-xs font-mono text-slate-400 uppercase">Total Diagnosed</div>
                <div className="text-2xl font-black text-amber-300">{telemetry.totalErrorsDiagnosed} Events</div>
                <div className="text-[11px] text-slate-500 font-sans">Mapped to runtime boundaries and patched</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="text-xs font-mono text-slate-400 uppercase">Boundary Compliance</div>
                <div className="text-2xl font-black text-emerald-400">100% SECURE</div>
                <div className="text-[11px] text-slate-500 font-sans">Zero critical boundary violations reported</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: CONTROLLED SELF-IMPROVEMENT ENGINE                                  */}
      {/* ========================================================================= */}
      {activeTab === 'self-improvement' && (
        <div className="space-y-6">
          <div className="bg-[#0b1222] p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-purple-400" />
                  Controlled Self-Improvement Cycle (Rule 6)
                </h3>
                <p className="text-xs text-slate-400 font-sans mt-0.5">
                  Follows strictly: OBSERVE → ANALYZE → PROPOSE → TEST → VERIFY → VERSION → APPLY
                </p>
              </div>

              <button
                type="button"
                onClick={async () => {
                  const prop = await m2NeuralIntelligenceEngine.createSelfImprovementProposal(
                    'MOD-M2-ALPHA',
                    'Dynamic Speech Stream Audio Buffer Tuning',
                    'Latency reduction during Hausa voice synthesis',
                    { bufferSize: 2048 },
                    { bufferSize: 1024 }
                  );
                  await m2NeuralIntelligenceEngine.runImprovementTestAndVerify(prop.proposalId);
                  await m2NeuralIntelligenceEngine.applyImprovement(prop.proposalId);
                  showNotification(`Applied verified improvement proposal ${prop.proposalId}!`);
                }}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold transition-all cursor-pointer"
              >
                Create &amp; Verify Proposal
              </button>
            </div>

            {/* Proposals Ledger Table */}
            <div className="space-y-3 pt-2">
              {proposals.length === 0 ? (
                <div className="p-8 text-center text-xs font-mono text-slate-500 bg-slate-950 rounded-2xl border border-slate-800">
                  No self-improvement proposals generated yet. Click above to run a controlled test.
                </div>
              ) : (
                proposals.map((prop) => (
                  <div
                    key={prop.proposalId}
                    className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs font-mono"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-purple-300 font-bold">{prop.proposalId}</span>
                        <span className="text-white font-bold">{prop.title}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-emerald-400 font-bold">
                          Confidence: {(prop.confidence * 100).toFixed(0)}%
                        </span>
                        <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/40 uppercase">
                          Stage: {prop.stage}
                        </span>
                      </div>
                    </div>

                    <div className="text-slate-300 font-sans">{prop.reason}</div>

                    {prop.testHarnessResult && (
                      <div className="p-2.5 rounded-xl bg-slate-900 text-[11px] text-emerald-300 flex items-center justify-between">
                        <span>Tests: {prop.testHarnessResult.passed}/{prop.testHarnessResult.totalTests} Passed</span>
                        <span>Performance Delta: +{prop.testHarnessResult.performanceDeltaPct}%</span>
                        <span>Assigned Version: {prop.versionAssigned}</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: SAFE SELF-REPAIR & MANDATORY ROLLBACK SENTINEL                      */}
      {/* ========================================================================= */}
      {activeTab === 'safe-repair' && <NieSafeSelfRepairTab />}

      {/* ========================================================================= */}
      {/* TAB 8: AUTOMATED COMPREHENSIVE TEST SUITE                                  */}
      {/* ========================================================================= */}
      {activeTab === 'test-suite' && <NieAutomatedTestSuiteTab />}

      {/* ========================================================================= */}
      {/* TAB 7: OFFLINE & SYNCHRONIZATION ENGINE                                    */}
      {/* ========================================================================= */}
      {activeTab === 'offline-sync' && (
        <div className="space-y-6">
          <div className="bg-[#0b1222] p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Wifi className="w-4 h-4 text-cyan-400" />
                  Offline Autonomous &amp; Global Synchronization (Rules 11 &amp; 12)
                </h3>
                <p className="text-xs text-slate-400 font-sans mt-0.5">
                  Ensures full local intelligence and diagnostics offline, then queues and synchronizes records when reconnected.
                </p>
              </div>

              <button
                type="button"
                onClick={handleFlushSync}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Flush Offline Queue</span>
              </button>
            </div>

            {/* Offline Queue Display */}
            <div className="space-y-2 pt-2">
              <div className="text-xs font-mono text-slate-400 uppercase font-bold">
                Pending Offline Queue ({offlineQueue.length} items)
              </div>
              {offlineQueue.length === 0 ? (
                <div className="p-8 text-center text-xs font-mono text-slate-500 bg-slate-950 rounded-2xl border border-slate-800">
                  Offline queue is clean. All telemetry and learning records synchronized.
                </div>
              ) : (
                offlineQueue.map((item) => (
                  <div
                    key={item.queueId}
                    className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono"
                  >
                    <div>
                      <span className="text-cyan-300 font-bold">{item.queueId}</span>
                      <span className="text-slate-300 ml-2">[{item.type}]</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/30">
                      {item.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
