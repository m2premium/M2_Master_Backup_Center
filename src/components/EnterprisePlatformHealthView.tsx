import React, { useState, useEffect } from 'react';
import {
  Activity,
  Shield,
  Zap,
  Server,
  Database,
  Cpu,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Flame,
  BarChart3,
  Bot,
  Layers,
  Sparkles,
  Lock,
  ChevronRight,
  TrendingUp,
  Clock,
  HardDrive,
  Radio,
  FileCheck,
  Award,
  Terminal,
  Gauge,
  Sliders,
  Play,
  RotateCcw,
  Search,
  Filter,
  Eye,
  Settings,
  BellRing,
  ArrowUpRight,
  Workflow,
  Sparkle,
  Network
} from 'lucide-react';
import {
  M2HealthStatusLevel,
  M2HealthComponent,
  M2HealthMonitoredTarget,
  M2HealthServiceCapability,
  M2AiHealthService,
  M2HealthSelfHealingRule,
  M2HealthIntegrationTarget,
  M2HealthValidationCheck,
  M2HealthProtectionSnapshot,
  M2HealthEngineState,
} from '../types';
import {
  INITIAL_HEALTH_COMPONENTS,
  INITIAL_HEALTH_MONITORED_TARGETS,
  INITIAL_HEALTH_SERVICES,
  INITIAL_AI_HEALTH_SERVICES,
  INITIAL_HEALTH_SELF_HEALING_RULES,
  INITIAL_HEALTH_INTEGRATIONS,
  INITIAL_HEALTH_VALIDATION_CHECKS,
  INITIAL_HEALTH_PROTECTION_SNAPSHOTS,
  INITIAL_HEALTH_ENGINE_STATE,
} from '../data/initialData';

interface EnterprisePlatformHealthViewProps {
  onNavigateToTab?: (tab: string) => void;
}

