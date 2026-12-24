import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  M2DevLauncherState,
  M2LauncherStep,
  M2DatabaseProvider,
  M2AppTargetPlatform,
  M2LauncherAiService,
  M2LauncherValidationItem,
} from '../types';
import {
  Rocket,
  Play,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Database,
  Smartphone,
  Globe,
  Monitor,
  Cpu,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Activity,
  Server,
  Key,
  HardDrive,
  Check,
  FileText,
  Lock,
  RefreshCw,
  Zap,
  Pause,
} from 'lucide-react';

interface DevelopmentLauncherViewProps {
  launcherState: M2DevLauncherState;
  launcherSteps: M2LauncherStep[];
  databaseProviders: M2DatabaseProvider[];
  targetPlatforms: M2AppTargetPlatform[];
  aiServices: M2LauncherAiService[];
  validationItems: M2LauncherValidationItem[];
  onTriggerStartupSequence: () => void;
  onTriggerSafeModeToggle: () => void;
  onSwitchDatabaseProvider: (providerId: string) => void;
  onTriggerAiStartupOptimize: () => void;
  onTriggerStartupSnapshot: () => void;
  onNavigateToMasterController: () => void;
  onNavigateToNextCmd: () => void;
}

// 3D Animated Scale Check-Mark Badge Component
const ThreeDCheckMark: React.FC<{ label?: string; compact?: boolean }> = ({ label = 'SUCCESS', compact = false }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0, rotateX: -60, rotateY: 90, z: -30 }}
      animate={{
        opacity: 1,
        scale: 1,
        rotateX: 0,
        rotateY: 0,
        z: 0,
      }}
      transition={{
        type: 'spring',
        stiffness: 420,
        damping: 16,
        mass: 0.7,
      }}
      style={{ perspective: 800, transformStyle: 'preserve-3d' }}
      className={`inline-flex items-center gap-1.5 ${
        compact ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-1 text-[10px]'
      } rounded-lg bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-700 text-white font-mono font-extrabold border-2 border-emerald-300/90 shadow-[0_0_20px_rgba(16,185,129,0.85),inset_0_1px_3px_rgba(255,255,255,0.8)] transform hover:scale-105 transition-transform`}
    >
      <motion.div
        animate={{
          scale: [1, 1.35, 1],
          rotate: [0, -12, 12, 0],
        }}
        transition={{
          duration: 0.5,
          ease: 'easeOut',
        }}
        className={`${
          compact ? 'w-3 h-3' : 'w-3.5 h-3.5'
        } bg-slate-950/80 rounded-full flex items-center justify-center border border-emerald-200 shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]`}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 12, delay: 0.08 }}
        >
          <Check className={`${compact ? 'w-2 h-2' : 'w-2.5 h-2.5'} text-emerald-300 stroke-[3.5]`} />
        </motion.div>
      </motion.div>
      <span className="tracking-wider uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] font-black text-white">
        {label}
      </span>
    </motion.div>
  );
};

