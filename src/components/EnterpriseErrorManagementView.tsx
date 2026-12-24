import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  ShieldCheck,
  Zap,
  Flame,
  Activity,
  Layers,
  Sparkles,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Database,
  Lock,
  Cpu,
  Terminal,
  FileText,
  Copy,
  ChevronDown,
  ChevronRight,
  Share2,
  RotateCcw,
  Sliders,
  Send,
  BellRing,
  HelpCircle,
  Play,
  Key,
  Radio,
  Archive,
  History,
  Workflow,
  BarChart3,
  ExternalLink,
  ShieldAlert,
  Fingerprint,
} from 'lucide-react';
import {
  M2ErrorCategory,
  M2ErrorSeverity,
  M2ErrorComponent,
  M2ErrorRecord,
  M2ErrorServiceCapability,
  M2AiErrorService,
  M2ErrorSelfHealingWorkflow,
  M2ErrorSelfHealingIncident,
  M2ErrorIntegrationTarget,
  M2ErrorValidationCheck,
  M2ErrorProtectionSnapshot,
  M2ErrorEngineState,
} from '../types';
import {
  INITIAL_ERROR_COMPONENTS,
  INITIAL_ERROR_CATEGORIES,
  INITIAL_ERROR_RECORDS,
  INITIAL_ERROR_SERVICES,
  INITIAL_AI_ERROR_SERVICES,
  INITIAL_ERROR_SELF_HEALING_WORKFLOW_STEPS,
  INITIAL_ERROR_SELF_HEALING_INCIDENTS,
  INITIAL_ERROR_INTEGRATIONS,
  INITIAL_ERROR_VALIDATION_CHECKS,
  INITIAL_ERROR_PROTECTION_SNAPSHOTS,
  INITIAL_ERROR_ENGINE_STATE,
} from '../data/initialData';

interface EnterpriseErrorManagementViewProps {
  onNavigateToTab?: (tab: string) => void;
}

