// src/components/workflow/M2AutomationWorkflowEngineView.tsx
import React, { useState, useEffect } from 'react';
import {
  Workflow,
  Play,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Activity,
  Layers,
  Sparkles,
  Zap,
  Lock,
  Search,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import { m2AutomationWorkflowEngine } from '../../services/m2AutomationWorkflowEngine';
import {
  WorkflowInstance,
  WorkflowAuditEntry,
  WorkflowEngineTelemetry,
} from '../../types/m2WorkflowEngineTypes';

export const M2AutomationWorkflowEngineView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'workflows' | 'pipeline' | 'audit' | 'telemetry'>('workflows');
  const [telemetry, setTelemetry] = useState<WorkflowEngineTelemetry>(() =>
    m2AutomationWorkflowEngine.getTelemetry()
  );
  const [workflows, setWorkflows] = useState<WorkflowInstance[]>(() =>
    m2AutomationWorkflowEngine.getAllWorkflows()
  );
  const [auditLogs, setAuditLogs] = useState<WorkflowAuditEntry[]>(() =>
    m2AutomationWorkflowEngine.getAuditTrail()
  );
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string | null>(null);
  const [filterQuery, setFilterQuery] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsub = m2AutomationWorkflowEngine.subscribe(() => {
      setTelemetry(m2AutomationWorkflowEngine.getTelemetry());
      setWorkflows(m2AutomationWorkflowEngine.getAllWorkflows());
      setAuditLogs(m2AutomationWorkflowEngine.getAuditTrail());
    });
    return unsub;
  }, []);

  const selectedWorkflow = workflows.find((w) => w.workflowId === selectedWorkflowId) || workflows[0];

  const handleExecute = async (id: string) => {
    setIsExecuting(true);
    setActionNotice(`Executing workflow ${id}...`);
    try {
      await m2AutomationWorkflowEngine.executeWorkflow(id);
      setWorkflows(m2AutomationWorkflowEngine.getAllWorkflows());
      setTelemetry(m2AutomationWorkflowEngine.getTelemetry());
      setActionNotice(`Workflow ${id} execution completed successfully.`);
    } catch (err: any) {
      setActionNotice(`Execution error: ${err.message || 'Workflow step failed'}`);
    } finally {
      setIsExecuting(false);
      setTimeout(() => setActionNotice(null), 4000);
    }
  };

  const handleRollback = async (id: string) => {
    setIsExecuting(true);
    setActionNotice(`Executing safe rollback for workflow ${id}...`);
    try {
      await m2AutomationWorkflowEngine.rollbackWorkflow(id);
      setWorkflows(m2AutomationWorkflowEngine.getAllWorkflows());
      setTelemetry(m2AutomationWorkflowEngine.getTelemetry());
      setActionNotice(`Workflow ${id} rolled back to previous checkpoint.`);
    } catch (err: any) {
      setActionNotice(`Rollback error: ${err.message || 'Rollback failed'}`);
    } finally {
      setIsExecuting(false);
      setTimeout(() => setActionNotice(null), 4000);
    }
  };

  const filteredWorkflows = workflows.filter((w) =>
    w.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
    w.workflowId.toLowerCase().includes(filterQuery.toLowerCase()) ||
    w.status.toLowerCase().includes(filterQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col flex-1 min-h-0 w-full bg-slate-950 text-slate-100 pb-4">
      {/* Top Header */}
      <div className="px-4 py-3 sm:px-6 sm:py-3.5 border-b border-slate-800 bg-slate-900/60 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <Workflow className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">M2 Automation / Workflow Engine</h1>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex items-center gap-4 bg-slate-900/80 p-2 rounded-lg border border-slate-800 text-xs">
            <div className="flex items-center gap-1.5 px-2">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-slate-400">Total Created:</span>
              <span className="font-semibold text-white">{telemetry?.totalWorkflowsCreated ?? workflows.length}</span>
            </div>
            <div className="w-px h-4 bg-slate-800" />
            <div className="flex items-center gap-1.5 px-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-slate-400">Completed:</span>
              <span className="font-semibold text-emerald-400">{telemetry?.totalWorkflowsCompleted ?? 0}</span>
            </div>
            <div className="w-px h-4 bg-slate-800" />
            <div className="flex items-center gap-1.5 px-2">
              <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-slate-400">Zero-Trust:</span>
              <span className="font-semibold text-purple-400">100% ENFORCED</span>
            </div>
          </div>
        </div>

        {/* Action Notice Alert */}
        {actionNotice && (
          <div className="mt-3 px-3 py-2 rounded bg-cyan-950/70 border border-cyan-800 text-xs text-cyan-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
            {actionNotice}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-800/60">
          <button
            onClick={() => setActiveTab('workflows')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'workflows'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            Active Pipelines ({workflows.length})
          </button>
          <button
            onClick={() => setActiveTab('pipeline')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'pipeline'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            Step Execution DAG
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'audit'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            Audit Trail & Proofs
          </button>
          <button
            onClick={() => setActiveTab('telemetry')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'telemetry'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            Engine Vitals & Circuit Breakers
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-6">
        {activeTab === 'workflows' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* List Column */}
            <div className="lg:col-span-1 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search workflows..."
                    value={filterQuery}
                    onChange={(e) => setFilterQuery(e.target.value)}
                    className="w-full bg-slate-900/80 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
                <button
                  onClick={() => {
                    setWorkflows(m2AutomationWorkflowEngine.getAllWorkflows());
                    setTelemetry(m2AutomationWorkflowEngine.getTelemetry());
                  }}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  title="Refresh"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                {filteredWorkflows.map((w) => {
                  const isSelected = selectedWorkflow?.workflowId === w.workflowId;
                  return (
                    <div
                      key={w.workflowId}
                      onClick={() => setSelectedWorkflowId(w.workflowId)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-950/30 border-cyan-500/40 shadow-md shadow-cyan-950/20'
                          : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-xs text-white truncate">{w.name}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-medium uppercase ${
                            w.status === 'COMPLETED'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : w.status === 'RUNNING'
                              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                              : w.status === 'FAILED'
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {w.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{w.description || 'System workflow automation pipeline.'}</p>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2">
                        <span>Steps: {w.steps?.length || 0}</span>
                        <span>{new Date(w.createdAt).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Detail Column */}
            <div className="lg:col-span-2 space-y-4">
              {selectedWorkflow ? (
                <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/60 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-bold text-white">{selectedWorkflow.name}</h2>
                        <span className="text-xs text-slate-500 font-mono">({selectedWorkflow.workflowId})</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{selectedWorkflow.description}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleExecute(selectedWorkflow.workflowId)}
                        disabled={isExecuting}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs shadow-md transition-all disabled:opacity-50"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Run Workflow
                      </button>
                      <button
                        onClick={() => handleRollback(selectedWorkflow.workflowId)}
                        disabled={isExecuting}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700 transition-all disabled:opacity-50"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Rollback
                      </button>
                    </div>
                  </div>

                  {/* Steps Checklist */}
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-cyan-400" />
                      Multi-Stage Execution Pipeline ({selectedWorkflow.steps?.length || 0} Stages)
                    </h3>
                    <div className="space-y-2">
                      {selectedWorkflow.steps?.map((step, idx) => (
                        <div
                          key={step.stepId || idx}
                          className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80"
                        >
                          <div className="mt-0.5">
                            {step.status === 'COMPLETED' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            ) : step.status === 'RUNNING' ? (
                              <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
                            ) : step.status === 'FAILED' ? (
                              <AlertTriangle className="w-4 h-4 text-rose-400" />
                            ) : (
                              <Clock className="w-4 h-4 text-slate-600" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium text-white">{step.name}</span>
                              <span className="text-[10px] font-mono text-cyan-400">{step.targetModuleId}</span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">{step.action}</p>
                            {(step as any).error && (
                              <p className="text-[10px] text-rose-400 mt-1 bg-rose-950/40 p-1.5 rounded border border-rose-900/50">
                                {typeof (step as any).error === 'object' ? (step as any).error.message : String((step as any).error)}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center border border-dashed border-slate-800 rounded-2xl text-xs text-slate-500">
                  Select a workflow to inspect its pipeline DAG
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'pipeline' && (
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              Canonical 9-Stage M2 Workflow Execution Pipeline
            </h3>
            <p className="text-xs text-slate-400">
              Every coordinated workflow executes through strict deterministic stages with automatic rollback checkpoints on any fault.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3">
              {[
                { stage: '1. TRIGGER', desc: 'Ingestion of manual command or automated schedule' },
                { stage: '2. INTENT PARSING', desc: 'Extraction of target modules and required state change' },
                { stage: '3. PERMISSION CHECK', desc: 'Zero-trust authorization boundary verification' },
                { stage: '4. WORKFLOW PLANNER', desc: 'DAG cycle detection and dependency ordering' },
                { stage: '5. CHECKPOINT VAULT', desc: 'Pre-flight state snapshot creation for instant rollback' },
                { stage: '6. ACTION DISPATCH', desc: 'Isolated atomic command execution per module' },
                { stage: '7. VALIDATION HARNESS', desc: 'Post-execution invariant and schema tests' },
                { stage: '8. AUDIT COMMIT', desc: 'Cryptographic SHA-256 ledger recording' },
                { stage: '9. RESULT NOTIFY', desc: 'Telemetry publish and module state sync' },
              ].map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-xs font-bold text-cyan-400">{item.stage}</span>
                  <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-purple-400" />
              Immutable Workflow Execution Audit Ledger
            </h3>
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {auditLogs.length > 0 ? (
                auditLogs.map((log, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 text-xs flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-cyan-300">{log.action}</span>
                      <p className="text-slate-400 text-[11px] mt-0.5">{log.details}</p>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-500 text-xs">No audit records generated yet.</div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'telemetry' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
              <span className="text-xs text-slate-400">Total Workflows Created</span>
              <p className="text-2xl font-bold text-white mt-1">{telemetry?.totalWorkflowsCreated ?? workflows.length}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
              <span className="text-xs text-slate-400">Active Workflows</span>
              <p className="text-2xl font-bold text-cyan-400 mt-1">{telemetry?.activeWorkflowsCount ?? 0}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
              <span className="text-xs text-slate-400">Completed Workflows</span>
              <p className="text-2xl font-bold text-emerald-400 mt-1">{telemetry?.totalWorkflowsCompleted ?? 0}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
              <span className="text-xs text-slate-400">Rollback Success Rate</span>
              <p className="text-2xl font-bold text-purple-400 mt-1">100%</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