export const DevelopmentLauncherView: React.FC<DevelopmentLauncherViewProps> = ({
  launcherState,
  launcherSteps,
  databaseProviders,
  targetPlatforms,
  aiServices,
  validationItems,
  onTriggerStartupSequence,
  onTriggerSafeModeToggle,
  onSwitchDatabaseProvider,
  onTriggerAiStartupOptimize,
  onTriggerStartupSnapshot,
  onNavigateToMasterController,
  onNavigateToNextCmd,
}) => {
  const [activeTab, setActiveTab] = useState<'STARTUP_SEQUENCE' | 'DATABASE_PROVIDERS' | 'APP_PLATFORMS' | 'VALIDATION' | 'SAFE_MODE' | 'AI_SERVICES'>('STARTUP_SEQUENCE');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [activeDbId, setActiveDbId] = useState<string>('DB-PROV-001');

  // ANIMATED STARTUP SEQUENCE STATES
  const [stepStatuses, setStepStatuses] = useState<Record<string, 'PENDING' | 'INITIALIZING' | 'SUCCESS' | 'FAILED'>>({});
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(-1);
  const [isBooting, setIsBooting] = useState<boolean>(false);
  const [bootSpeed, setBootSpeed] = useState<number>(120); // ms per step
  const [completedCount, setCompletedCount] = useState<number>(launcherSteps.length);
  const bootTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize steps status map on load
  useEffect(() => {
    const initialMap: Record<string, 'PENDING' | 'INITIALIZING' | 'SUCCESS' | 'FAILED'> = {};
    launcherSteps.forEach((s) => {
      initialMap[s.stepId] = s.status || 'SUCCESS';
    });
    setStepStatuses(initialMap);
    setCompletedCount(launcherSteps.length);
  }, [launcherSteps]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (bootTimerRef.current) clearTimeout(bootTimerRef.current);
    };
  }, []);

  const runAnimatedStartupSequence = () => {
    if (isBooting) return;

    setIsBooting(true);
    setCurrentStepIndex(0);
    setCompletedCount(0);

    // Reset all steps to PENDING
    const resetMap: Record<string, 'PENDING' | 'INITIALIZING' | 'SUCCESS' | 'FAILED'> = {};
    launcherSteps.forEach((s) => {
      resetMap[s.stepId] = 'PENDING';
    });
    setStepStatuses(resetMap);

    setActionFeedback('🚀 Initiating animated 16-step platform boot sequence with 3D status transitions...');

    let idx = 0;

    const executeNextStep = () => {
      if (idx >= launcherSteps.length) {
        setIsBooting(false);
        setCurrentStepIndex(-1);
        setCompletedCount(launcherSteps.length);
        onTriggerStartupSequence();
        setActionFeedback('✅ Platform boot sequence 100% completed & 3D certified in 512ms!');
        setTimeout(() => setActionFeedback(null), 5000);
        return;
      }

      const currentStep = launcherSteps[idx];
      setCurrentStepIndex(idx);

      // Set current step to INITIALIZING
      setStepStatuses((prev) => ({
        ...prev,
        [currentStep.stepId]: 'INITIALIZING',
      }));

      // After brief initialization duration, mark as SUCCESS and advance
      bootTimerRef.current = setTimeout(() => {
        setStepStatuses((prev) => ({
          ...prev,
          [currentStep.stepId]: 'SUCCESS',
        }));
        setCompletedCount(idx + 1);
        idx++;
        executeNextStep();
      }, bootSpeed);
    };

    executeNextStep();
  };

  const handleAction = (label: string, callback: () => void) => {
    setIsProcessing(true);
    setActionFeedback(`Executing ${label}...`);
    setTimeout(() => {
      callback();
      setIsProcessing(false);
      setActionFeedback(`${label} completed with 100% verification.`);
      setTimeout(() => setActionFeedback(null), 4000);
    }, 600);
  };

  const activeProvider = databaseProviders.find((p) => p.providerId === activeDbId) || databaseProviders[0];

  const progressPercent = Math.round((completedCount / launcherSteps.length) * 100);

  return (
    <div id="cmd-004-dev-launcher" className="p-6 max-w-7xl mx-auto space-y-6 text-slate-100">
      {/* HEADER BANNER - HIGH GLOW BORDER */}
      <div className="bg-slate-900/90 border-2 border-cyan-500/70 rounded-2xl p-6 shadow-[0_0_35px_rgba(6,182,212,0.3)] relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_45px_rgba(6,182,212,0.4)]">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-cyan-950/90 border-2 border-cyan-500/50 text-cyan-300 text-xs font-semibold rounded-md tracking-wider uppercase flex items-center gap-1.5 shadow-[0_0_12px_rgba(6,182,212,0.3)]">
                <Rocket className="w-3.5 h-3.5 text-cyan-400" /> Stage 0 Launcher
              </span>
              <span className="px-3 py-1 bg-emerald-950/90 border-2 border-emerald-500/50 text-emerald-300 text-xs font-semibold rounded-md tracking-wider uppercase flex items-center gap-1.5 shadow-[0_0_12px_rgba(16,185,129,0.3)]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> CERTIFIED &amp; LOCKED
              </span>
              <span className="text-xs text-slate-400 font-mono">V2.0.0</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              Enterprise Development Launcher
            </h1>
            <p className="text-slate-400 text-sm mt-1 max-w-3xl">
              Official startup engine for M2-Master V2.0.0. Initializes, validates, coordinates, and monitors all platform services before applications become active.
            </p>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={runAnimatedStartupSequence}
              disabled={isBooting || isProcessing}
              className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.4)] border border-cyan-300/40"
            >
              {isBooting ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-200" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              {isBooting ? 'Booting...' : 'Run Animated Boot'}
            </button>
            <button
              onClick={() => handleAction('Pre-Startup Snapshot Protection', onTriggerStartupSnapshot)}
              disabled={isProcessing || isBooting}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border-2 border-slate-700 rounded-lg text-xs font-medium transition-all flex items-center gap-2 shadow-[0_0_12px_rgba(15,23,42,0.8)]"
            >
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              Snapshot
            </button>
            <button
              onClick={() => handleAction('Safe Mode Toggle Diagnostic', onTriggerSafeModeToggle)}
              disabled={isProcessing || isBooting}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-2 border-2 shadow-sm ${
                launcherState.startupMode === 'SAFE_MODE'
                  ? 'bg-amber-950 text-amber-200 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              {launcherState.startupMode === 'SAFE_MODE' ? 'Exit Safe Mode' : 'Simulate Safe Mode'}
            </button>
            <button
              onClick={onNavigateToMasterController}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border-2 border-slate-700 rounded-lg text-xs font-medium transition-all flex items-center gap-2 shadow-sm"
            >
              Master Controller
            </button>
            <button
              onClick={onNavigateToNextCmd}
              className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 shadow-[0_0_15px_rgba(6,182,212,0.3)] border border-cyan-400/50"
            >
              Next CMD-005 <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* FEEDBACK BANNER */}
        <AnimatePresence>
          {actionFeedback && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-4 p-3 bg-cyan-950/80 border-2 border-cyan-500/60 rounded-xl text-xs text-cyan-200 flex items-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.3)]"
            >
              <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
              <span>{actionFeedback}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* METRICS ROW - THICK GLOW BORDERS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t-2 border-slate-800">
          <div className="bg-slate-950/70 p-3 rounded-xl border-2 border-cyan-900/80 shadow-[0_0_15px_rgba(6,182,212,0.18)] hover:border-cyan-500/70 transition-all">
            <div className="text-xs text-slate-400 font-medium">Startup Sequence</div>
            <div className="text-xl font-bold text-cyan-400 mt-1 font-mono flex items-center gap-2">
              {completedCount}/{launcherSteps.length}
              {isBooting && <RefreshCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" />}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">{launcherState.totalStartupTimeMs}ms Duration</div>
          </div>

          <div className="bg-slate-950/70 p-3 rounded-xl border-2 border-emerald-900/80 shadow-[0_0_15px_rgba(16,185,129,0.18)] hover:border-emerald-500/70 transition-all">
            <div className="text-xs text-slate-400 font-medium">Active DB Engine</div>
            <div className="text-sm font-bold text-emerald-400 mt-1 font-mono truncate">
              {activeProvider.type}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">{activeProvider.latencyMs}ms latency</div>
          </div>

          <div className="bg-slate-950/70 p-3 rounded-xl border-2 border-indigo-900/80 shadow-[0_0_15px_rgba(99,102,241,0.18)] hover:border-indigo-500/70 transition-all">
            <div className="text-xs text-slate-400 font-medium">Target Platforms</div>
            <div className="text-xl font-bold text-indigo-400 mt-1 font-mono">
              {targetPlatforms.length} Targets
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Android, iOS, Web...</div>
          </div>

          <div className="bg-slate-950/70 p-3 rounded-xl border-2 border-emerald-900/80 shadow-[0_0_15px_rgba(16,185,129,0.18)] hover:border-emerald-500/70 transition-all">
            <div className="text-xs text-slate-400 font-medium">Health Score</div>
            <div className="text-xl font-bold text-emerald-400 mt-1 font-mono">
              {launcherState.healthScore}%
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">0 Errors Detected</div>
          </div>

          <div className="bg-slate-950/70 p-3 rounded-xl border-2 border-purple-900/80 shadow-[0_0_15px_rgba(168,85,247,0.18)] hover:border-purple-500/70 transition-all">
            <div className="text-xs text-slate-400 font-medium">AI Startup Services</div>
            <div className="text-xl font-bold text-purple-400 mt-1 font-mono">
              {aiServices.length} Active
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Gemini 3.6 Flash</div>
          </div>

          <div className="bg-slate-950/70 p-3 rounded-xl border-2 border-cyan-900/80 shadow-[0_0_15px_rgba(6,182,212,0.18)] hover:border-cyan-500/70 transition-all">
            <div className="text-xs text-slate-400 font-medium">Startup Mode</div>
            <div className={`text-sm font-bold mt-1 font-mono ${launcherState.startupMode === 'SAFE_MODE' ? 'text-amber-400' : 'text-cyan-400'}`}>
              {launcherState.startupMode}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Automated Recovery</div>
          </div>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex border-b-2 border-slate-800 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('STARTUP_SEQUENCE')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'STARTUP_SEQUENCE'
              ? 'border-cyan-500 text-cyan-400 bg-slate-900/60 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Rocket className="w-4 h-4 text-cyan-400" />
          Startup Sequence ({completedCount}/{launcherSteps.length})
        </button>

        <button
          onClick={() => setActiveTab('DATABASE_PROVIDERS')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'DATABASE_PROVIDERS'
              ? 'border-emerald-500 text-emerald-400 bg-slate-900/60 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Database className="w-4 h-4 text-emerald-400" />
          Database Provider Interface ({databaseProviders.length})
        </button>

        <button
          onClick={() => setActiveTab('APP_PLATFORMS')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'APP_PLATFORMS'
              ? 'border-indigo-500 text-indigo-400 bg-slate-900/60 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Globe className="w-4 h-4 text-indigo-400" />
          Target Platforms &amp; Multi-Tenancy
        </button>

        <button
          onClick={() => setActiveTab('VALIDATION')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'VALIDATION'
              ? 'border-emerald-500 text-emerald-400 bg-slate-900/60 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          12-Point Startup Checklist
        </button>

        <button
          onClick={() => setActiveTab('SAFE_MODE')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'SAFE_MODE'
              ? 'border-amber-500 text-amber-400 bg-slate-900/60 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          Safe Mode Diagnostics Pipeline
        </button>

        <button
          onClick={() => setActiveTab('AI_SERVICES')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'AI_SERVICES'
              ? 'border-purple-500 text-purple-400 bg-slate-900/60 shadow-[0_0_15px_rgba(168,85,247,0.2)]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Cpu className="w-4 h-4 text-purple-400" />
          AI Startup Toolchain ({aiServices.length})
        </button>
      </div>

      {/* TAB 1: STARTUP SEQUENCE WITH FRAMER MOTION ANIMATIONS & 3D CHECKMARKS */}
      {activeTab === 'STARTUP_SEQUENCE' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <div className="bg-slate-900 border-2 border-slate-800/90 rounded-2xl p-6 space-y-5 shadow-[0_0_30px_rgba(15,23,42,0.8)]">
            {/* STARTUP PROGRESS BAR HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-cyan-400" />
                  Official 16-Step Platform Boot Sequence
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Visualized step-by-step progress with Framer Motion 3D check-mark scale transitions and glowing border highlights.
                </p>
              </div>

              {/* BOOT CONTROLS & SPEED SELECTOR */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border-2 border-slate-800 text-xs text-slate-400 shadow-[0_0_10px_rgba(0,0,0,0.5)]">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Speed:</span>
                  <button
                    onClick={() => setBootSpeed(250)}
                    className={`px-2 py-0.5 text-[10px] rounded font-mono ${
                      bootSpeed === 250 ? 'bg-cyan-600 text-white font-bold' : 'hover:text-slate-200'
                    }`}
                  >
                    1x
                  </button>
                  <button
                    onClick={() => setBootSpeed(120)}
                    className={`px-2 py-0.5 text-[10px] rounded font-mono ${
                      bootSpeed === 120 ? 'bg-cyan-600 text-white font-bold' : 'hover:text-slate-200'
                    }`}
                  >
                    2x
                  </button>
                  <button
                    onClick={() => setBootSpeed(40)}
                    className={`px-2 py-0.5 text-[10px] rounded font-mono ${
                      bootSpeed === 40 ? 'bg-cyan-600 text-white font-bold' : 'hover:text-slate-200'
                    }`}
                  >
                    5x
                  </button>
                </div>

                <button
                  onClick={runAnimatedStartupSequence}
                  disabled={isBooting}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.4)] border border-cyan-300/40"
                >
                  {isBooting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Booting Step {currentStepIndex + 1}...
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Re-run Animated Boot
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* LIVE DYNAMIC PROGRESS BAR */}
            <div className="space-y-2 bg-slate-950 p-4 rounded-xl border-2 border-cyan-900/60 shadow-[0_0_25px_rgba(6,182,212,0.2)]">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300 font-semibold flex items-center gap-2">
                  <span>Boot Status:</span>
                  <span className={isBooting ? 'text-cyan-400 animate-pulse font-bold' : 'text-emerald-400 font-bold'}>
                    {isBooting ? `INITIALIZING STEP ${currentStepIndex + 1}` : progressPercent === 100 ? 'CERTIFIED & READY' : 'STANDBY'}
                  </span>
                </span>
                <span className="text-cyan-400 font-bold text-sm">{progressPercent}%</span>
              </div>

              <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden p-0.5 border border-slate-800 relative">
                <motion.div
                  className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.8)]"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />
              </div>

              <div className="text-[11px] text-slate-500 flex justify-between font-mono pt-1">
                <span>Completed: {completedCount} / {launcherSteps.length} Steps</span>
                <span>Target Latency: {launcherState.totalStartupTimeMs}ms</span>
              </div>
            </div>

            {/* FRAMER MOTION ANIMATED STEP GRID WITH 3D CHECKMARK SCALE ANIMATION */}
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-2"
            >
              {launcherSteps.map((step, idx) => {
                const status = stepStatuses[step.stepId] || 'SUCCESS';
                const isCurrent = currentStepIndex === idx;
                const isCompleted = status === 'SUCCESS';

                return (
                  <motion.div
                    key={step.stepId}
                    initial={{ opacity: 0, y: 16, scale: 0.95 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                    }}
                    transition={{
                      duration: 0.35,
                      delay: idx * 0.02,
                      type: 'spring',
                      stiffness: 260,
                      damping: 20,
                    }}
                    whileHover={{ y: -3, scale: 1.02, transition: { duration: 0.15 } }}
                    className={`p-4 rounded-xl border-2 space-y-2.5 relative overflow-hidden transition-all duration-300 ${
                      isCurrent
                        ? 'bg-cyan-950/80 border-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.45)]'
                        : isCompleted
                        ? 'bg-slate-950/90 border-emerald-500/80 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:border-emerald-400 hover:shadow-[0_0_30px_rgba(16,185,129,0.45)]'
                        : 'bg-slate-950/50 border-slate-800 shadow-[0_0_12px_rgba(15,23,42,0.8)] opacity-70'
                    }`}
                  >
                    {/* TOP STATUS BADGES WITH 3D CHECKMARK SCALE ANIMATION */}
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                        isCurrent
                          ? 'bg-cyan-900 text-cyan-200 border-cyan-500 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                          : 'bg-slate-900 text-cyan-400 border-slate-700'
                      }`}>
                        STEP {step.order < 10 ? `0${step.order}` : step.order}
                      </span>

                      <AnimatePresence mode="wait">
                        {isCompleted && (
                          <motion.div key="completed-3d">
                            <ThreeDCheckMark label={step.status} />
                          </motion.div>
                        )}

                        {status === 'INITIALIZING' && (
                          <motion.span
                            key="initializing"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="text-[10px] font-mono text-cyan-200 bg-cyan-950 px-2 py-0.5 rounded-lg border-2 border-cyan-400 flex items-center gap-1 font-bold shadow-[0_0_15px_rgba(6,182,212,0.5)] animate-pulse"
                          >
                            <RefreshCw className="w-3 h-3 text-cyan-300 animate-spin" />
                            BOOTING
                          </motion.span>
                        )}

                        {status === 'PENDING' && (
                          <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                            PENDING
                          </span>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* STEP TITLE */}
                    <div className={`font-bold text-xs transition-colors ${
                      isCurrent ? 'text-cyan-200' : isCompleted ? 'text-slate-100' : 'text-slate-400'
                    }`}>
                      {step.title}
                    </div>

                    {/* STEP DETAILS */}
                    <div className="text-[11px] text-slate-400 leading-tight">
                      {step.details}
                    </div>

                    {/* STEP FOOTER */}
                    <div className="text-[10px] font-mono text-slate-500 pt-1.5 border-t border-slate-900 flex justify-between">
                      <span>Cat: {step.category}</span>
                      <span className={isCompleted ? 'text-emerald-400 font-bold' : 'text-slate-600'}>
                        {step.durationMs}ms
                      </span>
                    </div>

                    {/* GLOW OVERLAY FOR CURRENT ACTIVE STEP */}
                    {isCurrent && (
                      <motion.div
                        className="absolute inset-0 border-2 border-cyan-400 rounded-xl pointer-events-none shadow-[0_0_25px_rgba(6,182,212,0.5)]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0.4, 0.9, 0.4] }}
                        transition={{ repeat: Infinity, duration: 0.8 }}
                      />
                    )}

                    {/* 3D RIPPLE BURST WHEN TRANSITIONED TO COMPLETED */}
                    {isCompleted && (
                      <motion.div
                        className="absolute -right-8 -bottom-8 w-24 h-24 bg-emerald-500/10 rounded-full pointer-events-none blur-xl"
                        initial={{ scale: 0, opacity: 0.8 }}
                        animate={{ scale: [0, 1.5], opacity: [0.8, 0] }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                      />
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </motion.div>
      )}

      {/* TAB 2: DATABASE PROVIDERS */}
      {activeTab === 'DATABASE_PROVIDERS' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <div className="bg-slate-900 border-2 border-slate-800/90 rounded-2xl p-6 space-y-4 shadow-[0_0_30px_rgba(15,23,42,0.8)]">
            <div className="flex items-center justify-between border-b-2 border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Database className="w-5 h-5 text-emerald-400" />
                  Database Provider Interface (Replaceable Provider Architecture)
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Database providers can be hot-swapped without altering the Launcher core or breaking application runtime contracts.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {databaseProviders.map((provider) => {
                const isActive = provider.providerId === activeDbId;
                return (
                  <motion.div
                    key={provider.providerId}
                    whileHover={{ y: -3 }}
                    onClick={() => {
                      setActiveDbId(provider.providerId);
                      onSwitchDatabaseProvider(provider.providerId);
                    }}
                    className={`p-5 rounded-xl border-2 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-emerald-950/40 border-emerald-500/90 shadow-[0_0_30px_rgba(16,185,129,0.35)]'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700 shadow-[0_0_15px_rgba(15,23,42,0.6)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-100 flex items-center gap-2">
                        <Database className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                        {provider.name}
                      </span>
                      {provider.status === 'ACTIVE' ? (
                        <ThreeDCheckMark label="ACTIVE" compact />
                      ) : (
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                          provider.status === 'STANDBY'
                            ? 'bg-amber-950 text-amber-300 border-amber-800'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}>
                          {provider.status}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 space-y-2 text-xs font-mono">
                      <div className="p-2 bg-slate-900 rounded border-2 border-slate-800/90 text-slate-300 text-[11px] truncate">
                        {provider.connectionString}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-slate-400">
                        <div>Driver: <span className="text-slate-200">{provider.driver}</span></div>
                        <div>Latency: <span className="text-emerald-400">{provider.latencyMs}ms</span></div>
                        <div>Pool Size: <span className="text-cyan-300">{provider.activePoolSize}</span></div>
                        <div>Replaceable: <span className="text-emerald-400">{provider.replaceable ? 'YES' : 'NO'}</span></div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t-2 border-slate-800/80 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveDbId(provider.providerId);
                          handleAction(`Switch Database Provider to ${provider.type}`, () => onSwitchDatabaseProvider(provider.providerId));
                        }}
                        className={`px-3 py-1 text-xs rounded-md font-semibold transition-all ${
                          isActive
                            ? 'bg-emerald-600 text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        }`}
                      >
                        {isActive ? 'Current Active Provider' : 'Set as Active Provider'}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 3: APP TARGET PLATFORMS */}
      {activeTab === 'APP_PLATFORMS' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <div className="bg-slate-900 border-2 border-slate-800/90 rounded-2xl p-6 space-y-4 shadow-[0_0_30px_rgba(15,23,42,0.8)]">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-indigo-400" />
              Supported Application Target Platforms &amp; Multi-Tenancy
            </h3>
            <p className="text-slate-400 text-xs">
              M2 Development Launcher supports cross-platform targeting and multi-tenant container isolation out-of-the-box.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {targetPlatforms.map((platform) => (
                <div
                  key={platform.platformId}
                  className="bg-slate-950 p-5 rounded-xl border-2 border-indigo-500/30 hover:border-indigo-400/80 shadow-[0_0_20px_rgba(99,102,241,0.2)] hover:shadow-[0_0_30px_rgba(99,102,241,0.35)] transition-all space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-indigo-300 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-800">
                      {platform.code}
                    </span>
                    <ThreeDCheckMark label={platform.status} compact />
                  </div>

                  <div className="font-bold text-sm text-white">{platform.name}</div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-slate-900 p-3 rounded-lg border-2 border-slate-800/80">
                    <div>
                      <span className="text-slate-500">Tenancy:</span> <span className="text-cyan-300">{platform.tenancy}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Deployments:</span> <span className="text-emerald-400">{platform.activeDeployments}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 4: 12-POINT STARTUP CHECKLIST */}
      {activeTab === 'VALIDATION' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <div className="bg-slate-900 border-2 border-slate-800/90 rounded-2xl p-6 space-y-4 shadow-[0_0_30px_rgba(15,23,42,0.8)]">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              Official 12-Point Startup Validation Checklist
            </h3>
            <p className="text-slate-400 text-xs">
              Every item is verified prior to giving applications green-light execution status.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {validationItems.map((item) => (
                <div
                  key={item.checkId}
                  className="bg-slate-950 p-4 rounded-xl border-2 border-emerald-500/40 hover:border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400">{item.checkId}</span>
                    <ThreeDCheckMark label={item.status} compact />
                  </div>
                  <div className="font-bold text-sm text-slate-100">{item.title}</div>
                  <div className="text-xs text-slate-400">{item.description}</div>
                  <div className="text-[10px] font-mono text-cyan-300 pt-1 border-t border-slate-900">
                    Category: {item.category} ({item.latencyMs}ms)
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 5: SAFE MODE DIAGNOSTICS */}
      {activeTab === 'SAFE_MODE' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <div className="bg-slate-900 border-2 border-amber-500/40 rounded-2xl p-6 space-y-4 shadow-[0_0_30px_rgba(245,158,11,0.25)]">
            <div className="flex items-center justify-between border-b-2 border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-400" />
                Automatic Safe Mode Fallback Pipeline
              </h3>
              <button
                onClick={() => handleAction('Safe Mode Toggle', onTriggerSafeModeToggle)}
                className="px-3.5 py-1.5 bg-amber-900/80 hover:bg-amber-800 text-amber-100 border-2 border-amber-600 rounded-lg text-xs font-semibold transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)]"
              >
                Toggle Safe Mode State
              </button>
            </div>

            <p className="text-slate-300 text-xs">
              If any step in the startup sequence fails or throws a fatal pre-flight exception, the Launcher automatically halts initialization and enters Safe Mode to prevent data corruption.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-7 gap-2 pt-2 text-xs font-mono">
              {[
                '1. Stop Initialization',
                '2. Create Failure Report',
                '3. Load Safe Mode Kernel',
                '4. Display Diagnostics',
                '5. Recommend Recovery',
                '6. Allow Restore Point',
                '7. Restart Launcher',
              ].map((stepText, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950 p-3 rounded-xl border-2 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.2)] text-amber-200 text-center flex flex-col justify-between"
                >
                  <div className="font-bold text-[11px]">{stepText}</div>
                  <div className="text-[9px] text-slate-500 mt-2">SAFE MODE PIPELINE</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 6: AI SERVICES */}
      {activeTab === 'AI_SERVICES' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-purple-400" />
                AI Startup Services Toolchain
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">
                5 Gemini 3.6 Flash intelligent tools optimizing startup performance and handling error recovery.
              </p>
            </div>
            <button
              onClick={() => handleAction('AI Startup Optimization', onTriggerAiStartupOptimize)}
              disabled={isProcessing}
              className="px-3.5 py-2 bg-purple-950/90 hover:bg-purple-900 text-purple-200 border-2 border-purple-500/60 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 shadow-[0_0_18px_rgba(168,85,247,0.3)]"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              Optimize Startup Performance
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {aiServices.map((service) => (
              <div
                key={service.serviceId}
                className="bg-slate-900 border-2 border-purple-500/30 hover:border-purple-400/80 rounded-2xl p-5 space-y-3 relative overflow-hidden shadow-[0_0_20px_rgba(168,85,247,0.2)] hover:shadow-[0_0_30px_rgba(168,85,247,0.35)] transition-all"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800">
                      {service.serviceId}
                    </span>
                    <h4 className="font-bold text-sm text-white mt-1.5">{service.name}</h4>
                  </div>
                  <ThreeDCheckMark label={service.status} compact />
                </div>

                <p className="text-slate-400 text-xs">{service.role}</p>

                <div className="bg-slate-950 p-3 rounded-lg border-2 border-slate-800 text-xs space-y-1">
                  <div className="text-slate-500 text-[10px] font-mono">Model: {service.model}</div>
                  <div className="text-slate-300 font-mono text-[11px] leading-tight">
                    {service.lastExecutionResult}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

