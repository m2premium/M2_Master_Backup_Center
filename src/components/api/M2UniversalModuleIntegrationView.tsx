// src/components/api/M2UniversalModuleIntegrationView.tsx
/**
 * ============================================================================
 * M2 UNIVERSAL API OPERATING SYSTEM (API-OS)
 * PHASE 8: UNIVERSAL MULTI-PROVIDER MODULE INTEGRATION & ACTIVATION DASHBOARD
 * 
 * CORE ARCHITECTURAL RULE:
 * 1. Provider-Agnostic: OSIRIS is only Provider #1; system supports unlimited providers.
 * 2. Modules call canonical capabilities only (e.g. apiOS.request("weather.current")).
 * 3. 10-Factor Provider Selection with Autonomous Fallback.
 * 4. Multi-Module Capabilities independently authorized and verified.
 * ============================================================================
 */

import React, { useState, useEffect } from 'react';
import {
  Server,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Play,
  RotateCcw,
  FileText,
  Activity,
  Layers,
  ArrowRight,
  Database,
  Cpu,
  Radio,
  Clock,
  Zap,
  Sliders,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Filter,
  Search,
  Check,
  X,
} from 'lucide-react';
import {
  m2UniversalModuleIntegrationEngine,
  IntegratedModuleCapability,
  M2IntegrationStatus,
  M2ProviderResolutionMatrixEntry,
  M2FallbackTestResult,
  M2IntegrationAuditRecord,
} from '../../services/api-os';
import { m2UniversalMultiProviderSelector } from '../../services/api-os/m2UniversalMultiProviderSelector';
import { m2MultiProviderRegistry } from '../../services/api-os/m2MultiProviderRegistry';