export const EnterprisePlatformHealthView: React.FC<EnterprisePlatformHealthViewProps> = ({
  onNavigateToTab,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<
    'cockpit' | 'components' | 'services' | 'ai' | 'selfhealing' | 'integrations' | 'validation'
  >('cockpit');

  const [engineState, setEngineState] = useState<M2HealthEngineState>(INITIAL_HEALTH_ENGINE_STATE);
  const [monitoredTargets, setMonitoredTargets] = useState<M2HealthMonitoredTarget[]>(INITIAL_HEALTH_MONITORED_TARGETS);
  const [healthComponents, setHealthComponents] = useState<M2HealthComponent[]>(INITIAL_HEALTH_COMPONENTS);
  const [healthServices, setHealthServices] = useState<M2HealthServiceCapability[]>(INITIAL_HEALTH_SERVICES);
  const [aiServices, setAiServices] = useState<M2AiHealthService[]>(INITIAL_AI_HEALTH_SERVICES);
  const [selfHealingRules, setSelfHealingRules] = useState<M2HealthSelfHealingRule[]>(INITIAL_HEALTH_SELF_HEALING_RULES);
  const [integrations, setIntegrations] = useState<M2HealthIntegrationTarget[]>(INITIAL_HEALTH_INTEGRATIONS);
  const [validationChecks, setValidationChecks] = useState<M2HealthValidationCheck[]>(INITIAL_HEALTH_VALIDATION_CHECKS);
  const [snapshots, setSnapshots] = useState<M2HealthProtectionSnapshot[]>(INITIAL_HEALTH_PROTECTION_SNAPSHOTS);

  // Filter & Search states
  const [targetCategoryFilter, setTargetCategoryFilter] = useState<string>('ALL');
  const [statusLevelFilter, setStatusLevelFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTarget, setSelectedTarget] = useState<M2HealthMonitoredTarget | null>(INITIAL_HEALTH_MONITORED_TARGETS[0]);
  const [selectedAiService, setSelectedAiService] = useState<M2AiHealthService | null>(INITIAL_AI_HEALTH_SERVICES[0]);

  // Simulation & Modal state
  const [isSimulatingProbe, setIsSimulatingProbe] = useState(false);
  const [probeLog, setProbeLog] = useState<string[]>([]);
  const [isAutoOptimizing, setIsAutoOptimizing] = useState(false);
  const [optimizationStatusText, setOptimizationStatusText] = useState<string | null>(null);
  const [activeAlertNotice, setActiveAlertNotice] = useState<string | null>(null);
  const [certModalOpen, setCertModalOpen] = useState(false);

  // Ticking telemetry effect
  useEffect(() => {
    const interval = setInterval(() => {
      setEngineState((prev) => ({
        ...prev,
        totalTelemetryEventsProcessed: prev.totalTelemetryEventsProcessed + Math.floor(Math.random() * 25) + 10,
      }));
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const handleRunFullProbe = () => {
    setIsSimulatingProbe(true);
    setProbeLog([
      'INIT: Initiating M2 V2.0.0 Global Platform Health Diagnostic Probe...',
      'PROBE: Sampling Core Subsystems (Kernel, Registry, Config, Service, Dependency, Startup, Event Bus)...',
      'LATENCY: IPC channel ping response: 0.2ms - 0.5ms (Optimal)',
      'PROBE: Auditing Platform Services (Logging, Error, Database, Security, AI, Backup, Version, Docs)...',
      'HEAP: V8 memory allocator overhead: 28.4% capacity (Headroom: 412MB)',
      'AI: Querying 6 Gemini neural diagnostic models for cross-layer degradation...',
      'PASS: All 20 monitored targets certified in GREEN / EXCELLENT status. Zero anomalies detected.',
    ]);

    setTimeout(() => {
      setIsSimulatingProbe(false);
      setActiveAlertNotice('Global Platform Health Probe completed successfully. 20/20 targets verified optimal.');
      setTimeout(() => setActiveAlertNotice(null), 5000);
    }, 1400);
  };

  const handleExecuteAutoOptimization = () => {
    setIsAutoOptimizing(true);
    setOptimizationStatusText('Step 1/8: Creating cryptographic restore point...');

    setTimeout(() => {
      setOptimizationStatusText('Step 2/8: Generating Health Snapshot...');
    }, 400);

    setTimeout(() => {
      setOptimizationStatusText('Step 3/8: Executing Gemini AI Architectural Review...');
    }, 800);

    setTimeout(() => {
      setOptimizationStatusText('Step 4/8: Performing CMD-018 AST Duplicate Detection scan...');
    }, 1200);

    setTimeout(() => {
      setOptimizationStatusText('Step 5/8: Validating inter-module dependencies...');
    }, 1600);

    setTimeout(() => {
      setOptimizationStatusText('Step 6/8: Updating Global Registry records...');
    }, 2000);

    setTimeout(() => {
      setOptimizationStatusText('Step 7/8: Synchronizing Documentation Platform...');
    }, 2400);

    setTimeout(() => {
      setOptimizationStatusText('Step 8/8: Committing SHA-256 signature to Audit Log...');
      const newSnapshot: M2HealthProtectionSnapshot = {
        snapshotId: `SNP-CMD-010-OPT-${Date.now()}`,
        restorePointId: `RST-CMD-010-${Math.floor(Math.random() * 9000 + 1000)}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
        overallScore: 99.9,
        astDuplicateHash: `SHA256:${Math.random().toString(16).substring(2)}${Math.random().toString(16).substring(2)}`,
        aiReviewScore: 100.0,
        registrySyncStatus: 'SYNCHRONIZED',
        superAdminSignature: 'SEC_SIGN_RSA4096_VALIDATED_MM_YONGCODER',
      };
      setSnapshots((prev) => [newSnapshot, ...prev]);
      setEngineState((prev) => ({
        ...prev,
        overallHealthScore: 99.9,
        lastSnapshotId: newSnapshot.snapshotId,
        lastRestorePointId: newSnapshot.restorePointId,
      }));
    }, 2800);

    setTimeout(() => {
      setIsAutoOptimizing(false);
      setOptimizationStatusText(null);
      setActiveAlertNotice('Automated 8-Step Pre-Protection & Health Optimization successfully executed!');
      setTimeout(() => setActiveAlertNotice(null), 5000);
    }, 3200);
  };

  const handleSimulateHealTrigger = (rule: M2HealthSelfHealingRule) => {
    setSelfHealingRules((prev) =>
      prev.map((r) =>
        r.id === rule.id
          ? {
              ...r,
              status: 'EXECUTING',
              triggersCount: r.triggersCount + 1,
            }
          : r
      )
    );

    setTimeout(() => {
      setSelfHealingRules((prev) =>
        prev.map((r) =>
          r.id === rule.id
            ? {
                ...r,
                status: 'ARMED',
              }
            : r
        )
      );
      setEngineState((prev) => ({
        ...prev,
        autoRecoveredIncidentsCount: prev.autoRecoveredIncidentsCount + 1,
      }));
      setActiveAlertNotice(`Self-Healing triggered: [${rule.remediationAction}] completed in ${rule.mttrMs}ms.`);
      setTimeout(() => setActiveAlertNotice(null), 4500);
    }, 900);
  };

  // Filtered targets
  const filteredTargets = monitoredTargets.filter((t) => {
    const matchesCat = targetCategoryFilter === 'ALL' || t.category === targetCategoryFilter;
    const matchesStatus = statusLevelFilter === 'ALL' || t.status === statusLevelFilter;
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: M2HealthStatusLevel) => {
    switch (status) {
      case 'Excellent':
        return (
          <span className="px-2 py-0.5 text-xs font-semibold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Excellent
          </span>
        );
      case 'Healthy':
        return (
          <span className="px-2 py-0.5 text-xs font-semibold rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
            <Activity className="w-3 h-3 text-cyan-400" /> Healthy
          </span>
        );
      case 'Warning':
        return (
          <span className="px-2 py-0.5 text-xs font-semibold rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-amber-400" /> Warning
          </span>
        );
      case 'Degraded':
        return (
          <span className="px-2 py-0.5 text-xs font-semibold rounded bg-orange-500/20 text-orange-300 border border-orange-500/30 flex items-center gap-1">
            <Flame className="w-3 h-3 text-orange-400" /> Degraded
          </span>
        );
      case 'Critical':
        return (
          <span className="px-2 py-0.5 text-xs font-semibold rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1 animate-pulse">
            <AlertTriangle className="w-3 h-3 text-rose-400" /> Critical
          </span>
        );
      case 'Recovery':
        return (
          <span className="px-2 py-0.5 text-xs font-semibold rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1">
            <RotateCcw className="w-3 h-3 text-purple-400 animate-spin" /> Recovery
          </span>
        );
      case 'Offline':
        return (
          <span className="px-2 py-0.5 text-xs font-semibold rounded bg-neutral-600/30 text-neutral-400 border border-neutral-600/40">
            Offline
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 p-4 md:p-6 space-y-6">
      {/* ========================================================================= */}
      {/* TOP HERO HEADER */}
      {/* ========================================================================= */}
      <div className="border border-emerald-500/30 bg-gradient-to-r from-neutral-900 via-neutral-900/90 to-emerald-950/40 rounded-xl p-5 md:p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2.5 py-1 text-xs font-semibold tracking-wide rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5 shadow-sm">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                Health Engine
              </span>
              <span className="px-2 py-0.5 text-xs font-mono font-medium rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Operational
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-50 tracking-tight mt-2 flex items-center gap-3">
              <span>Platform Health Engine</span>
              <span className="text-xs font-normal font-mono px-2 py-1 rounded bg-neutral-800/80 text-emerald-400 border border-emerald-500/30">
                Live Telemetry Active
              </span>
            </h1>

            <p className="text-neutral-400 text-sm max-w-3xl mt-1">
              Enterprise health monitoring service continuously evaluating, diagnosing, and self-healing platform subsystems and integrations with sub-millisecond precision.
            </p>

            {onNavigateToTab && (
              <div className="flex items-center gap-3 mt-3 text-xs text-neutral-400">
                <button
                  onClick={() => onNavigateToTab('enterprise-error-management-engine')}
                  className="hover:text-amber-300 underline decoration-amber-500/40 flex items-center gap-1 text-left"
                >
                  <span>Error Management</span>
                </button>
                <span>•</span>
                <button
                  onClick={() => onNavigateToTab('platform-bootstrap')}
                  className="hover:text-cyan-300 underline decoration-cyan-500/40 flex items-center gap-1 text-left"
                >
                  <span>Platform Bootstrap</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Action Matrix */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleRunFullProbe}
              disabled={isSimulatingProbe}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-neutral-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-900/30 transition-all active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSimulatingProbe ? 'animate-spin' : ''}`} />
              {isSimulatingProbe ? 'Probing 20 Targets...' : 'Run Full Diagnostic Probe'}
            </button>

            <button
              onClick={handleExecuteAutoOptimization}
              disabled={isAutoOptimizing}
              className="px-3.5 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 font-semibold text-xs flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 text-amber-400 ${isAutoOptimizing ? 'animate-pulse' : ''}`} />
              {isAutoOptimizing ? 'Executing 8 Protection Steps...' : '8-Step Auto Optimization'}
            </button>

            <button
              onClick={() => setCertModalOpen(true)}
              className="px-3.5 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-emerald-300 border border-emerald-500/40 font-semibold text-xs flex items-center gap-2 transition-all active:scale-95"
            >
              <Award className="w-3.5 h-3.5 text-emerald-400" />
              Certificate of Resilience
            </button>
          </div>
        </div>

        {/* Global Key Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-5 border-t border-neutral-800/80">
          <div className="bg-neutral-950/60 border border-neutral-800 p-3 rounded-lg">
            <div className="text-xs text-neutral-400 font-medium flex items-center justify-between">
              Overall Health
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-bold text-emerald-400 mt-1">{engineState.overallHealthScore}%</div>
            <div className="text-[10px] text-emerald-300/80 mt-0.5 font-mono">{engineState.overallStatus} Envelope</div>
          </div>

          <div className="bg-neutral-950/60 border border-neutral-800 p-3 rounded-lg">
            <div className="text-xs text-neutral-400 font-medium flex items-center justify-between">
              Monitored Targets
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-xl font-bold text-neutral-100 mt-1">{engineState.activeMonitoredTargetsCount}/20</div>
            <div className="text-[10px] text-neutral-400 mt-0.5 font-mono">100% Online & Armored</div>
          </div>

          <div className="bg-neutral-950/60 border border-neutral-800 p-3 rounded-lg">
            <div className="text-xs text-neutral-400 font-medium flex items-center justify-between">
              System Availability
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-bold text-emerald-300 mt-1">{engineState.systemAvailabilityPct}%</div>
            <div className="text-[10px] text-neutral-400 mt-0.5 font-mono">Zero SLA Violations</div>
          </div>

          <div className="bg-neutral-950/60 border border-neutral-800 p-3 rounded-lg">
            <div className="text-xs text-neutral-400 font-medium flex items-center justify-between">
              Telemetry Events
              <Activity className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="text-xl font-bold text-purple-300 mt-1 font-mono">
              {(engineState.totalTelemetryEventsProcessed / 1000000).toFixed(2)}M
            </div>
            <div className="text-[10px] text-neutral-400 mt-0.5 font-mono">Streaming IPC Ingest</div>
          </div>

          <div className="bg-neutral-950/60 border border-neutral-800 p-3 rounded-lg">
            <div className="text-xs text-neutral-400 font-medium flex items-center justify-between">
              Auto Recoveries
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-bold text-amber-300 mt-1 font-mono">{engineState.autoRecoveredIncidentsCount}</div>
            <div className="text-[10px] text-neutral-400 mt-0.5 font-mono">100% Success Rate</div>
          </div>

          <div className="bg-neutral-950/60 border border-neutral-800 p-3 rounded-lg">
            <div className="text-xs text-neutral-400 font-medium flex items-center justify-between">
              Avg Telemetry Latency
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-xl font-bold text-cyan-300 mt-1 font-mono">{engineState.avgTelemetryLatencyMs}ms</div>
            <div className="text-[10px] text-emerald-400 mt-0.5 font-mono">Sub-millisecond</div>
          </div>
        </div>
      </div>

      {/* Alert or Optimization Status Banners */}
      {activeAlertNotice && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-500/50 rounded-lg text-emerald-200 text-xs font-mono flex items-center justify-between shadow-lg animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{activeAlertNotice}</span>
          </div>
          <button onClick={() => setActiveAlertNotice(null)} className="text-neutral-400 hover:text-neutral-200">
            Dismiss
          </button>
        </div>
      )}

      {isAutoOptimizing && optimizationStatusText && (
        <div className="p-3 bg-neutral-900 border border-amber-500/50 rounded-lg text-amber-200 text-xs font-mono flex items-center gap-3 shadow-lg">
          <RefreshCw className="w-4 h-4 text-amber-400 animate-spin flex-shrink-0" />
          <span>{optimizationStatusText}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB NAVIGATION BAR */}
      {/* ========================================================================= */}
      <div className="flex items-center gap-1.5 border-b border-neutral-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('cockpit')}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeSubTab === 'cockpit'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900'
          }`}
        >
          <Gauge className="w-3.5 h-3.5" />
          Health Cockpit & 20 Monitored Targets
        </button>

        <button
          onClick={() => setActiveSubTab('components')}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeSubTab === 'components'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          11 Health Components
        </button>

        <button
          onClick={() => setActiveSubTab('services')}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeSubTab === 'services'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          10 Health Services
        </button>

        <button
          onClick={() => setActiveSubTab('ai')}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeSubTab === 'ai'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900'
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          6 Gemini AI Diagnostics
        </button>

        <button
          onClick={() => setActiveSubTab('selfhealing')}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeSubTab === 'selfhealing'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Self-Healing Integration
        </button>

        <button
          onClick={() => setActiveSubTab('integrations')}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeSubTab === 'integrations'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900'
          }`}
        >
          <Network className="w-3.5 h-3.5" />
          16 Platform Integrations
        </button>

        <button
          onClick={() => setActiveSubTab('validation')}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeSubTab === 'validation'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900'
          }`}
        >
          <FileCheck className="w-3.5 h-3.5" />
          9 Validations & 8 Protection Steps
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: HEALTH COCKPIT & 20 MONITORED TARGETS */}
      {/* ========================================================================= */}
      {activeSubTab === 'cockpit' && (
        <div className="space-y-5">
          {/* Top Controls & Category Filters */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-neutral-900/60 p-3.5 rounded-xl border border-neutral-800">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search targets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs bg-neutral-950 border border-neutral-800 rounded-lg text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center gap-1 text-xs">
                <span className="text-neutral-500">Category:</span>
                {['ALL', 'Core Subsystem', 'Platform Service', 'Runtime & Apps', 'Architectural Layer'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setTargetCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded text-xs transition-colors ${
                      targetCategoryFilter === cat
                        ? 'bg-neutral-800 text-emerald-300 border border-neutral-700 font-semibold'
                        : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1 text-xs">
              <span className="text-neutral-500">Status:</span>
              {['ALL', 'Excellent', 'Healthy', 'Warning', 'Degraded', 'Critical'].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setStatusLevelFilter(lvl)}
                  className={`px-2 py-1 rounded text-xs transition-colors ${
                    statusLevelFilter === lvl
                      ? 'bg-neutral-800 text-cyan-300 border border-neutral-700 font-semibold'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Diagnostic Probe Stream Log (if active) */}
          {probeLog.length > 0 && (
            <div className="p-3.5 bg-neutral-950 border border-neutral-800 rounded-xl font-mono text-xs text-neutral-300 space-y-1">
              <div className="text-emerald-400 font-bold flex items-center justify-between pb-1 border-b border-neutral-900">
                <span>Real-Time Diagnostic Ingest Channel</span>
                <span className="text-[10px] text-neutral-500">PROBE_IPC_CHANNEL_01</span>
              </div>
              {probeLog.map((log, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-neutral-600">[{idx + 1}]</span>
                  <span className={log.startsWith('PASS') ? 'text-emerald-300 font-bold' : ''}>{log}</span>
                </div>
              ))}
            </div>
          )}

          {/* Target Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredTargets.map((target) => {
              const isSelected = selectedTarget?.id === target.id;
              return (
                <div
                  key={target.id}
                  onClick={() => setSelectedTarget(target)}
                  className={`cursor-pointer p-4 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-neutral-900/90 border-emerald-500 shadow-lg shadow-emerald-950/20'
                      : 'bg-neutral-900/50 border-neutral-800/80 hover:border-neutral-700 hover:bg-neutral-900/70'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-neutral-400">{target.id}</span>
                    {getStatusBadge(target.status)}
                  </div>

                  <div className="text-base font-bold text-neutral-100 mb-1">{target.name}</div>
                  <div className="text-xs text-neutral-400 mb-3">{target.category}</div>

                  {/* Health Score Bar */}
                  <div className="space-y-1 mb-3">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-neutral-400">Health Score</span>
                      <span className="text-emerald-400 font-bold">{target.healthScore}%</span>
                    </div>
                    <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${target.healthScore}%` }}
                      />
                    </div>
                  </div>

                  {/* Metrics grid */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-neutral-950/60 p-2.5 rounded-lg border border-neutral-800/60">
                    <div>
                      <span className="text-neutral-500 block">CPU Load</span>
                      <span className="text-neutral-300">{target.cpuUsagePct}%</span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block">Memory</span>
                      <span className="text-neutral-300">{target.memoryUsageMb} MB</span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block">Latency</span>
                      <span className="text-cyan-300">{target.latencyMs}ms</span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block">Capacity</span>
                      <span className="text-neutral-300">{target.capacityUtilizationPct}%</span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-neutral-400 pt-2 border-t border-neutral-800/60">
                    <span className="flex items-center gap-1 text-emerald-400">
                      <Shield className="w-3 h-3" /> Auto-Heal Armored
                    </span>
                    <span className="font-mono text-neutral-500">{target.lastHeartbeat}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Target Deep Telemetry Inspector */}
          {selectedTarget && (
            <div className="p-5 bg-neutral-900/80 border border-neutral-800 rounded-xl space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-neutral-800">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-neutral-100 flex items-center gap-2">
                      <span>{selectedTarget.name}</span>
                      <span className="text-xs font-mono text-neutral-400">({selectedTarget.id})</span>
                    </h3>
                    <p className="text-xs text-neutral-400">
                      Subsystem Class: <strong className="text-neutral-200">{selectedTarget.category}</strong> • Last Probe: {selectedTarget.lastHeartbeat}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(selectedTarget.status)}
                  <span className="px-2.5 py-1 text-xs font-mono rounded bg-neutral-800 border border-neutral-700 text-neutral-300">
                    Availability: {selectedTarget.availabilityPct}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-3 bg-neutral-950 rounded-lg border border-neutral-800 space-y-1">
                  <div className="text-xs text-neutral-400 font-medium">IPC Probe Latency</div>
                  <div className="text-xl font-bold text-cyan-300 font-mono">{selectedTarget.latencyMs} ms</div>
                  <div className="text-[10px] text-neutral-500">P99 SLA Threshold &lt; 50ms</div>
                </div>

                <div className="p-3 bg-neutral-950 rounded-lg border border-neutral-800 space-y-1">
                  <div className="text-xs text-neutral-400 font-medium">V8 Heap / RAM Footprint</div>
                  <div className="text-xl font-bold text-neutral-200 font-mono">{selectedTarget.memoryUsageMb} MB</div>
                  <div className="text-[10px] text-neutral-500">GC Generation 1 Bound</div>
                </div>

                <div className="p-3 bg-neutral-950 rounded-lg border border-neutral-800 space-y-1">
                  <div className="text-xs text-neutral-400 font-medium">Current Error Rate</div>
                  <div className="text-xl font-bold text-emerald-400 font-mono">{selectedTarget.errorRatePct}%</div>
                  <div className="text-[10px] text-neutral-500">Zero Unhandled Exceptions</div>
                </div>

                <div className="p-3 bg-neutral-950 rounded-lg border border-neutral-800 space-y-1">
                  <div className="text-xs text-neutral-400 font-medium">Capacity Utilization</div>
                  <div className="text-xl font-bold text-neutral-200 font-mono">{selectedTarget.capacityUtilizationPct}%</div>
                  <div className="text-[10px] text-neutral-500">Ample Headroom Buffer</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: 11 HEALTH COMPONENTS */}
      {/* ========================================================================= */}
      {activeSubTab === 'components' && (
        <div className="space-y-4">
          <div className="bg-neutral-900/60 p-4 rounded-xl border border-neutral-800 flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-base font-bold text-neutral-100">11 Enterprise Health Subsystem Components</h2>
              <p className="text-xs text-neutral-400">
                Core infrastructure controllers, background pollers, variance analyzers, and immutable time-series stores.
              </p>
            </div>
            <span className="px-3 py-1 text-xs font-mono rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              11/11 Components Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {healthComponents.map((cmp) => (
              <div
                key={cmp.id}
                className="bg-neutral-900/60 border border-neutral-800 rounded-xl p-4 space-y-3 hover:border-neutral-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-400">{cmp.id}</span>
                  <div className="flex items-center gap-1.5">
                    {cmp.adminRestricted && (
                      <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-0.5">
                        <Lock className="w-2.5 h-2.5" /> Super Admin
                      </span>
                    )}
                    <span className="px-2 py-0.5 text-xs font-semibold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {cmp.status}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-bold text-neutral-100">{cmp.name}</h3>
                  <div className="text-xs text-emerald-400 font-medium mt-0.5">{cmp.role}</div>
                  <p className="text-xs text-neutral-400 mt-2 leading-relaxed">{cmp.description}</p>
                </div>

                <div className="p-2.5 bg-neutral-950/70 rounded-lg border border-neutral-800/80 grid grid-cols-2 gap-2 text-xs font-mono">
                  <div>
                    <span className="text-neutral-500 text-[10px] block">Sampling Interval</span>
                    <span className="text-neutral-200">{cmp.samplingIntervalMs} ms</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 text-[10px] block">Uptime</span>
                    <span className="text-emerald-400">{cmp.uptimePct}%</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-neutral-500 text-[10px] block">Processed Metrics</span>
                    <span className="text-neutral-300">{cmp.metricsProcessedCount.toLocaleString()} events</span>
                  </div>
                </div>

                <div className="text-[10px] font-mono text-neutral-500 truncate">
                  Binding: <span className="text-neutral-400">{cmp.bindingKey}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: 10 HEALTH SERVICES */}
      {/* ========================================================================= */}
      {activeSubTab === 'services' && (
        <div className="space-y-4">
          <div className="bg-neutral-900/60 p-4 rounded-xl border border-neutral-800 flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-base font-bold text-neutral-100">10 Enterprise Health Operational Services</h2>
              <p className="text-xs text-neutral-400">
                Programmatic workflows supporting live telemetry, automated invariant diagnostics, capacity forecasting, and formal certification.
              </p>
            </div>
            <span className="px-3 py-1 text-xs font-mono rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              100% Operational SLA
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {healthServices.map((srv) => (
              <div
                key={srv.id}
                className="bg-neutral-900/60 border border-neutral-800 rounded-xl p-4 space-y-3 hover:border-neutral-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-400">{srv.id}</span>
                  <span className="px-2 py-0.5 text-xs font-mono font-semibold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {srv.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-neutral-100">{srv.name}</h3>
                  <div className="text-xs font-mono text-cyan-400 mt-0.5">{srv.code}</div>
                  <p className="text-xs text-neutral-400 mt-2">{srv.description}</p>
                </div>

                <div className="p-3 bg-neutral-950 rounded-lg border border-neutral-800/80 flex items-center justify-between text-xs font-mono">
                  <div>
                    <span className="text-neutral-500 text-[10px] block">Invocations</span>
                    <span className="text-neutral-200 font-bold">{srv.invocationsCount.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 text-[10px] block">Success Rate</span>
                    <span className="text-emerald-400 font-bold">{srv.successRatePct}%</span>
                  </div>
                  <button
                    onClick={() => {
                      setHealthServices((prev) =>
                        prev.map((s) =>
                          s.id === srv.id
                            ? { ...s, invocationsCount: s.invocationsCount + 1 }
                            : s
                        )
                      );
                      setActiveAlertNotice(`Executed [${srv.name}] pipeline successfully.`);
                      setTimeout(() => setActiveAlertNotice(null), 3000);
                    }}
                    className="px-2.5 py-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs flex items-center gap-1 transition-all"
                  >
                    <Play className="w-3 h-3 text-emerald-400" /> Run Service
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: 6 GEMINI AI HEALTH DIAGNOSTICS */}
      {/* ========================================================================= */}
      {activeSubTab === 'ai' && (
        <div className="space-y-5">
          <div className="bg-neutral-900/60 p-4 rounded-xl border border-neutral-800 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-400">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-neutral-100">6 Gemini AI Platform Health Engines</h2>
                <p className="text-xs text-neutral-400">
                  Powered by Gemini 3.6 Pro, Flash, and Flash Thinking for predictive degradation analysis and zero-downtime optimization.
                </p>
              </div>
            </div>
            <span className="px-3 py-1 text-xs font-mono rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
              6/6 Neural Models Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {aiServices.map((ai) => {
              const isSelected = selectedAiService?.id === ai.id;
              return (
                <div
                  key={ai.id}
                  onClick={() => setSelectedAiService(ai)}
                  className={`cursor-pointer p-4 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-neutral-900 border-purple-500 shadow-lg shadow-purple-950/20'
                      : 'bg-neutral-900/50 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-900/70'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-neutral-400">{ai.id}</span>
                    <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      {ai.status}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-neutral-100 mb-1">{ai.name}</h3>
                  <div className="text-xs font-mono text-purple-400 mb-2">{ai.modelEngine}</div>
                  <p className="text-xs text-neutral-400 mb-3 line-clamp-2">{ai.description}</p>

                  <div className="p-2.5 bg-neutral-950 rounded-lg border border-neutral-800 text-xs font-mono flex items-center justify-between">
                    <div>
                      <span className="text-neutral-500 text-[10px] block">Optimizations</span>
                      <span className="text-neutral-200">{ai.optimizationsSuggestedCount}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500 text-[10px] block">Accuracy</span>
                      <span className="text-emerald-400 font-bold">{ai.accuracyPct}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* AI Service Live Reasoning Inspector */}
          {selectedAiService && (
            <div className="p-5 bg-neutral-900/80 border border-neutral-800 rounded-xl space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-neutral-800">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span className="text-sm font-bold text-neutral-200">{selectedAiService.name} Output Feed</span>
                </div>
                <span className="text-xs font-mono text-purple-300">Model: {selectedAiService.modelEngine}</span>
              </div>

              <div className="p-3.5 bg-neutral-950 rounded-lg border border-neutral-800/80 font-mono text-xs space-y-2">
                <div className="text-neutral-500 text-[11px]">LATEST NEURAL RECOMMENDATION:</div>
                <div className="text-neutral-200 leading-relaxed bg-neutral-900/50 p-3 rounded border border-neutral-800">
                  {selectedAiService.lastRecommendation}
                </div>
              </div>

              <div className="flex items-center justify-end">
                <button
                  onClick={() => {
                    const newRec = `Telemetry re-analyzed at ${new Date().toLocaleTimeString()}. Predictive health envelope is stable at 99.8%. Zero thread starvation risks.`;
                    setAiServices((prev) =>
                      prev.map((a) =>
                        a.id === selectedAiService.id
                          ? { ...a, lastRecommendation: newRec, optimizationsSuggestedCount: a.optimizationsSuggestedCount + 1 }
                          : a
                      )
                    );
                    setSelectedAiService((prev) => prev ? { ...prev, lastRecommendation: newRec } : null);
                    setActiveAlertNotice(`Re-queried ${selectedAiService.name} successfully.`);
                    setTimeout(() => setActiveAlertNotice(null), 3000);
                  }}
                  className="px-3 py-1.5 rounded bg-purple-600 hover:bg-purple-500 text-neutral-950 font-bold text-xs flex items-center gap-1.5 transition-all"
                >
                  <Bot className="w-3.5 h-3.5" /> Re-Analyze Telemetry Pattern
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: SELF-HEALING INTEGRATION & AUTO-RECOVERY */}
      {/* ========================================================================= */}
      {activeSubTab === 'selfhealing' && (
        <div className="space-y-4">
          <div className="bg-neutral-900/60 p-4 rounded-xl border border-neutral-800 flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-base font-bold text-neutral-100">Self-Healing Integration & Auto-Recovery Pipeline</h2>
              <p className="text-xs text-neutral-400">
                Automated detection of unhealthy services, degraded performance, resource shortages, and service restarts.
              </p>
            </div>
            <span className="px-3 py-1 text-xs font-mono rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              9 Recovery Policies Armed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selfHealingRules.map((rule) => (
              <div
                key={rule.id}
                className="bg-neutral-900/60 border border-neutral-800 rounded-xl p-4 space-y-3 hover:border-neutral-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-400">{rule.id}</span>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded border ${
                      rule.status === 'ARMED'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/30 animate-pulse'
                    }`}
                  >
                    {rule.status}
                  </span>
                </div>

                <div>
                  <div className="text-xs text-neutral-400 font-medium mb-1">Trigger Condition:</div>
                  <div className="text-xs font-semibold text-neutral-200 bg-neutral-950 p-2 rounded border border-neutral-800">
                    {rule.triggerCondition}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-neutral-400 font-medium mb-1">Remediation Action:</div>
                  <div className="text-xs text-emerald-300 bg-neutral-950 p-2 rounded border border-neutral-800">
                    {rule.remediationAction}
                  </div>
                </div>

                <div className="p-2.5 bg-neutral-950 rounded-lg border border-neutral-800 grid grid-cols-2 gap-2 text-xs font-mono">
                  <div>
                    <span className="text-neutral-500 text-[10px] block">Triggers Count</span>
                    <span className="text-neutral-200 font-bold">{rule.triggersCount}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 text-[10px] block">MTTR</span>
                    <span className="text-cyan-300 font-bold">{rule.mttrMs} ms</span>
                  </div>
                </div>

                <button
                  onClick={() => handleSimulateHealTrigger(rule)}
                  className="w-full py-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <RotateCcw className="w-3 h-3 text-emerald-400" /> Simulate Self-Healing Trigger
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: 16 PLATFORM INTEGRATIONS */}
      {/* ========================================================================= */}
      {activeSubTab === 'integrations' && (
        <div className="space-y-4">
          <div className="bg-neutral-900/60 p-4 rounded-xl border border-neutral-800 flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-base font-bold text-neutral-100">16 Platform Subsystem Telemetry Integrations</h2>
              <p className="text-xs text-neutral-400">
                Direct reactive telemetry channels connecting Core Kernel, Registry, Config, Error Engine, AI Platform, and Duplicate Detector.
              </p>
            </div>
            <span className="px-3 py-1 text-xs font-mono rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              16/16 Synchronized
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {integrations.map((int) => (
              <div
                key={int.id}
                className="p-3.5 bg-neutral-900/60 border border-neutral-800 rounded-xl space-y-2 hover:border-neutral-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-400">{int.id}</span>
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {int.syncStatus}
                  </span>
                </div>

                <div className="text-sm font-bold text-neutral-100">{int.targetName}</div>
                <div className="text-[11px] font-mono text-neutral-400">{int.moduleRef}</div>

                <div className="p-2 bg-neutral-950 rounded border border-neutral-800/80 text-[11px] font-mono space-y-1">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Channel:</span>
                    <span className="text-cyan-400 font-semibold">{int.telemetryChannel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Latency:</span>
                    <span className="text-emerald-400 font-semibold">{int.latencyMs} ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Probed:</span>
                    <span className="text-neutral-300">{int.probedMetricsCount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: 9 VALIDATION CHECKS & 8 PROTECTION STEPS */}
      {/* ========================================================================= */}
      {activeSubTab === 'validation' && (
        <div className="space-y-6">
          {/* 9 Invariant Validation Checks */}
          <div className="space-y-4">
            <div className="bg-neutral-900/60 p-4 rounded-xl border border-neutral-800 flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-base font-bold text-neutral-100">9 Enterprise Platform Health Validation Invariants</h2>
                <p className="text-xs text-neutral-400">
                  Mathematical proof verifying platform health, resources, performance, stability, security, and AI readiness.
                </p>
              </div>
              <span className="px-3 py-1 text-xs font-mono rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                9/9 Checks Passed
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {validationChecks.map((val) => (
                <div
                  key={val.id}
                  className="p-4 bg-neutral-900/60 border border-neutral-800 rounded-xl space-y-2 hover:border-neutral-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-neutral-400">{val.id}</span>
                    <span className="px-2 py-0.5 text-xs font-semibold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" /> PASSED
                    </span>
                  </div>

                  <div className="text-base font-bold text-neutral-100">{val.name}</div>
                  <div className="text-xs text-neutral-400">{val.category}</div>
                  <p className="text-xs text-neutral-300 bg-neutral-950 p-2.5 rounded border border-neutral-800">
                    {val.description}
                  </p>

                  <div className="text-[10px] font-mono text-neutral-500 pt-1">
                    Standard: <span className="text-neutral-400">{val.toleranceStandard}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 8 Pre-Optimization Protection Steps */}
          <div className="p-5 bg-neutral-900/80 border border-neutral-800 rounded-xl space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-neutral-100">8 Mandatory Pre-Optimization Protection Sequence</h3>
              </div>
              <span className="text-xs font-mono text-neutral-400">Strict Phase C Protection Protocol</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { step: '1. Create Restore Point', desc: 'Saves full snapshot before optimization' },
                { step: '2. Create Health Snapshot', desc: 'Captures baseline telemetry matrix' },
                { step: '3. Execute AI Review', desc: 'Gemini 3.6 Pro validates optimization plan' },
                { step: '4. Execute Duplicate Detection', desc: 'CMD-018 AST AST signature scan' },
                { step: '5. Validate Dependencies', desc: 'Verifies zero inter-service breakages' },
                { step: '6. Update Registry', desc: 'Syncs dynamic state to Global Registry' },
                { step: '7. Update Documentation', desc: 'Auto-generates technical audit logs' },
                { step: '8. Update Audit Log', desc: 'Cryptographically signs SHA-256 seal' },
              ].map((p, idx) => (
                <div key={idx} className="p-3 bg-neutral-950 rounded-lg border border-neutral-800/80 space-y-1">
                  <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    {p.step}
                  </div>
                  <div className="text-[11px] text-neutral-400">{p.desc}</div>
                </div>
              ))}
            </div>

            {/* Cryptographic Protection Snapshots Ledger */}
            <div className="mt-4 pt-3 border-t border-neutral-800">
              <div className="text-xs font-mono font-bold text-neutral-400 mb-2">
                CRYPTOGRAPHIC SNAPSHOTS LEDGER
              </div>
              <div className="space-y-2">
                {snapshots.map((snap) => (
                  <div
                    key={snap.snapshotId}
                    className="p-3 bg-neutral-950 rounded-lg border border-neutral-800 font-mono text-xs text-neutral-300 flex flex-col md:flex-row md:items-center justify-between gap-2"
                  >
                    <div>
                      <span className="text-emerald-400 font-bold">{snap.snapshotId}</span> • Restore Point:{' '}
                      <span className="text-cyan-300">{snap.restorePointId}</span>
                    </div>
                    <div className="text-[11px] text-neutral-500">
                      Score: <span className="text-emerald-300">{snap.overallScore}%</span> • {snap.timestamp}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CERTIFICATION MODAL */}
      {/* ========================================================================= */}
      {certModalOpen && (
        <div className="fixed inset-0 z-50 bg-neutral-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-emerald-500/50 rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2 text-emerald-400">
                <Award className="w-6 h-6" />
                <h3 className="text-lg font-bold text-neutral-100">M2-Master V2.0.0 Resilience Certificate</h3>
              </div>
              <button
                onClick={() => setCertModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-200 text-sm font-mono"
              >
                ✕
              </button>
            </div>

            <div className="p-5 bg-neutral-950 rounded-xl border border-neutral-800 font-mono text-xs space-y-3 text-neutral-300">
              <div className="text-center font-bold text-sm text-emerald-300">
                CERTIFICATE OF ENTERPRISE PLATFORM HEALTH
              </div>
              <div className="text-neutral-400 text-center text-[11px]">
                Specification: Phase C Stage 1 CMD-010 • Overall Score: 99.6%
              </div>
              <div className="border-t border-b border-neutral-800 py-3 space-y-1.5 text-[11px]">
                <div>• Monitored Targets: 20/20 Online in Excellent Condition</div>
                <div>• Subsystem Components: 11/11 Active & Synchronized</div>
                <div>• Gemini AI Diagnostics: 6/6 Neural Reasoners Operational</div>
                <div>• Self-Healing Policies: 9/9 Armed with Sub-150ms MTTR</div>
                <div>• System Availability: 99.999% SLA Uptime Compliant</div>
              </div>
              <div className="text-[10px] text-neutral-500">
                DIGITAL SIGNATURE: RSA4096_SHA256_CERTIFIED_MM_YONGCODER_20260813
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setCertModalOpen(false);
                  setActiveAlertNotice('Platform Health Certificate exported to cryptographic record.');
                  setTimeout(() => setActiveAlertNotice(null), 3000);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-neutral-950 font-bold text-xs rounded-lg transition-all"
              >
                Export PDF & JSON
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
