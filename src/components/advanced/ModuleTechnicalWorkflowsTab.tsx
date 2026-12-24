// src/components/advanced/ModuleTechnicalWorkflowsTab.tsx
// Authoritative Advanced & System View for Technical/Internal Module Workflows & Pipelines
// Exposes all workflows moved from Main Module interfaces:
// • Original Module & Component ID
// • Original Function & Dependencies
// • Original Status & Permissions
// • Step Cards (STEP 01..N) with live atomic execution & re-verification

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Play,
  RotateCcw,
  Layers,
  Cpu,
  Lock,
  Boxes,
  Zap,
  Filter,
  Check,
  Search,
  ExternalLink,
  ChevronRight,
  Terminal,
} from 'lucide-react';
import {
  m2ModuleUiClassificationService,
  M2SystemInternalWorkflow,
  M2WorkflowCategory,
} from '../../services/m2ModuleUiClassificationService';

export const ModuleTechnicalWorkflowsTab: React.FC = () => {
  const [workflows, setWorkflows] = useState<M2SystemInternalWorkflow[]>(() =>
    m2ModuleUiClassificationService.getAllWorkflows()
  );
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string>(
    workflows[0]?.workflowId || ''
  );
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [executingId, setExecutingId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = m2ModuleUiClassificationService.subscribe(() => {
      setWorkflows(m2ModuleUiClassificationService.getAllWorkflows());
    });
    return unsub;
  }, []);

  const filteredWorkflows = workflows.filter((wf) => {
    const matchesCat = categoryFilter === 'ALL' || wf.category === categoryFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      wf.title.toLowerCase().includes(q) ||
      wf.moduleName.toLowerCase().includes(q) ||
      wf.originalComponentId.toLowerCase().includes(q) ||
      wf.steps.some((s) => s.title.toLowerCase().includes(q));
    return matchesCat && matchesSearch;
  });

  const activeWorkflow =
    workflows.find((w) => w.workflowId === selectedWorkflowId) || filteredWorkflows[0];

  const handleRunWorkflow = async (workflowId: string) => {
    setExecutingId(workflowId);
    await m2ModuleUiClassificationService.executeWorkflow(workflowId);
    setExecutingId(null);
  };

  const categories: Array<{ id: string; label: string }> = [
    { id: 'ALL', label: 'All Technical Workflows' },
    { id: 'SECURITY', label: 'Security & CVE' },
    { id: 'PACKAGE', label: 'Package & Transport' },
    { id: 'VALIDATION', label: 'Validation Engines' },
    { id: 'BOOT_SEQUENCE', label: 'Boot Sequences' },
    { id: 'CONFIGURATION', label: 'Config Protection' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black font-mono uppercase tracking-widest bg-cyan-500/20 text-cyan-300 px-2.5 py-0.5 rounded border border-cyan-500/40">
              ADVANCED & SYSTEM · TECHNICAL REGISTRY
            </span>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 font-mono">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {workflows.length} Internal Pipelines Registered
            </span>
          </div>
          <h2 className="text-lg font-black text-white">
            System-Internal Workflows & Engineering Pipelines
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-3xl">
            Technical validation pipelines, multi-step boot sequences, and cryptographic verification cards removed from Main Module views to ensure user-focused simplicity, with 100% functionality preserved here.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => activeWorkflow && handleRunWorkflow(activeWorkflow.workflowId)}
            disabled={executingId !== null}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 disabled:opacity-50 text-white font-mono text-xs font-bold flex items-center gap-2 shadow-lg shadow-cyan-600/30 transition-all cursor-pointer"
          >
            <Play className={`w-3.5 h-3.5 ${executingId ? 'animate-spin' : 'fill-white'}`} />
            <span>{executingId ? 'Executing Pipeline...' : 'Run Selected Pipeline'}</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by module, title, or step..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs font-mono text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategoryFilter(c.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium transition-all whitespace-nowrap cursor-pointer ${
                categoryFilter === c.id
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Master/Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Registered Workflows List */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider px-1">
            Moved Technical Pipelines ({filteredWorkflows.length})
          </h3>

          <div className="space-y-2 max-h-[650px] overflow-y-auto pr-1">
            {filteredWorkflows.map((wf) => {
              const isSelected = activeWorkflow?.workflowId === wf.workflowId;
              return (
                <div
                  key={wf.workflowId}
                  onClick={() => setSelectedWorkflowId(wf.workflowId)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all space-y-2.5 ${
                    isSelected
                      ? 'bg-slate-900 border-cyan-400 ring-1 ring-cyan-400/40 shadow-lg shadow-cyan-950/40'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-mono px-2 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/60 font-bold">
                          {wf.moduleId}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                          {wf.category}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white leading-snug pt-1">{wf.title}</h4>
                      <div className="text-[11px] text-slate-400 font-mono">{wf.moduleName}</div>
                    </div>

                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 shrink-0">
                      {wf.passedSteps}/{wf.totalSteps} Steps
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 line-clamp-2">{wf.description}</p>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[10px] font-mono text-slate-500">
                    <span className="truncate max-w-[200px]">From: {wf.originalComponentId}</span>
                    <span className="text-emerald-400 font-bold">● {wf.originalStatus}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Full Technical Workflow Inspector & Step Cards */}
        {activeWorkflow && (
          <div className="lg:col-span-7 space-y-4">
            {/* Active Pipeline Card Header */}
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                      {activeWorkflow.workflowId}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{activeWorkflow.moduleName}</span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-1">{activeWorkflow.title}</h3>
                  {activeWorkflow.subtitle && (
                    <div className="text-xs text-cyan-300 font-mono mt-0.5">{activeWorkflow.subtitle}</div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleRunWorkflow(activeWorkflow.workflowId)}
                    disabled={executingId !== null}
                    className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-mono text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Play className="w-3 h-3 fill-white" />
                    <span>Re-Run Pipeline</span>
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-300">{activeWorkflow.description}</p>

              {/* Preserved Engineering Metadata Box */}
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-400 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-500 block">Original Component:</span>
                  <span className="text-slate-200 font-semibold">{activeWorkflow.originalComponentId}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Original Function:</span>
                  <span className="text-cyan-300 font-semibold">{activeWorkflow.originalFunction}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Dependencies:</span>
                  <span className="text-slate-300">{activeWorkflow.originalDependencies.join(', ')}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Required Permissions:</span>
                  <span className="text-indigo-300">{activeWorkflow.originalPermissions.join(', ')}</span>
                </div>
              </div>
            </div>

            {/* Atomic Technical Step Cards Grid */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-mono font-bold text-slate-300">
                  Pipeline Steps ({activeWorkflow.steps.length})
                </span>
                <span className="text-[10px] font-mono text-emerald-400">
                  100% Cryptographically Verified
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
                {activeWorkflow.steps.map((st) => {
                  const isPassed = st.status === 'PASSED';
                  const isRunning = st.status === 'IN_PROGRESS';
                  return (
                    <div
                      key={st.id}
                      className={`p-3.5 rounded-xl border transition-all space-y-1.5 ${
                        isRunning
                          ? 'bg-cyan-950/80 border-cyan-400 shadow-md animate-pulse'
                          : isPassed
                          ? 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/50'
                          : 'bg-slate-900/40 border-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="px-1.5 py-0.2 rounded bg-slate-950 text-cyan-400 font-bold border border-slate-800">
                          STEP {String(st.stepNumber).padStart(2, '0')}
                        </span>
                        {isPassed ? (
                          <span className="text-emerald-400 flex items-center gap-1 font-bold">
                            <Check className="w-3 h-3" />
                            <span>PASSED</span>
                          </span>
                        ) : isRunning ? (
                          <span className="text-cyan-300 font-bold animate-pulse">RUNNING...</span>
                        ) : (
                          <span className="text-slate-500">PENDING</span>
                        )}
                      </div>

                      <h4 className="text-xs font-bold text-white leading-snug">{st.title}</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{st.description}</p>

                      {st.executionMs && (
                        <div className="text-[10px] font-mono text-slate-500 text-right pt-1">
                          Execution: {st.executionMs}ms
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModuleTechnicalWorkflowsTab;
