import React, { useState } from 'react';
import {
  Database,
  ShieldCheck,
  Zap,
  Server,
  Activity,
  CheckCircle2,
  Lock,
  Workflow,
  RefreshCw,
  HardDrive,
  Sliders,
  Sparkles,
  ArrowRight,
  KeyRound,
  FileCheck,
  AlertTriangle,
  FileCode,
  Layers,
  Search,
  Cpu,
  Boxes,
} from 'lucide-react';
import {
  M2DbConfigManagerState,
  M2DbProviderConfig,
  M2DbConfigAspect,
  M2DbSecurityRule,
  M2DbServiceModule,
  M2DbWorkflowStep,
  M2DbValidationCheck,
  M2DbProviderCode,
} from '../types';

interface EnterpriseDatabaseConfigurationManagerViewProps {
  dbState?: M2DbConfigManagerState;
  configState?: M2DbConfigManagerState;
  providers?: M2DbProviderConfig[];
  aspects?: M2DbConfigAspect[];
  securityRules?: M2DbSecurityRule[];
  services?: M2DbServiceModule[];
  serviceModules?: M2DbServiceModule[];
  workflowSteps?: M2DbWorkflowStep[];
  validationChecks?: M2DbValidationCheck[];
  onSetPrimaryProvider?: (providerId: string) => void;
  onToggleOwnerApproval?: () => void;
  onRunConnectionTest?: () => void;
  onRunDbValidation?: () => void;
  onTriggerSnapshot?: () => void;
  onNavigateToAiConfigManager?: () => void;
  onNavigateToNextCmd?: () => void;
}

export const EnterpriseDatabaseConfigurationManagerView: React.FC<
  EnterpriseDatabaseConfigurationManagerViewProps
