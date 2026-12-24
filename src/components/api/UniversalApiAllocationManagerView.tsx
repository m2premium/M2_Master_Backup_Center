// src/components/api/UniversalApiAllocationManagerView.tsx
/**
 * ============================================================================
 * M2 UNIVERSAL API ALLOCATION MANAGER VIEW
 * Version: 1.0.0 (Alpha / Development)
 * 
 * Centralized Authorized API Allocation Management Console
 * Allows Super Admins and Platform Architects to:
 * - View & search all module-to-capability allocations
 * - Filter by Module, Provider, Capability, Status
 * - Add / Edit / Enable / Disable allocations
 * - Verify & test allocations
 * - Review Zero-Trust permissions, providers, and endpoints
 * - Run the 17-Point Full Verification Suite & inspect authoritative report
 * - Apply Provider Allocation Updates without code changes
 * - Create Versioned Snapshots, Rollback, Import and Export JSON configurations
 * - Inspect live Audit Logs
 * ============================================================================
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Layers,
  Search,
  Filter,
  Plus,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Download,
  Upload,
  Play,
  Check,
  Eye,
  Edit2,
  Trash2,
  Lock,
  Server,
  Zap,
  Cpu,
  Activity,
  FileCode,
  Copy,
  ChevronRight,
  Database,
  ArrowRight,
  CheckCheck,
  RefreshCw,
  Flame,
  Sliders,
  History,
  Archive,
  Sparkles,
} from 'lucide-react';
import {
  m2ApiAllocationRegistry,
  M2ModuleApiAllocation,
  M2AllocationStatus,
  M2AllocationValidationReport,
  M2ProviderAllocationUpdateRequest,
  M2AllocationRegistrySnapshot,
  M2AllocationAuditRecord,
} from '../../services/api-os';
import { m2AuthoritativeModuleRegistryService } from '../../services/m2AuthoritativeModuleRegistryService';
import { m2MultiProviderRegistry } from '../../services/api-os/m2ProviderRegistry';
import { m2CapabilityRegistry } from '../../services/api-os/m2CapabilityRegistry';
import { M2RuntimeAllocationGuardView } from './M2RuntimeAllocationGuardView';
import { M2UniversalModuleIntegrationView } from './M2UniversalModuleIntegrationView';
import { M2ApiOsPhase9VerificationView } from './M2ApiOsPhase9VerificationView';
import { M2ApiOsPhase10HardeningView } from './M2ApiOsPhase10HardeningView';
import { M2ApiOsPhase11FreezeView } from './M2ApiOsPhase11FreezeView';

export const UniversalApiAllocationManagerView: React.FC = () => {
  const [allocations, setAllocations] = useState<M2ModuleApiAllocation[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModuleFilter, setSelectedModuleFilter] = useState<string>('ALL');
  const [selectedProviderFilter, setSelectedProviderFilter] = useState<string>('ALL');
  const [selectedCapabilityFilter, setSelectedCapabilityFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');

  // Active view tab inside manager
  const [managerTab, setManagerTab] = useState<
    'ALLOCATIONS' | 'VALIDATION_REPORT' | 'RUNTIME_GUARD' | 'PHASE8_INTEGRATION' | 'PHASE9_TESTING' | 'PHASE10_HARDENING' | 'PHASE11_FREEZE' | 'PROVIDER_UPDATE' | 'SNAPSHOTS' | 'AUDIT_LOG'
  >('ALLOCATIONS');

  // Selected item for detailed view/modal
  const [inspectedAlloc, setInspectedAlloc] = useState<M2ModuleApiAllocation | null>(null);
  const [editingAlloc, setEditingAlloc] = useState<M2ModuleApiAllocation | null>(null);
  const [isAddingAlloc, setIsAddingAlloc] = useState(false);

  // New allocation form state
  const [newAllocForm, setNewAllocForm] = useState<Partial<M2ModuleApiAllocation>>({
    allocationId: `ALC-CUSTOM-${Date.now().toString(36).slice(-4).toUpperCase()}`,
    moduleId: 'MODULE-011',
    capabilityId: 'satellite.position',
    providerId: 'osiris-provider-01',
    apiId: 'osiris-planetary-api',
    apiEndpoint: '/api/satellites',
    permissions: ['PERM_API_ACCESS'],
    priority: 1,
    status: 'ACTIVE',
    version: '1.0.0',
    isProtected: false,
    safetyNotes: 'Standard module allocation',
  });

  // Provider Update Engine state
  const [providerUpdateInput, setProviderUpdateInput] = useState<string>(
    JSON.stringify(
      {
        providerName: 'Galactic Weather Satellite Grid',
        apiList: [{ apiId: 'galactic-weather-api', apiName: 'Galactic Atmospheric API', version: '2.0.0' }],
        endpointList: [
          { endpointId: 'ep-galt-01', path: '/api/v2/atmospheric/forecast', method: 'GET', capabilityId: 'weather.data' },
        ],
        capabilities: ['weather.data'],
        moduleAllocations: [
          { moduleId: 'MODULE-011', capabilityId: 'weather.data', permissions: ['PERM_API_ACCESS'], priority: 2 },
          { moduleId: 'M2-HEALTH-CHECK', capabilityId: 'weather.data', permissions: ['PERM_API_ACCESS'], priority: 2 },
        ],
        authentication: { type: 'ZERO_TRUST' },
        permissions: ['PERM_API_ACCESS'],
        priority: 2,
        fallback: { fallbackPriority: 2, fallbackProviderId: 'open-meteo-05' },
        activation: true,
      },
      null,
      2
    )
  );
  const [providerUpdateResult, setProviderUpdateResult] = useState<{
    success: boolean;
    message: string;
    allocationsCreated: number;
    details: string[];
  } | null>(null);

  // 17-Point Validation State
  const [validationReport, setValidationReport] = useState<M2AllocationValidationReport | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  // Import / Export State
  const [importJsonText, setImportJsonText] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [snapshotDescription, setSnapshotDescription] = useState('');

  // Snapshots & Audits
  const [snapshots, setSnapshots] = useState<M2AllocationRegistrySnapshot[]>([]);
  const [auditLogs, setAuditLogs] = useState<M2AllocationAuditRecord[]>([]);

  // Test Simulation State
  const [testResult, setTestResult] = useState<{
    allocId: string;
    status: 'SUCCESS' | 'BLOCKED';
    message: string;
    resolvedChain: string[];
    timestamp: string;
  } | null>(null);

  // Load and subscribe to Registry updates
  const refreshData = () => {
    setAllocations(m2ApiAllocationRegistry.getAllAllocations());
    setSnapshots(m2ApiAllocationRegistry.getSnapshots());
    setAuditLogs(m2ApiAllocationRegistry.getAuditLogs());
  };

  useEffect(() => {
    refreshData();
    const unsub = m2ApiAllocationRegistry.subscribe(refreshData);
    // Run initial 17-point validation on mount
    const report = m2ApiAllocationRegistry.run17PointValidation();
    setValidationReport(report);
    return unsub;
  }, []);

  const authoritativeModules = useMemo(
    () => m2AuthoritativeModuleRegistryService.getAllRealModules(),
    []
  );

  const registeredProviders = useMemo(
    () => m2MultiProviderRegistry.getAllProviders(),
    []
  );

  const registeredCapabilities = useMemo(
    () => m2CapabilityRegistry.getAllCapabilities(),
    []
  );

  // Filtering
  const filteredAllocations = useMemo(() => {
    return allocations.filter((alloc) => {
      // Search
      const matchesSearch =
        !searchQuery ||
        alloc.allocationId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alloc.capabilityId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alloc.moduleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alloc.moduleId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alloc.providerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alloc.apiEndpoint.toLowerCase().includes(searchQuery.toLowerCase());

      // Module Filter
      const matchesModule =
        selectedModuleFilter === 'ALL' ||
        alloc.moduleId.toUpperCase() === selectedModuleFilter.toUpperCase();

      // Provider Filter
      const matchesProvider =
        selectedProviderFilter === 'ALL' ||
        alloc.providerId.toLowerCase() === selectedProviderFilter.toLowerCase();

      // Capability Filter
      const matchesCapability =
        selectedCapabilityFilter === 'ALL' ||
        alloc.capabilityId.toLowerCase() === selectedCapabilityFilter.toLowerCase();

      // Status Filter
      const matchesStatus =
        selectedStatusFilter === 'ALL' || alloc.status === selectedStatusFilter;

      return matchesSearch && matchesModule && matchesProvider && matchesCapability && matchesStatus;
    });
  }, [
    allocations,
    searchQuery,
    selectedModuleFilter,
    selectedProviderFilter,
    selectedCapabilityFilter,
    selectedStatusFilter,
  ]);

  // Distinct Filter Options
  const moduleOptions = useMemo(() => {
    const set = new Set<string>();
    allocations.forEach((a) => set.add(a.moduleId));
    return Array.from(set);
  }, [allocations]);

  const providerOptions = useMemo(() => {
    const set = new Set<string>();
    allocations.forEach((a) => set.add(a.providerId));
    return Array.from(set);
  }, [allocations]);

  const capabilityOptions = useMemo(() => {
    const set = new Set<string>();
    allocations.forEach((a) => set.add(a.capabilityId));
    return Array.from(set);
  }, [allocations]);

  // Execute 17-Point Validation
  const handleRunValidation = () => {
    setIsValidating(true);
    setTimeout(() => {
      const rep = m2ApiAllocationRegistry.run17PointValidation();
      setValidationReport(rep);
      setIsValidating(false);
    }, 200);
  };

  // Toggle Status
  const handleToggleStatus = (alloc: M2ModuleApiAllocation) => {
    const nextStatus: M2AllocationStatus = alloc.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    m2ApiAllocationRegistry.toggleAllocationStatus(alloc.allocationId, nextStatus);
  };

  // Delete Allocation
  const handleDelete = (allocId: string) => {
    if (confirm(`Delete allocation record '${allocId}'?`)) {
      m2ApiAllocationRegistry.deleteAllocation(allocId);
    }
  };

  // Create Snapshot
  const handleCreateSnapshot = () => {
    const desc = snapshotDescription.trim() || `Manual Snapshot at ${new Date().toLocaleTimeString()}`;
    m2ApiAllocationRegistry.createSnapshot(desc);
    setSnapshotDescription('');
    alert('Allocation snapshot created successfully.');
  };

  // Rollback Snapshot
  const handleRollback = (snapshotId: string) => {
    if (confirm(`Roll back to snapshot '${snapshotId}'? All current allocations will be overwritten.`)) {
      const res = m2ApiAllocationRegistry.rollbackSnapshot(snapshotId);
      if (res.success) {
        alert(res.message);
        handleRunValidation();
      } else {
        alert(`Error: ${res.message}`);
      }
    }
  };

  // Export JSON
  const handleExportJson = () => {
    const json = m2ApiAllocationRegistry.exportConfiguration();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `m2-api-allocations-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON
  const handleImportJson = () => {
    if (!importJsonText.trim()) return;
    const res = m2ApiAllocationRegistry.importConfiguration(importJsonText);
    setImportStatus(res.message);
    if (res.success) {
      setImportJsonText('');
      handleRunValidation();
    }
  };

  // Apply Provider Allocation Update
  const handleApplyProviderUpdate = () => {
    try {
      const parsed: M2ProviderAllocationUpdateRequest = JSON.parse(providerUpdateInput);
      const res = m2ApiAllocationRegistry.applyProviderAllocationUpdate(parsed);
      setProviderUpdateResult(res);
      if (res.success) {
        handleRunValidation();
      }
    } catch (e: any) {
      setProviderUpdateResult({
        success: false,
        message: `JSON Parse Failure: ${e.message}`,
        allocationsCreated: 0,
        details: [e.message],
      });
    }
  };

  // Test Single Allocation
  const handleTestAllocation = (alloc: M2ModuleApiAllocation) => {
    const res = m2ApiAllocationRegistry.resolveProvidersForCapability(
      alloc.capabilityId,
      alloc.moduleId
    );
    const chain: string[] = [alloc.providerName];
    if (alloc.fallbackProviderId) {
      chain.push(`Fallback: ${alloc.fallbackProviderId}`);
    }

    setTestResult({
      allocId: alloc.allocationId,
      status: res.authorized ? 'SUCCESS' : 'BLOCKED',
      message: res.authorized
        ? `Capability '${alloc.capabilityId}' authorized for module '${alloc.moduleName}'. Zero-Trust permissions verified: [${alloc.permissions.join(', ')}].`
        : res.reason || 'Authorization rejected by security policy.',
      resolvedChain: chain,
      timestamp: new Date().toLocaleTimeString(),
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Universal Allocation Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 rounded-xl p-5 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-xs font-bold tracking-wider rounded-md uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                M2 API-OS CENTRAL ALLOCATION REGISTRY
              </span>
              <span className="px-2 py-0.5 text-xs font-semibold rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                CENTRALIZED
              </span>
              <span className="px-2 py-0.5 text-xs font-mono rounded bg-slate-800 text-slate-300 border border-slate-700">
                v1.0.0-ALPHA
              </span>
            </div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              Universal API Allocation Engine
            </h2>
            <p className="text-xs text-slate-300 max-w-3xl">
              Centralized configuration-driven allocation matrix mapping{' '}
              <strong className="text-indigo-300">Providers → APIs → Capabilities → M2 Modules → Permissions → Status</strong>.
              Modules dynamically query stable M2 capabilities without knowing external endpoints or secrets.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleRunValidation}
              disabled={isValidating}
              className="px-3 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 shadow-lg transition-all"
            >
              <ShieldCheck className={`w-3.5 h-3.5 ${isValidating ? 'animate-spin' : ''}`} />
              Run 17-Point Audit
            </button>
            <button
              onClick={handleExportJson}
              className="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-all"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              Export JSON
            </button>
          </div>
        </div>

        {/* Global Statistics Pill Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-4 pt-4 border-t border-indigo-500/20 text-xs">
          <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/60">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Total Allocations</span>
            <span className="text-base font-bold text-white">{allocations.length}</span>
          </div>
          <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/60">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">OSIRIS Provider #1</span>
            <span className="text-base font-bold text-cyan-400">
              {allocations.filter((a) => a.providerId === 'osiris-provider-01').length}
            </span>
          </div>
          <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/60">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Multi-Provider Redundancy</span>
            <span className="text-base font-bold text-emerald-400">
              {validationReport?.multiProviderCapabilitySupport ?? 5} Caps
            </span>
          </div>
          <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/60">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Shared Multi-Module</span>
            <span className="text-base font-bold text-indigo-300">
              {validationReport?.multiModuleCapabilitySupport ?? 5} Caps
            </span>
          </div>
          <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/60">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Authoritative Modules</span>
            <span className="text-base font-bold text-amber-300">{authoritativeModules.length}</span>
          </div>
          <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/60">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Validation Health</span>
            <span className="text-base font-bold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 inline" />
              {validationReport?.isReadyForCentralizedIntegration ? '100% READY' : 'REPAIRS REQ'}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 flex-wrap">
        <button
          onClick={() => setManagerTab('ALLOCATIONS')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
            managerTab === 'ALLOCATIONS'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Active Allocations ({filteredAllocations.length})
        </button>

        <button
          onClick={() => setManagerTab('VALIDATION_REPORT')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
            managerTab === 'VALIDATION_REPORT'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          17-Point Audit Report
          {validationReport?.failedChecks === 0 && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
          )}
        </button>

        <button
          id="btn-tab-runtime-guard"
          onClick={() => setManagerTab('RUNTIME_GUARD')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
            managerTab === 'RUNTIME_GUARD'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
          Phase 6: Runtime Guard & Verification
        </button>

        <button
          id="btn-tab-phase8-integration"
          onClick={() => setManagerTab('PHASE8_INTEGRATION')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
            managerTab === 'PHASE8_INTEGRATION'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'bg-slate-800/80 text-emerald-300 hover:bg-slate-800 border border-slate-700'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          Phase 8: Universal Module Integration
        </button>

        <button
          id="btn-tab-phase9-testing"
          onClick={() => setManagerTab('PHASE9_TESTING')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
            managerTab === 'PHASE9_TESTING'
              ? 'bg-cyan-500 text-slate-950 font-black shadow-md'
              : 'bg-slate-800/80 text-cyan-300 hover:bg-slate-800 border border-slate-700'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
          Phase 9: Universal E2E Testing (A–U)
        </button>

        <button
          id="btn-tab-phase10-hardening"
          onClick={() => setManagerTab('PHASE10_HARDENING')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
            managerTab === 'PHASE10_HARDENING'
              ? 'bg-purple-600 text-white font-black shadow-md'
              : 'bg-slate-800/80 text-purple-300 hover:bg-slate-800 border border-slate-700'
          }`}
        >
          <Flame className="w-3.5 h-3.5 text-purple-400" />
          Phase 10: Operational Hardening
        </button>

        <button
          id="btn-tab-phase11-freeze"
          onClick={() => setManagerTab('PHASE11_FREEZE')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
            managerTab === 'PHASE11_FREEZE'
              ? 'bg-cyan-500 text-slate-950 font-black shadow-md'
              : 'bg-slate-800/80 text-cyan-300 hover:bg-slate-800 border border-slate-700'
          }`}
        >
          <Lock className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          Phase 11: Final Architecture Freeze
        </button>

        <button
          onClick={() => setManagerTab('PROVIDER_UPDATE')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
            managerTab === 'PROVIDER_UPDATE'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700'
          }`}
        >
          <Sliders className="w-3.5 h-3.5 text-cyan-400" />
          Provider Allocation Update Engine
        </button>

        <button
          onClick={() => setManagerTab('SNAPSHOTS')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
            managerTab === 'SNAPSHOTS'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700'
          }`}
        >
          <Archive className="w-3.5 h-3.5 text-amber-400" />
          Snapshots & Versioning ({snapshots.length})
        </button>

        <button
          onClick={() => setManagerTab('AUDIT_LOG')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
            managerTab === 'AUDIT_LOG'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700'
          }`}
        >
          <History className="w-3.5 h-3.5 text-slate-400" />
          Audit Ledger ({auditLogs.length})
        </button>
      </div>

      {/* =================================================================== */}
      {/* TAB 1: ALLOCATIONS LIST & MANAGEMENT */}
      {/* =================================================================== */}
      {managerTab === 'ALLOCATIONS' && (
        <div className="space-y-4">
          {/* Search & Filter Controls */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-3">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search allocations by ID, capability, module, provider, endpoint..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-800/90 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                onClick={() => setIsAddingAlloc(true)}
                className="px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5 transition-all whitespace-nowrap shadow-md"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Allocation
              </button>
            </div>

            {/* Filter Dropdowns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800 text-xs">
              <div>
                <label className="text-slate-400 text-[11px] block mb-1 font-medium">Filter by Module</label>
                <select
                  value={selectedModuleFilter}
                  onChange={(e) => setSelectedModuleFilter(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="ALL">All Modules ({allocations.length})</option>
                  {moduleOptions.map((modId) => {
                    const mod = authoritativeModules.find((m) => m.id === modId);
                    return (
                      <option key={modId} value={modId}>
                        {mod?.name || modId} ({modId})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-1 font-medium">Filter by Provider</label>
                <select
                  value={selectedProviderFilter}
                  onChange={(e) => setSelectedProviderFilter(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="ALL">All Providers</option>
                  {providerOptions.map((pid) => (
                    <option key={pid} value={pid}>
                      {pid}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-1 font-medium">Filter by Capability</label>
                <select
                  value={selectedCapabilityFilter}
                  onChange={(e) => setSelectedCapabilityFilter(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="ALL">All Capabilities</option>
                  {capabilityOptions.map((cap) => (
                    <option key={cap} value={cap}>
                      {cap}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-1 font-medium">Filter by Status</label>
                <select
                  value={selectedStatusFilter}
                  onChange={(e) => setSelectedStatusFilter(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="STANDBY">STANDBY</option>
                  <option value="INACTIVE">INACTIVE</option>
                  <option value="QUARANTINED">QUARANTINED</option>
                </select>
              </div>
            </div>
          </div>

          {/* Test Result Live Banner */}
          {testResult && (
            <div
              className={`p-3 rounded-xl border flex items-start justify-between gap-3 text-xs ${
                testResult.status === 'SUCCESS'
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
              }`}
            >
              <div className="flex items-start gap-2">
                {testResult.status === 'SUCCESS' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400 mt-0.5" />
                )}
                <div>
                  <span className="font-bold uppercase tracking-wider block">
                    Allocation Test: {testResult.allocId} — {testResult.status} ({testResult.timestamp})
                  </span>
                  <p className="mt-0.5">{testResult.message}</p>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-300">
                    <span className="font-semibold text-slate-400">Resolution Chain:</span>
                    {testResult.resolvedChain.map((p, i) => (
                      <span key={i} className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setTestResult(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
          )}

          {/* Allocations Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-800/80 text-slate-400 text-[11px] uppercase font-semibold border-b border-slate-700">
                  <tr>
                    <th className="py-3 px-4">Allocation ID</th>
                    <th className="py-3 px-4">M2 Module</th>
                    <th className="py-3 px-4">Capability</th>
                    <th className="py-3 px-4">Primary Provider</th>
                    <th className="py-3 px-4">Endpoint</th>
                    <th className="py-3 px-4">Permissions</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredAllocations.map((alloc) => (
                    <tr
                      key={alloc.allocationId}
                      className="hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-medium text-indigo-300 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {alloc.isProtected && (
                            <span title="System Protected">
                              <Lock className="w-3 h-3 text-amber-400" />
                            </span>
                          )}
                          {alloc.allocationId}
                        </div>
                      </td>

                      <td className="py-3 px-4 font-medium text-white whitespace-nowrap">
                        <div>
                          <span>{alloc.moduleName}</span>
                          <span className="text-[10px] text-slate-400 block font-mono">
                            {alloc.moduleId}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded font-mono text-[11px] bg-slate-800 text-indigo-300 border border-slate-700">
                          {alloc.capabilityId}
                        </span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <div>
                          <span className="text-slate-200">{alloc.providerName}</span>
                          {alloc.fallbackProviderId && (
                            <span className="text-[10px] text-slate-400 block flex items-center gap-1 mt-0.5">
                              <RotateCcw className="w-2.5 h-2.5 text-cyan-400" />
                              Fallback: {alloc.fallbackProviderId}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono text-slate-400 text-[11px] whitespace-nowrap">
                        {alloc.apiEndpoint}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1 flex-wrap max-w-xs">
                          {alloc.permissions.slice(0, 2).map((perm, idx) => (
                            <span
                              key={idx}
                              className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300 border border-slate-700"
                            >
                              {perm}
                            </span>
                          ))}
                          {alloc.permissions.length > 2 && (
                            <span className="text-[10px] text-slate-400">
                              +{alloc.permissions.length - 2}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            alloc.status === 'ACTIVE'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : alloc.status === 'STANDBY'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          {alloc.status}
                        </span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleTestAllocation(alloc)}
                            title="Test & Verify Allocation"
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                          >
                            <Play className="w-3.5 h-3.5 text-emerald-400" />
                          </button>

                          <button
                            onClick={() => setInspectedAlloc(alloc)}
                            title="Inspect Allocation Details"
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5 text-indigo-400" />
                          </button>

                          <button
                            onClick={() => handleToggleStatus(alloc)}
                            title={alloc.status === 'ACTIVE' ? 'Disable' : 'Enable'}
                            className={`p-1 rounded transition-colors ${
                              alloc.status === 'ACTIVE'
                                ? 'bg-amber-950/60 hover:bg-amber-900/60 text-amber-400'
                                : 'bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-400'
                            }`}
                          >
                            {alloc.status === 'ACTIVE' ? (
                              <XCircle className="w-3.5 h-3.5" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {!alloc.isProtected && (
                            <button
                              onClick={() => handleDelete(alloc.allocationId)}
                              title="Delete Allocation"
                              className="p-1 rounded bg-rose-950/60 hover:bg-rose-900/60 text-rose-400 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredAllocations.length === 0 && (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No allocations matching search criteria.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: 17-POINT FULL VALIDATION REPORT */}
      {/* =================================================================== */}
      {managerTab === 'VALIDATION_REPORT' && validationReport && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider block">
                  Authoritative Verification Engine
                </span>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  API ALLOCATION REGISTRY REPORT
                </h3>
                <span className="text-xs text-slate-400">
                  Executed at {new Date(validationReport.timestamp).toLocaleString()}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleRunValidation}
                  disabled={isValidating}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 transition-all shadow"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isValidating ? 'animate-spin' : ''}`} />
                  Re-Verify 17 Invariants
                </button>
              </div>
            </div>

            {/* Final Declaration Banner */}
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 ${
                validationReport.isReadyForCentralizedIntegration
                  ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                  : 'bg-rose-950/40 border-rose-500/50 text-rose-200'
              }`}
            >
              {validationReport.isReadyForCentralizedIntegration ? (
                <CheckCheck className="w-6 h-6 text-emerald-400 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-rose-400 flex-shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <span className="text-sm font-bold tracking-wide uppercase">
                  {validationReport.finalArchitectureStatus}
                </span>
                <p className="text-xs text-slate-300">
                  {validationReport.isReadyForCentralizedIntegration
                    ? 'All 17 authoritative invariants passed with zero fatal errors. The API Allocation Registry is actively enforcing centralized capability mapping for all M2 modules.'
                    : 'Critical validation failures detected. Review the required repairs below before proceeding.'}
                </p>
              </div>
            </div>

            {/* Detailed Summary Matrix (Items 1 through 17) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">1. Registered Modules</span>
                <span className="text-sm font-bold text-white">
                  {validationReport.totalRegisteredModules} Real Modules
                </span>
              </div>
              <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">2. Registered Providers</span>
                <span className="text-sm font-bold text-white">
                  {validationReport.totalRegisteredProviders} Universal Providers
                </span>
              </div>
              <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">3. Registered APIs</span>
                <span className="text-sm font-bold text-white">{validationReport.totalRegisteredApis} API Families</span>
              </div>
              <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">4. Capabilities</span>
                <span className="text-sm font-bold text-white">
                  {validationReport.totalRegisteredCapabilities} Core Capabilities
                </span>
              </div>
              <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">5. Module Allocations</span>
                <span className="text-sm font-bold text-indigo-300">
                  {validationReport.totalModuleAllocations} Total Active
                </span>
              </div>
              <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">6. OSIRIS Allocations</span>
                <span className="text-sm font-bold text-cyan-400">
                  {validationReport.osirisAllocations} OSIRIS Provider #1
                </span>
              </div>
              <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">7. Multi-Provider Support</span>
                <span className="text-sm font-bold text-emerald-400">
                  {validationReport.multiProviderCapabilitySupport} Capabilities Redundant
                </span>
              </div>
              <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">8. Multi-Module Sharing</span>
                <span className="text-sm font-bold text-indigo-300">
                  {validationReport.multiModuleCapabilitySupport} Capabilities Shared
                </span>
              </div>
            </div>

            {/* Check Results Accordion / List */}
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                17-Point Audit Checklist
              </h4>
              <div className="space-y-2">
                {validationReport.validationResults.map((check) => (
                  <div
                    key={check.checkId}
                    className={`p-3 rounded-lg border text-xs flex items-start justify-between gap-3 ${
                      check.status === 'PASS'
                        ? 'bg-slate-800/60 border-slate-700/80'
                        : check.status === 'WARNING'
                        ? 'bg-amber-950/20 border-amber-500/40 text-amber-200'
                        : 'bg-rose-950/20 border-rose-500/40 text-rose-200'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-slate-400">
                          #{check.checkNumber.toString().padStart(2, '0')}
                        </span>
                        <span className="font-bold text-white">{check.name}</span>
                        <span className="font-mono text-[10px] text-slate-500">
                          ({check.checkId})
                        </span>
                      </div>
                      <p className="text-slate-300">{check.details}</p>
                      {check.remedy && (
                        <p className="text-[11px] text-amber-400">
                          <strong>Remedy:</strong> {check.remedy}
                        </p>
                      )}
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        check.status === 'PASS'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : check.status === 'WARNING'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {check.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB: RUNTIME MODULE CAPABILITY VERIFICATION & ALLOCATION GUARD */}
      {/* =================================================================== */}
      {managerTab === 'RUNTIME_GUARD' && (
        <M2RuntimeAllocationGuardView />
      )}

      {/* =================================================================== */}
      {/* TAB: PHASE 8 UNIVERSAL MULTI-PROVIDER MODULE INTEGRATION */}
      {/* =================================================================== */}
      {managerTab === 'PHASE8_INTEGRATION' && (
        <M2UniversalModuleIntegrationView />
      )}

      {/* =================================================================== */}
      {/* TAB: PHASE 9 UNIVERSAL MULTI-PROVIDER END-TO-END SYSTEM TESTING */}
      {/* =================================================================== */}
      {managerTab === 'PHASE9_TESTING' && (
        <M2ApiOsPhase9VerificationView />
      )}

      {/* =================================================================== */}
      {/* TAB: PHASE 10 OPERATIONAL HARDENING & RELIABILITY */}
      {/* =================================================================== */}
      {managerTab === 'PHASE10_HARDENING' && (
        <M2ApiOsPhase10HardeningView />
      )}

      {/* =================================================================== */}
      {/* TAB: PHASE 11 FINAL ARCHITECTURE FREEZE */}
      {/* =================================================================== */}
      {managerTab === 'PHASE11_FREEZE' && (
        <M2ApiOsPhase11FreezeView />
      )}

      {/* =================================================================== */}
      {/* TAB 3: REUSABLE PROVIDER ALLOCATION UPDATE ENGINE */}
      {/* =================================================================== */}
      {managerTab === 'PROVIDER_UPDATE' && (
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4 shadow-xl">
          <div className="border-b border-slate-800 pb-4">
            <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block">
              Automated Provider Onboarding & Distribution
            </span>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-cyan-400" />
              Reusable Provider Allocation Update Engine
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              Add or update external/internal providers with complete endpoint and module allocations.
              API-OS centrally updates the allocation registry without requiring core or module code rewrites.
            </p>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-semibold text-slate-300 block">
              Structured Provider Allocation Configuration (JSON):
            </label>
            <textarea
              rows={12}
              value={providerUpdateInput}
              onChange={(e) => setProviderUpdateInput(e.target.value)}
              className="w-full p-3 bg-slate-950 font-mono text-xs text-indigo-200 border border-slate-800 rounded-lg focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Zero-Trust authentication & permission mapping automatically verified.
            </span>
            <button
              onClick={handleApplyProviderUpdate}
              className="px-4 py-2 text-xs font-bold rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white flex items-center gap-1.5 shadow-lg transition-all"
            >
              <Zap className="w-4 h-4" />
              Apply Provider Allocation Update
            </button>
          </div>

          {providerUpdateResult && (
            <div
              className={`p-4 rounded-xl border space-y-2 text-xs ${
                providerUpdateResult.success
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
              }`}
            >
              <div className="font-bold flex items-center gap-2 text-sm">
                {providerUpdateResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
                {providerUpdateResult.message}
              </div>
              <ul className="list-disc pl-5 space-y-1 text-slate-300">
                {providerUpdateResult.details.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: SNAPSHOTS & VERSIONING */}
      {/* =================================================================== */}
      {managerTab === 'SNAPSHOTS' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                  Configuration Versioning & Disaster Recovery
                </span>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Archive className="w-5 h-5 text-amber-400" />
                  Allocation Registry Snapshots & Vault
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Create point-in-time snapshots of the entire allocation matrix or roll back to any previous state.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Snapshot description..."
                  value={snapshotDescription}
                  onChange={(e) => setSnapshotDescription(e.target.value)}
                  className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={handleCreateSnapshot}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-500 text-white flex items-center gap-1.5 transition-all shadow"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Take Snapshot
                </button>
              </div>
            </div>

            {/* Snapshots Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-800/80 text-slate-400 text-[11px] uppercase font-semibold border-b border-slate-700">
                  <tr>
                    <th className="py-3 px-4">Snapshot ID</th>
                    <th className="py-3 px-4">Version</th>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Allocations Count</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4">Author</th>
                    <th className="py-3 px-4 text-right">Rollback</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {snapshots.map((snap) => (
                    <tr key={snap.snapshotId} className="hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono font-medium text-amber-300">
                        {snap.snapshotId}
                      </td>
                      <td className="py-3 px-4 font-mono">{snap.version}</td>
                      <td className="py-3 px-4 text-slate-400">
                        {new Date(snap.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-4">{snap.totalAllocations} Allocations</td>
                      <td className="py-3 px-4 text-slate-200">{snap.description}</td>
                      <td className="py-3 px-4 text-slate-400">{snap.author}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleRollback(snap.snapshotId)}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 flex items-center gap-1 ml-auto transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Rollback
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {snapshots.length === 0 && (
                <div className="p-8 text-center text-slate-400 text-xs">
                  Zero snapshots recorded yet. Create one above to preserve the current state.
                </div>
              )}
            </div>

            {/* Direct JSON Import Box */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
              <label className="text-xs font-semibold text-slate-300 block">
                Import Allocation Matrix Configuration (JSON):
              </label>
              <textarea
                rows={4}
                value={importJsonText}
                onChange={(e) => setImportJsonText(e.target.value)}
                placeholder="Paste valid exported allocation JSON configuration here..."
                className="w-full p-3 bg-slate-950 font-mono text-xs text-slate-200 border border-slate-800 rounded-lg focus:outline-none focus:border-indigo-500"
              />
              <div className="flex items-center justify-between">
                {importStatus && <span className="text-xs text-indigo-400">{importStatus}</span>}
                <button
                  onClick={handleImportJson}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 ml-auto transition-all shadow"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Import Configuration
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 5: AUDIT LEDGER */}
      {/* =================================================================== */}
      {managerTab === 'AUDIT_LOG' && (
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4 shadow-xl">
          <div className="border-b border-slate-800 pb-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Immutable Governance Trail
            </span>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <History className="w-5 h-5 text-slate-400" />
              Allocation Lifecycle Audit Ledger
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              Zero-Trust audit history tracking all registration, update, status toggle, import, and rollback operations.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-800/80 text-slate-400 text-[11px] uppercase font-semibold border-b border-slate-700">
                <tr>
                  <th className="py-3 px-4">Audit ID</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Target Allocation / Module</th>
                  <th className="py-3 px-4">Operator</th>
                  <th className="py-3 px-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono font-medium text-slate-400">{log.id}</td>
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-slate-800 text-indigo-300 border border-slate-700">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-200">
                      {log.allocationId || log.moduleId || 'SYSTEM'}
                    </td>
                    <td className="py-3 px-4 text-slate-400">{log.operator}</td>
                    <td className="py-3 px-4 text-slate-300">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: INSPECT ALLOCATION DETAILS */}
      {/* =================================================================== */}
      {inspectedAlloc && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">
                  Allocation Contract: {inspectedAlloc.allocationId}
                </h3>
              </div>
              <button
                onClick={() => setInspectedAlloc(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-800/70 p-3 rounded-lg border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">M2 Module</span>
                <span className="text-white font-bold">{inspectedAlloc.moduleName}</span>
                <span className="text-slate-400 font-mono block text-[11px]">{inspectedAlloc.moduleId}</span>
              </div>
              <div className="bg-slate-800/70 p-3 rounded-lg border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Allocated Capability</span>
                <span className="text-indigo-300 font-mono font-bold">{inspectedAlloc.capabilityId}</span>
                <span className="text-slate-400 block text-[11px]">{inspectedAlloc.capabilityName}</span>
              </div>
              <div className="bg-slate-800/70 p-3 rounded-lg border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Primary Provider</span>
                <span className="text-white font-bold">{inspectedAlloc.providerName}</span>
                <span className="text-slate-400 font-mono block text-[11px]">{inspectedAlloc.providerId}</span>
              </div>
              <div className="bg-slate-800/70 p-3 rounded-lg border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Endpoint Mapping</span>
                <span className="text-cyan-300 font-mono font-bold">{inspectedAlloc.apiEndpoint}</span>
                <span className="text-slate-400 block text-[11px]">API: {inspectedAlloc.apiId}</span>
              </div>
            </div>

            <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700 space-y-2 text-xs">
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Zero-Trust Permissions</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {inspectedAlloc.permissions.map((p, i) => (
                  <span key={i} className="px-2 py-0.5 rounded font-mono bg-slate-800 text-emerald-300 border border-slate-700">
                    {p}
                  </span>
                ))}
              </div>
            </div>

            {inspectedAlloc.fallbackProviderId && (
              <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700 text-xs">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Fallback Chain</span>
                <span className="text-cyan-300 font-mono">{inspectedAlloc.fallbackProviderId}</span>
              </div>
            )}

            {inspectedAlloc.safetyNotes && (
              <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700 text-xs">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Safety & Isolation Notes</span>
                <span className="text-slate-300">{inspectedAlloc.safetyNotes}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => {
                  handleTestAllocation(inspectedAlloc);
                  setInspectedAlloc(null);
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                Test Allocation
              </button>
              <button
                onClick={() => setInspectedAlloc(null)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: ADD ALLOCATION */}
      {/* =================================================================== */}
      {isAddingAlloc && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-400" />
                Add New Module Allocation
              </h3>
              <button
                onClick={() => setIsAddingAlloc(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Allocation ID</label>
                <input
                  type="text"
                  value={newAllocForm.allocationId || ''}
                  onChange={(e) =>
                    setNewAllocForm({ ...newAllocForm, allocationId: e.target.value })
                  }
                  className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-white font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Target M2 Module</label>
                  <select
                    value={newAllocForm.moduleId || ''}
                    onChange={(e) => {
                      const mod = authoritativeModules.find((m) => m.id === e.target.value);
                      setNewAllocForm({
                        ...newAllocForm,
                        moduleId: e.target.value,
                        moduleName: mod?.name || e.target.value,
                      });
                    }}
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                  >
                    {authoritativeModules.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Capability</label>
                  <input
                    type="text"
                    value={newAllocForm.capabilityId || ''}
                    onChange={(e) =>
                      setNewAllocForm({ ...newAllocForm, capabilityId: e.target.value })
                    }
                    placeholder="e.g. satellite.position"
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Provider ID</label>
                  <select
                    value={newAllocForm.providerId || ''}
                    onChange={(e) => {
                      const p = registeredProviders.find((x) => x.providerId === e.target.value);
                      setNewAllocForm({
                        ...newAllocForm,
                        providerId: e.target.value,
                        providerName: p?.providerName || e.target.value,
                      });
                    }}
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                  >
                    {registeredProviders.map((p) => (
                      <option key={p.providerId} value={p.providerId}>
                        {p.providerName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Endpoint Path</label>
                  <input
                    type="text"
                    value={newAllocForm.apiEndpoint || ''}
                    onChange={(e) =>
                      setNewAllocForm({ ...newAllocForm, apiEndpoint: e.target.value })
                    }
                    placeholder="/api/example"
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Permissions (Comma-separated)</label>
                <input
                  type="text"
                  value={(newAllocForm.permissions || []).join(', ')}
                  onChange={(e) =>
                    setNewAllocForm({
                      ...newAllocForm,
                      permissions: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Safety Notes</label>
                <input
                  type="text"
                  value={newAllocForm.safetyNotes || ''}
                  onChange={(e) =>
                    setNewAllocForm({ ...newAllocForm, safetyNotes: e.target.value })
                  }
                  className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => setIsAddingAlloc(false)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 text-white"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!newAllocForm.allocationId || !newAllocForm.moduleId || !newAllocForm.capabilityId) {
                    alert('Please complete all required fields.');
                    return;
                  }
                  const mod = authoritativeModules.find((m) => m.id === newAllocForm.moduleId);
                  const res = m2ApiAllocationRegistry.addAllocation({
                    allocationId: newAllocForm.allocationId,
                    moduleId: newAllocForm.moduleId,
                    moduleName: mod?.name || newAllocForm.moduleName || 'Unknown Module',
                    capabilityId: newAllocForm.capabilityId,
                    capabilityName: `${newAllocForm.capabilityId} Capability`,
                    providerId: newAllocForm.providerId || 'osiris-provider-01',
                    providerName: newAllocForm.providerName || 'OSIRIS Provider #1',
                    apiId: newAllocForm.apiId || 'custom-api',
                    apiEndpoint: newAllocForm.apiEndpoint || '/api',
                    permissions: newAllocForm.permissions || ['PERM_API_ACCESS'],
                    priority: newAllocForm.priority || 1,
                    status: newAllocForm.status || 'ACTIVE',
                    version: newAllocForm.version || '1.0.0',
                    isProtected: false,
                    safetyNotes: newAllocForm.safetyNotes || '',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    auditMetadata: {
                      author: 'SUPER_ADMIN',
                      ruleRef: 'GVR-MANUAL-ALLOCATION',
                      changeSummary: 'Manually added allocation record',
                    },
                  });

                  if (res.success) {
                    setIsAddingAlloc(false);
                    handleRunValidation();
                  } else {
                    alert(`Error: ${res.message}`);
                  }
                }}
                className="px-4 py-1.5 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-md"
              >
                Save Allocation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
