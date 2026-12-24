import React, { useState } from 'react';
import {
  M2StartupComponent,
  M2StartupSequenceStep,
  M2StartupModeProfile,
  M2StartupAiService,
  M2StartupSelfHealingEvent,
  M2StartupIntegrationTarget,
  M2StartupValidationCheck,
  M2StartupQueueItem,
  M2StartupProtectionSnapshot,
  M2StartupManagerState,
  M2StartupModeType,
} from '../types';
import {
  INITIAL_STARTUP_COMPONENTS,
  INITIAL_STARTUP_SEQUENCE_STEPS,
  INITIAL_STARTUP_MODES,
  INITIAL_STARTUP_AI_SERVICES,
  INITIAL_STARTUP_SELF_HEALING_EVENTS,
  INITIAL_STARTUP_INTEGRATIONS,
  INITIAL_STARTUP_VALIDATION_CHECKS,
  INITIAL_STARTUP_QUEUE,
  INITIAL_STARTUP_SNAPSHOTS,
  INITIAL_STARTUP_MANAGER_STATE,
} from '../data/initialData';
import {
  Power,
  Play,
  RotateCcw,
  ShieldCheck,
  Cpu,
  Database,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Unlock,
  Archive,
  Layers,
  Search,
  ArrowRight,
  Activity,
  Sliders,
  Server,
  Zap,
  Check,
  Eye,
  BarChart2,
  Terminal,
  ShieldAlert,
  Flame,
  Radio,
  Clock,
  ChevronRight,
  FileCheck,
  Compass,
  Layout,
  Globe,
  BellRing,
} from 'lucide-react';

interface EnterpriseStartupManagerViewProps {
  onNavigateToTab?: (tab: string) => void;
}