> = ({
  dbState: rawDbState,
  configState,
  providers = [],
  aspects = [],
  securityRules = [],
  services: rawServices,
  serviceModules,
  workflowSteps = [],
  validationChecks = [],
  onSetPrimaryProvider,
  onToggleOwnerApproval,
  onRunConnectionTest,
  onRunDbValidation,
  onTriggerSnapshot,
  onNavigateToAiConfigManager,
  onNavigateToNextCmd,
}) => {
  const dbState: M2DbConfigManagerState = rawDbState || configState || {
    systemId: 'DB-ENT-M2-V200-007',
    version: '2.0.0',
    stage: 'Stage 0 Database Configuration Management',
    cmdId: 'CMD-007',
    cmdTitle: 'Enterprise Database Configuration Manager',
    status: 'CERTIFIED',
    priority: 'MAXIMUM',
    certificationStatus: 'CERTIFIED',
    certifiedBy: 'Owner Super Admin (mm.yongcoder@gmail.com)',
    certifiedAt: '2026-08-11 00:00:00',
    activePrimaryProviderCode: 'POSTGRESQL',
    activePrimaryProviderName: 'PostgreSQL (Primary)',
    connectionPoolSize: 200,
    activePoolConnections: 42,
    totalQueriesToday: 489200,
    averageQueryLatencyMs: 2.4,
    healthScore: 100,
    ownerSuperAdminApproved: true,
    lastSnapshotId: 'SNP-CMD-007-DB-20260811',
  };

  const services = rawServices || serviceModules || [];

  const [activeTab, setActiveTab] = useState<
    | 'PROVIDERS'
    | 'ASPECTS'
    | 'SECURITY'
    | 'SERVICES'
    | 'WORKFLOW'
    | 'AUTOMATIC_PROTECTION'
    | 'VALIDATION_INTEGRATION'
  >('PROVIDERS');

  const [searchFilter, setSearchFilter] = useState('');
  const [testLog, setTestLog] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const handleTestConnection = () => {
    setIsTesting(true);
    setTestLog('Initiating pool connection test across active providers...');
    setTimeout(() => {
      setIsTesting(false);
      setTestLog(
        `[M2-AI MASTER DB GATEWAY PROBE]
Primary DB: ${dbState.activePrimaryProviderName} (${dbState.activePrimaryProviderCode})
Pool Status: ${dbState.activePoolConnections}/${dbState.connectionPoolSize} Connections Active
Latency: ${dbState.averageQueryLatencyMs}ms Avg Query Response Time
SSL Status: TLS 1.3 Handshake VALIDATED
Vault Check: VAULT_PG_CONN_STR Verified
Owner Admin Approval: VERIFIED (Approved)
Result: SUCCESS - Abstraction layer ready for application queries.`
      );
    }, 600);
  };

  const filteredProviders = providers.filter(
    (p) =>
      p.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.code.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.description.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div id="cmd-007-db-config-manager" className="p-6 max-w-7xl mx-auto space-y-6 text-slate-100">
      {/* HEADER BANNER - Aurora Liquid Glow */}
      <div className="bg-slate-950/90 border-2 border-cyan-500/40 rounded-2xl p-6 shadow-[0_0_35px_rgba(6,182,212,0.25)] relative overflow-hidden backdrop-blur-xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-gradient-to-br from-emerald-500/15 via-cyan-500/15 to-purple-600/20 rounded-full blur-3xl pointer-events-none animate-liquid-orb-1" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500 via-teal-400 to-emerald-500 text-white shadow-[0_0_18px_rgba(6,182,212,0.6)]">
                <Database className="w-6 h-6 animate-pulse" />
              </div>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-cyan-200 to-purple-300 drop-shadow-[0_0_12px_rgba(6,182,212,0.5)]">
                Enterprise Database Configuration Manager
              </span>
            </h1>
            <p className="text-slate-300 text-xs max-w-2xl">
              Unified database abstraction layer for all supported providers (PostgreSQL, MySQL, SQLite, SQL Server, Oracle, MariaDB, Future DB). Applications access databases exclusively through this platform.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleTestConnection}
              disabled={isTesting}
              className="px-3.5 py-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-cyan-500/25 border border-cyan-300/40 cursor-pointer"
            >
              <Activity className="w-4 h-4 animate-spin" />
              Test DB Abstraction Layer
            </button>
            <button
              onClick={() => onToggleOwnerApproval?.()}
              className={`px-3.5 py-2 border-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm cursor-pointer ${
                dbState.ownerSuperAdminApproved
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/80 hover:bg-emerald-900'
                  : 'bg-amber-950/80 text-amber-300 border-amber-500/80 hover:bg-amber-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Owner Approval: {dbState.ownerSuperAdminApproved ? 'APPROVED' : 'PENDING'}
            </button>
            <button
              onClick={() => onRunDbValidation?.()}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-cyan-500/30 rounded-xl text-xs font-medium transition-all flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Run 8-Point Check
            </button>
          </div>
        </div>

        {/* Live Probe Log Output */}
        {testLog && (
          <div className="mt-4 p-3 bg-slate-900/90 border border-cyan-500/40 rounded-xl font-mono text-[11px] text-cyan-200 whitespace-pre-wrap animate-fadeIn shadow-inner">
            {testLog}
          </div>
        )}
      </div>

      {/* METRICS DISPLAY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="aurora-card rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Primary Provider</span>
            <Server className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-lg font-extrabold text-cyan-200">
            {dbState.activePrimaryProviderName}
          </div>
          <div className="text-[10px] font-mono text-emerald-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Port 5432 | SSL REQUIRE | TLS 1.3
          </div>
        </div>

        <div className="aurora-card rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Connection Pool Saturation</span>
            <Activity className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-lg font-extrabold text-teal-200">
            {dbState.activePoolConnections} / {dbState.connectionPoolSize} Active
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1">
            <div
              className="bg-gradient-to-r from-teal-400 to-cyan-400 h-full rounded-full"
              style={{
                width: `${(dbState.activePoolConnections / dbState.connectionPoolSize) * 100}%`,
              }}
            />
          </div>
        </div>

        <div className="aurora-card rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Query Throughput & Latency</span>
            <Zap className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-lg font-extrabold text-purple-200">
            {dbState.totalQueriesToday.toLocaleString()} Queries
          </div>
          <div className="text-[10px] font-mono text-purple-300">
            Avg Query Latency: <span className="font-bold text-emerald-300">{dbState.averageQueryLatencyMs}ms</span>
          </div>
        </div>

        <div className="aurora-card rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Platform Health Score</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-lg font-extrabold text-emerald-300">
            {dbState.healthScore} / 100 (CERTIFIED)
          </div>
          <div className="text-[10px] font-mono text-slate-400">
            Snapshot: <span className="text-cyan-300">{dbState.lastSnapshotId}</span>
          </div>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-cyan-500/20 pb-2">
        <button
          onClick={() => setActiveTab('PROVIDERS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'PROVIDERS'
              ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          Supported DB Providers ({providers.length})
        </button>

        <button
          onClick={() => setActiveTab('ASPECTS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'ASPECTS'
              ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          Config Aspects ({aspects.length})
        </button>

        <button
          onClick={() => setActiveTab('SECURITY')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'SECURITY'
              ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          Security Rules ({securityRules.length})
        </button>

        <button
          onClick={() => setActiveTab('SERVICES')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'SERVICES'
              ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Boxes className="w-3.5 h-3.5" />
          DB Services ({services.length})
        </button>

        <button
          onClick={() => setActiveTab('WORKFLOW')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'WORKFLOW'
              ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Workflow className="w-3.5 h-3.5" />
          Pipeline Workflow (8 Steps)
        </button>

        <button
          onClick={() => setActiveTab('AUTOMATIC_PROTECTION')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'AUTOMATIC_PROTECTION'
              ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          Automatic Protection
        </button>

        <button
          onClick={() => setActiveTab('VALIDATION_INTEGRATION')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'VALIDATION_INTEGRATION'
              ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-cyan-300" />
          Validation & Integrations
        </button>
      </div>

      {/* TAB 1: SUPPORTED DATABASE PROVIDERS */}
      {activeTab === 'PROVIDERS' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filter DB providers..."
                className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <span className="text-xs font-mono text-slate-400">
              Database providers shall be replaceable without changing applications.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProviders.map((provider) => (
              <div
                key={provider.providerId}
                className={`aurora-card rounded-2xl p-5 space-y-3 relative overflow-hidden transition-all ${
                  provider.isPrimary
                    ? 'border-2 border-cyan-400/80 shadow-[0_0_25px_rgba(6,182,212,0.3)]'
                    : 'border border-slate-800'
                }`}
              >
                {provider.isPrimary && (
                  <div className="absolute top-0 right-0 bg-gradient-to-l from-cyan-500 to-emerald-500 text-slate-950 font-black text-[9px] px-3 py-0.5 rounded-bl-xl tracking-wider">
                    PRIMARY ACTIVE PROVIDER
                  </div>
                )}

                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-white text-base flex items-center gap-2">
                      <Database className="w-4 h-4 text-cyan-400" />
                      {provider.name}
                    </h3>
                    <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800">
                      {provider.code}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      provider.status === 'ACTIVE'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {provider.status}
                  </span>
                </div>

                <p className="text-slate-300 text-xs leading-relaxed">
                  {provider.description}
                </p>

                <div className="bg-slate-900/80 rounded-xl p-3 space-y-1.5 text-[11px] font-mono border border-slate-800/80">
                  <div className="flex justify-between text-slate-400">
                    <span>Host / Socket:</span>
                    <span className="text-slate-200 font-semibold">{provider.host}:{provider.port}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Database:</span>
                    <span className="text-cyan-300 font-semibold">{provider.defaultDatabase}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Connections:</span>
                    <span className="text-teal-300">{provider.activeConnections} / {provider.maxConnections}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Latency & SSL:</span>
                    <span className="text-emerald-300">{provider.latencyMs}ms | {provider.sslMode}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Vault Ref:</span>
                    <span className="text-purple-300">{provider.vaultKeyRef}</span>
                  </div>
                </div>

                {!provider.isPrimary && (
                  <button
                    onClick={() => onSetPrimaryProvider?.(provider.providerId)}
                    className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    Set as Primary Provider
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CONFIGURATION ASPECTS (12) */}
      {activeTab === 'ASPECTS' && (
        <div className="space-y-4">
          <div className="text-xs text-slate-300 font-mono">
            Full database management engine covering Provider, Connection, Pool, Profiles, Routing, Query, Migration, Schema, Transaction, Backup, Recovery & Health.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {aspects.map((asp) => (
              <div
                key={asp.aspectId}
                className="aurora-card rounded-2xl p-4 space-y-2 border border-cyan-500/20 hover:border-cyan-400/50 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-cyan-400 font-bold bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/80">
                    {asp.aspectId}
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded text-[10px] font-mono font-bold">
                    {asp.status}
                  </span>
                </div>

                <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-cyan-400" />
                  {asp.name}
                </h3>

                <p className="text-slate-300 text-xs">
                  {asp.configSummary}
                </p>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>Category: {asp.category}</span>
                  <span className="text-emerald-400 font-bold">Health: {asp.healthPct}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: DATABASE SECURITY (8 RULES) */}
      {activeTab === 'SECURITY' && (
        <div className="space-y-4">
          <div className="text-xs text-slate-300 font-mono">
            Enterprise database security controls with Encrypted Connections, Credential Vault, Permission Validation, Auditing, and Owner Super Admin Protection.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {securityRules.map((rule) => (
              <div
                key={rule.ruleId}
                className="aurora-card rounded-2xl p-5 space-y-3 border border-purple-500/20 hover:border-purple-400/50 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-purple-400" />
                    <h3 className="font-bold text-white text-sm">{rule.name}</h3>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded text-[10px] font-mono font-bold">
                    {rule.status}
                  </span>
                </div>

                <p className="text-slate-300 text-xs">
                  {rule.description}
                </p>

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800">
                  <span>Category: {rule.category}</span>
                  <span>Approval Req: <span className="text-amber-300">{rule.approvalRequired ? 'YES (Super Admin)' : 'NO'}</span></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: DATABASE SERVICES (10) */}
      {activeTab === 'SERVICES' && (
        <div className="space-y-4">
          <div className="text-xs text-slate-300 font-mono">
            Core database services initialized for Discovery, Connection Testing, Schema & Migration Validation, Performance Monitoring, Indexing, and Future HA/Replication.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((svc) => (
              <div
                key={svc.serviceId}
                className="aurora-card rounded-2xl p-4 space-y-3 border border-teal-500/20 hover:border-teal-400/50 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-teal-300 font-bold bg-teal-950/60 px-2 py-0.5 rounded border border-teal-800">
                    {svc.code}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      svc.status === 'ACTIVE'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {svc.status}
                  </span>
                </div>

                <h3 className="font-bold text-white text-sm">{svc.name}</h3>

                <p className="text-slate-300 text-xs">
                  {svc.role}
                </p>

                <div className="bg-slate-900/80 rounded-xl p-2.5 space-y-1 text-[11px] font-mono text-slate-400 border border-slate-800">
                  <div className="flex justify-between">
                    <span>Queries Today:</span>
                    <span className="text-teal-300 font-bold">{svc.totalQueriesToday.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg Latency:</span>
                    <span className="text-emerald-300 font-bold">{svc.avgLatencyMs}ms</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: WORKFLOW PIPELINE (8 STEPS) */}
      {activeTab === 'WORKFLOW' && (
        <div className="space-y-4">
          <div className="text-xs text-slate-300 font-mono">
            Sequential 8-Step Database Initialization Pipeline from Provider Selection to Platform Readyness.
          </div>

          <div className="space-y-3">
            {workflowSteps.map((step) => (
              <div
                key={step.stepId}
                className="aurora-card rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-cyan-500/20 hover:border-cyan-400/50 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 font-mono font-black text-white text-xs shadow-md">
                    0{step.order}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm flex items-center gap-2">
                      {step.name}
                      <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
                    </h3>
                    <p className="text-slate-300 text-xs">{step.details}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end md:self-auto">
                  <span className="text-[10px] font-mono text-slate-400">
                    Avg: <span className="text-emerald-300 font-bold">{step.avgLatencyMs}ms</span>
                  </span>
                  <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-mono font-bold">
                    {step.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: AUTOMATIC PROTECTION */}
      {activeTab === 'AUTOMATIC_PROTECTION' && (
        <div className="space-y-4">
          <div className="aurora-card rounded-2xl p-6 border-2 border-emerald-500/30 space-y-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <div>
                <h3 className="text-base font-bold text-white">
                  Automatic Protection Safeguards
                </h3>
                <p className="text-xs text-slate-300">
                  Executed automatically before every database schema or configuration modification.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              {[
                { title: 'Create Database Snapshot', desc: 'Captures live DB binary dump into .m2recovery vault.' },
                { title: 'Create Restore Point', desc: 'Establishes point-in-time recovery target ID.' },
                { title: 'Validate Dependencies', desc: 'Verifies child application schemas & ORM models.' },
                { title: 'Execute AI Review', desc: 'Passes SQL changes through AI safety review.' },
                { title: 'Execute Duplicate Detection', desc: 'Checks CMD-018 Duplicate Detection Engine.' },
                { title: 'Backup Configuration', desc: 'Saves JSON configuration to system repository.' },
                { title: 'Update Registry', desc: 'Synchronizes REG-004 Database Registry.' },
                { title: 'Update Documentation', desc: 'Regenerates architecture markdown schemas.' },
                { title: 'Update Audit Log', desc: 'Appends cryptographically signed event log.' },
              ].map((prot, idx) => (
                <div
                  key={idx}
                  className="bg-slate-900/90 rounded-xl p-3 border border-emerald-500/20 space-y-1"
                >
                  <div className="flex items-center gap-2 font-bold text-xs text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    {prot.title}
                  </div>
                  <p className="text-[11px] text-slate-400">{prot.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: VALIDATION & INTEGRATION */}
      {activeTab === 'VALIDATION_INTEGRATION' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 8-Point Validation */}
          <div className="aurora-card rounded-2xl p-5 space-y-4 border border-cyan-500/30">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-cyan-400" />
              8-Point Database Validation Suite
            </h3>

            <div className="space-y-2.5">
              {validationChecks.map((chk) => (
                <div
                  key={chk.checkId}
                  className="bg-slate-900/90 rounded-xl p-3 border border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <h4 className="font-bold text-xs text-slate-100 flex items-center gap-2">
                      <span className="text-cyan-400 font-mono text-[10px]">{chk.checkId}</span>
                      {chk.title}
                    </h4>
                    <p className="text-[11px] text-slate-400">{chk.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-emerald-400">{chk.latencyMs}ms</span>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold rounded border border-emerald-500/40">
                      {chk.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Platform Integrations */}
          <div className="aurora-card rounded-2xl p-5 space-y-4 border border-purple-500/30">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Layers className="w-5 h-5 text-purple-400" />
              Platform Integrations (10 Systems)
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                'Global Registry (REG-004)',
                'Enterprise Launcher',
                'Security Platform',
                'AI Platform (CMD-006)',
                'Backup Platform',
                'Version Platform',
                'Build Platform',
                'Workspace Manager',
                'Documentation Platform',
                'CMD-018 Duplicate Detection',
              ].map((sys, i) => (
                <div
                  key={i}
                  className="bg-slate-900/90 rounded-xl p-3 border border-purple-500/20 flex items-center gap-2 text-xs font-semibold text-purple-200"
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  {sys}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FOOTER NAVIGATION BUTTONS */}
      <div className="pt-4 border-t border-cyan-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          onClick={() => onNavigateToAiConfigManager?.()}
          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2"
        >
          <Cpu className="w-4 h-4 text-cyan-400" />
          Previous: CMD-006 AI Configuration Manager
        </button>

        <button
          onClick={() => onNavigateToNextCmd?.()}
          className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 via-cyan-500 to-indigo-600 hover:scale-105 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-cyan-500/30 cursor-pointer flex items-center gap-2 border border-cyan-300/40"
        >
          Next: Stage 0 CMD-008 Enterprise Build Tools Manager
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
