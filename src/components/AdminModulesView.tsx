import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownUp,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Cpu,
  Database,
  Download,
  Eye,
  EyeOff,
  Flame,
  GitCommit,
  GitFork,
  History,
  Info,
  Layers,
  Lock,
  Maximize2,
  Minimize2,
  Package,
  Play,
  Plus,
  Power,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Smartphone,
  Snowflake,
  Terminal,
  User,
  Zap,
} from 'lucide-react';
import {
  AdminModule,
  AdminModuleId,
  LifecycleOperation,
  ModuleFeature,
  ModuleFunction,
  SubModuleItem,
} from '../types';

interface AdminModulesViewProps {
  adminModules: AdminModule[];
  onSubModuleAction: (
    moduleId: AdminModuleId,
    subId: string,
    action: LifecycleOperation | string,
    reason?: string
  ) => void;
}

export const AdminModulesView: React.FC<AdminModulesViewProps> = ({
  adminModules,
  onSubModuleAction,
}) => {
  const [activeTab, setActiveTab] = useState<'modules' | 'lifecycle' | 'startup' | 'governance'>('modules');
  const [selectedModuleId, setSelectedModuleId] = useState<AdminModuleId>('MOD-001');
  const [expandedSubIds, setExpandedSubIds] = useState<Record<string, boolean>>({});
  const [expandedFeatureIds, setExpandedFeatureIds] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [visibilityFilter, setVisibilityFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'id-asc' | 'id-desc' | 'name-asc' | 'name-desc' | 'subcount-desc' | 'status'>('id-asc');
  const [actionReason, setActionReason] = useState<string>('');
  const [actionModal, setActionModal] = useState<{
    subModule: SubModuleItem;
    action: LifecycleOperation;
  } | null>(null);

  // Startup sequence simulation state
  const [startupSimulating, setStartupSimulating] = useState<boolean>(false);
  const [startupActiveStep, setStartupActiveStep] = useState<number>(11);

  const activeModule = adminModules.find((m) => m.id === selectedModuleId) || adminModules[0];

  const toggleExpandSub = (subId: string) => {
    setExpandedSubIds((prev) => ({ ...prev, [subId]: !prev[subId] }));
  };

  const toggleExpandFeature = (ftId: string) => {
    setExpandedFeatureIds((prev) => ({ ...prev, [ftId]: !prev[ftId] }));
  };

  const handleExecuteAction = () => {
    if (!actionModal) return;
    onSubModuleAction(
      actionModal.subModule.parentModuleId,
      actionModal.subModule.id,
      actionModal.action,
      actionReason
    );
    setActionModal(null);
    setActionReason('');
  };

  const handleRunStartupSimulation = async () => {
    setStartupSimulating(true);
    setStartupActiveStep(0);
    for (let i = 1; i <= 11; i++) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      setStartupActiveStep(i);
    }
    setStartupSimulating(false);
  };

  const lifecycleOps: Array<{
    id: LifecycleOperation;
    label: string;
    description: string;
    color: string;
    icon: any;
  }> = [
    { id: 'install', label: 'Install', description: 'Register and mount fresh component instance into Global Registry', color: 'emerald', icon: Download },
    { id: 'update', label: 'Update', description: 'Apply non-breaking hotfix or minor patch release', color: 'blue', icon: RefreshCw },
    { id: 'upgrade', label: 'Upgrade', description: 'Elevate component to next major architectural version', color: 'indigo', icon: ArrowUpRight },
    { id: 'replace', label: 'Replace', description: 'Hot-swap component with new clean binary implementation', color: 'purple', icon: RotateCcw },
    { id: 'expand', label: 'Expand', description: 'Provision additional sub-features and function capabilities', color: 'teal', icon: Plus },
    { id: 'reduce', label: 'Reduce', description: 'Trim unused feature functions down to minimal secure execution', color: 'amber', icon: Minimize2 },
    { id: 'hide', label: 'Hide', description: 'Conceal component from user interfaces while preserving data', color: 'slate', icon: EyeOff },
    { id: 'unhide', label: 'Unhide', description: 'Restore component visibility in active navigation trees', color: 'sky', icon: Eye },
    { id: 'freeze', label: 'Freeze', description: 'Halt all component execution & lock state (Zero side-effects)', color: 'cyan', icon: Snowflake },
    { id: 'restore', label: 'Restore', description: 'Unfreeze and restore execution flow to fully active status', color: 'emerald', icon: Flame },
    { id: 'rollback', label: 'Rollback', description: 'Revert component state and version to previous verified snapshot', color: 'rose', icon: History },
  ];

  const startupSteps = [
    { step: 1, name: 'Platform Installed', detail: 'M2-Master V2.0.0 foundation binary & schemas initialized in Cloud container', category: 'Deployment' },
    { step: 2, name: 'Launcher Starts', detail: 'Launcher Console initializes step sequence execution', category: 'Bootloader' },
    { step: 3, name: 'Core Kernel Loads', detail: 'Core Kernel boots 14 core modules without external dependencies', category: 'Kernel' },
    { step: 4, name: 'Global Registry Engine Loads', detail: 'Global Registry Engine activates REG-001 through REG-030', category: 'Registry' },
    { step: 5, name: 'Administration Platform Loads', detail: 'Administration Platform becomes the active control center', category: 'Admin Platform' },
    { step: 6, name: 'Browser Opens', detail: 'Secure HTTP/2 ingress tunnel connects preview on Port 3000', category: 'Ingress' },
    { step: 7, name: 'Owner Login', detail: 'Owner Super Admin (mm.yongcoder@gmail.com) passes 2FA validation', category: 'Authentication' },
    { step: 8, name: 'Administration Modules Display', detail: 'MOD-001 through MOD-010 render on dashboard with full control', category: 'Control Surface' },
    { step: 9, name: 'Owner Creates or Restores App', detail: 'Owner initiates target application workspace or restores snapshot', category: 'Application Creation' },
    { step: 10, name: 'Selected App Registers', detail: 'Application components auto-register in REG-001 Global Application Registry', category: 'Auto Registration' },
    { step: 11, name: 'App Modules Appear Automatically', detail: 'Application UI, navigation tabs & background services load seamlessly', category: 'Operational State' },
  ];

  const totalSubModulesCount = (adminModules || []).reduce((acc, m) => acc + (m.subModules?.length || 0), 0);

  return (
    <div className="space-y-4 pb-4">
      {/* Main Header */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 p-4 sm:p-5 shadow-2xl space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs text-blue-400 font-extrabold tracking-wider bg-blue-500/10 px-2.5 py-1 rounded-md border border-blue-500/20">
                ADMIN ARCHITECTURE
              </span>
              <span className="rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" /> Permanent Administration Platform V2.0.0
              </span>
              <span className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-mono text-slate-300 border border-slate-800 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-blue-400" /> Owner Super Admin: mm.yongcoder@gmail.com
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-100 mt-2 tracking-tight">
              Administration Platform Control Center
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={handleRunStartupSimulation}
              disabled={startupSimulating}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500 transition-all disabled:opacity-50"
            >
              <Play className={`h-4 w-4 ${startupSimulating ? 'animate-spin' : ''}`} />
              <span>Simulate Startup Sequence</span>
            </button>
          </div>
        </div>

        {/* View Selection Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1">
          <button
            onClick={() => setActiveTab('modules')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'modules'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 ring-1 ring-blue-400/40'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Boxes className="h-4 w-4" />
            <span>Modules Hierarchy (MOD 1-10)</span>
            <span className="rounded bg-blue-900/60 px-1.5 py-0.5 text-[10px] font-mono text-blue-200">10 MODs</span>
          </button>

          <button
            onClick={() => setActiveTab('lifecycle')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'lifecycle'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 ring-1 ring-blue-400/40'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <GitFork className="h-4 w-4 text-emerald-400" />
            <span>11 Lifecycle Operations Hub</span>
            <span className="rounded bg-emerald-900/60 px-1.5 py-0.5 text-[10px] font-mono text-emerald-200">11 Commands</span>
          </button>

          <button
            onClick={() => setActiveTab('startup')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'startup'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 ring-1 ring-blue-400/40'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Terminal className="h-4 w-4 text-amber-400" />
            <span>Startup Behaviour Sequence</span>
            <span className="rounded bg-amber-900/60 px-1.5 py-0.5 text-[10px] font-mono text-amber-200">11 Steps</span>
          </button>

          <button
            onClick={() => setActiveTab('governance')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'governance'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 ring-1 ring-blue-400/40'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Shield className="h-4 w-4 text-cyan-400" />
            <span>Owner & Isolation Governance</span>
            <span className="rounded bg-cyan-900/60 px-1.5 py-0.5 text-[10px] font-mono text-cyan-200">Owner Policy</span>
          </button>
        </div>
      </div>

      {/* TAB 1: MODULES & SUB-MODULES & FEATURES & FUNCTIONS HIERARCHY */}
      {activeTab === 'modules' && (
        <div className="space-y-6">
          {/* Module Switcher Buttons (MOD-001 through MOD-010) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800/80">
            {adminModules.map((mod) => {
              const isActive = mod.id === selectedModuleId;
              return (
                <button
                  key={mod.id}
                  onClick={() => setSelectedModuleId(mod.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-xs font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 ring-1 ring-blue-400/40 scale-[1.02]'
                      : 'bg-slate-900/90 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  <span className="font-mono text-[10px] font-extrabold opacity-80">{mod.id}</span>
                  <span>{mod.name}</span>
                  <span className="rounded-full bg-slate-950/60 px-2 py-0.5 text-[10px] font-mono text-slate-300 border border-slate-800">
                    {mod.subModules?.length || 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Module Detailed Header */}
          {activeModule && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4 shadow-xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-lg font-black text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-xl border border-blue-500/20">
                    {activeModule.id}
                  </span>
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-100">{activeModule.name} Module</h2>
                  </div>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs">
                  <div className="text-right">
                    <span className="text-slate-500 block text-[10px]">STATUS</span>
                    <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                      {activeModule.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Module Metadata Metrics Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs pt-1">
                <div className="rounded-xl bg-slate-950/70 p-3 border border-slate-800">
                  <span className="text-slate-500 block text-[10px] font-mono uppercase">SUB-MODULES</span>
                  <span className="font-black text-slate-100 text-base">{activeModule?.subModules?.length || 0} Active</span>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-3 border border-slate-800">
                  <span className="text-slate-500 block text-[10px] font-mono uppercase">REGISTRY RECORD</span>
                  <span className="font-bold text-blue-400 text-xs font-mono">{activeModule.registryRecordId}</span>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-3 border border-slate-800">
                  <span className="text-slate-500 block text-[10px] font-mono uppercase">PERMISSION PROFILE</span>
                  <span className="font-bold text-emerald-400 text-xs font-mono">{activeModule.permissionProfile}</span>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-3 border border-slate-800">
                  <span className="text-slate-500 block text-[10px] font-mono uppercase">SIDE-EFFECT RULE</span>
                  <span className="font-bold text-emerald-400 text-xs">Zero Side-Effects</span>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-3 border border-slate-800 col-span-2 sm:col-span-1">
                  <span className="text-slate-500 block text-[10px] font-mono uppercase">SUPER ADMIN OVERRIDE</span>
                  <span className="font-bold text-blue-400 text-xs">Owner Exclusive</span>
                </div>
              </div>

              {/* Multi-Facet Filter & Sort Bar for Sub-modules & Modules */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2">
                <div className="relative col-span-1 sm:col-span-2 lg:col-span-1">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder={`Search in ${activeModule.name}...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Status Filter */}
                <div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="ALL">Status: All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Installed">Installed</option>
                    <option value="Frozen">Frozen (Locked)</option>
                    <option value="Hidden">Hidden</option>
                    <option value="Disabled">Disabled</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>

                {/* Visibility Level Filter */}
                <div>
                  <select
                    value={visibilityFilter}
                    onChange={(e) => setVisibilityFilter(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="ALL">Visibility: All Levels</option>
                    <option value="Level 0">Level 0 (Hidden Core)</option>
                    <option value="Level 1">Level 1 (Admin Platform)</option>
                    <option value="Level 2">Level 2 (Business Modules)</option>
                    <option value="Level 3">Level 3 (End User)</option>
                  </select>
                </div>

                {/* Sort Order */}
                <div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="id-asc">Sort: Sub-Module ID (Asc)</option>
                    <option value="id-desc">Sort: Sub-Module ID (Desc)</option>
                    <option value="name-asc">Sort: Name (A-Z)</option>
                    <option value="name-desc">Sort: Name (Z-A)</option>
                    <option value="subcount-desc">Sort: Features Count</option>
                    <option value="status">Sort: By Status</option>
                  </select>
                </div>
              </div>

              {(searchQuery || statusFilter !== 'ALL' || visibilityFilter !== 'ALL') && (
                <div className="flex items-center justify-between pt-1 font-mono text-[11px] text-blue-400">
                  <span>Filtered view active</span>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('ALL');
                      setVisibilityFilter('ALL');
                      setSortBy('id-asc');
                    }}
                    className="text-slate-400 hover:text-slate-200 underline cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Sub-Modules Accordion List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Boxes className="h-4 w-4 text-blue-400" />
                <span>
                  Filtered Sub-Modules (
                  {
                    (activeModule?.subModules || [])
                      .filter((sub) => {
                        const matchesSearch = searchQuery
                          ? sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            sub.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            sub.id.toLowerCase().includes(searchQuery.toLowerCase())
                          : true;
                        const matchesStatus = statusFilter === 'ALL' ? true : sub.status === statusFilter;
                        const matchesVisibility =
                          visibilityFilter === 'ALL'
                            ? true
                            : visibilityFilter === 'Level 0'
                            ? sub.visibilityLevel === 0
                            : visibilityFilter === 'Level 1'
                            ? sub.visibilityLevel === 1
                            : visibilityFilter === 'Level 2'
                            ? sub.visibilityLevel === 2
                            : sub.visibilityLevel === 3;
                        return matchesSearch && matchesStatus && matchesVisibility;
                      }).length
                  }{' '}
                  of {activeModule?.subModules?.length || 0})
                </span>
              </h3>
              <span className="text-[11px] text-slate-400 font-mono">
                Hierarchy Level 2: Sub-Module -&gt; Level 3: Feature -&gt; Level 4: Function
              </span>
            </div>

            <div className="space-y-3">
              {(activeModule?.subModules || [])
                .filter((sub) => {
                  const matchesSearch = searchQuery
                    ? sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      sub.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      sub.id.toLowerCase().includes(searchQuery.toLowerCase())
                    : true;
                  const matchesStatus = statusFilter === 'ALL' ? true : sub.status === statusFilter;
                  const matchesVisibility =
                    visibilityFilter === 'ALL'
                      ? true
                      : visibilityFilter === 'Level 0'
                      ? sub.visibilityLevel === 0
                      : visibilityFilter === 'Level 1'
                      ? sub.visibilityLevel === 1
                      : visibilityFilter === 'Level 2'
                      ? sub.visibilityLevel === 2
                      : sub.visibilityLevel === 3;
                  return matchesSearch && matchesStatus && matchesVisibility;
                })
                .sort((a, b) => {
                  if (sortBy === 'id-asc') return a.id.localeCompare(b.id);
                  if (sortBy === 'id-desc') return b.id.localeCompare(a.id);
                  if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
                  if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
                  if (sortBy === 'subcount-desc') return (b?.features?.length || 0) - (a?.features?.length || 0);
                  if (sortBy === 'status') return a.status.localeCompare(b.status);
                  return 0;
                })
                .map((sub) => {
                  const isExpanded = expandedSubIds[sub.id];
                  const isFrozen = sub.status === 'Frozen';
                  const isHidden = sub.status === 'Hidden';

                  return (
                    <div
                      key={sub.id}
                      className={`rounded-2xl border transition-all shadow-md ${
                        isFrozen
                          ? 'border-cyan-500/40 bg-cyan-950/20'
                          : isHidden
                          ? 'border-slate-800/60 bg-slate-950/40 opacity-70'
                          : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                      }`}
                    >
                      {/* Sub-Module Card Header */}
                      <div className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => toggleExpandSub(sub.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800/80 mt-0.5 transition-colors"
                          >
                            {isExpanded ? <ChevronDown className="h-4 w-4 text-blue-400" /> : <ChevronRight className="h-4 w-4" />}
                          </button>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-slate-100 text-sm">{sub.name}</span>
                            </div>
                          </div>
                        </div>

                        {/* Status Badges & Quick Command Buttons */}
                        <div className="flex items-center gap-2 shrink-0 flex-wrap">
                          <span
                            className={`rounded-md px-2.5 py-1 text-[11px] font-mono font-bold border ${
                              isFrozen
                                ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                                : isHidden
                                ? 'bg-slate-800 text-slate-400 border-slate-700'
                                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            }`}
                          >
                            {sub.status}
                          </span>

                          {/* Quick Operations Controls */}
                          <div className="flex items-center gap-1 border-l border-slate-800/80 pl-2">
                            {isFrozen ? (
                              <button
                                onClick={() => setActionModal({ subModule: sub, action: 'restore' })}
                                className="flex items-center gap-1 rounded-lg bg-emerald-600/20 px-2.5 py-1.5 text-xs font-semibold text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600/30 transition-all"
                                title="Restore Execution"
                              >
                                <Flame className="h-3.5 w-3.5" /> Restore
                              </button>
                            ) : (
                              <button
                                onClick={() => setActionModal({ subModule: sub, action: 'freeze' })}
                                className="flex items-center gap-1 rounded-lg bg-cyan-600/20 px-2.5 py-1.5 text-xs font-semibold text-cyan-300 border border-cyan-500/30 hover:bg-cyan-600/30 transition-all"
                                title="Freeze Execution"
                              >
                                <Snowflake className="h-3.5 w-3.5" /> Freeze
                              </button>
                            )}

                            <button
                              onClick={() => setActionModal({ subModule: sub, action: 'update' })}
                              className="flex items-center gap-1 rounded-lg bg-blue-600/20 px-2.5 py-1.5 text-xs font-semibold text-blue-300 border border-blue-500/30 hover:bg-blue-600/30 transition-all"
                              title="Update Sub-Module"
                            >
                              <RefreshCw className="h-3.5 w-3.5" /> Update
                            </button>

                            <button
                              onClick={() => setActionModal({ subModule: sub, action: 'rollback' })}
                              className="flex items-center gap-1 rounded-lg bg-amber-600/20 px-2.5 py-1.5 text-xs font-semibold text-amber-300 border border-amber-500/30 hover:bg-amber-600/30 transition-all"
                              title="Rollback Sub-Module"
                            >
                              <RotateCcw className="h-3.5 w-3.5" /> Rollback
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Expanded Hierarchical Sub-Tree (Features & Functions + Metadata) */}
                      {isExpanded && (
                        <div className="border-t border-slate-800 bg-slate-950/80 p-5 space-y-5 rounded-b-2xl text-xs">
                          {/* Sub-Module Metadata Detail Panel */}
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-900/90 p-3.5 rounded-xl border border-slate-800">
                            <div>
                              <span className="text-[10px] font-mono text-slate-500 uppercase">REGISTRY ENTRY ID</span>
                              <div className="font-mono font-bold text-blue-400 mt-0.5">{sub.registryRecordId}</div>
                            </div>
                            <div>
                              <span className="text-[10px] font-mono text-slate-500 uppercase">PERMISSION PROFILE</span>
                              <div className="font-mono font-bold text-emerald-400 mt-0.5">{sub.permissionProfile}</div>
                            </div>
                            <div>
                              <span className="text-[10px] font-mono text-slate-500 uppercase">DEPENDENCY LIST</span>
                              <div className="font-mono text-slate-300 mt-0.5 flex items-center gap-1">
                                {sub.dependencyList && sub.dependencyList.length > 0 ? (
                                  sub.dependencyList.map((d) => (
                                    <span key={d} className="bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 text-[10px]">
                                      {d}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-slate-500">None (Isolated)</span>
                                )}
                              </div>
                            </div>
                            <div>
                              <span className="text-[10px] font-mono text-slate-500 uppercase">LAST GOVERNANCE AUDIT</span>
                              <div className="font-mono text-slate-300 mt-0.5 text-[11px]">
                                {sub.lastAction || 'Mounted and Validated'}
                              </div>
                            </div>
                          </div>

                          {/* Level 3: Features Tree */}
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="font-bold text-slate-200 text-xs flex items-center gap-2">
                                <GitBranchIcon className="h-4 w-4 text-emerald-400" />
                                <span>Nested Features ({sub.features ? sub.features.length : 0})</span>
                              </h4>
                              <span className="text-[10px] font-mono text-slate-500">Level 3 Components</span>
                            </div>

                            {sub.features && sub.features.length > 0 ? (
                              <div className="space-y-2 pl-2 border-l-2 border-slate-800">
                                {sub.features.map((feature) => {
                                  const isFtExpanded = expandedFeatureIds[feature.id];
                                  return (
                                    <div
                                      key={feature.id}
                                      className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 space-y-3"
                                    >
                                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div className="flex items-center gap-2.5">
                                          <button
                                            onClick={() => toggleExpandFeature(feature.id)}
                                            className="rounded p-1 text-slate-400 hover:text-white hover:bg-slate-800"
                                          >
                                            {isFtExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                                          </button>
                                          <div>
                                            <div className="flex items-center gap-2">
                                              <span className="font-semibold text-slate-100 text-xs">{feature.name}</span>
                                            </div>
                                          </div>
                                        </div>

                                        <div className="flex items-center gap-2 text-xs font-mono">
                                          <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 text-[10px]">
                                            {feature.status}
                                          </span>
                                        </div>
                                      </div>

                                      {/* Level 4: Functions Tree */}
                                      {isFtExpanded && (
                                        <div className="pt-2 border-t border-slate-800/80 space-y-2 pl-4 border-l-2 border-emerald-500/30">
                                          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                                            <span>Nested Functions ({feature.functions ? feature.functions.length : 0})</span>
                                            <span>Level 4 Components (Atomic)</span>
                                          </div>

                                          {feature.functions && feature.functions.length > 0 ? (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                              {feature.functions.map((fn) => (
                                                <div
                                                  key={fn.id}
                                                  className="rounded-lg bg-slate-950 p-2.5 border border-slate-800 flex items-start justify-between gap-2"
                                                >
                                                  <div>
                                                    <div className="flex items-center gap-2">
                                                      <span className="font-mono text-[10px] font-bold text-amber-400">
                                                        {fn.id}
                                                      </span>
                                                      <span className="font-semibold text-slate-200 text-[11px]">{fn.name}</span>
                                                    </div>
                                                    <p className="text-[10px] text-slate-400 mt-0.5">{fn.description}</p>
                                                    <div className="flex items-center gap-2 mt-1.5 text-[9px] font-mono text-slate-500">
                                                      <span>Code: {fn.code}</span>
                                                      <span>•</span>
                                                      <span>Perm: {fn.permissionProfile}</span>
                                                      {fn.isZeroSideEffect && (
                                                        <>
                                                          <span>•</span>
                                                          <span className="text-emerald-400 font-bold">Zero Side-Effect</span>
                                                        </>
                                                      )}
                                                    </div>
                                                  </div>

                                                  <span className="bg-blue-500/10 text-blue-300 px-1.5 py-0.5 rounded border border-blue-500/20 text-[9px] font-mono font-bold shrink-0">
                                                    V{fn.version}
                                                  </span>
                                                </div>
                                              ))}
                                            </div>
                                          ) : (
                                            <div className="text-[11px] text-slate-500 italic p-2 bg-slate-950 rounded border border-slate-800">
                                              No nested functions configured for this feature.
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="text-xs text-slate-500 italic p-3 bg-slate-900/40 rounded-xl border border-slate-800">
                                No nested features defined for this sub-module.
                              </div>
                            )}
                          </div>

                          {/* Update & Rollback History Logs */}
                          {sub.updateHistory && sub.updateHistory.length > 0 && (
                            <div className="space-y-2 pt-2 border-t border-slate-800">
                              <span className="text-[10px] font-mono text-slate-400 font-bold uppercase flex items-center gap-1.5">
                                <History className="h-3.5 w-3.5 text-blue-400" /> Update & Audit Log
                              </span>
                              <div className="space-y-1">
                                {sub.updateHistory.map((item) => (
                                  <div key={item.id} className="flex items-center justify-between bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800/80 text-[11px] font-mono">
                                    <div className="flex items-center gap-2">
                                      <span className="text-blue-400 font-bold">V{item.version}</span>
                                      <span className="text-slate-300">{item.summary}</span>
                                    </div>
                                    <div className="text-slate-500 text-[10px]">
                                      {item.timestamp} | {item.author}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 11 LIFECYCLE OPERATIONS HUB */}
      {activeTab === 'lifecycle' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-3">
            <h2 className="text-lg font-extrabold text-slate-100 flex items-center gap-2">
              <GitFork className="h-5 w-5 text-emerald-400" />
              <span>Lifecycle Operations Control Console</span>
            </h2>
            <p className="text-xs text-slate-400">
              Every Administration Module and Sub-Module supports <strong>11 Lifecycle Operations</strong>. All operations are validated and recorded by the Global Registry Engine to guarantee zero unauthorized side-effects across the ecosystem.
            </p>

            {/* Grid of 11 Operations */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
              {lifecycleOps.map((op) => {
                const Icon = op.icon;
                return (
                  <div key={op.id} className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-slate-900 text-blue-400 border border-slate-800">
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="font-extrabold text-slate-100 text-sm">{op.label}</span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-500 uppercase bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                        {op.id}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{op.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Target Component Selector for Lifecycle Command Execution */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-200">
              Execute Lifecycle Command on Any Sub-Module
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1 uppercase font-bold">
                  1. Select Module
                </label>
                <select
                  value={selectedModuleId}
                  onChange={(e) => setSelectedModuleId(e.target.value as AdminModuleId)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                >
                  {adminModules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.id} - {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="block text-[10px] font-mono text-slate-400 mb-1 uppercase font-bold">
                  2. Choose Sub-Module Target ({activeModule?.subModules?.length || 0} Available)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                  {(activeModule?.subModules || []).map((sub) => (
                    <div
                      key={sub.id}
                      className="rounded-lg bg-slate-950 p-2.5 border border-slate-800 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-slate-200 text-xs">{sub.name}</div>
                        <div className="font-mono text-[10px] text-slate-500">{sub.id} ({sub.code})</div>
                      </div>

                      {/* Dropdown for triggering all 11 operations */}
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            setActionModal({
                              subModule: sub,
                              action: e.target.value as LifecycleOperation,
                            });
                            e.target.value = '';
                          }
                        }}
                        defaultValue=""
                        className="rounded-md border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] font-semibold text-blue-400 focus:outline-none font-mono"
                      >
                        <option value="" disabled>
                          Command...
                        </option>
                        {lifecycleOps.map((op) => (
                          <option key={op.id} value={op.id}>
                            {op.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STARTUP BEHAVIOUR SEQUENCE SIMULATOR */}
      {activeTab === 'startup' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-100 flex items-center gap-2">
                  <Terminal className="h-5 w-5 text-amber-400" />
                  <span>Startup Behaviour Sequence</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Immediately after installing or restoring the M2-Master Platform, <strong>ONLY the Administration Platform</strong> shall be available until applications or additional modules are installed.
                </p>
              </div>

              <button
                onClick={handleRunStartupSimulation}
                disabled={startupSimulating}
                className="flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
              >
                <Play className={`h-4 w-4 ${startupSimulating ? 'animate-spin' : ''}`} />
                <span>Run 11-Step Boot Sequence</span>
              </button>
            </div>

            {/* Step Sequence Timeline */}
            <div className="space-y-2.5">
              {startupSteps.map((s) => {
                const isPassed = s.step <= startupActiveStep;
                const isCurrent = s.step === startupActiveStep && startupSimulating;

                return (
                  <div
                    key={s.step}
                    className={`rounded-xl border p-3.5 transition-all flex items-center justify-between gap-4 ${
                      isCurrent
                        ? 'border-amber-500/50 bg-amber-950/30 ring-1 ring-amber-500/30'
                        : isPassed
                        ? 'border-slate-800 bg-slate-950'
                        : 'border-slate-800/40 bg-slate-950/30 opacity-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                          isPassed
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-slate-900 text-slate-500 border border-slate-800'
                        }`}
                      >
                        {isPassed ? <CheckCircle2 className="h-4 w-4" /> : s.step}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-100 text-xs">{s.name}</span>
                          <span className="font-mono text-[9px] bg-slate-900 px-2 py-0.5 rounded text-slate-400 border border-slate-800">
                            {s.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">{s.detail}</p>
                      </div>
                    </div>

                    <span
                      className={`font-mono text-[10px] font-bold px-2.5 py-1 rounded-md border ${
                        isPassed
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-slate-900 text-slate-500 border border-slate-800'
                      }`}
                    >
                      {isPassed ? 'VERIFIED' : 'PENDING'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: OWNER & ISOLATION GOVERNANCE */}
      {activeTab === 'governance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Owner Super Admin Policy Card */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-3">
              <div className="flex items-center gap-2 text-blue-400 font-bold text-sm">
                <Shield className="h-5 w-5" />
                <h3>Owner Super Admin Exclusive Control</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                The Administration Platform is accessible <strong>ONLY</strong> to the Owner Super Admin (<code>mm.yongcoder@gmail.com</code>).
              </p>
              <div className="rounded-xl bg-slate-950 p-3 border border-slate-800 text-xs text-slate-400 space-y-1 font-mono">
                <div>AUTHENTICATION MODE: Multi-Factor OAuth2 + HW Token</div>
                <div>SUPER ADMIN OVERRIDE: Active</div>
                <div>TENANT BOUNDARY: Isolated from client apps</div>
              </div>
            </div>

            {/* Application Isolation Policy Card */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <ShieldCheck className="h-5 w-5" />
                <h3>Application Independence Governance</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Applications created using M2-Master implement their own user, organization, branch, and tenant management independently without interfering with the Administration Platform.
              </p>
              <div className="rounded-xl bg-slate-950 p-3 border border-slate-800 text-xs text-slate-400 space-y-1 font-mono">
                <div>CLIENT USER SCHEMA: Self-Contained</div>
                <div>BRANCH/TENANT AUDIT: Managed per Application</div>
                <div>SIDE-EFFECT ISOLATION: 100% Enforced</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lifecycle Command Confirmation Modal */}
      {actionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <Shield className="h-5 w-5 text-blue-400" />
                <h3 className="font-extrabold text-slate-100 text-sm">
                  Lifecycle Action: {actionModal.action.toUpperCase()}
                </h3>
              </div>
              <span className="font-mono text-xs text-blue-400 font-bold bg-blue-500/10 px-2.5 py-1 rounded border border-blue-500/20">
                REG-001 Verified
              </span>
            </div>

            <div className="text-xs text-slate-300 space-y-3">
              <p className="leading-relaxed">
                You are issuing a <strong className="text-blue-400 font-mono uppercase">{actionModal.action}</strong> command on submodule <strong className="text-white">{actionModal.subModule.name}</strong> (<code>{actionModal.subModule.id}</code>).
              </p>

              <div className="rounded-xl bg-slate-950 p-3 border border-slate-800 font-mono text-[11px] space-y-1 text-slate-400">
                <div>Target Permanent ID: {actionModal.subModule.permanentId}</div>
                <div>Parent Module ID: {actionModal.subModule.parentModuleId}</div>
                <div>Current Version: V{actionModal.subModule.version}</div>
                <div>Governance Guarantee: Zero Side-Effect Isolation</div>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1 uppercase font-bold">
                  Audit Reason / Executive Justification
                </label>
                <input
                  type="text"
                  placeholder="e.g. Authorized feature expansion per platform governance..."
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setActionModal(null)}
                className="rounded-xl border border-slate-800 bg-slate-800/80 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteAction}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition-all"
              >
                Confirm & Execute Lifecycle Command
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper SVG Icon for Branching Features
const GitBranchIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 3v12m0 0a3 3 0 103 3H6m0-3a3 3 0 013-3h6a3 3 0 013 3 3 3 0 100-6 3 3 0 00-3 3" />
  </svg>
);
