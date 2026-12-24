// src/components/advanced/ExperimentalFlagsTab.tsx
// Experimental, Beta, Alpha, and Deprecated components & System Feature Flags

import React, { useState } from 'react';
import {
  Sliders,
  AlertTriangle,
  Flame,
  RotateCcw,
  CheckCircle2,
  Shield,
  Zap,
  ToggleLeft,
  ToggleRight,
  Info,
} from 'lucide-react';
import { m2SystemDiscoveryService } from '../../services/m2SystemDiscoveryService';

export const ExperimentalFlagsTab: React.FC = () => {
  const [operationalMode, setOperationalMode] = useState<'PRODUCTION' | 'SAFE_MODE' | 'DEV_MODE' | 'MAINTENANCE'>('PRODUCTION');
  const [alphaFloatingEnabled, setAlphaFloatingEnabled] = useState(true);
  const [hardwareAcceleration, setHardwareAcceleration] = useState(true);
  const [deepTelemetryTracing, setDeepTelemetryTracing] = useState(false);
  const [experimentalAiRouting, setExperimentalAiRouting] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleReset = () => {
    m2SystemDiscoveryService.resetAllConfigurations();
    setOperationalMode('PRODUCTION');
    setAlphaFloatingEnabled(true);
    setHardwareAcceleration(true);
    setDeepTelemetryTracing(false);
    setExperimentalAiRouting(true);
    notify('Reset all experimental flags and configs to factory baseline.');
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {statusMessage && (
        <div className="p-3 bg-emerald-950/90 border border-emerald-500/50 rounded-xl text-emerald-300 text-xs font-mono flex items-center justify-between shadow-lg">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {statusMessage}
          </span>
          <button onClick={() => setStatusMessage(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Operational Mode Selector */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                SYSTEM OPERATIONAL MODE
              </span>
            </div>
            <h3 className="text-sm font-bold text-white">Kernel Execution Environment Mode</h3>
          </div>

          <button
            onClick={handleReset}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Factory Reset</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { id: 'PRODUCTION', title: 'PRODUCTION', desc: 'Standard hardened runtime with strict Zero-Trust & audited micro-kernels.' },
            { id: 'SAFE_MODE', title: 'SAFE MODE', desc: 'Isolates external network integrations and runs autonomous fallback modules.' },
            { id: 'DEV_MODE', title: 'DEVELOPER MODE', desc: 'Unlocks verbose telemetry probes, hot-reloading hooks, and experimental APIs.' },
            { id: 'MAINTENANCE', title: 'MAINTENANCE', desc: 'Locks non-root write access and enables offline database indexing.' },
          ].map((mode) => (
            <div
              key={mode.id}
              onClick={() => {
                setOperationalMode(mode.id as any);
                notify(`Operational mode switched to ${mode.title}`);
              }}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                operationalMode === mode.id
                  ? 'border-cyan-400 bg-cyan-950/40 shadow-[0_0_15px_rgba(6,182,212,0.2)] ring-1 ring-cyan-400/30'
                  : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono font-bold text-white">{mode.title}</span>
                {operationalMode === mode.id && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{mode.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Feature Flags & Beta Switches */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <h3 className="text-sm font-bold text-white border-b border-slate-800/80 pb-3">
          Experimental & Beta Capability Switches
        </h3>

        <div className="space-y-3 font-mono text-xs">
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-white font-bold block">ALPHA FLOATING CONSOLE ALWAYS-OPEN</span>
              <span className="text-slate-400 text-[11px]">Automatically mounts and pins the minimized voice/recording floating HUD.</span>
            </div>
            <button
              onClick={() => {
                setAlphaFloatingEnabled(!alphaFloatingEnabled);
                notify(`Alpha Floating Console: ${!alphaFloatingEnabled ? 'ENABLED' : 'DISABLED'}`);
              }}
              className="cursor-pointer text-slate-400 hover:text-white"
            >
              {alphaFloatingEnabled ? <ToggleRight className="w-7 h-7 text-emerald-400" /> : <ToggleLeft className="w-7 h-7 text-slate-600" />}
            </button>
          </div>

          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-white font-bold block">EXPERIMENTAL MULTI-MODEL AI ROUTER</span>
              <span className="text-slate-400 text-[11px]">Enables dynamic failover between Gemini Flash and secondary fallback providers.</span>
            </div>
            <button
              onClick={() => {
                setExperimentalAiRouting(!experimentalAiRouting);
                notify(`AI Router: ${!experimentalAiRouting ? 'ENABLED' : 'DISABLED'}`);
              }}
              className="cursor-pointer text-slate-400 hover:text-white"
            >
              {experimentalAiRouting ? <ToggleRight className="w-7 h-7 text-emerald-400" /> : <ToggleLeft className="w-7 h-7 text-slate-600" />}
            </button>
          </div>

          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-white font-bold block">DEEP TELEMETRY PACKET TRACING</span>
              <span className="text-slate-400 text-[11px]">Records full request/response envelopes to local IndexedDB telemetry log.</span>
            </div>
            <button
              onClick={() => {
                setDeepTelemetryTracing(!deepTelemetryTracing);
                notify(`Deep Tracing: ${!deepTelemetryTracing ? 'ENABLED' : 'DISABLED'}`);
              }}
              className="cursor-pointer text-slate-400 hover:text-white"
            >
              {deepTelemetryTracing ? <ToggleRight className="w-7 h-7 text-emerald-400" /> : <ToggleLeft className="w-7 h-7 text-slate-600" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
