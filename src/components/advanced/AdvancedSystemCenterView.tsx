// src/components/advanced/AdvancedSystemCenterView.tsx
// M2 ADVANCED & SYSTEM — UNIVERSAL SYSTEM INVENTORY & GOVERNANCE EXPLORER
// Specification: CMD 8 — System Advanced Settings Complete Upgrade

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  X,
  SlidersHorizontal,
  LayoutGrid,
  Terminal,
  Activity,
  Layers,
  ArrowLeft,
  RotateCcw,
  ShieldCheck,
  Cpu,
  Boxes,
  Zap,
  FolderTree,
  Filter,
  Code,
  Shield,
  Server,
  Network,
  GitBranch,
  Settings,
  CheckCircle2,
} from 'lucide-react';
import {
  SystemHealthMetrics,
  DatabaseConfig,
  LauncherStep,
  AdminModule,
  RegistryEntry,
} from '../../types';
import { m2SystemDiscoveryService } from '../../services/m2SystemDiscoveryService';
import {
  SystemExplorerObject,
  SystemExplorerCategory,
  ComponentRegistrationStatus,
  UniversalGovernanceSectionId,
} from '../../types/m2SystemExplorerTypes';
import { SystemExplorerCard } from './SystemExplorerCard';
import { SystemExplorerDetailModal } from './SystemExplorerDetailModal';
import {
  UniversalGovernanceSections,
  GOVERNANCE_SECTION_CATALOG,
} from './UniversalGovernanceSections';

// Deep Interactive Tabs (preserves 100% existing deep management tools)
import { ArchitectureKernelTab } from './ArchitectureKernelTab';
import { ModuleRegistryTab } from './ModuleRegistryTab';
import { FeatureCapabilityRegistryTab } from './FeatureCapabilityRegistryTab';
import { ConfigurationStorageTab } from './ConfigurationStorageTab';
import { SyncBackupUpdatesTab } from './SyncBackupUpdatesTab';
import { SecurityCveTab } from './SecurityCveTab';
import { DiagnosticsTelemetryTab } from './DiagnosticsTelemetryTab';
import { ExperimentalFlagsTab } from './ExperimentalFlagsTab';
import { ModuleTechnicalWorkflowsTab } from './ModuleTechnicalWorkflowsTab';
import { VisibilityGovernanceTab } from './VisibilityGovernanceTab';
import { M2DeveloperAgentEngineView } from '../developer/M2DeveloperAgentEngineView';
import { AutonomousGovernanceCenterPanel } from './AutonomousGovernanceCenterPanel';

export type AdvancedSectionTab =
  | 'architecture'
  | 'system-info'
  | 'modules'
  | 'module-info'
  | 'features'
  | 'developer-info'
  | 'diagnostics'
  | 'experimental'
  | 'advanced-settings'
  | 'configuration'
  | 'storage'
  | 'sync-backup'
  | 'security-cve'
  | 'telemetry'
  | 'registry-architecture'
  | 'technical-workflows'
  | 'visibility-governance';

interface AdvancedSystemCenterViewProps {
  metrics?: SystemHealthMetrics;
  databaseConfigs?: DatabaseConfig[];
  launcherSteps?: LauncherStep[];
  adminModules?: AdminModule[];
  registryEntries?: RegistryEntry[];
  setActiveTab?: (tab: string) => void;
  onNavigateToTab?: (tab: string) => void;
  onCloseModal?: () => void;
  initialSection?: AdvancedSectionTab;
}

const CATEGORIES: SystemExplorerCategory[] = [
  'All',
  'Modules',
  'Capabilities',
  'Functions',
  'Rules & Policies',
  'Core Services',
  'Integrations',
  'Workflows',
  'Configuration',
  'Registries',
  'Architecture',
  'Security',
  'Diagnostics',
  'Other',
];

const DEFAULT_SYSTEM_METRICS: SystemHealthMetrics = {
  kernelVersion: '2.4.0-AURORA-PROD',
  cpuUsagePct: 12.4,
  memoryUsageMb: 2048,
  totalMemoryMb: 8192,
  activeApiServices: 18,
  activeDatabaseConnections: 6,
  registryCount: 24,
  uptimeSeconds: 86400,
  lastBackupAt: new Date().toISOString(),
  status: 'OPERATIONAL',
};