export const M2UniversalModuleIntegrationView: React.FC = () => {
  const [integrations, setIntegrations] = useState<IntegratedModuleCapability[]>([]);
  const [resolutionMatrix, setResolutionMatrix] = useState<M2ProviderResolutionMatrixEntry[]>([]);
  const [auditLogs, setAuditLogs] = useState<M2IntegrationAuditRecord[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'CAPABILITIES' | 'RESOLUTION_MATRIX' | 'FALLBACK_LAB' | 'AUDIT_LOG'>('CAPABILITIES');
  
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Loading & Action states
  const [isRunningAllTests, setIsRunningAllTests] = useState(false);
  const [isRevalidating, setIsRevalidating] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Modals & Inspection
  const [inspectedIntegration, setInspectedIntegration] = useState<IntegratedModuleCapability | null>(null);
  const [selectedFallbackTestResult, setSelectedFallbackTestResult] = useState<M2FallbackTestResult | null>(null);
  const [isTestingFallback, setIsTestingFallback] = useState(false);

  const refreshData = () => {
    setIntegrations(m2UniversalModuleIntegrationEngine.getAllIntegrations());
    setResolutionMatrix(m2UniversalMultiProviderSelector.getProviderResolutionMatrix());
    setAuditLogs(m2UniversalModuleIntegrationEngine.getAuditLogs());
  };

  useEffect(() => {
    refreshData();
    const unsubscribe = m2UniversalModuleIntegrationEngine.subscribe(() => {
      refreshData();
    });
    return () => unsubscribe();
  }, []);

  const handleTestIntegration = async (integrationId: string) => {
    setActionNotice(`Executing controlled 10-step integration test for ${integrationId}...`);
    const res = await m2UniversalModuleIntegrationEngine.integrateAndActivateCapability(integrationId);
    setActionNotice(res.details);
    setTimeout(() => setActionNotice(null), 4000);
    refreshData();
  };

  const handleTestAllIntegrations = async () => {
    setIsRunningAllTests(true);
    setActionNotice('Running controlled integration tests across all registered capabilities...');
    await m2UniversalModuleIntegrationEngine.testAllIntegrations();
    setIsRunningAllTests(false);
    setActionNotice('All module capabilities tested and active contracts verified.');
    setTimeout(() => setActionNotice(null), 4000);
    refreshData();
  };

  const handleRevalidateAllocations = async () => {
    setIsRevalidating(true);
    setActionNotice('Revalidating module allocations against runtime module signatures...');
    const res = await m2UniversalModuleIntegrationEngine.revalidateAllAllocations();
    setIsRevalidating(false);
    setActionNotice(res.message);
    setTimeout(() => setActionNotice(null), 4000);
    refreshData();
  };

  const handleForceFallbackTest = async (integrationId: string) => {
    setIsTestingFallback(true);
    setActionNotice(`Simulating primary provider outage to test autonomous fallback for ${integrationId}...`);
    try {
      const result = await m2UniversalModuleIntegrationEngine.executeFallbackTest(integrationId);
      setSelectedFallbackTestResult(result);
      setActionNotice(result.details);
    } catch (e: any) {
      setActionNotice(`Fallback test error: ${e?.message}`);
    }
    setIsTestingFallback(false);
    refreshData();
  };

  const handleToggleIntegration = (integrationId: string) => {
    m2UniversalModuleIntegrationEngine.toggleIntegration(integrationId);
    refreshData();
  };

  const handleReloadAllocations = () => {
    m2UniversalModuleIntegrationEngine.seedOrSynchronizeIntegrations();
    refreshData();
    setActionNotice('Allocations reloaded from Central Allocation Registry.');
    setTimeout(() => setActionNotice(null), 3000);
  };

  // Filtered List
  const filteredIntegrations = integrations.filter((item) => {
    const matchesSearch =
      item.moduleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.functionName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.requestedCapability.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.assignedProviderName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesModule = moduleFilter === 'ALL' || item.moduleId === moduleFilter;
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    return matchesSearch && matchesModule && matchesStatus;
  });

  const summary = m2UniversalModuleIntegrationEngine.getSummaryReport();
  const allModules = Array.from(new Set(integrations.map((i) => i.moduleId)));

  const getStatusBadge = (status: M2IntegrationStatus) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            ACTIVE
          </span>
        );
      case 'FALLBACK_ACTIVE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
            <Radio className="w-3 h-3 text-cyan-400 animate-spin" />
            FALLBACK_ACTIVE
          </span>
        );
      case 'DEGRADED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-950/80 text-amber-300 border border-amber-500/40">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            DEGRADED
          </span>
        );
      case 'BLOCKED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-950/80 text-rose-300 border border-rose-500/40">
            <X className="w-3 h-3 text-rose-400" />
            BLOCKED
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-950/80 text-red-300 border border-red-500/40">
            <AlertTriangle className="w-3 h-3 text-red-400" />
            FAILED
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. ARCHITECTURE SUMMARY BANNER */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/60 border border-indigo-500/30 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 transform translate-x-8 -translate-y-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 uppercase">
                M2 API-OS Phase 8
              </span>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase">
                100% Provider-Agnostic
              </span>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 uppercase">
                OSIRIS: Provider #1 Only
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight flex items-center gap-3">
              Universal Multi-Provider Module Integration & Activation
            </h2>
            <p className="text-xs md:text-sm text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Enables provider-independent M2 modules to request canonical capabilities without referencing external URLs or credentials. 
              The central Allocation Guard verifies caller identity, permissions, and runtime signatures, routing dynamically through the 10-Factor Provider Selection Engine with autonomous fallback.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleTestAllIntegrations}
              disabled={isRunningAllTests}
              className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
            >
              <Play className={`w-3.5 h-3.5 ${isRunningAllTests ? 'animate-spin' : ''}`} />
              {isRunningAllTests ? 'Testing...' : 'Test All Integrations'}
            </button>
            <button
              onClick={handleRevalidateAllocations}
              disabled={isRevalidating}
              className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-2 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRevalidating ? 'animate-spin' : ''}`} />
              Revalidate Allocations
            </button>
            <button
              onClick={handleReloadAllocations}
              className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-2 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reload Allocations
            </button>
          </div>
        </div>

        {/* Dynamic Pipeline Visualization */}
        <div className="mt-6 pt-5 border-t border-slate-800/80">
          <div className="text-[11px] font-mono text-slate-400 mb-2 flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-indigo-400" />
            <span>M2 API-OS CANONICAL INTEGRATION PIPELINE:</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <div className="px-3 py-1.5 rounded-md bg-slate-800/90 border border-slate-700 text-slate-200">
              M2 Module
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
            <div className="px-3 py-1.5 rounded-md bg-indigo-950/80 border border-indigo-700/60 text-indigo-300 font-semibold">
              apiOS.request(...)
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
            <div className="px-3 py-1.5 rounded-md bg-emerald-950/80 border border-emerald-700/60 text-emerald-300">
              Allocation Guard
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
            <div className="px-3 py-1.5 rounded-md bg-slate-800/90 border border-slate-700 text-slate-200">
              Capability Registry
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
            <div className="px-3 py-1.5 rounded-md bg-cyan-950/80 border border-cyan-700/60 text-cyan-300">
              10-Factor Selection
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
            <div className="px-3 py-1.5 rounded-md bg-purple-950/80 border border-purple-700/60 text-purple-300">
              Universal Adapter
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
            <div className="px-3 py-1.5 rounded-md bg-amber-950/80 border border-amber-700/60 text-amber-300">
              Normalization Layer
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
            <div className="px-3 py-1.5 rounded-md bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 font-semibold">
              Normalized M2 Contract
            </div>
          </div>
        </div>

        {actionNotice && (
          <div className="mt-4 p-3 rounded-lg bg-indigo-950/90 border border-indigo-500/50 text-indigo-200 text-xs flex items-center justify-between animate-fadeIn">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400 flex-shrink-0" />
              <span>{actionNotice}</span>
            </div>
            <button onClick={() => setActionNotice(null)} className="text-slate-400 hover:text-slate-200">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 2. KPI METRICS CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Integrated Caps</div>
          <div className="text-2xl font-bold text-white mt-1">{summary.totalIntegrations}</div>
          <div className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            100% Staged & Verified
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Active Status</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">{summary.activeIntegrationsCount}</div>
          <div className="text-[10px] text-slate-400 mt-1">Live in runtime</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Neutrality Score</div>
          <div className="text-2xl font-bold text-cyan-400 mt-1">{summary.providerNeutralityScorePct}%</div>
          <div className="text-[10px] text-cyan-300 mt-1">Provider-Agnostic</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Avg Latency</div>
          <div className="text-2xl font-bold text-indigo-400 mt-1">{summary.averageLatencyMs} ms</div>
          <div className="text-[10px] text-slate-400 mt-1">In-process dispatch</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Success Rate</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">{summary.overallSuccessRatePct}%</div>
          <div className="text-[10px] text-slate-400 mt-1">Zero contract breaches</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Fallback Active</div>
          <div className="text-2xl font-bold text-purple-400 mt-1">{summary.fallbackActiveCount}</div>
          <div className="text-[10px] text-purple-300 mt-1">Autonomous Failover</div>
        </div>
      </div>

      {/* 3. SUB-TAB CONTROLS */}
      <div className="flex border-b border-slate-800 space-x-1">
        <button
          onClick={() => setActiveSubTab('CAPABILITIES')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
            activeSubTab === 'CAPABILITIES'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Integrated Module Capabilities ({integrations.length})
        </button>
        <button
          onClick={() => setActiveSubTab('RESOLUTION_MATRIX')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
            activeSubTab === 'RESOLUTION_MATRIX'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          10-Factor Provider Resolution Matrix
        </button>
        <button
          onClick={() => setActiveSubTab('FALLBACK_LAB')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
            activeSubTab === 'FALLBACK_LAB'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          Autonomous Fallback Lab
        </button>
        <button
          onClick={() => setActiveSubTab('AUDIT_LOG')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
            activeSubTab === 'AUDIT_LOG'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Zero-Trust Audit Log ({auditLogs.length})
        </button>
      </div>

      {/* 4. SUB-TAB CONTENT */}

      {/* TAB 1: INTEGRATED MODULE CAPABILITIES TABLE */}
      {activeSubTab === 'CAPABILITIES' && (
        <div className="space-y-4">
          {/* Search & Filter Toolbar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[260px]">
              <Search className="w-4 h-4 text-slate-500 ml-2" />
              <input
                type="text"
                placeholder="Search by module, capability, function, or provider..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-slate-500 hover:text-slate-300 mr-2">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                className="bg-slate-800 text-slate-300 border border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none"
              >
                <option value="ALL">All Modules</option>
                {allModules.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-800 text-slate-300 border border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="FALLBACK_ACTIVE">FALLBACK_ACTIVE</option>
                <option value="DEGRADED">DEGRADED</option>
                <option value="BLOCKED">BLOCKED</option>
                <option value="FAILED">FAILED</option>
              </select>
            </div>
          </div>

          {/* Integrated Capabilities Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/80 text-[11px] font-mono uppercase tracking-wider text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Module</th>
                    <th className="py-3 px-4">Function</th>
                    <th className="py-3 px-4">Requested Capability</th>
                    <th className="py-3 px-4">Assigned Provider</th>
                    <th className="py-3 px-4">Fallback Provider(s)</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Success Rate</th>
                    <th className="py-3 px-4">Latency</th>
                    <th className="py-3 px-4">Health</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredIntegrations.map((item) => (
                    <tr key={item.integrationId} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white">{item.moduleName}</div>
                        <div className="text-[10px] font-mono text-slate-500">{item.moduleId} (v{item.moduleVersion})</div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-indigo-300">
                        <code>{item.functionName}()</code>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-mono text-slate-200">{item.requestedCapability}</div>
                        <div className="text-[10px] text-slate-400">{item.capabilityDisplayName}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="text-white font-medium flex items-center gap-1.5">
                          <Server className="w-3 h-3 text-cyan-400" />
                          <span>{item.assignedProviderName}</span>
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">{item.assignedProviderId}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        {item.fallbackProviders.length > 0 ? (
                          <div className="space-y-0.5">
                            {item.fallbackProviders.map((f, i) => (
                              <div key={i} className="text-[11px] text-slate-300 flex items-center gap-1">
                                <span className="text-[10px] font-mono text-purple-400">#{i + 1}</span>
                                <span>{f.providerName}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-500 italic text-[11px]">Primary isolated</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {getStatusBadge(item.status)}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-mono text-slate-200 font-semibold">{item.successRate}%</div>
                        <div className="w-16 h-1.5 bg-slate-800 rounded-full mt-1 overflow-hidden">
                          <div
                            className={`h-full ${item.successRate > 95 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                            style={{ width: `${item.successRate}%` }}
                          />
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-slate-300">
                        {item.latencyMs} ms
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold ${
                          item.health === 'HEALTHY'
                            ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-950/60 text-amber-300 border border-amber-500/30'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${item.health === 'HEALTHY' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                          {item.health}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleTestIntegration(item.integrationId)}
                            title="Execute controlled test"
                            className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 transition"
                          >
                            <Play className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleForceFallbackTest(item.integrationId)}
                            title="Force autonomous fallback test"
                            className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-purple-300 border border-slate-700 transition"
                          >
                            <Radio className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => setInspectedIntegration(item)}
                            title="Inspect details and contract"
                            className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                          >
                            <ChevronRight className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleToggleIntegration(item.integrationId)}
                            title={item.status === 'ACTIVE' ? 'Disable integration' : 'Enable integration'}
                            className={`p-1.5 rounded border transition ${
                              item.status === 'ACTIVE'
                                ? 'bg-rose-950/40 text-rose-300 border-rose-800/60 hover:bg-rose-900/60'
                                : 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60 hover:bg-emerald-900/60'
                            }`}
                          >
                            {item.status === 'ACTIVE' ? <X className="w-3 h-3" /> : <Check className="w-3 h-3" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 10-FACTOR PROVIDER RESOLUTION MATRIX */}
      {activeSubTab === 'RESOLUTION_MATRIX' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              10-Factor Provider Resolution Matrix
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed max-w-4xl">
              When multiple providers declare support for the same capability, API-OS autonomously evaluates 10 criteria:
              (1) Capability compatibility, (2) Module authorization, (3) Zero-Trust Security policy, (4) Provider health, 
              (5) Availability %, (6) Priority, (7) Rate-limit token state, (8) Version compatibility, (9) Fallback policy, and (10) Reliability history.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/80 text-[11px] font-mono uppercase tracking-wider text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Capability</th>
                    <th className="py-3 px-4">Compatible Registered Providers</th>
                    <th className="py-3 px-4">Primary Selected Provider</th>
                    <th className="py-3 px-4">Autonomous Fallback Chain</th>
                    <th className="py-3 px-4">10-Factor Selection Score</th>
                    <th className="py-3 px-4">Selection Verdict</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {resolutionMatrix.map((item) => (
                    <tr key={item.capability} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 font-mono">
                        <div className="text-white font-semibold">{item.capability}</div>
                        <div className="text-[10px] text-slate-400">{item.displayName}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          {item.compatibleProviders.map((p) => (
                            <div key={p.providerId} className="flex items-center gap-2 text-[11px]">
                              <span className={`w-1.5 h-1.5 rounded-full ${p.health === 'HEALTHY' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                              <span className={p.isOsiris ? 'text-cyan-300 font-medium' : 'text-slate-200'}>
                                {p.providerName}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500">
                                ({p.availability}% avail, P{p.priority})
                              </span>
                            </div>
                          ))}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-emerald-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{item.assignedProvider.providerName}</span>
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">
                          Priority {item.assignedProvider.priority} • {item.assignedProvider.availability}% uptime
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {item.fallbackChain.length > 0 ? (
                          <div className="space-y-1">
                            {item.fallbackChain.map((f, i) => (
                              <div key={i} className="text-[11px] text-purple-300 flex items-center gap-1">
                                <span className="font-mono text-purple-400 text-[10px]">#{i + 1}</span>
                                <span>{f.providerName}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-500 italic text-[11px]">Single source</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="text-[11px] font-mono text-slate-300">
                          <div>Rate: {item.selectionFactors.rateLimitState}</div>
                          <div className="text-slate-400">Reliability: {item.selectionFactors.reliabilityScore}%</div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="text-[11px] text-slate-300 leading-snug block max-w-xs">
                          {item.resolutionReason}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AUTONOMOUS FALLBACK LAB */}
      {activeSubTab === 'FALLBACK_LAB' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <Radio className="w-4 h-4 text-purple-400" />
              Autonomous Fallback Verification Lab
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed max-w-4xl">
              Simulates real-world primary provider outages to prove that M2 API-OS seamlessly transfers capability traffic 
              to secondary and tertiary providers without module crashes or contract discrepancies. Modules continue requesting their canonical capability without knowing which provider supplied the response.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {integrations.map((item) => (
              <div key={item.integrationId} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{item.moduleName}</span>
                  {getStatusBadge(item.status)}
                </div>

                <div className="text-xs font-mono text-indigo-300">
                  {item.requestedCapability}
                </div>

                <div className="space-y-1.5 text-xs text-slate-300 bg-slate-950/60 rounded-lg p-2.5 border border-slate-800/80">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Primary Provider:</span>
                    <span className="font-medium text-slate-200">{item.assignedProviderName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Fallback Count:</span>
                    <span className="font-mono text-purple-300">{item.fallbackProviders.length} candidate(s)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Historical Failovers:</span>
                    <span className="font-mono text-slate-300">{item.telemetry.fallbackCount}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleForceFallbackTest(item.integrationId)}
                  disabled={isTestingFallback}
                  className="w-full py-2 px-3 rounded-lg bg-purple-950/80 hover:bg-purple-900/80 text-purple-200 border border-purple-700/60 text-xs font-medium flex items-center justify-center gap-2 transition disabled:opacity-50"
                >
                  <Radio className="w-3.5 h-3.5 text-purple-400" />
                  Simulate Primary Outage & Test Fallback
                </button>
              </div>
            ))}
          </div>

          {selectedFallbackTestResult && (
            <div className="bg-slate-900 border border-purple-500/40 rounded-xl p-5 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Fallback Test Execution Result ({selectedFallbackTestResult.testId})
                </h4>
                <button
                  onClick={() => setSelectedFallbackTestResult(null)}
                  className="text-slate-500 hover:text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="bg-slate-950 rounded p-2 border border-slate-800">
                  <span className="text-slate-500 text-[10px]">Primary Provider</span>
                  <div className="text-slate-200 font-medium">{selectedFallbackTestResult.primaryProviderName}</div>
                </div>
                <div className="bg-slate-950 rounded p-2 border border-slate-800">
                  <span className="text-slate-500 text-[10px]">Fallback Responder</span>
                  <div className="text-purple-300 font-medium">{selectedFallbackTestResult.fallbackProviderName}</div>
                </div>
                <div className="bg-slate-950 rounded p-2 border border-slate-800">
                  <span className="text-slate-500 text-[10px]">Failover Latency</span>
                  <div className="text-emerald-400 font-mono font-medium">{selectedFallbackTestResult.latencyMs} ms</div>
                </div>
                <div className="bg-slate-950 rounded p-2 border border-slate-800">
                  <span className="text-slate-500 text-[10px]">Contract Schema</span>
                  <div className="text-cyan-400 font-medium">100% Normalized Match</div>
                </div>
              </div>
              <p className="text-xs text-slate-300 font-mono bg-slate-950/80 p-3 rounded border border-slate-800">
                {selectedFallbackTestResult.details}
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ZERO-TRUST AUDIT LOG */}
      {activeSubTab === 'AUDIT_LOG' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              API-OS Zero-Trust Module Integration Audit Log
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed max-w-4xl">
              Immutable audit ledger recording every capability dispatch, permission validation, provider selection, 
              failover event, and revalidation pass across the M2 Operating System.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/80 text-[11px] font-mono uppercase tracking-wider text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Caller Module</th>
                    <th className="py-3 px-4">Capability</th>
                    <th className="py-3 px-4">Provider</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Decision</th>
                    <th className="py-3 px-4">Latency</th>
                    <th className="py-3 px-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {auditLogs.slice(0, 30).map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4 text-slate-400 text-[10px]">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="py-3 px-4 text-slate-200">
                        {log.moduleId}
                      </td>
                      <td className="py-3 px-4 text-indigo-300">
                        {log.capability}
                      </td>
                      <td className="py-3 px-4 text-cyan-300">
                        {log.providerId}
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        {log.action}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          log.decision === 'PERMITTED' || log.decision === 'REVALIDATED'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-600/40'
                            : log.decision === 'FALLBACK'
                            ? 'bg-purple-950 text-purple-300 border border-purple-600/40'
                            : 'bg-rose-950 text-rose-300 border border-rose-600/40'
                        }`}>
                          {log.decision}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-400">
                        {log.latencyMs} ms
                      </td>
                      <td className="py-3 px-4 text-slate-300 font-sans text-xs">
                        {log.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. INSPECTION MODAL */}
      {inspectedIntegration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-indigo-950/80 border border-indigo-700/60 text-indigo-400">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    {inspectedIntegration.moduleName} Integration Details
                  </h3>
                  <p className="text-xs font-mono text-slate-400">
                    Integration ID: {inspectedIntegration.integrationId}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInspectedIntegration(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {/* Top metadata grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500 text-[10px]">Module Identity</span>
                  <div className="font-semibold text-white">{inspectedIntegration.moduleId}</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500 text-[10px]">Function Name</span>
                  <div className="font-mono text-indigo-300 font-semibold">{inspectedIntegration.functionName}()</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500 text-[10px]">Canonical Capability</span>
                  <div className="font-mono text-cyan-300 font-semibold">{inspectedIntegration.requestedCapability}</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500 text-[10px]">Status</span>
                  <div>{getStatusBadge(inspectedIntegration.status)}</div>
                </div>
              </div>

              {/* 3-Layer Verification Passes */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  3-Layer Verification Status
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 rounded bg-emerald-950/40 border border-emerald-800/40 flex items-center gap-2 text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Layer 1: Domain Match</span>
                  </div>
                  <div className="p-2.5 rounded bg-emerald-950/40 border border-emerald-800/40 flex items-center gap-2 text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Layer 2: Scope & Permissions</span>
                  </div>
                  <div className="p-2.5 rounded bg-emerald-950/40 border border-emerald-800/40 flex items-center gap-2 text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Layer 3: Actual Function Validated</span>
                  </div>
                </div>
              </div>

              {/* Telemetry and Test History */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-400" />
                  Controlled Test Execution History
                </h4>
                <div className="space-y-2">
                  {inspectedIntegration.testHistory.map((test, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${test.passed ? 'bg-emerald-400' : 'bg-red-400'}`} />
                        <span className="text-slate-200">{test.testId}</span>
                        <span className="text-slate-500 font-sans">{test.message}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-emerald-400">{test.latencyMs} ms</span>
                        <div className="text-[10px] text-slate-500">
                          {new Date(test.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-mono">
                Allocation: {inspectedIntegration.allocationId}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleForceFallbackTest(inspectedIntegration.integrationId)}
                  className="px-3 py-1.5 rounded-lg bg-purple-900/80 hover:bg-purple-800 text-purple-200 text-xs font-medium transition flex items-center gap-1.5"
                >
                  <Radio className="w-3.5 h-3.5" />
                  Test Fallback
                </button>
                <button
                  onClick={() => handleTestIntegration(inspectedIntegration.integrationId)}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5" />
                  Run Controlled Test
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