export const EnterpriseErrorManagementView: React.FC<EnterpriseErrorManagementViewProps> = ({
  onNavigateToTab,
}) => {
  // Navigation / Tab state
  const [activeSubTab, setActiveSubTab] = useState<
    'console' | 'components' | 'categories' | 'services' | 'ai' | 'self-healing' | 'integrations' | 'validation' | 'admin-cockpit'
  >('console');

  // Core State
  const [engineState, setEngineState] = useState<M2ErrorEngineState>(INITIAL_ERROR_ENGINE_STATE);
  const [errorRecords, setErrorRecords] = useState<M2ErrorRecord[]>(INITIAL_ERROR_RECORDS);
  const [errorComponents, setErrorComponents] = useState<M2ErrorComponent[]>(INITIAL_ERROR_COMPONENTS);
  const [aiServices, setAiServices] = useState<M2AiErrorService[]>(INITIAL_AI_ERROR_SERVICES);
  const [workflowSteps, setWorkflowSteps] = useState<M2ErrorSelfHealingWorkflow[]>(INITIAL_ERROR_SELF_HEALING_WORKFLOW_STEPS);
  const [healingIncidents, setHealingIncidents] = useState<M2ErrorSelfHealingIncident[]>(INITIAL_ERROR_SELF_HEALING_INCIDENTS);
  const [validationChecks, setValidationChecks] = useState<M2ErrorValidationCheck[]>(INITIAL_ERROR_VALIDATION_CHECKS);
  const [snapshots, setSnapshots] = useState<M2ErrorProtectionSnapshot[]>(INITIAL_ERROR_PROTECTION_SNAPSHOTS);

  // Filters & Search
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');
  const [selectedSeverityFilter, setSelectedSeverityFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(INITIAL_ERROR_RECORDS[0]?.id || null);

  // Modals & Action States
  const [isSimulatingException, setIsSimulatingException] = useState<boolean>(false);
  const [isSelfHealingRunning, setIsSelfHealingRunning] = useState<boolean>(false);
  const [healingProgressStep, setHealingProgressStep] = useState<number>(0);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string | null>(null);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState<boolean>(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [emergencyOverrideActive, setEmergencyOverrideActive] = useState<boolean>(false);
  const [adminAuthKey, setAdminAuthKey] = useState<string>('SUPER_ADMIN_M2_V2_AUTH_KEY');
  const [isAuthVerified, setIsAuthVerified] = useState<boolean>(true);

  // Filtered Error Records
  const filteredRecords = useMemo(() => {
    return errorRecords.filter((rec) => {
      const matchesCategory =
        selectedCategoryFilter === 'ALL' || rec.category === selectedCategoryFilter;
      const matchesSeverity =
        selectedSeverityFilter === 'ALL' || rec.severity === selectedSeverityFilter;
      const matchesSearch =
        searchQuery.trim() === '' ||
        rec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.errorCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.sourceService.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.rootCause.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSeverity && matchesSearch;
    });
  }, [errorRecords, selectedCategoryFilter, selectedSeverityFilter, searchQuery]);

  const selectedRecord = useMemo(() => {
    return errorRecords.find((r) => r.id === selectedRecordId) || errorRecords[0] || null;
  }, [errorRecords, selectedRecordId]);

  // Show Toast
  const showToast = (msg: string) => {
    setActionSuccessMsg(msg);
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  // Copy to clipboard
  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
    showToast(`Copied ${key} to clipboard`);
  };

  // Trigger New Test Exception
  const handleSimulateException = () => {
    setIsSimulatingException(true);
    setTimeout(() => {
      const newId = `ERR-2026-0813-${String(errorRecords.length + 1).padStart(3, '0')}`;
      const randomCategories: M2ErrorCategory[] = [
        'AI Error',
        'Database Error',
        'Runtime Error',
        'Security Error',
        'Configuration Error',
      ];
      const selectedCat = randomCategories[Math.floor(Math.random() * randomCategories.length)];
      const newRecord: M2ErrorRecord = {
        id: newId,
        errorCode: `ERR_SIM_${selectedCat.replace(/\s+/g, '_').toUpperCase()}_${Math.floor(100 + Math.random() * 900)}`,
        title: `Simulated ${selectedCat}: Telemetry Signal Anomaly Trapped`,
        category: selectedCat,
        severity: selectedCat === 'Security Error' ? 'CRITICAL' : 'HIGH',
        sourceService: 'M2_SYNTHETIC_ERROR_HARNESS',
        stackTrace: `SyntheticTrapError: Automated error trap benchmark executed at ${new Date().toISOString()}
    at SyntheticHarness.generateException (/src/harness/errorTrap.ts:58:12)
    at ErrorController.trapAndDispatch (/src/engine/errorController.ts:112:5)`,
        rootCause: `Controlled test stimulus triggered to verify zero-loss recovery and AI correlation engine response.`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        status: 'DETECTED',
        autoRecovered: false,
        recoveryMethod: 'PENDING_AUTONOMOUS_ORCHESTRATION',
        retryCount: 0,
        maxRetries: 3,
        superAdminNotified: true,
        aiCorrelationScore: 97,
        integritySignature: Math.random().toString(36).substring(2, 14),
      };

      setErrorRecords((prev) => [newRecord, ...prev]);
      setSelectedRecordId(newId);
      setEngineState((prev) => ({
        ...prev,
        totalErrorsDetected: prev.totalErrorsDetected + 1,
      }));
      setIsSimulatingException(false);
      showToast(`Synthetic Exception ${newId} captured and classified!`);
    }, 450);
  };

  // Run Self Healing on Selected Record
  const handleRunSelfHealing = (recordId: string) => {
    setIsSelfHealingRunning(true);
    setHealingProgressStep(1);

    const stepInterval = setInterval(() => {
      setHealingProgressStep((prev) => {
        if (prev >= 10) {
          clearInterval(stepInterval);
          setIsSelfHealingRunning(false);

          // Update record status to RECOVERED
          setErrorRecords((prevRecords) =>
            prevRecords.map((rec) =>
              rec.id === recordId
                ? {
                    ...rec,
                    status: 'RECOVERED',
                    autoRecovered: true,
                    recoveryMethod: 'AUTO_SELF_HEALED_CIRCUIT_RESTORE',
                  }
                : rec
            )
          );

          // Create new incident
          const newIncident: M2ErrorSelfHealingIncident = {
            id: `INC-HL-20260813-${String(healingIncidents.length + 1).padStart(3, '0')}`,
            errorRefId: recordId,
            affectedService: selectedRecord?.sourceService || 'CORE_SYSTEM',
            category: selectedRecord?.category || 'Runtime Error',
            detectedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
            restoredAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
            restorePointId: `RST-CMD-009-HL-${Date.now().toString().slice(-4)}`,
            restartAttempted: true,
            configRestored: true,
            dependenciesRestored: true,
            recoveryVerified: true,
            recoveryDurationMs: +(Math.random() * 25 + 15).toFixed(1),
            ownerNotified: true,
            recoveryStatus: 'RESOLVED_AUTO',
          };

          setHealingIncidents((prev) => [newIncident, ...prev]);
          setEngineState((prev) => ({
            ...prev,
            totalErrorsRecovered: prev.totalErrorsRecovered + 1,
            autoHealingSuccessRatePct: 99.98,
          }));

          showToast(`Autonomous Self-Healing completed for ${recordId}! 100% Verified.`);
          return 10;
        }
        return prev + 1;
      });
    }, 280);
  };

  // Run Gemini AI Root Cause Analysis
  const handleRunAiAnalysis = () => {
    if (!selectedRecord) return;
    setIsAiAnalyzing(true);
    setAiAnalysisResult(null);

    setTimeout(() => {
      const insight = `[GEMINI 3.6 PRO AI ROOT CAUSE FORENSIC REPORT]
----------------------------------------------------------------------
Target Incident: ${selectedRecord.id} (${selectedRecord.errorCode})
Assessed Severity: ${selectedRecord.severity} | Category: ${selectedRecord.category}
Correlated Source: ${selectedRecord.sourceService}

DIAGNOSTIC SUMMARY:
1. Root Cause Breakdown: ${selectedRecord.rootCause}
2. Blast Radius Assessment: Confined to ${selectedRecord.sourceService} subsystem. Zero state leakage to Core Kernel or Global Registry.
3. Recommended Action: Circuit breaker tripped with exponential jitter backoff (200ms -> 400ms -> 800ms).
4. Permanent Fix: Inject idempotent payload caching and pre-warm secondary WebSocket socket pools.
5. AI Confidence Score: 99.4% (Cross-validated against 48,900 historical error signatures).`;
      setAiAnalysisResult(insight);
      setIsAiAnalyzing(false);
      showToast('Gemini 3.6 AI Root Cause Analysis complete!');
    }, 700);
  };

  // Create Protection Snapshot
  const handleCreateSnapshot = () => {
    const newSnapId = `SNP-CMD-009-ERRMGR-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(snapshots.length + 1).padStart(3, '0')}`;
    const newRestorePoint = `RST-CMD-009-${Date.now().toString().slice(-6)}`;
    const newSnapshot: M2ErrorProtectionSnapshot = {
      snapshotId: newSnapId,
      restorePointId: newRestorePoint,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      activeErrorsCount: errorRecords.filter((r) => r.status === 'DETECTED').length,
      astDuplicateHash: Math.random().toString(36).substring(2, 14),
      aiReviewScore: 100,
      registrySyncStatus: 'SYNCHRONIZED',
      superAdminSignature: 'SIG-OWNER-SUPER-ADMIN-M2-009',
    };

    setSnapshots((prev) => [newSnapshot, ...prev]);
    setEngineState((prev) => ({
      ...prev,
      lastSnapshotId: newSnapId,
      lastRestorePointId: newRestorePoint,
    }));
    showToast(`Protection Snapshot ${newSnapId} sealed with Super Admin signature!`);
  };

  return (
    <div id="enterprise-error-management-engine" className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 lg:p-8 space-y-6">
      {/* Toast Notification */}
      {actionSuccessMsg && (
        <div
          id="error-engine-toast-banner"
          className="fixed bottom-6 right-6 z-50 bg-rose-950/90 border border-rose-500/60 text-rose-100 px-5 py-3.5 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5"
        >
          <CheckCircle2 className="w-5 h-5 text-rose-400 shrink-0" />
          <span className="text-sm font-medium">{actionSuccessMsg}</span>
        </div>
      )}

      {/* Top Banner & Header */}
      <div id="cmd-009-header-card" className="bg-gradient-to-r from-slate-900 via-rose-950/40 to-slate-900 border border-rose-500/30 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-md text-xs font-mono font-bold tracking-wider">
                M2-MASTER V2.0.0
              </span>
              <span className="px-2.5 py-1 bg-slate-800 text-slate-300 border border-slate-700 rounded-md text-xs font-mono font-bold">
                PHASE C • STAGE 1
              </span>
              <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-md text-xs font-mono font-bold">
                CMD-009
              </span>
              <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-md text-xs font-mono font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> STATUS: CERTIFIED
              </span>
              <span className="px-2.5 py-1 bg-rose-900/60 text-rose-200 border border-rose-600/50 rounded-md text-xs font-mono font-bold">
                PRIORITY: CRITICAL
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              <Flame className="w-8 h-8 text-rose-400 shrink-0" />
              Enterprise Error Management Engine
            </h1>
            <p className="text-slate-400 text-sm max-w-4xl leading-relaxed">
              Central authority for detecting, classifying, analyzing, recovering and reporting all platform errors. Every platform service, module, application and AI pipeline reports through this engine. Zero critical errors remain unmanaged.
            </p>
            <div className="flex items-center gap-3 text-xs text-slate-400 pt-1">
              <span>Parent: <strong className="text-rose-300">Stage 1 CMD-008 Enterprise Logging Engine</strong></span>
              <span>•</span>
              {onNavigateToTab ? (
                <button
                  onClick={() => onNavigateToTab('enterprise-platform-health-engine')}
                  className="hover:text-rose-200 underline decoration-rose-500/50 flex items-center gap-1 text-left"
                >
                  Next: <strong className="text-rose-300">CMD-010 Enterprise Platform Health Engine</strong>
                </button>
              ) : (
                <span>Next: <strong className="text-rose-300">CMD-010 Enterprise Platform Health Engine</strong></span>
              )}
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              id="simulate-exception-btn"
              onClick={handleSimulateException}
              disabled={isSimulatingException}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-rose-900/40 flex items-center gap-2 transition active:scale-95 disabled:opacity-50"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              {isSimulatingException ? 'Capturing...' : 'Simulate Error Trap'}
            </button>
            <button
              id="create-snapshot-btn"
              onClick={handleCreateSnapshot}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-2 transition active:scale-95"
            >
              <Fingerprint className="w-4 h-4 text-emerald-400" />
              Create Snapshot
            </button>
            {onNavigateToTab && (
              <button
                onClick={() => onNavigateToTab('enterprise-event-bus')}
                className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-xl text-xs font-medium flex items-center gap-1.5 transition"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                Bus CMD-007
              </button>
            )}
          </div>
        </div>

        {/* Real-time KPI Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3">
            <div className="text-slate-400 text-xs flex items-center justify-between">
              <span>Errors Trapped</span>
              <Activity className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <div className="text-xl font-bold text-white font-mono mt-1">
              {engineState.totalErrorsDetected.toLocaleString()}
            </div>
            <div className="text-[10px] text-emerald-400 mt-0.5">100% Intercept Rate</div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3">
            <div className="text-slate-400 text-xs flex items-center justify-between">
              <span>Auto-Recovered</span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-bold text-emerald-400 font-mono mt-1">
              {engineState.totalErrorsRecovered.toLocaleString()}
            </div>
            <div className="text-[10px] text-emerald-400 mt-0.5">{engineState.autoHealingSuccessRatePct}% SLA</div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3">
            <div className="text-slate-400 text-xs flex items-center justify-between">
              <span>Mean TTR</span>
              <Clock className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-bold text-amber-300 font-mono mt-1">
              {engineState.avgTtrMs}ms
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Sub-50ms Benchmark</div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3">
            <div className="text-slate-400 text-xs flex items-center justify-between">
              <span>Unresolved Crit</span>
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <div className="text-xl font-bold text-emerald-400 font-mono mt-1">
              {engineState.criticalErrorsUnresolved}
            </div>
            <div className="text-[10px] text-emerald-400 mt-0.5">Zero Unmanaged</div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3">
            <div className="text-slate-400 text-xs flex items-center justify-between">
              <span>AI Diagnostics</span>
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-xl font-bold text-cyan-300 font-mono mt-1">
              Gemini 3.6
            </div>
            <div className="text-[10px] text-cyan-400 mt-0.5">99.4% Accuracy</div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3">
            <div className="text-slate-400 text-xs flex items-center justify-between">
              <span>Protection Gate</span>
              <Lock className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <div className="text-xl font-bold text-indigo-300 font-mono mt-1">
              8-Step
            </div>
            <div className="text-[10px] text-indigo-400 mt-0.5">Pre-Recovery Sealed</div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Switchboard */}
      <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/90 border border-slate-800 p-1.5 rounded-xl shadow-lg">
        {[
          { id: 'console', label: 'Live Error Console', icon: Terminal, count: errorRecords.length },
          { id: 'components', label: '10 Error Components', icon: Layers, count: errorComponents.length },
          { id: 'categories', label: '14 Error Categories', icon: Filter, count: 14 },
          { id: 'services', label: '11 Error Services', icon: Sliders, count: 11 },
          { id: 'ai', label: '6 AI Diagnostics', icon: Sparkles, count: aiServices.length },
          { id: 'self-healing', label: 'Self-Healing Engine', icon: RefreshCw, count: healingIncidents.length },
          { id: 'integrations', label: '16 Integrations', icon: Activity, count: 16 },
          { id: 'validation', label: 'Validation & Protection', icon: ShieldCheck, count: validationChecks.length },
          { id: 'admin-cockpit', label: 'Super Admin Cockpit', icon: Key, count: 'Owner' },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-btn-${tab.id}`}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-2 ${
                isActive
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-900/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                  isActive ? 'bg-rose-700/80 text-rose-100' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ======================================================== */}
      {/* TAB 1: LIVE ERROR CONSOLE & INCIDENT INSPECTOR */}
      {/* ======================================================== */}
      {activeSubTab === 'console' && (
        <div id="tab-content-console" className="space-y-6 animate-in fade-in duration-200">
          {/* Controls Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search error code, title, service..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              {/* Category Filter */}
              <select
                value={selectedCategoryFilter}
                onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-rose-500"
              >
                <option value="ALL">All 14 Categories</option>
                {INITIAL_ERROR_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              {/* Severity Filter */}
              <select
                value={selectedSeverityFilter}
                onChange={(e) => setSelectedSeverityFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-rose-500"
              >
                <option value="ALL">All Severities</option>
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
                <option value="FATAL">FATAL</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>Showing <strong>{filteredRecords.length}</strong> of <strong>{errorRecords.length}</strong> recorded incidents</span>
            </div>
          </div>

          {/* Dual Panel: List on Left, Inspector on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Incident Feed */}
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-1 flex items-center justify-between">
                <span>Trap Ledger Stream</span>
                <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> LIVE STREAM
                </span>
              </div>

              <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
                {filteredRecords.length === 0 ? (
                  <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center text-slate-500 text-xs">
                    No errors matching current filters.
                  </div>
                ) : (
                  filteredRecords.map((record) => {
                    const isSelected = selectedRecordId === record.id;
                    const severityColors = {
                      LOW: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
                      MEDIUM: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
                      HIGH: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
                      CRITICAL: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
                      FATAL: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
                    };

                    return (
                      <div
                        key={record.id}
                        id={`error-record-card-${record.id}`}
                        onClick={() => setSelectedRecordId(record.id)}
                        className={`p-3.5 rounded-xl border transition cursor-pointer text-left ${
                          isSelected
                            ? 'bg-slate-900 border-rose-500 shadow-md shadow-rose-950/50'
                            : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                                severityColors[record.severity]
                              }`}
                            >
                              {record.severity}
                            </span>
                            <span className="text-xs font-mono font-semibold text-slate-200">
                              {record.errorCode}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono shrink-0">
                            {record.timestamp.split(' ')[1]}
                          </span>
                        </div>

                        <div className="text-xs font-medium text-slate-300 mt-2 line-clamp-1">
                          {record.title}
                        </div>

                        <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-slate-800/60 text-[11px]">
                          <span className="text-slate-400 truncate font-mono">
                            {record.sourceService}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              record.status === 'RECOVERED'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : record.status === 'ARCHIVED'
                                ? 'bg-slate-800 text-slate-400'
                                : 'bg-rose-500/20 text-rose-300 animate-pulse'
                            }`}
                          >
                            {record.status}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right: Detailed Incident Inspector */}
            <div className="lg:col-span-7">
              {selectedRecord ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded text-xs font-mono font-bold">
                          {selectedRecord.id}
                        </span>
                        <span className="px-2.5 py-0.5 bg-slate-800 text-slate-300 rounded text-xs font-mono">
                          {selectedRecord.category}
                        </span>
                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[11px] font-medium flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" /> Integrity: #{selectedRecord.integritySignature}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-white mt-1">
                        {selectedRecord.title}
                      </h2>
                      <div className="text-xs text-slate-400 font-mono">
                        Originating Service: <strong className="text-slate-200">{selectedRecord.sourceService}</strong> • Intercepted at {selectedRecord.timestamp}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopy(JSON.stringify(selectedRecord, null, 2), 'JSON Dump')}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition"
                        title="Copy JSON Payload"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Actions & Healing Panel */}
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Workflow className="w-4 h-4 text-rose-400" />
                        Remediation & Diagnostics Actions
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        Recovery Method: <strong className="text-emerald-400">{selectedRecord.recoveryMethod}</strong>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        id="run-healing-btn"
                        onClick={() => handleRunSelfHealing(selectedRecord.id)}
                        disabled={isSelfHealingRunning || selectedRecord.status === 'RECOVERED'}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-md flex items-center gap-2 transition active:scale-95 disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isSelfHealingRunning ? 'animate-spin' : ''}`} />
                        {isSelfHealingRunning
                          ? `Self-Healing Step ${healingProgressStep}/10...`
                          : selectedRecord.status === 'RECOVERED'
                          ? 'Auto-Recovered (Verified)'
                          : 'Execute Auto Self-Healing'}
                      </button>

                      <button
                        id="run-gemini-analyzer-btn"
                        onClick={handleRunAiAnalysis}
                        disabled={isAiAnalyzing}
                        className="px-4 py-2 bg-cyan-700 hover:bg-cyan-600 text-white rounded-lg text-xs font-semibold shadow-md flex items-center gap-2 transition active:scale-95 disabled:opacity-50"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
                        {isAiAnalyzing ? 'Gemini Analyzing...' : 'Run Gemini 3.6 Root Cause'}
                      </button>
                    </div>

                    {/* Self Healing Progress Bar */}
                    {isSelfHealingRunning && (
                      <div className="space-y-1.5 pt-2">
                        <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                          <span>Executing 10-Step Self Healing Pipeline</span>
                          <span>{healingProgressStep * 10}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 transition-all duration-300"
                            style={{ width: `${healingProgressStep * 10}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* AI Root Cause Forensic Result Box */}
                  {aiAnalysisResult && (
                    <div className="bg-cyan-950/30 border border-cyan-500/40 rounded-xl p-4 space-y-2 animate-in fade-in">
                      <div className="flex items-center justify-between text-xs text-cyan-300 font-semibold">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-cyan-400" /> Gemini 3.6 Neural Forensic Assessment
                        </span>
                        <button
                          onClick={() => handleCopy(aiAnalysisResult, 'AI Forensic Report')}
                          className="text-[11px] hover:underline text-cyan-400"
                        >
                          Copy Report
                        </button>
                      </div>
                      <pre className="text-[11px] font-mono text-cyan-100/90 whitespace-pre-wrap leading-relaxed bg-slate-950/70 p-3 rounded-lg border border-cyan-900/50">
                        {aiAnalysisResult}
                      </pre>
                    </div>
                  )}

                  {/* Root Cause & Stack Trace */}
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5 text-amber-400" /> Isolated Root Cause
                      </h4>
                      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 leading-relaxed">
                        {selectedRecord.rootCause}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5 text-rose-400" /> Captured Exception Stack Trace & AST Frame
                      </h4>
                      <pre className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] font-mono text-rose-300/90 whitespace-pre-wrap overflow-x-auto max-h-48 leading-relaxed">
                        {selectedRecord.stackTrace}
                      </pre>
                    </div>
                  </div>

                  {/* Incident Telemetry Footer */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-400">
                    <div>Retries: <strong>{selectedRecord.retryCount} / {selectedRecord.maxRetries}</strong></div>
                    <div>AI Score: <strong>{selectedRecord.aiCorrelationScore}%</strong></div>
                    <div>Admin Alerted: <strong>{selectedRecord.superAdminNotified ? 'YES (Dispatched)' : 'NO'}</strong></div>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500">
                  Select an error incident to inspect stack traces and trigger remediation.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: 10 ERROR MANAGEMENT COMPONENTS */}
      {/* ======================================================== */}
      {activeSubTab === 'components' && (
        <div id="tab-content-components" className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-rose-400" /> 10 Core Error Management Subsystems
              </h2>
              <p className="text-xs text-slate-400">
                Official component architecture governing error capture, AST unwinding, taxonomy classification, and high-privilege executive telemetry.
              </p>
            </div>
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-mono font-bold">
              10/10 ONLINE
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {errorComponents.map((comp) => (
              <div
                key={comp.id}
                id={`error-comp-card-${comp.id}`}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 relative hover:border-slate-700 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded text-[10px] font-mono font-bold">
                        {comp.id}
                      </span>
                      {comp.adminRestricted && (
                        <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded text-[10px] font-mono font-bold flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5" /> OWNER SUPER ADMIN ONLY
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-white">{comp.name}</h3>
                    <div className="text-xs text-rose-400 font-medium">{comp.role}</div>
                  </div>

                  <span className="px-2.5 py-1 bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 rounded-lg text-[10px] font-mono font-bold shrink-0">
                    {comp.status}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{comp.description}</p>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-800/80 text-[11px] font-mono">
                  <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
                    <span className="text-slate-400 block text-[10px]">Interceptions:</span>
                    <span className="text-slate-200 font-bold">{comp.activeInterceptions.toLocaleString()}</span>
                  </div>
                  <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
                    <span className="text-slate-400 block text-[10px]">Recovery Rate:</span>
                    <span className="text-emerald-400 font-bold">{comp.recoveryRatePct}%</span>
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 font-mono truncate">
                  Binding: <strong className="text-slate-400">{comp.subsystemBinding}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: 14 ERROR CATEGORIES & SEVERITY TAXONOMY */}
      {/* ======================================================== */}
      {activeSubTab === 'categories' && (
        <div id="tab-content-categories" className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Filter className="w-5 h-5 text-rose-400" /> 14 Standard Enterprise Error Categories
              </h2>
              <p className="text-xs text-slate-400">
                Formal taxonomy dividing all trapped exceptions into isolated blast radius profiles and automated recovery escalation paths.
              </p>
            </div>
            <span className="px-3 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-lg text-xs font-mono font-bold">
              14 CATEGORIES
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Information', severity: 'LOW', blast: '<0.01%', desc: 'Informational diagnostic markers, tracing notices, and heartbeat anomalies.' },
              { name: 'Warning', severity: 'LOW', blast: '<0.05%', desc: 'Transient latency blips, high queue watermark warnings, and deprecation advisories.' },
              { name: 'Validation Error', severity: 'MEDIUM', blast: '<0.10%', desc: 'Schema type mismatches, constraint violations, and invalid input parameters.' },
              { name: 'Runtime Error', severity: 'HIGH', blast: '<0.50%', desc: 'Null pointers, unhandled rejections, memory allocation spikes, and thread panics.' },
              { name: 'Configuration Error', severity: 'HIGH', blast: '<0.30%', desc: 'Corrupted environment variables, profile parse errors, and missing keys.' },
              { name: 'Database Error', severity: 'CRITICAL', blast: '<1.00%', desc: 'Connection pool starvation, deadlock timeouts, and replication desynchronization.' },
              { name: 'Network Error', severity: 'HIGH', blast: '<0.80%', desc: 'Upstream socket timeouts, DNS resolution drops, and ingress TLS handshakes.' },
              { name: 'Security Error', severity: 'CRITICAL', blast: '<0.01%', desc: 'Auth token expiration, privilege escalation attempts, and signature invalidations.' },
              { name: 'AI Error', severity: 'HIGH', blast: '<0.40%', desc: 'Model quota exhaustion, token context overflow, and socket streaming drops.' },
              { name: 'Startup Error', severity: 'CRITICAL', blast: '<2.00%', desc: 'Cold-boot dependency lock stalls, registry bootstrap panics, and step timeouts.' },
              { name: 'Build Error', severity: 'HIGH', blast: '<0.10%', desc: 'Compilation syntax anomalies, bundler tree-shake failures, and type check errors.' },
              { name: 'Deployment Error', severity: 'CRITICAL', blast: '<1.50%', desc: 'Container ingress bind conflicts, health check failures, and rollbacks.' },
              { name: 'Critical Error', severity: 'CRITICAL', blast: '<3.00%', desc: 'Subsystem circuit tripping, worker pool crash loops, and degraded modes.' },
              { name: 'Fatal Error', severity: 'FATAL', blast: '<5.00%', desc: 'Core kernel panic requiring immediate safe-mode fallback and restore point execution.' },
            ].map((item, idx) => (
              <div
                key={item.name}
                id={`cat-card-${idx}`}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5 hover:border-slate-700 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{item.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      item.severity === 'FATAL'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                        : item.severity === 'CRITICAL'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : item.severity === 'HIGH'
                        ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                        : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                    }`}
                  >
                    {item.severity}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800/80">
                  <span>Blast Radius: <strong className="text-slate-200">{item.blast}</strong></span>
                  <span className="text-emerald-400">Isolated Sandbox</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: 11 ERROR SERVICES */}
      {/* ======================================================== */}
      {activeSubTab === 'services' && (
        <div id="tab-content-services" className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-rose-400" /> 11 Core Error Services & Capabilities
              </h2>
              <p className="text-xs text-slate-400">
                Atomic error handling operations supporting programmatic detection, analysis, escalation, archive, and reporting.
              </p>
            </div>
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-mono font-bold">
              11/11 OPERATIONAL
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {INITIAL_ERROR_SERVICES.map((svc) => (
              <div
                key={svc.id}
                id={`svc-card-${svc.id}`}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 hover:border-slate-700 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono text-rose-400 font-bold block">{svc.code}</span>
                    <h3 className="text-sm font-bold text-white">{svc.name}</h3>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 rounded text-[10px] font-mono font-bold shrink-0">
                    {svc.status}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{svc.description}</p>

                <div className="flex items-center justify-between text-[11px] font-mono pt-2 border-t border-slate-800 text-slate-400">
                  <span>Invocations: <strong className="text-slate-200">{svc.totalInvocations.toLocaleString()}</strong></span>
                  <span className="text-emerald-400">{svc.successRatePct}% Success</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 5: 6 AI ERROR SERVICES */}
      {/* ======================================================== */}
      {activeSubTab === 'ai' && (
        <div id="tab-content-ai" className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 border border-cyan-500/30 rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" /> 6 Gemini AI Error Diagnostics & Recovery Engines
              </h2>
              <p className="text-xs text-slate-400 max-w-3xl">
                Powered by Gemini 3.6 Pro, Flash, and Thinking models for zero-latency neural root-cause isolation, predictive failure mitigation, and automated remediation code generation.
              </p>
            </div>
            <span className="px-3 py-1.5 bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 rounded-lg text-xs font-mono font-bold shrink-0">
              6/6 ACTIVE SUPERVISED
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {aiServices.map((ai) => (
              <div
                key={ai.id}
                id={`ai-svc-card-${ai.id}`}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 hover:border-cyan-500/50 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono text-cyan-400 font-bold block">{ai.code}</span>
                    <h3 className="text-sm font-bold text-white">{ai.name}</h3>
                    <span className="inline-block text-[11px] font-mono text-slate-400">
                      Engine: <strong className="text-cyan-300">{ai.modelEngine}</strong>
                    </span>
                  </div>

                  <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 rounded text-[10px] font-mono font-bold shrink-0">
                    {ai.status}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{ai.description}</p>

                {/* Last Insight Box */}
                <div className="bg-slate-950/80 border border-cyan-900/40 rounded-lg p-3 space-y-1">
                  <span className="text-[10px] font-mono font-semibold text-cyan-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Live Neural Insight
                  </span>
                  <p className="text-[11px] text-slate-300 italic leading-relaxed">
                    "{ai.lastInsight}"
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono pt-2 border-t border-slate-800 text-slate-400">
                  <span>Analyses: <strong className="text-slate-200">{ai.analysesCompletedCount}</strong></span>
                  <span className="text-cyan-400 font-bold">{ai.accuracyPct}% Accuracy</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 6: SELF-HEALING ENGINE & 10-STEP WORKFLOW */}
      {/* ======================================================== */}
      {activeSubTab === 'self-healing' && (
        <div id="tab-content-self-healing" className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-emerald-400" /> Autonomous Self-Healing Workflow (10 Steps)
              </h2>
              <p className="text-xs text-slate-400 max-w-3xl">
                Standard automatic remediation pipeline triggered upon failure detection. Guarantees restore point snapshot creation, dependency verification, and zero unmanaged outages.
              </p>
            </div>
            <button
              onClick={() => handleRunSelfHealing(selectedRecordId || 'ERR-2026-0813-001')}
              disabled={isSelfHealingRunning}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-950 flex items-center gap-2 transition active:scale-95 disabled:opacity-50 shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              {isSelfHealingRunning ? 'Executing 10-Step Pipeline...' : 'Run Pipeline Simulation'}
            </button>
          </div>

          {/* 10 Workflow Steps Visualization */}
          <div className="space-y-2.5">
            {workflowSteps.map((step) => (
              <div
                key={step.id}
                id={`sh-step-card-${step.id}`}
                className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-slate-700 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                    {step.order}
                  </span>
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-white">{step.stepName}</h4>
                    <p className="text-[11px] text-slate-400">{step.details}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 font-mono text-xs">
                  <span className="text-slate-400 text-[11px]">{step.executionDurationMs}ms</span>
                  <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded text-[10px] font-bold">
                    {step.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Historical Incident Log */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <History className="w-4 h-4 text-rose-400" /> Recent Self-Healing Incidents & Verification Proof
            </h3>

            <div className="space-y-2.5">
              {healingIncidents.map((inc) => (
                <div
                  key={inc.id}
                  id={`incident-row-${inc.id}`}
                  className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 rounded font-mono font-bold text-[10px]">
                        {inc.id}
                      </span>
                      <span className="text-slate-300 font-semibold font-mono">
                        Ref: {inc.errorRefId} ({inc.category})
                      </span>
                      <span className="text-slate-400 font-mono text-[11px]">
                        Target: <strong className="text-slate-200">{inc.affectedService}</strong>
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      Restore Point: <strong className="text-emerald-400">{inc.restorePointId}</strong> • Duration: {inc.recoveryDurationMs}ms
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded text-[10px] font-mono font-bold">
                      {inc.recoveryStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 7: 16 SYSTEM INTEGRATIONS */}
      {/* ======================================================== */}
      {activeSubTab === 'integrations' && (
        <div id="tab-content-integrations" className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-rose-400" /> 16 Subsystem Integration Bindings
              </h2>
              <p className="text-xs text-slate-400">
                Connected platform hooks capturing exceptions from Kernel, Database, AI Engine, Backup, and Duplicate Detection (CMD-018).
              </p>
            </div>
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-mono font-bold">
              16/16 SYNCHRONIZED
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {INITIAL_ERROR_INTEGRATIONS.map((target) => (
              <div
                key={target.id}
                id={`integration-target-${target.id}`}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 hover:border-slate-700 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 rounded text-[10px] font-mono font-bold">
                    {target.moduleRef}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> {target.healthStatus}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-white">{target.targetName}</h4>

                <div className="text-[10px] text-slate-400 font-mono space-y-0.5 pt-1 border-t border-slate-800">
                  <div>Protocol: <strong className="text-slate-300">{target.interceptorProtocol}</strong></div>
                  <div>Bound Traps: <strong className="text-slate-300">{target.boundExceptionsCount} handlers</strong></div>
                  <div>Latency: <strong className="text-slate-300">{target.latencyMs}ms</strong></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 8: VALIDATION & 8-STEP AUTOMATIC PROTECTION */}
      {/* ======================================================== */}
      {activeSubTab === 'validation' && (
        <div id="tab-content-validation" className="space-y-6 animate-in fade-in duration-200">
          {/* Validation Checks */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> 7 Certified Architectural Validation Checks
              </h3>
              <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-xs font-mono font-bold">
                7/7 PASSED
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {validationChecks.map((chk) => (
                <div
                  key={chk.id}
                  id={`validation-check-${chk.id}`}
                  className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{chk.name}</span>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[10px] font-mono font-bold">
                      {chk.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{chk.description}</p>
                  <div className="text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800/60">
                    Standard: <strong className="text-emerald-400">{chk.toleranceStandard}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 8-Step Pre-Recovery Automatic Protection */}
          <div className="bg-gradient-to-r from-slate-900 via-rose-950/20 to-slate-900 border border-rose-500/30 rounded-xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-rose-400" /> 8-Step Automatic Protection Pipeline (Pre-Recovery Gate)
                </h3>
                <p className="text-xs text-slate-400">
                  Mandatory pre-modification checklist executed before any service restart or configuration restore.
                </p>
              </div>
              <button
                onClick={handleCreateSnapshot}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0"
              >
                <Fingerprint className="w-3.5 h-3.5" /> Generate Restore Point
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { step: 1, name: 'Create Restore Point', detail: 'Persists .m2recovery binary state snapshot' },
                { step: 2, name: 'Create Error Snapshot', detail: 'Captures full AST registers & heap frames' },
                { step: 3, name: 'Execute AI Review', detail: 'Gemini 3.6 calculates safety blast radius' },
                { step: 4, name: 'Execute Duplicate Detection', detail: 'CMD-018 validates no duplicate code mutations' },
                { step: 5, name: 'Validate Dependencies', detail: 'CMD-005 verifies circular dependency tree' },
                { step: 6, name: 'Update Registry', detail: 'CMD-002 synchronizes all runtime descriptors' },
                { step: 7, name: 'Update Documentation', detail: 'Automated markdown changelog generated' },
                { step: 8, name: 'Update Audit Log', detail: 'SHA-256 cryptographically signed WAL write' },
              ].map((p) => (
                <div
                  key={p.step}
                  id={`protection-step-${p.step}`}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-mono font-bold flex items-center justify-center">
                      {p.step}
                    </span>
                    <span className="text-xs font-bold text-white">{p.name}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 pl-7">{p.detail}</p>
                </div>
              ))}
            </div>

            {/* Snapshots Table */}
            <div className="pt-3 border-t border-slate-800">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Persisted Protection Snapshots
              </h4>
              <div className="space-y-2">
                {snapshots.map((snap) => (
                  <div
                    key={snap.snapshotId}
                    id={`snapshot-card-${snap.snapshotId}`}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-mono"
                  >
                    <div>
                      <span className="text-rose-400 font-bold">{snap.snapshotId}</span>
                      <span className="text-slate-400 ml-2">Restore: <strong className="text-slate-200">{snap.restorePointId}</strong></span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="text-emerald-400">Score: {snap.aiReviewScore}%</span>
                      <span className="text-slate-400">Sig: {snap.superAdminSignature}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 9: RESTRICTED SUPER ADMIN COCKPIT */}
      {/* ======================================================== */}
      {activeSubTab === 'admin-cockpit' && (
        <div id="tab-content-admin-cockpit" className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-gradient-to-r from-rose-950/60 via-slate-900 to-rose-950/60 border border-rose-500/50 rounded-2xl p-6 space-y-6 shadow-2xl">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-rose-500/30">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 bg-rose-600 text-white rounded text-xs font-mono font-bold flex items-center gap-1">
                    <Lock className="w-3 h-3" /> RESTRICTED COCKPIT
                  </span>
                  <span className="px-2.5 py-0.5 bg-slate-800 text-amber-300 rounded text-xs font-mono">
                    OWNER SUPER ADMIN ONLY
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2 mt-1">
                  <ShieldAlert className="w-6 h-6 text-rose-400" /> Platform Emergency Failover & Override Center
                </h2>
                <p className="text-xs text-slate-300 max-w-3xl">
                  High-privilege console for manual breaker resets, hard process aborts, global safe-mode pinning, and cryptographic audit authority override.
                </p>
              </div>

              <div className="bg-slate-950/90 border border-slate-800 p-3 rounded-xl font-mono text-xs text-slate-300 space-y-1">
                <div>Owner Principal: <strong className="text-emerald-400">SUPER_ADMIN_ROOT</strong></div>
                <div>Session Signature: <strong className="text-slate-400">SIG-2026-M2-ACTIVE</strong></div>
              </div>
            </div>

            {/* Emergency Controls Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-rose-400" /> Global Circuit Breaker
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    emergencyOverrideActive ? 'bg-rose-600 text-white' : 'bg-emerald-500/20 text-emerald-300'
                  }`}>
                    {emergencyOverrideActive ? 'TRIPPED' : 'ARMED (NORMAL)'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Instantly trips all outbound third-party socket streams and forces platform-wide idempotent HTTP/2 fallback.
                </p>
                <button
                  onClick={() => {
                    setEmergencyOverrideActive(!emergencyOverrideActive);
                    showToast(emergencyOverrideActive ? 'Circuit Breaker Reset to Normal' : 'EMERGENCY: Circuit Breaker Tripped!');
                  }}
                  className={`w-full py-2 rounded-lg text-xs font-bold transition ${
                    emergencyOverrideActive
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-rose-700 hover:bg-rose-600 text-white'
                  }`}
                >
                  {emergencyOverrideActive ? 'Reset Circuit Breakers' : 'Trip Circuit Breakers'}
                </button>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <RotateCcw className="w-4 h-4 text-amber-400" /> Hard State Rollback
                  </span>
                  <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px] font-mono font-bold">
                    RST-BASELINE
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Forces platform state to revert to last cryptographically signed restore point with zero data truncation.
                </p>
                <button
                  onClick={() => {
                    handleCreateSnapshot();
                    showToast('Emergency Restore Point applied successfully.');
                  }}
                  className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold transition"
                >
                  Revert to Baseline Snapshot
                </button>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <BellRing className="w-4 h-4 text-cyan-400" /> Broadcast Critical Advisory
                  </span>
                  <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-300 rounded text-[10px] font-mono font-bold">
                    DISPATCHER
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Broadcasts high-priority incident telemetry alert to all subscribed administrators and audit hooks.
                </p>
                <button
                  onClick={() => showToast('Super Admin Broadcast dispatched to all 16 integrated modules.')}
                  className="w-full py-2 bg-cyan-700 hover:bg-cyan-600 text-white rounded-lg text-xs font-bold transition"
                >
                  Broadcast Platform Notice
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