export const AdvancedSystemCenterView: React.FC<AdvancedSystemCenterViewProps> = ({
  metrics = DEFAULT_SYSTEM_METRICS,
  databaseConfigs = [],
  launcherSteps = [],
  adminModules = [],
  registryEntries = [],
  setActiveTab,
  onNavigateToTab,
  onCloseModal,
  initialSection = 'architecture',
}) => {
  const navigate = onNavigateToTab || setActiveTab || (() => {});

  // System objects dynamically discovered from single authoritative source of truth
  const [allObjects, setAllObjects] = useState<SystemExplorerObject[]>(() =>
    m2SystemDiscoveryService.getAllSystemExplorerObjects()
  );
  const [systemStats, setSystemStats] = useState(() =>
    m2SystemDiscoveryService.getSystemStatistics()
  );

  // Search and Primary Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SystemExplorerCategory>('All');

  // Secondary Filter state (Registration Status, Operational Status, Parent Filter)
  const [selectedRegStatus, setSelectedRegStatus] = useState<string>('All');
  const [selectedParent, setSelectedParent] = useState<string>('All');
  const [showSecondaryFilters, setShowSecondaryFilters] = useState<boolean>(false);

  // Detail Modal state (progressive disclosure)
  const [selectedItemForDetail, setSelectedItemForDetail] = useState<SystemExplorerObject | null>(null);

  // Deep engineering workbench & Universal Governance Center (Sections A-Q) + Autonomous Center state
  const [deepWorkbenchTab, setDeepWorkbenchTab] = useState<string | null>(null);
  const [governanceModeActive, setGovernanceModeActive] = useState<boolean>(false);
  const [autonomousCenterActive, setAutonomousCenterActive] = useState<boolean>(false);
  const [activeGovernanceSection, setActiveGovernanceSection] = useState<UniversalGovernanceSectionId>('A');

  // Pagination state for large universal inventory performance
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(24);

  // Scroll container ref for maintaining scroll continuity
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Subscribe to live discovery updates
  useEffect(() => {
    const unsub = m2SystemDiscoveryService.subscribe(() => {
      setAllObjects(m2SystemDiscoveryService.getAllSystemExplorerObjects());
      setSystemStats(m2SystemDiscoveryService.getSystemStatistics());
    });
    const handleNav = (e: any) => {
      if (e?.detail?.query && typeof e.detail.query === 'string') {
        setSearchQuery(e.detail.query);
      }
    };
    window.addEventListener('m2-navigate-tab', handleNav);
    return () => {
      unsub();
      window.removeEventListener('m2-navigate-tab', handleNav);
    };
  }, []);

  // Compute Category Counts dynamically from actual inventory data
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: allObjects.length };
    CATEGORIES.forEach((cat) => {
      if (cat !== 'All') {
        counts[cat] = allObjects.filter((o) => o.category === cat).length;
      }
    });
    return counts;
  }, [allObjects]);

  // Extract unique parent modules / owners for dropdown filtering
  const availableParents = useMemo(() => {
    const parents = new Set<string>();
    allObjects.forEach((o) => {
      if (o.parentModuleOrService) parents.add(o.parentModuleOrService);
      else if (o.owner) parents.add(o.owner);
    });
    return Array.from(parents).sort();
  }, [allObjects]);

  // Real-time live filtering on the card grid (as the user types or toggles filters)
  const filteredObjects = useMemo(() => {
    let list = allObjects;

    // Filter by Primary Category
    if (selectedCategory !== 'All') {
      list = list.filter((item) => item.category === selectedCategory);
    }

    // Filter by Registration Status
    if (selectedRegStatus !== 'All') {
      list = list.filter((item) => item.registrationStatus === selectedRegStatus);
    }

    // Filter by Parent Module/Service
    if (selectedParent !== 'All') {
      list = list.filter(
        (item) => item.parentModuleOrService === selectedParent || item.owner === selectedParent
      );
    }

    // Filter by Global Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((item) => {
        return (
          item.name.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q) ||
          item.status.toLowerCase().includes(q) ||
          (item.owner && item.owner.toLowerCase().includes(q)) ||
          (item.parentModuleOrService && item.parentModuleOrService.toLowerCase().includes(q)) ||
          (item.version && item.version.toLowerCase().includes(q)) ||
          item.tags.some((t) => t.toLowerCase().includes(q)) ||
          (item.dependencies && item.dependencies.some((d) => d.toLowerCase().includes(q))) ||
          (item.details?.purpose && item.details.purpose.toLowerCase().includes(q)) ||
          (item.details?.fullDescription && item.details.fullDescription.toLowerCase().includes(q)) ||
          (item.details?.governingRule && item.details.governingRule.toLowerCase().includes(q))
        );
      });
    }

    return list;
  }, [allObjects, selectedCategory, selectedRegStatus, selectedParent, searchQuery]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedRegStatus, selectedParent, searchQuery, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredObjects.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedObjects = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredObjects.slice(start, start + pageSize);
  }, [filteredObjects, safeCurrentPage, pageSize]);

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedRegStatus('All');
    setSelectedParent('All');
    setCurrentPage(1);
  };

  const handleOpenDeepTab = (tabId: string) => {
    setGovernanceModeActive(false);
    setDeepWorkbenchTab(tabId);
  };

  const handleCloseDeepWorkbench = () => {
    setDeepWorkbenchTab(null);
    setGovernanceModeActive(false);
  };

  return (
    <div
      id="m2-advanced-system-explorer-view"
      className="flex flex-col min-h-full w-full bg-slate-950 text-slate-100 font-sans"
    >
      {/* ===================================================================== */}
      {/* 1. COMPACT STICKY HEADER: Title, Live Stats, Omni-Search & Filters   */}
      {/* ===================================================================== */}
      <header className="shrink-0 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md px-3.5 sm:px-6 py-3.5 space-y-3 z-30 shadow-md">
        {/* Top bar: Module Identity & View Mode Switch */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-950/70 border border-cyan-500/40 text-cyan-400 shadow-sm">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  Advanced & System
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Health: {systemStats.overallHealthScore}%
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400">
                Universal System Inventory & Governance · {allObjects.length} Verified Components
              </p>
            </div>
          </div>

          {/* Quick Stats Summary Pills */}
          <div className="hidden lg:flex items-center gap-2 text-xs font-mono">
            <span className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-indigo-300">
              Modules: {categoryCounts['Modules'] || 0}
            </span>
            <span className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300">
              Capabilities: {categoryCounts['Capabilities'] || 0}
            </span>
            <span className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-amber-300">
              Functions: {categoryCounts['Functions'] || 0}
            </span>
            <span className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-emerald-300">
              Rules: {categoryCounts['Rules & Policies'] || 0}
            </span>
            <span className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-rose-300">
              Services: {categoryCounts['Core Services'] || 0}
            </span>
          </div>

          {/* View toggle (Card Grid vs Governance A-Q vs Workbench) */}
          <div className="flex items-center gap-2">
            {deepWorkbenchTab ? (
              <button
                type="button"
                id="btn-return-to-grid"
                onClick={handleCloseDeepWorkbench}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Card Grid</span>
              </button>
            ) : (
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setGovernanceModeActive(false);
                    setAutonomousCenterActive(false);
                    setDeepWorkbenchTab(null);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                    !governanceModeActive && !autonomousCenterActive
                      ? 'text-cyan-300 bg-slate-800 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Card Grid</span>
                </button>
                <button
                  type="button"
                  id="btn-open-universal-governance"
                  onClick={() => {
                    setDeepWorkbenchTab(null);
                    setAutonomousCenterActive(false);
                    setGovernanceModeActive(true);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                    governanceModeActive
                      ? 'text-cyan-300 bg-slate-800 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Governance (A-Q)</span>
                </button>
                <button
                  type="button"
                  id="btn-open-autonomous-governance"
                  onClick={() => {
                    setDeepWorkbenchTab(null);
                    setGovernanceModeActive(false);
                    setAutonomousCenterActive(true);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                    autonomousCenterActive
                      ? 'text-cyan-300 bg-slate-800 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Autonomous Center</span>
                </button>
                <button
                  type="button"
                  id="btn-open-engineering-workbench"
                  onClick={() => {
                    setGovernanceModeActive(false);
                    setAutonomousCenterActive(false);
                    setDeepWorkbenchTab('architecture');
                  }}
                  className="px-2.5 py-1 rounded-lg font-medium text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Workbench</span>
                </button>
              </div>
            )}

            {onCloseModal && (
              <button
                type="button"
                onClick={onCloseModal}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Prominent Global Search Bar */}
        {!deepWorkbenchTab && !governanceModeActive && !autonomousCenterActive && (
          <div className="relative">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                id="search-advanced-system-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search across modules, capabilities, functions, rules, services, integrations..."
                className="w-full bg-slate-950/90 border border-slate-800 focus:border-cyan-500/80 rounded-xl pl-10 pr-32 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/40 shadow-inner font-mono transition-all"
              />
              <div className="absolute right-2.5 flex items-center gap-1.5">
                {searchQuery ? (
                  <button
                    type="button"
                    id="btn-clear-search"
                    onClick={handleClearSearch}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 text-xs transition-colors cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setShowSecondaryFilters((prev) => !prev)}
                  className={`p-1.5 rounded-lg text-xs font-mono border transition-colors flex items-center gap-1 cursor-pointer ${
                    showSecondaryFilters
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-800'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                  title="Toggle Advanced Filters"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline text-[10px]">Filters</span>
                </button>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 shrink-0">
                  {filteredObjects.length} / {allObjects.length}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Secondary Filter Controls (Collapsible) */}
        {!deepWorkbenchTab && !governanceModeActive && !autonomousCenterActive && showSecondaryFilters && (
          <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono animate-fadeIn">
            <div>
              <label className="text-[10px] uppercase text-slate-400 block mb-1">Registration Status:</label>
              <select
                value={selectedRegStatus}
                onChange={(e) => setSelectedRegStatus(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="All">All Verification States</option>
                <option value="REGISTERED_AND_VERIFIED">Registered & Verified</option>
                <option value="DISCOVERED">Discovered</option>
                <option value="INACTIVE">Inactive / Disabled</option>
                <option value="MISSING_DEPENDENCIES">Missing Dependencies</option>
                <option value="METADATA_UNAVAILABLE">Metadata Unavailable</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] uppercase text-slate-400 block mb-1">Parent Module / Owner:</label>
              <select
                value={selectedParent}
                onChange={(e) => setSelectedParent(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500 truncate"
              >
                <option value="All">All Parent Services</option>
                {availableParents.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={handleResetFilters}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-850 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            </div>
          </div>
        )}

        {/* Category Filters Bar */}
        {!deepWorkbenchTab && !governanceModeActive && !autonomousCenterActive && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-slate-400" />
              Category:
            </span>
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              const count = categoryCounts[cat] ?? 0;
              return (
                <button
                  key={cat}
                  id={`filter-cat-${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_12px_rgba(6,182,212,0.35)]'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border border-slate-800/70'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                      isSelected
                        ? 'bg-slate-950/25 text-slate-950 font-black'
                        : 'bg-slate-850 text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* ===================================================================== */}
      {/* 2. PRIMARY CONTENT: RESPONSIVE UNIVERSAL COMPONENT CARD GRID           */}
      {/* ===================================================================== */}
      {deepWorkbenchTab ? (
        /* Deep Workbench View (100% full interactive deep tool tabs) */
        <div className="flex-1 flex flex-col overflow-hidden bg-slate-950">
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 shrink-0">
            <button
              type="button"
              onClick={handleCloseDeepWorkbench}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>← Back to Universal Component Grid</span>
            </button>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {[
                { id: 'architecture', label: 'Architecture & Kernel' },
                { id: 'modules', label: 'Module Registry' },
                { id: 'features', label: 'Features & Capabilities' },
                { id: 'configuration', label: 'Config & Storage' },
                { id: 'sync-backup', label: 'Sync & Backup' },
                { id: 'security-cve', label: 'Security & CVE' },
                { id: 'diagnostics', label: 'Diagnostics & Telemetry' },
                { id: 'technical-workflows', label: 'Technical Pipelines' },
                { id: 'visibility-governance', label: 'Visibility Governance' },
                { id: 'experimental', label: 'Experimental Flags' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setDeepWorkbenchTab(tab.id)}
                  className={`px-2.5 py-1 text-xs rounded-lg font-mono transition-colors whitespace-nowrap cursor-pointer ${
                    deepWorkbenchTab === tab.id
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {deepWorkbenchTab === 'architecture' && <ArchitectureKernelTab metrics={metrics} />}
            {deepWorkbenchTab === 'modules' && <ModuleRegistryTab onNavigateToTab={navigate} />}
            {deepWorkbenchTab === 'features' && <FeatureCapabilityRegistryTab onNavigateToTab={navigate} />}
            {deepWorkbenchTab === 'configuration' && <ConfigurationStorageTab databaseConfigs={databaseConfigs} />}
            {deepWorkbenchTab === 'sync-backup' && <SyncBackupUpdatesTab />}
            {deepWorkbenchTab === 'security-cve' && <SecurityCveTab />}
            {deepWorkbenchTab === 'diagnostics' && <DiagnosticsTelemetryTab metrics={metrics} />}
            {deepWorkbenchTab === 'technical-workflows' && <ModuleTechnicalWorkflowsTab />}
            {deepWorkbenchTab === 'visibility-governance' && <VisibilityGovernanceTab />}
            {deepWorkbenchTab === 'experimental' && <ExperimentalFlagsTab />}
            {deepWorkbenchTab === 'dev-engine-admin' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-950/70 border border-cyan-800 px-2 py-0.5 rounded">
                      ADMINISTRATIVE WORKBENCH
                    </span>
                    <span className="text-xs text-slate-300">
                      M2 Developer / Agent Engine (MOD-M2-DEV-ENGINE) Diagnostics & Administration
                    </span>
                  </div>
                  <button
                    onClick={() => navigate('manual-development')}
                    className="px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-xs rounded-xl shadow-md hover:brightness-110 transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                  >
                    Open Manual Dev Workspace →
                  </button>
                </div>
                <M2DeveloperAgentEngineView />
              </div>
            )}
          </div>
        </div>
      ) : governanceModeActive ? (
        /* UNIVERSAL SYSTEM GOVERNANCE CENTER (Sections A through Q) */
        <div className="flex-1 flex flex-col overflow-hidden bg-slate-950">
          <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {GOVERNANCE_SECTION_CATALOG.map((sec) => (
              <button
                key={sec.id}
                type="button"
                id={`btn-gov-section-${sec.id}`}
                onClick={() => setActiveGovernanceSection(sec.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono whitespace-nowrap transition-colors cursor-pointer ${
                  activeGovernanceSection === sec.id
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {sec.code}. {sec.label}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {activeGovernanceSection === 'I' ? (
              <ConfigurationStorageTab databaseConfigs={databaseConfigs} />
            ) : activeGovernanceSection === 'K' ? (
              <VisibilityGovernanceTab />
            ) : activeGovernanceSection === 'M' ? (
              <DiagnosticsTelemetryTab metrics={metrics} />
            ) : (
              <UniversalGovernanceSections
                activeSection={activeGovernanceSection}
                onSelectSection={setActiveGovernanceSection}
                onInspectObject={(opened) => setSelectedItemForDetail(opened)}
                onOpenDeepTab={handleOpenDeepTab}
                onNavigateToTab={navigate}
              />
            )}
          </div>
        </div>
      ) : autonomousCenterActive ? (
        /* AUTONOMOUS GOVERNANCE CENTER (M2-AGEE) */
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950">
          <AutonomousGovernanceCenterPanel />
        </div>
      ) : (
        /* RESPONSIVE UNIVERSAL INVENTORY CARD GRID WITH PAGINATION */
        <div
          ref={scrollContainerRef}
          id="system-explorer-scroll-container"
          className="flex-1 overflow-y-auto min-h-0 p-3.5 sm:p-5 space-y-4"
        >
          {filteredObjects.length === 0 ? (
            /* Clear Empty State */
            <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-900/40 border border-dashed border-slate-800 rounded-2xl my-8 max-w-lg mx-auto">
              <div className="p-3 bg-slate-800/80 rounded-2xl text-slate-400 mb-3">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-slate-200 mb-1">
                No matching system components found
              </h3>
              <p className="text-xs text-slate-400 mb-4 max-w-sm">
                No system objects matched "{searchQuery}" under category "{selectedCategory}".
              </p>
              <button
                type="button"
                id="btn-reset-search-empty"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            </div>
          ) : (
            <>
              {/* Pagination Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-900/70 border border-slate-800 text-xs font-mono">
                <span className="text-slate-400 tabular-nums">
                  Showing {(safeCurrentPage - 1) * pageSize + 1}–{Math.min(safeCurrentPage * pageSize, filteredObjects.length)} of {filteredObjects.length} components
                </span>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="Items per page"
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-300"
                  >
                    <option value={24}>24 / page</option>
                    <option value={48}>48 / page</option>
                    <option value={96}>96 / page</option>
                  </select>
                  <button
                    type="button"
                    disabled={safeCurrentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 disabled:opacity-40 cursor-pointer"
                  >
                    Prev
                  </button>
                  <span className="text-cyan-300 tabular-nums">
                    Page {safeCurrentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safeCurrentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>

              {/* Responsive CSS Card Grid — ensures comfortable card width for all action buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5 sm:gap-4 pb-12">
                {paginatedObjects.map((item) => (
                  <SystemExplorerCard
                    key={item.id}
                    item={item}
                    onOpen={(opened) => setSelectedItemForDetail(opened)}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* 3. UNIVERSAL COMPONENT DETAIL CARD / MODAL                            */}
      {/* ===================================================================== */}
      <SystemExplorerDetailModal
        item={selectedItemForDetail}
        onClose={() => setSelectedItemForDetail(null)}
        onNavigateToTab={navigate}
        onOpenDeepTab={handleOpenDeepTab}
      />
    </div>
  );
};
