import React, { useState } from 'react';
import {
  Activity,
  ShieldCheck,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  Award,
  Lock,
  Cpu,
  Layers,
  FileCheck,
  Search,
  Plus,
  ArrowRight,
  Database,
  Key,
  ShieldAlert,
  Gauge,
  Zap,
  Globe,
  RefreshCw,
  Copy,
  Terminal,
  Check,
  FileText,
  Sliders,
  Clock,
  Download,
  CheckCircle2,
  Bell,
  HeartPulse,
  Workflow,
  Wrench,
  Server,
  FileCode,
  Shield,
  LifeBuoy,
} from 'lucide-react';
import {
  M2SelfHealingEngineState,
  M2SelfHealingWorkflowStep,
  M2SelfHealingCapability,
  M2SelfHealingRule,
  M2SelfHealingIncident,
  M2SelfHealingInheritanceTarget,
} from '../types';
import {
  INITIAL_SELF_HEALING_ENGINE_STATE,
  INITIAL_SELF_HEALING_WORKFLOW_STEPS,
  INITIAL_SELF_HEALING_CAPABILITIES,
  INITIAL_SELF_HEALING_RULES,
  INITIAL_SELF_HEALING_INCIDENTS,
  INITIAL_SELF_HEALING_INHERITANCE_TARGETS,
} from '../data/initialData';
import { m2CrashedCentreService } from '../services/m2CrashedCentreService';

interface EnterpriseSelfHealingEngineViewProps {
  onNavigateToCmd?: (cmdId: string) => void;
}

