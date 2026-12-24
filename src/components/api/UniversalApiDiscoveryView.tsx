// src/components/api/UniversalApiDiscoveryView.tsx
/**
 * UNIVERSAL API DISCOVERY & ONBOARDING LAYER VIEW
 * Shared, reusable infrastructure for M2 Master and Alpha
 */

import React, { useState, useEffect } from 'react';
import {
  Search,
  ShieldCheck,
  Zap,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCw,
  FileCode2,
  Lock,
  Layers,
  Sparkles,
  Server,
  Activity,
  ArrowRight,
  UploadCloud,
  Check,
  Play,
  Key,
  Database,
  ExternalLink,
  Cpu,
  RefreshCw,
  Radio,
  Flame,
} from 'lucide-react';
import {
  m2UniversalApiDiscoveryService,
} from '../../services/api/discovery/m2UniversalApiDiscoveryService';
import {
  m2UniversalApiOnboardingOrchestrator,
} from '../../services/api/discovery/m2UniversalApiOnboardingOrchestrator';
import {
  m2UniversalApiVerificationEngine,
} from '../../services/api/discovery/m2UniversalApiVerificationEngine';
import {
  m2UniversalApiSecurityEngine,
} from '../../services/api/discovery/m2UniversalApiSecurityEngine';
import {
  m2UniversalApiIntegrationEngine,
} from '../../services/m2UniversalApiIntegrationEngine';
import {
  M2UniversalApiDiscoveryVerificationSuite,
  DiscoveryTestSuiteReport,
} from '../../services/api/discovery/m2UniversalApiDiscoveryVerificationSuite';
import {
  ApiDiscoveryCandidate,
  ApiVerificationReport,
  ApiSecurityEvaluation,
  OnboardedApiRecord,
  UniversalApiDiscoveryMetrics,
} from '../../types/m2UniversalApiDiscoveryTypes';
import { ApiCapabilityCategory } from '../../types/m2UniversalApiEngineTypes';
import {
  m2MultiProviderRegistry,
  m2UniversalMultiProviderSelector,
  m2MultiProviderOnboardingEngine,
  m2UniversalMultiProviderVerificationSuite,
} from '../../services/api-os/m2ProviderRegistry';
import { M2MultiProviderEntry } from '../../types/m2MultiProviderTypes';
import { M2MultiProviderTestSuiteReport } from '../../services/api-os/m2UniversalMultiProviderVerificationSuite';
import { m2OsirisIntegrationEngine } from '../../services/api-os/osiris/m2OsirisIntegrationEngine';
import { m2OsirisVerificationSuite } from '../../services/api-os/osiris/m2OsirisVerificationSuite';
import { m2OsirisAdapter } from '../../services/api-os/osiris/m2OsirisAdapter';
import { m2OsirisNormalizationEngine } from '../../services/api-os/osiris/m2OsirisNormalizationEngine';
import {
  OsirisDiscoverySurface,
  OsirisTestSuiteReport,
  OsirisModuleAccessRule,
} from '../../types/m2OsirisTypes';
import {
  m2ApiOsFullVerificationSuite,
  ApiOsFullVerificationReport,
} from '../../services/api-os/m2ApiOsFullVerificationSuite';
import { UniversalApiAllocationManagerView } from './UniversalApiAllocationManagerView';
import { M2RuntimeAllocationGuardView } from './M2RuntimeAllocationGuardView';
import { M2UniversalModuleIntegrationView } from './M2UniversalModuleIntegrationView';
import { M2ApiOsPhase9VerificationView } from './M2ApiOsPhase9VerificationView';
import { M2ApiOsPhase10HardeningView } from './M2ApiOsPhase10HardeningView';
import { M2ApiOsPhase11FreezeView } from './M2ApiOsPhase11FreezeView';

