// src/components/crashed-centre/M2CrashedCentreMainView.tsx
// Authoritative M2 Crashed Centre Master Module View with M2 Alpha AI Voice & Auto-Healing Sentinel Integration
// Module ID: M2-CRASHED-CENTRE | Governed by M2-CRASHED-CENTRE-DIRECTIVE-2026

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Activity,
  Layers,
  Box,
  RotateCcw,
  Sparkles,
  Lock,
  History,
  FileText,
  ShieldCheck,
  Zap,
  Flame,
  Search,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  RefreshCw,
  Volume2,
  VolumeX,
  Play,
  Pause,
  BrainCircuit,
  Stethoscope,
  Radio,
  ChevronRight,
  Globe,
} from 'lucide-react';
import {
  CrashedCentreSectionTab,
  M2ProblemRecord,
  M2CrashedCentreStats,
  M2RecommendedAction,
} from '../../types/m2CrashedCentreTypes';
import { m2CrashedCentreService } from '../../services/m2CrashedCentreService';
import { m2AlphaService } from '../../services/m2AlphaService';
import { M2AlphaState } from '../../types/m2AlphaTypes';
import { CrashedDashboardSection } from './CrashedDashboardSection';
import { CrashedAffectedItemsSection } from './CrashedAffectedItemsSection';
import { CrashedProblemCardsSection } from './CrashedProblemCardsSection';
import { CrashedProblemDetailsModal } from './CrashedProblemDetailsModal';
import { CrashedHistorySection } from './CrashedHistorySection';
import { CrashedRecoveryStatusSection } from './CrashedRecoveryStatusSection';
import { CrashedQuarantineSection } from './CrashedQuarantineSection';
import { CrashedAiAnalysisModal } from './CrashedAiAnalysisModal';
import { CrashedDeviceRepairSentinelSection } from './CrashedDeviceRepairSentinelSection';
import { CrashedSimulationSection } from './CrashedSimulationSection';
import { CrashedAuditLedgerSection } from './CrashedAuditLedgerSection';
import { CrashedVerificationTestSuite } from './CrashedVerificationTestSuite';
import { M2AuthoritativeModuleErrorBoundary } from '../common/M2AuthoritativeModuleErrorBoundary';
import { M2ModuleHeroCard } from '../common/M2ModuleHeroCard';
import { CrashIntelligenceRecoveryPanel } from './CrashIntelligenceRecoveryPanel';

interface Props {
  onNavigateToTab?: (tab: string) => void;
}

