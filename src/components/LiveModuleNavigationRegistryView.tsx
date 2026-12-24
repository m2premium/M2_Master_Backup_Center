// src/components/LiveModuleNavigationRegistryView.tsx
// Authoritative M2 Master Live Module Navigation Registry & Visibility Engine
// Fully upgraded to register and display all Old, New, and Featured modules in a
// powerful card-based layout supporting all module lifecycle operations:
// - UPDATE (In-place update lifecycle)
// - Upgrade (Version increment & integrity verification)
// - Import (Global Import/Upload dialog with JSON & ZIP support)
// - Export (ZIP package download with manifest)
// - Replace (Controlled in-place module replacement)
// - Rename (Live name modification)
// - Freeze / Unfreeze (Lock module from modifications)
// - Backup as ZIP (Generates and downloads full archive)
// - Restore module (Restores to authoritative baseline snapshot)
// - Launch (Direct authoritative navigation)

import React, { useState, useMemo, useEffect } from 'react';
import {
  Boxes,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Search,
  Activity,
  Layers,
  ArrowRight,
  ExternalLink,
  Sliders,
  Filter,
  Check,
  Zap,
  Info,
  Lock,
  Unlock,
  Cpu,
  Database,
  History,
  FileCheck,
  SlidersHorizontal,
  Package,
  FolderTree,
  Terminal,
  Code,
  Sparkles,
  Download,
  Upload,
  Edit3,
  Snowflake,
  RotateCcw,
  Archive,
  Play,
  X,
  Radio,
  Clock,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { AdminModule, GranularPermission } from '../types';
import { REGISTERED_REAL_MODULES_MATRIX } from '../data/dashboardData';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { AuthoritativeRealModule } from '../types/m2AuthoritativeRegistryTypes';
import { m2GlobalImportUploadService } from '../services/m2GlobalImportUploadService';
import { m2VisibilityEngine } from '../services/m2VisibilityEngine';
import { M2AppUninstallConfirmDialog } from './common/M2AppUninstallConfirmDialog';
import { M2ModuleRenameAndVisibilityModal } from './common/M2ModuleRenameAndVisibilityModal';

interface LiveModuleNavigationRegistryViewProps {
  adminModules?: AdminModule[];
  onNavigateToTab?: (tab: string) => void;
  onRefreshRegistry?: () => void;
  onExecuteModuleAction?: (moduleId: string, action: GranularPermission) => void;
}

export const LiveModuleNavigationRegistryView: React.FC<LiveModuleNavigationRegistryViewProps> = ({
  adminModules = [],
  onNavigateToTab,
  onRefreshRegistry,
  onExecuteModuleAction,
}) => {
  const [realModules, setRealModules] = useState<AuthoritativeRealModule[]>(
    m2AuthoritativeModuleRegistryService.getAllModulesRaw()
  );
  const [viewMode, setViewMode] = useState<'catalog' | 'hierarchy'>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'FEATURED' | 'CORE' | 'NEW' | 'FROZEN'>('ALL');
  const [selectedRealModuleId, setSelectedRealModuleId] = useState<string>('MOD-DASH');
  const [isSyncing, setIsSyncing] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'SUCCESS' | 'INFO' | 'WARN' } | null>(null);

  // Rename modal state
  const [renamingModule, setRenamingModule] = useState<{ id: string; currentName: string; newName: string } | null>(null);
  const [renameVisibilitySuite, setRenameVisibilitySuite] = useState<{
    isOpen: boolean;
    moduleId?: string;
    initialTab?: 'RENAME' | 'VISIBILITY' | 'ID_MIGRATION' | 'HISTORY';
  }>({ isOpen: false });

  // Subscribe to registry changes
  useEffect(() => {
    const unsub = m2AuthoritativeModuleRegistryService.subscribe(() => {
      setRealModules(m2AuthoritativeModuleRegistryService.getAllModulesRaw());
    });
    return unsub;
  }, []);

  // Show notification helper
  const showToast = (message: string, type: 'SUCCESS' | 'INFO' | 'WARN' = 'SUCCESS') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4500);
  };

  // Identify featured modules
  const isFeatured = (mod: AuthoritativeRealModule): boolean => {
    return (
      mod.id === 'MOD-ALPHA' ||
      mod.id === 'MOD-MEDIA' ||
      mod.id === 'MOD-GEO' ||
      mod.id === 'MOD-DASH' ||
      mod.id === 'MOD-APP' ||
      mod.id === 'MOD-ENT' ||
      mod.id === 'MOD-NOTE'
    );
  };

  // Filter modules
  const filteredModules = useMemo(() => {
    return realModules.filter((mod) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        mod.name.toLowerCase().includes(q) ||
        mod.id.toLowerCase().includes(q) ||
        mod.description.toLowerCase().includes(q) ||
        mod.navigation.targetTab.toLowerCase().includes(q) ||
        mod.registry.authoritativeTier.toLowerCase().includes(q);

      let matchesCategory = true;
      if (categoryFilter === 'FEATURED') {
        matchesCategory = isFeatured(mod);
      } else if (categoryFilter === 'CORE') {
        matchesCategory = mod.registry.authoritativeTier === 'CORE_PLATFORM';
      } else if (categoryFilter === 'NEW') {
        matchesCategory = mod.version.startsWith('2.') || mod.registry.authoritativeTier === 'DEV_WORKSPACE';
      } else if (categoryFilter === 'FROZEN') {
        matchesCategory = mod.status === 'FROZEN';
      }

      return matchesSearch && matchesCategory;
    });
  }, [realModules, searchQuery, categoryFilter]);

  // Selected module for hierarchy mode
  const selectedRealModule = useMemo(() => {
    return (
      realModules.find((m) => m.id === selectedRealModuleId) ||
      realModules[0]
    );
  }, [realModules, selectedRealModuleId]);

  // Command breakdown mapping
  const selectedCommandMatrix = useMemo(() => {
    return REGISTERED_REAL_MODULES_MATRIX.find(
      (m) =>
        m.id.toLowerCase() === selectedRealModuleId.toLowerCase() ||
        m.name.toLowerCase() === selectedRealModule?.name.toLowerCase()
    );
  }, [selectedRealModuleId, selectedRealModule]);

  // Handlers for Module Actions
  const handleManualSync = () => {
    setIsSyncing(true);
    if (onRefreshRegistry) onRefreshRegistry();
    setTimeout(() => {
      setRealModules(m2AuthoritativeModuleRegistryService.getAllModulesRaw());
      setIsSyncing(false);
      showToast('Authoritative module registry synchronized with live kernel.', 'INFO');
    }, 500);
  };

  const handleUpdateModule = async (mod: AuthoritativeRealModule) => {
    try {
      const res = await m2AuthoritativeModuleRegistryService.executeRegistryLifecycle(
        'UPDATE',
        { id: mod.id, name: mod.name },
        'Manual card trigger'
      );
      if (res.success) {
        showToast(`Module "${mod.name}" (${mod.id}) updated in place. Zero duplicate items created.`);
      } else {
        showToast(`Update completed with status: ${res.stage}`, 'WARN');
      }
    } catch (err: any) {
      showToast(`Update error: ${err.message}`, 'WARN');
    }
  };

  const handleUpgradeModule = (mod: AuthoritativeRealModule) => {
    const success = m2AuthoritativeModuleRegistryService.upgradeModule(mod.id);
    if (success) {
      showToast(`Module "${mod.name}" upgraded to next release version.`);
    } else {
      showToast('Failed to upgrade module.', 'WARN');
    }
  };

  const handleImportModule = (mod: AuthoritativeRealModule) => {
    m2GlobalImportUploadService.openModal({
      title: `IMPORT MODULE UPDATE: ${mod.name}`,
      subtitle: `Update existing module ${mod.id} in place without duplication`,
      targetModuleId: mod.id,
      targetCategory: 'MODULE',
      onComplete: (report) => {
        showToast(`Import processed for ${mod.id}. Status: ${report.verification}`);
      },
    });
  };

  const handleExportModule = async (mod: AuthoritativeRealModule) => {
    try {
      await m2GlobalImportUploadService.exportModuleAsZip(mod.id);
      showToast(`Module package for "${mod.name}" exported as ZIP.`);
    } catch (err: any) {
      showToast(`Export failed: ${err.message}`, 'WARN');
    }
  };

  const handleReplaceModule = (mod: AuthoritativeRealModule) => {
    m2GlobalImportUploadService.openModal({
      title: `REPLACE MODULE: ${mod.name}`,
      subtitle: `Provide new package to replace ${mod.id} while preserving permissions`,
      targetModuleId: mod.id,
      targetCategory: 'MODULE',
      onComplete: (report) => {
        showToast(`Module ${mod.id} replaced successfully.`);
      },
    });
  };

  const handleFreezeToggle = (mod: AuthoritativeRealModule) => {
    const success = m2AuthoritativeModuleRegistryService.toggleFreezeModule(mod.id);
    if (success) {
      const isNowFrozen = mod.status !== 'FROZEN';
      showToast(
        isNowFrozen
          ? `Module "${mod.name}" is now FROZEN (Protected from runtime modifications).`
          : `Module "${mod.name}" is now ACTIVE (Unfrozen).`,
        isNowFrozen ? 'WARN' : 'SUCCESS'
      );
    }
  };

  const handleBackupZip = async (mod: AuthoritativeRealModule) => {
    try {
      await m2GlobalImportUploadService.backupModuleAsZip(mod.id);
      showToast(`Backup archive for "${mod.name}" downloaded as ZIP.`);
    } catch (err: any) {
      showToast(`Backup failed: ${err.message}`, 'WARN');
    }
  };

  const handleRestoreModule = (mod: AuthoritativeRealModule) => {
    const success = m2AuthoritativeModuleRegistryService.restoreModule(mod.id);
    if (success) {
      showToast(`Module "${mod.name}" restored to authoritative baseline snapshot.`);
    } else {
      showToast(`Unable to restore ${mod.id}.`, 'WARN');
    }
  };

  const handleRenameSubmit = () => {
    if (!renamingModule || !renamingModule.newName.trim()) return;
    const ok = m2AuthoritativeModuleRegistryService.renameModule(
      renamingModule.id,
      renamingModule.newName.trim()
    );
    if (ok) {
      showToast(`Module renamed to "${renamingModule.newName.trim()}".`);
      setRenamingModule(null);
    } else {
      showToast('Failed to rename module.', 'WARN');
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {notification && (
        <div
          role="status"
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl border shadow-2xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-top-2 duration-200 ${
            notification.type === 'SUCCESS'
              ? 'bg-emerald-950/90 text-emerald-200 border-emerald-500/40 shadow-emerald-950/50'
              : notification.type === 'WARN'
              ? 'bg-amber-950/90 text-amber-200 border-amber-500/40 shadow-amber-950/50'
              : 'bg-cyan-950/90 text-cyan-200 border-cyan-500/40 shadow-cyan-950/50'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notification.message}</span>
          <button
            onClick={() => setNotification(null)}
            className="ml-2 hover:opacity-75 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900/90 to-indigo-950/70 border border-indigo-500/30 p-5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-400/40 text-xs font-mono font-bold tracking-wider">
                NAV-004 AUTHORITATIVE ENGINE
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-mono flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {realModules.length} REGISTERED MODULES
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-xs font-mono flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> UI CLEANER v2.5 ACTIVE
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Live Module Navigation Registry
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap sm:flex-nowrap">
            {/* UI Cleaner Policy Quick Link */}
            <button
              id="m2-cleaner-governance-btn"
              onClick={() => {
                if (onNavigateToTab) {
                  onNavigateToTab('advanced-system');
                }
              }}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold flex items-center gap-1.5 border border-cyan-500/40 shadow-sm transition-all cursor-pointer"
              title="Open Universal UI Cleanliness Governance in Advanced & System"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>UI Cleaner Policy</span>
            </button>

            {/* Identity & 8-Tier Visibility Suite */}
            <button
              id="m2-open-identity-visibility-suite-btn"
              onClick={() =>
                setRenameVisibilitySuite({
                  isOpen: true,
                  moduleId: selectedRealModuleId || 'MOD-M2-ALPHA',
                  initialTab: 'RENAME',
                })
              }
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-purple-600/25 transition-all cursor-pointer"
              title="Open Global Module Identity & 8-Tier Visibility Engine"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Identity & Visibility Engine</span>
            </button>

            {/* Global Import Action */}
            <button
              id="m2-registry-global-import-btn"
              onClick={() =>
                m2GlobalImportUploadService.openModal({
                  title: 'GLOBAL MODULE IMPORT / UPLOAD',
                  subtitle: 'Import new or update existing modules using JSON or device ZIP archive',
                })
              }
              className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-cyan-600/25 transition-all cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import Module</span>
            </button>

            {/* Sync Button */}
            <button
              id="m2-registry-sync-btn"
              onClick={handleManualSync}
              disabled={isSyncing}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer disabled:opacity-50"
              title="Resynchronize registry cache"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-cyan-400' : ''}`} />
              <span>Sync</span>
            </button>
          </div>
        </div>

        {/* View Mode & Filter Controls */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'FEATURED', 'CORE', 'NEW', 'FROZEN'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-all cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 font-bold'
                    : 'bg-slate-800/70 hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat === 'ALL'
                  ? `All (${realModules.length})`
                  : cat === 'FEATURED'
                  ? '★ Featured'
                  : cat === 'CORE'
                  ? 'Core / Platform'
                  : cat === 'NEW'
                  ? 'New Releases'
                  : '❄ Frozen'}
              </button>
            ))}
          </div>

          {/* View Mode Toggle: Cards vs Hierarchy */}
          <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setViewMode('catalog')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'catalog'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Boxes className="w-3.5 h-3.5" />
              <span>Card Grid</span>
            </button>
            <button
              onClick={() => setViewMode('hierarchy')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'hierarchy'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FolderTree className="w-3.5 h-3.5" />
              <span>Command Hierarchy</span>
            </button>
          </div>
        </div>

        {/* Live Search Input */}
        <div className="mt-3 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="m2-registry-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search all registered modules by name, ID, placement, command, or category..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/70 border border-slate-800 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 font-sans"
          />
        </div>
      </div>

      {/* VIEW 1: CARD GRID VIEW (Primary Card Interface) */}
      {viewMode === 'catalog' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>
              Showing <strong>{filteredModules.length}</strong> registered modules
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              GVR-001 Tier 2 • Authoritative State Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 w-full">
            {filteredModules.map((mod) => {
              const featured = isFeatured(mod);
              const isFrozen = mod.status === 'FROZEN';

              return (
                <div
                  key={mod.id}
                  id={`m2-module-card-${mod.id}`}
                  className={`bg-slate-900/80 rounded-2xl border p-4 flex flex-col justify-between transition-all hover:shadow-xl ${
                    isFrozen
                      ? 'border-cyan-500/40 bg-cyan-950/10'
                      : featured
                      ? 'border-indigo-500/40 hover:border-indigo-500/70'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Card Header: Name and Launch Action */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-100 mt-1.5 flex items-center gap-1.5">
                          <span>{mod.name}</span>
                        </h3>
                      </div>

                      <button
                        onClick={() => {
                          if (onNavigateToTab) onNavigateToTab(mod.navigation.targetTab);
                        }}
                        className="p-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 transition-all cursor-pointer shrink-0"
                        title={`Launch ${mod.name}`}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  </div>

                  {/* Operational Requirements Action Bar */}
                  <div className="pt-3 mt-3 border-t border-slate-800/80 space-y-2">
                    <div className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                      Module Lifecycle Actions
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 text-xs">
                      {/* 1. UPDATE */}
                      <button
                        id={`m2-action-update-${mod.id}`}
                        onClick={() => handleUpdateModule(mod)}
                        className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-cyan-600 hover:text-slate-950 text-slate-300 transition-colors text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer"
                        title="Update module in place without duplication"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Update</span>
                      </button>

                      {/* 2. UPGRADE */}
                      <button
                        id={`m2-action-upgrade-${mod.id}`}
                        onClick={() => handleUpgradeModule(mod)}
                        className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-emerald-600 hover:text-slate-950 text-slate-300 transition-colors text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer"
                        title="Upgrade module version"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>Upgrade</span>
                      </button>

                      {/* 3. IMPORT */}
                      <button
                        id={`m2-action-import-${mod.id}`}
                        onClick={() => handleImportModule(mod)}
                        className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-indigo-600 hover:text-white text-slate-300 transition-colors text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer"
                        title="Import package or update (JSON or ZIP)"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Import</span>
                      </button>

                      {/* 4. EXPORT */}
                      <button
                        id={`m2-action-export-${mod.id}`}
                        onClick={() => handleExportModule(mod)}
                        className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer"
                        title="Export module as ZIP archive"
                      >
                        <Download className="w-3 h-3" />
                        <span>Export</span>
                      </button>

                      {/* 5. REPLACE */}
                      <button
                        id={`m2-action-replace-${mod.id}`}
                        onClick={() => handleReplaceModule(mod)}
                        className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-amber-600 hover:text-slate-950 text-slate-300 transition-colors text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer"
                        title="Replace module package"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Replace</span>
                      </button>

                      {/* 6. RENAME */}
                      <button
                        id={`m2-action-rename-${mod.id}`}
                        onClick={() =>
                          setRenameVisibilitySuite({
                            isOpen: true,
                            moduleId: mod.id,
                            initialTab: 'RENAME',
                          })
                        }
                        className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer"
                        title="Rename module label (11-layer synchronization)"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Rename</span>
                      </button>

                      {/* 6B. VISIBILITY (8-TIER) */}
                      <button
                        id={`m2-action-visibility-${mod.id}`}
                        onClick={() =>
                          setRenameVisibilitySuite({
                            isOpen: true,
                            moduleId: mod.id,
                            initialTab: 'VISIBILITY',
                          })
                        }
                        className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-purple-900/60 hover:text-purple-200 text-slate-300 transition-colors text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer"
                        title="Configure 8-Tier Hierarchical Visibility"
                      >
                        <Eye className="w-3 h-3 text-purple-400" />
                        <span>Visibility</span>
                      </button>

                      {/* 7. FREEZE / UNFREEZE */}
                      <button
                        id={`m2-action-freeze-${mod.id}`}
                        onClick={() => handleFreezeToggle(mod)}
                        className={`p-1.5 rounded-lg transition-colors text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer ${
                          isFrozen
                            ? 'bg-cyan-500 text-slate-950 font-bold'
                            : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
                        }`}
                        title={isFrozen ? 'Unfreeze module' : 'Freeze module (lock from changes)'}
                      >
                        <Snowflake className="w-3 h-3" />
                        <span>{isFrozen ? 'Unfreeze' : 'Freeze'}</span>
                      </button>

                      {/* 8. BACKUP AS ZIP */}
                      <button
                        id={`m2-action-backup-${mod.id}`}
                        onClick={() => handleBackupZip(mod)}
                        className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer"
                        title="Download complete ZIP backup of module"
                      >
                        <Archive className="w-3 h-3" />
                        <span>Backup ZIP</span>
                      </button>

                      {/* 9. RESTORE */}
                      <button
                        id={`m2-action-restore-${mod.id}`}
                        onClick={() => handleRestoreModule(mod)}
                        className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-500/20 hover:text-rose-300 text-slate-300 transition-colors text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer"
                        title="Restore module to baseline"
                      >
                        <History className="w-3 h-3" />
                        <span>Restore</span>
                      </button>

                      {/* 10. DELETE_APP (Governed by M2 Visibility Engine) */}
                      {(() => {
                        const deleteElig = m2VisibilityEngine.evaluateEligibility(mod, 'DELETE_APP');
                        if (deleteElig.visible) {
                          return (
                            <button
                              id={`m2-action-delete-${mod.id}`}
                              onClick={() => m2VisibilityEngine.initiateCapability(mod, 'DELETE_APP')}
                              className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-600 hover:text-white text-rose-300 transition-colors text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer border border-rose-500/30"
                              title="Uninstall application and remove all related code"
                            >
                              <Trash2 className="w-3 h-3 text-rose-400" />
                              <span>Uninstall</span>
                            </button>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: HIERARCHY / COMMAND BREAKDOWN VIEW */}
      {viewMode === 'hierarchy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Module List */}
          <div className="lg:col-span-5 space-y-2.5 max-h-[750px] overflow-y-auto pr-1">
            {filteredModules.map((mod) => {
              const isSelected = mod.id === selectedRealModuleId;
              return (
                <div
                  key={mod.id}
                  onClick={() => setSelectedRealModuleId(mod.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">{mod.name}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Selected Module Details & Action Console */}
          <div className="lg:col-span-7">
            {selectedRealModule && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-5 shadow-xl">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-400/40 text-xs font-mono font-bold rounded">
                        {selectedRealModule.id}
                      </span>
                      <span className="text-lg font-bold text-white">{selectedRealModule.name}</span>
                    </div>
                    <div className="text-xs text-slate-400 font-mono">
                      TARGET: <span className="text-cyan-300 font-semibold">{selectedRealModule.navigation.targetTab}</span> • TIER: <span className="text-indigo-300">{selectedRealModule.registry.authoritativeTier}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (onNavigateToTab) onNavigateToTab(selectedRealModule.navigation.targetTab);
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
                  >
                    <span>Launch Module</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Operations Toolbar */}
                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                    Direct Lifecycle Actions
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      onClick={() => handleUpdateModule(selectedRealModule)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-cyan-600 hover:text-slate-950 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Update In Place
                    </button>
                    <button
                      onClick={() => handleUpgradeModule(selectedRealModule)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-emerald-600 hover:text-slate-950 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Upgrade Version
                    </button>
                    <button
                      onClick={() => handleImportModule(selectedRealModule)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-indigo-600 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Import (ZIP/JSON)
                    </button>
                    <button
                      onClick={() => handleExportModule(selectedRealModule)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Export ZIP
                    </button>
                    <button
                      onClick={() => handleBackupZip(selectedRealModule)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Backup as ZIP
                    </button>
                    <button
                      onClick={() => handleFreezeToggle(selectedRealModule)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-cyan-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {selectedRealModule.status === 'FROZEN' ? 'Unfreeze' : 'Freeze'}
                    </button>
                    <button
                      onClick={() => handleRestoreModule(selectedRealModule)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-rose-900 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Restore Baseline
                    </button>
                  </div>
                </div>

                {/* Description */}
                <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed">
                  {selectedRealModule.description}
                </div>

                {/* Command matrix breakdown if available */}
                {selectedCommandMatrix && (
                  <div className="space-y-3">
                    <div className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                      <FolderTree className="w-4 h-4 text-indigo-400" />
                      <span>Consolidated Command Structure ({selectedCommandMatrix.ownedCmds.length} CMDs)</span>
                    </div>

                    <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1 custom-scrollbar">
                      {selectedCommandMatrix.ownedCmds.map((cmd) => (
                        <div
                          key={cmd.cmdId}
                          className="bg-slate-950/80 border border-slate-800/90 rounded-xl p-3.5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 text-xs font-mono font-bold rounded">
                                {cmd.cmdId}
                              </span>
                              <span className="text-sm font-bold text-white">{cmd.cmdName}</span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-400">
                              {cmd.sections.length} Sections
                            </span>
                          </div>

                          <div className="space-y-2 pl-3 border-l-2 border-indigo-500/30">
                            {cmd.sections.map((sec) => (
                              <div
                                key={sec.sectionId}
                                className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 text-xs space-y-1.5"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-mono text-amber-400 font-bold">{sec.sectionId}</span>
                                  <span className="font-semibold text-slate-200">{sec.sectionName}</span>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {sec.functions.map((fn, idx) => (
                                    <span
                                      key={idx}
                                      className="px-1.5 py-0.5 bg-indigo-950/50 text-indigo-300 border border-indigo-500/20 text-[10px] font-mono rounded flex items-center gap-1"
                                    >
                                      <Zap className="w-2.5 h-2.5 text-emerald-400" />
                                      {fn}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* RENAME INLINE MODAL */}
      {renamingModule && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-cyan-400" />
                <h4 className="text-sm font-bold text-slate-100">Rename Module</h4>
              </div>
              <button
                onClick={() => setRenamingModule(null)}
                className="text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 text-xs">
              <span className="text-slate-400">Module ID:</span>
              <span className="font-mono text-cyan-300 font-bold ml-1.5">{renamingModule.id}</span>
              <div className="pt-2">
                <label className="text-slate-300 block mb-1 font-semibold">New Module Name:</label>
                <input
                  type="text"
                  value={renamingModule.newName}
                  onChange={(e) =>
                    setRenamingModule({ ...renamingModule, newName: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-cyan-500 font-sans"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setRenamingModule(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleRenameSubmit}
                disabled={!renamingModule.newName.trim()}
                className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer disabled:opacity-50"
              >
                Save Name
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Authoritative M2 Confirmation Dialog for DELETE_APP capability */}
      <M2AppUninstallConfirmDialog />

      {/* M2 Global Standard Module Identity & 8-Tier Visibility Modal */}
      <M2ModuleRenameAndVisibilityModal
        isOpen={renameVisibilitySuite.isOpen}
        initialModuleId={renameVisibilitySuite.moduleId}
        initialTab={renameVisibilitySuite.initialTab}
        onClose={() => setRenameVisibilitySuite({ isOpen: false })}
        onSuccess={(msg) => showToast(msg, 'SUCCESS')}
      />
    </div>
  );
};
