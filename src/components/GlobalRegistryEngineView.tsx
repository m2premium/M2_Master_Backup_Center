import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  AppWindow,
  ArrowRight,
  Bot,
  Boxes,
  CheckCircle2,
  ChevronRight,
  Code2,
  Cpu,
  Database,
  Download,
  FileCode2,
  Filter,
  FolderGit2,
  FolderKanban,
  GitCommit,
  GitFork,
  HardDrive,
  History,
  KeyRound,
  Layers,
  Layout,
  Lock,
  Package,
  Palette,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Tag,
  Terminal,
  Upload,
  UserCheck,
  Zap,
} from 'lucide-react';
import {
  ComponentLevel,
  ComponentStatus,
  GlobalRegistryDef,
  RegistryCode,
  RegistryEntry,
} from '../types';
import { GLOBAL_REGISTRIES } from '../data/initialData';

interface GlobalRegistryEngineViewProps {
  registryEntries: RegistryEntry[];
  onRegisterNew: (entry: Partial<RegistryEntry>) => void;
  onUpdateComponentStatus: (
    entryId: string,
    newStatus: ComponentStatus,
    reason?: string
  ) => void;
  onSimulateValidation?: (entryData: Partial<RegistryEntry>) => {
    valid: boolean;
    errors: string[];
    warnings: string[];
  };
}

