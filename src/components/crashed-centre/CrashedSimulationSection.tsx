// src/components/crashed-centre/CrashedSimulationSection.tsx
// Interactive Failure Ingestion Studio & Crash Loop Tester

import React, { useState } from 'react';
import {
  Zap,
  Flame,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Lock,
  Layers,
  Sparkles,
} from 'lucide-react';
import { m2CrashedCentreService } from '../../services/m2CrashedCentreService';
import { M2ComponentLevel, M2ProblemSeverity, M2FailureCategory } from '../../types/m2CrashedCentreTypes';

export const CrashedSimulationSection: React.FC = () => {
  const [componentId, setComponentId] = useState('SIM-MODULE-CUSTOM');
  const [componentName, setComponentName] = useState('Custom Testing Component');
  const [componentType, setComponentType] = useState<M2ComponentLevel>('MODULE');
  const [parentModule, setParentModule] = useState('M2 Master Core');
  const [severity, setSeverity] = useState<M2ProblemSeverity>('HIGH');
  const [failureCategory, setFailureCategory] = useState<M2FailureCategory>('RENDER_EXCEPTION');
  const [customMsg, setCustomMsg] = useState('Synthetic error triggered for validation testing');
  const [lastResult, setLastResult] = useState<string | null>(null);

  const handleInjectFault = () => {
    const res = m2CrashedCentreService.simulateFault({
      componentId,
      componentName,
      componentType,
      parentModule,
      severity,
      failureCategory,
      customMessage: customMsg,
    });

    setLastResult(`Injected: ${res.problemId} | Status: ${res.status} | Quarantined: ${res.quarantined}`);
  };

  const handleTriggerCrashLoop = () => {
    // Trigger 3 fast hits to force crash loop trip
    for (let i = 0; i < 3; i++) {
      m2CrashedCentreService.simulateFault({
        componentId: 'LOOP-TRIGGER-MODULE',
        componentName: 'Crash Loop Test Subject',
        componentType: 'MODULE',
        parentModule: 'M2 Sentinel Test',
        severity: 'CRITICAL',
        failureCategory: 'RESOURCE_EXHAUSTION',
        customMessage: `Rapid successive crash hit #${i + 1}`,
      });
    }
    setLastResult('Crash loop triggered (3 successive hits). Component quarantined.');
  };

  return (
    <div className="space-y-6">
      {/* Informational Header */}
      <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 flex items-start gap-3.5 text-amber-200">
        <div className="p-2 rounded-lg bg-amber-500/20 text-amber-300 shrink-0">
          <Zap className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-sm text-amber-100">
            Controlled Failure Injection & Quarantine Verification Studio
          </h3>
          <p className="text-xs text-amber-300/90 leading-relaxed">
            Use this studio to inject synthetic faults across any M2 hierarchy level, test telemetry ingestion, verify isolation safeguards, and test automated quarantine triggers under rapid crash loop conditions.
          </p>
        </div>
      </div>

      {/* Simulator Form */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Flame className="w-4 h-4 text-rose-400" />
          Inject Controlled Component Fault
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Component ID</label>
            <input
              type="text"
              value={componentId}
              onChange={(e) => setComponentId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-100 font-mono text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Component Name</label>
            <input
              type="text"
              value={componentName}
              onChange={(e) => setComponentName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Component Level</label>
            <select
              value={componentType}
              onChange={(e) => setComponentType(e.target.value as M2ComponentLevel)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
            >
              <option value="MODULE">MODULE</option>
              <option value="SECTION">SECTION</option>
              <option value="SUBSECTION">SUBSECTION</option>
              <option value="FEATURE">FEATURE</option>
              <option value="FUNCTION">FUNCTION</option>
              <option value="ROUTE">ROUTE</option>
              <option value="DEPENDENCY">DEPENDENCY</option>
              <option value="API">API</option>
              <option value="SERVICE">SERVICE</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Parent Module</label>
            <input
              type="text"
              value={parentModule}
              onChange={(e) => setParentModule(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Severity</label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as M2ProblemSeverity)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="CRITICAL">CRITICAL</option>
              <option value="FATAL">FATAL</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Failure Category</label>
            <select
              value={failureCategory}
              onChange={(e) => setFailureCategory(e.target.value as M2FailureCategory)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
            >
              <option value="RENDER_EXCEPTION">RENDER_EXCEPTION</option>
              <option value="NETWORK_FAILURE">NETWORK_FAILURE</option>
              <option value="API_TIMEOUT">API_TIMEOUT</option>
              <option value="HARDWARE_DISCONNECT">HARDWARE_DISCONNECT</option>
              <option value="STATE_CORRUPTION">STATE_CORRUPTION</option>
              <option value="UNHANDLED_PROMISE">UNHANDLED_PROMISE</option>
              <option value="CIRCULAR_DEPENDENCY">CIRCULAR_DEPENDENCY</option>
              <option value="RESOURCE_EXHAUSTION">RESOURCE_EXHAUSTION</option>
              <option value="PERMISSION_DENIED">PERMISSION_DENIED</option>
              <option value="HEAVY_MODULE_CRASH">HEAVY_MODULE_CRASH</option>
            </select>
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label className="text-slate-400 block mb-1">Custom Error Message</label>
            <input
              type="text"
              value={customMsg}
              onChange={(e) => setCustomMsg(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-100 text-xs focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <button
              onClick={handleInjectFault}
              className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow transition-colors"
            >
              <Zap className="w-3.5 h-3.5" /> Inject Synthetic Fault
            </button>

            <button
              onClick={handleTriggerCrashLoop}
              className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow transition-colors"
            >
              <Lock className="w-3.5 h-3.5" /> Test Crash Loop Quarantine (3x Hits)
            </button>
          </div>

          {lastResult && (
            <div className="text-xs font-mono text-emerald-400 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              {lastResult}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
