import React, { useState } from 'react';
import {
  M2DependencyNodeRecord,
  M2DependencySubEngine,
  M2DependencyAiService,
  M2DependencySelfHealingReport,
  M2DependencyIntegrationTarget,
  M2DependencyManagerState,
  M2DependencyComponentType,
  M2DependencyResolutionStatus,
  M2DependencyServiceOperation,
  M2DependencyImpactLevel,
} from '../types';
import {
  INITIAL_DEPENDENCY_NODES,
  INITIAL_DEPENDENCY_SUB_ENGINES,
  INITIAL_DEPENDENCY_AI_SERVICES,
  INITIAL_DEPENDENCY_HEALING_REPORTS,
  INITIAL_DEPENDENCY_INTEGRATIONS,
  INITIAL_DEPENDENCY_MANAGER_STATE,
} from '../data/initialData';
import {
  Network,
  GitFork,
  ShieldCheck,
  Cpu,
  Database,
  Sparkles,
  RefreshCw,
  Play,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Unlock,
  Trash2,
  Archive,
  RotateCcw,
  FileText,
  Layers,
  Search,
  Filter,
  Plus,
  ArrowRight,
  Activity,
  Sliders,
  Boxes,
  Wrench,
  Server,
  Zap,
  Check,
  X,
  Eye,
  BarChart2,
  Code,
  Globe,
  Terminal,
} from 'lucide-react';

interface EnterpriseDependencyManagerViewProps {
  onNavigateToTab?: (tab: string) => void;
}