export const GlobalRegistryEngineView: React.FC<GlobalRegistryEngineViewProps> = ({
  registryEntries,
  onRegisterNew,
  onUpdateComponentStatus,
  onSimulateValidation,
}) => {
  const [selectedRegistryCode, setSelectedRegistryCode] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [selectedEntry, setSelectedEntry] = useState<RegistryEntry | null>(
    registryEntries[0] || null
  );
  const [activeTab, setActiveTab] = useState<'certification' | 'entries' | 'registries' | 'validation' | 'hierarchy' | 'rules'>('certification');
  const [selectedEntryIds, setSelectedEntryIds] = useState<Set<string>>(new Set());
  const [bulkStatusTarget, setBulkStatusTarget] = useState<ComponentStatus>('Active');

  // Modal State for New Component Registration
  const [showRegisterModal, setShowRegisterModal] = useState<boolean>(false);
  const [regForm, setRegForm] = useState<{
    registryId: RegistryCode;
    componentId: string;
    parentId: string;
    componentName: string;
    componentType: ComponentLevel | string;
    version: string;
    owner: string;
    navigationCategory: string;
    permissionProfile: string;
    dependenciesStr: string;
  }>({
    registryId: 'REG-003',
    componentId: '',
    parentId: 'APP-001',
    componentName: '',
    componentType: 'Module',
    version: '1.0.0',
    owner: 'Owner Super Admin',
    navigationCategory: 'Enterprise Operations',
    permissionProfile: 'PERM-FULL-GOVERNANCE',
    dependenciesStr: 'MOD-001',
  });

  const [validationResult, setValidationResult] = useState<{
    tested: boolean;
    valid: boolean;
    errors: string[];
    warnings: string[];
  }>({
    tested: false,
    valid: false,
    errors: [],
    warnings: [],
  });

  // Action status state
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Filter entries
  const filteredEntries = registryEntries.filter((entry) => {
    // Registry Filter
    if (
      selectedRegistryCode !== 'ALL' &&
      entry.registryId !== selectedRegistryCode
    ) {
      return false;
    }
    // Status Filter
    if (statusFilter !== 'ALL' && entry.status !== statusFilter) {
      return false;
    }
    // Level/Type Filter
    if (levelFilter !== 'ALL' && entry.componentType !== levelFilter) {
      return false;
    }
    // Search Term
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const matchId = entry.componentId.toLowerCase().includes(term);
      const matchName = (entry.componentName || entry.name || '').toLowerCase().includes(term);
      const matchOwner = entry.owner.toLowerCase().includes(term);
      const matchRegId = entry.registryId.toLowerCase().includes(term);
      const matchParent = (entry.parentId || '').toLowerCase().includes(term);
      const matchType = (entry.componentType || '').toLowerCase().includes(term);
      const matchNav = (entry.navigationCategory || '').toLowerCase().includes(term);
      if (
        !matchId &&
        !matchName &&
        !matchOwner &&
        !matchRegId &&
        !matchParent &&
        !matchType &&
        !matchNav
      ) {
        return false;
      }
    }
    return true;
  });

  const handleTestValidation = () => {
    const deps = regForm.dependenciesStr
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);

    const result = onSimulateValidation({
      registryId: regForm.registryId,
      componentId: regForm.componentId,
      parentId: regForm.parentId || null,
      componentName: regForm.componentName,
      componentType: regForm.componentType,
      version: regForm.version,
      dependencyList: deps,
    });

    setValidationResult({
      tested: true,
      valid: result.valid,
      errors: result.errors,
      warnings: result.warnings,
    });
  };

  const handleExecuteRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    const deps = regForm.dependenciesStr
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);

    const val = onSimulateValidation
      ? onSimulateValidation({
          registryId: regForm.registryId,
          componentId: regForm.componentId,
          parentId: regForm.parentId || null,
          componentName: regForm.componentName,
          componentType: regForm.componentType,
          version: regForm.version,
          dependencyList: deps,
        })
      : { valid: true, errors: [], warnings: [] };

    if (!val.valid) {
      setValidationResult({
        tested: true,
        valid: false,
        errors: val.errors,
        warnings: val.warnings,
      });
      return;
    }

    const newRecord: Partial<RegistryEntry> = {
      registryId: regForm.registryId,
      componentId: regForm.componentId,
      parentId: regForm.parentId || null,
      componentName: regForm.componentName,
      componentType: regForm.componentType,
      version: regForm.version,
      status: 'Active',
      owner: regForm.owner,
      installationDate: new Date().toISOString().replace('T', ' ').substring(0, 19),
      lastUpdate: new Date().toISOString().replace('T', ' ').substring(0, 19),
      dependencyList: deps,
      navigationCategory: regForm.navigationCategory,
      permissionProfile: regForm.permissionProfile,
      healthStatus: 'HEALTHY',
      compatibilityStatus: 'COMPATIBLE',
      autoRegistered: false,
      code: regForm.componentId,
      name: regForm.componentName,
      category: regForm.registryId,
      registeredAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    onRegisterNew(newRecord);
    setShowRegisterModal(false);
    setActionNotice(
      `Successfully auto-registered and activated component ${regForm.componentId} in ${regForm.registryId}`
    );
    setTimeout(() => setActionNotice(null), 5000);
  };

  const handleStatusChange = (status: ComponentStatus) => {
    if (!selectedEntry) return;
    onUpdateComponentStatus(
      selectedEntry.id,
      status,
      `Super Admin requested state transition to ${status}`
    );
    setSelectedEntry((prev) => (prev ? { ...prev, status } : null));
    setActionNotice(`Component ${selectedEntry.componentId} status updated to ${status}`);
    setTimeout(() => setActionNotice(null), 4000);
  };

  const getRegistryIcon = (code: string) => {
    switch (code) {
      case 'REG-001': return HardDrive;
      case 'REG-002': return AppWindow;
      case 'REG-003': return Boxes;
      case 'REG-004': return FolderGit2;
      case 'REG-005': return Sparkles;
      case 'REG-006': return Code2;
      case 'REG-007': return Layout;
      case 'REG-008': return Palette;
      case 'REG-009': return UserCheck;
      case 'REG-010': return ShieldCheck;
      case 'REG-011': return KeyRound;
      case 'REG-012': return Database;
      case 'REG-013': return Server;
      case 'REG-014': return Bot;
      case 'REG-015': return Package;
      case 'REG-016': return Layers;
      case 'REG-017': return Tag;
      case 'REG-018': return RefreshCw;
      case 'REG-019': return GitCommit;
      case 'REG-020': return HardDrive;
      case 'REG-021': return RotateCcw;
      case 'REG-022': return Cpu;
      case 'REG-023': return Upload;
      case 'REG-024': return FolderKanban;
      case 'REG-025': return Terminal;
      case 'REG-026': return Activity;
      case 'REG-027': return Lock;
      case 'REG-028': return FileCode2;
      case 'REG-029': return Zap;
      case 'REG-030': return GitFork;
      default: return Sliders;
    }
  };

  const allStatuses: ComponentStatus[] = [
    'Draft',
    'Installed',
    'Active',
    'Disabled',
    'Hidden',
    'Frozen',
    'Deprecated',
    'Pending Update',
    'Updating',
    'Pending Upgrade',
    'Upgrading',
    'Restoring',
    'Backup Available',
    'Error',
    'Removed',
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Blueprint Header */}
      <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 p-6 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-indigo-400 font-bold uppercase tracking-wider bg-indigo-500/10 px-2.5 py-0.5 rounded border border-indigo-500/20">
                MASTER COMMAND 003
              </span>
              <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-400 border border-emerald-500/20">
                GLOBAL REGISTRY ENGINE V2.0.0
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-100 mt-1">Global Registry Engine Architecture</h1>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Permanent Single Source of Truth for M2-Master V2.0.0. Identifies, registers, validates, monitors, and manages every Application, Module, Sub-Module, Feature, Function, and Platform Component across 30 Global Registries.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowRegisterModal(true)}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 transition-all active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span>Register Component</span>
            </button>
          </div>
        </div>

        {/* Global Rule Banner */}
        <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-3.5 flex items-start gap-3 text-xs">
          <ShieldAlert className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-indigo-300 block font-mono text-[11px] uppercase">
              CMD-003 MANDATORY PLATFORM RULE
            </span>
            <p className="text-slate-300 text-[11px] mt-0.5 leading-relaxed">
              No Application, Module, Sub-Module, Feature, or Function shall Install, Update, Upgrade, Restore, Freeze, or Delete unless approved and recorded by the Global Registry Engine.
            </p>
          </div>
        </div>
      </div>

      {actionNotice && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3.5 text-xs text-emerald-300 flex items-center justify-between font-mono animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>{actionNotice}</span>
          </div>
          <button onClick={() => setActionNotice(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Main Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('certification')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'certification'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Stage 1 CMD-002 Registry Certification</span>
        </button>

        <button
          onClick={() => setActiveTab('entries')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'entries'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Sliders className="h-4 w-4" />
          <span>Registry Explorer ({registryEntries.length} Items)</span>
        </button>

        <button
          onClick={() => setActiveTab('registries')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'registries'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Boxes className="h-4 w-4" />
          <span>30 Global Registries Matrix</span>
        </button>

        <button
          onClick={() => setActiveTab('validation')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'validation'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Automatic Validation Engine</span>
        </button>

        <button
          onClick={() => setActiveTab('hierarchy')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'hierarchy'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <GitFork className="h-4 w-4" />
          <span>6-Level Registry Hierarchy</span>
        </button>

        <button
          onClick={() => setActiveTab('rules')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'rules'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Lock className="h-4 w-4" />
          <span>Single Source of Truth Rules</span>
        </button>
      </div>

      {/* SUB-TAB 0: STAGE 1 CMD-002 ENTERPRISE GLOBAL REGISTRY CERTIFICATION */}
      {activeTab === 'certification' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-indigo-500/40 bg-gradient-to-b from-slate-900 via-indigo-950/20 to-slate-950 p-6 shadow-2xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold bg-blue-500/20 text-blue-400 px-2.5 py-0.5 rounded border border-blue-500/30">
                    PHASE C • STAGE 1
                  </span>
                  <span className="font-mono text-xs font-bold bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded border border-indigo-500/30">
                    CMD-002
                  </span>
                  <span className="font-mono text-xs font-bold bg-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded border border-emerald-500/30">
                    STATUS: CERTIFIED
                  </span>
                  <span className="font-mono text-xs font-bold bg-red-500/20 text-red-400 px-2.5 py-0.5 rounded border border-red-500/30">
                    PRIORITY: CRITICAL
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-100">Enterprise Global Registry V2.0.0 Certification</h2>
                <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                  The official Single Source of Truth for M2-Master V2.0.0. Every Platform Service, Module, Sub-Module, Component, Application, Database, AI Provider, Plugin, Theme, Workspace and Build registers automatically. No component shall execute unless successfully registered and validated.
                </p>
              </div>

              <div className="flex flex-col items-end justify-center rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 shrink-0">
                <span className="font-mono text-[10px] text-slate-400 uppercase font-bold">IMPLEMENTATION RESULT</span>
                <span className="font-mono text-base font-black text-emerald-400 flex items-center gap-1.5 mt-0.5">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  CMD-002 CERTIFIED
                </span>
                <span className="font-mono text-[10px] text-slate-400 mt-1">Next: Stage 1 CMD-003 Enterprise Configuration Engine</span>
              </div>
            </div>

            {/* Registry Specification Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {/* Box 1: 20 Registry Components */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-indigo-400 font-bold font-mono text-xs border-b border-slate-800 pb-2">
                  <Boxes className="h-4 w-4" />
                  <span>REGISTRY COMPONENTS (20 TOTAL)</span>
                </div>
                <ul className="space-y-1 text-slate-300 font-mono text-[11px] grid grid-cols-2 gap-x-2">
                  <li>• Platform Registry</li>
                  <li>• Application Registry</li>
                  <li>• Module Registry</li>
                  <li>• Sub-Module Registry</li>
                  <li>• Component Registry</li>
                  <li>• Service Registry</li>
                  <li>• Database Registry</li>
                  <li>• Workspace Registry</li>
                  <li>• AI Registry</li>
                  <li>• Plugin Registry</li>
                  <li>• Theme Registry</li>
                  <li>• Build Registry</li>
                  <li>• Backup Registry</li>
                  <li>• Restore Registry</li>
                  <li>• Version Registry</li>
                  <li>• Security Registry</li>
                  <li>• Navigation Registry</li>
                  <li>• Documentation Registry</li>
                  <li>• Audit Registry</li>
                  <li>• API Registry</li>
                </ul>
              </div>

              {/* Box 2: Supported Registry Operations */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-blue-400 font-bold font-mono text-xs border-b border-slate-800 pb-2">
                  <Sliders className="h-4 w-4" />
                  <span>SUPPORTED REGISTRY OPERATIONS</span>
                </div>
                <ul className="space-y-1 text-slate-300 font-mono text-[11px] grid grid-cols-2 gap-1">
                  <li>✓ Register</li>
                  <li>✓ Update</li>
                  <li>✓ Upgrade</li>
                  <li>✓ Replace</li>
                  <li>✓ Freeze</li>
                  <li>✓ Unfreeze</li>
                  <li>✓ Archive</li>
                  <li>✓ Restore</li>
                  <li>✓ Validate</li>
                  <li>✓ Search</li>
                  <li>✓ Export</li>
                  <li>✓ Import</li>
                  <li>✓ Synchronize</li>
                  <li>✓ Verify Integrity</li>
                </ul>
              </div>

              {/* Box 3: Automatic Registration Metadata */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-emerald-400 font-bold font-mono text-xs border-b border-slate-800 pb-2">
                  <Tag className="h-4 w-4" />
                  <span>AUTOMATIC REGISTRATION METADATA</span>
                </div>
                <ul className="space-y-1 text-slate-300 font-mono text-[11px] grid grid-cols-2 gap-1">
                  <li>• Unique ID</li>
                  <li>• Parent ID</li>
                  <li>• Dependency Tree</li>
                  <li>• Version</li>
                  <li>• Owner</li>
                  <li>• Status</li>
                  <li>• Health Status</li>
                  <li>• Certification Status</li>
                  <li>• Documentation Status</li>
                  <li>• Security Status</li>
                  <li>• Last Updated</li>
                  <li>• Rollback Reference</li>
                </ul>
              </div>

              {/* Box 4: AI Registry Services */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-purple-400 font-bold font-mono text-xs border-b border-slate-800 pb-2">
                  <Bot className="h-4 w-4" />
                  <span>AI REGISTRY SERVICES</span>
                </div>
                <ul className="space-y-1 text-slate-300 font-mono text-[11px] space-y-1">
                  <li>🤖 AI Registry Analyzer</li>
                  <li>🤖 AI Duplicate Detector (CMD-018)</li>
                  <li>🤖 AI Dependency Validator</li>
                  <li>🤖 AI Integrity Checker</li>
                  <li>🤖 AI Impact Analyzer</li>
                  <li>🤖 AI Registry Optimizer</li>
                </ul>
              </div>

              {/* Box 5: Self-Healing Integration */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-amber-400 font-bold font-mono text-xs border-b border-slate-800 pb-2">
                  <RefreshCw className="h-4 w-4" />
                  <span>SELF-HEALING INTEGRATION</span>
                </div>
                <ul className="space-y-1 text-slate-300 font-mono text-[11px] space-y-1">
                  <li>⚡ Detect Registry Corruption</li>
                  <li>⚡ Repair Registry Automatically</li>
                  <li>⚡ Restore Missing Entries</li>
                  <li>⚡ Rebuild Registry Index</li>
                  <li>⚡ Recover Registry Snapshot</li>
                  <li>⚡ Verify Registry Integrity</li>
                </ul>
              </div>

              {/* Box 6: Automatic Protection Pipeline */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-cyan-400 font-bold font-mono text-xs border-b border-slate-800 pb-2">
                  <Zap className="h-4 w-4" />
                  <span>AUTOMATIC PROTECTION PIPELINE</span>
                </div>
                <ul className="space-y-1 text-slate-300 font-mono text-[11px] space-y-1">
                  <li>📸 Create Registry Snapshot</li>
                  <li>🛡️ Create Restore Point</li>
                  <li>🧠 Execute AI Review</li>
                  <li>🔍 Execute Duplicate Detection (CMD-018)</li>
                  <li>🔗 Validate Dependencies</li>
                  <li>📝 Update Documentation & Audit Log</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 1: REGISTRY EXPLORER */}
      {activeTab === 'entries' && (
        <div className="space-y-6">
          {/* Multi-Facet Filter Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800 text-xs">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search ID, Name, Owner, Category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <select
                value={selectedRegistryCode}
                onChange={(e) => setSelectedRegistryCode(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="ALL">All 30 Global Registries (REG-001 - REG-030)</option>
                {GLOBAL_REGISTRIES.map((reg) => (
                  <option key={reg.code} value={reg.code}>
                    {reg.code} - {reg.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="ALL">All Statuses (15 Status Types)</option>
                {allStatuses.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="ALL">All Levels (Platform → Function)</option>
                <option value="Platform">Platform (Level 1)</option>
                <option value="Application">Application (Level 2)</option>
                <option value="Module">Module (Level 3)</option>
                <option value="Sub-Module">Sub-Module (Level 4)</option>
                <option value="Feature">Feature (Level 5)</option>
                <option value="Function">Function (Level 6)</option>
              </select>
            </div>
          </div>

          {/* Results Summary & Table */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              {/* Batch Selection & Action Toolbar */}
              {selectedEntryIds.size > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 bg-indigo-950/70 border border-indigo-500/50 p-3 rounded-xl text-xs font-mono shadow-lg animate-in fade-in">
                  <div className="flex items-center gap-2 text-indigo-200">
                    <span className="font-bold text-white bg-indigo-600 px-2 py-0.5 rounded text-[11px]">
                      {selectedEntryIds.size}
                    </span>
                    <span>components selected for batch update</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 text-[11px]">Set Status:</span>
                    <select
                      value={bulkStatusTarget}
                      onChange={(e) => setBulkStatusTarget(e.target.value as ComponentStatus)}
                      className="rounded-lg border border-indigo-400/40 bg-slate-900 px-2.5 py-1 text-xs text-white focus:outline-none"
                    >
                      {allStatuses.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => {
                        selectedEntryIds.forEach((id) => {
                          onUpdateComponentStatus(id, bulkStatusTarget, `Bulk update via Global Registry Engine`);
                        });
                        setActionNotice(`Successfully applied status '${bulkStatusTarget}' to ${selectedEntryIds.size} components.`);
                        setSelectedEntryIds(new Set());
                      }}
                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-all cursor-pointer shadow"
                    >
                      Apply Batch Status
                    </button>

                    <button
                      onClick={() => setSelectedEntryIds(new Set())}
                      className="px-2 py-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition-all cursor-pointer"
                    >
                      Deselect
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between font-mono text-xs text-slate-400 px-1">
                <div className="flex items-center gap-3">
                  <span>Showing {filteredEntries.length} registered components</span>
                  <button
                    onClick={() => {
                      if (selectedEntryIds.size === filteredEntries.length) {
                        setSelectedEntryIds(new Set());
                      } else {
                        setSelectedEntryIds(new Set(filteredEntries.map((e) => e.id)));
                      }
                    }}
                    className="text-indigo-400 hover:text-indigo-300 underline cursor-pointer text-[11px]"
                  >
                    {selectedEntryIds.size === filteredEntries.length && filteredEntries.length > 0
                      ? 'Deselect All'
                      : 'Select All Filtered'}
                  </button>
                </div>
                <span>Active Filter: {selectedRegistryCode}</span>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/80 font-mono text-[10px] uppercase text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="px-3 py-3 w-8">
                          <input
                            type="checkbox"
                            checked={
                              filteredEntries.length > 0 &&
                              filteredEntries.every((e) => selectedEntryIds.has(e.id))
                            }
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedEntryIds(new Set(filteredEntries.map((item) => item.id)));
                              } else {
                                setSelectedEntryIds(new Set());
                              }
                            }}
                            className="rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-0 cursor-pointer"
                          />
                        </th>
                        <th className="px-4 py-3">Registry ID</th>
                        <th className="px-4 py-3">Component ID & Name</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3">Version</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Owner</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-sans">
                      {filteredEntries.map((entry) => {
                        const isSelected = selectedEntry?.id === entry.id;
                        const isBatchChecked = selectedEntryIds.has(entry.id);
                        const RegIcon = getRegistryIcon(entry.registryId);

                        return (
                          <tr
                            key={entry.id}
                            onClick={() => setSelectedEntry(entry)}
                            className={`cursor-pointer transition-all ${
                              isBatchChecked
                                ? 'bg-indigo-950/30 text-indigo-100'
                                : isSelected
                                ? 'bg-indigo-600/15 font-semibold text-slate-100'
                                : 'hover:bg-slate-800/40 text-slate-300'
                            }`}
                          >
                            <td
                              className="px-3 py-3"
                              onClick={(e) => {
                                e.stopPropagation();
                                const newSet = new Set(selectedEntryIds);
                                if (newSet.has(entry.id)) {
                                  newSet.delete(entry.id);
                                } else {
                                  newSet.add(entry.id);
                                }
                                setSelectedEntryIds(newSet);
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isBatchChecked}
                                onChange={() => {}}
                                className="rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-0 cursor-pointer"
                              />
                            </td>

                            <td className="px-4 py-3 font-mono text-[11px] text-indigo-400 font-bold whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <RegIcon className="h-3.5 w-3.5 text-indigo-400" />
                                <span>{entry.registryId}</span>
                              </div>
                            </td>

                            <td className="px-4 py-3">
                              <div className="font-mono text-xs font-bold text-slate-100">
                                {entry.componentId}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate max-w-[200px]">
                                {entry.componentName || entry.name}
                              </div>
                            </td>

                            <td className="px-4 py-3 font-mono text-[10px] text-slate-300">
                              {entry.componentType}
                            </td>

                            <td className="px-4 py-3 font-mono text-[11px] text-indigo-300">
                              V{entry.version}
                            </td>

                            <td className="px-4 py-3">
                              <span
                                className={`rounded px-2 py-0.5 text-[10px] font-mono font-medium border ${
                                  entry.status === 'Active'
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                    : entry.status === 'Frozen'
                                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                    : 'bg-slate-800 text-slate-400 border-slate-700'
                                }`}
                              >
                                {entry.status}
                              </span>
                            </td>

                            <td className="px-4 py-3 text-[11px] text-slate-400 font-mono truncate max-w-[120px]">
                              {entry.owner}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Component Inspector Panel */}
            <div className="space-y-4">
              {selectedEntry ? (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-indigo-400 font-bold bg-indigo-500/10 px-2.5 py-1 rounded border border-indigo-500/20">
                        {selectedEntry.registryId}
                      </span>
                      <span className="font-mono text-xs text-slate-300 font-bold">
                        {selectedEntry.componentId}
                      </span>
                    </div>

                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-mono font-bold border ${
                        selectedEntry.status === 'Active'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}
                    >
                      {selectedEntry.status}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-slate-100">
                      {selectedEntry.componentName || selectedEntry.name}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Type: <strong className="text-slate-200">{selectedEntry.componentType}</strong> | Version: <strong className="text-indigo-400">V{selectedEntry.version}</strong>
                    </p>
                  </div>

                  {/* CMD-003 Component Metadata Fields */}
                  <div className="space-y-2 text-xs border-t border-b border-slate-800 py-3">
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-500">Parent Component ID:</span>
                      <span className="text-slate-200 font-bold">{selectedEntry.parentId || 'ROOT PLATFORM'}</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-500">Owner Identity:</span>
                      <span className="text-slate-200">{selectedEntry.owner}</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-500">Installation Date:</span>
                      <span className="text-slate-200">{selectedEntry.installationDate || selectedEntry.registeredAt}</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-500">Last Update:</span>
                      <span className="text-slate-200">{selectedEntry.lastUpdate || selectedEntry.registeredAt}</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-500">Navigation Category:</span>
                      <span className="text-indigo-300">{selectedEntry.navigationCategory || 'Core Navigation'}</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-500">Permission Scope:</span>
                      <span className="text-emerald-400">{selectedEntry.permissionProfile || 'PERM-FULL-GOVERNANCE'}</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-500">Health Diagnostics:</span>
                      <span className="text-emerald-400 font-bold">{selectedEntry.healthStatus || 'HEALTHY'}</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-500">Compatibility Matrix:</span>
                      <span className="text-emerald-400 font-bold">{selectedEntry.compatibilityStatus || 'COMPATIBLE'}</span>
                    </div>
                  </div>

                  {/* Dependencies List */}
                  <div className="space-y-1.5">
                    <span className="font-mono text-[10px] text-slate-400 uppercase font-bold block">
                      DEPENDENCY LIST ({selectedEntry.dependencyList?.length || 0})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedEntry.dependencyList && selectedEntry.dependencyList.length > 0 ? (
                        selectedEntry.dependencyList.map((dep) => (
                          <span
                            key={dep}
                            className="rounded bg-slate-950 px-2 py-0.5 text-[10px] font-mono text-indigo-400 border border-slate-800"
                          >
                            {dep}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-500 text-[11px]">No dependencies declared</span>
                      )}
                    </div>
                  </div>

                  {/* Component State Transition Buttons */}
                  <div className="pt-2 space-y-2">
                    <span className="font-mono text-[10px] text-slate-400 uppercase font-bold block">
                      COMPONENT LIFECYCLE CONTROLLER
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <button
                        onClick={() => handleStatusChange('Active')}
                        disabled={selectedEntry.status === 'Active'}
                        className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2 font-mono font-bold text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-40 transition-all"
                      >
                        Activate
                      </button>

                      <button
                        onClick={() => handleStatusChange('Frozen')}
                        disabled={selectedEntry.status === 'Frozen'}
                        className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2 font-mono font-bold text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 transition-all"
                      >
                        Freeze Component
                      </button>

                      <button
                        onClick={() => handleStatusChange('Disabled')}
                        disabled={selectedEntry.status === 'Disabled'}
                        className="rounded-lg border border-slate-800 bg-slate-950 p-2 font-mono text-slate-300 hover:bg-slate-800 disabled:opacity-40 transition-all"
                      >
                        Disable
                      </button>

                      <button
                        onClick={() => handleStatusChange('Deprecated')}
                        disabled={selectedEntry.status === 'Deprecated'}
                        className="rounded-lg border border-slate-800 bg-slate-950 p-2 font-mono text-slate-300 hover:bg-slate-800 disabled:opacity-40 transition-all"
                      >
                        Deprecate
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center text-slate-500 text-xs font-mono">
                  Select a component from the registry table to inspect properties and perform state transitions.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: 30 GLOBAL REGISTRIES MATRIX */}
      {activeTab === 'registries' && (
        <div className="space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="font-bold text-slate-100 text-base">30 Permanent Global Registries (REG-001 to REG-030)</h2>
            <p className="text-xs text-slate-400 mt-1">
              Every system component, module, dependency, route, backup, user, and API endpoint maps directly into one of the 30 global registries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {GLOBAL_REGISTRIES.map((reg) => {
              const Icon = getRegistryIcon(reg.code);
              const count = registryEntries.filter((e) => e.registryId === reg.code).length;

              return (
                <div
                  key={reg.code}
                  onClick={() => {
                    setSelectedRegistryCode(reg.code);
                    setActiveTab('entries');
                  }}
                  className="cursor-pointer rounded-2xl border border-slate-800 bg-slate-900/70 p-4 hover:border-indigo-500/50 hover:bg-slate-900 transition-all space-y-2 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 group-hover:scale-110 transition-transform">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="font-mono text-xs text-indigo-400 font-bold block">{reg.code}</span>
                        <h3 className="font-bold text-slate-100 text-xs">{reg.name}</h3>
                      </div>
                    </div>

                    <span className="rounded bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] text-indigo-300 font-bold border border-indigo-500/20">
                      {count} Items
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                    {reg.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: AUTOMATIC VALIDATION ENGINE */}
      {activeTab === 'validation' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-6">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] text-indigo-400 uppercase font-bold block">CMD-003 ENGINE VALIDATOR</span>
              <h2 className="font-bold text-slate-100 text-base">Automatic Registration & Dependency Engine</h2>
            </div>

            <span className="rounded bg-emerald-500/10 px-2.5 py-1 font-mono text-xs text-emerald-400 border border-emerald-500/20 font-bold">
              AUTOMATIC CHECK ACTIVE
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="space-y-4">
              <h3 className="font-bold text-slate-200 uppercase font-mono text-xs">
                MANDATORY VALIDATION PIPELINE STEPS
              </h3>

              <div className="space-y-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-1">
                  <div className="flex items-center justify-between font-mono font-bold text-indigo-400">
                    <span>1. Parent Component Existence Check</span>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Verifies target parent component exists in parent registry before mounting child.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-1">
                  <div className="flex items-center justify-between font-mono font-bold text-indigo-400">
                    <span>2. Required Component Dependencies</span>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Ensures all declared dependent component IDs are installed and active.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-1">
                  <div className="flex items-center justify-between font-mono font-bold text-indigo-400">
                    <span>3. Version Compatibility Check</span>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Verifies semantic version numbers against system compatibility matrix.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-1">
                  <div className="flex items-center justify-between font-mono font-bold text-indigo-400">
                    <span>4. Anti-Duplicate Registration Guard</span>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Guarantees zero duplicate component IDs across all 30 registries.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-1">
                  <div className="flex items-center justify-between font-mono font-bold text-indigo-400">
                    <span>5. Circular Dependency Check</span>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Scans graph to ensure no infinite circular dependency loops exist.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-slate-200 uppercase font-mono text-xs">
                INTERACTIVE VALIDATION SIMULATOR
              </h3>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
                <div>
                  <label className="block text-slate-400 font-mono text-[11px] mb-1">Target Component ID</label>
                  <input
                    type="text"
                    value={regForm.componentId}
                    onChange={(e) => setRegForm({ ...regForm, componentId: e.target.value })}
                    placeholder="e.g. MOD-011 or FEAT-NAV-02"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-mono text-[11px] mb-1">Parent Component ID</label>
                  <input
                    type="text"
                    value={regForm.parentId}
                    onChange={(e) => setRegForm({ ...regForm, parentId: e.target.value })}
                    placeholder="e.g. APP-001"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-mono text-[11px] mb-1">Dependencies (Comma Separated)</label>
                  <input
                    type="text"
                    value={regForm.dependenciesStr}
                    onChange={(e) => setRegForm({ ...regForm, dependenciesStr: e.target.value })}
                    placeholder="e.g. MOD-001, KM-001"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleTestValidation}
                  className="w-full rounded-lg bg-indigo-600 p-2 font-mono font-bold text-white hover:bg-indigo-500 transition-all"
                >
                  Run Validation Test Suite
                </button>

                {validationResult.tested && (
                  <div
                    className={`rounded-xl border p-3 space-y-2 text-xs font-mono ${
                      validationResult.valid
                        ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-300'
                        : 'border-red-500/30 bg-red-950/20 text-red-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold">
                      {validationResult.valid ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          <span>VALIDATION PASSED: Ready for auto-registration</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="h-4 w-4 text-red-400" />
                          <span>VALIDATION FAILED: Registration BLOCKED</span>
                        </>
                      )}
                    </div>

                    {validationResult.errors.length > 0 && (
                      <ul className="list-disc list-inside space-y-1 text-[11px]">
                        {validationResult.errors.map((err, i) => (
                          <li key={i}>{err}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: 6-LEVEL REGISTRY HIERARCHY */}
      {activeTab === 'hierarchy' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-6">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="font-bold text-slate-100 text-base">6-Level Registry Structural Hierarchy</h2>
            <p className="text-xs text-slate-400 mt-0.5">Every component holds a permanent unique ID mapped precisely across the 6 structural hierarchy levels.</p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col md:flex-row items-center gap-2 text-xs font-mono">
              <div className="flex-1 w-full rounded-xl border border-indigo-500/30 bg-indigo-950/30 p-3 text-center">
                <span className="text-[10px] text-indigo-400 block font-bold">LEVEL 1</span>
                <span className="font-bold text-slate-100">Platform</span>
              </div>
              <ChevronRight className="hidden md:block h-4 w-4 text-slate-600" />
              <div className="flex-1 w-full rounded-xl border border-blue-500/30 bg-blue-950/30 p-3 text-center">
                <span className="text-[10px] text-blue-400 block font-bold">LEVEL 2</span>
                <span className="font-bold text-slate-100">Application</span>
              </div>
              <ChevronRight className="hidden md:block h-4 w-4 text-slate-600" />
              <div className="flex-1 w-full rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-center">
                <span className="text-[10px] text-emerald-400 block font-bold">LEVEL 3</span>
                <span className="font-bold text-slate-100">Module</span>
              </div>
              <ChevronRight className="hidden md:block h-4 w-4 text-slate-600" />
              <div className="flex-1 w-full rounded-xl border border-amber-500/30 bg-amber-950/30 p-3 text-center">
                <span className="text-[10px] text-amber-400 block font-bold">LEVEL 4</span>
                <span className="font-bold text-slate-100">Sub-Module</span>
              </div>
              <ChevronRight className="hidden md:block h-4 w-4 text-slate-600" />
              <div className="flex-1 w-full rounded-xl border border-purple-500/30 bg-purple-950/30 p-3 text-center">
                <span className="text-[10px] text-purple-400 block font-bold">LEVEL 5</span>
                <span className="font-bold text-slate-100">Feature</span>
              </div>
              <ChevronRight className="hidden md:block h-4 w-4 text-slate-600" />
              <div className="flex-1 w-full rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-center">
                <span className="text-[10px] text-rose-400 block font-bold">LEVEL 6</span>
                <span className="font-bold text-slate-100">Function</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs text-slate-300 leading-relaxed">
              <p>
                Each level inherits governance rules, update constraints, and security policies from its parent node. Updates or upgrades on Level 3 (Module) automatically cascade compatibility checks down to Level 4 (Sub-Module), Level 5 (Feature), and Level 6 (Function).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: SINGLE SOURCE OF TRUTH RULES */}
      {activeTab === 'rules' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-6">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] text-indigo-400 uppercase font-bold">CMD-003 CORE SPECIFICATION</span>
              <h2 className="font-bold text-slate-100 text-base">Single Source of Truth Mandates</h2>
            </div>
            <span className="rounded bg-indigo-500/10 px-2.5 py-1 font-mono text-xs text-indigo-400 border border-indigo-500/20 font-bold">
              PERMANENT AUTHORITY
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
              <span className="font-bold text-indigo-400 font-mono text-xs block">1. ELIMINATE DUPLICATES</span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Prevents duplicate registrations and duplicate modules through hash verification and unique ID indexing across REG-001 to REG-030.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
              <span className="font-bold text-indigo-400 font-mono text-xs block">2. FULL DEPENDENCY TRACKING</span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Maintains multi-directional dependency graphs between applications, kernel modules, APIs, database drivers, and features.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
              <span className="font-bold text-indigo-400 font-mono text-xs block">3. VERSION & ROLLBACK LEDGER</span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Records complete immutable audit logs for every installation, update, hotpatch, upgrade, backup snapshot, and rollback.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
              <span className="font-bold text-indigo-400 font-mono text-xs block">4. DATABASE ABSTRACTION BINDING</span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Operates seamlessly across PostgreSQL, MySQL, MariaDB, SQLite, MSSQL, and Oracle Database via the Database Abstraction Layer.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* REGISTRATION MODAL */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="font-bold text-slate-100 text-sm font-mono">
                CMD-003 Component Registration Wizard
              </h2>
              <button
                onClick={() => setShowRegisterModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleExecuteRegistration} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-mono text-[10px] mb-1">Target Registry</label>
                  <select
                    value={regForm.registryId}
                    onChange={(e) => setRegForm({ ...regForm, registryId: e.target.value as RegistryCode })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono text-xs"
                  >
                    {GLOBAL_REGISTRIES.map((reg) => (
                      <option key={reg.code} value={reg.code}>
                        {reg.code} - {reg.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-mono text-[10px] mb-1">Component ID</label>
                  <input
                    type="text"
                    required
                    value={regForm.componentId}
                    onChange={(e) => setRegForm({ ...regForm, componentId: e.target.value })}
                    placeholder="e.g. MOD-011"
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-mono text-[10px] mb-1">Component Name</label>
                <input
                  type="text"
                  required
                  value={regForm.componentName}
                  onChange={(e) => setRegForm({ ...regForm, componentName: e.target.value })}
                  placeholder="e.g. Advanced Analytics Engine"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-mono text-[10px] mb-1">Component Type</label>
                  <select
                    value={regForm.componentType}
                    onChange={(e) => setRegForm({ ...regForm, componentType: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono text-xs"
                  >
                    <option value="Platform">Platform (Level 1)</option>
                    <option value="Application">Application (Level 2)</option>
                    <option value="Module">Module (Level 3)</option>
                    <option value="Sub-Module">Sub-Module (Level 4)</option>
                    <option value="Feature">Feature (Level 5)</option>
                    <option value="Function">Function (Level 6)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-mono text-[10px] mb-1">Parent Component ID</label>
                  <input
                    type="text"
                    value={regForm.parentId}
                    onChange={(e) => setRegForm({ ...regForm, parentId: e.target.value })}
                    placeholder="e.g. APP-001"
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-mono text-[10px] mb-1">Version</label>
                  <input
                    type="text"
                    required
                    value={regForm.version}
                    onChange={(e) => setRegForm({ ...regForm, version: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-mono text-[10px] mb-1">Owner Identity</label>
                  <input
                    type="text"
                    required
                    value={regForm.owner}
                    onChange={(e) => setRegForm({ ...regForm, owner: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-mono text-[10px] mb-1">Dependencies (Comma Separated IDs)</label>
                <input
                  type="text"
                  value={regForm.dependenciesStr}
                  onChange={(e) => setRegForm({ ...regForm, dependenciesStr: e.target.value })}
                  placeholder="MOD-001, KM-001"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono text-xs"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2 font-mono text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2 font-mono font-bold text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/30"
                >
                  Validate & Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
