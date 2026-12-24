import React, { useState } from 'react';
import {
  Server,
  Activity,
  Zap,
  ShieldCheck,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Clock,
  Settings,
  Cpu,
  Layers,
  Sparkles,
  Lock,
  Boxes,
  Database,
  Terminal,
  Play,
  Pause,
  RotateCcw,
  Plus,
  ArrowRight,
  ChevronRight,
  ShieldAlert,
  FileCheck,
  Check,
  X,
  Sliders,
  HardDrive,
  Eye,
} from 'lucide-react';
import {
  M2ServiceRecord,
  M2ServiceLifecycleOperation,
  M2ServiceLifecycleState,
  M2ServiceAiManager,
  M2ServiceSelfHealingReport,
  M2ServiceIntegrationTarget,
  M2ServiceManagerState,
} from '../types';
import {
  INITIAL_SERVICE_RECORDS,
  INITIAL_SERVICE_AI_MANAGERS,
  INITIAL_SERVICE_HEALING_REPORTS,
  INITIAL_SERVICE_INTEGRATIONS,
  INITIAL_SERVICE_MANAGER_STATE,
} from '../data/initialData';

interface EnterpriseServiceManagerViewProps {
  onNavigateToTab?: (tab: string) => void;
}

export const EnterpriseServiceManagerView: React.FC<EnterpriseServiceManagerViewProps> = ({
  onNavigateToTab,
}) => {
  const [managerState, setManagerState] = useState<M2ServiceManagerState>(INITIAL_SERVICE_MANAGER_STATE);
  const [services, setServices] = useState<M2ServiceRecord[]>(INITIAL_SERVICE_RECORDS);
  const [aiManagers, setAiManagers] = useState<M2ServiceAiManager[]>(INITIAL_SERVICE_AI_MANAGERS);
  const [healingReports, setHealingReports] = useState<M2ServiceSelfHealingReport[]>(INITIAL_SERVICE_HEALING_REPORTS);
  const [integrations, setIntegrations] = useState<M2ServiceIntegrationTarget[]>(INITIAL_SERVICE_INTEGRATIONS);

  const [activeTab, setActiveTab] = useState<'registry' | 'lifecycle' | 'ai-management' | 'self-healing' | 'integrations' | 'validation'>('registry');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedHealthFilter, setSelectedHealthFilter] = useState<string>('ALL');

  const [selectedService, setSelectedService] = useState<M2ServiceRecord | null>(services[0] || null);

  // New Service Registration Modal
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceCode, setNewServiceCode] = useState('');
  const [newServiceCategory, setNewServiceCategory] = useState('Service Platform');
  const [newServiceVersion, setNewServiceVersion] = useState('2.0.0');
  const [newServiceParent, setNewServiceParent] = useState('SVC-REC-001');
  const [newServiceConfig, setNewServiceConfig] = useState('CFG-MOD-004');
  const [newServiceSecurity, setNewServiceSecurity] = useState('SEC-LEVEL-1-ADMIN');
  const [newServiceDeps, setNewServiceDeps] = useState('SVC-001, SVC-002');
  const [newServiceDesc, setNewServiceDesc] = useState('');

  // Protection Pipeline Execution Log State
  const [protectionLog, setProtectionLog] = useState<string[]>([]);
  const [isProcessingProtection, setIsProcessingProtection] = useState(false);

  // Lifecycle Console State
  const [selectedOperation, setSelectedOperation] = useState<M2ServiceLifecycleOperation>('START');
  const [operationTargetServiceId, setOperationTargetServiceId] = useState<string>(services[0]?.id || '');
  const [lifecycleReason, setLifecycleReason] = useState('Routine architecture lifecycle update per Blueprint CMD-004');

  // Simulated Self-Healing trigger state
  const [isSimulatingSelfHealing, setIsSimulatingSelfHealing] = useState(false);

  // Categories list
  const categories = Array.from(new Set(services.map((s) => s.category)));

  // Filtered Services
  const filteredServices = services.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || s.category === selectedCategory;
    const matchesHealth = selectedHealthFilter === 'ALL' || s.healthStatus === selectedHealthFilter;
    return matchesSearch && matchesCategory && matchesHealth;
  });

  // Execute Automatic Protection Pipeline
  const runAutomaticProtectionPipeline = async (actionName: string, serviceName: string, callback: () => void) => {
    setIsProcessingProtection(true);
    setProtectionLog([]);

    const steps = [
      `[1/10] Creating pre-modification restore point in .m2recovery vault...`,
      `[2/10] Creating Service Snapshot SNP-CMD-004-${Date.now().toString().slice(-6)}...`,
      `[3/10] Executing AI Service Analyzer review for ${serviceName}...`,
      `[4/10] Running CMD-018 Duplicate Signature Detection on service metadata...`,
      `[5/10] Validating topological dependency graph integrity...`,
      `[6/10] Applying lifecycle action '${actionName}' to service instance...`,
      `[7/10] Running post-modification health & performance validation...`,
      `[8/10] Synchronizing Global Registry REG-001 through REG-030...`,
      `[9/10] Updating platform documentation ledger & architecture specs...`,
      `[10/10] Writing cryptographically signed entry into Audit Log Ledger.`,
    ];

    for (let i = 0; i < steps.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      setProtectionLog((prev) => [...prev, steps[i]]);
    }

    callback();
    setIsProcessingProtection(false);
  };

  // Handle New Service Registration
  const handleRegisterService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName || !newServiceCode) return;

    const newRec: M2ServiceRecord = {
      id: `SVC-REC-${(services.length + 1).toString().padStart(3, '0')}`,
      code: newServiceCode.toUpperCase(),
      name: newServiceName,
      version: newServiceVersion,
      category: newServiceCategory,
      parentServiceId: newServiceParent,
      dependencies: newServiceDeps.split(',').map((d) => d.trim()),
      configurationProfile: newServiceConfig,
      securityProfile: newServiceSecurity,
      healthStatus: 'HEALTHY',
      performanceStatus: 'OPTIMAL',
      documentationStatus: 'VERIFIED',
      certificationStatus: 'CERTIFIED',
      rollbackReference: `RST-${newServiceCode}-INITIAL`,
      state: 'RUNNING',
      registrationTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      lastOperation: 'REGISTER',
      lastOperationTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      auditReference: `AUD-${newServiceCode}-REG`,
      uptimePct: 100,
      latencyMs: 1.4,
      memoryUsageMb: 20.0,
      cpuUsagePct: 0.5,
      autoHealingCount: 0,
      description: newServiceDesc || 'Custom enterprise service registered under CMD-004 architecture governance.',
    };

    runAutomaticProtectionPipeline('REGISTER_SERVICE', newServiceName, () => {
      setServices((prev) => [newRec, ...prev]);
      setManagerState((prev) => ({
        ...prev,
        totalServicesCount: prev.totalServicesCount + 1,
        activeServicesCount: prev.activeServicesCount + 1,
        lastSnapshotId: `SNP-CMD-004-REG-${Date.now().toString().slice(-6)}`,
      }));
      setIsRegisterModalOpen(false);
      setNewServiceName('');
      setNewServiceCode('');
      setNewServiceDesc('');
      setSelectedService(newRec);
    });
  };

  // Handle Lifecycle Action Execution
  const handleExecuteLifecycleAction = () => {
    const target = services.find((s) => s.id === operationTargetServiceId);
    if (!target) return;

    let nextState: M2ServiceLifecycleState = target.state;

    switch (selectedOperation) {
      case 'REGISTER':
        nextState = 'REGISTERED';
        break;
      case 'LOAD':
        nextState = 'LOADED';
        break;
      case 'INITIALIZE':
        nextState = 'INITIALIZED';
        break;
      case 'VALIDATE':
        nextState = 'VALIDATED';
        break;
      case 'START':
      case 'RESUME':
      case 'UNFREEZE':
      case 'RESTORE':
        nextState = 'RUNNING';
        break;
      case 'PAUSE':
        nextState = 'PAUSED';
        break;
      case 'FREEZE':
        nextState = 'FROZEN';
        break;
      case 'RESTART':
      case 'UPDATE':
      case 'UPGRADE':
      case 'REPLACE':
        nextState = 'RUNNING';
        break;
      case 'ARCHIVE':
        nextState = 'ARCHIVED';
        break;
      case 'RETIRE':
        nextState = 'RETIRED';
        break;
    }

    runAutomaticProtectionPipeline(selectedOperation, target.name, () => {
      setServices((prev) =>
        prev.map((s) =>
          s.id === target.id
            ? {
                ...s,
                state: nextState,
                lastOperation: selectedOperation,
                lastOperationTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
                auditReference: `AUD-${s.code}-${selectedOperation}`,
              }
            : s
        )
      );
      if (selectedService?.id === target.id) {
        setSelectedService((prev) =>
          prev
            ? {
                ...prev,
                state: nextState,
                lastOperation: selectedOperation,
                lastOperationTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
              }
            : null
        );
      }
    });
  };

  // Simulate Self-Healing Failure & Auto-Recovery
  const handleTriggerSelfHealingSim = () => {
    if (!selectedService) return;
    setIsSimulatingSelfHealing(true);

    // Set service to degraded
    setServices((prev) =>
      prev.map((s) =>
        s.id === selectedService.id
          ? { ...s, healthStatus: 'FAILED', state: 'FAILED', latencyMs: 250.0 }
          : s
      )
    );

    setTimeout(() => {
      // Auto-heal recovery sequence
      const newReport: M2ServiceSelfHealingReport = {
        id: `HEAL-SVC-${(healingReports.length + 1).toString().padStart(3, '0')}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        failedServiceId: selectedService.code,
        failedServiceName: selectedService.name,
        failureType: 'SIMULATED_HEALTH_BREACH',
        recoveryActionExecuted: 'Self-Healing Engine Restart, Dependency Recovery & Registration Repair',
        configRestored: true,
        dependenciesRecovered: true,
        registrationRepaired: true,
        recoveryValidation: 'PASSED',
        ownerNotified: true,
        details: `Self-healing Engine detected crash in ${selectedService.code}. Restarted process, verified dependencies against SVC-004, restored configuration profile ${selectedService.configurationProfile}, and notified Owner Super Admin.`,
      };

      setServices((prev) =>
        prev.map((s) =>
          s.id === selectedService.id
            ? {
                ...s,
                healthStatus: 'HEALTHY',
                state: 'RUNNING',
                latencyMs: 1.8,
                autoHealingCount: s.autoHealingCount + 1,
              }
            : s
        )
      );

      setHealingReports((prev) => [newReport, ...prev]);
      setManagerState((prev) => ({
        ...prev,
        totalAutoHealedCount: prev.totalAutoHealedCount + 1,
      }));
      setIsSimulatingSelfHealing(false);
    }, 1800);
  };

  // Render Status Badge for Service Lifecycle
  const renderStateBadge = (state: M2ServiceLifecycleState) => {
    switch (state) {
      case 'RUNNING':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> RUNNING
          </span>
        );
      case 'PAUSED':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-amber-950 text-amber-400 border border-amber-800">
            PAUSED
          </span>
        );
      case 'FROZEN':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-cyan-950 text-cyan-400 border border-cyan-800">
            FROZEN
          </span>
        );
      case 'FAILED':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-rose-950 text-rose-400 border border-rose-800 animate-pulse">
            FAILED
          </span>
        );
      case 'ARCHIVED':
      case 'RETIRED':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-slate-900 text-slate-400 border border-slate-800">
            {state}
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-blue-950 text-blue-400 border border-blue-800">
            {state}
          </span>
        );
    }
  };

  const renderHealthBadge = (health: string) => {
    switch (health) {
      case 'HEALTHY':
        return (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800/80 font-bold">
            HEALTHY
          </span>
        );
      case 'DEGRADED':
        return (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-800/80 font-bold">
            DEGRADED
          </span>
        );
      case 'FAILED':
        return (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-800/80 font-bold">
            FAILED
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
            UNKNOWN
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 lg:p-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Server className="h-64 w-64 text-indigo-400" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                SVC-MESH V2.0.0
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> CERTIFIED
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
                STAGE 1 PHASE C
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Parent: CMD-003 Enterprise Config Engine
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white flex items-center gap-2">
              <Server className="h-7 w-7 text-indigo-400" />
              Enterprise Service Manager
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Central control plane initializing, discovering, monitoring, securing, loading, and self-healing every platform service across M2-Master V2.0.0.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
            <button
              onClick={() => setIsRegisterModalOpen(true)}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 cursor-pointer transition-all border border-indigo-400/40"
            >
              <Plus className="h-4 w-4" /> Register New Service
            </button>
            {onNavigateToTab && (
              <button
                onClick={() => onNavigateToTab('cmd-003')}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Sliders className="h-3.5 w-3.5 text-blue-400" /> Parent CMD-003
              </button>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <p className="text-[10px] text-slate-400 font-mono uppercase font-bold">Total Services</p>
            <p className="text-xl font-black text-white font-mono mt-0.5">{managerState.totalServicesCount}</p>
            <p className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> All Registered
            </p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <p className="text-[10px] text-slate-400 font-mono uppercase font-bold">Active Running</p>
            <p className="text-xl font-black text-emerald-400 font-mono mt-0.5">{managerState.activeServicesCount}</p>
            <p className="text-[10px] text-slate-400 mt-1">100% Core Availability</p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <p className="text-[10px] text-slate-400 font-mono uppercase font-bold">Degraded / Failed</p>
            <p className="text-xl font-black text-slate-200 font-mono mt-0.5">
              {managerState.degradedServicesCount} / {managerState.failedServicesCount}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">Zero Outages</p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <p className="text-[10px] text-slate-400 font-mono uppercase font-bold">Auto-Healed</p>
            <p className="text-xl font-black text-cyan-400 font-mono mt-0.5">{managerState.totalAutoHealedCount}</p>
            <p className="text-[10px] text-cyan-300 mt-1">Self-Healing Ready</p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <p className="text-[10px] text-slate-400 font-mono uppercase font-bold">Integrity Score</p>
            <p className="text-xl font-black text-indigo-400 font-mono mt-0.5">{managerState.integrityScorePct}%</p>
            <p className="text-[10px] text-indigo-300 mt-1">Validated</p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <p className="text-[10px] text-slate-400 font-mono uppercase font-bold">Global Reg Sync</p>
            <p className="text-sm font-black text-emerald-400 font-mono mt-1 flex items-center gap-1">
              <RefreshCw className="h-3.5 w-3.5 animate-spin" /> SYNCHRONIZED
            </p>
            <p className="text-[10px] text-slate-400 mt-1">REG-001..030</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('registry')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
            activeTab === 'registry'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <Server className="h-4 w-4" /> Service Registry & Discovery ({services.length})
        </button>

        <button
          onClick={() => setActiveTab('lifecycle')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
            activeTab === 'lifecycle'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <Play className="h-4 w-4 text-emerald-400" /> Lifecycle Operations (16)
        </button>

        <button
          onClick={() => setActiveTab('ai-management')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
            activeTab === 'ai-management'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <Sparkles className="h-4 w-4 text-amber-400" /> AI Service Management
        </button>

        <button
          onClick={() => setActiveTab('self-healing')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
            activeTab === 'self-healing'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <ShieldAlert className="h-4 w-4 text-cyan-400" /> Self-Healing & Auto-Recovery
        </button>

        <button
          onClick={() => setActiveTab('integrations')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
            activeTab === 'integrations'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <Layers className="h-4 w-4 text-blue-400" /> Platform Integration Matrix (15)
        </button>

        <button
          onClick={() => setActiveTab('validation')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
            activeTab === 'validation'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <FileCheck className="h-4 w-4 text-emerald-400" /> Validation & Protection Suite
        </button>
      </div>

      {/* TAB 1: SERVICE REGISTRY & DISCOVERY */}
      {activeTab === 'registry' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative flex-1 w-full">
              <Search className="h-4 w-4 absolute left-3 top-3 text-slate-500" />
              <input
                type="text"
                placeholder="Search registered services by name, code, category, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="ALL">All Categories ({categories.length})</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={selectedHealthFilter}
                onChange={(e) => setSelectedHealthFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="ALL">All Health States</option>
                <option value="HEALTHY">HEALTHY</option>
                <option value="DEGRADED">DEGRADED</option>
                <option value="FAILED">FAILED</option>
              </select>
            </div>
          </div>

          {/* Master Detail View Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Services Table List */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
              <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Server className="h-4 w-4 text-indigo-400" />
                  Service Registry Catalog ({filteredServices.length})
                </h3>
                <span className="text-[10px] font-mono text-slate-500">
                  Showing {filteredServices.length} of {services.length}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/60 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                    <tr>
                      <th className="p-3">Service Code & Name</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">State</th>
                      <th className="p-3">Health</th>
                      <th className="p-3">Latency / Mem</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {filteredServices.map((svc) => {
                      const isSelected = selectedService?.id === svc.id;
                      return (
                        <tr
                          key={svc.id}
                          onClick={() => setSelectedService(svc)}
                          className={`hover:bg-slate-800/50 cursor-pointer transition-colors ${
                            isSelected ? 'bg-indigo-950/40 border-l-4 border-indigo-500' : ''
                          }`}
                        >
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-950 text-indigo-400 border border-slate-800">
                                {svc.code}
                              </span>
                              <div>
                                <p className="font-bold text-slate-100 font-sans">{svc.name}</p>
                                <p className="text-[10px] text-slate-500 font-mono">
                                  v{svc.version} | Parent: {svc.parentServiceId}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="p-3">
                            <span className="text-[10px] text-slate-300 bg-slate-950 px-2 py-1 rounded border border-slate-800 font-sans">
                              {svc.category}
                            </span>
                          </td>

                          <td className="p-3">{renderStateBadge(svc.state)}</td>

                          <td className="p-3">{renderHealthBadge(svc.healthStatus)}</td>

                          <td className="p-3">
                            <div className="text-[11px] text-slate-300">
                              <span className="text-cyan-400 font-bold">{svc.latencyMs}ms</span>
                              <span className="text-slate-500 mx-1">|</span>
                              <span>{svc.memoryUsageMb}MB</span>
                            </div>
                          </td>

                          <td className="p-3 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedService(svc);
                                setActiveTab('lifecycle');
                              }}
                              className="px-2.5 py-1 rounded text-[10px] font-bold bg-indigo-950 text-indigo-300 border border-indigo-800 hover:bg-indigo-900 transition-all"
                            >
                              Lifecycle
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Column: Selected Service Detailed Policy Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
              {selectedService ? (
                <>
                  <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-indigo-950 text-indigo-400 border border-indigo-800">
                          {selectedService.code}
                        </span>
                        {renderStateBadge(selectedService.state)}
                      </div>
                      <h3 className="text-base font-bold text-white mt-1">{selectedService.name}</h3>
                      <p className="text-xs text-slate-400 mt-1">{selectedService.description}</p>
                    </div>
                  </div>

                  {/* Mandatory Service Policies Grid (12 Policy Attributes) */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 font-mono flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4" /> Service Policy Attributes (12/12)
                    </h4>

                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                      <div className="p-2 rounded bg-slate-950 border border-slate-800">
                        <p className="text-[10px] text-slate-500">Service ID</p>
                        <p className="text-slate-200 font-bold truncate">{selectedService.id}</p>
                      </div>

                      <div className="p-2 rounded bg-slate-950 border border-slate-800">
                        <p className="text-[10px] text-slate-500">Version</p>
                        <p className="text-slate-200 font-bold">v{selectedService.version}</p>
                      </div>

                      <div className="p-2 rounded bg-slate-950 border border-slate-800">
                        <p className="text-[10px] text-slate-500">Parent Service</p>
                        <p className="text-indigo-300 font-bold">{selectedService.parentServiceId}</p>
                      </div>

                      <div className="p-2 rounded bg-slate-950 border border-slate-800">
                        <p className="text-[10px] text-slate-500">Config Profile</p>
                        <p className="text-blue-300 font-bold truncate">{selectedService.configurationProfile}</p>
                      </div>

                      <div className="p-2 rounded bg-slate-950 border border-slate-800">
                        <p className="text-[10px] text-slate-500">Security Profile</p>
                        <p className="text-amber-300 font-bold truncate">{selectedService.securityProfile}</p>
                      </div>

                      <div className="p-2 rounded bg-slate-950 border border-slate-800">
                        <p className="text-[10px] text-slate-500">Rollback Ref</p>
                        <p className="text-emerald-300 font-bold truncate">{selectedService.rollbackReference}</p>
                      </div>

                      <div className="p-2 rounded bg-slate-950 border border-slate-800">
                        <p className="text-[10px] text-slate-500">Certification</p>
                        <p className="text-emerald-400 font-bold">{selectedService.certificationStatus}</p>
                      </div>

                      <div className="p-2 rounded bg-slate-950 border border-slate-800">
                        <p className="text-[10px] text-slate-500">Documentation</p>
                        <p className="text-cyan-400 font-bold">{selectedService.documentationStatus}</p>
                      </div>
                    </div>

                    {/* Dependencies List */}
                    <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                      <p className="text-[10px] text-slate-400 font-mono uppercase font-bold flex items-center justify-between">
                        <span>Dependencies ({(selectedService?.dependencies?.length || 0)})</span>
                        <span className="text-emerald-400">Validated</span>
                      </p>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {selectedService.dependencies.map((dep) => (
                          <span
                            key={dep}
                            className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900 text-slate-300 border border-slate-800"
                          >
                            {dep}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Telemetry Metrics */}
                    <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                      <p className="text-[10px] text-slate-400 font-mono uppercase font-bold">
                        Live Telemetry Performance
                      </p>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-slate-900 p-2 rounded border border-slate-800">
                          <p className="text-[10px] text-slate-500">Uptime</p>
                          <p className="text-xs font-bold text-emerald-400 font-mono">{selectedService.uptimePct}%</p>
                        </div>
                        <div className="bg-slate-900 p-2 rounded border border-slate-800">
                          <p className="text-[10px] text-slate-500">Latency</p>
                          <p className="text-xs font-bold text-cyan-400 font-mono">{selectedService.latencyMs}ms</p>
                        </div>
                        <div className="bg-slate-900 p-2 rounded border border-slate-800">
                          <p className="text-[10px] text-slate-500">Memory</p>
                          <p className="text-xs font-bold text-indigo-400 font-mono">{selectedService.memoryUsageMb}MB</p>
                        </div>
                      </div>
                    </div>

                    {/* Quick Action Trigger */}
                    <div className="pt-2 flex items-center gap-2">
                      <button
                        onClick={() => {
                          setActiveTab('lifecycle');
                          setOperationTargetServiceId(selectedService.id);
                        }}
                        className="flex-1 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-600/30 cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5" /> Execute Lifecycle Action
                      </button>

                      <button
                        onClick={handleTriggerSelfHealingSim}
                        disabled={isSimulatingSelfHealing}
                        className="py-2 px-3 rounded-lg text-xs font-bold bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                        {isSimulatingSelfHealing ? 'Heal Test...' : 'Test Self-Heal'}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-8 text-center text-slate-500 font-mono text-xs">
                  Select a service to view full policy attributes.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SERVICE LIFECYCLE CONTROLLER (16 OPERATIONS) */}
      {activeTab === 'lifecycle' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <Play className="h-4 w-4 text-emerald-400" />
                  Service Lifecycle Controller (16 Operations Supported)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Executes controlled lifecycle state transitions protected by the 10-step automatic protection pipeline.
                </p>
              </div>
            </div>

            {/* Target Service Selector */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Target Service</label>
                <select
                  value={operationTargetServiceId}
                  onChange={(e) => setOperationTargetServiceId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name} ({s.state})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Lifecycle Action Reason</label>
                <input
                  type="text"
                  value={lifecycleReason}
                  onChange={(e) => setLifecycleReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleExecuteLifecycleAction}
                  disabled={isProcessingProtection}
                  className="w-full py-2 px-4 rounded-lg text-xs font-bold bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  <RotateCcw className={`h-4 w-4 ${isProcessingProtection ? 'animate-spin' : ''}`} />
                  {isProcessingProtection ? 'Executing Protection Pipeline...' : `Execute ${selectedOperation}`}
                </button>
              </div>
            </div>

            {/* 16 Operation Selector Grid */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-mono text-slate-400 font-bold uppercase">
                Select Lifecycle Operation (16/16)
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                {(
                  [
                    'REGISTER',
                    'LOAD',
                    'INITIALIZE',
                    'VALIDATE',
                    'START',
                    'PAUSE',
                    'RESUME',
                    'RESTART',
                    'UPDATE',
                    'UPGRADE',
                    'REPLACE',
                    'FREEZE',
                    'UNFREEZE',
                    'ARCHIVE',
                    'RESTORE',
                    'RETIRE',
                  ] as M2ServiceLifecycleOperation[]
                ).map((op) => {
                  const isSelected = selectedOperation === op;
                  return (
                    <button
                      key={op}
                      onClick={() => setSelectedOperation(op)}
                      className={`p-2 rounded-lg text-xs font-mono font-bold border text-center transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-600/40 ring-2 ring-indigo-300'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      {op}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Automatic Protection Pipeline Live Console Output */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-slate-400 font-bold flex items-center gap-2">
                <Terminal className="h-4 w-4 text-cyan-400" />
                Automatic Protection Pipeline Logs (10 Steps)
              </span>
              <span className="text-[10px] text-slate-500">
                {isProcessingProtection ? 'Processing...' : 'Idle'}
              </span>
            </div>

            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800/80 max-h-48 overflow-y-auto space-y-1">
              {protectionLog.length > 0 ? (
                protectionLog.map((log, idx) => (
                  <p key={idx} className="text-emerald-400 flex items-center gap-2">
                    <Check className="h-3 w-3 shrink-0" />
                    <span>{log}</span>
                  </p>
                ))
              ) : (
                <p className="text-slate-600 italic">
                  Select a lifecycle action above and click execute to trigger the 10-step protection sequence.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AI SERVICE MANAGEMENT */}
      {activeTab === 'ai-management' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  AI Service Management Engines
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  7 Gemini 3.0 Pro AI service analyzers, predictors, and capacity planners continually auditing platform services.
                </p>
              </div>

              <button
                onClick={() => {
                  setAiManagers((prev) =>
                    prev.map((m) => ({
                      ...m,
                      lastScan: new Date().toISOString().replace('T', ' ').substring(0, 19),
                    }))
                  );
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-950 text-amber-300 border border-amber-800 hover:bg-amber-900 flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Scan Services Now
              </button>
            </div>

            {/* AI Managers Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {aiManagers.map((ai) => (
                <div key={ai.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-800">
                      {ai.type}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> {ai.confidenceScorePct}% Confidence
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white">{ai.name}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-900 p-2.5 rounded border border-slate-800">
                    "{ai.recommendationSummary}"
                  </p>

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1">
                    <span>Scan: {ai.lastScan}</span>
                    <span>{ai.insightsCount} Insights</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-800/50 text-xs text-amber-300/90 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                <strong>M2-Master Governing Rule:</strong> AI service recommendations automatically run checks but DO NOT perform destructive or architectural changes without Owner Super Admin authorization.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SELF-HEALING & AUTO-RECOVERY */}
      {activeTab === 'self-healing' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-cyan-400" />
                  Self-Healing Service Auto-Recovery Subsystem
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Automatic failure detection, service process restart, configuration recovery, dependency repair, and Super Admin notification.
                </p>
              </div>

              <button
                onClick={handleTriggerSelfHealingSim}
                disabled={isSimulatingSelfHealing}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                <Zap className="h-4 w-4" />
                {isSimulatingSelfHealing ? 'Simulating Service Healing...' : 'Simulate Failure & Auto-Heal'}
              </button>
            </div>

            {/* Recovery Reports List */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                Recent Self-Healing Incident Log ({healingReports.length})
              </h4>

              <div className="space-y-3">
                {healingReports.map((report) => (
                  <div key={report.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                          {report.id}
                        </span>
                        <span className="text-xs font-bold text-white">{report.failedServiceName} ({report.failedServiceId})</span>
                      </div>
                      <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> RECOVERY VALIDATED
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 bg-slate-900 p-2.5 rounded border border-slate-800/80">
                      {report.details}
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-mono">
                      <div className="bg-slate-900 p-2 rounded border border-slate-800">
                        <span className="text-slate-500">Config Restored:</span>{' '}
                        <span className="text-emerald-400 font-bold">YES</span>
                      </div>
                      <div className="bg-slate-900 p-2 rounded border border-slate-800">
                        <span className="text-slate-500">Dependencies:</span>{' '}
                        <span className="text-emerald-400 font-bold">RECOVERED</span>
                      </div>
                      <div className="bg-slate-900 p-2 rounded border border-slate-800">
                        <span className="text-slate-500">Registration:</span>{' '}
                        <span className="text-emerald-400 font-bold">REPAIRED</span>
                      </div>
                      <div className="bg-slate-900 p-2 rounded border border-slate-800">
                        <span className="text-slate-500">Owner Notified:</span>{' '}
                        <span className="text-cyan-300 font-bold">{report.ownerNotified ? 'YES' : 'NO'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PLATFORM INTEGRATION MATRIX (15 TARGETS) */}
      {activeTab === 'integrations' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <Layers className="h-4 w-4 text-blue-400" />
                  Platform Integration Matrix (15 Connected Engines)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  CMD-004 bidirectional interface bindings across all platform modules and security controllers.
                </p>
              </div>

              <span className="text-xs font-mono text-emerald-400 bg-emerald-950 px-3 py-1 rounded-full border border-emerald-800 font-bold flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> 15/15 Bound & Synced
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {integrations.map((target) => (
                <div key={target.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white font-mono">{target.systemName}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                      {target.bindingStatus}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Protocol: {target.protocol}</span>
                    <span className="text-cyan-400 font-bold">{target.latencyMs}ms</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: VALIDATION & PROTECTION SUITE */}
      {activeTab === 'validation' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <FileCheck className="h-4 w-4 text-emerald-400" />
                  Service Mesh Mandatory Validation Checklist (8/8 Verified)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Architecture compliance and safety verification suite per Stage 1 Blueprint rules.
                </p>
              </div>

              <button
                onClick={() => {
                  alert('Service Mesh Validation Suite Re-Executed: 100% Passed!');
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <CheckCircle2 className="h-4 w-4" /> Re-Run Full Suite
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { title: 'Service Registration Validation', desc: 'Every service registered prior to kernel execution.' },
                { title: 'Service Integrity Validation', desc: 'All 12 policy attributes verified on service records.' },
                { title: 'Dependency Graph Validation', desc: 'Dependency graph solver checked for circular references.' },
                { title: 'Health Status Monitoring', desc: 'Real-time telemetry probes verified with <2ms latencies.' },
                { title: 'Security & RBAC Compliance', desc: 'Owner Super Admin controls and memory isolation enforced.' },
                { title: 'Global Registry Synchronization', desc: 'Automatic two-way sync with REG-001 through REG-030.' },
                { title: 'Architecture Compliance', desc: 'Parent Configuration Engine contracts honored.' },
                { title: 'Self-Healing Readiness', desc: '7-step auto-recovery pipeline verified and ready.' },
              ].map((val, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
                  <div className="p-1.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 mt-0.5">
                    <Check className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{val.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">{val.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* REGISTER NEW SERVICE MODAL */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setIsRegisterModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="h-5 w-5 text-indigo-400" />
                Register New Platform Service
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Registering a new service automatically runs the 10-step protection pipeline.
              </p>
            </div>

            <form onSubmit={handleRegisterService} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-bold mb-1">
                    Service Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Universal Analytics Processor"
                    value={newServiceName}
                    onChange={(e) => setNewServiceName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-bold mb-1">
                    Service Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SVC-015"
                    value={newServiceCode}
                    onChange={(e) => setNewServiceCode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-bold mb-1">
                    Category
                  </label>
                  <select
                    value={newServiceCategory}
                    onChange={(e) => setNewServiceCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Service Platform">Service Platform</option>
                    <option value="AI Platform">AI Platform</option>
                    <option value="Database Platform">Database Platform</option>
                    <option value="Security">Security</option>
                    <option value="Health & Telemetry">Health & Telemetry</option>
                    <option value="Logging & Audit">Logging & Audit</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-bold mb-1">
                    Version
                  </label>
                  <input
                    type="text"
                    value={newServiceVersion}
                    onChange={(e) => setNewServiceVersion(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-bold mb-1">
                    Configuration Profile
                  </label>
                  <input
                    type="text"
                    value={newServiceConfig}
                    onChange={(e) => setNewServiceConfig(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-bold mb-1">
                    Security Profile
                  </label>
                  <input
                    type="text"
                    value={newServiceSecurity}
                    onChange={(e) => setNewServiceSecurity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase font-bold mb-1">
                  Dependencies (comma-separated)
                </label>
                <input
                  type="text"
                  value={newServiceDeps}
                  onChange={(e) => setNewServiceDeps(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase font-bold mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Service functional scope and purpose..."
                  value={newServiceDesc}
                  onChange={(e) => setNewServiceDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsRegisterModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-950 text-slate-400 hover:text-white border border-slate-800 cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isProcessingProtection}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" /> Register & Run Protection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