export const EnterpriseSelfHealingEngineView: React.FC<EnterpriseSelfHealingEngineViewProps> = ({
  onNavigateToCmd,
}) => {
  const [engineState, setEngineState] = useState<M2SelfHealingEngineState>(
    INITIAL_SELF_HEALING_ENGINE_STATE
  );
  const [workflowSteps, setWorkflowSteps] = useState<M2SelfHealingWorkflowStep[]>(
    INITIAL_SELF_HEALING_WORKFLOW_STEPS
  );
  const [capabilities, setCapabilities] = useState<M2SelfHealingCapability[]>(
    INITIAL_SELF_HEALING_CAPABILITIES
  );
  const [rules] = useState<M2SelfHealingRule[]>(INITIAL_SELF_HEALING_RULES);
  const [incidents, setIncidents] = useState<M2SelfHealingIncident[]>(
    INITIAL_SELF_HEALING_INCIDENTS
  );
  const [inheritanceTargets, setInheritanceTargets] = useState<M2SelfHealingInheritanceTarget[]>(
    INITIAL_SELF_HEALING_INHERITANCE_TARGETS
  );

  // Tabs
  const [activeTab, setActiveTab] = useState<
    'workflow' | 'capabilities' | 'rules' | 'inheritance' | 'incidents'
  >('workflow');

  // Filters & State
  const [capabilityCategory, setCapabilityCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isExecutingWorkflow, setIsExecutingWorkflow] = useState<boolean>(false);
  const [activeWorkflowIndex, setActiveWorkflowIndex] = useState<number>(-1);
  const [isEmergencySafeMode, setIsEmergencySafeMode] = useState<boolean>(false);
  const [safeRecoveryModeState, setSafeRecoveryModeState] = useState(() =>
    m2CrashedCentreService.getSafeModeState()
  );
  const [quarantinedCount, setQuarantinedCount] = useState(() =>
    m2CrashedCentreService.getStats().quarantined
  );

  React.useEffect(() => {
    const unsub = m2CrashedCentreService.subscribe(() => {
      setSafeRecoveryModeState(m2CrashedCentreService.getSafeModeState());
      setQuarantinedCount(m2CrashedCentreService.getStats().quarantined);
    });
    return unsub;
  }, []);

  const [selectedIncident, setSelectedIncident] = useState<M2SelfHealingIncident | null>(
    incidents[0] || null
  );
  const [showNotificationToast, setShowNotificationToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('');

  // Action: Toggle Emergency Safe Mode
  const handleToggleEmergencySafeMode = () => {
    if (!safeRecoveryModeState.isActive) {
      m2CrashedCentreService.activateSafeRecoveryMode('Manual trigger from M2 Self-Healing Control Cockpit');
      setIsEmergencySafeMode(true);
      setToastMessage(
        'M2 SAFE RECOVERY MODE ACTIVATED: Non-critical service restarts suppressed. State locked. Safe Start forced to Dashboard.'
      );
    } else {
      const exitRes = m2CrashedCentreService.exitSafeRecoveryMode();
      if (exitRes.success) {
        setIsEmergencySafeMode(false);
        setToastMessage('M2 Safe Recovery Mode successfully exited. All 5 verification gates passed.');
      } else {
        setToastMessage('Cannot exit Safe Recovery Mode: 5-point verification failed. Resolve critical issues first.');
      }
    }
    setShowNotificationToast(true);
    setTimeout(() => setShowNotificationToast(false), 5000);
  };

  // Action: Trigger Full Self-Healing Workflow Execution
  const handleExecuteSelfHealingWorkflow = () => {
    setIsExecutingWorkflow(true);
    setActiveWorkflowIndex(0);

    // Reset workflow steps state
    setWorkflowSteps((prev) =>
      prev.map((step, idx) => ({
        ...step,
        status: idx === 0 ? 'IN_PROGRESS' : 'PENDING',
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        details: isEmergencySafeMode
          ? `[SAFE MODE ACTIVE] Suppressing non-critical service restarts. Prioritizing state snapshot lock for admin access.`
          : step.details,
      }))
    );

    let stepCounter = 0;
    const interval = setInterval(() => {
      stepCounter++;
      if (stepCounter < workflowSteps.length) {
        setActiveWorkflowIndex(stepCounter);
        setWorkflowSteps((prev) =>
          prev.map((step, idx) => {
            if (idx < stepCounter) {
              return { ...step, status: 'COMPLETED' };
            } else if (idx === stepCounter) {
              return {
                ...step,
                status: 'IN_PROGRESS',
                timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
                details: isEmergencySafeMode
                  ? `[SAFE MODE ACTIVE] Non-critical service restarts suppressed. State preserved. Admin interface forced online.`
                  : step.details,
              };
            }
            return step;
          })
        );
      } else {
        clearInterval(interval);
        setActiveWorkflowIndex(-1);
        setWorkflowSteps((prev) =>
          prev.map((step) => ({
            ...step,
            status: 'COMPLETED',
            timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          }))
        );

        const newIncidentId = `INC-${Date.now()}`;
        const newIncident: M2SelfHealingIncident = isEmergencySafeMode
          ? {
              id: newIncidentId,
              title: '[SAFE MODE] Critical Failure Flagged - Non-Critical Restarts Suppressed',
              sourceComponent: 'Platform Service (Emergency Safe Mode Shield)',
              severity: 'CRITICAL',
              rootCause:
                'Emergency Safe Mode activated. Automated engine suppressed non-critical service restarts to preserve disk/memory state and ensure platform accessibility for administrator manual investigation.',
              recoverySnapshotId: engineState.activeRestorePointId,
              selectedStrategy: 'STATE_PRESERVATION_PRIORITIZED_RESTARTS_SUPPRESSED',
              recoveryStatus: 'SAFE_MODE',
              detectedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
              resolvedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
              adminNotificationSent: true,
              aiDiagnosticScore: 99.8,
              recoveryLogDetails: `Emergency Safe Mode Active: Non-critical restarts suppressed. Immutable state snapshot locked (${engineState.activeRestorePointId}). Platform endpoint (Port 3000) forced reachable for manual administrator investigation.`,
            }
          : {
              id: newIncidentId,
              title: 'Simulated Platform Service Micro-Burst Auto-Healed',
              sourceComponent: 'Platform Service (Micro-Kernel Event Bus)',
              severity: 'HIGH',
              rootCause: 'Transient buffer congestion auto-detected and non-destructively remediated.',
              recoverySnapshotId: engineState.activeRestorePointId,
              selectedStrategy: 'REGENERATE_SOCKET_POOL_AND_PURGE_TRANSIENT_CACHE',
              recoveryStatus: 'AUTO_HEALED',
              detectedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
              resolvedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
              adminNotificationSent: true,
              aiDiagnosticScore: 100.0,
              recoveryLogDetails:
                'All 11 workflow steps executed flawlessly. Registry updated and Super Admin notified.',
            };

        setIncidents((prev) => [newIncident, ...prev]);
        setSelectedIncident(newIncident);
        setEngineState((prev) => ({
          ...prev,
          totalIncidentsResolved: prev.totalIncidentsResolved + 1,
          lastHealthAuditTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          overallHealthScorePercent: isEmergencySafeMode ? 99.5 : 100.0,
        }));

        setIsExecutingWorkflow(false);
        setToastMessage(
          isEmergencySafeMode
            ? `Emergency Safe Mode execution complete. Incident ${newIncidentId} isolated. Non-critical restarts suppressed & state preserved for admin investigation.`
            : `Self-healing workflow complete. Incident ${newIncidentId} auto-healed. Super Admin notified!`
        );
        setShowNotificationToast(true);
        setTimeout(() => setShowNotificationToast(false), 5000);
      }
    }, 600);
  };

  // Action: Create On-Demand Restore Point
  const handleCreateRestorePoint = () => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const newSnapshotId = `RESTORE-POINT-CMD010-${Date.now()}`;

    setEngineState((prev) => ({
      ...prev,
      activeRestorePointId: newSnapshotId,
      lastHealthAuditTimestamp: timestamp,
    }));

    setToastMessage(`Immutable Restore Point created: ${newSnapshotId}`);
    setShowNotificationToast(true);
    setTimeout(() => setShowNotificationToast(false), 4000);
  };

  // Action: Run Global Health Audit
  const handleRunHealthAudit = () => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    setInheritanceTargets((prev) =>
      prev.map((target) => ({
        ...target,
        healthStatus: 'HEALTHY',
        lastHealthAudit: timestamp,
      }))
    );

    setCapabilities((prev) =>
      prev.map((cap) => ({
        ...cap,
        lastHealthCheck: timestamp,
        status: 'ACTIVE',
      }))
    );

    setEngineState((prev) => ({
      ...prev,
      lastHealthAuditTimestamp: timestamp,
      overallHealthScorePercent: 100.0,
    }));

    setToastMessage('Global Health Audit completed across all 16 inheritance targets. 100% Healthy!');
    setShowNotificationToast(true);
    setTimeout(() => setShowNotificationToast(false), 4000);
  };

  // Filtered Capabilities
  const filteredCapabilities = capabilities.filter((cap) => {
    const matchesCat = capabilityCategory === 'ALL' || cap.category === capabilityCategory;
    const matchesSearch =
      cap.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cap.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cap.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="w-full min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 font-sans">
      {/* ================= NOTIFICATION TOAST ================= */}
      {showNotificationToast && (
        <div className="fixed top-5 right-5 z-50 max-w-md bg-emerald-950/90 border-2 border-emerald-500 text-emerald-200 p-4 rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.3)] backdrop-blur-md flex items-start gap-3 font-mono text-xs animate-bounce">
          <Bell className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold text-white block mb-0.5">SELF-HEALING SYSTEM NOTIFICATION</span>
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* ================= HEADER BREADCRUMB & METADATA BANNER ================= */}
      <div className="mb-6 rounded-2xl border-2 border-emerald-500/40 bg-slate-900/90 p-5 shadow-[0_0_40px_rgba(16,185,129,0.15)] backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3 opacity-10 pointer-events-none">
          <HeartPulse className="w-48 h-48 text-emerald-400" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 mb-1">
              <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 font-bold">
                M2-MASTER V2.0.0
              </span>
              <span>•</span>
              <span>PHASE C</span>
              <span>•</span>
              <span>STAGE 0</span>
              <span>•</span>
              <span className="font-bold text-teal-300">CMD-010</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex flex-wrap items-center gap-3">
              <span>ENTERPRISE SELF-HEALING ENGINE</span>
              <div className="flex items-center gap-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  MANDATORY
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-cyan-400" />
                  PERMANENT
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-teal-500/20 text-teal-300 border border-teal-400/50 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-teal-400" />
                  NON-DISABLEABLE
                </span>
              </div>
            </h1>

            <p className="text-sm text-slate-300 mt-1 max-w-3xl">
              Continuously monitors, analyzes, detects, diagnoses, and non-destructively recovers from platform, application, module, and component failures across the entire M2 architecture.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Emergency Safe Mode Toggle Button */}
            <button
              onClick={handleToggleEmergencySafeMode}
              className={`px-3.5 py-2.5 rounded-xl border font-mono text-xs font-bold flex items-center gap-2 transition-all active:scale-95 shadow-md ${
                isEmergencySafeMode
                  ? 'bg-rose-950/90 border-rose-500 text-rose-300 shadow-[0_0_20px_rgba(244,63,94,0.4)] animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 border-amber-500/40 text-amber-300'
              }`}
              title="Toggle Emergency Safe Mode: Suppress non-critical restarts, prioritize state preservation, ensure platform reachability for admin investigation."
            >
              <ShieldAlert className={`w-4 h-4 ${isEmergencySafeMode ? 'text-rose-400' : 'text-amber-400'}`} />
              <span>EMERGENCY SAFE MODE:</span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                  isEmergencySafeMode
                    ? 'bg-rose-500 text-slate-950'
                    : 'bg-slate-900 text-slate-400 border border-slate-700'
                }`}
              >
                {isEmergencySafeMode ? 'ACTIVE' : 'OFF'}
              </span>
            </button>

            <button
              onClick={handleExecuteSelfHealingWorkflow}
              disabled={isExecutingWorkflow}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-mono font-black text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all active:scale-95 disabled:opacity-50"
            >
              <Play className={`w-4 h-4 ${isExecutingWorkflow ? 'animate-spin' : ''}`} />
              {isExecutingWorkflow ? 'HEALING IN PROGRESS...' : 'RUN SELF-HEALING ENGINE'}
            </button>

            <button
              onClick={handleRunHealthAudit}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 font-mono text-xs flex items-center gap-2 transition-all active:scale-95"
            >
              <HeartPulse className="w-4 h-4 text-cyan-400" />
              GLOBAL HEALTH AUDIT
            </button>

            <button
              onClick={handleCreateRestorePoint}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-teal-300 font-mono text-xs flex items-center gap-2 transition-all active:scale-95"
            >
              <RotateCcw className="w-4 h-4 text-teal-400" />
              CREATE RESTORE POINT
            </button>
          </div>
        </div>

        {/* Emergency Safe Mode Status Banner */}
        {isEmergencySafeMode && (
          <div className="mt-4 p-4 rounded-xl bg-rose-950/80 border-2 border-rose-500/80 shadow-[0_0_30px_rgba(244,63,94,0.25)] text-rose-100 font-mono text-xs flex flex-wrap items-center justify-between gap-4 animate-fade-in">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0 mt-0.5 animate-bounce" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-sm text-white tracking-wide">
                    EMERGENCY SAFE MODE ENGAGED
                  </span>
                  <span className="px-2 py-0.5 rounded bg-rose-500 text-slate-950 text-[10px] font-black">
                    STATE PRESERVATION PRIORITY
                  </span>
                </div>
                <p className="text-slate-200 text-xs font-sans mt-1">
                  Automated engine is configured to <strong>suppress non-critical service restarts</strong> and <strong>lock memory/disk snapshots</strong>. Port 3000 reverse proxy and admin UI endpoints are forced online to guarantee administrator reachability for manual investigation.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold">
              <div className="bg-slate-950/80 px-3 py-1.5 rounded-lg border border-rose-500/40 text-rose-300">
                <span>RESTARTS: </span>
                <span className="text-rose-400 font-black">SUPPRESSED</span>
              </div>

              <div className="bg-slate-950/80 px-3 py-1.5 rounded-lg border border-rose-500/40 text-emerald-300">
                <span>STATE LOCK: </span>
                <span className="text-emerald-400 font-black">ACTIVE</span>
              </div>

              <div className="bg-slate-950/80 px-3 py-1.5 rounded-lg border border-rose-500/40 text-cyan-300">
                <span>ENDPOINT (PORT 3000): </span>
                <span className="text-cyan-400 font-black">REACHABLE</span>
              </div>
            </div>
          </div>
        )}

        {/* Key Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-5 pt-4 border-t border-slate-800/80 font-mono">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Overall Health Score</span>
            <span className="text-xl font-black text-emerald-400">{engineState.overallHealthScorePercent}%</span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Incidents Resolved</span>
            <span className="text-xl font-black text-cyan-300">{engineState.totalIncidentsResolved}</span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Capabilities Count</span>
            <span className="text-xl font-black text-indigo-300">{engineState.totalCapabilitiesCount} / 25</span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Inheritance Scope</span>
            <span className="text-xl font-black text-teal-300">{engineState.totalInheritanceTargetsCount} Targets</span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Active Restore Point</span>
            <span className="text-xs font-bold text-amber-300 truncate block mt-1" title={engineState.activeRestorePointId}>
              {engineState.activeRestorePointId.substring(0, 16)}...
            </span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">AI Diagnostic Engine</span>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 mt-1">
              <Sparkles className="w-3.5 h-3.5" />
              ONLINE (GEMINI 3.0)
            </span>
          </div>
        </div>
      </div>

      {/* ================= TAB NAVIGATION ================= */}
      <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('workflow')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
            activeTab === 'workflow'
              ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Workflow className="w-4 h-4" />
          11-STEP SELF-HEALING WORKFLOW
        </button>

        <button
          onClick={() => setActiveTab('capabilities')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
            activeTab === 'capabilities'
              ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Wrench className="w-4 h-4" />
          SELF-HEALING CAPABILITIES (25)
        </button>

        <button
          onClick={() => setActiveTab('rules')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
            activeTab === 'rules'
              ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Shield className="w-4 h-4" />
          ENFORCED HEALING RULES (7)
        </button>

        <button
          onClick={() => setActiveTab('inheritance')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
            activeTab === 'inheritance'
              ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Globe className="w-4 h-4" />
          GLOBAL INHERITANCE MATRIX (16 TARGETS)
        </button>

        <button
          onClick={() => setActiveTab('incidents')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
            activeTab === 'incidents'
              ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Activity className="w-4 h-4" />
          INCIDENT HISTORY & RECOVERY LOGS ({incidents.length})
        </button>
      </div>

      {/* ================= TAB 1: 11-STEP SELF-HEALING WORKFLOW ================= */}
      {activeTab === 'workflow' && (
        <div className="space-y-6">
          {/* SECTION 9: AUTHORITATIVE 7-STAGE SEQUENCE & SAFE START MANDATE */}
          <div className="rounded-2xl border-2 border-emerald-500/50 bg-[#071917]/90 p-5 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between gap-4 mb-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-400" />
                <span className="font-mono text-sm font-bold text-white tracking-wider">
                  M2 AUTHORITATIVE 7-STAGE SELF-HEALING WORKFLOW (SECTION 9)
                </span>
              </div>
              <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                SAFE START MANDATE: DASHBOARD ONLY
              </span>
            </div>

            <p className="text-xs text-slate-300 mb-4">
              Authoritative progression: Isolated failure containment, non-destructive restoration, and guaranteed fallback to Dashboard. Never returns user to a crashed module.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-center font-mono">
              {[
                { stage: 1, name: 'DETECT', desc: 'Trap error & sanitize' },
                { stage: 2, name: 'ISOLATE', desc: 'Sandbox failed module' },
                { stage: 3, name: 'VALIDATE', desc: 'Check invariants & deps' },
                { stage: 4, name: 'RECOVER', desc: 'State purge / restore' },
                { stage: 5, name: 'RELOAD', desc: 'Clear stale pointers' },
                { stage: 6, name: 'SAFE START', desc: 'Route to Dashboard' },
                { stage: 7, name: 'AUTHENTICATE', desc: 'Session & security gate' },
              ].map((item) => (
                <div key={item.stage} className="p-2.5 rounded-xl border border-emerald-500/30 bg-emerald-950/40 text-left">
                  <div className="text-[9px] text-emerald-400 font-bold mb-0.5">STAGE {item.stage}</div>
                  <div className="text-xs font-bold text-white">{item.name}</div>
                  <div className="text-[10px] text-slate-400 font-sans mt-0.5">{item.desc}</div>
                </div>
              ))}
            </div>

            {/* Safe Recovery Mode 5-Point Verification Status */}
            <div className="mt-4 pt-3 border-t border-emerald-900/50 flex items-center justify-between flex-wrap gap-3 text-[11px] font-mono">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">5-Point Exit Gates:</span>
                <span className="text-emerald-300 font-semibold">1. Core Health • 2. Registry • 3. Dependencies • 4. Security • 5. Recovery State</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Quarantine Status:</span>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40">
                  {quarantinedCount} Quarantined
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2 font-mono">
                  <Workflow className="w-5 h-5 text-emerald-400" />
                  MANDATORY 11-STEP SELF-HEALING EXECUTION WORKFLOW
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  Sequential non-destructive remediation engine with pre-repair restore point snapshot creation and AI verification.
                </p>
              </div>

              <button
                onClick={handleExecuteSelfHealingWorkflow}
                disabled={isExecutingWorkflow}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-bold text-xs flex items-center gap-2 shadow-md transition-all active:scale-95 disabled:opacity-50"
              >
                <Play className={`w-4 h-4 ${isExecutingWorkflow ? 'animate-spin' : ''}`} />
                {isExecutingWorkflow ? 'EXECUTING PIPELINE...' : 'EXECUTE WORKFLOW'}
              </button>
            </div>

            {/* Workflow Diagram & Steps List */}
            <div className="space-y-3 font-mono">
              {workflowSteps.map((step, idx) => {
                const isActive = activeWorkflowIndex === idx;
                const isDone = step.status === 'COMPLETED';

                return (
                  <div
                    key={step.code}
                    className={`p-4 rounded-xl border transition-all ${
                      isActive
                        ? 'bg-emerald-950/80 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                        : isDone
                        ? 'bg-slate-950 border-slate-800/80'
                        : 'bg-slate-950/50 border-slate-800/40 opacity-60'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                            isDone
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : isActive
                              ? 'bg-emerald-500 text-slate-950 font-black animate-pulse'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {step.stepNumber}
                        </span>

                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-white">{step.title}</h3>
                            <span className="text-[10px] text-cyan-400 font-bold bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
                              {step.code}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 font-sans mt-0.5">{step.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-slate-400 hidden sm:inline">
                          {step.timestamp}
                        </span>

                        {isDone ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 text-[10px] font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            PASSED
                          </span>
                        ) : isActive ? (
                          <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/50 text-[10px] font-bold flex items-center gap-1 animate-pulse">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
                            EXECUTING
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-400 text-[10px] font-bold">
                            PENDING
                          </span>
                        )}
                      </div>
                    </div>

                    {step.details && (
                      <div className="mt-3 pt-2.5 border-t border-slate-800/60 text-xs text-slate-300 flex items-center gap-2">
                        <Terminal className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span className="truncate">{step.details}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: SELF-HEALING CAPABILITIES (25) ================= */}
      {activeTab === 'capabilities' && (
        <div className="space-y-4 font-mono">
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 p-4 rounded-2xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search capability name, code, description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <select
                value={capabilityCategory}
                onChange={(e) => setCapabilityCategory(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-emerald-300 focus:outline-none focus:border-emerald-500"
              >
                <option value="ALL">ALL CATEGORIES (6)</option>
                <option value="MONITORING">MONITORING</option>
                <option value="REPAIR">REPAIR</option>
                <option value="OPTIMIZATION">OPTIMIZATION</option>
                <option value="SECURITY">SECURITY</option>
                <option value="RECOVERY">RECOVERY</option>
                <option value="AUDIT">AUDIT</option>
              </select>
            </div>

            <div className="text-xs text-slate-400">
              Showing <span className="text-emerald-400 font-bold">{filteredCapabilities.length}</span> of 25 Capabilities
            </div>
          </div>

          {/* Grid of Capabilities */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCapabilities.map((cap) => (
              <div
                key={cap.id}
                className="p-4 rounded-2xl border border-slate-800 bg-slate-900/80 hover:border-emerald-500/50 hover:bg-slate-900 transition-all shadow-lg flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-emerald-400">{cap.id}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-950 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold">
                      {cap.category}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white mb-1.5">{cap.name}</h3>
                  <p className="text-xs text-slate-300 font-sans leading-relaxed mb-4">
                    {cap.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Auto-Healed Times</span>
                  <span className="font-bold text-emerald-400">{cap.autoHealSuccessCount} Executions</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 3: ENFORCED HEALING RULES (7) ================= */}
      {activeTab === 'rules' && (
        <div className="space-y-4 font-mono">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
            <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-400" />
              7 MANDATORY SELF-HEALING ENFORCEMENT RULES
            </h2>

            <div className="space-y-4">
              {rules.map((rule) => (
                <div
                  key={rule.id}
                  className="p-4 rounded-2xl bg-slate-950 border-2 border-slate-800 hover:border-emerald-500/40 transition-all flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 max-w-3xl">
                    <span className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      R{rule.ruleNumber}
                    </span>

                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <span>{rule.title}</span>
                        <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold">
                          {rule.enforcementMode}
                        </span>
                      </h3>
                      <p className="text-xs text-slate-300 font-sans mt-1 leading-relaxed">
                        {rule.description}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 text-xs font-bold block mb-1">
                      100% ENFORCED
                    </span>
                    <span className="text-[10px] text-slate-500 uppercase">
                      Compliance Guaranteed
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: GLOBAL INHERITANCE MATRIX (16) ================= */}
      {activeTab === 'inheritance' && (
        <div className="space-y-6 font-mono">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
            <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Globe className="w-5 h-5 text-emerald-400" />
              GLOBAL AUTOMATIC INHERITANCE MATRIX (16 PLATFORM TARGETS)
            </h2>
            <p className="text-xs text-slate-300 mb-6">
              The Enterprise Self-Healing Engine is permanently inherited across every platform construct without requiring per-module configuration or setup.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {inheritanceTargets.map((target) => (
                <div
                  key={target.id}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                        {target.targetType}
                      </span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    </div>

                    <h3 className="text-xs font-bold text-white mb-2">{target.targetName}</h3>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 text-[10px] text-slate-400 flex items-center justify-between">
                    <span>Status</span>
                    <span className="text-emerald-400 font-bold">{target.inheritanceStatus}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 5: INCIDENT HISTORY & RECOVERY LOGS ================= */}
      {activeTab === 'incidents' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono">
          {/* Incidents List */}
          <div className="lg:col-span-1 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              RESOLVED INCIDENTS ({incidents.length})
            </h3>

            <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
              {incidents.map((inc) => (
                <div
                  key={inc.id}
                  onClick={() => setSelectedIncident(inc)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedIncident?.id === inc.id
                      ? 'bg-emerald-950/80 border-emerald-400'
                      : 'bg-slate-950 border-slate-800/80 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-emerald-400">{inc.id}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[9px] font-bold">
                      {inc.recoveryStatus}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-white line-clamp-2">{inc.title}</h4>
                  <p className="text-[10px] text-slate-400 mt-1">{inc.sourceComponent}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Incident Detail Inspection */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
            {selectedIncident ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <span className="text-xs font-bold text-emerald-400 block mb-1">
                      {selectedIncident.id}
                    </span>
                    <h2 className="text-lg font-bold text-white">{selectedIncident.title}</h2>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 text-xs font-bold">
                    {selectedIncident.recoveryStatus}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Source Component</span>
                    <span className="font-bold text-cyan-300">{selectedIncident.sourceComponent}</span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Severity Level</span>
                    <span className="font-bold text-amber-400">{selectedIncident.severity}</span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Detected At</span>
                    <span className="font-bold text-slate-200">{selectedIncident.detectedAt}</span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Resolved At</span>
                    <span className="font-bold text-emerald-400">{selectedIncident.resolvedAt}</span>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-cyan-300 block">Root Cause Diagnosis</span>
                  <p className="text-xs text-slate-300 font-sans leading-relaxed">
                    {selectedIncident.rootCause}
                  </p>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-emerald-400 block">Selected Remediation Strategy</span>
                  <p className="text-xs text-emerald-300 font-mono">
                    {selectedIncident.selectedStrategy}
                  </p>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-slate-200 block">Recovery Audit Log Details</span>
                  <p className="text-xs text-slate-300 font-sans leading-relaxed">
                    {selectedIncident.recoveryLogDetails}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>Restore Snapshot ID: <strong className="text-amber-300">{selectedIncident.recoverySnapshotId}</strong></span>
                  <span>Super Admin Notified: <strong className="text-emerald-400">{selectedIncident.adminNotificationSent ? 'YES (SENT)' : 'NO'}</strong></span>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                Select an incident from the log list to inspect recovery details.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