export const EnterpriseStartupManagerView: React.FC<EnterpriseStartupManagerViewProps> = ({
  onNavigateToTab,
}) => {
  // State
  const [managerState, setManagerState] = useState<M2StartupManagerState>(INITIAL_STARTUP_MANAGER_STATE);
  const [sequenceSteps, setSequenceSteps] = useState<M2StartupSequenceStep[]>(INITIAL_STARTUP_SEQUENCE_STEPS);
  const [components] = useState<M2StartupComponent[]>(INITIAL_STARTUP_COMPONENTS);
  const [modes] = useState<M2StartupModeProfile[]>(INITIAL_STARTUP_MODES);
  const [aiServices, setAiServices] = useState<M2StartupAiService[]>(INITIAL_STARTUP_AI_SERVICES);
  const [healingEvents, setHealingEvents] = useState<M2StartupSelfHealingEvent[]>(INITIAL_STARTUP_SELF_HEALING_EVENTS);
  const [integrations] = useState<M2StartupIntegrationTarget[]>(INITIAL_STARTUP_INTEGRATIONS);
  const [validationChecks, setValidationChecks] = useState<M2StartupValidationCheck[]>(INITIAL_STARTUP_VALIDATION_CHECKS);
  const [queueItems] = useState<M2StartupQueueItem[]>(INITIAL_STARTUP_QUEUE);
  const [snapshots, setSnapshots] = useState<M2StartupProtectionSnapshot[]>(INITIAL_STARTUP_SNAPSHOTS);

  // Navigation / UI State
  const [activeTab, setActiveTab] = useState<
    'sequence' | 'components' | 'modes' | 'ai' | 'selfhealing' | 'integrations' | 'queue' | 'protection'
  >('sequence');
  const [selectedStep, setSelectedStep] = useState<M2StartupSequenceStep | null>(sequenceSteps[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Boot Simulation State
  const [isBootSimulating, setIsBootSimulating] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(16);
  const [simulatedLogs, setSimulatedLogs] = useState<string[]>([
    '[2026-08-13 12:00:00.014] [BOOT-01] Power On bootstrap verified (14ms)',
    '[2026-08-13 12:00:00.036] [BOOT-02] Enterprise Launcher initialized on port 3000 (22ms)',
    '[2026-08-13 12:00:00.071] [BOOT-03] Core Kernel state machine lock acquired (35ms)',
    '[2026-08-13 12:00:00.099] [BOOT-04] Global Registry REG-001..REG-030 synchronized (28ms)',
    '[2026-08-13 12:00:00.118] [BOOT-05] Configuration Engine loaded production profile (19ms)',
    '[2026-08-13 12:00:00.159] [BOOT-06] Dependency Manager resolved 15/15 graph nodes (41ms)',
    '[2026-08-13 12:00:00.207] [BOOT-07] Database Platform connection pool active (48ms)',
    '[2026-08-13 12:00:00.238] [BOOT-08] Security Platform 8-layer auth activated (31ms)',
    '[2026-08-13 12:00:00.276] [BOOT-09] Service Manager bound 14 platform services (38ms)',
    '[2026-08-13 12:00:00.331] [BOOT-10] AI Platform Gemini 3.6 gateway pre-warmed (55ms)',
    '[2026-08-13 12:00:00.355] [BOOT-11] Navigation Platform 4 groups mounted (24ms)',
    '[2026-08-13 12:00:00.384] [BOOT-12] Administration Platform 10 modules loaded (29ms)',
    '[2026-08-13 12:00:00.417] [BOOT-13] Workspace floating manager layout mounted (33ms)',
    '[2026-08-13 12:00:00.433] [BOOT-14] Browser Launch client DOM hydrated with Warm Obsidian theme (16ms)',
    '[2026-08-13 12:00:00.451] [BOOT-15] Login Page Owner Super Admin session verified (18ms)',
    '[2026-08-13 12:00:00.463] [BOOT-16] Platform Ready - All 16 sequence phases certified (12ms)',
  ]);

  // Protection Pipeline Progress
  const [pipelineProgress, setPipelineProgress] = useState<{
    running: boolean;
    currentStep: number;
    stepTitle: string;
  } | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // 8-Step Pre-Startup Protection Pipeline Execution
  const executeProtectionPipeline = async (startupMode: M2StartupModeType, onComplete?: () => void) => {
    setPipelineProgress({ running: true, currentStep: 1, stepTitle: 'Creating Startup Snapshot...' });
    await new Promise((r) => setTimeout(r, 200));

    setPipelineProgress({ running: true, currentStep: 2, stepTitle: 'Creating .m2recovery Restore Point...' });
    await new Promise((r) => setTimeout(r, 200));

    setPipelineProgress({ running: true, currentStep: 3, stepTitle: 'Validating Dependencies (CMD-005)...' });
    await new Promise((r) => setTimeout(r, 200));

    setPipelineProgress({ running: true, currentStep: 4, stepTitle: 'Executing AI Boot Review (Gemini)...' });
    await new Promise((r) => setTimeout(r, 200));

    setPipelineProgress({ running: true, currentStep: 5, stepTitle: 'Executing CMD-018 Duplicate AST Scan...' });
    await new Promise((r) => setTimeout(r, 200));

    setPipelineProgress({ running: true, currentStep: 6, stepTitle: 'Updating Global Registry Hashes...' });
    await new Promise((r) => setTimeout(r, 200));

    setPipelineProgress({ running: true, currentStep: 7, stepTitle: 'Updating Architecture Documentation...' });
    await new Promise((r) => setTimeout(r, 200));

    setPipelineProgress({ running: true, currentStep: 8, stepTitle: 'Writing Audit Ledger Record...' });
    await new Promise((r) => setTimeout(r, 200));

    // Create record
    const snapId = `SNP-CMD-006-STARTUP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-3)}`;
    const rstId = `RST-CMD-006-${Date.now().toString().slice(-4)}`;

    const newSnapshot: M2StartupProtectionSnapshot = {
      snapshotId: snapId,
      restorePointId: rstId,
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      startupMode,
      servicesCapturedCount: 16,
      astDuplicateHash: Math.random().toString(16).slice(2, 14),
      aiReviewScore: 100,
      registrySyncStatus: 'SYNCHRONIZED',
      superAdminSignature: 'SIG-OWNER-SUPER-ADMIN-M2-006',
    };

    setSnapshots((prev) => [newSnapshot, ...prev]);
    setManagerState((prev) => ({
      ...prev,
      lastSnapshotId: snapId,
      lastRestorePointId: rstId,
      aiReviewPassed: true,
      duplicateCheckPassed: true,
    }));

    setPipelineProgress(null);
    if (onComplete) onComplete();
  };

  // Official 16-Step Startup Sequence Execution Simulator
  const handleExecuteStartup = async (mode: M2StartupModeType) => {
    if (isBootSimulating) return;

    await executeProtectionPipeline(mode, async () => {
      setIsBootSimulating(true);
      setActiveStepIndex(0);
      setSimulatedLogs([`[${new Date().toISOString().slice(11, 23)}] [INIT] Initializing ${mode} sequence under CMD-006 supervision...`]);

      // Reset step status
      setSequenceSteps((prev) =>
        prev.map((step) => ({
          ...step,
          status: 'PENDING',
        }))
      );

      const targetSteps = [...sequenceSteps];
      let totalDuration = 0;

      for (let i = 0; i < targetSteps.length; i++) {
        const step = targetSteps[i];
        setActiveStepIndex(i + 1);

        // Mark executing
        setSequenceSteps((prev) =>
          prev.map((s, idx) => (idx === i ? { ...s, status: 'EXECUTING' } : s))
        );

        // Delay proportional to latency
        const simulatedDelay = Math.max(60, step.latencyMs * 2.5);
        totalDuration += step.latencyMs;
        await new Promise((resolve) => setTimeout(resolve, simulatedDelay));

        // Mark completed
        setSequenceSteps((prev) =>
          prev.map((s, idx) => (idx === i ? { ...s, status: 'COMPLETED' } : s))
        );

        const logTime = new Date().toISOString().slice(11, 23);
        setSimulatedLogs((prev) => [
          `[${logTime}] [${step.id}] ${step.name} - ${step.description.slice(0, 50)}... (${step.latencyMs}ms)`,
          ...prev.slice(0, 40),
        ]);
      }

      setIsBootSimulating(false);
      setActiveStepIndex(16);
      setManagerState((prev) => ({
        ...prev,
        activeStartupMode: mode,
        isBooting: false,
        bootProgressPct: 100,
        totalBootDurationMs: totalDuration,
        totalStartupsCount: prev.totalStartupsCount + 1,
      }));

      showToast(`Startup Sequence Completed successfully in ${totalDuration}ms (${mode}). Platform is ready.`);
    });
  };

  // Trigger Safe Mode Toggle
  const handleToggleSafeMode = () => {
    setManagerState((prev) => {
      const nextVal = !prev.safeModeActive;
      showToast(nextVal ? 'Safe Mode Activated. Third-party extensions sandboxed.' : 'Safe Mode Deactivated. Standard operational mode restored.');
      return {
        ...prev,
        safeModeActive: nextVal,
      };
    });
  };

  // Trigger Maintenance Mode Toggle
  const handleToggleMaintenanceMode = () => {
    setManagerState((prev) => {
      const nextVal = !prev.maintenanceModeActive;
      showToast(nextVal ? 'Maintenance Mode Activated. Ingress traffic restricted.' : 'Maintenance Mode Deactivated. Ingress traffic open.');
      return {
        ...prev,
        maintenanceModeActive: nextVal,
      };
    });
  };

  // Trigger Self-Healing Simulation
  const handleSimulateSelfHealing = () => {
    const newEvent: M2StartupSelfHealingEvent = {
      id: `HL-EVT-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      failureType: 'STARTUP_DEADLOCK',
      affectedService: 'CMD-004_SVC_MGR',
      autoActionTaken: 'AUTO_RESTART_SERVICE',
      resolved: true,
      recoveryValidationLatencyMs: 16,
      ownerNotified: true,
      reportSummary: 'Detected asynchronous dependency deadlock in Service Manager. Auto-restarted thread pool in 16ms.',
    };

    setHealingEvents((prev) => [newEvent, ...prev]);
    showToast('Self-Healing Engine detected simulated deadlock and auto-resolved in 16ms.');
  };

  // Trigger AI Optimization
  const handleRunAiOptimization = () => {
    setAiServices((prev) =>
      prev.map((svc) => ({
        ...svc,
        optimizationsAppliedCount: svc.optimizationsAppliedCount + 1,
        lastInsight: `Optimized thread execution vector for Phase C Stage 1. Latency reduced to ${(svc.latencyMs * 0.95).toFixed(1)}ms.`,
      }))
    );
    showToast('AI Startup Optimizer applied dynamic thread schedule updates to all 16 boot steps.');
  };

  // Re-run validation checks
  const handleRunValidationChecks = () => {
    setValidationChecks((prev) =>
      prev.map((chk) => ({
        ...chk,
        status: 'PASSED',
        verifiedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      }))
    );
    showToast('All 9 Enterprise Startup Validation Checks re-evaluated and CERTIFIED.');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-amber-950/90 text-amber-100 border border-amber-500/50 px-5 py-3 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Pipeline Progress Modal */}
      {pipelineProgress && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="aurora-card p-8 rounded-2xl max-w-md w-full border border-amber-500/40 shadow-2xl space-y-6">
            <div className="flex items-center gap-3 text-amber-400">
              <ShieldCheck className="w-6 h-6 animate-pulse" />
              <h3 className="text-lg font-bold text-amber-100">8-Step Automatic Protection</h3>
            </div>
            <p className="text-xs text-amber-200/70">
              Enforcing mandatory pre-startup safeguards before state transition...
            </p>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-amber-300 font-mono">
                <span>Step {pipelineProgress.currentStep} of 8</span>
                <span>{Math.round((pipelineProgress.currentStep / 8) * 100)}%</span>
              </div>
              <div className="w-full h-2.5 bg-black/50 rounded-full overflow-hidden border border-amber-500/20">
                <div
                  className="h-full bg-gradient-to-r from-amber-600 via-orange-500 to-amber-400 transition-all duration-300 rounded-full"
                  style={{ width: `${(pipelineProgress.currentStep / 8) * 100}%` }}
                />
              </div>
            </div>

            <div className="p-3 bg-black/40 rounded-xl border border-amber-500/20 text-xs text-amber-200 font-mono flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-amber-400 animate-spin" />
              <span>{pipelineProgress.stepTitle}</span>
            </div>
          </div>
        </div>
      )}

      {/* Header Banner - Warm Obsidian Copper styling */}
      <div className="aurora-card p-6 sm:p-8 rounded-2xl border border-amber-600/30 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-amber-500/15 via-orange-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold rounded-full flex items-center gap-1.5 shadow-sm">
                <Sliders className="w-3.5 h-3.5" /> CMD-006
              </span>
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-semibold rounded-full flex items-center gap-1.5 shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5" /> CERTIFIED
              </span>
              <span className="px-3 py-1 bg-red-500/20 text-red-300 border border-red-500/40 text-xs font-mono font-semibold rounded-full flex items-center gap-1.5 shadow-sm">
                <ShieldAlert className="w-3.5 h-3.5" /> PRIORITY: CRITICAL
              </span>
              <span className="px-3 py-1 bg-orange-500/20 text-orange-300 border border-orange-500/40 text-xs font-mono font-semibold rounded-full flex items-center gap-1.5 shadow-sm">
                <Clock className="w-3.5 h-3.5" /> Stage 1 Platform Foundation
              </span>
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-amber-50 flex items-center gap-3">
                Enterprise Startup Manager
                <span className="text-sm font-normal text-amber-300/80 font-mono px-2 py-0.5 bg-amber-950/60 rounded border border-amber-700/40">
                  v2.0.0
                </span>
              </h1>
              <p className="text-sm text-amber-200/80 max-w-3xl leading-relaxed">
                Centralized supervisor and coordinator for the complete platform startup lifecycle. Strictly enforces the official 16-step startup sequence, topological readiness, and automated self-healing protection.
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono text-amber-300/70 pt-1 flex-wrap">
              {onNavigateToTab ? (
                <button
                  onClick={() => onNavigateToTab('enterprise-dependency-manager')}
                  className="hover:text-amber-100 underline decoration-amber-500/50 flex items-center gap-1 text-left"
                >
                  Parent: <strong className="text-amber-200">CMD-005 Dependency Manager</strong>
                </button>
              ) : (
                <span>Parent: <strong className="text-amber-200">CMD-005 Dependency Manager</strong></span>
              )}
              <span>•</span>
              {onNavigateToTab ? (
                <button
                  onClick={() => onNavigateToTab('enterprise-event-bus')}
                  className="hover:text-amber-100 underline decoration-amber-500/50 flex items-center gap-1 text-left"
                >
                  Next: <strong className="text-amber-200">CMD-007 Enterprise Event Bus</strong>
                </button>
              ) : (
                <span>Next: <strong className="text-amber-200">CMD-007 Enterprise Event Bus</strong></span>
              )}
            </div>
          </div>

          {/* Master Boot Action Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              id="cmd006-execute-cold-start-btn"
              onClick={() => handleExecuteStartup('Cold Start')}
              disabled={isBootSimulating}
              className="px-5 py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-amber-50 font-semibold rounded-xl text-sm shadow-lg shadow-orange-950/40 border border-amber-400/40 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
            >
              <Power className={`w-4 h-4 ${isBootSimulating ? 'animate-spin' : ''}`} />
              {isBootSimulating ? 'Executing Sequence...' : 'Cold Start Sequence'}
            </button>

            <button
              id="cmd006-execute-warm-start-btn"
              onClick={() => handleExecuteStartup('Warm Start')}
              disabled={isBootSimulating}
              className="px-4 py-3 bg-amber-950/70 hover:bg-amber-900/80 text-amber-200 font-medium rounded-xl text-sm border border-amber-600/40 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
            >
              <Zap className="w-4 h-4 text-amber-400" />
              Warm Start
            </button>

            <button
              id="cmd006-toggle-safe-mode-btn"
              onClick={handleToggleSafeMode}
              className={`px-4 py-3 font-medium rounded-xl text-sm border transition-all flex items-center justify-center gap-2 active:scale-95 ${
                managerState.safeModeActive
                  ? 'bg-red-950/80 text-red-200 border-red-500/60 shadow-lg shadow-red-950/50'
                  : 'bg-amber-950/40 text-amber-300/80 border-amber-700/40 hover:bg-amber-900/50'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              {managerState.safeModeActive ? 'Safe Mode ACTIVE' : 'Safe Mode'}
            </button>
          </div>
        </div>

        {/* Quick Diagnostic Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-amber-600/20">
          <div className="bg-black/40 p-3 rounded-xl border border-amber-600/20">
            <span className="text-[11px] text-amber-400/80 font-medium block">Sequence Status</span>
            <span className="text-base font-mono font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
              <CheckCircle2 className="w-4 h-4" /> 16 / 16 Steps
            </span>
          </div>

          <div className="bg-black/40 p-3 rounded-xl border border-amber-600/20">
            <span className="text-[11px] text-amber-400/80 font-medium block">Active Boot Mode</span>
            <span className="text-base font-mono font-bold text-amber-200 mt-0.5 block truncate">
              {managerState.activeStartupMode}
            </span>
          </div>

          <div className="bg-black/40 p-3 rounded-xl border border-amber-600/20">
            <span className="text-[11px] text-amber-400/80 font-medium block">Total Boot Duration</span>
            <span className="text-base font-mono font-bold text-orange-300 mt-0.5 block">
              {managerState.totalBootDurationMs} ms
            </span>
          </div>

          <div className="bg-black/40 p-3 rounded-xl border border-amber-600/20">
            <span className="text-[11px] text-amber-400/80 font-medium block">Lifetime Startups</span>
            <span className="text-base font-mono font-bold text-amber-200 mt-0.5 block">
              {managerState.totalStartupsCount} runs
            </span>
          </div>

          <div className="bg-black/40 p-3 rounded-xl border border-amber-600/20">
            <span className="text-[11px] text-amber-400/80 font-medium block">Self-Healing</span>
            <span className="text-base font-mono font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
              <Activity className="w-4 h-4" /> Auto-Shield ON
            </span>
          </div>

          <div className="bg-black/40 p-3 rounded-xl border border-amber-600/20">
            <span className="text-[11px] text-amber-400/80 font-medium block">Security Layer</span>
            <span className="text-base font-mono font-bold text-amber-200 flex items-center gap-1.5 mt-0.5">
              <Lock className="w-4 h-4 text-amber-400" /> 8-Layer Guard
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-amber-600/20">
        {[
          { id: 'sequence', label: '16-Step Boot Sequence', icon: Power, count: '16 Steps' },
          { id: 'components', label: '11 Startup Components', icon: Cpu, count: '11 Online' },
          { id: 'modes', label: '8 Startup Services', icon: Zap, count: '8 Modes' },
          { id: 'ai', label: 'AI Startup Services', icon: Sparkles, count: '6 Services' },
          { id: 'selfhealing', label: 'Self-Healing & Safe Mode', icon: ShieldAlert, count: `${healingEvents.length} Events` },
          { id: 'integrations', label: 'Integrations & Validation', icon: Layers, count: '17 Bound' },
          { id: 'queue', label: 'Queue & Scheduler', icon: Clock, count: `${queueItems.length} Tasks` },
          { id: 'protection', label: 'Protection Snapshots', icon: Archive, count: `${snapshots.length} Snaps` },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`cmd006-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 border ${
                isActive
                  ? 'bg-amber-600 text-amber-50 border-amber-400 shadow-md shadow-amber-950/50'
                  : 'bg-black/30 text-amber-300/70 border-amber-800/30 hover:bg-amber-950/40 hover:text-amber-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${isActive ? 'bg-black/30 text-amber-200' : 'bg-black/50 text-amber-400/80'}`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: 16-STEP BOOT SEQUENCE */}
      {activeTab === 'sequence' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Sequence Stepper List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                    <Power className="w-4 h-4 text-amber-400" />
                    Official Platform Startup Sequence
                  </h2>
                  <p className="text-xs text-amber-300/70">
                    Strict topological execution hierarchy. No platform service shall initialize outside this supervisor.
                  </p>
                </div>

                <button
                  onClick={() => handleExecuteStartup(managerState.activeStartupMode)}
                  disabled={isBootSimulating}
                  className="px-3.5 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg text-xs font-mono font-medium transition-all flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5" /> Re-Run Sequence
                </button>
              </div>

              {/* Step List */}
              <div className="space-y-2.5">
                {sequenceSteps.map((step, idx) => {
                  const isSelected = selectedStep?.id === step.id;
                  const isExecuting = isBootSimulating && activeStepIndex === idx + 1;
                  const isCompleted = step.status === 'COMPLETED';

                  return (
                    <div
                      key={step.id}
                      onClick={() => setSelectedStep(step)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                        isSelected
                          ? 'bg-amber-900/40 border-amber-400 shadow-md ring-1 ring-amber-400/40'
                          : isExecuting
                          ? 'bg-amber-950/70 border-amber-400 animate-pulse'
                          : 'bg-black/30 border-amber-800/30 hover:bg-amber-950/30 hover:border-amber-700/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                            isExecuting
                              ? 'bg-amber-500 text-black animate-spin'
                              : isCompleted
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-black/60 text-amber-400/60 border border-amber-800/40'
                          }`}
                        >
                          {isExecuting ? '⚡' : isCompleted ? <Check className="w-3.5 h-3.5" /> : step.stepNumber}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold text-amber-400">{step.id}</span>
                            <span className="text-xs font-bold text-amber-100 truncate">{step.name}</span>
                            {step.isCritical && (
                              <span className="px-1.5 py-0.2 bg-red-950/60 text-red-300 border border-red-800/40 text-[9px] font-mono rounded">
                                CRITICAL
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-amber-300/60 truncate mt-0.5">{step.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-mono font-medium text-amber-300/80 bg-black/40 px-2 py-1 rounded border border-amber-800/30">
                          {step.latencyMs}ms
                        </span>

                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                            step.status === 'COMPLETED'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : step.status === 'EXECUTING'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                              : 'bg-slate-800/60 text-slate-400'
                          }`}
                        >
                          {step.status}
                        </span>

                        <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'text-amber-400 translate-x-0.5' : 'text-amber-700'}`} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Step Inspector & Live Telemetry Console */}
          <div className="lg:col-span-5 space-y-4">
            {/* Step Detail Inspector */}
            {selectedStep && (
              <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-amber-600/20 pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-amber-400 block">STEP #{selectedStep.stepNumber} INSPECTOR</span>
                    <h3 className="text-base font-bold text-amber-100">{selectedStep.name}</h3>
                  </div>
                  <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-mono font-semibold rounded-lg">
                    {selectedStep.serviceId}
                  </span>
                </div>

                <p className="text-xs text-amber-200/80 leading-relaxed">{selectedStep.description}</p>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  <div className="bg-black/40 p-2.5 rounded-xl border border-amber-800/30 text-center">
                    <span className="text-[10px] text-amber-400/70 block font-medium">Memory Heap</span>
                    <span className="text-xs font-mono font-bold text-amber-200">{selectedStep.healthMetrics.memoryMb} MB</span>
                  </div>
                  <div className="bg-black/40 p-2.5 rounded-xl border border-amber-800/30 text-center">
                    <span className="text-[10px] text-amber-400/70 block font-medium">CPU Load</span>
                    <span className="text-xs font-mono font-bold text-orange-300">{selectedStep.healthMetrics.cpuPct}%</span>
                  </div>
                  <div className="bg-black/40 p-2.5 rounded-xl border border-amber-800/30 text-center">
                    <span className="text-[10px] text-amber-400/70 block font-medium">Threads</span>
                    <span className="text-xs font-mono font-bold text-amber-200">{selectedStep.healthMetrics.threads} active</span>
                  </div>
                </div>

                {/* Validation Rule */}
                <div className="p-3 bg-black/40 rounded-xl border border-amber-600/20 space-y-1">
                  <span className="text-[10px] text-amber-400 font-mono flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" /> INVARIANT VALIDATION RULE:
                  </span>
                  <p className="text-xs font-mono text-amber-100">{selectedStep.validationRule}</p>
                </div>

                {/* Dependencies & Security Level */}
                <div className="space-y-2 text-xs font-mono text-amber-300/80">
                  <div className="flex justify-between">
                    <span className="text-amber-400/70">Security Boundary:</span>
                    <span className="text-amber-100 font-bold">{selectedStep.securityLevel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-400/70">Prerequisites:</span>
                    <span className="text-amber-100">{selectedStep.dependencies.length ? selectedStep.dependencies.join(', ') : 'None (Root Step)'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-400/70">Critical Latch Barrier:</span>
                    <span className={selectedStep.isCritical ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                      {selectedStep.isCritical ? 'ENFORCED (BLOCKING)' : 'OPTIONAL'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Live Telemetry Log Stream */}
            <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-amber-200 flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-amber-400" />
                  Live Startup Telemetry Stream
                </h3>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </div>

              <div className="bg-black/70 p-3 rounded-xl border border-amber-800/40 font-mono text-[11px] text-amber-200/80 h-56 overflow-y-auto space-y-1.5">
                {simulatedLogs.map((log, index) => (
                  <div key={index} className="leading-relaxed hover:text-amber-100 transition-colors">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 11 STARTUP COMPONENTS */}
      {activeTab === 'components' && (
        <div className="space-y-4">
          <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-amber-400" />
                  11 Core Startup Subsystem Components
                </h2>
                <p className="text-xs text-amber-300/70">
                  Every component is certified under M2-Master Phase C Stage 1 CMD-006 specifications.
                </p>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-amber-400/60" />
                <input
                  type="text"
                  placeholder="Filter startup components..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2 bg-black/40 border border-amber-800/40 rounded-xl text-xs text-amber-100 placeholder-amber-400/40 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {components
                .filter((c) => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.description.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((comp) => (
                  <div
                    key={comp.id}
                    className="aurora-card-hover bg-black/40 p-4 rounded-xl border border-amber-600/20 space-y-3 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono text-amber-400/80">{comp.id}</span>
                        <h3 className="text-sm font-bold text-amber-100">{comp.name}</h3>
                      </div>

                      <span
                        className={`px-2 py-0.5 text-[10px] font-mono font-semibold rounded ${
                          comp.status === 'ACTIVE_ONLINE'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {comp.status}
                      </span>
                    </div>

                    <p className="text-xs text-amber-200/70 leading-relaxed line-clamp-2">
                      {comp.description}
                    </p>

                    <div className="pt-2 border-t border-amber-800/30 flex items-center justify-between text-[11px] font-mono">
                      <span className="text-amber-400/70">Binding: <strong className="text-amber-200">{comp.subsystemBinding}</strong></span>
                      <span className="text-emerald-400 font-bold">{comp.healthScorePct}% Health</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: 8 STARTUP SERVICES / MODES */}
      {activeTab === 'modes' && (
        <div className="space-y-4">
          <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  8 Supported Startup Operational Services & Modes
                </h2>
                <p className="text-xs text-amber-300/70">
                  Select and execute tailored startup profiles according to deployment environment requirements.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {modes.map((m) => {
                const isActive = managerState.activeStartupMode === m.mode;

                return (
                  <div
                    key={m.id}
                    className={`p-4 rounded-xl border transition-all space-y-3 flex flex-col justify-between ${
                      isActive
                        ? 'bg-amber-950/60 border-amber-400 shadow-lg ring-1 ring-amber-400/30'
                        : 'bg-black/30 border-amber-800/30 hover:border-amber-700/50 hover:bg-amber-950/20'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-amber-400">{m.id}</span>
                        <span className="text-xs font-mono font-bold text-amber-300">~{m.estimatedDurationMs}ms</span>
                      </div>

                      <h3 className="text-sm font-extrabold text-amber-100 flex items-center gap-2">
                        {m.mode}
                        {isActive && <span className="w-2 h-2 rounded-full bg-emerald-400" />}
                      </h3>

                      <p className="text-xs text-amber-200/70 leading-relaxed">{m.description}</p>

                      <div className="p-2 bg-black/40 rounded-lg text-[10px] font-mono text-amber-300/70 space-y-1">
                        <div>Cache: <span className="text-amber-200">{m.cacheStrategy}</span></div>
                        <div>Self-Healing: <span className="text-amber-200">{m.selfHealingLevel}</span></div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleExecuteStartup(m.mode)}
                      disabled={isBootSimulating}
                      className="w-full py-2 bg-amber-600/30 hover:bg-amber-600/50 text-amber-100 border border-amber-500/40 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-50"
                    >
                      <Play className="w-3 h-3 text-amber-400" />
                      Execute {m.mode}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: AI STARTUP SERVICES */}
      {activeTab === 'ai' && (
        <div className="space-y-4">
          <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  6 AI-Powered Startup Optimization Services
                </h2>
                <p className="text-xs text-amber-300/70">
                  Powered by Gemini 3.6 Flash & Pro SDK for continuous boot telemetry analysis, failure forecasting, and dynamic thread latency reduction.
                </p>
              </div>

              <button
                onClick={handleRunAiOptimization}
                className="px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-amber-50 font-semibold rounded-xl text-xs shadow-md border border-amber-400/30 transition-all flex items-center gap-2 active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                Run AI Optimization Pass
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {aiServices.map((svc) => (
                <div
                  key={svc.id}
                  className="aurora-card-hover bg-black/40 p-4 rounded-xl border border-amber-600/20 space-y-3 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono text-amber-400">{svc.id}</span>
                      <h3 className="text-sm font-bold text-amber-100">{svc.name}</h3>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-semibold rounded">
                      {svc.status}
                    </span>
                  </div>

                  <p className="text-xs text-amber-200/70 leading-relaxed">{svc.description}</p>

                  <div className="p-2.5 bg-black/60 rounded-lg border border-amber-800/30 text-xs text-amber-200 font-mono space-y-1">
                    <span className="text-[10px] text-amber-400 font-bold block">LATEST INSIGHT:</span>
                    <p className="text-[11px] text-amber-100/90 leading-relaxed">{svc.lastInsight}</p>
                  </div>

                  <div className="pt-2 border-t border-amber-800/30 flex items-center justify-between text-[11px] font-mono text-amber-400/80">
                    <span>Model: <strong className="text-amber-200">{svc.modelEngine}</strong></span>
                    <span>Optimizations: <strong className="text-amber-200">{svc.optimizationsAppliedCount}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SELF-HEALING & SAFE MODE */}
      {activeTab === 'selfhealing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-red-400" />
                    Automated Self-Healing Engine
                  </h2>
                  <p className="text-xs text-amber-300/70">
                    Real-time detection of startup failure, missing services, deadlock traps, and auto-rollback.
                  </p>
                </div>

                <button
                  onClick={handleSimulateSelfHealing}
                  className="px-3.5 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 rounded-lg text-xs font-mono font-medium transition-all flex items-center gap-1.5"
                >
                  <Flame className="w-3.5 h-3.5" /> Simulate Failure Trap
                </button>
              </div>

              {/* Incidents / Recovery Events */}
              <div className="space-y-3">
                {healingEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-4 bg-black/40 rounded-xl border border-amber-700/30 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-red-950/60 text-red-300 border border-red-800/40 text-[10px] font-mono rounded">
                          {evt.failureType}
                        </span>
                        <span className="text-xs font-mono font-bold text-amber-200">{evt.affectedService}</span>
                      </div>
                      <span className="text-[10px] font-mono text-amber-400/60">{evt.timestamp}</span>
                    </div>

                    <p className="text-xs text-amber-200/80 leading-relaxed">{evt.reportSummary}</p>

                    <div className="flex items-center justify-between text-[11px] font-mono pt-2 border-t border-amber-800/30">
                      <span className="text-amber-400/80">Action: <strong className="text-amber-200">{evt.autoActionTaken}</strong></span>
                      <span className="text-emerald-400 font-bold">Resolved ({evt.recoveryValidationLatencyMs}ms)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Safe Mode & Maintenance Controls */}
          <div className="lg:col-span-5 space-y-4">
            <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-amber-100 flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-400" />
                Isolation Sandbox Controllers
              </h3>

              <div className="space-y-3">
                {/* Safe Mode Card */}
                <div className="p-4 bg-black/40 rounded-xl border border-amber-800/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-amber-100">Safe Mode Controller</h4>
                      <p className="text-[11px] text-amber-300/60">Disables unverified extensions & external hooks.</p>
                    </div>
                    <button
                      onClick={handleToggleSafeMode}
                      className={`px-3 py-1 text-xs font-mono font-semibold rounded-lg border transition-all ${
                        managerState.safeModeActive
                          ? 'bg-red-600 text-white border-red-400'
                          : 'bg-black/60 text-amber-300 border-amber-700/40 hover:bg-amber-950'
                      }`}
                    >
                      {managerState.safeModeActive ? 'ENABLED' : 'DISABLED'}
                    </button>
                  </div>
                </div>

                {/* Maintenance Mode Card */}
                <div className="p-4 bg-black/40 rounded-xl border border-amber-800/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-amber-100">Maintenance Mode Controller</h4>
                      <p className="text-[11px] text-amber-300/60">Locks public traffic for schema migrations.</p>
                    </div>
                    <button
                      onClick={handleToggleMaintenanceMode}
                      className={`px-3 py-1 text-xs font-mono font-semibold rounded-lg border transition-all ${
                        managerState.maintenanceModeActive
                          ? 'bg-orange-600 text-white border-orange-400'
                          : 'bg-black/60 text-amber-300 border-amber-700/40 hover:bg-amber-950'
                      }`}
                    >
                      {managerState.maintenanceModeActive ? 'ENABLED' : 'DISABLED'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: INTEGRATIONS & VALIDATION */}
      {activeTab === 'integrations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Validation Checks */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    9 Enterprise Startup Validation Checks
                  </h2>
                  <p className="text-xs text-amber-300/70">
                    Mandatory architecture compliance and readiness checks before platform supervisor loop.
                  </p>
                </div>

                <button
                  onClick={handleRunValidationChecks}
                  className="px-3.5 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-mono font-medium transition-all flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Re-Verify
                </button>
              </div>

              <div className="space-y-2.5">
                {validationChecks.map((chk) => (
                  <div
                    key={chk.id}
                    className="p-3.5 bg-black/40 rounded-xl border border-amber-800/30 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-amber-400">{chk.id}</span>
                        <span className="text-xs font-bold text-amber-100">{chk.name}</span>
                      </div>
                      <p className="text-[11px] text-amber-200/70 leading-relaxed">{chk.details}</p>
                    </div>

                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-semibold rounded shrink-0">
                      {chk.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 17 Interconnected Subsystems */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
              <div>
                <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-400" />
                  17 Interconnected System Integrations
                </h2>
                <p className="text-xs text-amber-300/70">
                  Direct IPC channels, registry sync protocols, and security handshakes.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[560px] overflow-y-auto pr-1">
                {integrations.map((intg) => (
                  <div
                    key={intg.id}
                    className="p-3 bg-black/40 rounded-xl border border-amber-800/30 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-amber-400">{intg.id}</span>
                      <span className="px-1.5 py-0.2 bg-amber-500/20 text-amber-300 text-[9px] font-mono rounded">
                        {intg.bindingStatus}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-amber-100 truncate">{intg.name}</h4>
                    <p className="text-[10px] font-mono text-amber-300/60 truncate">{intg.protocol}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: QUEUE & SCHEDULER */}
      {activeTab === 'queue' && (
        <div className="space-y-4">
          <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
            <div>
              <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" />
                Startup Task Queue & Concurrency Scheduler
              </h2>
              <p className="text-xs text-amber-300/70">
                Priority-ordered asynchronous task scheduler preventing thread saturation during boot phases.
              </p>
            </div>

            <div className="space-y-2.5">
              {queueItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 bg-black/40 rounded-xl border border-amber-800/30 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold text-amber-400">{item.id}</span>
                    <div>
                      <h4 className="text-xs font-bold text-amber-100">{item.taskName}</h4>
                      <span className="text-[11px] text-amber-300/60 font-mono">Executor: {item.executor}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-amber-300">{item.scheduledTime}</span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-mono font-semibold rounded ${
                        item.status === 'FINISHED'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: PROTECTION SNAPSHOTS */}
      {activeTab === 'protection' && (
        <div className="space-y-4">
          <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                  <Archive className="w-4 h-4 text-amber-400" />
                  Pre-Startup Protection Snapshots & Recovery Points
                </h2>
                <p className="text-xs text-amber-300/70">
                  Every startup automatically captures a snapshot before state changes to enable instant rollback.
                </p>
              </div>

              <button
                onClick={() => executeProtectionPipeline('Cold Start', () => showToast('New Protection Snapshot created and locked.'))}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-amber-50 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 active:scale-95"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Capture Snapshot Now
              </button>
            </div>

            <div className="space-y-3">
              {snapshots.map((snap) => (
                <div
                  key={snap.snapshotId}
                  className="p-4 bg-black/40 rounded-xl border border-amber-800/30 space-y-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-amber-300">{snap.snapshotId}</span>
                      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-mono rounded">
                        {snap.startupMode}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-[11px] font-mono text-amber-300/70">
                      <span>Restore Point: <strong className="text-amber-100">{snap.restorePointId}</strong></span>
                      <span>•</span>
                      <span>Time: {snap.timestamp}</span>
                      <span>•</span>
                      <span>AST Hash: {snap.astDuplicateHash}</span>
                    </div>
                  </div>

                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-semibold rounded-lg shrink-0">
                    AI Review 100%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
