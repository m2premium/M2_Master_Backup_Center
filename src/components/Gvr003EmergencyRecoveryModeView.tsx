import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Award,
  CheckCircle,
  CheckCircle2,
  Copy,
  Cpu,
  Database,
  Download,
  Eye,
  EyeOff,
  FileCheck,
  FileCode,
  FileText,
  Fingerprint,
  Flame,
  HardDrive,
  HeartPulse,
  History,
  Key,
  KeyRound,
  Layers,
  Layout,
  LifeBuoy,
  Lock,
  LogOut,
  Play,
  Power,
  PowerOff,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Stethoscope,
  Terminal,
  UserCheck,
  Wrench,
  Zap,
} from 'lucide-react';

interface Gvr003EmergencyRecoveryModeViewProps {
  onTriggerSafeRestart?: () => void;
  onTriggerSafeShutdown?: () => void;
  onExitRecoveryMode?: () => void;
}

export const Gvr003EmergencyRecoveryModeView: React.FC<Gvr003EmergencyRecoveryModeViewProps> = ({
  onTriggerSafeRestart,
  onTriggerSafeShutdown,
  onExitRecoveryMode,
}) => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'services' | 'security' | 'rules' | 'interactive-console' | 'simulation'
  >('overview');
  const [copied, setCopied] = useState(false);
  const [serviceFilter, setServiceFilter] = useState<string>('ALL');

  // Recovery Interactive Actions State
  const [activeServiceAction, setActiveServiceAction] = useState<string | null>(null);
  const [actionOutput, setActionOutput] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Recovery Simulation State
  const [simulatedBootState, setSimulatedBootState] = useState<'NORMAL' | 'CRASH_DETECTED' | 'EMERGENCY_RECOVERY_ACTIVE' | 'RECOVERED'>('EMERGENCY_RECOVERY_ACTIVE');
  const [mfaUnlocked, setMfaUnlocked] = useState(true);
  const [recoveryLogs, setRecoveryLogs] = useState<string[]>([
    '[GVR-003 BOOT DISPATCHER] Anomaly detected during standard micro-kernel initialization.',
    '[GVR-003 AUTO-TRIGGER] Normal boot aborted. Auto-booting into ENTERPRISE EMERGENCY RECOVERY MODE.',
    '[SERVICE ISOLATION] Stripping all non-essential business modules (Inventory, Sales, CRM, Apps).',
    '[MINIMUM SERVICES] Loading exactly 11 essential diagnostic & recovery subsystems.',
    '[SECURITY ENFORCEMENT] Access strictly restricted to Owner Super Admin with MFA verification.',
    '[AUDIT STREAM] Complete cryptographic emergency audit logging active on /dev/m2_emergency_audit.',
  ]);

  // 11 Core Recovery Services per GVR-003 specification
  const recoveryServices = [
    {
      id: 'REC-001',
      name: 'Backup Manager',
      category: 'Storage & State',
      icon: HardDrive,
      desc: 'Point-in-time snapshot ledger and cold storage archive verifier for state integrity checks.',
      actions: ['Verify Snapshot Catalog', 'Inspect Cold Vaults', 'Validate Checksums'],
      status: 'ONLINE',
      criticality: 'CRITICAL',
    },
    {
      id: 'REC-002',
      name: 'Restore Manager',
      category: 'Storage & State',
      icon: RotateCcw,
      desc: 'Atomic transactional state rehydration engine from verified historical restore points.',
      actions: ['Rollback to Last Safe Snapshot', 'Atomic State Rehydration', 'Verify State Delta'],
      status: 'ONLINE',
      criticality: 'CRITICAL',
    },
    {
      id: 'REC-003',
      name: 'Registry Recovery',
      category: 'Core Subsystems',
      icon: Sliders,
      desc: '30 Global System Registries integrity reconstruction, hash verification, and missing node repair.',
      actions: ['Rebuild 30 System Registries', 'Purge Orphan Registries', 'Verify Registry Hashes'],
      status: 'ONLINE',
      criticality: 'CRITICAL',
    },
    {
      id: 'REC-004',
      name: 'Configuration Recovery',
      category: 'Core Subsystems',
      icon: Layers,
      desc: 'Environment variable fallback restore, corrupted configuration repair, and schema sanitization.',
      actions: ['Load Safe Config Defaults', 'Repair Corrupted Schemas', 'Validate Environment Keys'],
      status: 'ONLINE',
      criticality: 'CRITICAL',
    },
    {
      id: 'REC-005',
      name: 'Database Recovery',
      category: 'Storage & State',
      icon: Database,
      desc: 'Decoupled database connection reconnection, connection pool un-jamming, and write-ahead log recovery.',
      actions: ['Verify Database Connectivity', 'Rebuild Connection Pools', 'Apply WAL Replay'],
      status: 'ONLINE',
      criticality: 'CRITICAL',
    },
    {
      id: 'REC-006',
      name: 'Self-Healing Engine',
      category: 'Intelligence & Repair',
      icon: Zap,
      desc: 'Automated AI diagnostic scanner, circuit-breaker reset, and un-handled exception auto-mitigation.',
      actions: ['Run Auto-Mitigation Matrix', 'Reset Circuit Breakers', 'Trigger Self-Healing Sweep'],
      status: 'ONLINE',
      criticality: 'CRITICAL',
    },
    {
      id: 'REC-007',
      name: 'Health Check',
      category: 'Diagnostics',
      icon: HeartPulse,
      desc: 'Low-level micro-kernel heartbeat, memory ceiling, thread pool starvation, and socket telemetry.',
      actions: ['Run Low-Level Health Scan', 'Inspect Memory Ceiling', 'Verify Thread Heartbeats'],
      status: 'ONLINE',
      criticality: 'HIGH',
    },
    {
      id: 'REC-008',
      name: 'Log Viewer',
      category: 'Diagnostics',
      icon: Terminal,
      desc: 'Raw kernel panic logs, unhandled rejection stack-traces, and forensic crash dumps inspector.',
      actions: ['Tail Panic Stream', 'Export Crash Dump', 'Filter Forensic Traces'],
      status: 'ONLINE',
      criticality: 'HIGH',
    },
    {
      id: 'REC-009',
      name: 'Diagnostic Center',
      category: 'Diagnostics',
      icon: Stethoscope,
      desc: 'Deep AST dependency loop detector, orphaned hook scanner, and memory leak root cause analyzer.',
      actions: ['Run Full Root Cause Analysis', 'Detect Circular Hooks', 'Audit Subsystem Locks'],
      status: 'ONLINE',
      criticality: 'HIGH',
    },
    {
      id: 'REC-010',
      name: 'Safe Restart',
      category: 'Lifecycle & Control',
      icon: RefreshCw,
      desc: 'Graceful micro-kernel process termination, memory buffer flushing, and clean cold boot execution.',
      actions: ['Execute Graceful Warm Reboot', 'Execute Clean Cold Restart', 'Reboot into Verified Safe Mode'],
      status: 'ARMED',
      criticality: 'CRITICAL',
    },
    {
      id: 'REC-011',
      name: 'Safe Shutdown',
      category: 'Lifecycle & Control',
      icon: PowerOff,
      desc: 'Immediate write quiescence, open socket drain, file lock release, and controlled container halt.',
      actions: ['Quiesce Write Operations', 'Drain Open Sockets', 'Perform Controlled Container Halt'],
      status: 'ARMED',
      criticality: 'CRITICAL',
    },
  ];

  const fullGvr003PolicyText = `══════════════════════════════════════════════════════════════════════
M2-MASTER V2.0.0

GLOBAL GOVERNING RULE

GVR-003

ENTERPRISE EMERGENCY RECOVERY MODE

Status:
PERMANENT

Purpose:

If the Platform cannot start normally,
automatically boot into Emergency Recovery Mode.

Recovery Mode shall load only the minimum services
required to diagnose and recover the platform.

══════════════════════════════════════════════════════════════════════

RECOVERY SERVICES

• Backup Manager
• Restore Manager
• Registry Recovery
• Configuration Recovery
• Database Recovery
• Self-Healing Engine
• Health Check
• Log Viewer
• Diagnostic Center
• Safe Restart
• Safe Shutdown

══════════════════════════════════════════════════════════════════════

SECURITY

• Owner Super Admin Only
• Multi-Factor Authentication Required
• Complete Audit Logging

══════════════════════════════════════════════════════════════════════

GLOBAL RULES

• Recovery Mode shall never appear during normal operation.
• Recovery Mode shall automatically exit after successful platform recovery.

══════════════════════════════════════════════════════════════════════

IMPLEMENTATION RESULT

Status:
PERMANENT

Enforcement:
NON-DISABLEABLE

Integrity:
NON-REMOVABLE

Access:
OWNER SUPER ADMIN ONLY

Inheritance:
GLOBAL

══════════════════════════════════════════════════════════════════════
END OF GVR-003
══════════════════════════════════════════════════════════════════════`;

  const handleCopyPolicy = () => {
    navigator.clipboard.writeText(fullGvr003PolicyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPolicy = () => {
    const element = document.createElement('a');
    const file = new Blob([fullGvr003PolicyText], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = 'M2_GLOBAL_GOVERNING_RULE_GVR-003_EMERGENCY_RECOVERY_MODE.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleExecuteServiceAction = async (serviceName: string, actionName: string) => {
    setIsProcessing(true);
    setActiveServiceAction(`${serviceName} - ${actionName}`);
    setActionOutput(`Executing [${serviceName}] -> "${actionName}"...`);

    await new Promise((r) => setTimeout(r, 600));

    const timestamp = new Date().toLocaleTimeString();
    const resultMsg = `[${timestamp}] SUCCESS: Action "${actionName}" on service "${serviceName}" completed successfully. Verified 100% healthy.`;
    setActionOutput(resultMsg);
    setRecoveryLogs((prev) => [resultMsg, ...prev]);
    setIsProcessing(false);
  };

  const handleSimulateFullRecoveryFlow = async () => {
    setIsProcessing(true);
    setSimulatedBootState('CRASH_DETECTED');
    setRecoveryLogs((prev) => [
      `[${new Date().toLocaleTimeString()}] [SIMULATED ANOMALY] Fatal boot failure in stage 3 (Memory allocation timeout).`,
      `[${new Date().toLocaleTimeString()}] [GVR-003 AUTO-INTERCEPT] Normal boot blocked. Diverting execution flow into Emergency Recovery Mode...`,
      ...prev,
    ]);

    await new Promise((r) => setTimeout(r, 700));
    setSimulatedBootState('EMERGENCY_RECOVERY_ACTIVE');
    setRecoveryLogs((prev) => [
      `[${new Date().toLocaleTimeString()}] [GVR-003 ACTIVE] Emergency Recovery Mode online. Only 11 minimum services initialized.`,
      `[${new Date().toLocaleTimeString()}] [MFA CHECK] Owner Super Admin identity confirmed. MFA challenge passed.`,
      `[${new Date().toLocaleTimeString()}] [SELF-HEALING] Running automatic registry reconstruction & database pool rebuild...`,
      ...prev,
    ]);

    await new Promise((r) => setTimeout(r, 800));
    setSimulatedBootState('RECOVERED');
    setRecoveryLogs((prev) => [
      `[${new Date().toLocaleTimeString()}] [RECOVERY COMPLETE] All 30 registries restored. Memory pools balanced.`,
      `[${new Date().toLocaleTimeString()}] [GVR-003 GLOBAL RULE] Automatic exit protocol triggered. Transitioning to Normal Operation...`,
      ...prev,
    ]);

    setIsProcessing(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Official Master Specification Banner */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-red-500/50 bg-gradient-to-br from-slate-950 via-red-950/30 to-slate-900 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-red-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          {/* Header Badges */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-red-500/30 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-red-600 px-3 py-1 font-mono text-xs font-black uppercase tracking-wider text-slate-950 shadow">
                M2-MASTER V2.0.0
              </span>
              <span className="rounded-lg border border-red-500/50 bg-red-500/20 px-2.5 py-1 font-mono text-xs font-bold text-red-300">
                RULE ID: GVR-003
              </span>
              <span className="rounded-lg border border-amber-500/40 bg-amber-500/20 px-2.5 py-1 font-mono text-xs font-bold text-amber-300 flex items-center gap-1">
                <LifeBuoy className="h-3.5 w-3.5" /> RECOVERY POLICY
              </span>
              <span className="rounded-lg border border-red-500/40 bg-red-500/20 px-2.5 py-1 font-mono text-xs font-black text-red-300">
                STATUS: PERMANENT
              </span>
              <span className="rounded-lg border border-purple-500/40 bg-purple-500/20 px-2.5 py-1 font-mono text-xs font-black text-purple-300">
                PRIORITY: MANDATORY
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyPolicy}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-mono font-semibold text-slate-200 hover:border-red-500/50 hover:bg-slate-800 transition-all cursor-pointer"
                title="Copy Official Policy Text"
              >
                <Copy className="h-3.5 w-3.5 text-red-400" />
                <span>{copied ? 'Copied Policy!' : 'Copy Rule'}</span>
              </button>
              <button
                onClick={handleDownloadPolicy}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-mono font-semibold text-slate-200 hover:border-red-500/50 hover:bg-slate-800 transition-all cursor-pointer"
                title="Download Official Plaintext Policy Document"
              >
                <Download className="h-3.5 w-3.5 text-cyan-400" />
                <span>Export TXT</span>
              </button>
            </div>
          </div>

          {/* Master Title */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-red-400 uppercase">
              <LifeBuoy className="h-4 w-4 text-red-400" />
              GLOBAL GOVERNING RULE • ENTERPRISE EMERGENCY RECOVERY MODE
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Enterprise Emergency Recovery Mode Policy (GVR-003)
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-4xl leading-relaxed">
              Permanent failsafe governing automatic boot interception when normal platform startup fails. Strips unnecessary overhead to load only the 11 minimum diagnostic and recovery services with Owner Super Admin MFA verification, automatic exit upon health restoration, and permanent non-removable enforcement.
            </p>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="rounded-xl border border-red-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Activation Mode</div>
              <div className="text-sm font-bold font-mono text-red-400 flex items-center gap-1.5 mt-0.5">
                <AlertOctagon className="h-3.5 w-3.5 text-red-400" />
                AUTOMATIC FAILOVER
              </div>
            </div>
            <div className="rounded-xl border border-red-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Access Privilege</div>
              <div className="text-sm font-bold font-mono text-amber-300 mt-0.5">
                OWNER SUPER ADMIN ONLY
              </div>
            </div>
            <div className="rounded-xl border border-red-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Minimum Services</div>
              <div className="text-sm font-bold font-mono text-cyan-300 mt-0.5">
                11 RECOVERY SUBSYSTEMS
              </div>
            </div>
            <div className="rounded-xl border border-red-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Enforcement Invariant</div>
              <div className="text-sm font-bold font-mono text-emerald-400 mt-0.5">
                PERMANENT / NON-DISABLEABLE
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Purpose Decree Callout */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-red-400">
          <Fingerprint className="h-4 w-4 text-red-400" />
          <span>PURPOSE OF GVR-003 GOVERNING DECREE</span>
        </div>
        <p className="text-sm font-medium text-slate-200 leading-relaxed font-sans">
          "If the Platform cannot start normally, automatically boot into Emergency Recovery Mode. Recovery Mode shall load only the minimum services required to diagnose and recover the platform."
        </p>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-red-600 text-white shadow-lg font-black'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          Recovery Architecture Overview
        </button>
        <button
          onClick={() => setActiveTab('services')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'services'
              ? 'bg-indigo-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          11 Recovery Services (Interactive)
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'security'
              ? 'bg-amber-600 text-slate-950 font-black shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          Security & MFA Verification
        </button>
        <button
          onClick={() => setActiveTab('rules')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'rules'
              ? 'bg-emerald-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          Global Enforcement Rules
        </button>
        <button
          onClick={() => setActiveTab('simulation')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'simulation'
              ? 'bg-purple-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Play className="h-3 w-3" />
          Failsafe Boot Simulation
        </button>
      </div>

      {/* SECTION 1: OVERVIEW & CORE ATTRIBUTES */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-red-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500/20 font-mono text-sm font-black text-red-300 border border-red-500/40">
                  <LifeBuoy className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <span>EMERGENCY RECOVERY MODE ARCHITECTURE</span>
                    <span className="rounded bg-red-500/20 px-2 py-0.5 text-[10px] font-mono text-red-300 border border-red-500/40">
                      MINIMAL SERVICE FOOTPRINT
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Automated failsafe triggered whenever the standard micro-kernel cold boot fails sanity verification.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-red-950 border border-red-800/80 px-2.5 py-1 font-mono text-xs font-bold text-red-400 flex items-center gap-1">
                  <EyeOff className="h-3.5 w-3.5" /> HIDDEN IN NORMAL OPS
                </span>
                <span className="rounded-lg bg-emerald-950 border border-emerald-800/80 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> AUTO-EXIT ON RECOVERY
                </span>
              </div>
            </div>

            {/* 3 Pillars Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-red-400 uppercase">
                  <AlertTriangle className="h-4 w-4 text-red-400" />
                  <span>1. Automatic Anomaly Detection</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Monitors startup sequence stages 0 through 14. If memory allocation panics, registry parsing errors, or dependency deadlock occurs, normal boot is immediately halted.
                </p>
                <div className="text-[10px] font-mono text-emerald-400 pt-1 border-t border-slate-900">
                  TRIGGER: AUTOMATIC HARDWARE/KERNEL PANIC
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-indigo-400 uppercase">
                  <Layers className="h-4 w-4 text-indigo-400" />
                  <span>2. Minimal Safe Footprint</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Strips all Level 1 UI elements, Level 2 Installed Business Modules, and Level 3 End User endpoints. Mounts only the 11 essential diagnostics and repair tools.
                </p>
                <div className="text-[10px] font-mono text-indigo-400 pt-1 border-t border-slate-900">
                  SERVICES: EXACTLY 11 RECOVERY SUBSYSTEMS
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400 uppercase">
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                  <span>3. Autonomous Exit on Recovery</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Upon successful snapshot rollback, registry reconstruction, or database pool recovery, GVR-003 initiates a graceful warm reboot and restores standard normal operation.
                </p>
                <div className="text-[10px] font-mono text-emerald-400 pt-1 border-t border-slate-900">
                  POST-CONDITION: AUTOMATIC WARM REBOOT
                </div>
              </div>
            </div>
          </div>

          {/* Quick Action Bar for Emergency Recovery */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  Direct Emergency Execution Controls
                </h4>
                <p className="text-xs text-slate-400">
                  Authorized Owner Super Admin direct emergency actions.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleExecuteServiceAction('Safe Restart', 'Execute Graceful Warm Reboot')}
                  disabled={isProcessing}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/20 text-xs font-mono font-bold text-amber-300 hover:bg-amber-500/30 transition-all cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
                  Safe Restart
                </button>
                <button
                  onClick={() => handleExecuteServiceAction('Safe Shutdown', 'Perform Controlled Container Halt')}
                  disabled={isProcessing}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-500/40 bg-red-500/20 text-xs font-mono font-bold text-red-300 hover:bg-red-500/30 transition-all cursor-pointer"
                >
                  <PowerOff className="h-3.5 w-3.5" />
                  Safe Shutdown
                </button>
                <button
                  onClick={() => handleExecuteServiceAction('Self-Healing Engine', 'Trigger Self-Healing Sweep')}
                  disabled={isProcessing}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/20 text-xs font-mono font-bold text-cyan-300 hover:bg-cyan-500/30 transition-all cursor-pointer"
                >
                  <Zap className="h-3.5 w-3.5" />
                  Auto-Heal & Exit
                </button>
              </div>
            </div>

            {actionOutput && (
              <div className="rounded-xl bg-slate-950 p-3 border border-slate-800 text-xs font-mono text-cyan-300">
                {actionOutput}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 2: 11 RECOVERY SERVICES */}
      {(activeTab === 'overview' || activeTab === 'services') && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-indigo-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Wrench className="h-5 w-5 text-indigo-400" />
                  <span>11 RECOVERY SERVICES (MINIMAL SAFE FOOTPRINT)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  The only 11 services authorized to load during Emergency Recovery Mode.
                </p>
              </div>

              <span className="rounded-lg bg-indigo-950 border border-indigo-800/60 px-2.5 py-1 font-mono text-xs font-bold text-indigo-300">
                11 / 11 MINIMAL LOADED
              </span>
            </div>

            {/* Grid of 11 Services */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {recoveryServices.map((srv, idx) => {
                const IconComponent = srv.icon;
                return (
                  <div
                    key={srv.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 space-y-2.5 hover:border-indigo-500/50 transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                            <IconComponent className="h-4 w-4" />
                          </span>
                          <div>
                            <span className="text-xs font-bold text-slate-100 block">{srv.name}</span>
                            <span className="text-[10px] font-mono text-slate-400">{srv.id} • {srv.category}</span>
                          </div>
                        </div>
                        <span className="rounded bg-emerald-950 px-2 py-0.5 text-[9px] font-mono font-bold text-emerald-400 border border-emerald-800/40">
                          {srv.status}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                        {srv.desc}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-900 space-y-1.5">
                      <div className="text-[10px] font-mono font-semibold text-slate-400 uppercase">
                        Emergency Actions:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {srv.actions.map((act) => (
                          <button
                            key={act}
                            onClick={() => handleExecuteServiceAction(srv.name, act)}
                            disabled={isProcessing}
                            className="px-2 py-1 rounded bg-slate-900 hover:bg-indigo-950 hover:text-indigo-300 border border-slate-800 text-[10px] font-mono text-slate-300 transition-colors cursor-pointer"
                          >
                            {act}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: SECURITY REQUIREMENTS */}
      {(activeTab === 'overview' || activeTab === 'security') && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-amber-400" />
                <h3 className="text-base font-bold text-slate-100 uppercase tracking-wider font-mono">
                  SECURITY REQUIREMENTS OF GVR-003
                </h3>
              </div>
              <span className="rounded bg-amber-950 px-2.5 py-1 text-xs font-mono font-bold text-amber-300 border border-amber-800/40">
                STRICT ENFORCEMENT
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400 uppercase">
                  <UserCheck className="h-4 w-4 text-amber-400" />
                  <span>1. Owner Super Admin Only</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Access is strictly locked to verified Owner Super Admin credentials. Company Admins, Organization Admins, and standard users are completely barred.
                </p>
                <div className="text-[10px] font-mono text-emerald-400 pt-1 border-t border-slate-900">
                  IDENTITY: ROOT SUPER ADMIN ONLY
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-400 uppercase">
                  <Key className="h-4 w-4 text-cyan-400" />
                  <span>2. Multi-Factor Authentication</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Emergency Mode requires a secondary cryptographic challenge (FIDO2 Hardware Token, WebAuthn, or offline Recovery Key) before actions can be dispatched.
                </p>
                <div className="text-[10px] font-mono text-cyan-400 pt-1 border-t border-slate-900">
                  MFA STATUS: CRYPTOGRAPHICALLY ARMED
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-purple-400 uppercase">
                  <FileText className="h-4 w-4 text-purple-400" />
                  <span>3. Complete Audit Logging</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Every recovery action, diagnostic execution, and emergency mutation is cryptographically signed and streamed to an immutable append-only ledger.
                </p>
                <div className="text-[10px] font-mono text-purple-400 pt-1 border-t border-slate-900">
                  AUDIT: CONTINUOUS APPEND-ONLY LEDGER
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: GLOBAL RULES */}
      {(activeTab === 'overview' || activeTab === 'rules') && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-emerald-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-emerald-400" />
                <h3 className="text-base font-bold text-slate-100 uppercase tracking-wider font-mono">
                  GLOBAL INVARIANT RULES OF GVR-003
                </h3>
              </div>
              <span className="rounded bg-emerald-950 px-2.5 py-1 text-xs font-mono font-bold text-emerald-300 border border-emerald-800/40">
                PERMANENT INVARIANTS
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-red-400">
                  <EyeOff className="h-4 w-4" />
                  <span>RULE 1: OMISSION DURING NORMAL OPERATION</span>
                </div>
                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  "Recovery Mode shall never appear during normal operation."
                </p>
                <p className="text-[11px] text-slate-400">
                  Omitted entirely from standard navigation trees, admin sidebars, search indexes, and application sandboxes.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400">
                  <LogOut className="h-4 w-4" />
                  <span>RULE 2: AUTONOMOUS EXIT UPON RECOVERY</span>
                </div>
                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  "Recovery Mode shall automatically exit after successful platform recovery."
                </p>
                <p className="text-[11px] text-slate-400">
                  Once registry health, database consistency, and micro-kernel checks succeed, the platform cleanly reboots into normal mode.
                </p>
              </div>
            </div>

            {/* Permanent Status Badges Callout */}
            <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-300">ENFORCEMENT CODES:</span>
                <span className="rounded bg-red-950 px-2 py-0.5 text-red-300 border border-red-800/40">STATUS: PERMANENT</span>
                <span className="rounded bg-amber-950 px-2 py-0.5 text-amber-300 border border-amber-800/40">NON-DISABLEABLE</span>
                <span className="rounded bg-purple-950 px-2 py-0.5 text-purple-300 border border-purple-800/40">NON-REMOVABLE</span>
              </div>
              <span className="text-emerald-400 font-semibold">100% KERNEL BOUND</span>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: INTERACTIVE FAILSAFE BOOT SIMULATOR */}
      {(activeTab === 'simulation' || activeTab === 'overview') && (
        <div className="rounded-2xl border border-purple-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Terminal className="h-5 w-5 text-purple-400" />
                <span>GVR-003 FAILSAFE RECOVERY LOG & SIMULATOR</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Simulate platform startup failure, automatic GVR-003 emergency intercept, and autonomous exit after repair.
              </p>
            </div>

            <button
              onClick={handleSimulateFullRecoveryFlow}
              disabled={isProcessing}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-purple-600 hover:from-red-500 hover:to-purple-500 text-xs font-mono font-bold text-white shadow transition-all cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Simulate Boot Failure & Recovery</span>
            </button>
          </div>

          {/* Boot State Visual Indicator */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs font-mono">
            <div className={`p-2.5 rounded-lg border text-center transition-all ${
              simulatedBootState === 'NORMAL' ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-500'
            }`}>
              1. Normal Boot
            </div>
            <div className={`p-2.5 rounded-lg border text-center transition-all ${
              simulatedBootState === 'CRASH_DETECTED' ? 'bg-red-950/80 border-red-500 text-red-300 font-bold animate-pulse' : 'bg-slate-950 border-slate-800 text-slate-500'
            }`}>
              2. Startup Anomaly Intercept
            </div>
            <div className={`p-2.5 rounded-lg border text-center transition-all ${
              simulatedBootState === 'EMERGENCY_RECOVERY_ACTIVE' ? 'bg-amber-950/80 border-amber-500 text-amber-300 font-bold' : 'bg-slate-950 border-slate-800 text-slate-500'
            }`}>
              3. GVR-003 Minimal Mode
            </div>
            <div className={`p-2.5 rounded-lg border text-center transition-all ${
              simulatedBootState === 'RECOVERED' ? 'bg-cyan-950/80 border-cyan-500 text-cyan-300 font-bold' : 'bg-slate-950 border-slate-800 text-slate-500'
            }`}>
              4. Auto-Exit & Restored
            </div>
          </div>

          {/* Terminal Console Output */}
          <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 font-mono text-xs space-y-1 max-h-60 overflow-y-auto">
            <div className="text-slate-500 pb-1 border-b border-slate-900 flex items-center justify-between">
              <span>M2 EMERGENCY RECOVERY CONSOLE (/dev/m2_emergency_audit)</span>
              <span className="text-[10px] text-emerald-400">STREAM ACTIVE</span>
            </div>
            {recoveryLogs.map((log, i) => (
              <div key={i} className="text-slate-300 leading-tight">
                {log.includes('GVR-003') ? (
                  <span className="text-red-400 font-bold">{log}</span>
                ) : log.includes('SUCCESS') || log.includes('COMPLETE') ? (
                  <span className="text-emerald-400 font-bold">{log}</span>
                ) : log.includes('MFA') ? (
                  <span className="text-amber-400 font-semibold">{log}</span>
                ) : (
                  log
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
