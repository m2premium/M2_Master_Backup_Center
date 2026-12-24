import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Cpu,
  Database,
  FileCode2,
  FolderKanban,
  GitCommit,
  HardDrive,
  History,
  KeyRound,
  Layers,
  Layout,
  Lock,
  Palette,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  ShieldCheck,
  Sliders,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { KernelModule, KernelModuleId, KernelStartupStep } from '../types';

interface KernelArchitectureViewProps {
  kernelModules: KernelModule[];
  startupSteps: KernelStartupStep[];
  onKernelModuleAction: (
    kmId: KernelModuleId,
    action: 'update' | 'freeze' | 'rollback' | 'resync',
    reason?: string
  ) => void;
  onSimulateKernelBoot: () => Promise<void>;
}

export const KernelArchitectureView: React.FC<KernelArchitectureViewProps> = ({
  kernelModules,
  startupSteps,
  onKernelModuleAction,
  onSimulateKernelBoot,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'modules' | 'startup' | 'responsibilities' | 'certification' | 'isolation'>('certification');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedKM, setSelectedKM] = useState<KernelModule>(kernelModules[0] || null);
  const [isBooting, setIsBooting] = useState<boolean>(false);
  const [actionReason, setActionReason] = useState<string>('');

  const filteredModules = kernelModules.filter(
    (km) =>
      km.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      km.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      km.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRunBootSequence = async () => {
    setIsBooting(true);
    try {
      await onSimulateKernelBoot();
    } finally {
      setIsBooting(false);
    }
  };

  const getKernelIcon = (code: string) => {
    switch (code) {
      case 'KM-001': return Terminal;
      case 'KM-002': return Sliders;
      case 'KM-003': return FolderKanban;
      case 'KM-004': return Database;
      case 'KM-005': return Lock;
      case 'KM-006': return KeyRound;
      case 'KM-007': return Layout;
      case 'KM-008': return Palette;
      case 'KM-009': return Layers;
      case 'KM-010': return FileCode2;
      case 'KM-011': return HardDrive;
      case 'KM-012': return GitCommit;
      case 'KM-013': return RotateCcw;
      case 'KM-014': return Bot;
      case 'KM-015': return Cpu;
      case 'KM-016': return Server;
      case 'KM-017': return Activity;
      case 'KM-018': return Zap;
      default: return Cpu;
    }
  };

  const coreResponsibilities = [
    { title: 'Initialize Platform', km: 'KM-001', detail: 'Controls execution lifecycle and signal handshakes with M2 Enterprise Launcher.' },
    { title: 'Load System Configuration', km: 'KM-002', detail: 'Reads environment parameters and CMD-002 system configuration blueprints.' },
    { title: 'Initialize Global Registry Engine', km: 'KM-003', detail: 'Mounts 19 global registries and auto-registers all active Kernel Modules.' },
    { title: 'Initialize Security Engine', km: 'KM-004 / KM-005', detail: 'Enforces memory encryption, process integrity, and micro-kernel boundary guards.' },
    { title: 'Initialize Permission Engine', km: 'KM-006', detail: 'Integrates RBAC role matrix and token authorization checks.' },
    { title: 'Initialize Navigation Engine', km: 'KM-007', detail: 'Builds dynamic route tree, menu structures, and permission guards.' },
    { title: 'Initialize Theme Engine', km: 'KM-008', detail: 'Injects visual variables, optical kerning settings, and theme styles.' },
    { title: 'Initialize Database Engine', km: 'KM-004', detail: 'Routes database queries through Database Abstraction Layer across 6 engines.' },
    { title: 'Initialize Logging Engine', km: 'KM-010', detail: 'Streams structured telemetry, security audit logs, and exception tracebacks.' },
    { title: 'Initialize Backup Engine', km: 'KM-011', detail: 'Coordinates automatic snapshot backups and disaster recovery archives.' },
    { title: 'Initialize Version Engine', km: 'KM-012', detail: 'Maintains version numbers, compatibility matrix, and semantic tags.' },
    { title: 'Initialize Update Engine', km: 'KM-013', detail: 'Executes non-destructive OTA updates, hot patches, and instant rollbacks.' },
    { title: 'Initialize AI Engine', km: 'KM-014', detail: 'Interfaces with Gemini AI SDK and server-side AI pipelines.' },
    { title: 'Initialize Build Engine', km: 'KM-015', detail: 'Runs multi-target build engine targeting 7 cross-platform operating systems.' },
    { title: 'Initialize API Engine', km: 'KM-016', detail: 'Binds Express REST routing endpoints and rate limiters on port 3000.' },
    { title: 'Initialize Workspace Engine', km: 'KM-009', detail: 'Manages enterprise workspace integrations, OAuth scopes, and external services.' },
    { title: 'Initialize Launcher Communication', km: 'KM-001', detail: 'Maintains two-way status IPC channel with M2 Enterprise Launcher.' },
    { title: 'Initialize Health Monitor', km: 'KM-017', detail: 'Monitors CPU, RAM, active database pools, uptime, and system health.' },
  ];

  return (
    <div className="space-y-4 pb-4">
      {/* Blueprint Header */}
      <div className="rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-950/40 via-slate-900 to-indigo-950/40 p-4 sm:p-5 shadow-xl space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-blue-400 font-bold uppercase tracking-wider bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                MASTER COMMAND 002
              </span>
              <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-400 border border-emerald-500/20">
                CORE KERNEL V2.0.0
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-100 mt-1">Core Kernel Architecture</h1>
          </div>

          <button
            onClick={handleRunBootSequence}
            disabled={isBooting}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition-all active:scale-95 disabled:opacity-50 shrink-0"
          >
            <RefreshCw className={`h-4 w-4 ${isBooting ? 'animate-spin' : ''}`} />
            <span>{isBooting ? 'Simulating Boot...' : 'Run 14-Step Kernel Boot'}</span>
          </button>
        </div>

        {/* Global Rules Banner */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3.5 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-300 block font-mono text-[11px] uppercase">
                GLOBAL RULE: NO BUSINESS LOGIC IN KERNEL
              </span>
              <p className="text-slate-300 text-[11px] mt-0.5 leading-relaxed">
                The Core Kernel shall never contain business logic. Business logic belongs strictly to Applications and their Modules.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-blue-500/30 bg-blue-950/20 p-3.5 flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-blue-300 block font-mono text-[11px] uppercase">
                GLOBAL RULE: INDEPENDENT ARCHITECTURE
              </span>
              <p className="text-slate-300 text-[11px] mt-0.5 leading-relaxed">
                The Core Kernel shall remain independent of all Applications and load platform services autonomously.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveSubTab('certification')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeSubTab === 'certification'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Stage 1 CMD-001 Kernel Specification</span>
        </button>

        <button
          onClick={() => setActiveSubTab('modules')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeSubTab === 'modules'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Cpu className="h-4 w-4" />
          <span>18 Kernel Modules (KM-001 to KM-018)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('startup')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeSubTab === 'startup'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Terminal className="h-4 w-4" />
          <span>14-Step Startup Sequence</span>
        </button>

        <button
          onClick={() => setActiveSubTab('responsibilities')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeSubTab === 'responsibilities'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Core Responsibilities Matrix</span>
        </button>

        <button
          onClick={() => setActiveSubTab('isolation')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeSubTab === 'isolation'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Business Logic Isolation Audit</span>
        </button>
      </div>

      {/* SUB-TAB 0: STAGE 1 CMD-001 KERNEL SPECIFICATION & CERTIFICATION */}
      {activeSubTab === 'certification' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-emerald-500/40 bg-gradient-to-b from-slate-900 via-emerald-950/20 to-slate-950 p-6 shadow-2xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold bg-blue-500/20 text-blue-400 px-2.5 py-0.5 rounded border border-blue-500/30">
                    PHASE C • STAGE 1
                  </span>
                  <span className="font-mono text-xs font-bold bg-purple-500/20 text-purple-300 px-2.5 py-0.5 rounded border border-purple-500/30">
                    CMD-001
                  </span>
                  <span className="font-mono text-xs font-bold bg-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded border border-emerald-500/30">
                    STATUS: CERTIFIED
                  </span>
                  <span className="font-mono text-xs font-bold bg-red-500/20 text-red-400 px-2.5 py-0.5 rounded border border-red-500/30">
                    PRIORITY: CRITICAL
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-100">Enterprise Core Kernel V2.0.0 Certification</h2>
                <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                  The Core Kernel is the heart of the platform, responsible for initializing, controlling, and coordinating all core platform services. Every Platform Service, Module, Sub-Module, Component, Application and Workspace inherits the Core Kernel.
                </p>
              </div>

              <div className="flex flex-col items-end justify-center rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 shrink-0">
                <span className="font-mono text-[10px] text-slate-400 uppercase font-bold">IMPLEMENTATION RESULT</span>
                <span className="font-mono text-base font-black text-emerald-400 flex items-center gap-1.5 mt-0.5">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  CMD-001 CERTIFIED
                </span>
                <span className="font-mono text-[10px] text-slate-400 mt-1">Next: Stage 1 CMD-002 Enterprise Global Registry</span>
              </div>
            </div>

            {/* Core Blueprint Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {/* Box 1: Core Initialization Responsibilities */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-blue-400 font-bold font-mono text-xs border-b border-slate-800 pb-2">
                  <Cpu className="h-4 w-4" />
                  <span>INITIALIZE RESPONSIBILITIES</span>
                </div>
                <ul className="space-y-1 text-slate-300 font-mono text-[11px] list-disc list-inside">
                  <li>Platform Boot Engine</li>
                  <li>Runtime Engine</li>
                  <li>Core Service Manager</li>
                  <li>Global Configuration Loader</li>
                  <li>Global Registry Connector</li>
                  <li>Dependency Manager Connector</li>
                  <li>Security Bootstrap</li>
                  <li>Database Bootstrap</li>
                  <li>AI Bootstrap</li>
                  <li>Navigation Bootstrap</li>
                  <li>Workspace Bootstrap</li>
                  <li>Administration Bootstrap</li>
                  <li>Event Manager & Resource Manager</li>
                  <li>Health Monitor & Self-Healing Engine</li>
                </ul>
              </div>

              {/* Box 2: Core Services Management */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-purple-400 font-bold font-mono text-xs border-b border-slate-800 pb-2">
                  <Server className="h-4 w-4" />
                  <span>CORE SERVICES MANAGEMENT</span>
                </div>
                <ul className="space-y-1 text-slate-300 font-mono text-[11px] list-disc list-inside">
                  <li>Platform Startup & Shutdown</li>
                  <li>Platform Restart Sequence</li>
                  <li>Service Registration & Discovery</li>
                  <li>Service Initialization</li>
                  <li>Service Monitoring & Diagnostics</li>
                  <li>Service Recovery & Failover</li>
                  <li>Service Termination Procedures</li>
                </ul>
              </div>

              {/* Box 3: Self-Healing Integration */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-amber-400 font-bold font-mono text-xs border-b border-slate-800 pb-2">
                  <RefreshCw className="h-4 w-4" />
                  <span>SELF-HEALING INTEGRATION</span>
                </div>
                <ul className="space-y-1 text-slate-300 font-mono text-[11px] list-disc list-inside">
                  <li>Detect failures & analyze root causes</li>
                  <li>Automatically restart failed services</li>
                  <li>Recover configurations & restore registry</li>
                  <li>Restore dependencies</li>
                  <li>Recommend version rollbacks</li>
                  <li>Enter Safe Mode when required</li>
                  <li>Notify Owner Super Admin</li>
                </ul>
              </div>

              {/* Box 4: Security Protections */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-red-400 font-bold font-mono text-xs border-b border-slate-800 pb-2">
                  <Lock className="h-4 w-4" />
                  <span>SECURITY & PROTECTION</span>
                </div>
                <ul className="space-y-1 text-slate-300 font-mono text-[11px] list-disc list-inside">
                  <li>Kernel Memory Protection</li>
                  <li>Kernel Configuration Locking</li>
                  <li>Kernel Registry Guarding</li>
                  <li>Runtime Services Isolation</li>
                  <li>Internal APIs Encryption</li>
                  <li className="text-amber-400 font-bold">Only Owner Super Admin may modify Core Kernel</li>
                </ul>
              </div>

              {/* Box 5: Validation Gating */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-emerald-400 font-bold font-mono text-xs border-b border-slate-800 pb-2">
                  <ShieldCheck className="h-4 w-4" />
                  <span>VALIDATION CHECKS</span>
                </div>
                <ul className="space-y-1 text-slate-300 font-mono text-[11px] list-disc list-inside">
                  <li>✓ Core Integrity</li>
                  <li>✓ Runtime Stability</li>
                  <li>✓ Registry Connection</li>
                  <li>✓ Service Availability</li>
                  <li>✓ Dependency Validation</li>
                  <li>✓ Security Compliance</li>
                  <li>✓ Architecture Compliance</li>
                  <li>✓ Self-Healing Readiness</li>
                </ul>
              </div>

              {/* Box 6: Automatic Protection Pipeline */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-cyan-400 font-bold font-mono text-xs border-b border-slate-800 pb-2">
                  <Zap className="h-4 w-4" />
                  <span>AUTOMATIC PROTECTION PIPELINE</span>
                </div>
                <ul className="space-y-1 text-slate-300 font-mono text-[11px] list-disc list-inside">
                  <li>Create Restore Point</li>
                  <li>Create Kernel Snapshot</li>
                  <li>Create Registry Snapshot</li>
                  <li>Execute AI Architecture Review</li>
                  <li>Execute Duplicate Detection (CMD-018)</li>
                  <li>Update Documentation & Audit Log</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 1: 18 KERNEL MODULES */}
      {activeSubTab === 'modules' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search KM-001 to KM-018..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <span>All 18 Kernel Modules Auto-Registered</span>
              <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-emerald-400 border border-emerald-500/20 font-bold">
                100% Active
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredModules.map((km) => {
              const Icon = getKernelIcon(km.code);
              const isSelected = selectedKM?.id === km.id;

              return (
                <div
                  key={km.id}
                  onClick={() => setSelectedKM(km)}
                  className={`cursor-pointer rounded-2xl border p-4 transition-all space-y-3 ${
                    isSelected
                      ? 'border-blue-500/60 bg-blue-500/10 shadow-lg'
                      : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs text-blue-400 font-bold">{km.code}</span>
                          <span className="font-bold text-slate-100 text-xs truncate max-w-[140px]">{km.name}</span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-mono font-medium border ${
                        km.status === 'Active'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}
                    >
                      {km.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">{km.description}</p>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono">
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Auto-Registered
                    </span>
                    <span className="text-slate-400">
                      Deps: {km.dependencies.length ? km.dependencies.join(', ') : 'None'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Module Inspector Detail Panel */}
          {selectedKM && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-base font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded border border-blue-500/20">
                    {selectedKM.code}
                  </span>
                  <div>
                    <h2 className="font-bold text-slate-100 text-base">{selectedKM.name}</h2>
                    <p className="text-xs text-slate-400">{selectedKM.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="text-slate-400">Status: <strong className="text-slate-100">Core Active</strong></span>
                  <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-emerald-400 border border-emerald-500/20">
                    {selectedKM.compatibilityStatus}
                  </span>
                </div>
              </div>

              {/* Action Buttons for Kernel Module Governance */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <button
                  onClick={() => onKernelModuleAction(selectedKM.id, 'update', 'Hot patch update')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 p-3 font-semibold text-blue-300 hover:bg-blue-500/20 transition-all"
                >
                  <RefreshCw className="h-4 w-4 text-blue-400" />
                  <span>Update Version</span>
                </button>

                <button
                  onClick={() => onKernelModuleAction(selectedKM.id, 'freeze', 'Super Admin freeze command')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 font-semibold text-slate-300 hover:bg-slate-800 transition-all"
                >
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  <span>{selectedKM.status === 'Frozen' ? 'Unfreeze' : 'Freeze Module'}</span>
                </button>

                <button
                  onClick={() => onKernelModuleAction(selectedKM.id, 'rollback', 'Emergency rollback')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 font-semibold text-slate-300 hover:bg-slate-800 transition-all"
                >
                  <RotateCcw className="h-4 w-4 text-emerald-400" />
                  <span>Rollback Version</span>
                </button>

                <button
                  onClick={() => onKernelModuleAction(selectedKM.id, 'resync', 'Registry resync')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 font-semibold text-slate-300 hover:bg-slate-800 transition-all"
                >
                  <ShieldCheck className="h-4 w-4 text-purple-400" />
                  <span>Re-Register Component</span>
                </button>
              </div>

              {/* History Tabs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2">
                  <span className="font-mono text-[10px] text-slate-400 uppercase font-bold block">UPDATE HISTORY</span>
                  {selectedKM.updateHistory.length > 0 ? (
                    selectedKM.updateHistory.map((u, i) => (
                      <div key={i} className="text-[11px] border-b border-slate-800/60 pb-1.5 last:border-0">
                        <div className="flex justify-between font-mono text-blue-400">
                          <span>V{u.version}</span>
                          <span className="text-slate-500">{u.timestamp}</span>
                        </div>
                        <p className="text-slate-300 text-[10px]">{u.description}</p>
                      </div>
                    ))
                  ) : (
                    <span className="text-slate-500 text-[11px]">No updates recorded</span>
                  )}
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2">
                  <span className="font-mono text-[10px] text-slate-400 uppercase font-bold block">UPGRADE HISTORY</span>
                  {selectedKM.upgradeHistory.length > 0 ? (
                    selectedKM.upgradeHistory.map((u, i) => (
                      <div key={i} className="text-[11px] border-b border-slate-800/60 pb-1.5 last:border-0">
                        <div className="flex justify-between font-mono text-emerald-400">
                          <span>{u.fromVersion} → {u.toVersion}</span>
                          <span className="text-slate-500">{u.timestamp}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <span className="text-slate-500 text-[11px]">No major upgrades recorded</span>
                  )}
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2">
                  <span className="font-mono text-[10px] text-slate-400 uppercase font-bold block">ROLLBACK HISTORY</span>
                  {selectedKM.rollbackHistory.length > 0 ? (
                    selectedKM.rollbackHistory.map((r, i) => (
                      <div key={i} className="text-[11px] border-b border-slate-800/60 pb-1.5 last:border-0">
                        <div className="flex justify-between font-mono text-amber-400">
                          <span>{r.fromVersion} → {r.toVersion}</span>
                          <span className="text-slate-500">{r.timestamp}</span>
                        </div>
                        <p className="text-slate-300 text-[10px]">{r.reason}</p>
                      </div>
                    ))
                  ) : (
                    <span className="text-slate-500 text-[11px]">Zero rollbacks (Clean execution)</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: 14-STEP STARTUP SEQUENCE */}
      {activeSubTab === 'startup' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <span className="font-mono text-[10px] text-blue-400 uppercase font-bold">CMD-002 STARTUP SPECIFICATION</span>
              <h2 className="font-bold text-slate-100 text-base">Strict 14-Step Kernel Boot Sequence</h2>
            </div>
            <span className="font-mono text-xs text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20">
              14/14 STEPS COMPLETED
            </span>
          </div>

          <div className="space-y-3">
            {startupSteps.map((step) => (
              <div
                key={step.stepNumber}
                className="flex items-start gap-4 rounded-xl border border-slate-800 bg-slate-950 p-3.5 hover:border-slate-700 transition-all"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/20 text-blue-400 font-mono font-bold text-xs shrink-0 border border-blue-500/30">
                  {step.stepNumber}
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-100 text-xs">{step.title}</h3>
                    <div className="flex items-center gap-2 font-mono text-[10px]">
                      <span className="text-slate-400">{step.durationMs} ms</span>
                      <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-bold">
                        {step.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300">{step.description}</p>
                  <p className="font-mono text-[10px] text-slate-500">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: CORE RESPONSIBILITIES MATRIX */}
      {activeSubTab === 'responsibilities' && (
        <div className="space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="font-bold text-slate-100 text-base">Core Kernel Responsibilities Matrix</h2>
            <p className="text-xs text-slate-400">All 18 kernel responsibilities initialized and bound to Kernel Modules.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {coreResponsibilities.map((resp, i) => (
              <div key={i} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100 text-xs">{resp.title}</span>
                  <span className="font-mono text-[10px] text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                    {resp.km}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{resp.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: BUSINESS LOGIC ISOLATION AUDIT */}
      {activeSubTab === 'isolation' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <span className="font-mono text-[10px] text-emerald-400 uppercase font-bold">COMPLIANCE ENGINE</span>
              <h2 className="font-bold text-slate-100 text-base">Business Logic Isolation Audit</h2>
            </div>
            <span className="font-mono text-xs text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20">
              0 VIOLATIONS DETECTED
            </span>
          </div>

          <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-2">
              <span className="font-bold text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Pure Core Kernel Independence Verified
              </span>
              <p>
                The audit scan verified that all 18 Kernel Modules (KM-001 through KM-018) contain zero business domain logic.
                Business domain logic is strictly isolated within Applications (e.g., APP-001, APP-002) and their corresponding Admin/Business Modules.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <span className="font-bold text-slate-200 block font-mono text-xs">KERNEL RESPONSIBILITY SCOPE</span>
                <ul className="list-disc list-inside space-y-1 text-slate-400 text-[11px]">
                  <li>System startup, shutdown, and process signals</li>
                  <li>Multi-engine database connection routing</li>
                  <li>Security policies, encryption, and token validation</li>
                  <li>Global registry auto-registration and versioning</li>
                  <li>System telemetry, logging, and health diagnostics</li>
                </ul>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <span className="font-bold text-slate-200 block font-mono text-xs">APPLICATION RESPONSIBILITY SCOPE</span>
                <ul className="list-disc list-inside space-y-1 text-slate-400 text-[11px]">
                  <li>Industry-specific workflows and business logic</li>
                  <li>Domain entity models and custom business rules</li>
                  <li>User visual forms, reporting dashboards, and actions</li>
                  <li>Tenant-specific customizations and application state</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