export const M2CrashedCentreMainView: React.FC<Props> = ({ onNavigateToTab }) => {
  const [activeTab, setActiveTab] = useState<CrashedCentreSectionTab>('DASHBOARD');
  const [problems, setProblems] = useState<M2ProblemRecord[]>([]);
  const [stats, setStats] = useState<M2CrashedCentreStats>({
    totalProblems: 0,
    activeProblems: 0,
    criticalProblems: 0,
    recovered: 0,
    quarantined: 0,
    recoveryFailed: 0,
    recoverySuccessRate: 100,
    lastUpdated: new Date().toISOString(),
  });
  const [alphaState, setAlphaState] = useState<M2AlphaState>(m2AlphaService.getState());
  const [selectedProblem, setSelectedProblem] = useState<M2ProblemRecord | null>(null);
  const [aiAnalysisProblem, setAiAnalysisProblem] = useState<M2ProblemRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isAlphaAutoDiagnosing, setIsAlphaAutoDiagnosing] = useState(false);

  const reloadData = () => {
    setProblems(m2CrashedCentreService.getProblems());
    setStats(m2CrashedCentreService.getStats());
  };

  useEffect(() => {
    reloadData();
    const unsubCrashed = m2CrashedCentreService.subscribe(() => {
      reloadData();
    });
    const unsubAlpha = m2AlphaService.subscribe((s) => {
      setAlphaState(s);
    });

    // If Alpha Critical Issues voice is active on mount, perform initial vocal diagnosis check
    if (alphaState.criticalIssuesVoice.enabled) {
      const activeProblems = m2CrashedCentreService.getProblems().filter((p) => p.status !== 'RECOVERED');
      if (activeProblems.length > 0) {
        // Speak initial greeting and issue count softly
        const text =
          alphaState.activeLanguage === 'ha-NG'
            ? `Alpha tana duba Crashed Centre. An gano matsaloli ${activeProblems.length} da ke bukatar gyara.`
            : `Alpha Sentinel connected to Crashed Centre. ${activeProblems.length} active degraded component${activeProblems.length > 1 ? 's' : ''} detected.`;
        m2AlphaService.speak(text);
      }
    }

    return () => {
      unsubCrashed();
      unsubAlpha();
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleToggleAlpha = () => {
    const newState = !alphaState.criticalIssuesVoice.enabled;
    m2AlphaService.setCriticalIssuesVoiceEnabled(newState);
    if (newState) {
      showToast('Alpha AI Voice Sentinel Turned ON in Critical Issues');
      m2AlphaService.speak(
        alphaState.activeLanguage === 'ha-NG'
          ? 'An kunna Alpha a Crashed Centre. Ina a shirye don duba da gyara matsaloli.'
          : 'Alpha Voice Assistant activated in Critical Issues Crashed Centre. Monitoring subsystem health.'
      );
    } else {
      showToast('Alpha AI Voice Sentinel Turned OFF in Critical Issues');
      m2AlphaService.stopSpeaking();
    }
  };

  const handleAlphaDiagnoseAndHeal = async (autoHeal = true) => {
    setIsAlphaAutoDiagnosing(true);
    await m2AlphaService.diagnoseAndHealCriticalIssues({ autoHeal, spoken: true });
    setIsAlphaAutoDiagnosing(false);
    reloadData();
    showToast(
      autoHeal
        ? 'Alpha completed automated triage, diagnosis & self-healing.'
        : 'Alpha completed vocal problem analysis.'
    );
  };

  const handleRunSafeRecovery = (problemId: string) => {
    const res = m2CrashedCentreService.executeSafeRecovery(problemId);
    showToast(res.message);
    reloadData();
  };

  const handleRunSafeRecoveryAll = () => {
    const active = problems.filter((p) => p.status !== 'RECOVERED');
    active.forEach((p) => {
      m2CrashedCentreService.executeSafeRecovery(p.problemId);
    });
    reloadData();
    showToast(`Batch recovery executed on ${active.length} items.`);
  };

  const handleReleaseQuarantine = (componentId: string, authorizedBy: string) => {
    const res = m2CrashedCentreService.releaseQuarantine(componentId, authorizedBy);
    showToast(res.message);
    reloadData();
  };

  const handleExecuteAiAction = (action: M2RecommendedAction) => {
    if (aiAnalysisProblem) {
      m2CrashedCentreService.executeSafeRecovery(aiAnalysisProblem.problemId);
      showToast(`Executed AI-Recommended Action: ${action.title}`);
      reloadData();
    }
  };

  return (
    <M2AuthoritativeModuleErrorBoundary
      moduleId="M2-CRASHED-CENTRE"
      moduleName="M2 Crashed Centre"
      onNavigateToDashboard={() => onNavigateToTab?.('dashboard')}
    >
      <div className="w-full flex-1 min-h-0 flex flex-col bg-slate-950 text-slate-100 p-3 sm:p-4 md:p-6 space-y-4 pb-2">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-indigo-500 text-slate-100 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold">{toastMessage}</span>
          </div>
        )}

        {/* ============================================================ */}
        {/* 1. MINIMAL 3-ITEM MODULE HERO CARD: MODULE NAME | NAV BUTTONS | SUMMARY */}
        {/* ============================================================ */}
        <M2ModuleHeroCard
          moduleName="M2 Crashed Centre"
          summary="System crash diagnostics, quarantined services, safe recovery workflows and auto-healing sentinels."
          onBack={onNavigateToTab ? () => onNavigateToTab('dashboard') : undefined}
          backLabel="Dashboard"
          navigationButtons={
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handleToggleAlpha}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer ${
                  alphaState.criticalIssuesVoice.enabled
                    ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                }`}
                title="Toggle Alpha AI Assistant in Critical Issues"
              >
                {alphaState.criticalIssuesVoice.enabled ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
                    <span>Alpha: ON</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                    <span>Alpha: OFF</span>
                  </>
                )}
              </button>

              <button
                onClick={handleRunSafeRecoveryAll}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow transition-colors cursor-pointer active:scale-95"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Batch Recovery</span>
              </button>

              <button
                onClick={() => {
                  m2CrashedCentreService.resetToFactoryDefaults();
                  showToast('Reset Crashed Centre state to factory defaults.');
                  reloadData();
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset State</span>
              </button>
            </div>
          }
        />

        {/* Alpha AI Voice Sentinel Integration Interactive Banner (Detailed Section Below Hero Card) */}
        {alphaState.criticalIssuesVoice.enabled && (
          <div className="bg-gradient-to-r from-indigo-950/40 via-cyan-950/20 to-slate-950 p-4 rounded-xl border border-cyan-500/30 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shrink-0">
                  <Stethoscope className="w-5 h-5 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-cyan-200 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                      Alpha Sentinel Voice & Auto-Healing AI
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      ACTIVE (Speed: {alphaState.voiceSettings.rate}x)
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Lang: {alphaState.activeLanguage}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    {alphaState.context.activeCriticalContext.activeDiagnosis ||
                      'Alpha is listening and ready to speak out problem components, execute safe automated recovery, and provide deep critical analysis.'}
                  </p>
                  {alphaState.context.activeCriticalContext.deepAdvice && (
                    <p className="text-xs font-medium text-amber-300 pt-0.5">
                      🧠 Deep Critical Advice: {alphaState.context.activeCriticalContext.deepAdvice}
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons for Alpha in Critical Issues */}
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <button
                  onClick={() => handleAlphaDiagnoseAndHeal(true)}
                  disabled={isAlphaAutoDiagnosing}
                  className="px-3.5 py-2 bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-900/30 flex items-center gap-1.5 transition disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isAlphaAutoDiagnosing ? 'Healing...' : 'Alpha Auto-Heal & Speak'}</span>
                </button>

                <button
                  onClick={() => handleAlphaDiagnoseAndHeal(false)}
                  className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-cyan-300 rounded-xl text-xs font-bold border border-cyan-500/40 flex items-center gap-1.5 transition"
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>Vocal Diagnosis Only</span>
                </button>

                {alphaState.state === 'SPEAKING' && (
                  <button
                    onClick={() => m2AlphaService.stopSpeaking()}
                    className="p-2 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-xl border border-slate-700 text-xs font-bold transition"
                    title="Stop Alpha Speech"
                  >
                    <Pause className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Navigation Sub-Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-5 mt-4 border-t border-slate-800 scrollbar-thin">
            {[
              { id: 'DASHBOARD', label: 'Crash Dashboard', icon: Activity },
              { id: 'INTELLIGENT_RECOVERY', label: 'Universal A-O Recovery', icon: BrainCircuit },
              { id: 'AFFECTED_ITEMS', label: 'Affected Items', icon: Layers },
              { id: 'PROBLEM_CARDS', label: `Problem Cards (${problems.length})`, icon: Box },
              { id: 'RECOVERY_STATUS', label: 'Recovery Pipeline', icon: RotateCcw },
              { id: 'QUARANTINED', label: `Quarantined (${stats.quarantined})`, icon: Lock },
              { id: 'CRASH_HISTORY', label: 'Crash History', icon: History },
              { id: 'DEVICE_REPAIR_SENTINEL', label: 'Device Repair Sentinel', icon: Cpu },
              { id: 'SIMULATOR', label: 'Failure Simulator', icon: Zap },
              { id: 'AUDIT_LEDGER', label: 'Audit Ledger', icon: FileText },
              { id: 'TEST_SUITE', label: '20-Pt Verification Suite', icon: ShieldCheck },
            ].map(({ id, label, icon: Icon }) => {
              const isSelected = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as CrashedCentreSectionTab)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold shrink-0 flex items-center gap-2 transition-all ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

        {/* Tab Content Views */}
        <div className="space-y-6">
          {activeTab === 'DASHBOARD' && (
            <CrashedDashboardSection
              stats={stats}
              problems={problems}
              onSelectTab={setActiveTab}
              onSelectProblem={setSelectedProblem}
              onRunSafeRecoveryAll={handleRunSafeRecoveryAll}
            />
          )}

          {activeTab === 'INTELLIGENT_RECOVERY' && (
            <CrashIntelligenceRecoveryPanel />
          )}

          {activeTab === 'AFFECTED_ITEMS' && (
            <CrashedAffectedItemsSection
              problems={problems}
              onSelectProblem={setSelectedProblem}
            />
          )}

          {activeTab === 'PROBLEM_CARDS' && (
            <CrashedProblemCardsSection
              problems={problems}
              onSelectProblem={setSelectedProblem}
              onRunSafeRecovery={handleRunSafeRecovery}
              onOpenAiAnalysis={setAiAnalysisProblem}
            />
          )}

          {activeTab === 'RECOVERY_STATUS' && (
            <CrashedRecoveryStatusSection
              problems={problems}
              onSelectProblem={setSelectedProblem}
              onRunSafeRecovery={handleRunSafeRecovery}
            />
          )}

          {activeTab === 'QUARANTINED' && (
            <CrashedQuarantineSection
              quarantinedList={m2CrashedCentreService.getQuarantinedList()}
              onReleaseQuarantine={handleReleaseQuarantine}
              onRunAiAnalysisForComponent={(compId) => {
                const found = problems.find((p) => p.componentId === compId);
                if (found) setAiAnalysisProblem(found);
              }}
            />
          )}

          {activeTab === 'CRASH_HISTORY' && (
            <CrashedHistorySection history={m2CrashedCentreService.getHistory()} />
          )}

          {activeTab === 'DEVICE_REPAIR_SENTINEL' && (
            <CrashedDeviceRepairSentinelSection />
          )}

          {activeTab === 'SIMULATOR' && (
            <CrashedSimulationSection />
          )}

          {activeTab === 'AUDIT_LEDGER' && (
            <CrashedAuditLedgerSection
              auditLogs={m2CrashedCentreService.getAuditLogs()}
            />
          )}

          {activeTab === 'TEST_SUITE' && (
            <CrashedVerificationTestSuite />
          )}
        </div>

        {/* Deep Inspection Modal */}
        {selectedProblem && (
          <CrashedProblemDetailsModal
            problem={selectedProblem}
            onClose={() => setSelectedProblem(null)}
            onRunSafeRecovery={handleRunSafeRecovery}
            onOpenAiAnalysis={(prob) => {
              setSelectedProblem(null);
              setAiAnalysisProblem(prob);
            }}
            onToggleQuarantine={(compId) => {
              if (selectedProblem.quarantineStatus) {
                handleReleaseQuarantine(compId, 'M2_DEV_MASTER');
              } else {
                m2CrashedCentreService.applyQuarantine({
                  componentId: compId,
                  componentName: selectedProblem.componentName,
                  componentType: selectedProblem.componentType,
                  parentModule: selectedProblem.parentModule,
                  reason: 'Manual quarantine applied by administrator.',
                  crashLoopCount: selectedProblem.crashCount,
                });
                showToast(`Applied manual quarantine to ${selectedProblem.componentName}`);
              }
              setSelectedProblem(null);
              reloadData();
            }}
          />
        )}

        {/* AI Diagnostics Modal */}
        {aiAnalysisProblem && (
          <CrashedAiAnalysisModal
            problem={aiAnalysisProblem}
            onClose={() => setAiAnalysisProblem(null)}
            onExecuteSafeAction={handleExecuteAiAction}
          />
        )}
      </div>
    </M2AuthoritativeModuleErrorBoundary>
  );
};