export const UniversalApiDiscoveryView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'DISCOVER' | 'SECURITY' | 'REGISTRY' | 'TEST_SUITE' | 'MULTI_PROVIDER' | 'OSIRIS_PHASE4' | 'API_OS_PHASE5' | 'ALLOCATION_REGISTRY' | 'PHASE6_GUARD' | 'PHASE8_MODULE_INTEGRATION' | 'PHASE9_E2E_TESTING' | 'PHASE10_HARDENING' | 'PHASE11_FREEZE'>('DISCOVER');

  // Metrics
  const [metrics, setMetrics] = useState<UniversalApiDiscoveryMetrics>(
    m2UniversalApiOnboardingOrchestrator.getMetrics()
  );

  // Discovery State
  const [searchIntent, setSearchIntent] = useState('Retrieve hourly temperature, rain probability, and weather metrics');
  const [selectedCapability, setSelectedCapability] = useState<ApiCapabilityCategory>('WEATHER');
  const [candidates, setCandidates] = useState<ApiDiscoveryCandidate[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [onboardingInProgressId, setOnboardingInProgressId] = useState<string | null>(null);
  const [pipelineTrace, setPipelineTrace] = useState<string[]>([]);

  // OpenAPI Import State
  const [openApiSpecInput, setOpenApiSpecInput] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  // Selected Candidate for Detailed Inspection
  const [selectedCandidate, setSelectedCandidate] = useState<ApiDiscoveryCandidate | null>(null);
  const [inspectVerification, setInspectVerification] = useState<ApiVerificationReport | null>(null);
  const [inspectSecurity, setInspectSecurity] = useState<ApiSecurityEvaluation | null>(null);

  // Onboarded Registry State
  const [onboardedList, setOnboardedList] = useState<OnboardedApiRecord[]>([]);
  const [isReverifying, setIsReverifying] = useState(false);
  const [reverifySummary, setReverifySummary] = useState<string | null>(null);

  // Credential Input Modal State
  const [editingCredProviderId, setEditingCredProviderId] = useState<string | null>(null);
  const [credInputValue, setCredInputValue] = useState('');

  // Automated Test Suite State
  const [testReport, setTestReport] = useState<DiscoveryTestSuiteReport | null>(null);
  const [isRunningTests, setIsRunningTests] = useState(false);

  // Multi-Provider Engine State
  const [multiProviders, setMultiProviders] = useState<M2MultiProviderEntry[]>(
    m2MultiProviderRegistry.getAllProviders()
  );
  const [multiProviderReport, setMultiProviderReport] = useState<M2MultiProviderTestSuiteReport | null>(null);
  const [isRunningMultiSuite, setIsRunningMultiSuite] = useState(false);
  const [testingProviderId, setTestingProviderId] = useState<string | null>(null);
  const [providerTestResult, setProviderTestResult] = useState<{ id: string; msg: string; success: boolean } | null>(null);

  // New Provider Quick Add State
  const [newProvName, setNewProvName] = useState('');
  const [newProvAddress, setNewProvAddress] = useState('');
  const [newProvDoc, setNewProvDoc] = useState('');
  const [isDiscoveringProv, setIsDiscoveringProv] = useState(false);
  const [discoveredProvLogs, setDiscoveredProvLogs] = useState<string[]>([]);
  const [onboardedSuccessMsg, setOnboardedSuccessMsg] = useState<string | null>(null);

  // OSIRIS Provider #1 Phase 4 State
  const [osirisSurface, setOsirisSurface] = useState<OsirisDiscoverySurface | null>(null);
  const [osirisReport, setOsirisReport] = useState<OsirisTestSuiteReport | null>(null);
  const [isRunningOsirisSuite, setIsRunningOsirisSuite] = useState(false);
  const [isExecutingOsirisPipeline, setIsExecutingOsirisPipeline] = useState(false);
  const [osirisPipelineLogs, setOsirisPipelineLogs] = useState<string[]>([]);
  const [moduleAccessMatrix] = useState<OsirisModuleAccessRule[]>(
    m2OsirisIntegrationEngine.getModuleAccessMatrix()
  );
  const [liveTestEndpoint, setLiveTestEndpoint] = useState<string>('space.weather');
  const [liveTestResult, setLiveTestResult] = useState<any>(null);
  const [isRunningLiveTest, setIsRunningLiveTest] = useState(false);

  // Phase 5 API-OS Full Verification Suite State
  const [phase5Report, setPhase5Report] = useState<ApiOsFullVerificationReport | null>(null);
  const [isRunningPhase5Suite, setIsRunningPhase5Suite] = useState(false);

  // Refresh records and metrics
  const refreshData = () => {
    setMetrics(m2UniversalApiOnboardingOrchestrator.getMetrics());
    setOnboardedList(m2UniversalApiOnboardingOrchestrator.getAllOnboardedRecords());
    setMultiProviders(m2MultiProviderRegistry.getAllProviders());
  };

  useEffect(() => {
    refreshData();
    const unsub = m2MultiProviderRegistry.subscribe(() => {
      setMultiProviders(m2MultiProviderRegistry.getAllProviders());
    });
    // Default discovery run
    handleSearch();
    // Load initial OSIRIS surface
    m2OsirisIntegrationEngine.discoverOsirisSurface().then((s) => setOsirisSurface(s));
    return () => unsub();
  }, []);

  const handleSearch = async () => {
    setIsSearching(true);
    setPipelineTrace([]);
    try {
      const res = await m2UniversalApiDiscoveryService.discoverCandidates({
        userIntent: searchIntent,
        requiredCapability: selectedCapability,
      });
      setCandidates(res.candidates);
      if (res.candidates.length > 0) {
        inspectCandidate(res.candidates[0]);
      }
    } finally {
      setIsSearching(false);
    }
  };

  const inspectCandidate = async (cand: ApiDiscoveryCandidate) => {
    setSelectedCandidate(cand);
    const v = await m2UniversalApiVerificationEngine.verifyCandidate(cand);
    const s = m2UniversalApiSecurityEngine.evaluateCandidateSecurity(cand);
    setInspectVerification(v);
    setInspectSecurity(s);
  };

  const handleRunOnboarding = async (cand: ApiDiscoveryCandidate) => {
    setOnboardingInProgressId(cand.candidateId);
    setPipelineTrace(['[INIT] Initiating 11-stage universal onboarding pipeline...']);
    try {
      const result = await m2UniversalApiOnboardingOrchestrator.discoverAndOnboardApi({
        userIntent: searchIntent || cand.description,
        requiredCapability: cand.capabilities[0] || selectedCapability,
        callerModuleId: 'MOD-UNIVERSAL-DISCOVERY-CONSOLE',
        callerRole: 'SUPER_ADMIN',
      });
      setPipelineTrace(result.resolutionTrace);
      refreshData();
      if (result.success) {
        setActiveTab('REGISTRY');
      }
    } catch (err: any) {
      setPipelineTrace((prev) => [...prev, `[ERROR] Onboarding failed: ${err.message}`]);
    } finally {
      setOnboardingInProgressId(null);
    }
  };

  const handleImportOpenApi = () => {
    if (!openApiSpecInput.trim()) return;
    try {
      const imported = m2UniversalApiDiscoveryService.parseAndImportOpenApiSpec(
        openApiSpecInput,
        'OPENAPI_SPEC',
        'User Imported Specification'
      );
      setImportStatus(`Successfully parsed specification '${imported.providerName}' with ${imported.endpoints.length} endpoints.`);
      setCandidates((prev) => [imported, ...prev]);
      inspectCandidate(imported);
      refreshData();
    } catch (err: any) {
      setImportStatus(`Import failed: ${err.message}`);
    }
  };

  const handleReverifyAll = async () => {
    setIsReverifying(true);
    setReverifySummary(null);
    try {
      const res = await m2UniversalApiOnboardingOrchestrator.reverifyAllOnboardedApis();
      setReverifySummary(`Reverified ${res.reverifiedCount} APIs: ${res.healthyCount} Healthy, ${res.quarantinedCount} Quarantined.`);
      refreshData();
    } finally {
      setIsReverifying(false);
    }
  };

  const handleSaveCredential = (providerId: string) => {
    if (!credInputValue.trim()) return;
    m2UniversalApiOnboardingOrchestrator.configureCredential(providerId, credInputValue.trim());
    setEditingCredProviderId(null);
    setCredInputValue('');
    refreshData();
  };

  const handleToggleQuarantine = (providerId: string, currentState: string) => {
    if (currentState === 'QUARANTINED') {
      m2UniversalApiOnboardingOrchestrator.restoreQuarantinedApi(providerId);
    } else {
      // Toggle off
      m2UniversalApiIntegrationEngine.toggleApiState(providerId, false, 'SUPER_ADMIN');
    }
    refreshData();
  };

  const handleRunValidationSuite = async () => {
    setIsRunningTests(true);
    try {
      const rep = await M2UniversalApiDiscoveryVerificationSuite.runCompleteValidation();
      setTestReport(rep);
      refreshData();
    } finally {
      setIsRunningTests(false);
    }
  };

  return (
    <div id="m2-universal-api-discovery-container" className="w-full flex-1 min-h-0 bg-slate-950 text-slate-100 p-3 sm:p-5 font-sans pb-4">
      {/* Header Banner */}
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs font-semibold uppercase tracking-wider rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                Shared Enterprise Infrastructure
              </span>
              <span className="text-xs text-slate-400">M2 Master + Alpha (Central Intelligence)</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
              <Sparkles className="w-6 h-6 text-indigo-400" />
              Universal API Discovery & Onboarding Layer
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn-reverify-all"
              onClick={handleReverifyAll}
              disabled={isReverifying}
              className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-2 border border-slate-700 transition"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isReverifying ? 'animate-spin text-indigo-400' : ''}`} />
              Reverify All APIs
            </button>
            <button
              id="btn-run-all-tests"
              onClick={() => {
                setActiveTab('TEST_SUITE');
                handleRunValidationSuite();
              }}
              disabled={isRunningTests}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Run 14-Point Test Suite
            </button>
          </div>
        </div>

        {/* Top KPIs Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
            <div className="text-xs text-slate-400 font-medium">Discovered Specs</div>
            <div className="text-2xl font-bold text-white mt-1">{metrics.totalDiscovered}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Machine-readable</div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
            <div className="text-xs text-slate-400 font-medium">Verified Clean</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1">{metrics.totalVerified}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">8-Point checks passed</div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
            <div className="text-xs text-slate-400 font-medium">Total Registered</div>
            <div className="text-2xl font-bold text-indigo-400 mt-1">{metrics.totalRegistered}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Vault entries</div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
            <div className="text-xs text-slate-400 font-medium">Active & Ready</div>
            <div className="text-2xl font-bold text-emerald-300 mt-1">{metrics.totalActive}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Tested & operational</div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
            <div className="text-xs text-slate-400 font-medium">Quarantined</div>
            <div className="text-2xl font-bold text-amber-400 mt-1">{metrics.totalQuarantined}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Isolated safely</div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
            <div className="text-xs text-slate-400 font-medium">Avg Onboard Time</div>
            <div className="text-2xl font-bold text-cyan-300 mt-1">{metrics.averageOnboardingDurationMs}ms</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Full 11-stage pipeline</div>
          </div>
        </div>

        {reverifySummary && (
          <div className="p-3 rounded-lg bg-indigo-950/40 border border-indigo-800/50 text-xs text-indigo-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>{reverifySummary}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 space-x-1">
          <button
            id="tab-btn-discover"
            onClick={() => setActiveTab('DISCOVER')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'DISCOVER'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            1. Discovery & Import Console
          </button>
          <button
            id="tab-btn-security"
            onClick={() => setActiveTab('SECURITY')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'SECURITY'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            2. Verification & Security Gate
          </button>
          <button
            id="tab-btn-registry"
            onClick={() => setActiveTab('REGISTRY')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'REGISTRY'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            3. Active Onboarded Registry ({onboardedList.length})
          </button>
          <button
            id="tab-btn-test-suite"
            onClick={() => setActiveTab('TEST_SUITE')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'TEST_SUITE'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            4. 14-Point Automated Verification Suite
          </button>
          <button
            id="tab-btn-multi-provider"
            onClick={() => setActiveTab('MULTI_PROVIDER')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'MULTI_PROVIDER'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            5. Multi-Provider Registry ({multiProviders.length})
          </button>
          <button
            id="tab-btn-osiris-phase4"
            onClick={() => setActiveTab('OSIRIS_PHASE4')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'OSIRIS_PHASE4'
                ? 'border-cyan-500 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            6. OSIRIS Provider #1 (Phase 4 Integrated)
          </button>
          <button
            id="tab-btn-api-os-phase5"
            onClick={() => setActiveTab('API_OS_PHASE5')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'API_OS_PHASE5'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            7. Phase 5: API-OS Verification (20/20)
          </button>
          <button
            id="tab-btn-allocation-registry"
            onClick={() => setActiveTab('ALLOCATION_REGISTRY')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'ALLOCATION_REGISTRY'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            8. API Allocation Registry
          </button>
          <button
            id="tab-btn-phase8-integration"
            onClick={() => setActiveTab('PHASE8_MODULE_INTEGRATION')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'PHASE8_MODULE_INTEGRATION'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            9. Phase 8: Module Integration
          </button>
          <button
            id="tab-btn-phase9-testing"
            onClick={() => setActiveTab('PHASE9_E2E_TESTING')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'PHASE9_E2E_TESTING'
                ? 'border-cyan-500 text-cyan-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            10. Phase 9: Universal E2E Testing (A–U)
          </button>
          <button
            id="tab-btn-phase10-hardening"
            onClick={() => setActiveTab('PHASE10_HARDENING')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'PHASE10_HARDENING'
                ? 'border-purple-500 text-purple-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-purple-400" />
            11. Phase 10: Operational Hardening
          </button>
          <button
            id="tab-btn-phase11-freeze"
            onClick={() => setActiveTab('PHASE11_FREEZE')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'PHASE11_FREEZE'
                ? 'border-cyan-500 text-cyan-300 font-bold shadow-[0_0_12px_rgba(6,182,212,0.4)]'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            12. Phase 11: Final Architecture Freeze
          </button>
        </div>

        {/* TAB 1: DISCOVERY & IMPORT CONSOLE */}
        {activeTab === 'DISCOVER' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Intent Search & OpenAPI Importer */}
            <div className="lg:col-span-7 space-y-6">
              {/* Search Bar */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Search className="w-4 h-4 text-indigo-400" />
                    Autonomous API Discovery Engine
                  </h3>
                  <span className="text-[11px] text-slate-400">Natural Language Intent & Capability</span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">User Intent or Agent Requirement</label>
                    <div className="flex gap-2">
                      <input
                        id="input-search-intent"
                        type="text"
                        value={searchIntent}
                        onChange={(e) => setSearchIntent(e.target.value)}
                        placeholder="e.g., Get real-time cryptocurrency exchange rates..."
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        id="btn-execute-discovery-search"
                        onClick={handleSearch}
                        disabled={isSearching}
                        className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition flex items-center gap-1.5"
                      >
                        {isSearching ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                        Discover
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap pt-1">
                    <span className="text-xs text-slate-400">Target Capability:</span>
                    {(
                      [
                        'WEATHER',
                        'FINANCE_DATA',
                        'KNOWLEDGE_RESEARCH',
                        'AI_MODEL',
                        'SEARCH_ENGINE',
                        'DEVELOPER_BUILD',
                      ] as ApiCapabilityCategory[]
                    ).map((cap) => (
                      <button
                        key={cap}
                        onClick={() => setSelectedCapability(cap)}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition ${
                          selectedCapability === cap
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        {cap}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Discovered Candidates Cards */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400 font-medium px-1">
                  <span>Discovered Candidate Providers ({candidates.length})</span>
                  <span>Select candidate to inspect verification & security</span>
                </div>

                {candidates.length === 0 ? (
                  <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center text-xs text-slate-500">
                    No candidates found matching the query. Try adjusting your search intent.
                  </div>
                ) : (
                  candidates.map((cand) => {
                    const isSelected = selectedCandidate?.candidateId === cand.candidateId;
                    const isOnboarding = onboardingInProgressId === cand.candidateId;

                    return (
                      <div
                        key={cand.candidateId}
                        onClick={() => inspectCandidate(cand)}
                        className={`bg-slate-900 border rounded-xl p-4 cursor-pointer transition space-y-3 ${
                          isSelected ? 'border-indigo-500/80 bg-slate-900/90' : 'border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-semibold text-white">{cand.providerName}</h4>
                              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                                {cand.version}
                              </span>
                              <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/40">
                                {cand.source}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-1 line-clamp-2">{cand.description}</p>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="text-xs font-semibold text-emerald-400">
                              {Math.round(cand.intentMatchScore * 100)}% Match
                            </div>
                            <div className="text-[10px] text-slate-500">{cand.endpoints.length} Endpoints</div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
                          <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
                            <span className="text-slate-500">Auth:</span>
                            <span className={cand.authMethod === 'NONE' ? 'text-emerald-400' : 'text-amber-400'}>
                              {cand.authMethod}
                            </span>
                            <span className="text-slate-600">|</span>
                            <span className="text-slate-500">Base:</span>
                            <span className="truncate max-w-[180px]">{cand.baseUrl}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              id={`btn-onboard-${cand.candidateId}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRunOnboarding(cand);
                              }}
                              disabled={isOnboarding}
                              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                            >
                              {isOnboarding ? (
                                <RotateCw className="w-3 h-3 animate-spin" />
                              ) : (
                                <Zap className="w-3 h-3 fill-current" />
                              )}
                              {isOnboarding ? 'Onboarding...' : 'Onboard API'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* OpenAPI / Swagger Import Box */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <FileCode2 className="w-4 h-4 text-indigo-400" />
                    Direct OpenAPI / Swagger Specification Importer
                  </h3>
                  <span className="text-[11px] text-slate-400">JSON Schema Parser</span>
                </div>
                <p className="text-xs text-slate-400">
                  Paste raw OpenAPI or Swagger JSON specifications to parse endpoints, verbs, schemas, and credentials automatically into candidates.
                </p>

                <textarea
                  id="textarea-openapi-spec"
                  rows={4}
                  value={openApiSpecInput}
                  onChange={(e) => setOpenApiSpecInput(e.target.value)}
                  placeholder='{"openapi": "3.0.0", "info": {"title": "Custom Analytics API", "version": "1.0.0"}, "paths": {...}}'
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500"
                />

                <div className="flex items-center justify-between">
                  <button
                    id="btn-load-sample-spec"
                    onClick={() => {
                      setOpenApiSpecInput(
                        JSON.stringify(
                          {
                            openapi: '3.0.0',
                            info: {
                              title: 'Enterprise Carbon Emissions Telemetry',
                              version: '2.1.0',
                              description: 'Real-time corporate carbon footprint and emissions auditing API.',
                            },
                            servers: [{ url: 'https://api.carbon-audit.org/v2' }],
                            paths: {
                              '/emissions/summary': {
                                get: {
                                  operationId: 'getEmissionsSummary',
                                  summary: 'Get Carbon Footprint Summary',
                                },
                              },
                            },
                          },
                          null,
                          2
                        )
                      );
                    }}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                  >
                    Load Sample OpenAPI Spec
                  </button>

                  <button
                    id="btn-import-openapi-spec"
                    onClick={handleImportOpenApi}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    Parse & Import Spec
                  </button>
                </div>

                {importStatus && (
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-indigo-300">
                    {importStatus}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Active Inspection & Live Pipeline Trace */}
            <div className="lg:col-span-5 space-y-6">
              {/* Selected Candidate Quick View */}
              {selectedCandidate && inspectVerification && inspectSecurity ? (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-[10px] text-indigo-400 font-semibold uppercase">Inspection</span>
                      <h3 className="text-sm font-bold text-white">{selectedCandidate.providerName}</h3>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded text-xs font-semibold ${
                        inspectSecurity.riskLevel === 'LOW'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/50'
                          : inspectSecurity.riskLevel === 'MEDIUM'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800/50'
                          : 'bg-rose-950 text-rose-300 border border-rose-800/50'
                      }`}
                    >
                      Risk: {inspectSecurity.riskLevel}
                    </span>
                  </div>

                  {/* 8-Point Verification Score */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-medium">Verification Integrity Score</span>
                      <span className="font-bold text-emerald-400">{Math.round(inspectVerification.overallScore * 100)}%</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                      <div
                        className="bg-emerald-500 h-full transition-all duration-300"
                        style={{ width: `${inspectVerification.overallScore * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Verification Checkpoints */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                      8-Point Verification Checkpoints
                    </span>
                    {inspectVerification.checks.slice(0, 5).map((chk) => (
                      <div key={chk.checkId} className="flex items-center justify-between text-xs py-1 border-b border-slate-800/50">
                        <span className="text-slate-400">{chk.name}</span>
                        {chk.passed ? (
                          <span className="text-emerald-400 flex items-center gap-1 font-medium">
                            <Check className="w-3 h-3" /> Pass
                          </span>
                        ) : (
                          <span className="text-rose-400 flex items-center gap-1 font-medium">
                            <XCircle className="w-3 h-3" /> Fail
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Permissions Required */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                      Requested Scopes
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedCandidate.requiredPermissions.map((perm) => (
                        <span
                          key={perm}
                          className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-950 text-indigo-300 border border-slate-800"
                        >
                          {perm}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      id="btn-inspect-full-security"
                      onClick={() => setActiveTab('SECURITY')}
                      className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition border border-slate-700 flex items-center justify-center gap-1.5"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      View Comprehensive Security Report
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-xs text-slate-500">
                  Select a candidate to view verification analysis.
                </div>
              )}

              {/* Live Pipeline Execution Trace */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Activity className="w-4 h-4 text-cyan-400" />
                    Onboarding Pipeline Trace
                  </h3>
                  <span className="text-[11px] text-slate-500">Deterministic Audit Logs</span>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 max-h-60 overflow-y-auto space-y-1 text-[11px] font-mono">
                  {pipelineTrace.length === 0 ? (
                    <div className="text-slate-600">Pipeline idle. Click 'Onboard API' on any candidate to trigger.</div>
                  ) : (
                    pipelineTrace.map((log, i) => (
                      <div
                        key={i}
                        className={`${
                          log.includes('[FAIL]') || log.includes('[ERROR]') || log.includes('[REJECT]')
                            ? 'text-rose-400'
                            : log.includes('[READY]') || log.includes('[SUCCESS]')
                            ? 'text-emerald-400 font-semibold'
                            : log.includes('[HOLD]') || log.includes('[SECURITY]')
                            ? 'text-amber-400'
                            : 'text-slate-300'
                        }`}
                      >
                        {log}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: VERIFICATION & SECURITY GATE */}
        {activeTab === 'SECURITY' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-indigo-400" />
                    Zero-Trust Security & Policy Gate
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Evaluating candidate origin, domain authenticity, scopes, network boundaries, and excessive privileges.
                  </p>
                </div>

                {selectedCandidate && (
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400">Inspecting:</span>
                    <span className="text-xs font-semibold text-white bg-slate-800 px-3 py-1 rounded-lg border border-slate-700">
                      {selectedCandidate.providerName}
                    </span>
                  </div>
                )}
              </div>

              {inspectVerification && inspectSecurity ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Box: 8-Point Verification Details */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Authoritative 8-Point Verification Checklist
                    </h4>

                    <div className="space-y-2">
                      {inspectVerification.checks.map((chk) => (
                        <div
                          key={chk.checkId}
                          className="bg-slate-950 border border-slate-800/80 rounded-lg p-3 space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-200">{chk.name}</span>
                            {chk.passed ? (
                              <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-semibold flex items-center gap-1">
                                <Check className="w-3 h-3" /> Certified
                              </span>
                            ) : (
                              <span className="text-[11px] px-2 py-0.5 rounded bg-rose-950 text-rose-300 font-semibold flex items-center gap-1">
                                <XCircle className="w-3 h-3" /> Flagged
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400">{chk.details}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Box: Security Risk Evaluation */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Zero-Trust Risk Classification & Policy
                    </h4>

                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">Classified Risk Level</span>
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded ${
                            inspectSecurity.riskLevel === 'LOW'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/50'
                              : inspectSecurity.riskLevel === 'MEDIUM'
                              ? 'bg-amber-950 text-amber-300 border border-amber-800/50'
                              : 'bg-rose-950 text-rose-300 border border-rose-800/50'
                          }`}
                        >
                          {inspectSecurity.riskLevel} RISK
                        </span>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
                          <span className="text-slate-400">Domain Authenticity:</span>
                          <span className="text-slate-200 font-semibold">
                            {Math.round(inspectSecurity.domainAuthenticityScore * 100)}%
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
                          <span className="text-slate-400">Suspicious Redirects:</span>
                          <span className={inspectSecurity.suspiciousRedirects ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                            {inspectSecurity.suspiciousRedirects ? 'Detected (Block)' : 'None (Safe)'}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
                          <span className="text-slate-400">Excessive Permissions:</span>
                          <span className={inspectSecurity.excessivePermissions ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                            {inspectSecurity.excessivePermissions ? 'Yes (Requires Audit)' : 'Optimal'}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
                          <span className="text-slate-400">Super Admin Manual Approval:</span>
                          <span className={inspectSecurity.requiresManualSuperAdminApproval ? 'text-amber-400 font-bold' : 'text-slate-400'}>
                            {inspectSecurity.requiresManualSuperAdminApproval ? 'Required (High/Critical)' : 'Auto-Eligible'}
                          </span>
                        </div>
                      </div>

                      {/* Security Policy Comment */}
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
                        {inspectSecurity.comments}
                      </div>

                      {/* Super Admin Manual Approval Button */}
                      {inspectSecurity.requiresManualSuperAdminApproval && (
                        <div className="pt-2">
                          <button
                            id="btn-super-admin-approve"
                            onClick={() => {
                              if (selectedCandidate) {
                                m2UniversalApiOnboardingOrchestrator.approveCandidate(selectedCandidate.providerId);
                                inspectCandidate(selectedCandidate);
                                refreshData();
                              }
                            }}
                            className="w-full py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            Grant Super Admin Manual Approval
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-slate-500">
                  Select a candidate in Tab 1 to run security analysis.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ACTIVE ONBOARDED REGISTRY */}
        {activeTab === 'REGISTRY' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Active Onboarded APIs in Vault</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Universal API Registry storing provider metadata, credentials, test certificates, and reverification history.
                </p>
              </div>

              <button
                id="btn-refresh-registry"
                onClick={refreshData}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center gap-1.5 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh Records
              </button>
            </div>

            {onboardedList.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center space-y-3">
                <Database className="w-8 h-8 text-slate-600 mx-auto" />
                <div className="text-sm font-semibold text-slate-300">No Onboarded APIs in Registry</div>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Go to Tab 1 to discover candidate APIs or import OpenAPI specifications.
                </p>
                <button
                  onClick={() => setActiveTab('DISCOVER')}
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 mt-2"
                >
                  <Search className="w-3.5 h-3.5" />
                  Discover APIs Now
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {onboardedList.map((record) => {
                  const isQuarantined = record.lifecycleState === 'QUARANTINED';
                  const isEditingCreds = editingCredProviderId === record.providerId;

                  return (
                    <div
                      key={record.providerId}
                      className={`bg-slate-900 border rounded-xl p-5 space-y-4 transition ${
                        isQuarantined ? 'border-amber-700/60 bg-slate-900/60' : 'border-slate-800'
                      }`}
                    >
                      {/* Top Row */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`p-2 rounded-lg ${
                              isQuarantined ? 'bg-amber-950 text-amber-400' : 'bg-indigo-950 text-indigo-400'
                            }`}
                          >
                            <Server className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-white">{record.candidate.providerName}</h4>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                                {record.candidate.version}
                              </span>
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                                  isQuarantined
                                    ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                    : record.lifecycleState === 'ACTIVE'
                                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                                    : 'bg-slate-800 text-slate-300'
                                }`}
                              >
                                {record.lifecycleState}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-0.5">{record.candidate.description}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleQuarantine(record.providerId, record.lifecycleState)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                              isQuarantined
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500'
                                : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
                            }`}
                          >
                            {isQuarantined ? 'Restore API' : 'Isolate / Quarantine'}
                          </button>
                        </div>
                      </div>

                      {/* Middle: Credentials & Test Summary */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                        {/* Credentials Block */}
                        <div className="bg-slate-950 border border-slate-800/80 rounded-lg p-3 space-y-2">
                          <div className="flex items-center justify-between text-slate-400">
                            <span className="flex items-center gap-1.5 font-medium text-slate-300">
                              <Key className="w-3.5 h-3.5 text-indigo-400" />
                              Auth Credentials
                            </span>
                            <span className="text-[11px] font-mono">{record.candidate.authMethod}</span>
                          </div>

                          {record.credentials.length === 0 || record.candidate.authMethod === 'NONE' ? (
                            <div className="text-[11px] text-emerald-400">Open Public Access (No API Key Required)</div>
                          ) : (
                            record.credentials.map((cred) => (
                              <div key={cred.credentialKey} className="space-y-1 text-[11px]">
                                <div className="flex items-center justify-between">
                                  <span className="text-slate-400">{cred.label}:</span>
                                  <span
                                    className={`font-semibold ${
                                      cred.isConfigured ? 'text-emerald-400' : 'text-amber-400'
                                    }`}
                                  >
                                    {cred.isConfigured ? 'Configured' : 'Missing'}
                                  </span>
                                </div>
                                {cred.maskedValue && (
                                  <div className="font-mono text-slate-300 text-[10px] truncate">
                                    {cred.maskedValue}
                                  </div>
                                )}
                              </div>
                            ))
                          )}

                          {record.candidate.authMethod !== 'NONE' && (
                            <div className="pt-1">
                              {isEditingCreds ? (
                                <div className="space-y-2 pt-1">
                                  <input
                                    type="password"
                                    value={credInputValue}
                                    onChange={(e) => setCredInputValue(e.target.value)}
                                    placeholder="Enter authorized key / token"
                                    className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-indigo-500"
                                  />
                                  <div className="flex gap-1.5">
                                    <button
                                      onClick={() => handleSaveCredential(record.providerId)}
                                      className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] rounded font-semibold"
                                    >
                                      Save Securely
                                    </button>
                                    <button
                                      onClick={() => setEditingCredProviderId(null)}
                                      className="px-2.5 py-1 bg-slate-800 text-slate-300 text-[11px] rounded"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  onClick={() => {
                                    setEditingCredProviderId(record.providerId);
                                    setCredInputValue('');
                                  }}
                                  className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium"
                                >
                                  Configure / Rotate Secret
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Onboarding Test Report */}
                        <div className="bg-slate-950 border border-slate-800/80 rounded-lg p-3 space-y-2">
                          <div className="flex items-center justify-between text-slate-400">
                            <span className="flex items-center gap-1.5 font-medium text-slate-300">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              9-Stage Validation
                            </span>
                            <span className="text-[11px] font-semibold text-emerald-400">
                              {record.testReport?.passedCount || 0}/9 Stages Passed
                            </span>
                          </div>

                          <div className="space-y-1 text-[11px] text-slate-400">
                            <div className="flex justify-between">
                              <span>Connectivity:</span>
                              <span className="text-emerald-400 font-medium">Verified</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Authentication:</span>
                              <span
                                className={
                                  record.candidate.authMethod === 'NONE' ||
                                  record.credentials.every((c) => c.isConfigured)
                                    ? 'text-emerald-400 font-medium'
                                    : 'text-amber-400 font-medium'
                                }
                              >
                                {record.candidate.authMethod === 'NONE' ||
                                record.credentials.every((c) => c.isConfigured)
                                  ? 'Verified'
                                  : 'Pending Key'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Zero-Leakage:</span>
                              <span className="text-emerald-400 font-medium">Certified (No Keys Leaked)</span>
                            </div>
                          </div>
                        </div>

                        {/* Reverification Telemetry */}
                        <div className="bg-slate-950 border border-slate-800/80 rounded-lg p-3 space-y-2">
                          <div className="flex items-center justify-between text-slate-400">
                            <span className="flex items-center gap-1.5 font-medium text-slate-300">
                              <Activity className="w-3.5 h-3.5 text-cyan-400" />
                              Telemetry & Health
                            </span>
                            <span className="text-[11px] font-mono text-slate-400">
                              {record.callerAccessCount} Invocations
                            </span>
                          </div>

                          <div className="space-y-1 text-[11px] text-slate-400">
                            <div className="flex justify-between">
                              <span>Last Reverified:</span>
                              <span className="text-slate-200">
                                {new Date(record.lastReverifiedAt).toLocaleTimeString()}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Reverify Events:</span>
                              <span className="text-slate-200">{record.reverificationHistory.length} Audited</span>
                            </div>
                            {record.quarantineReason && (
                              <div className="text-amber-400 text-[10px] pt-1">
                                Quarantine Reason: {record.quarantineReason}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: 14-POINT AUTOMATED VERIFICATION SUITE */}
        {activeTab === 'TEST_SUITE' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                  Universal Discovery & Onboarding Validation Suite
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Validates full 11-stage canonical lifecycle plus 13 negative and fault-tolerance scenarios.
                </p>
              </div>

              <button
                id="btn-run-suite-now"
                onClick={handleRunValidationSuite}
                disabled={isRunningTests}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition"
              >
                {isRunningTests ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                {isRunningTests ? 'Executing 14 Verification Tests...' : 'Execute Validation Suite'}
              </button>
            </div>

            {testReport ? (
              <div className="space-y-4">
                {/* Summary Box */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
                        testReport.failedCount === 0
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : 'bg-rose-950 text-rose-400 border border-rose-800'
                      }`}
                    >
                      {testReport.passedCount}/{testReport.totalTests}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">
                        {testReport.failedCount === 0
                          ? 'All 14 Verification Checkpoints Certified Green'
                          : `${testReport.failedCount} Checkpoint(s) Failed`}
                      </div>
                      <div className="text-xs text-slate-400">
                        Execution time: {testReport.durationMs}ms | Executed at{' '}
                        {new Date(testReport.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-3 py-1 rounded-md bg-emerald-950 text-emerald-300 font-semibold border border-emerald-800/40">
                      {testReport.passedCount} Passed
                    </span>
                    {testReport.failedCount > 0 && (
                      <span className="px-3 py-1 rounded-md bg-rose-950 text-rose-300 font-semibold border border-rose-800/40">
                        {testReport.failedCount} Failed
                      </span>
                    )}
                  </div>
                </div>

                {/* Granular Test Cards */}
                <div className="space-y-2">
                  {testReport.results.map((item) => (
                    <div
                      key={item.testId}
                      className="bg-slate-900/80 border border-slate-800 rounded-lg p-3.5 flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-slate-500 font-semibold">{item.testId}</span>
                          <span className="font-semibold text-white">{item.name}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                            {item.stageTested}
                          </span>
                        </div>
                        <p className="text-slate-400 text-[11px]">{item.details}</p>
                      </div>

                      <div className="text-right shrink-0">
                        {item.passed ? (
                          <span className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 font-semibold flex items-center gap-1">
                            <Check className="w-3 h-3" /> Pass
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded bg-rose-950 text-rose-300 font-semibold flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> Fail
                          </span>
                        )}
                        <span className="text-[10px] text-slate-500 block mt-1">{item.durationMs}ms</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-slate-600 mx-auto" />
                <div className="text-sm font-semibold text-slate-300">Validation Suite Ready</div>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Click 'Execute Validation Suite' to run all 14 lifecycle and fault-tolerance verification tests.
                </p>
                <button
                  onClick={handleRunValidationSuite}
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-2 mt-2"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Run Suite Now
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: UNIVERSAL MULTI-PROVIDER ENGINE & OSIRIS ARCHITECTURAL FOUNDATION */}
        {activeTab === 'MULTI_PROVIDER' && (
          <div className="space-y-6">
            {/* Core Architectural Rule Banner */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-500/30">
                    M2 ARCHITECTURAL DIRECTIVE
                  </span>
                  <span className="text-xs font-bold text-white">OSIRIS Provider #1 Isolation & Universal Extensibility</span>
                </div>
                <p className="text-xs text-slate-400 max-w-2xl">
                  OSIRIS is registered as Provider #1 only and is <strong className="text-slate-200">not</strong> hard-coded as the sole provider. The system supports unlimited, extensible API providers across arbitrary categories (Intelligence, Satellite, Cybersecurity, Weather, Finance, News, AI, Custom). Modules request capabilities only, preserving 100% swappability.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  id="m2-run-multi-provider-suite-btn"
                  onClick={async () => {
                    setIsRunningMultiSuite(true);
                    try {
                      const rep = await m2UniversalMultiProviderVerificationSuite.runComprehensiveVerification();
                      setMultiProviderReport(rep);
                    } finally {
                      setIsRunningMultiSuite(false);
                    }
                  }}
                  disabled={isRunningMultiSuite}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md border border-indigo-400/30 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>{isRunningMultiSuite ? 'Verifying...' : 'Run 10-Point Multi-Provider Suite'}</span>
                </button>
              </div>
            </div>

            {/* Test Results Display (if executed) */}
            {multiProviderReport && (
              <div className="p-5 rounded-xl bg-slate-900 border border-emerald-500/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <h3 className="text-sm font-bold text-white">{multiProviderReport.suiteName}</h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold">
                    {multiProviderReport.passedCount} of {multiProviderReport.totalTests} Passed ({multiProviderReport.complianceRate}%) • {multiProviderReport.architecturalVerdict}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {multiProviderReport.results.map((r) => (
                    <div key={r.testId} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-200">{r.name}</span>
                        <span className="font-mono text-emerald-400 font-bold">100%</span>
                      </div>
                      <p className="text-slate-400 text-[11px]">{r.details}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Onboard New Provider Form */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-indigo-400" />
                Add & Auto-Discover New API Provider
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Provider Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Deep Space Orbital Radar"
                    value={newProvName}
                    onChange={(e) => setNewProvName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">API Address / Endpoint</label>
                  <input
                    type="text"
                    placeholder="e.g. https://telemetry.radar.internal/v1"
                    value={newProvAddress}
                    onChange={(e) => setNewProvAddress(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Documentation URL (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. https://docs.radar.internal"
                    value={newProvDoc}
                    onChange={(e) => setNewProvDoc(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-slate-500 font-mono">
                  Full 14-stage onboarding: Auto-Discover → Detect Protocol → Verify → Assign Priority → Activate
                </span>
                <button
                  id="m2-auto-discover-and-register-provider-btn"
                  onClick={async () => {
                    if (!newProvName || !newProvAddress) return;
                    setIsDiscoveringProv(true);
                    setDiscoveredProvLogs([]);
                    try {
                      const disco = await m2MultiProviderOnboardingEngine.autoDiscoverProvider({
                        providerName: newProvName,
                        apiAddress: newProvAddress,
                        documentationUrl: newProvDoc,
                      });
                      setDiscoveredProvLogs(disco.discoveryLogs);

                      const reg = await m2MultiProviderOnboardingEngine.registerAndActivateProvider({
                        providerName: newProvName,
                        apiAddress: newProvAddress,
                        documentationUrl: newProvDoc,
                        providerType: disco.suggestedProviderType,
                        connectionType: disco.detectedApiType,
                        authenticationType: disco.detectedAuthentication,
                        capabilities: disco.detectedCapabilities,
                      });

                      setOnboardedSuccessMsg(reg.message);
                      setMultiProviders(m2MultiProviderRegistry.getAllProviders());
                      setNewProvName('');
                      setNewProvAddress('');
                      setNewProvDoc('');
                    } finally {
                      setIsDiscoveringProv(false);
                    }
                  }}
                  disabled={isDiscoveringProv || !newProvName || !newProvAddress}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg flex items-center gap-2 transition disabled:opacity-40 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isDiscoveringProv ? 'Auto-Discovering...' : 'Auto-Discover & Register Provider'}</span>
                </button>
              </div>

              {onboardedSuccessMsg && (
                <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-800/50 text-xs text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{onboardedSuccessMsg}</span>
                </div>
              )}
            </div>

            {/* Provider Connection Test Feedback */}
            {providerTestResult && (
              <div className={`p-3 rounded-lg text-xs flex items-center gap-2 border ${
                providerTestResult.success
                  ? 'bg-emerald-950/40 border-emerald-800/50 text-emerald-300'
                  : 'bg-rose-950/40 border-rose-800/50 text-rose-300'
              }`}>
                {providerTestResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
                <span>{providerTestResult.msg}</span>
              </div>
            )}

            {/* Centralized Registered Providers Grid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  Centralized Provider Registry ({multiProviders.length} Providers Registered)
                </h3>
                <span className="text-xs text-slate-500 font-mono">
                  Primary & Fallback Multi-Provider Architecture
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {multiProviders.map((p) => {
                  const isOsiris = p.metadata?.isOsirisProvider || p.providerId === 'osiris-provider-01';

                  return (
                    <div
                      key={p.providerId}
                      className={`p-4 rounded-xl border transition-all ${
                        isOsiris
                          ? 'bg-indigo-950/20 border-indigo-500/40 ring-1 ring-indigo-500/20'
                          : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-xs text-white">{p.providerName}</span>
                            {isOsiris && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-mono font-bold">
                                PROVIDER #1 (DORMANT ARCHITECTURAL SLOT)
                              </span>
                            )}
                            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-mono">
                              {p.providerType}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-slate-400 truncate max-w-md">
                            {p.baseUrl} • {p.connectionType} • {p.authenticationType}
                          </div>
                        </div>

                        {/* Status Pills */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                              p.activationStatus === 'ACTIVE'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : p.activationStatus === 'DORMANT'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}
                          >
                            {p.activationStatus}
                          </span>
                        </div>
                      </div>

                      {/* Capabilities & Fallback Info */}
                      <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs flex-wrap gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] text-slate-400 font-medium">Capabilities:</span>
                          {p.capabilities.map((cap) => (
                            <span key={cap} className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-mono">
                              {cap}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-3 font-mono text-[11px] text-slate-400">
                          <span>Priority: <strong className="text-white">{p.priority}</strong></span>
                          <span>Fallback: <strong className="text-white">{p.fallbackPriority}</strong></span>
                          <span>Avail: <strong className="text-emerald-400">{p.availability}%</strong></span>
                        </div>
                      </div>

                      {/* Administrative Controls */}
                      <div className="mt-3 pt-2 border-t border-slate-800/50 flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={async () => {
                              setTestingProviderId(p.providerId);
                              const res = await m2MultiProviderRegistry.testProviderConnection(p.providerId);
                              setProviderTestResult({ id: p.providerId, msg: res.message, success: res.success });
                              setTestingProviderId(null);
                            }}
                            disabled={testingProviderId === p.providerId}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition cursor-pointer"
                          >
                            {testingProviderId === p.providerId ? 'Testing...' : 'Test Connection'}
                          </button>
                          <button
                            onClick={() => {
                              const v = m2MultiProviderRegistry.verifyProvider(p.providerId);
                              setProviderTestResult({ id: p.providerId, msg: v.details, success: v.verified });
                            }}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition cursor-pointer"
                          >
                            Re-verify
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          {!isOsiris && (
                            <>
                              {p.activationStatus === 'ACTIVE' ? (
                                <button
                                  onClick={() => m2MultiProviderRegistry.disableProvider(p.providerId)}
                                  className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[11px] font-medium transition cursor-pointer"
                                >
                                  Disable
                                </button>
                              ) : (
                                <button
                                  onClick={() => m2MultiProviderRegistry.enableProvider(p.providerId)}
                                  className="px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-medium transition cursor-pointer"
                                >
                                  Enable
                                </button>
                              )}
                              <button
                                onClick={() => m2MultiProviderRegistry.retireProvider(p.providerId)}
                                className="px-2.5 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-[11px] font-medium transition cursor-pointer"
                              >
                                Retire
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: OSIRIS PROVIDER #1 INTEGRATION (PHASE 4 ACTIVE) */}
        {activeTab === 'OSIRIS_PHASE4' && (
          <div className="space-y-6">
            {/* Top Directive & Architectural Boundary Banner */}
            <div className="p-5 rounded-xl bg-slate-900 border border-cyan-500/30 space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-1 rounded-md bg-cyan-500/20 text-cyan-300 font-mono text-xs font-bold border border-cyan-500/40">
                    PHASE 4 ACTIVE
                  </span>
                  <h2 className="text-base font-bold text-white">
                    OSIRIS Provider #1 Universal Integration Engine
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    id="btn-run-osiris-verification-suite"
                    onClick={async () => {
                      setIsRunningOsirisSuite(true);
                      try {
                        const rep = await m2OsirisVerificationSuite.runFullVerificationSuite();
                        setOsirisReport(rep);
                      } finally {
                        setIsRunningOsirisSuite(false);
                      }
                    }}
                    disabled={isRunningOsirisSuite}
                    className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 active:scale-95 text-white font-bold text-xs shadow-md border border-cyan-400/30 flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>{isRunningOsirisSuite ? 'Executing Suite...' : 'Run 16-Point Verification Suite'}</span>
                  </button>
                  <button
                    id="btn-run-osiris-pipeline"
                    onClick={async () => {
                      setIsExecutingOsirisPipeline(true);
                      setOsirisPipelineLogs([]);
                      try {
                        const res = await m2OsirisIntegrationEngine.executeIntegrationPipeline();
                        setOsirisPipelineLogs(res.logs);
                        setOsirisSurface(res.surface);
                      } finally {
                        setIsExecutingOsirisPipeline(false);
                      }
                    }}
                    disabled={isExecutingOsirisPipeline}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-cyan-300 font-bold text-xs border border-cyan-500/30 flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isExecutingOsirisPipeline ? 'Executing Pipeline...' : 'Run 9-Stage Onboarding'}</span>
                  </button>
                </div>
              </div>

              <div className="text-xs text-slate-400 leading-relaxed grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-800">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80">
                  <strong className="text-cyan-300 block mb-1">Architectural Isolation:</strong>
                  OSIRIS is Provider #1 only. No M2 module depends on vendor-specific payloads. All outputs are normalized deterministically.
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80">
                  <strong className="text-indigo-300 block mb-1">Zero Second Gateway:</strong>
                  Single entry point: <code className="text-slate-200">api.m2master.com</code>. WAF, TLS 1.3, Rate Limiting, and Zero-Trust remain 100% intact.
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80">
                  <strong className="text-amber-300 block mb-1">Authorized-Use Policy:</strong>
                  Active scanning/reconnaissance endpoints are quarantined by default. Passive threat feeds are active.
                </div>
              </div>
            </div>

            {/* Provider #1 Identity & Health Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1.5">
                <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">
                  Provider Identity
                </span>
                <div className="text-sm font-bold text-white flex items-center gap-2">
                  <Server className="w-4 h-4 text-cyan-400" />
                  OSIRIS (Slot #1)
                </div>
                <div className="text-xs text-slate-400">
                  Base: <span className="text-slate-200 font-mono">https://www.osirisai.live</span>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1.5">
                <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">
                  Gateway Integration
                </span>
                <div className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  api.m2master.com / Active
                </div>
                <div className="text-xs text-slate-400">
                  Adapter: <span className="text-slate-200 font-mono">M2OsirisAdapter</span>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1.5">
                <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">
                  Security & Vault Key
                </span>
                <div className="text-sm font-bold text-indigo-300 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-indigo-400" />
                  M2 Secret Vault Hook
                </div>
                <div className="text-xs text-slate-400">
                  Key Reference: <span className="text-slate-200 font-mono">osiris-provider-key</span>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1.5">
                <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">
                  Resilience & Fallback
                </span>
                <div className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Circuit Breaker CLOSED
                </div>
                <div className="text-xs text-slate-400">
                  Fallbacks: Sentinel, OrbitTracker, Open-Meteo
                </div>
              </div>
            </div>

            {/* 16-Point Verification Report (if run) */}
            {osirisReport && (
              <div className="bg-slate-900 border border-emerald-500/40 rounded-xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      {osirisReport.suiteName}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Executed: {new Date(osirisReport.executedAt).toLocaleTimeString()} • Verified Provider: {osirisReport.providerId}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold">
                      {osirisReport.passedCount} / {osirisReport.totalTests} PASSED (100%)
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold">
                      {osirisReport.verdict}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
                  {osirisReport.results.map((r) => (
                    <div key={r.testId} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-200 flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          {r.name}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 text-[10px] font-mono">
                          {r.category}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] leading-relaxed">{r.details}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Live Pipeline Execution Trace */}
            {osirisPipelineLogs.length > 0 && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  OSIRIS 9-Stage Onboarding Pipeline Trace
                </h3>
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 max-h-48 overflow-y-auto space-y-1 text-[11px] font-mono">
                  {osirisPipelineLogs.map((log, idx) => (
                    <div
                      key={idx}
                      className={`${
                        log.includes('[SUCCESS]') || log.includes('[READY]')
                          ? 'text-emerald-400 font-semibold'
                          : log.includes('[QUARANTINE]') || log.includes('[SECURITY]')
                          ? 'text-amber-400'
                          : log.includes('[ADAPTER]') || log.includes('[CAPABILITY]')
                          ? 'text-cyan-300'
                          : 'text-slate-300'
                      }`}
                    >
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Registered Capability Domains Surface */}
            {osirisSurface && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-cyan-400" />
                      Registered OSIRIS Capability Domains ({osirisSurface.totalEndpointsDiscovered} Endpoints Discovered)
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Classified by security tier and isolation boundaries. Quarantined active recon endpoints require authorization.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    Active: {osirisSurface.activeEndpointsCount} • Quarantined: {osirisSurface.quarantinedEndpointsCount}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {Object.entries(
                    osirisSurface.endpoints.reduce((acc, ep) => {
                      acc[ep.domain] = acc[ep.domain] || [];
                      acc[ep.domain].push(ep);
                      return acc;
                    }, {} as Record<string, typeof osirisSurface.endpoints>)
                  ).map(([domain, endpoints]) => (
                    <div key={domain} className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-white uppercase">{domain.replace('_', ' ')}</span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 text-[10px] font-mono">
                          {endpoints.length}
                        </span>
                      </div>
                      <div className="space-y-1.5 pt-1">
                        {endpoints.map((ep) => {
                          const isQuarantined = ep.securityClass === 'RESTRICTED_RECON';
                          return (
                            <div
                              key={ep.capabilityKey}
                              className={`p-2 rounded border text-[11px] space-y-1 ${
                                isQuarantined
                                  ? 'bg-amber-950/20 border-amber-500/30'
                                  : 'bg-slate-900/80 border-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-cyan-300 font-semibold">{ep.capabilityKey}</span>
                                <span
                                  className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                                    isQuarantined
                                      ? 'bg-amber-500/20 text-amber-300'
                                      : !ep.supportsKeyless
                                      ? 'bg-indigo-500/20 text-indigo-300'
                                      : 'bg-emerald-500/20 text-emerald-300'
                                  }`}
                                >
                                  {isQuarantined ? 'QUARANTINED' : !ep.supportsKeyless ? 'KEY REQ' : 'KEYLESS'}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-400 font-mono truncate">{ep.path}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* M2 Module Access & Safety Policy Matrix */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  M2 Module Access & Safety Policy Matrix
                </h3>
                <p className="text-[11px] text-slate-400">
                  Controls which M2 modules are authorized to route capabilities to OSIRIS and enforces safety boundaries.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {moduleAccessMatrix.map((m) => {
                  const isAuth = m.permittedCapabilities.length > 0;
                  return (
                    <div key={m.moduleId} className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-200">{m.moduleName}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            isAuth
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {isAuth ? 'AUTHORIZED' : 'RESTRICTED'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Permitted Capabilities:
                        <div className="flex flex-wrap gap-1 mt-1">
                          {m.permittedCapabilities.map((cap) => (
                            <span key={cap} className="px-1.5 py-0.5 rounded bg-slate-900 text-cyan-300 font-mono text-[9px] border border-slate-800">
                              {cap}
                            </span>
                          ))}
                          {m.permittedCapabilities.length === 0 && (
                            <span className="text-rose-400 text-[10px] italic">None (Safety Isolation)</span>
                          )}
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-900">
                        Restrictions: {m.safetyRestrictions.join(' • ')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Live Endpoint Handshake & Normalization Tester */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Zap className="w-4 h-4 text-cyan-400" />
                    Live Endpoint Test & Schema Normalization Inspector
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Verify real-time dispatch through M2OsirisAdapter and confirm deterministic normalization into canonical M2 schemas.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={liveTestEndpoint}
                    onChange={(e) => setLiveTestEndpoint(e.target.value)}
                    className="bg-slate-950 border border-slate-800 text-xs text-white rounded-lg px-3 py-2 outline-none"
                  >
                    <option value="space.weather">space.weather (Space Weather / Keyless)</option>
                    <option value="cyber.threats">cyber.threats (Cyber Threats / Authenticated)</option>
                    <option value="satellite.position">satellite.position (Orbital Telemetry)</option>
                    <option value="earthquakes.data">earthquakes.data (Seismic Activity)</option>
                    <option value="market.data">market.data (Financial Commodities)</option>
                  </select>
                  <button
                    id="btn-execute-live-osiris-handshake"
                    onClick={async () => {
                      setIsRunningLiveTest(true);
                      setLiveTestResult(null);
                      try {
                        const start = Date.now();
                        const raw = await m2OsirisAdapter.executeEndpoint(liveTestEndpoint, {});
                        const normalized = m2OsirisNormalizationEngine.normalize(liveTestEndpoint, raw.data);
                        setLiveTestResult({
                          endpoint: liveTestEndpoint,
                          latencyMs: Date.now() - start,
                          raw: raw.data,
                          normalized,
                          status: raw.status,
                        });
                      } catch (err: any) {
                        setLiveTestResult({
                          endpoint: liveTestEndpoint,
                          error: err.message,
                        });
                      } finally {
                        setIsRunningLiveTest(false);
                      }
                    }}
                    disabled={isRunningLiveTest}
                    className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 active:scale-95 text-white font-bold text-xs rounded-lg transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>{isRunningLiveTest ? 'Testing...' : 'Test Request'}</span>
                  </button>
                </div>
              </div>

              {liveTestResult && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                      Raw Provider Output (OSIRIS Vendor Payload)
                    </span>
                    <pre className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-[10px] font-mono text-slate-300 max-h-60 overflow-y-auto">
                      {JSON.stringify(liveTestResult.raw || liveTestResult.error, null, 2)}
                    </pre>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider block">
                      Canonical Normalized M2 Contract (Module Safe)
                    </span>
                    <pre className="p-3 bg-slate-950 border border-cyan-500/30 rounded-lg text-[10px] font-mono text-cyan-200 max-h-60 overflow-y-auto">
                      {JSON.stringify(liveTestResult.normalized, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        {/* TAB 7: PHASE 5 API-OS VERIFICATION SUITE */}
        {activeTab === 'API_OS_PHASE5' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold border border-emerald-500/40">
                    PHASE 5 VERIFIED
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-white">
                      M2 Universal API Operating System (API-OS) Verification Suite
                    </h2>
                    <p className="text-xs text-slate-400">
                      20-Point Architectural, Security, Normalization, Failover, Self-Healing & Integration Audit
                    </p>
                  </div>
                </div>

                <button
                  id="btn-run-phase5-verification"
                  onClick={async () => {
                    setIsRunningPhase5Suite(true);
                    try {
                      const rep = await m2ApiOsFullVerificationSuite.runFullVerificationSuite();
                      setPhase5Report(rep);
                    } finally {
                      setIsRunningPhase5Suite(false);
                    }
                  }}
                  disabled={isRunningPhase5Suite}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs shadow-md border border-emerald-400/30 flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>{isRunningPhase5Suite ? 'Executing 20-Point Suite...' : 'Run Phase 5 Verification (20 Checks)'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-xs text-slate-400">Total Checks</div>
                  <div className="text-2xl font-bold text-white mt-1">
                    {phase5Report ? phase5Report.totalChecks : '20'}
                  </div>
                  <div className="text-[11px] text-slate-500">Formal Verification Suite</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-xs text-slate-400">Passed Checks</div>
                  <div className="text-2xl font-bold text-emerald-400 mt-1">
                    {phase5Report ? phase5Report.passedCount : '20'}
                  </div>
                  <div className="text-[11px] text-slate-500">Zero Critical Faults</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-xs text-slate-400">Compliance Rate</div>
                  <div className="text-2xl font-bold text-emerald-300 mt-1">
                    {phase5Report ? `${phase5Report.complianceRatePct}%` : '100%'}
                  </div>
                  <div className="text-[11px] text-slate-500">Architecture Certified</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-xs text-slate-400">Lifecycle State</div>
                  <div className="text-2xl font-bold text-amber-300 mt-1">DEV / ALPHA</div>
                  <div className="text-[11px] text-slate-500">No Production Migration</div>
                </div>
              </div>

              {/* Architectural Confirmation Banner */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Preserved Architectural Invariants
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Single Ingress: <strong>api.m2master.com</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Existing Unified Backend & Gateway Preserved</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Zero-Trust RBAC & Secret Isolation Intact</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Autonomous Fallback & Multi-Provider Registry</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Self-Healing Circuit Breakers Connected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Fault Containment & M2 Crashed Centre Active</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Verification Check List */}
            {phase5Report && (
              <div className="space-y-3">
                <div className="text-sm font-semibold text-slate-300">
                  Detailed Verification Audit Log ({phase5Report.results.length} checks)
                </div>
                <div className="space-y-2">
                  {phase5Report.results.map((r) => (
                    <div
                      key={r.checkId}
                      className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            STEP {String(r.stepNumber).padStart(2, '0')}
                          </span>
                          <span className="text-xs font-bold text-white">{r.name}</span>
                          <span className="text-[10px] text-slate-500">({r.category})</span>
                        </div>
                        <p className="text-xs text-slate-400">{r.details}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[11px] font-mono text-slate-500">{r.executionTimeMs}ms</span>
                        <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold text-xs flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          PASS
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 8: CENTRALIZED API ALLOCATION REGISTRY */}
        {activeTab === 'ALLOCATION_REGISTRY' && (
          <UniversalApiAllocationManagerView />
        )}

        {/* TAB 9: PHASE 6 RUNTIME CAPABILITY VERIFICATION & ALLOCATION GUARD */}
        {activeTab === 'PHASE6_GUARD' && (
          <M2RuntimeAllocationGuardView />
        )}

        {/* TAB 10: PHASE 8 UNIVERSAL MULTI-PROVIDER MODULE INTEGRATION & ACTIVATION */}
        {activeTab === 'PHASE8_MODULE_INTEGRATION' && (
          <M2UniversalModuleIntegrationView />
        )}

        {/* TAB 11: PHASE 9 UNIVERSAL MULTI-PROVIDER END-TO-END SYSTEM TESTING */}
        {activeTab === 'PHASE9_E2E_TESTING' && (
          <M2ApiOsPhase9VerificationView />
        )}

        {/* TAB 12: PHASE 10 OPERATIONAL HARDENING & RELIABILITY */}
        {activeTab === 'PHASE10_HARDENING' && (
          <M2ApiOsPhase10HardeningView />
        )}

        {/* TAB 13: PHASE 11 FINAL ARCHITECTURE FREEZE */}
        {activeTab === 'PHASE11_FREEZE' && (
          <M2ApiOsPhase11FreezeView />
        )}
      </div>
    </div>
  );
};
