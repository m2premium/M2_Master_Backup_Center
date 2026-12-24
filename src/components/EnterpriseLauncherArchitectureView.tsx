import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  AppWindow,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  Download,
  FolderPlus,
  HardDrive,
  Layers,
  ListOrdered,
  Monitor,
  Play,
  Power,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  ApplicationStateRecord,
  LauncherConsoleTelemetry,
  LauncherModuleDef,
  LauncherRecoveryRecord,
  LauncherShutdownRecord,
  StartupStepDetail,
} from '../types';

interface EnterpriseLauncherArchitectureViewProps {
  launcherModules: LauncherModuleDef[];
  startupSteps: StartupStepDetail[];
  telemetry: LauncherConsoleTelemetry;
  appStates: ApplicationStateRecord[];
  recoveries: LauncherRecoveryRecord[];
  shutdowns: LauncherShutdownRecord[];
  onRunBootSequence: () => Promise<void>;
  onTriggerSelfHealing: () => Promise<void>;
  onRunShutdown: () => Promise<void>;
  onUpdateAppState: (appId: string, state: string) => Promise<void>;
}

export const EnterpriseLauncherArchitectureView: React.FC<EnterpriseLauncherArchitectureViewProps> = ({
  launcherModules,
  startupSteps,
  telemetry,
  appStates,
  recoveries,
  shutdowns,
  onRunBootSequence,
  onTriggerSelfHealing,
  onRunShutdown,
  onUpdateAppState,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<
    'sequence' | 'modules' | 'console' | 'appmanager' | 'recovery' | 'shutdown'
  >('sequence');

  const [isExecutingBoot, setIsExecutingBoot] = useState(false);
  const [isExecutingRecovery, setIsExecutingRecovery] = useState(false);
  const [isExecutingShutdown, setIsExecutingShutdown] = useState(false);
  const [stepSearch, setStepSearch] = useState('');
  const [moduleCategoryFilter, setModuleCategoryFilter] = useState<string>('ALL');
  const [consoleFilter, setConsoleFilter] = useState<'ALL' | 'BOOT' | 'DB' | 'REG' | 'APP'>('ALL');

  // Application creation modal simulation
  const [showCreateAppModal, setShowCreateAppModal] = useState(false);
  const [newAppName, setNewAppName] = useState('');
  const [newAppCategory, setNewAppCategory] = useState('Enterprise Application');

  const handleBootClick = async () => {
    setIsExecutingBoot(true);
    await onRunBootSequence();
    setTimeout(() => setIsExecutingBoot(false), 800);
  };

  const handleHealingClick = async () => {
    setIsExecutingRecovery(true);
    await onTriggerSelfHealing();
    setTimeout(() => setIsExecutingRecovery(false), 800);
  };

  const handleShutdownClick = async () => {
    if (window.confirm('Are you sure you want to execute Graceful Platform Shutdown? This will flush state, close DB sockets, and update the global registry.')) {
      setIsExecutingShutdown(true);
      await onRunShutdown();
      setTimeout(() => setIsExecutingShutdown(false), 800);
    }
  };

  const filteredSteps = startupSteps.filter(
    (step) =>
      step.name.toLowerCase().includes(stepSearch.toLowerCase()) ||
      step.targetModule.toLowerCase().includes(stepSearch.toLowerCase()) ||
      step.logDetails.toLowerCase().includes(stepSearch.toLowerCase())
  );

  const filteredModules = launcherModules.filter((mod) => {
    if (moduleCategoryFilter === 'ALL') return true;
    return mod.category === moduleCategoryFilter;
  });

  const completedStepsCount = startupSteps.filter((s) => s.status === 'Completed').length;
  const progressPercent = Math.round((completedStepsCount / Math.max(1, startupSteps.length)) * 100);

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 shadow-2xl">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1 z-10">
            <div className="flex items-center gap-2.5">
              <span className="rounded-lg bg-blue-500/20 px-2.5 py-1 text-xs font-bold text-blue-400 ring-1 ring-blue-500/30">
                CMD-008
              </span>
              <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                Enterprise Launcher Architecture
              </h2>
              <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400 ring-1 ring-emerald-500/20">
                M2-Master Entry Point Locked
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-3xl">
              The official permanent entry point responsible for starting, monitoring, validating, and controlling the platform prior to application availability. Enforces mandatory Global Registry & Audit logging.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 z-10">
            <button
              onClick={handleBootClick}
              disabled={isExecutingBoot}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/30 transition-all hover:bg-blue-500 active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${isExecutingBoot ? 'animate-spin' : ''}`} />
              Run 17-Step Boot
            </button>

            <button
              onClick={handleHealingClick}
              disabled={isExecutingRecovery}
              className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-400 transition-all hover:bg-emerald-500/20 active:scale-95 disabled:opacity-50"
            >
              <Zap className={`h-4 w-4 ${isExecutingRecovery ? 'animate-bounce' : ''}`} />
              Self-Healing Recovery
            </button>

            <button
              onClick={handleShutdownClick}
              disabled={isExecutingShutdown}
              className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-400 transition-all hover:bg-rose-500/20 active:scale-95 disabled:opacity-50"
            >
              <Power className={`h-4 w-4 ${isExecutingShutdown ? 'animate-spin' : ''}`} />
              Graceful Shutdown
            </button>
          </div>
        </div>
      </div>

      {/* KPI Overview Telemetry Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {/* Metric 1: Boot Progress */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Startup Progress</span>
            <ListOrdered className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100">{progressPercent}%</span>
            <span className="text-xs text-slate-400">({completedStepsCount}/17 Steps)</span>
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-slate-800">
            <div
              className="h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Metric 2: Launcher Modules */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Launcher Modules</span>
            <Layers className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100">12 / 12</span>
            <span className="text-xs text-emerald-400">Active</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400 truncate">LM-001 through LM-012 Online</p>
        </div>

        {/* Metric 3: Database Status */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Database Status</span>
            <Database className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 font-bold text-slate-100 text-sm truncate" title={telemetry.databaseStatus}>
            {telemetry.databaseStatus}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-400">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            DAL Socket Pool Ready
          </div>
        </div>

        {/* Metric 4: App States */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Installed Apps</span>
            <AppWindow className="h-4 w-4 text-purple-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100">{appStates.length} Apps</span>
          </div>
          <p className="mt-2 text-[11px] text-purple-300 truncate">
            Active: {appStates.find((a) => a.state === 'Application Running')?.appName || 'M2 Platform Root'}
          </p>
        </div>

        {/* Metric 5: System Telemetry */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">CPU / RAM Load</span>
            <Cpu className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl font-bold text-slate-100">{telemetry.cpuLoadPct}%</span>
            <span className="text-xs text-slate-400">/ {telemetry.memoryUsageMb} MB</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            Uptime: {Math.floor(telemetry.uptimeSeconds / 3600)}h {Math.floor((telemetry.uptimeSeconds % 3600) / 60)}m
          </p>
        </div>

        {/* Metric 6: API / Build Status */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">API Gateway</span>
            <Server className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 font-bold text-slate-100 text-xs truncate">
            {telemetry.apiStatus}
          </div>
          <p className="mt-2 text-[11px] text-indigo-300 truncate">
            {telemetry.buildStatus}
          </p>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveSubTab('sequence')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              activeSubTab === 'sequence'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'border border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <ListOrdered className="h-4 w-4" />
            17-Step Boot Sequence
          </button>

          <button
            onClick={() => setActiveSubTab('modules')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              activeSubTab === 'modules'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'border border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <Layers className="h-4 w-4" />
            12 Launcher Modules (LM)
          </button>

          <button
            onClick={() => setActiveSubTab('console')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              activeSubTab === 'console'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'border border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <Terminal className="h-4 w-4" />
            Permanent Console & Telemetry
          </button>

          <button
            onClick={() => setActiveSubTab('appmanager')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              activeSubTab === 'appmanager'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'border border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <AppWindow className="h-4 w-4" />
            Application Loading & States
          </button>

          <button
            onClick={() => setActiveSubTab('recovery')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              activeSubTab === 'recovery'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'border border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="h-4 w-4" />
            Self-Healing & Recovery
          </button>

          <button
            onClick={() => setActiveSubTab('shutdown')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              activeSubTab === 'shutdown'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'border border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <Power className="h-4 w-4" />
            Shutdown Sequence
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: 17-Step Boot Sequence */}
      {activeSubTab === 'sequence' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100">Official 17-Step Platform Boot Sequence</h3>
              <p className="text-xs text-slate-400">
                Executed sequentially by LM-001 Startup Manager before mounting any application interface.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search boot steps..."
                value={stepSearch}
                onChange={(e) => setStepSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {filteredSteps.map((step) => (
              <div
                key={step.stepCode}
                className="group relative flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/90 p-4 transition-all hover:border-blue-500/40 hover:bg-slate-900 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 font-mono text-xs font-bold text-blue-400 ring-1 ring-slate-700">
                    {String(step.stepNumber).padStart(2, '0')}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-100 text-sm">{step.name}</span>
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-400">
                        {step.stepCode}
                      </span>
                      <span className="rounded bg-blue-500/10 px-2 py-0.5 text-[10px] text-blue-400 font-medium">
                        {step.targetModule}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{step.logDetails}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="text-right text-xs">
                    <div className="font-mono text-slate-300">{step.durationMs} ms</div>
                    <div className="text-[10px] text-slate-500">T+{step.timestamp}</div>
                  </div>
                  <span
                    className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      step.status === 'Completed'
                        ? 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20'
                        : step.status === 'In Progress'
                        ? 'bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20 animate-pulse'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {step.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: 12 Launcher Modules (LM-001..012) */}
      {activeSubTab === 'modules' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100">12 Core Launcher Modules (LM-001 through LM-012)</h3>
              <p className="text-xs text-slate-400">
                Independent platform control modules governing boot, config, database, registries, applications, services, and recovery.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Category:</span>
              <select
                value={moduleCategoryFilter}
                onChange={(e) => setModuleCategoryFilter(e.target.value)}
                className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
              >
                <option value="ALL">All Categories</option>
                <option value="Core Boot">Core Boot</option>
                <option value="System Controller">System Controller</option>
                <option value="Lifecycle Management">Lifecycle Management</option>
                <option value="Monitor & Recovery">Monitor & Recovery</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredModules.map((mod) => (
              <div
                key={mod.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl transition-all hover:border-blue-500/30"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-lg bg-blue-500/10 px-2.5 py-1 text-xs font-mono font-bold text-blue-400 ring-1 ring-blue-500/20">
                      {mod.code}
                    </span>
                    <h4 className="font-bold text-slate-100 text-sm">{mod.name}</h4>
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400 ring-1 ring-emerald-500/20">
                    Score: {mod.healthScore}%
                  </span>
                </div>

                <p className="mt-3 text-xs text-slate-400 leading-relaxed min-h-[2.5rem]">
                  {mod.description}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-500">{mod.category}</span>
                  <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                    <Clock className="h-3 w-3 text-slate-500" />
                    <span>Checked {mod.lastCheckAt.substring(11, 19)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: Permanent Startup Console & Telemetry */}
      {activeSubTab === 'console' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100">Permanent Startup Console Terminal</h3>
              <p className="text-xs text-slate-400">
                Displays real-time boot logs, database ping rates, registry verification checks, and AI/API gateway telemetry.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {(['ALL', 'BOOT', 'DB', 'REG', 'APP'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setConsoleFilter(filter)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    consoleFilter === filter
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs shadow-2xl space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 text-slate-500">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-emerald-400" />
                <span>M2-MASTER V2.0.0 LAUNCHER CONSOLE TERMINAL</span>
              </div>
              <span className="text-emerald-400 text-[11px] font-semibold">STREAM ACTIVE</span>
            </div>

            <div className="space-y-1.5 pt-2 text-slate-300 max-h-96 overflow-y-auto pr-2">
              <div className="text-blue-400">[LM-001 STARTUP] Initiating M2 Enterprise Launcher Engine V2.0.0...</div>
              <div className="text-slate-400">[LM-002 CONFIG] Binding process.env variables and runtime config locks.</div>
              <div className="text-emerald-400">[LM-002 VERIFY] Platform file verification complete: 100% integrity.</div>
              <div className="text-slate-300">[LM-001 KERNEL] Core Kernel KM-001..KM-012 mounted successfully.</div>
              <div className="text-purple-400">[LM-004 REGISTRY] Loaded 38 entries across REG-001 through REG-005.</div>
              <div className="text-cyan-400">[LM-003 DATABASE] Auto-detected Primary DB Provider DB-001 (PostgreSQL 16.4).</div>
              <div className="text-cyan-400">[LM-003 DATABASE] DAL Socket Pool created: 18 active sockets, 1.4ms latency.</div>
              <div className="text-emerald-400">[LM-003 DATABASE] Schema version 2.0.0 verified with zero checksum discrepancies.</div>
              <div className="text-indigo-400">[LM-005 APP-MGR] Administration platform ADM-001..012 initialized.</div>
              <div className="text-purple-400">[LM-005 APP-MGR] Detected 4 Installed Applications in Global State.</div>
              <div className="text-blue-400">[LM-006 SERVICE] Express API routes mounted at http://0.0.0.0:3000/api/*</div>
              <div className="text-emerald-400">[LM-009 HEALTH] Diagnostics check completed: 12/12 LM Modules Operational.</div>
              <div className="text-amber-400">[LM-008 REPORT] Startup Diagnostic Report generated & saved to Audit Trail.</div>
              <div className="text-emerald-400">[LM-007 BROWSER] Browser Viewport connected on Port 3000 proxy.</div>
              <div className="text-emerald-400 font-bold">[LM-001 LOGIN] Owner Super Admin session verified. Workspace ready.</div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: Application Manager & States */}
      {activeSubTab === 'appmanager' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100">Application Loading & State Architecture</h3>
              <p className="text-xs text-slate-400">
                Governs transition states: No Application → Application Restored → Registered → Loaded → Workspace Ready → Running.
              </p>
            </div>
            <button
              onClick={() => setShowCreateAppModal(true)}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-blue-500"
            >
              <FolderPlus className="h-4 w-4" />
              Create / Import Application
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {appStates.map((app) => (
              <div
                key={app.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-100 text-sm">{app.appName}</h4>
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-400">
                        {app.appId}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">Last Session: {app.lastActiveSession}</p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      app.state === 'Application Running'
                        ? 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20'
                        : app.state === 'Workspace Ready'
                        ? 'bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/20'
                        : app.state === 'Application Restored'
                        ? 'bg-purple-500/10 text-purple-400 ring-1 ring-purple-500/20'
                        : 'bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20'
                    }`}
                  >
                    {app.state}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Registered Modules:</span>
                    <span className="font-mono text-slate-200">{app.loadedModules.join(', ')}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Workspace Layout:</span>
                    <span className="text-slate-200">{app.workspaceConfig.layoutMode}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Active Tabs:</span>
                    <span className="text-slate-200">{app.workspaceConfig.activeTabs.join(', ')}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">Updated: {app.updatedAt}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onUpdateAppState(app.appId, 'Application Running')}
                      className="rounded-lg border border-slate-800 bg-slate-800 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
                    >
                      Open Workspace
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Create App Modal */}
          {showCreateAppModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
              <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-4">
                <h3 className="text-lg font-bold text-slate-100">Create / Register Application Blueprint</h3>
                <p className="text-xs text-slate-400">
                  Register a new application blueprint under M2 Enterprise Launcher control.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300">Application Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Global Supply Chain Portal"
                      value={newAppName}
                      onChange={(e) => setNewAppName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300">Application Category</label>
                    <select
                      value={newAppCategory}
                      onChange={(e) => setNewAppCategory(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                    >
                      <option value="Enterprise Application">Enterprise Application</option>
                      <option value="Analytical Dashboard">Analytical Dashboard</option>
                      <option value="Client Offline Terminal">Client Offline Terminal</option>
                    </select>
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end gap-2">
                  <button
                    onClick={() => setShowCreateAppModal(false)}
                    className="rounded-xl border border-slate-800 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      if (newAppName.trim()) {
                        await onUpdateAppState(`APP-${Date.now().toString().slice(-4)}`, 'Application Registered');
                        setShowCreateAppModal(false);
                        setNewAppName('');
                      }
                    }}
                    className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    Register Application
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 5: Self-Healing & Recovery */}
      {activeSubTab === 'recovery' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100">Self-Healing & Diagnostic Recovery Engine</h3>
              <p className="text-xs text-slate-400">
                LM-010 Recovery Manager detects startup anomalies, displays cause breakdown, and executes rollbacks or retries.
              </p>
            </div>
            <button
              onClick={handleHealingClick}
              disabled={isExecutingRecovery}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-emerald-500"
            >
              <Zap className="h-4 w-4" />
              Execute Self-Healing Diagnostics
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <h4 className="font-bold text-slate-100 text-sm">Recovery Log History</h4>

            <div className="space-y-3">
              {recoveries.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-100">{rec.id}</span>
                      <span className="text-slate-500">| Failed Step:</span>
                      <span className="font-mono text-amber-400">{rec.failedStep}</span>
                    </div>
                    <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-bold text-emerald-400">
                      {rec.outcome}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-slate-300">
                    <div>
                      <span className="text-slate-500">Failure Reason: </span>
                      {rec.failureReason}
                    </div>
                    <div>
                      <span className="text-slate-500">Root Cause: </span>
                      {rec.rootCause}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                    <span>Recovery Option: <strong className="text-blue-400">{rec.recoveryOption}</strong></span>
                    <span>Executed: {rec.executedAt}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 6: Graceful Shutdown */}
      {activeSubTab === 'shutdown' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100">Graceful Platform Shutdown Sequence</h3>
              <p className="text-xs text-slate-400">
                LM-012 Shutdown Manager saves active workspaces, flushes logs, closes DB sockets, and updates global registry.
              </p>
            </div>
            <button
              onClick={handleShutdownClick}
              disabled={isExecutingShutdown}
              className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-rose-500"
            >
              <Power className="h-4 w-4" />
              Execute Platform Shutdown
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <h4 className="font-bold text-slate-100 text-sm">Shutdown History Log</h4>

            <div className="space-y-3">
              {shutdowns.map((sht) => (
                <div
                  key={sht.id}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="font-bold text-slate-100">{sht.action}</span>
                    <span className="rounded bg-blue-500/10 px-2 py-0.5 font-bold text-blue-400">
                      {sht.status}
                    </span>
                  </div>
                  <p className="text-slate-400">{sht.details}</p>
                  <p className="text-[11px] text-slate-500 text-right">Timestamp: {sht.timestamp}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