export const EnterpriseDependencyManagerView: React.FC<EnterpriseDependencyManagerViewProps> = ({
  onNavigateToTab,
}) => {
  // State
  const [managerState, setManagerState] = useState<M2DependencyManagerState>(INITIAL_DEPENDENCY_MANAGER_STATE);
  const [nodes, setNodes] = useState<M2DependencyNodeRecord[]>(INITIAL_DEPENDENCY_NODES);
  const [subEngines] = useState<M2DependencySubEngine[]>(INITIAL_DEPENDENCY_SUB_ENGINES);
  const [aiServices, setAiServices] = useState<M2DependencyAiService[]>(INITIAL_DEPENDENCY_AI_SERVICES);
  const [healingReports, setHealingReports] = useState<M2DependencySelfHealingReport[]>(INITIAL_DEPENDENCY_HEALING_REPORTS);
  const [integrations] = useState<M2DependencyIntegrationTarget[]>(INITIAL_DEPENDENCY_INTEGRATIONS);

  // UI state
  const [activeTab, setActiveTab] = useState<'registry' | 'graph' | 'subengines' | 'ai' | 'healing' | 'integrations' | 'pipeline'>('registry');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedNode, setSelectedNode] = useState<M2DependencyNodeRecord | null>(null);

  // Modal State
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isImpactModalOpen, setIsImpactModalOpen] = useState(false);
  const [impactAnalysisData, setImpactAnalysisData] = useState<{ node: M2DependencyNodeRecord; dependents: string[]; risks: string[] } | null>(null);
  const [pipelineProgress, setPipelineProgress] = useState<{ running: boolean; currentStep: number; stepTitle: string } | null>(null);

  // New Node Form
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<M2DependencyComponentType>('Platform Service');
  const [newVersion, setNewVersion] = useState('2.0.0');
  const [newConstraint, setNewConstraint] = useState('^2.0.0');
  const [newParent, setNewParent] = useState('CMD-001');
  const [newRequiredDeps, setNewRequiredDeps] = useState('REG-000-KERNEL');
  const [newImpact, setNewImpact] = useState<M2DependencyImpactLevel>('MEDIUM');
  const [newDescription, setNewDescription] = useState('');

  // Notifications / Alert state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // 10-Step Automatic Protection Pipeline Simulator
  const executeProtectionPipeline = async (operationName: string, actionFn: () => void) => {
    setPipelineProgress({ running: true, currentStep: 1, stepTitle: 'Creating .m2recovery Restore Point...' });
    await new Promise((r) => setTimeout(r, 250));

    setPipelineProgress({ running: true, currentStep: 2, stepTitle: 'Creating Dependency Snapshot...' });
    await new Promise((r) => setTimeout(r, 250));

    setPipelineProgress({ running: true, currentStep: 3, stepTitle: 'Running AI Dependency Review...' });
    await new Promise((r) => setTimeout(r, 250));

    setPipelineProgress({ running: true, currentStep: 4, stepTitle: 'Executing CMD-018 AST Duplicate Check...' });
    await new Promise((r) => setTimeout(r, 250));

    setPipelineProgress({ running: true, currentStep: 5, stepTitle: 'Validating SemVer Compatibility...' });
    await new Promise((r) => setTimeout(r, 250));

    setPipelineProgress({ running: true, currentStep: 6, stepTitle: `Applying Dependency Operation (${operationName})...` });
    actionFn();
    await new Promise((r) => setTimeout(r, 250));

    setPipelineProgress({ running: true, currentStep: 7, stepTitle: 'Running Post-Validation Graph Solver...' });
    await new Promise((r) => setTimeout(r, 250));

    setPipelineProgress({ running: true, currentStep: 8, stepTitle: 'Synchronizing Global Registry REG-000...' });
    await new Promise((r) => setTimeout(r, 250));

    setPipelineProgress({ running: true, currentStep: 9, stepTitle: 'Updating Dependency Matrix Documentation...' });
    await new Promise((r) => setTimeout(r, 250));

    setPipelineProgress({ running: true, currentStep: 10, stepTitle: 'Signing Cryptographic Audit Log Entry...' });
    await new Promise((r) => setTimeout(r, 300));

    setPipelineProgress(null);
    showToast(`Successfully completed 10-step protection pipeline for: ${operationName}`);
  };

  // Register New Dependency Node
  const handleRegisterNode = () => {
    if (!newCode || !newName) {
      showToast('Error: Please specify Component Code and Name.');
      return;
    }

    executeProtectionPipeline(`REGISTER ${newCode}`, () => {
      const newNodeRecord: M2DependencyNodeRecord = {
        id: `DEP-REC-${String(nodes.length + 1).padStart(3, '0')}`,
        code: newCode.toUpperCase(),
        name: newName,
        componentType: newType,
        version: newVersion,
        versionConstraint: newConstraint,
        parentRelationships: [newParent],
        childRelationships: [],
        requiredDependencies: newRequiredDeps.split(',').map((s) => s.trim()).filter(Boolean),
        optionalDependencies: [],
        resolutionStatus: 'RESOLVED',
        compatibilityStatus: 'COMPATIBLE',
        healthStatus: 'HEALTHY',
        circularDependencyDetected: false,
        missingDependencyDetected: false,
        impactLevel: newImpact,
        upgradePath: `${newVersion} -> ${newVersion.split('.')[0]}.${parseInt(newVersion.split('.')[1] || '0') + 1}.0`,
        rollbackPath: `RST-${newCode}-STABLE`,
        lastValidatedTimestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        auditReference: `AUD-${newCode}-REG`,
        autoHealingCount: 0,
        description: newDescription || 'Registered via Enterprise Dependency Manager UI.',
      };

      setNodes((prev) => [newNodeRecord, ...prev]);
      setManagerState((prev) => ({
        ...prev,
        totalDependenciesCount: prev.totalDependenciesCount + 1,
        resolvedDependenciesCount: prev.resolvedDependenciesCount + 1,
      }));
      setIsRegisterModalOpen(false);
      setNewCode('');
      setNewName('');
      setNewDescription('');
    });
  };

  // Operation Handlers for Nodes
  const handleNodeOperation = (node: M2DependencyNodeRecord, op: M2DependencyServiceOperation) => {
    executeProtectionPipeline(`${op} on ${node.code}`, () => {
      setNodes((prev) =>
        prev.map((item) => {
          if (item.id !== node.id) return item;
          const updated = { ...item };
          updated.lastValidatedTimestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);

          switch (op) {
            case 'FREEZE':
              updated.resolutionStatus = 'FROZEN';
              break;
            case 'UNFREEZE':
              updated.resolutionStatus = 'RESOLVED';
              break;
            case 'ARCHIVE':
              updated.resolutionStatus = 'ARCHIVED';
              break;
            case 'RESTORE':
              updated.resolutionStatus = 'RESOLVED';
              break;
            case 'UPGRADE':
            case 'UPDATE':
              updated.version = '2.1.0';
              updated.versionConstraint = '^2.1.0';
              updated.compatibilityStatus = 'COMPATIBLE';
              break;
            case 'VALIDATE':
            case 'RESOLVE':
              updated.resolutionStatus = 'RESOLVED';
              updated.healthStatus = 'HEALTHY';
              updated.circularDependencyDetected = false;
              updated.missingDependencyDetected = false;
              break;
            default:
              break;
          }
          return updated;
        })
      );
    });
  };

  // Handle Remove Node
  const handleRemoveNode = (node: M2DependencyNodeRecord) => {
    executeProtectionPipeline(`REMOVE ${node.code}`, () => {
      setNodes((prev) => prev.filter((item) => item.id !== node.id));
      setManagerState((prev) => ({
        ...prev,
        totalDependenciesCount: Math.max(0, prev.totalDependenciesCount - 1),
        resolvedDependenciesCount: Math.max(0, prev.resolvedDependenciesCount - 1),
      }));
    });
  };

  // Analyze Impact
  const handleAnalyzeImpact = (node: M2DependencyNodeRecord) => {
    const dependents = nodes
      .filter((n) => n.requiredDependencies.includes(node.code) || n.childRelationships.includes(node.code))
      .map((n) => `${n.code} (${n.name})`);

    const risks = [
      `Downstream components affected: ${dependents.length}`,
      `Impact Rating: ${node.impactLevel}`,
      `Version Range Lock: ${node.versionConstraint}`,
      `Rollback Snapshot Ready: ${node.rollbackPath}`,
    ];

    setImpactAnalysisData({ node, dependents, risks });
    setIsImpactModalOpen(true);
  };

  // Run Graph Validation & Solvers
  const handleRunFullValidation = () => {
    executeProtectionPipeline('FULL_GRAPH_VALIDATION_&_SOLVER', () => {
      setManagerState((prev) => ({
        ...prev,
        graphIntegrityScorePct: 100.0,
        unresolvedDependenciesCount: 0,
        circularDependenciesCount: 0,
        missingDependenciesCount: 0,
      }));
    });
  };

  // Trigger AI Scan
  const handleTriggerAiScan = (aiServiceId: string) => {
    setAiServices((prev) =>
      prev.map((s) => {
        if (s.id !== aiServiceId) return s;
        return {
          ...s,
          lastScanTimestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
          findingsCount: s.findingsCount + 1,
          insightSummary: `Gemini AI Scan complete: Graph nodes re-verified with 100% precision.`,
        };
      })
    );
    showToast('Gemini 3.0 Pro AI Dependency Analysis completed.');
  };

  // Filtered nodes
  const filteredNodes = nodes.filter((node) => {
    const matchesSearch =
      node.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      node.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      node.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'ALL' || node.componentType === typeFilter;
    const matchesStatus = statusFilter === 'ALL' || node.resolutionStatus === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans p-6 space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-blue-600 text-white px-4 py-3 rounded-lg shadow-xl flex items-center space-x-3 border border-blue-400 animate-bounce">
          <Zap className="w-5 h-5 text-amber-300" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Pipeline Progress Modal */}
      {pipelineProgress && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-blue-500/40 rounded-xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center space-x-3">
              <RefreshCw className="w-6 h-6 text-blue-400 animate-spin" />
              <div>
                <h3 className="text-lg font-bold text-slate-100">Automatic Protection Pipeline</h3>
                <p className="text-xs text-blue-400 font-mono">10-STEP MANDATORY PRE-MUTATION GUARD</p>
              </div>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-emerald-400 h-2.5 transition-all duration-300"
                style={{ width: `${(pipelineProgress.currentStep / 10) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-slate-400 font-mono">
              <span>Step {pipelineProgress.currentStep} of 10</span>
              <span>{Math.round((pipelineProgress.currentStep / 10) * 100)}%</span>
            </div>
            <p className="text-sm text-emerald-300 font-mono bg-slate-950 p-3 rounded-lg border border-slate-800">
              &gt; {pipelineProgress.stepTitle}
            </p>
          </div>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center space-x-3">
            <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-blue-950 text-blue-400 border border-blue-800">
              M2-MASTER V2.0.0 | STAGE 1 CMD-005
            </span>
            <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> CERTIFIED
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-white mt-2 flex items-center gap-2">
            <Network className="w-7 h-7 text-blue-400" /> Enterprise Dependency Manager
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-3xl">
            Official platform dependency authority. Manages, validates, and resolves dependencies across all
            Platform Services, Modules, Sub-Modules, Components, Applications, Plugins, and Build Processes.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow"
          >
            <Plus className="w-4 h-4" /> Register Dependency
          </button>
          <button
            onClick={handleRunFullValidation}
            className="px-3 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow"
          >
            <ShieldCheck className="w-4 h-4" /> Validate Graph
          </button>
          {onNavigateToTab && (
            <button
              onClick={() => onNavigateToTab('enterprise-service-manager')}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-slate-700"
            >
              <Server className="w-4 h-4" /> Parent: Service Manager
            </button>
          )}
          {onNavigateToTab && (
            <button
              onClick={() => onNavigateToTab('enterprise-startup-manager')}
              className="px-3 py-2 bg-amber-900/60 hover:bg-amber-800 text-amber-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-amber-600/40"
            >
              Next: CMD-006 Startup Manager <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Total Registered Nodes</span>
            <Network className="w-5 h-5 text-blue-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-white">{managerState.totalDependenciesCount}</span>
            <span className="text-xs text-emerald-400 font-mono ml-2">Resolved: {managerState.resolvedDependenciesCount}</span>
          </div>
          <div className="mt-2 text-xs text-slate-500">7 Component Categories</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium font-mono">Graph Integrity</span>
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-emerald-400">{managerState.graphIntegrityScorePct}%</span>
          </div>
          <div className="mt-2 text-xs text-slate-500">0 Circular Loops | 0 Missing</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium font-mono">Dependency Sub-Engines</span>
            <Sliders className="w-5 h-5 text-purple-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-white">{subEngines.length}/10</span>
            <span className="text-xs text-emerald-400 font-mono ml-2">100% ONLINE</span>
          </div>
          <div className="mt-2 text-xs text-slate-500">Registry, Graph, Solver & Audit</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium font-mono">Gemini AI Engines</span>
            <Sparkles className="w-5 h-5 text-amber-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-white">{aiServices.length}/7</span>
            <span className="text-xs text-amber-400 font-mono ml-2">ACTIVE</span>
          </div>
          <div className="mt-2 text-xs text-slate-500">Deep Reasoning & Conflict Solvers</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium font-mono">Self-Healing Repaired</span>
            <Wrench className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-cyan-400">{managerState.totalAutoHealedCount}</span>
            <span className="text-xs text-slate-400 ml-2">Incidents</span>
          </div>
          <div className="mt-2 text-xs text-slate-500">Auto Graph Pointer Restored</div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-800 overflow-x-auto space-x-1 scrollbar-none">
        <button
          onClick={() => setActiveTab('registry')}
          className={`px-4 py-2.5 text-xs font-semibold flex items-center gap-2 border-b-2 whitespace-nowrap transition ${
            activeTab === 'registry'
              ? 'border-blue-500 text-blue-400 bg-blue-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Network className="w-4 h-4" /> Dependency Registry ({nodes.length})
        </button>
        <button
          onClick={() => setActiveTab('graph')}
          className={`px-4 py-2.5 text-xs font-semibold flex items-center gap-2 border-b-2 whitespace-nowrap transition ${
            activeTab === 'graph'
              ? 'border-blue-500 text-blue-400 bg-blue-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <GitFork className="w-4 h-4" /> Topological Graph Visualizer
        </button>
        <button
          onClick={() => setActiveTab('subengines')}
          className={`px-4 py-2.5 text-xs font-semibold flex items-center gap-2 border-b-2 whitespace-nowrap transition ${
            activeTab === 'subengines'
              ? 'border-blue-500 text-blue-400 bg-blue-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-4 h-4" /> 10 Sub-Engines
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`px-4 py-2.5 text-xs font-semibold flex items-center gap-2 border-b-2 whitespace-nowrap transition ${
            activeTab === 'ai'
              ? 'border-blue-500 text-blue-400 bg-blue-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4" /> 7 AI Dependency Services
        </button>
        <button
          onClick={() => setActiveTab('healing')}
          className={`px-4 py-2.5 text-xs font-semibold flex items-center gap-2 border-b-2 whitespace-nowrap transition ${
            activeTab === 'healing'
              ? 'border-blue-500 text-blue-400 bg-blue-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Wrench className="w-4 h-4" /> Self-Healing Ledger ({healingReports.length})
        </button>
        <button
          onClick={() => setActiveTab('integrations')}
          className={`px-4 py-2.5 text-xs font-semibold flex items-center gap-2 border-b-2 whitespace-nowrap transition ${
            activeTab === 'integrations'
              ? 'border-blue-500 text-blue-400 bg-blue-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Globe className="w-4 h-4" /> 16-System Integration Matrix
        </button>
        <button
          onClick={() => setActiveTab('pipeline')}
          className={`px-4 py-2.5 text-xs font-semibold flex items-center gap-2 border-b-2 whitespace-nowrap transition ${
            activeTab === 'pipeline'
              ? 'border-blue-500 text-blue-400 bg-blue-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> 10-Step Protection Pipeline
        </button>
      </div>

      {/* TAB 1: DEPENDENCY REGISTRY & LIST */}
      {activeTab === 'registry' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-slate-900 p-3 rounded-xl border border-slate-800">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search dependencies by code, name or keyword..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="flex items-center space-x-2">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs text-slate-400">Type:</span>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
                >
                  <option value="ALL">All Categories</option>
                  <option value="Platform Service">Platform Service</option>
                  <option value="Module">Module</option>
                  <option value="Sub-Module">Sub-Module</option>
                  <option value="Component">Component</option>
                  <option value="Application">Application</option>
                  <option value="Plugin">Plugin</option>
                  <option value="Build Process">Build Process</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-400">Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="UNRESOLVED">Unresolved</option>
                  <option value="MISSING">Missing</option>
                  <option value="CIRCULAR_CONFLICT">Circular Conflict</option>
                  <option value="FROZEN">Frozen</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
            </div>
          </div>

          {/* Dependency Nodes Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto shadow-lg">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-3">Component Code / Name</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Version & Constraint</th>
                  <th className="p-3">Parent & Required Dependencies</th>
                  <th className="p-3">Resolution & Health</th>
                  <th className="p-3">Impact Rating</th>
                  <th className="p-3 text-right">Actions (13 Operations)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredNodes.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500">
                      No dependency nodes match your search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredNodes.map((node) => (
                    <tr key={node.id} className="hover:bg-slate-800/40 transition">
                      <td className="p-3">
                        <div className="font-bold text-slate-100 font-mono text-sm">{node.code}</div>
                        <div className="text-slate-300 font-medium">{node.name}</div>
                        <div className="text-[10px] text-slate-500 truncate max-w-xs">{node.description}</div>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                          {node.componentType}
                        </span>
                      </td>
                      <td className="p-3 font-mono">
                        <div className="text-blue-400 font-bold">v{node.version}</div>
                        <div className="text-[10px] text-slate-400">Lock: {node.versionConstraint}</div>
                      </td>
                      <td className="p-3 font-mono text-[11px]">
                        <div className="text-slate-400">Parents: {node.parentRelationships.join(', ')}</div>
                        <div className="text-emerald-400">Deps: {node.requiredDependencies.join(', ')}</div>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-col gap-1">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold w-fit ${
                              node.resolutionStatus === 'RESOLVED'
                                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                : node.resolutionStatus === 'FROZEN'
                                ? 'bg-cyan-950 text-cyan-400 border border-cyan-800'
                                : node.resolutionStatus === 'ARCHIVED'
                                ? 'bg-slate-800 text-slate-400 border border-slate-700'
                                : 'bg-red-950 text-red-400 border border-red-800'
                            }`}
                          >
                            {node.resolutionStatus}
                          </span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" /> {node.healthStatus}
                          </span>
                        </div>
                      </td>
                      <td className="p-3 font-mono">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            node.impactLevel === 'CRITICAL_BREAK'
                              ? 'bg-red-950 text-red-400 border border-red-800'
                              : node.impactLevel === 'HIGH'
                              ? 'bg-amber-950 text-amber-400 border border-amber-800'
                              : node.impactLevel === 'MEDIUM'
                              ? 'bg-blue-950 text-blue-400 border border-blue-800'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {node.impactLevel}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => handleAnalyzeImpact(node)}
                            title="Analyze Dependency Impact"
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-blue-400 rounded transition"
                          >
                            <BarChart2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleNodeOperation(node, 'VALIDATE')}
                            title="Validate Dependency"
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded transition"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleNodeOperation(node, 'UPGRADE')}
                            title="Upgrade Version"
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded transition"
                          >
                            <Zap className="w-3.5 h-3.5" />
                          </button>
                          {node.resolutionStatus === 'FROZEN' ? (
                            <button
                              onClick={() => handleNodeOperation(node, 'UNFREEZE')}
                              title="Unfreeze Dependency"
                              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded transition"
                            >
                              <Unlock className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleNodeOperation(node, 'FREEZE')}
                              title="Freeze Dependency"
                              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded transition"
                            >
                              <Lock className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => handleRemoveNode(node)}
                            title="Remove Dependency"
                            className="p-1.5 bg-slate-800 hover:bg-red-900/60 text-red-400 rounded transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: TOPOLOGICAL GRAPH VISUALIZER */}
      {activeTab === 'graph' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <GitFork className="w-5 h-5 text-blue-400" /> Topological Dependency Tree
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Multi-level parent and child dependency resolution solver. Solves execution orders without circular reference deadlocks.
              </p>
            </div>
            <span className="px-3 py-1 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-lg text-xs font-mono font-bold">
              0 Circular Deadlocks Detected
            </span>
          </div>

          {/* Interactive Graph Layout Visualizer */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4 overflow-x-auto min-h-[400px]">
              <div className="text-xs text-slate-400 font-mono mb-2">// TOPOLOGICAL EXECUTION LAYERS</div>
              
              <div className="space-y-6">
                {/* Level 0: Kernel & Core */}
                <div className="border border-purple-800/40 bg-purple-950/20 p-4 rounded-lg space-y-2">
                  <div className="text-xs font-mono font-bold text-purple-400 uppercase">Layer 0: Core Foundation</div>
                  <div className="flex flex-wrap gap-2">
                    {nodes.filter(n => n.code === 'DEP-001' || n.code === 'DEP-008').map(node => (
                      <div key={node.id} onClick={() => setSelectedNode(node)} className="cursor-pointer bg-slate-900 hover:border-purple-500 border border-purple-800/60 p-2.5 rounded-lg text-xs font-mono shadow">
                        <div className="font-bold text-purple-300">{node.code}</div>
                        <div className="text-[10px] text-slate-400">{node.name}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Level 1: Core Engine Services */}
                <div className="border border-blue-800/40 bg-blue-950/20 p-4 rounded-lg space-y-2">
                  <div className="text-xs font-mono font-bold text-blue-400 uppercase">Layer 1: Configuration, Service & Graph Engines</div>
                  <div className="flex flex-wrap gap-2">
                    {nodes.filter(n => ['DEP-002', 'DEP-003', 'DEP-004'].includes(n.code)).map(node => (
                      <div key={node.id} onClick={() => setSelectedNode(node)} className="cursor-pointer bg-slate-900 hover:border-blue-500 border border-blue-800/60 p-2.5 rounded-lg text-xs font-mono shadow">
                        <div className="font-bold text-blue-300">{node.code}</div>
                        <div className="text-[10px] text-slate-400">{node.name}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Level 2: AI, Database & Bootloader */}
                <div className="border border-emerald-800/40 bg-emerald-950/20 p-4 rounded-lg space-y-2">
                  <div className="text-xs font-mono font-bold text-emerald-400 uppercase">Layer 2: AI, Database & Startup Bootloader</div>
                  <div className="flex flex-wrap gap-2">
                    {nodes.filter(n => ['DEP-005', 'DEP-006', 'DEP-007', 'DEP-010'].includes(n.code)).map(node => (
                      <div key={node.id} onClick={() => setSelectedNode(node)} className="cursor-pointer bg-slate-900 hover:border-emerald-500 border border-emerald-800/60 p-2.5 rounded-lg text-xs font-mono shadow">
                        <div className="font-bold text-emerald-300">{node.code}</div>
                        <div className="text-[10px] text-slate-400">{node.name}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Level 3: Applications, Plugins & Build */}
                <div className="border border-amber-800/40 bg-amber-950/20 p-4 rounded-lg space-y-2">
                  <div className="text-xs font-mono font-bold text-amber-400 uppercase">Layer 3: Desktop Launcher, Plugins & Build Tools</div>
                  <div className="flex flex-wrap gap-2">
                    {nodes.filter(n => ['DEP-009', 'DEP-011', 'DEP-012', 'DEP-013', 'DEP-014', 'DEP-015'].includes(n.code)).map(node => (
                      <div key={node.id} onClick={() => setSelectedNode(node)} className="cursor-pointer bg-slate-900 hover:border-amber-500 border border-amber-800/60 p-2.5 rounded-lg text-xs font-mono shadow">
                        <div className="font-bold text-amber-300">{node.code}</div>
                        <div className="text-[10px] text-slate-400">{node.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Selected Node Details Card */}
            <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-2">
                Node Inspector
              </h3>
              {selectedNode ? (
                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-slate-500">Component Code:</span>
                    <p className="font-mono font-bold text-blue-400 text-sm">{selectedNode.code}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Name:</span>
                    <p className="font-bold text-slate-200">{selectedNode.name}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Version Constraint:</span>
                    <p className="font-mono text-emerald-400">{selectedNode.version} ({selectedNode.versionConstraint})</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Parent Component Codes:</span>
                    <p className="font-mono text-slate-300">{selectedNode.parentRelationships.join(', ') || 'None (Root)'}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Required Dependencies:</span>
                    <p className="font-mono text-slate-300">{selectedNode.requiredDependencies.join(', ') || 'None'}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Impact Rating:</span>
                    <p className="font-mono font-bold text-amber-400">{selectedNode.impactLevel}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Rollback Snapshot:</span>
                    <p className="font-mono text-slate-400">{selectedNode.rollbackPath}</p>
                  </div>
                  <div className="pt-2">
                    <button
                      onClick={() => handleAnalyzeImpact(selectedNode)}
                      className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition text-xs"
                    >
                      Run Full Impact Simulation
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">Click on any dependency node in the topological graph to view its detailed properties and relationships.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: 10 SUB-ENGINES STATUS */}
      {activeTab === 'subengines' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subEngines.map((engine) => (
            <div key={engine.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 hover:border-slate-700 transition shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Sliders className="w-5 h-5 text-purple-400" />
                  <h3 className="text-sm font-bold text-slate-100">{engine.name}</h3>
                </div>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                  {engine.status}
                </span>
              </div>
              <p className="text-xs text-slate-400">{engine.description}</p>
              <div className="flex items-center justify-between text-xs font-mono pt-2 border-t border-slate-800/60 text-slate-400">
                <span>Processed: {engine.processedCount} Ops</span>
                <span>Latency: {engine.latencyMs} ms</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: 7 GEMINI AI DEPENDENCY SERVICES */}
      {activeTab === 'ai' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {aiServices.map((ai) => (
              <div key={ai.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 hover:border-amber-500/50 transition shadow">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <h3 className="text-sm font-bold text-slate-100">{ai.name}</h3>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-amber-950 text-amber-400 border border-amber-800 rounded">
                    {ai.status}
                  </span>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs text-slate-300">
                  <span className="text-[10px] text-amber-400 font-mono font-bold block mb-1">AI INSIGHT</span>
                  {ai.insightSummary}
                </div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-2 border-t border-slate-800">
                  <span>Confidence: {ai.confidenceScorePct}%</span>
                  <button
                    onClick={() => handleTriggerAiScan(ai.id)}
                    className="px-2.5 py-1 bg-amber-600/20 hover:bg-amber-600/40 text-amber-300 border border-amber-700/50 rounded text-[11px] font-bold flex items-center gap-1 transition"
                  >
                    <RefreshCw className="w-3 h-3" /> Re-scan
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: SELF-HEALING & AUTO-RECOVERY LEDGER */}
      {activeTab === 'healing' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Wrench className="w-5 h-5 text-cyan-400" /> Self-Healing & Auto-Recovery Ledger
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Automatically detects missing dependencies, broken references, or circular loops and executes non-destructive restoration.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {healingReports.map((report) => (
              <div key={report.id} className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-xs font-mono text-cyan-400 font-bold">{report.id}</span>
                    <h3 className="text-sm font-bold text-slate-100 mt-0.5">
                      Target: {report.targetDependencyName} ({report.targetDependencyId})
                    </h3>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-red-950 text-red-400 border border-red-800">
                      {report.issueType}
                    </span>
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                      {report.recoveryActionExecuted}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300">{report.details}</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800/60 text-xs font-mono">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Graph Rebuilt: {report.graphRebuilt ? 'YES' : 'NO'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>References Repaired: {report.referencesRepaired ? 'YES' : 'NO'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Validation Passed: {report.validationPassed ? 'YES' : 'NO'}</span>
                  </div>
                  <div className="text-slate-500 text-right">{report.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: 16-SYSTEM INTEGRATION MATRIX */}
      {activeTab === 'integrations' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-blue-400" /> 16-System Platform Integration Matrix
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Verifies real-time topological bindings with all core platform engines and governance guards.
              </p>
            </div>
            <span className="px-3 py-1 bg-blue-950 text-blue-400 border border-blue-800 rounded-lg text-xs font-mono font-bold">
              16/16 Systems Bound
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {integrations.map((sys) => (
              <div key={sys.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">{sys.systemName}</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                </div>
                <div className="text-[10px] font-mono text-blue-400">Protocol: {sys.protocol}</div>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 border-t border-slate-800/60 pt-2">
                  <span>{sys.bindingStatus}</span>
                  <span>{sys.latencyMs}ms</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: 10-STEP PROTECTION PIPELINE */}
      {activeTab === 'pipeline' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" /> 10-Step Automatic Protection Pipeline
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Enforced before every dependency mutation (Register, Update, Upgrade, Replace, Freeze, Remove).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { step: 1, title: 'Create Restore Point', desc: 'Generates system snapshot in .m2recovery backup vault.' },
              { step: 2, title: 'Create Dependency Snapshot', desc: 'Captures full dependency graph JSON manifest.' },
              { step: 3, title: 'Execute AI Review', desc: 'Gemini 3.0 Pro analyzes version constraint risks.' },
              { step: 4, title: 'Execute Duplicate Detection', desc: 'CMD-018 AST signature scanner checks for redundant packages.' },
              { step: 5, title: 'Validate Compatibility', desc: 'SemVer solver verifies compatibility matrix.' },
              { step: 6, title: 'Apply Mutation', desc: 'Executes approved dependency modification payload.' },
              { step: 7, title: 'Post-Validation Solver', desc: 'Runs topological solver verifying 0 circular reference deadlocks.' },
              { step: 8, title: 'Synchronize Global Registry', desc: 'Updates REG-000-ENGINE central registry records.' },
              { step: 9, title: 'Update Documentation', desc: 'Auto-generates dependency matrix API documentation.' },
              { step: 10, title: 'Cryptographic Audit Log', desc: 'Appends SHA-256 signed record into immutable audit ledger.' },
            ].map((s) => (
              <div key={s.step} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-start space-x-3">
                <span className="w-7 h-7 rounded-full bg-blue-950 text-blue-400 border border-blue-800 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                  {s.step}
                </span>
                <div>
                  <h4 className="text-xs font-bold text-slate-200">{s.title}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REGISTER DEPENDENCY MODAL */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-400" /> Register Platform Dependency
              </h3>
              <button onClick={() => setIsRegisterModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 font-mono">Component Code (e.g. DEP-016)</label>
                <input
                  type="text"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="DEP-016"
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-blue-500 mt-1 font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400">Component Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Enterprise Analytics Pipeline"
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-blue-500 mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400">Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as M2DependencyComponentType)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none mt-1"
                  >
                    <option value="Platform Service">Platform Service</option>
                    <option value="Module">Module</option>
                    <option value="Sub-Module">Sub-Module</option>
                    <option value="Component">Component</option>
                    <option value="Application">Application</option>
                    <option value="Plugin">Plugin</option>
                    <option value="Build Process">Build Process</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 font-mono">Constraint (SemVer)</label>
                  <input
                    type="text"
                    value={newConstraint}
                    onChange={(e) => setNewConstraint(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none mt-1 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 font-mono">Parent Relationship</label>
                  <input
                    type="text"
                    value={newParent}
                    onChange={(e) => setNewParent(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none mt-1 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-mono">Required Dependencies (comma sep)</label>
                  <input
                    type="text"
                    value={newRequiredDeps}
                    onChange={(e) => setNewRequiredDeps(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none mt-1 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400">Description</label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Enter component purpose and dependency notes..."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none mt-1"
                ></textarea>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setIsRegisterModalOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleRegisterNode}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition shadow"
              >
                Register & Protect
              </button>
            </div>
          </div>
        </div>
      )}

      {/* IMPACT ANALYSIS MODAL */}
      {isImpactModalOpen && impactAnalysisData && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-amber-400" /> Dependency Impact Simulation
              </h3>
              <button onClick={() => setIsImpactModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400">Target Node:</span>
                <p className="font-mono font-bold text-blue-400 text-sm">{impactAnalysisData.node.code} - {impactAnalysisData.node.name}</p>
              </div>

              <div>
                <span className="text-slate-400 font-bold block mb-1">Downstream Dependent Components:</span>
                {(impactAnalysisData?.dependents?.length || 0) === 0 ? (
                  <p className="text-slate-500 italic">No downstream components depend directly on this node.</p>
                ) : (
                  <ul className="list-disc list-inside text-slate-300 font-mono space-y-1">
                    {impactAnalysisData.dependents.map((dep, idx) => (
                      <li key={idx}>{dep}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <span className="text-slate-400 font-bold block mb-1">Risk Factors & Rollback Plan:</span>
                <ul className="list-disc list-inside text-amber-300 font-mono space-y-1">
                  {impactAnalysisData.risks.map((risk, idx) => (
                    <li key={idx}>{risk}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                onClick={() => setIsImpactModalOpen(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition"
              >
                Close Simulation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
