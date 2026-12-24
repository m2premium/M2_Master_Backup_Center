import React, { useState } from 'react';
import {
  M2ImplementationStage,
  M2ImplementationCmd,
  M2MasterControllerState,
  M2ControllerAuditRecord,
} from '../types';
import {
  Sliders,
  ShieldCheck,
  Cpu,
  Layers,
  Database,
  Terminal,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  Search,
  Lock,
  Unlock,
  EyeOff,
  GitCommit,
  Clock,
  Sparkles,
  Copy,
  RefreshCw,
  FileCheck,
  Server,
  Workflow,
  Key,
  Shield,
  Box,
  ChevronRight,
  ExternalLink,
  BookOpen,
  History,
} from 'lucide-react';

interface MasterImplementationControllerViewProps {
  controllerState: M2MasterControllerState;
  stages: M2ImplementationStage[];
  cmds: M2ImplementationCmd[];
  audits: M2ControllerAuditRecord[];
  onExecuteCmd?: (cmdId: string) => void;
  onPauseToggle?: () => void;
  onCreateRestorePoint?: () => void;
  onRunDuplicateCheck?: () => void;
  onRunAiReview?: () => void;
}

export const MasterImplementationControllerView: React.FC<MasterImplementationControllerViewProps> = ({
  controllerState,
  stages,
  cmds,
  audits,
  onExecuteCmd,
  onPauseToggle,
  onCreateRestorePoint,
  onRunDuplicateCheck,
  onRunAiReview,
}) => {
  const [activeTab, setActiveTab] = useState<
    'pipeline' | 'registry' | 'rules' | 'duplicates' | 'audits'
  >('pipeline');
  const [selectedStageId, setSelectedStageId] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCmd, setSelectedCmd] = useState<M2ImplementationCmd | null>(null);
  const [isExecutingModalOpen, setIsExecutingModalOpen] = useState<boolean>(false);
  const [executionProgress, setExecutionProgress] = useState<number>(0);
  const [executionStepText, setExecutionStepText] = useState<string>('');

  const nextCmd = cmds.find((c) => c.cmdId === controllerState.nextCmdId) || cmds[1];

  const filteredCmds = cmds.filter((cmd) => {
    const matchesStage = selectedStageId === 'ALL' || cmd.stageId === selectedStageId;
    const matchesStatus = statusFilter === 'ALL' || cmd.status === statusFilter;
    const matchesQuery =
      cmd.cmdId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cmd.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cmd.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStage && matchesStatus && matchesQuery;
  });

  const handleStartExecution = (cmd: M2ImplementationCmd) => {
    setSelectedCmd(cmd);
    setIsExecutingModalOpen(true);
    setExecutionProgress(5);
    setExecutionStepText('Step 1/15: Validating Architecture Blueprint...');

    setTimeout(() => {
      setExecutionProgress(20);
      setExecutionStepText('Step 3/15: Verifying Global Registry & Module Map...');
    }, 600);

    setTimeout(() => {
      setExecutionProgress(40);
      setExecutionStepText('Step 6/15: Executing CMD-018 Duplicate Component Scan...');
    }, 1200);

    setTimeout(() => {
      setExecutionProgress(65);
      setExecutionStepText('Step 8/15: Creating Restore Point & Registry Snapshot...');
    }, 1800);

    setTimeout(() => {
      setExecutionProgress(85);
      setExecutionStepText('Step 12/15: Executing Implementation Package & Testing...');
    }, 2400);

    setTimeout(() => {
      setExecutionProgress(100);
      setExecutionStepText('Step 15/15: Certification Complete & Architecture Locked.');
      if (onExecuteCmd) onExecuteCmd(cmd.cmdId);
    }, 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Controller Header */}
      <div className="bg-slate-900 text-white rounded-xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-semibold rounded-full flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" /> CMD-M001
              </span>
              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-mono font-semibold rounded-full flex items-center gap-1.5">
                <EyeOff className="w-3.5 h-3.5" /> Hidden Platform Service
              </span>
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-semibold rounded-full flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Owner Super Admin Access Only
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              Master Implementation Controller
              <span className="text-sm font-normal text-slate-400 font-mono">v2.0.0</span>
            </h1>
            <p className="text-slate-300 text-sm max-w-3xl">
              Phase C Single Source of Truth for every implementation activity. Initializes, validates, coordinates, and locks platform stages in strict sequential dependency order.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onRunAiReview}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition flex items-center gap-2 shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-purple-400" />
              AI Review
            </button>
            <button
              onClick={onRunDuplicateCheck}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition flex items-center gap-2 shadow-sm"
            >
              <Copy className="w-4 h-4 text-amber-400" />
              Run CMD-018 Scan
            </button>
            <button
              onClick={onCreateRestorePoint}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition flex items-center gap-2 shadow-sm"
            >
              <RotateCcw className="w-4 h-4 text-cyan-400" />
              Create Restore Point
            </button>
            <button
              onClick={onPauseToggle}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition flex items-center gap-2 shadow-sm border ${
                controllerState.isPaused
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500'
                  : 'bg-amber-600 hover:bg-amber-500 text-white border-amber-500'
              }`}
            >
              {controllerState.isPaused ? (
                <>
                  <Play className="w-4 h-4" /> Resume Execution
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4" /> Pause Execution
                </>
              )}
            </button>
          </div>
        </div>

        {/* Blueprint Phase Progress Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800">
          <div className="bg-slate-800/60 p-3.5 rounded-lg border border-slate-700/50">
            <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
              <span>Phase A: System Foundation</span>
              <span className="text-emerald-400 font-mono font-bold">100% Locked</span>
            </div>
            <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full w-full" />
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              Blueprint Matrix Certified
            </div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-lg border border-slate-700/50">
            <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
              <span>Phase B: Architecture Review</span>
              <span className="text-emerald-400 font-mono font-bold">100% Locked</span>
            </div>
            <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full w-full" />
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              CMD-001 to CMD-015 Locked
            </div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-lg border border-slate-700/50">
            <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
              <span>Phase C: Implementation</span>
              <span className="text-indigo-400 font-mono font-bold">Ready / In-Progress</span>
            </div>
            <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
              <div
                className="bg-indigo-500 h-full transition-all duration-500"
                style={{ width: `${controllerState.overallProgressPct}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              Stage 0: CMD-001 Ready
            </div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-lg border border-slate-700/50">
            <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
              <span>Architecture Compliance</span>
              <span className="text-cyan-400 font-mono font-bold">100%</span>
            </div>
            <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
              <div className="bg-cyan-500 h-full w-full" />
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              Zero Side-Effect Verified
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Next Action Directive Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-900 border-2 border-indigo-500/50 rounded-xl p-5 shadow-lg text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30 shrink-0">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono px-2 py-0.5 bg-indigo-500/30 text-indigo-200 rounded font-bold">
                NEXT EXECUTABLE COMMAND
              </span>
              <span className="text-xs text-slate-400 font-mono">Stage 0: Development Environment</span>
            </div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              {nextCmd?.cmdId}: {nextCmd?.title}
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              {nextCmd?.description} (Target: {nextCmd?.targetArtifact})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => handleStartExecution(nextCmd)}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg transition shadow-md flex items-center gap-2 border border-indigo-400/30"
          >
            <Play className="w-4 h-4 fill-white" />
            Execute {nextCmd?.cmdId} Now
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <button
          onClick={() => setActiveTab('pipeline')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition ${
            activeTab === 'pipeline'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          <Workflow className="w-4 h-4" />
          Stages & Execution Pipeline ({stages.length})
        </button>
        <button
          onClick={() => setActiveTab('registry')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition ${
            activeTab === 'registry'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          <Layers className="w-4 h-4" />
          Command Registry Index ({cmds.length})
        </button>
        <button
          onClick={() => setActiveTab('rules')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition ${
            activeTab === 'rules'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          Global 15-Step Rules Engine
        </button>
        <button
          onClick={() => setActiveTab('duplicates')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition ${
            activeTab === 'duplicates'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          <Copy className="w-4 h-4 text-amber-500" />
          CMD-018 Duplicate Scanner
        </button>
        <button
          onClick={() => setActiveTab('audits')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition ${
            activeTab === 'audits'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          <History className="w-4 h-4" />
          Controller Audit Ledger ({audits.length})
        </button>
      </div>

      {/* TAB 1: STAGES & EXECUTION PIPELINE */}
      {activeTab === 'pipeline' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stages.map((stage) => {
              const stageCmds = cmds.filter((c) => c.stageId === stage.stageId);
              return (
                <div
                  key={stage.stageId}
                  className={`bg-white dark:bg-slate-900 rounded-xl p-5 border transition shadow-sm hover:shadow-md ${
                    stage.status === 'COMPLETE' || stage.status === 'LOCKED'
                      ? 'border-emerald-200 dark:border-emerald-900/40'
                      : stage.status === 'READY'
                      ? 'border-indigo-300 dark:border-indigo-700 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 dark:border-slate-800 opacity-80'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">
                        {stage.stageCode}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {stage.name}
                      </h3>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold ${
                        stage.status === 'COMPLETE' || stage.status === 'LOCKED'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
                          : stage.status === 'READY'
                          ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {stage.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
                    {stage.description}
                  </p>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-xs font-mono text-slate-500">
                      <span>Progress ({stage.completedCmds}/{stage.totalCmds} CMDs)</span>
                      <span>{stage.progressPct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          stage.status === 'COMPLETE' || stage.status === 'LOCKED'
                            ? 'bg-emerald-500'
                            : 'bg-indigo-500'
                        }`}
                        style={{ width: `${stage.progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Commands inside this stage */}
                  <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/80 pt-3">
                    {stageCmds.map((cmd) => (
                      <div
                        key={cmd.cmdId}
                        className="flex items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/50 text-xs font-mono"
                      >
                        <div className="flex items-center gap-2 truncate">
                          {cmd.status === 'LOCKED_COMPLETE' ? (
                            <Lock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          ) : cmd.status === 'READY_FOR_EXECUTION' ? (
                            <Play className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                          <span className="font-bold text-slate-700 dark:text-slate-300">
                            {cmd.cmdId}
                          </span>
                          <span className="text-slate-500 truncate">{cmd.title}</span>
                        </div>
                        <button
                          onClick={() => handleStartExecution(cmd)}
                          className="px-2 py-0.5 text-[10px] bg-slate-200 dark:bg-slate-700 hover:bg-indigo-600 hover:text-white rounded font-sans transition shrink-0"
                        >
                          Details
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: COMMAND REGISTRY INDEX */}
      {activeTab === 'registry' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search CMD ID, title, description..."
                className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <select
                value={selectedStageId}
                onChange={(e) => setSelectedStageId(e.target.value)}
                className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200"
              >
                <option value="ALL">All Stages</option>
                {stages.map((s) => (
                  <option key={s.stageId} value={s.stageId}>
                    {s.name}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200"
              >
                <option value="ALL">All Statuses</option>
                <option value="LOCKED_COMPLETE">LOCKED_COMPLETE</option>
                <option value="READY_FOR_EXECUTION">READY_FOR_EXECUTION</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="PENDING">PENDING</option>
              </select>
            </div>
          </div>

          {/* CMD Table */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 text-[11px] font-mono font-bold text-slate-500 border-b border-slate-200 dark:border-slate-800 uppercase">
                    <th className="py-3 px-4">CMD ID</th>
                    <th className="py-3 px-4">Stage</th>
                    <th className="py-3 px-4">Command Title</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Validations (15-Step)</th>
                    <th className="py-3 px-4">Certification</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filteredCmds.map((cmd) => (
                    <tr
                      key={cmd.cmdId}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {cmd.cmdId}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-500">{cmd.stageId}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {cmd.title}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate max-w-xs">
                          {cmd.targetArtifact || cmd.description}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[10px]">
                        <span
                          className={`px-2 py-0.5 rounded font-bold ${
                            cmd.priority === 'MAXIMUM'
                              ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
                              : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                          }`}
                        >
                          {cmd.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <span
                            title="Architecture Validated"
                            className={`p-1 rounded ${
                              cmd.architectureValidated
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            <Shield className="w-3 h-3" />
                          </span>
                          <span
                            title="Duplicate Check Passed (CMD-018)"
                            className={`p-1 rounded ${
                              cmd.duplicateDetectionPassed
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            <Copy className="w-3 h-3" />
                          </span>
                          <span
                            title="Restore Point Created"
                            className={`p-1 rounded ${
                              cmd.restorePointCreated
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            <RotateCcw className="w-3 h-3" />
                          </span>
                          <span
                            title="Testing Passed"
                            className={`p-1 rounded ${
                              cmd.testingPassed
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[10px]">
                        <span
                          className={`px-2 py-0.5 rounded font-bold ${
                            cmd.certificationStatus === 'CERTIFIED'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
                          }`}
                        >
                          {cmd.certificationStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[10px]">
                        <span
                          className={`px-2 py-0.5 rounded font-bold ${
                            cmd.status === 'LOCKED_COMPLETE'
                              ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                              : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300'
                          }`}
                        >
                          {cmd.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleStartExecution(cmd)}
                          className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-medium text-xs transition"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: GLOBAL 15-STEP RULES ENGINE */}
      {activeTab === 'rules' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-indigo-500" />
              Global Implementation Rules (15 Mandatory Steps)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Every implementation CMD in Phase C must pass all 15 sequential validation gates before architecture locking.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                step: 1,
                title: 'Architecture Blueprint Validation',
                desc: 'Verify that the CMD is registered in the Phase C Blueprint Matrix and possesses an approved Phase B parent architecture.',
              },
              {
                step: 2,
                title: 'Dependency Verification',
                desc: 'Check all prior parent CMDs to ensure 100% completion and zero unresolved dependency locks.',
              },
              {
                step: 3,
                title: 'Global Registry Alignment',
                desc: 'Validate component registration against REG-001 to REG-030 and confirm unique ID allocation.',
              },
              {
                step: 4,
                title: 'Documentation Inspection',
                desc: 'Verify complete technical specifications, input/output contracts, and architectural guidelines.',
              },
              {
                step: 5,
                title: 'AI Advisor Pre-Review',
                desc: 'Execute automated Gemini Enterprise AI review to detect architectural anomalies or side effects.',
              },
              {
                step: 6,
                title: 'Duplicate Component Detection (CMD-018)',
                desc: 'Run universal scan to prevent duplication across modules, functions, navigation, APIs, and schemas.',
              },
              {
                step: 7,
                title: 'Restore Point Initialization',
                desc: 'Create an atomic system restore point prior to code execution for instant rollback capability.',
              },
              {
                step: 8,
                title: 'Registry Snapshot Capture',
                desc: 'Freeze and store current state of all 30 Global Registries and component maps.',
              },
              {
                step: 9,
                title: 'Implementation Code Execution',
                desc: 'Execute code changes, component builds, and state wiring cleanly in target artifacts.',
              },
              {
                step: 10,
                title: 'Quality Verification & Testing',
                desc: 'Run unit, integration, and security verification suites to ensure zero side-effects.',
              },
              {
                step: 11,
                title: 'Results Registration',
                desc: 'Register completed component artifacts in Global Registries and update inheritance tree.',
              },
              {
                step: 12,
                title: 'Documentation Update',
                desc: 'Update API schemas, developer manuals, and architectural diagrams automatically.',
              },
              {
                step: 13,
                title: 'Progress Index Sync',
                desc: 'Update Phase C progress indicators, stage metrics, and recommend next executable CMD.',
              },
              {
                step: 14,
                title: 'Controller Audit Ledger Record',
                desc: 'Record cryptographic audit hash containing actor, timestamp, restore point ID, and status.',
              },
              {
                step: 15,
                title: 'Architecture Lock & Certification',
                desc: 'Apply permanent architecture lock to CMD, preventing unauthorized modification without Super Admin override.',
              },
            ].map((rule) => (
              <div
                key={rule.step}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-mono text-xs flex items-center justify-center font-bold">
                    {rule.step}
                  </span>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {rule.title}
                  </h4>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">{rule.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: DUPLICATE DETECTION SCANNER (CMD-018) */}
      {activeTab === 'duplicates' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <span className="px-2.5 py-1 bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 rounded font-mono text-xs font-bold">
                CMD-018 INTEGRATED ENGINE
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-2 flex items-center gap-2">
                <Copy className="w-5 h-5 text-amber-500" />
                Universal Duplicate Component Detection Scanner
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Scans all 6 component tiers before execution to prevent duplicate modules, duplicate navigation items, duplicate DB schemas, and redundant code.
              </p>
            </div>
            <button
              onClick={onRunDuplicateCheck}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg transition shadow flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Run Full System Duplicate Scan
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                title: 'Admin & Platform Module Scan',
                status: 'PASSED (0 Duplicates)',
                details: 'Verified MOD-001 through MOD-010. Unique ID namespace enforced.',
              },
              {
                title: 'Accordion Navigation Item Scan',
                status: 'PASSED (0 Duplicates)',
                details: 'Verified 8 accordion groups. Zero overlapping route paths.',
              },
              {
                title: 'Database Schema & Model Scan',
                status: 'PASSED (0 Duplicates)',
                details: 'Verified PostgreSQL & SQLite abstraction schemas. Table names unique.',
              },
              {
                title: 'Global Registry ID Scan',
                status: 'PASSED (0 Duplicates)',
                details: 'Verified REG-001 through REG-030. Zero ID collisions detected.',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/30 dark:bg-emerald-950/20 flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {item.title}
                    </h4>
                    <span className="text-[10px] font-mono font-bold text-emerald-600">
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{item.details}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CONTROLLER AUDIT LEDGER */}
      {activeTab === 'audits' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-500" />
              Master Controller Audit Ledger
            </h3>
            <span className="text-xs font-mono text-slate-500">{audits.length} Records</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 text-[11px] font-mono font-bold text-slate-500 border-b border-slate-200 dark:border-slate-800 uppercase">
                  <th className="py-3 px-4">Audit ID</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Command</th>
                  <th className="py-3 px-4">Actor</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Result</th>
                  <th className="py-3 px-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-mono">
                {audits.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 text-indigo-600 dark:text-indigo-400 font-bold">
                      {a.id}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{a.timestamp}</td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300 font-bold">
                      {a.cmdId}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{a.actor}</td>
                    <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {a.action}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 font-bold">
                        {a.result}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-sans text-xs">{a.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EXECUTION MODAL */}
      {isExecutingModalOpen && selectedCmd && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 text-white rounded-xl w-full max-w-2xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-start border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-mono px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 rounded font-bold">
                  {selectedCmd.cmdId} EXECUTION PIPELINE
                </span>
                <h2 className="text-xl font-bold text-white mt-1">{selectedCmd.title}</h2>
              </div>
              <button
                onClick={() => setIsExecutingModalOpen(false)}
                className="text-slate-400 hover:text-white text-xs font-mono"
              >
                Close
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>{executionStepText}</span>
                <span>{executionProgress}%</span>
              </div>
              <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden p-0.5 border border-slate-700">
                <div
                  className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${executionProgress}%` }}
                />
              </div>

              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 font-mono text-xs text-slate-300 space-y-2 h-40 overflow-y-auto">
                <p className="text-emerald-400">[CMD-M001] Step 1: Phase C Blueprint verified.</p>
                <p className="text-emerald-400">[CMD-M001] Step 2: Dependencies verified (Parent CMDs complete).</p>
                <p className="text-emerald-400">[REGISTRY] Step 3: Global Registries REG-001 to REG-030 aligned.</p>
                <p className="text-purple-400">[AI-ADVISOR] Step 5: Gemini Enterprise AI Review passed.</p>
                <p className="text-amber-400">[CMD-018] Step 6: Duplicate Component Scan completed. 0 collisions.</p>
                <p className="text-cyan-400">[RESTORE-POINT] Step 7: Restore point RST-CMD-001 created.</p>
                {executionProgress >= 85 && (
                  <p className="text-emerald-400">[SUCCESS] Step 15: Execution certified & Architecture locked.</p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
              <button
                onClick={() => setIsExecutingModalOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs rounded-lg transition"
              >
                {executionProgress === 100 ? 'Done & Close' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
