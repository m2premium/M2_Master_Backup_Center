import React, { useState } from 'react';
import {
  Hammer,
  Cpu,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  ShieldCheck,
  Zap,
  Terminal,
  Activity,
  Box,
  FileCheck,
  FolderGit2,
  Sparkles,
  Bot,
  Database,
  ArrowRight,
  ArrowLeft,
  Smartphone,
  Globe,
  Monitor,
  Server,
  RefreshCw,
  Copy,
  Check,
  HardDrive,
  Code2,
  Lock,
  Search,
  CheckCircle,
} from 'lucide-react';
import {
  M2BuildToolEnvironment,
  M2BuildToolAspect,
  M2BuildServiceModule,
  M2AiBuildService,
  M2BuildWorkflowStep,
  M2BuildValidationCheck,
  M2BuildToolsManagerState,
  M2BuildToolPlatformCode,
} from '../types';

interface EnterpriseBuildToolsManagerViewProps {
  state: M2BuildToolsManagerState;
  environments: M2BuildToolEnvironment[];
  aspects: M2BuildToolAspect[];
  services: M2BuildServiceModule[];
  aiServices: M2AiBuildService[];
  workflowSteps: M2BuildWorkflowStep[];
  validationChecks: M2BuildValidationCheck[];
  onSelectPlatform: (code: M2BuildToolPlatformCode) => void;
  onToggleApproval: () => void;
  onNavigateToTab?: (tabId: string) => void;
}

export const EnterpriseBuildToolsManagerView: React.FC<
  EnterpriseBuildToolsManagerViewProps
