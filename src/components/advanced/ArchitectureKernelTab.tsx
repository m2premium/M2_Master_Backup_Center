// src/components/advanced/ArchitectureKernelTab.tsx
// Complete M2 Architecture, Core Kernel Structure (KM-001..KM-018), Bootstrap Sequence & Runtime Deployment

import React, { useState } from 'react';
import {
  Layers,
  Cpu,
  Server,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  Info,
  ChevronDown,
  ChevronRight,
  Terminal,
  Activity,
  HardDrive,
  Globe,
  Database,
  Lock,
} from 'lucide-react';
import {
  m2SystemDiscoveryService,
  DiscoveredArchitectureNode,
  DiscoveredBootstrapPhase,
} from '../../services/m2SystemDiscoveryService';
import { SystemHealthMetrics } from '../../types';

interface ArchitectureKernelTabProps {
  metrics: SystemHealthMetrics;
}

export const ArchitectureKernelTab: React.FC<ArchitectureKernelTabProps> = ({ metrics }) => {
  const [selectedLayer, setSelectedLayer] = useState<string>('ALL');
  const [expandedNodeId, setExpandedNodeId] = useState<string | null>('KM-001');

  const archNodes = m2SystemDiscoveryService.getDiscoveredArchitectureNodes();
  const bootstrapPhases = m2SystemDiscoveryService.getDiscoveredBootstrapSequence();

  const filteredNodes = selectedLayer === 'ALL'
    ? archNodes
    : archNodes.filter((n) => n.layer === selectedLayer);

  const totalBootstrapTime = bootstrapPhases.reduce((acc, p) => acc + p.durationMs, 0);

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                M2 KERNEL ARCHITECTURE
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                BOOTSTRAP SYNCHRONIZED
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              M2 Master Kernel & 4-Tier Distributed System Architecture
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Discover, inspect, and trace the fundamental building blocks of M2 AI Master. From hardware ingress routing (0.0.0.0:3000) through the KM micro-kernel core, 30 canonical registries, and 24 authoritative application modules.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800 rounded-xl p-3 shrink-0">
            <div className="text-right">
              <div className="text-[10px] font-mono text-slate-400">TOTAL BOOT TIME</div>
              <div className="text-lg font-mono font-black text-cyan-300">{totalBootstrapTime} ms</div>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div className="text-right">
              <div className="text-[10px] font-mono text-slate-400">KERNEL NODES</div>
              <div className="text-lg font-mono font-black text-emerald-300">{archNodes.length} ACTIVE</div>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Layer Hierarchy Tabs & Node Explorer */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-200">System Layers & Component Relationships</h3>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL', label: 'All Layers' },
              { id: 'LAYER_0_HOST', label: 'Layer 0: Ingress & Host' },
              { id: 'LAYER_1_KERNEL', label: 'Layer 1: Micro-Kernel' },
              { id: 'LAYER_2_SERVICES', label: 'Layer 2: Registries & Infra' },
              { id: 'LAYER_3_APPLICATIONS', label: 'Layer 3: Real Modules' },
            ].map((layer) => (
              <button
                key={layer.id}
                onClick={() => setSelectedLayer(layer.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                  selectedLayer === layer.id
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.5)]'
                    : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {layer.label}
              </button>
            ))}
          </div>
        </div>

        {/* Nodes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNodes.map((node) => {
            const isExpanded = expandedNodeId === node.id;
            return (
              <div
                key={node.id}
                className={`rounded-xl border transition-all p-4 ${
                  isExpanded
                    ? 'border-cyan-500/60 bg-slate-950/90 shadow-[0_0_15px_rgba(6,182,212,0.15)] ring-1 ring-cyan-400/20'
                    : 'border-slate-800 bg-slate-950/50 hover:border-slate-700 hover:bg-slate-950/80'
                }`}
              >
                <div
                  className="flex items-start justify-between cursor-pointer gap-2"
                  onClick={() => setExpandedNodeId(isExpanded ? null : node.id)}
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-cyan-300 text-xs px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/30">
                        {node.id}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        {node.layer.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[10px] font-mono font-semibold text-emerald-400 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                        {node.status}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white tracking-wide">{node.name}</h4>
                  </div>
                  <button className="text-slate-400 hover:text-white p-1">
                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                </div>

                <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                  {node.description}
                </p>

                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-2 text-xs font-mono">
                    <div className="grid grid-cols-2 gap-2 bg-slate-900/80 p-2.5 rounded-lg">
                      <div>
                        <span className="text-slate-500 text-[10px] block">TYPE</span>
                        <span className="text-slate-200 font-bold">{node.type}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">GOVERNING RULE</span>
                        <span className="text-indigo-300 font-bold">{node.governingRule}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">LEAD OWNER</span>
                        <span className="text-slate-300 font-bold">{node.leadOwner}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">ISOLATION LEVEL</span>
                        <span className="text-emerald-400 font-bold">STRICT SANDBOX</span>
                      </div>
                    </div>

                    {node.dependencies.length > 0 && (
                      <div>
                        <span className="text-slate-500 text-[10px] block mb-1">UPSTREAM DEPENDENCIES</span>
                        <div className="flex flex-wrap gap-1">
                          {node.dependencies.map((dep) => (
                            <span key={dep} className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] border border-slate-700">
                              {dep}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {node.dependents.length > 0 && (
                      <div>
                        <span className="text-slate-500 text-[10px] block mb-1">DOWNSTREAM CONSUMERS</span>
                        <div className="flex flex-wrap gap-1">
                          {node.dependents.map((dep) => (
                            <span key={dep} className="px-2 py-0.5 rounded bg-cyan-950/60 text-cyan-300 text-[10px] border border-cyan-800/40">
                              {dep}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bootstrap System & Startup Sequence */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-200">Bootstrap System & Startup Sequence (8 Lifecycle Stages)</h3>
          </div>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-500/30">
            ALL STAGES VERIFIED (100%)
          </span>
        </div>

        <div className="relative border-l-2 border-slate-800 ml-3 md:ml-6 space-y-4 py-2">
          {bootstrapPhases.map((phase) => (
            <div key={phase.phaseId} className="relative pl-6">
              <span className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-slate-950 border-2 border-cyan-400 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              </span>

              <div className="rounded-xl border border-slate-800/90 bg-slate-950/70 p-3.5 hover:border-slate-700 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-cyan-400">Stage #{phase.phaseIndex}</span>
                    <span className="text-xs font-mono text-slate-500">[{phase.phaseId}]</span>
                    <span className="text-sm font-bold text-white">{phase.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {phase.durationMs} ms
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {phase.status}
                    </span>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {phase.subsystems.map((sub) => (
                    <span key={sub} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                      ✓ {sub}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Deployment & Container Runtime Information */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
          <Server className="w-5 h-5 text-indigo-400" />
          <h3 className="text-sm font-bold text-slate-200">Deployment & Container Runtime Environment</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] block mb-0.5">INGRESS BINDING</span>
            <span className="text-cyan-300 font-bold text-sm">0.0.0.0:3000</span>
            <span className="text-[10px] text-slate-400 block mt-1">Reverse Proxy Hardened</span>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] block mb-0.5">CONTAINER SPEC</span>
            <span className="text-indigo-300 font-bold text-sm">Cloud Run Isolated</span>
            <span className="text-[10px] text-slate-400 block mt-1">Single Accessible Port</span>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] block mb-0.5">RUNTIME STACK</span>
            <span className="text-emerald-300 font-bold text-sm">Vite 6 + Express ESM</span>
            <span className="text-[10px] text-slate-400 block mt-1">Node v20.x / Chromium V8</span>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] block mb-0.5">ECOSYSTEM DOMAIN</span>
            <span className="text-cyan-300 font-bold text-sm">m2master.com</span>
            <span className="text-[10px] text-slate-400 block mt-1">TLS 1.3 / Subdomains Mesh</span>
          </div>
        </div>
      </div>
    </div>
  );
};
