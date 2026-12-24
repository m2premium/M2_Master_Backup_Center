// src/components/setlite/tracking/M2VerificationPipelineSection.tsx
// 7-Stage End-to-End Verification Pipeline for M2 Application Identity & Secure Communication Center

import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCheck,
  Key,
  Layers,
  Lock,
  Play,
  RefreshCw,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  M2TrackedApplication,
  M2PipelineValidationResult,
} from '../../../types/m2TrackingTypes';
import { m2ApplicationIdentityService } from '../../../services/m2ApplicationIdentityService';
import { useM2UiCleaner } from '../../common/useM2UiCleaner';

interface M2VerificationPipelineSectionProps {
  applications: M2TrackedApplication[];
}

export const M2VerificationPipelineSection: React.FC<M2VerificationPipelineSectionProps> = ({
  applications,
}) => {
  const [selectedAppId, setSelectedAppId] = useState<string>(applications[0]?.id || '');
  const [actionName, setActionName] = useState<string>('TRANSFER_ESCROW_RELEASE');
  const [requestedScope, setRequestedScope] = useState<string>('wallet:transaction:create');
  const [pipelineResult, setPipelineResult] = useState<M2PipelineValidationResult | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [showTechnicalTrace, setShowTechnicalTrace] = useState<boolean>(false);

  const { isDiagnosticMode, shouldShowExecutionSteps } = useM2UiCleaner('MODULE-007');

  const currentApp = applications.find((a) => a.id === selectedAppId) || applications[0];

  const handleRunVerification = () => {
    if (!currentApp) return;
    setIsRunning(true);
    setTimeout(() => {
      const res = m2ApplicationIdentityService.validatePipeline(currentApp.id, actionName, requestedScope);
      setPipelineResult(res);
      setIsRunning(false);
    }, 400);
  };

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* 1. PIPELINE HEADER */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/40 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <FileCheck className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-100">
                End-to-End Security & Verification Pipeline
              </h2>
              <p className="text-slate-400 mt-0.5">
                Application Identity → Authentication → Authorization → Scope → Request Validation → Risk Check → Action
              </p>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
            Cryptographic Enclave Active
          </span>
        </div>

        {/* 7-Step Horizontal Visual Track */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-3 border-t border-slate-800">
          {[
            { step: '01', title: 'Identity', desc: 'Registry Match' },
            { step: '02', title: 'Auth', desc: 'Vault Token' },
            { step: '03', title: 'Authz', desc: 'Lifecycle Role' },
            { step: '04', title: 'Scope', desc: 'Permissions' },
            { step: '05', title: 'Validation', desc: 'Schema Defense' },
            { step: '06', title: 'Risk Check', desc: 'Isolation Guard' },
            { step: '07', title: 'Action', desc: 'Execution Pass' },
          ].map((s) => (
            <div key={s.step} className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-0.5">
              <span className="text-[10px] text-indigo-400 font-bold">{s.step}. {s.title}</span>
              <span className="text-[10px] text-slate-500 block truncate">{s.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. PIPELINE INTERACTIVE TEST RUNNER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold uppercase text-slate-100 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-indigo-400" />
              <span>Pipeline Test Parameters</span>
            </h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-slate-400 block mb-1">TARGET APPLICATION</label>
              <select
                value={selectedAppId}
                onChange={(e) => setSelectedAppId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.name} (#{app.childRegNumber})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">PROPOSED ACTION NAME</label>
              <input
                type="text"
                value={actionName}
                onChange={(e) => setActionName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">REQUESTED PERMISSION / SCOPE</label>
              <select
                value={requestedScope}
                onChange={(e) => setRequestedScope(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="wallet:transaction:create">wallet:transaction:create</option>
                <option value="wallet:read">wallet:read</option>
                <option value="data:query">data:query</option>
                <option value="reporting:export">reporting:export</option>
                <option value="note:sync">note:sync</option>
                <option value="telemetry:write">telemetry:write</option>
                <option value="unauthorized:root:access">unauthorized:root:access (Simulate Violation)</option>
              </select>
            </div>

            <button
              onClick={handleRunVerification}
              disabled={isRunning}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-500/20 active:scale-95 disabled:opacity-50"
            >
              <Play className="w-4 h-4" />
              <span>{isRunning ? 'Evaluating Stages...' : 'Execute Pipeline Evaluation'}</span>
            </button>
          </div>
        </div>

        {/* Pipeline Output Trace */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold uppercase text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Pipeline Stage Verification Trace</span>
            </h3>

            {pipelineResult && (
              <span
                className={`px-2.5 py-0.5 rounded font-bold ${
                  pipelineResult.allowed
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                }`}
              >
                {pipelineResult.allowed ? 'ACTION PASSED' : 'SECURITY REJECTED'}
              </span>
            )}
          </div>

          {pipelineResult ? (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between flex-wrap gap-2 text-[11px]">
                <div>
                  <span className="text-slate-500">Trace ID:</span>{' '}
                  <span className="text-cyan-400 font-bold">{pipelineResult.traceId}</span>
                </div>
                <div>
                  <span className="text-slate-500">Target App:</span>{' '}
                  <span className="text-slate-200">{currentApp?.name}</span>
                </div>
                <div>
                  <span className="text-slate-500">Calculated Risk:</span>{' '}
                  <span
                    className={`font-bold ${
                      pipelineResult.riskScore > 50 ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {pipelineResult.riskScore}/100
                  </span>
                </div>
              </div>

              {/* Clean Result Summary vs Deep Stage Breakdown */}
              <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`p-1.5 rounded-lg ${
                      pipelineResult.allowed
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    {pipelineResult.allowed ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                  </span>
                  <div>
                    <span className="font-bold text-white block">
                      {pipelineResult.allowed
                        ? 'All Security Checks Passed'
                        : 'Security Validation Alert'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {pipelineResult.allowed
                        ? 'Cryptographic integrity and role permissions authenticated.'
                        : 'Action rejected by Zero-Trust governance policy.'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowTechnicalTrace(!showTechnicalTrace)}
                  className="px-2.5 py-1 text-[11px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono transition-colors cursor-pointer"
                >
                  {isDiagnosticMode || showTechnicalTrace
                    ? 'Hide Stages'
                    : 'View 7-Stage Details'}
                </button>
              </div>

              {(isDiagnosticMode || showTechnicalTrace || shouldShowExecutionSteps('Pipeline Trace')) && (
                <div className="space-y-2 pt-1 animate-in fade-in duration-150">
                  {pipelineResult.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border flex items-start gap-3 ${
                        step.status === 'PASSED'
                          ? 'bg-slate-950/60 border-slate-800'
                          : 'bg-rose-950/20 border-rose-500/40'
                      }`}
                    >
                      <span
                        className={`p-1 rounded ${
                          step.status === 'PASSED'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {step.status === 'PASSED' ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <AlertTriangle className="w-4 h-4" />
                        )}
                      </span>
                      <div className="space-y-0.5 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-200">
                            Stage 0{idx + 1}: {step.step}
                          </span>
                          <span className="text-[10px] text-slate-500">{step.timestamp}</span>
                        </div>
                        <p className="text-slate-400 text-[11px]">{step.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500 text-center space-y-2">
              <Terminal className="w-8 h-8 opacity-40" />
              <span>Configure parameters and click &quot;Execute Pipeline Evaluation&quot; to test the Zero-Trust verification flow.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