> = ({
  state,
  environments,
  aspects,
  services,
  aiServices,
  workflowSteps,
  validationChecks,
  onSelectPlatform,
  onToggleApproval,
  onNavigateToTab,
}) => {
  const [activeTab, setActiveTab] = useState<
    'platforms' | 'tools' | 'services' | 'ai' | 'workflow' | 'protection' | 'validation'
  >('platforms');

  const [isSimulatingBuild, setIsSimulatingBuild] = useState(false);
  const [buildLogs, setBuildLogs] = useState<string[]>([]);
  const [buildSuccessMessage, setBuildSuccessMessage] = useState<string | null>(null);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(-1);
  const [copiedLog, setCopiedLog] = useState(false);
  const [selectedEnvCode, setSelectedEnvCode] = useState<M2BuildToolPlatformCode>(
    state.activePlatformCode
  );

  const activeEnv =
    environments.find((e) => e.code === selectedEnvCode) || environments[0];

  const handlePlatformChange = (code: M2BuildToolPlatformCode) => {
    setSelectedEnvCode(code);
    onSelectPlatform(code);
  };

  const runLiveBuildPipeline = () => {
    setIsSimulatingBuild(true);
    setBuildLogs([]);
    setBuildSuccessMessage(null);
    setActiveStepIndex(0);

    const logs: string[] = [
      `[M2-BUILD-ENGINE] Initiating CMD-008 Enterprise Build Workflow for target platform: ${activeEnv.name}...`,
      `[AUTOMATIC-PROTECTION] Creating Pre-Build Snapshot & Restore Point [SNP-BUILD-LIVE-${Date.now()}]...`,
      `[AUTOMATIC-PROTECTION] Executing CMD-018 Duplicate Code & Asset Detection... ZERO duplicates found.`,
    ];
    setBuildLogs([...logs]);

    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step < workflowSteps.length) {
        setActiveStepIndex(step);
        const currentStepObj = workflowSteps[step];
        const newLog = `[STEP ${step + 1}/${workflowSteps.length}] ${currentStepObj.name}: ${currentStepObj.details} (${currentStepObj.avgDurationMs}ms)`;
        setBuildLogs((prev) => [...prev, newLog]);
      } else {
        clearInterval(interval);
        setActiveStepIndex(workflowSteps.length);
        const finalLog = `[SUCCESS] Build completed & verified for ${activeEnv.name}. Registered in REG-022 Build Registry with SHA-256 hash.`;
        setBuildLogs((prev) => [...prev, finalLog]);
        setBuildSuccessMessage(`Build Pipeline Executed & Certified for ${activeEnv.name}`);
        setIsSimulatingBuild(false);
      }
    }, 450);
  };

  const handleCopyLogs = () => {
    navigator.clipboard.writeText(buildLogs.join('\n'));
    setCopiedLog(true);
    setTimeout(() => setCopiedLog(false), 2000);
  };

  const getPlatformIcon = (code: M2BuildToolPlatformCode) => {
    switch (code) {
      case 'ANDROID':
        return Smartphone;
      case 'IOS':
        return Smartphone;
      case 'WEB':
        return Globe;
      case 'DESKTOP':
        return Monitor;
      case 'PWA':
        return Layers;
      case 'API_SERVICES':
        return Server;
      case 'FUTURE_PLATFORM':
        return Cpu;
      default:
        return Hammer;
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* HEADER BANNER */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-slate-900/90 p-6 shadow-2xl backdrop-blur-xl">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="rounded-md bg-cyan-950 px-2.5 py-1 text-cyan-400 border border-cyan-800 font-bold">
                STAGE 0 • CMD-008
              </span>
              <span className="rounded-md bg-emerald-950 px-2.5 py-1 text-emerald-400 border border-emerald-800 font-bold">
                {state.status}
              </span>
              <span className="rounded-md bg-purple-950 px-2.5 py-1 text-purple-300 border border-purple-800 font-bold">
                PRIORITY: {state.priority}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 text-white shadow-lg">
                <Hammer className="h-7 w-7 animate-pulse" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-100 font-mono tracking-tight">
                  ENTERPRISE BUILD TOOLS MANAGER
                </h1>
                <p className="text-xs text-slate-400 font-mono">
                  Configure, validate, and manage cross-platform SDKs, compilers, runtimes, and build pipelines across Android, iOS, Web, Desktop & API Services.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono pt-1">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Certified By: <strong className="text-slate-200">{state.certifiedBy}</strong></span>
              <span className="text-slate-600">•</span>
              <span>System ID: <code className="text-cyan-300">{state.systemId}</code></span>
            </div>
          </div>

          {/* ACTION BUTTONS & APPROVAL */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={runLiveBuildPipeline}
              disabled={isSimulatingBuild}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 text-white font-mono text-xs font-bold hover:from-cyan-500 hover:to-indigo-500 transition-all shadow-lg shadow-cyan-900/30 cursor-pointer disabled:opacity-50"
            >
              {isSimulatingBuild ? (
                <RefreshCw className="h-4 w-4 animate-spin text-cyan-200" />
              ) : (
                <Zap className="h-4 w-4 text-yellow-300" />
              )}
              <span>{isSimulatingBuild ? 'Building...' : 'Execute 9-Step Build'}</span>
            </button>

            <button
              onClick={onToggleApproval}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border font-mono text-xs font-bold transition-all shadow-md cursor-pointer ${
                state.ownerSuperAdminApproved
                  ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300 hover:bg-emerald-900'
                  : 'bg-rose-950/80 border-rose-500/50 text-rose-300 hover:bg-rose-900'
              }`}
            >
              <Lock className="h-4 w-4" />
              <span>
                {state.ownerSuperAdminApproved
                  ? 'Super Admin Approved'
                  : 'Approval Pending'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* METRICS DASHBOARD */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 shadow-sm">
          <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Active Platform</p>
          <p className="text-sm font-bold text-cyan-300 font-mono mt-1 truncate">
            {activeEnv.code}
          </p>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">{activeEnv.name}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 shadow-sm">
          <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Build Tools</p>
          <p className="text-xl font-bold text-slate-100 font-mono mt-1">
            {state.totalToolsCount} / 11
          </p>
          <p className="text-[10px] text-emerald-400 font-mono mt-0.5">100% Operational</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 shadow-sm">
          <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Build Profiles</p>
          <p className="text-xl font-bold text-indigo-300 font-mono mt-1">
            {state.activeBuildProfiles} Profiles
          </p>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">Release & Debug</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 shadow-sm">
          <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Daily Builds</p>
          <p className="text-xl font-bold text-purple-300 font-mono mt-1">
            {state.totalBuildsToday.toLocaleString()}
          </p>
          <p className="text-[10px] text-emerald-400 font-mono mt-0.5">100% Pass Rate</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 shadow-sm">
          <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Avg Build Speed</p>
          <p className="text-xl font-bold text-emerald-300 font-mono mt-1">
            {state.averageBuildTimeSec}s
          </p>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">esbuild + SWC</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 shadow-sm">
          <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Cache Hit Ratio</p>
          <p className="text-xl font-bold text-yellow-300 font-mono mt-1">
            {state.cacheHitRatioPercent}%
          </p>
          <p className="text-[10px] text-emerald-400 font-mono mt-0.5">Content-Addressed</p>
        </div>
      </div>

      {/* NAVIGATION TAB BAR */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-800 pb-2 custom-scrollbar no-scrollbar">
        {[
          { id: 'platforms', label: 'Supported Environments', icon: Globe, count: environments.length },
          { id: 'tools', label: '11 Build Tools', icon: Hammer, count: aspects.length },
          { id: 'services', label: '10 Build Services', icon: Cpu, count: services.length },
          { id: 'ai', label: '6 AI Build Services', icon: Bot, count: aiServices.length },
          { id: 'workflow', label: '9-Step Workflow Pipeline', icon: Layers, count: workflowSteps.length },
          { id: 'protection', label: 'Automatic Safeguards', icon: ShieldCheck, count: 8 },
          { id: 'validation', label: '7-Point Validation', icon: CheckCircle2, count: validationChecks.length },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-900/30 border border-cyan-400/40'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              <span className="rounded-full bg-slate-950/60 px-1.5 py-0.5 text-[10px] border border-slate-700/50">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: SUPPORTED BUILD ENVIRONMENTS */}
      {activeTab === 'platforms' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-200 font-mono flex items-center gap-2">
              <Globe className="h-4 w-4 text-cyan-400" />
              <span>SUPPORTED BUILD ENVIRONMENTS ({environments.length})</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              Click a target environment to set as active build platform
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {environments.map((env) => {
              const Icon = getPlatformIcon(env.code);
              const isSelected = selectedEnvCode === env.code;

              return (
                <div
                  key={env.envId}
                  onClick={() => handlePlatformChange(env.code)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between space-y-3 ${
                    isSelected
                      ? 'bg-slate-900/90 border-cyan-500 shadow-lg shadow-cyan-950/50 ring-1 ring-cyan-500/40'
                      : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-0 right-0 bg-cyan-600 text-white text-[9px] font-mono font-bold px-2.5 py-0.5 rounded-bl-lg shadow">
                      ACTIVE TARGET
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl ${isSelected ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-cyan-400'}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-100 font-mono">
                          {env.name}
                        </h3>
                        <p className="text-[11px] text-slate-400 font-mono">{env.category}</p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-sans">
                      {env.description}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-800/80 font-mono text-[11px]">
                    <div className="flex items-center justify-between text-slate-400">
                      <span>SDK Version:</span>
                      <span className="text-slate-200 font-semibold">{env.sdkVersion}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Compiler:</span>
                      <span className="text-cyan-300">{env.compiler}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Runtime:</span>
                      <span className="text-indigo-300">{env.runtime}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Target Binary:</span>
                      <span className="text-emerald-300 font-semibold">{env.buildTarget}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: BUILD TOOLS & COMPONENTS (11 ASPECTS) */}
      {activeTab === 'tools' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-200 font-mono flex items-center gap-2">
              <Hammer className="h-4 w-4 text-cyan-400" />
              <span>ENTERPRISE BUILD TOOL COMPONENTS ({aspects.length})</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              11 Core Build Framework Modules (SDK, Compiler, Runtime, Caching, Validation, Logs)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {aspects.map((asp) => (
              <div
                key={asp.aspectId}
                className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 hover:border-slate-700 transition-all space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 text-[10px] font-mono border border-cyan-800 font-bold">
                    {asp.code}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[10px] font-mono border border-emerald-800 font-bold">
                    HEALTH: {asp.healthScore}%
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-100 font-mono">
                  {asp.title}
                </h3>

                <p className="text-xs text-slate-400 leading-snug">
                  {asp.description}
                </p>

                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 font-mono text-[11px] text-cyan-400 flex items-center gap-2">
                  <Terminal className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
                  <span className="truncate">{asp.configSummary}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: 10 BUILD SERVICES */}
      {activeTab === 'services' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-200 font-mono flex items-center gap-2">
              <Cpu className="h-4 w-4 text-indigo-400" />
              <span>INITIALIZED BUILD SERVICES ({services.length})</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              SDKs, Runtimes, Package Validation, and Dependency Resolution
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {services.map((svc) => (
              <div
                key={svc.serviceId}
                className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 transition-all flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-100 font-mono">
                      {svc.name}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    {svc.description}
                  </p>
                  <div className="flex items-center gap-2 pt-1 font-mono text-[10px]">
                    <span className="text-cyan-400">Type: {svc.type}</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-emerald-400">Mode: {svc.detectStatus}</span>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-lg bg-emerald-950 text-emerald-300 text-[10px] font-mono border border-emerald-800 font-bold shrink-0">
                  {svc.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: 6 AI BUILD SERVICES */}
      {activeTab === 'ai' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-200 font-mono flex items-center gap-2">
              <Bot className="h-4 w-4 text-purple-400 animate-pulse" />
              <span>AI BUILD SERVICES ({aiServices.length})</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              Gemini 3.0 Pro-powered Build Advisor, Dependency Analyzer & Optimizer
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {aiServices.map((ai) => (
              <div
                key={ai.aiServiceId}
                className="p-4 rounded-2xl border border-purple-500/30 bg-slate-900/80 hover:bg-slate-900 hover:border-purple-500/60 transition-all space-y-3 relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-purple-400" />
                    <span className="text-xs font-bold text-purple-200 font-mono">
                      {ai.name}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 text-[10px] font-mono border border-purple-800 font-bold">
                    {ai.accuracyRate}% ACCURACY
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-snug">
                  {ai.description}
                </p>

                <div className="space-y-1 font-mono text-[10px] pt-1 border-t border-slate-800">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Role:</span>
                    <span className="text-slate-200 font-semibold">{ai.role}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>AI Engine:</span>
                    <span className="text-purple-300 font-semibold">{ai.modelEngine}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: 9-STEP WORKFLOW PIPELINE */}
      {activeTab === 'workflow' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-200 font-mono flex items-center gap-2">
              <Layers className="h-4 w-4 text-cyan-400" />
              <span>9-STEP ENTERPRISE BUILD WORKFLOW PIPELINE</span>
            </h2>
            <button
              onClick={runLiveBuildPipeline}
              disabled={isSimulatingBuild}
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-mono font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Simulate Pipeline Execution</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {workflowSteps.map((step, idx) => {
              const isExecuting = activeStepIndex === idx;
              const isPassed = activeStepIndex > idx || (!isSimulatingBuild && activeStepIndex === workflowSteps.length);

              return (
                <div
                  key={step.stepId}
                  className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-4 font-mono ${
                    isExecuting
                      ? 'bg-cyan-950/80 border-cyan-400 shadow-lg ring-1 ring-cyan-400/40'
                      : isPassed
                      ? 'bg-slate-900/80 border-emerald-500/40'
                      : 'bg-slate-900/40 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                        isExecuting
                          ? 'bg-cyan-500 text-white animate-pulse'
                          : isPassed
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {step.order}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-100">{step.name}</span>
                        <span className="text-[10px] text-slate-500">({step.avgDurationMs}ms)</span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-sans mt-0.5">{step.details}</p>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-md text-[10px] font-bold border shrink-0 ${
                      isExecuting
                        ? 'bg-cyan-900 text-cyan-200 border-cyan-500 animate-pulse'
                        : isPassed
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : 'bg-slate-950 text-slate-500 border-slate-800'
                    }`}
                  >
                    {isExecuting ? 'EXECUTING...' : isPassed ? 'PASSED' : step.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 6: AUTOMATIC PROTECTION */}
      {activeTab === 'protection' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-200 font-mono flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>AUTOMATIC PROTECTION BEFORE EVERY BUILD</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              Enforced non-bypassable pre-flight security and auditing procedures
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { title: 'Create Restore Point', desc: 'Saves point-in-time state to Backup Platform prior to build execution.', icon: RotateCcw, status: 'ENFORCED' },
              { title: 'Create Build Snapshot', desc: 'Captures full codebase AST snapshot and lockfile state.', icon: HardDrive, status: 'ENFORCED' },
              { title: 'Validate Dependencies', desc: 'Verifies lockfiles against CVE database and REG-030 Dependency Registry.', icon: CheckCircle, status: 'ENFORCED' },
              { title: 'Execute AI Review', desc: 'Gemini 3.0 Pro performs deep AST code review for syntax and security risks.', icon: Bot, status: 'ENFORCED' },
              { title: 'Execute Duplicate Detection', desc: 'Runs CMD-018 Duplicate Detection Engine across modules and assets.', icon: Search, status: 'ENFORCED' },
              { title: 'Update Registry', desc: 'Registers generated build artifact into REG-022 Build Registry with SHA-256.', icon: Database, status: 'ENFORCED' },
              { title: 'Update Documentation', desc: 'Auto-generates build provenance documentation and platform specs.', icon: FileCheck, status: 'ENFORCED' },
              { title: 'Update Audit Log', desc: 'Appends immutable event record into REG-027 Audit Registry with Super Admin signature.', icon: Lock, status: 'ENFORCED' },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2 rounded-xl bg-slate-800 text-cyan-400">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[9px] font-mono border border-emerald-800 font-bold">
                      {item.status}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-slate-100 font-mono pt-1">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 7: VALIDATION CHECKS & INTEGRATIONS */}
      {activeTab === 'validation' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-200 font-mono flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>7-POINT VALIDATION GATEKEEPER & PLATFORM INTEGRATIONS</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              Architecture & Registry Compliance Audit
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {validationChecks.map((chk) => (
              <div
                key={chk.checkId}
                className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 transition-all space-y-2"
              >
                <div className="flex items-center justify-between font-mono">
                  <span className="text-xs font-bold text-slate-100">{chk.title}</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[9px] border border-emerald-800 font-bold">
                    {chk.status} ({chk.latencyMs}ms)
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-sans leading-relaxed">
                  {chk.description}
                </p>
              </div>
            ))}
          </div>

          {/* Integration Matrix Cards */}
          <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/80 space-y-3">
            <h3 className="text-xs font-bold text-slate-200 font-mono flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-indigo-400" />
              <span>M2-MASTER V2.0.0 PLATFORM INTEGRATIONS</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-[11px] font-mono">
              {[
                'Global Registry',
                'Workspace Manager',
                'Database Platform',
                'AI Platform (CMD-006)',
                'Backup Platform',
                'Version Platform',
                'Documentation Platform',
                'Enterprise Launcher',
                'CMD-018 Duplicate Detection',
                'Testing Framework (CMD-009)',
              ].map((name, i) => (
                <div
                  key={i}
                  className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 text-cyan-300 flex items-center gap-1.5"
                >
                  <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* LIVE BUILD CONSOLE SIMULATOR LOGS */}
      {buildLogs.length > 0 && (
        <div className="rounded-2xl border border-cyan-500/30 bg-slate-950 p-4 shadow-2xl space-y-3 font-mono">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
              <Terminal className="h-4 w-4 text-cyan-400 animate-pulse" />
              <span>LIVE BUILD PIPELINE CONSOLE OUTPUT</span>
            </div>

            <button
              onClick={handleCopyLogs}
              className="text-[10px] text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              {copiedLog ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              <span>{copiedLog ? 'Copied' : 'Copy Logs'}</span>
            </button>
          </div>

          <div className="max-h-48 overflow-y-auto space-y-1 text-[11px] text-slate-300 custom-scrollbar pr-2">
            {buildLogs.map((log, idx) => (
              <p
                key={idx}
                className={
                  log.includes('[SUCCESS]')
                    ? 'text-emerald-400 font-bold'
                    : log.includes('[AUTOMATIC-PROTECTION]')
                    ? 'text-purple-300'
                    : 'text-slate-300'
                }
              >
                {log}
              </p>
            ))}
          </div>

          {buildSuccessMessage && (
            <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>{buildSuccessMessage}</span>
            </div>
          )}
        </div>
      )}

      {/* STAGE 0 CERTIFICATION FOOTER & NEXT STEP NAVIGATION */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-800">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-100">
                STAGE 0 CMD-008: ENTERPRISE BUILD TOOLS MANAGER
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px] font-bold border border-emerald-800">
                CERTIFIED
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              All build environments, 11 tools, 10 services, 6 AI advisors, and 9-step pipeline active.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {onNavigateToTab && (
            <>
              <button
                onClick={() => onNavigateToTab('cmd-007')}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-slate-700"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-cyan-400" />
                <span>Prev: CMD-007</span>
              </button>

              <button
                onClick={() => onNavigateToTab('cmd-009')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
              >
                <span>Next: Stage 0 CMD-009</span>
                <ArrowRight className="h-3.5 w-3.5 text-cyan-200" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
