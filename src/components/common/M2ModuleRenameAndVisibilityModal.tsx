// src/components/common/M2ModuleRenameAndVisibilityModal.tsx
// M2 Authoritative Module Rename & 8-Tier Visibility Control Suite
// Provides central management for module renaming, controlled ID migration, and 8-tier hierarchical visibility.

import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Eye,
  EyeOff,
  Edit3,
  History,
  Layers,
  ArrowRight,
  Sparkles,
  Sliders,
  Check,
  X,
  Lock,
  Boxes,
  Cpu,
  RefreshCw,
  Search,
  ExternalLink,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { m2AuthoritativeModuleRegistryService } from '../../services/m2AuthoritativeModuleRegistryService';
import { m2ModuleRenameEngine, RenameValidationResult, IdMigrationValidationResult } from '../../services/m2ModuleRenameEngine';
import { m2VisibilityEngine } from '../../services/m2VisibilityEngine';
import { AuthoritativeRealModule } from '../../types/m2AuthoritativeRegistryTypes';
import { M2VisibilityLevel, M2IdentityMigrationRecord } from '../../types/m2VisibilityTypes';

interface M2ModuleRenameAndVisibilityModalProps {
  isOpen: boolean;
  initialModuleId?: string;
  initialTab?: 'RENAME' | 'VISIBILITY' | 'ID_MIGRATION' | 'HISTORY';
  onClose: () => void;
  onSuccess?: (msg: string) => void;
}

export const M2ModuleRenameAndVisibilityModal: React.FC<M2ModuleRenameAndVisibilityModalProps> = ({
  isOpen,
  initialModuleId = 'MOD-M2-MEDIA',
  initialTab = 'RENAME',
  onClose,
  onSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'RENAME' | 'VISIBILITY' | 'ID_MIGRATION' | 'HISTORY'>(initialTab);
  const [modules, setModules] = useState<AuthoritativeRealModule[]>(
    m2AuthoritativeModuleRegistryService.getAllRealModules()
  );
  const [selectedModuleId, setSelectedModuleId] = useState<string>(initialModuleId);

  // Rename state
  const [newNameInput, setNewNameInput] = useState<string>('');
  const [renameValidation, setRenameValidation] = useState<RenameValidationResult | null>(null);
  const [isRenaming, setIsRenaming] = useState(false);

  // ID Migration state
  const [newIdInput, setNewIdInput] = useState<string>('');
  const [idValidation, setIdValidation] = useState<IdMigrationValidationResult | null>(null);
  const [isMigratingId, setIsMigratingId] = useState(false);

  // History & Toast
  const [historyList, setHistoryList] = useState<M2IdentityMigrationRecord[]>(
    m2ModuleRenameEngine.getMigrationHistory()
  );
  const [feedback, setFeedback] = useState<{ message: string; type: 'SUCCESS' | 'WARN' | 'ERROR' } | null>(null);

  // Visibility state refresh tick
  const [visTick, setVisTick] = useState(0);

  useEffect(() => {
    const unsubReg = m2AuthoritativeModuleRegistryService.subscribe(() => {
      setModules(m2AuthoritativeModuleRegistryService.getAllRealModules());
    });
    const unsubVis = m2VisibilityEngine.subscribe(() => {
      setVisTick((t) => t + 1);
    });
    return () => {
      unsubReg();
      unsubVis();
    };
  }, []);

  useEffect(() => {
    if (initialModuleId) {
      setSelectedModuleId(initialModuleId);
    }
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialModuleId, initialTab, isOpen]);

  const selectedModule = useMemo(() => {
    return (
      modules.find((m) => m.id === selectedModuleId) ||
      m2AuthoritativeModuleRegistryService.resolveModule(selectedModuleId) ||
      modules[0]
    );
  }, [modules, selectedModuleId]);

  // Update input when target module changes
  useEffect(() => {
    if (selectedModule) {
      setNewNameInput(selectedModule.name);
      setNewIdInput(selectedModule.id);
      setRenameValidation(m2ModuleRenameEngine.validateRename(selectedModule.id, selectedModule.name));
      setIdValidation(m2ModuleRenameEngine.validateIdMigration(selectedModule.id, selectedModule.id));
    }
  }, [selectedModule]);

  // Live validate rename
  const handleNameInputChange = (val: string) => {
    setNewNameInput(val);
    if (selectedModule) {
      setRenameValidation(m2ModuleRenameEngine.validateRename(selectedModule.id, val));
    }
  };

  // Live validate ID
  const handleIdInputChange = (val: string) => {
    const upper = val.toUpperCase();
    setNewIdInput(upper);
    if (selectedModule) {
      setIdValidation(m2ModuleRenameEngine.validateIdMigration(selectedModule.id, upper));
    }
  };

  const showToast = (message: string, type: 'SUCCESS' | 'WARN' | 'ERROR' = 'SUCCESS') => {
    setFeedback({ message, type });
    setTimeout(() => setFeedback(null), 4500);
  };

  // Execute Rename
  const handleExecuteRename = async () => {
    if (!selectedModule || !newNameInput.trim()) return;
    setIsRenaming(true);
    try {
      const result = await m2ModuleRenameEngine.renameModule(
        selectedModule.id,
        newNameInput.trim(),
        'SUPER_ADMIN_CONSOLE'
      );
      if (result.success) {
        showToast(
          `Module successfully renamed from "${result.previousName}" to "${result.newName}". Synchronized across 11 system layers.`,
          'SUCCESS'
        );
        setHistoryList(m2ModuleRenameEngine.getMigrationHistory());
        if (onSuccess) onSuccess(`Renamed to ${result.newName}`);
      } else {
        showToast(result.errors?.join('; ') || 'Rename failed validation.', 'ERROR');
      }
    } catch (err: any) {
      showToast(err.message || 'Error executing rename', 'ERROR');
    } finally {
      setIsRenaming(false);
    }
  };

  // Execute Controlled ID Migration
  const handleExecuteIdMigration = async () => {
    if (!selectedModule || !newIdInput.trim()) return;
    setIsMigratingId(true);
    try {
      const result = await m2ModuleRenameEngine.migrateModuleId(
        selectedModule.id,
        newIdInput.trim(),
        'SUPER_ADMIN_CONSOLE'
      );
      if (result.success) {
        showToast(
          `Module ID migrated to "${result.newId}". Old ID "${result.currentId}" preserved in aliases for backward compatibility.`,
          'SUCCESS'
        );
        setSelectedModuleId(result.newId);
        setHistoryList(m2ModuleRenameEngine.getMigrationHistory());
      } else {
        showToast(result.errors?.join('; ') || 'ID migration failed.', 'ERROR');
      }
    } catch (err: any) {
      showToast(err.message || 'Error executing ID migration', 'ERROR');
    } finally {
      setIsMigratingId(false);
    }
  };

  // Rollback Action
  const handleRollback = (snapshotId: string) => {
    const ok = m2ModuleRenameEngine.rollback(snapshotId);
    if (ok) {
      showToast('Successfully rolled back to snapshot state.', 'SUCCESS');
      setHistoryList(m2ModuleRenameEngine.getMigrationHistory());
    } else {
      showToast('Rollback failed. Snapshot might be corrupted or missing.', 'ERROR');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-5 overflow-y-auto">
      <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl w-full max-w-4xl shadow-2xl relative overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/40 text-cyan-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-100 font-mono">
                  M2 MODULE IDENTITY & VISIBILITY ENGINE V1.0
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                  GLOBAL STANDARD
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Authoritative synchronization across display, routes, navbar, references, and 8-tier hierarchy.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`px-4 py-2.5 mx-4 mt-3 rounded-xl border flex items-center gap-2 text-xs font-mono font-bold animate-in fade-in duration-150 shrink-0 ${
              feedback.type === 'SUCCESS'
                ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50'
                : feedback.type === 'WARN'
                ? 'bg-amber-950/90 text-amber-300 border-amber-500/50'
                : 'bg-rose-950/90 text-rose-300 border-rose-500/50'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Global Module Selector & Mode Tabs */}
        <div className="p-4 border-b border-slate-800/80 bg-slate-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <span className="text-xs font-mono font-bold text-slate-400 whitespace-nowrap">Target Module:</span>
            <select
              value={selectedModule?.id || ''}
              onChange={(e) => setSelectedModuleId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-semibold focus:border-cyan-400 focus:outline-none"
            >
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.id}) {m.id === 'MOD-M2-MEDIA' ? '★ M2 Player' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('RENAME')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'RENAME'
                  ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Rename
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('VISIBILITY')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'VISIBILITY'
                  ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              8-Tier Visibility
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ID_MIGRATION')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'ID_MIGRATION'
                  ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ID Migration
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('HISTORY')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'HISTORY'
                  ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              History ({historyList.length})
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {/* TAB 1: RENAME ENGINE */}
          {activeTab === 'RENAME' && selectedModule && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
                      Current Module Identity
                    </span>
                    <span className="text-base font-bold text-slate-100 font-mono">
                      {selectedModule.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-cyan-300 font-mono text-xs">
                      ID: {selectedModule.id}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-purple-300 font-mono text-xs">
                      Route: {selectedModule.navigation?.targetTab}
                    </span>
                  </div>
                </div>

                {/* Aliases Pill List */}
                <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-800/80">
                  <span className="text-[11px] font-mono text-slate-400">Backward-Compatibility Aliases:</span>
                  {(selectedModule.aliases || [selectedModule.name, selectedModule.id]).map((alias, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-[10px] font-mono text-slate-300"
                    >
                      {alias}
                    </span>
                  ))}
                </div>
              </div>

              {/* Rename Input */}
              <div className="space-y-2">
                <label className="block text-xs font-mono font-bold text-slate-300">
                  Enter New Authoritative Display Name:
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={newNameInput}
                    onChange={(e) => handleNameInputChange(e.target.value)}
                    placeholder="e.g. M2 Player"
                    className="flex-1 bg-slate-950 border border-slate-700 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:outline-none shadow-inner"
                  />
                  <button
                    type="button"
                    onClick={handleExecuteRename}
                    disabled={isRenaming || !renameValidation?.valid}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-slate-950 font-bold text-xs font-mono transition-all shadow-lg shadow-cyan-500/20 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 shrink-0"
                  >
                    {isRenaming ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    <span>Apply Synchronized Rename</span>
                  </button>
                </div>
              </div>

              {/* Pre-flight Reference Validation Preview */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    Pre-Flight Reference Synchronization Checklist (11 Layers)
                  </span>
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                      renameValidation?.valid
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                    }`}
                  >
                    {renameValidation?.valid ? 'VALIDATION PASSED' : 'VALIDATION BLOCKED'}
                  </span>
                </div>

                {/* Errors or Warnings */}
                {renameValidation?.errors && renameValidation.errors.length > 0 && (
                  <div className="p-2.5 rounded-lg bg-rose-950/50 border border-rose-500/40 text-rose-300 text-xs font-mono space-y-1">
                    {renameValidation.errors.map((err, i) => (
                      <div key={i}>• {err}</div>
                    ))}
                  </div>
                )}

                {renameValidation?.warnings && renameValidation.warnings.length > 0 && (
                  <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-500/30 text-amber-300 text-xs font-mono space-y-1">
                    {renameValidation.warnings.map((warn, i) => (
                      <div key={i}>⚠ {warn}</div>
                    ))}
                  </div>
                )}

                {/* Affected locations list */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                  {(renameValidation?.affectedLocations || []).map((loc, i) => (
                    <div
                      key={i}
                      className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center gap-2 text-slate-300"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span className="truncate">{loc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 8-TIER VISIBILITY MATRIX */}
          {activeTab === 'VISIBILITY' && selectedModule && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-mono font-bold text-slate-200">
                    8-Tier Hierarchical Visibility for: {selectedModule.name} ({selectedModule.id})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      m2VisibilityEngine.resetVisibility(selectedModule.id);
                      showToast(`Reset visibility for ${selectedModule.name} to default (All Visible).`);
                    }}
                    className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset to Defaults</span>
                  </button>
                </div>
              </div>

              {/* Invariant Note */}
              <div className="p-3 rounded-lg bg-cyan-950/30 border border-cyan-500/20 text-cyan-300 text-xs font-mono">
                🛡 <strong>M2 Invariant:</strong> Hiding an item does NOT delete it, uninstall it, remove data, or break APIs. When parent is hidden, children inherit the hidden state unless explicitly overridden.
              </div>

              {/* 8-Tier Interactive Controls */}
              <div className="space-y-3 font-mono">
                {/* Level 1: Module Level */}
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 text-[10px] font-bold border border-cyan-500/30">
                        TIER 1: MODULE
                      </span>
                      <span className="text-xs font-bold text-slate-100">Global Module Visibility</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Controls whether the module is visible in catalogs, all real modules, and general views.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const current = m2VisibilityEngine.isModuleVisible(selectedModule.id);
                      m2VisibilityEngine.setVisibility(selectedModule.id, 'MODULE', selectedModule.id, !current);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      m2VisibilityEngine.isModuleVisible(selectedModule.id)
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40 shadow-sm'
                        : 'bg-rose-950 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {m2VisibilityEngine.isModuleVisible(selectedModule.id) ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-emerald-400" /> Visible
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-rose-400" /> Hidden
                      </>
                    )}
                  </button>
                </div>

                {/* Level 2: Navbar Level */}
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 text-[10px] font-bold border border-purple-500/30">
                        TIER 2: NAVBAR
                      </span>
                      <span className="text-xs font-bold text-slate-100">Top Navigation Bar Tab</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Controls the tab appearance in the top header navbar track.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const current = m2VisibilityEngine.isNavbarVisible(selectedModule.id);
                      m2VisibilityEngine.setVisibility(selectedModule.id, 'NAVBAR', 'navbar', !current);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      m2VisibilityEngine.isNavbarVisible(selectedModule.id)
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                        : 'bg-rose-950 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {m2VisibilityEngine.isNavbarVisible(selectedModule.id) ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-emerald-400" /> Navbar Visible
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-rose-400" /> Navbar Hidden
                      </>
                    )}
                  </button>
                </div>

                {/* Level 3: Section Level */}
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 text-[10px] font-bold border border-blue-500/30">
                      TIER 3: SECTIONS
                    </span>
                    <span className="text-xs font-bold text-slate-100">Module Subsections & Panes</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {(selectedModule.ownedCmds?.[0]?.sections || [
                      { sectionId: 'SEC-01', sectionName: 'Primary Core Workspace' },
                      { sectionId: 'SEC-02', sectionName: 'Subsystems & Vault' },
                    ]).map((sec) => {
                      const isVis = m2VisibilityEngine.isSectionVisible(selectedModule.id, sec.sectionId);
                      return (
                        <div
                          key={sec.sectionId}
                          className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between"
                        >
                          <span className="text-xs text-slate-300 truncate">{sec.sectionName}</span>
                          <button
                            type="button"
                            onClick={() => {
                              m2VisibilityEngine.setVisibility(
                                selectedModule.id,
                                'SECTION',
                                sec.sectionId,
                                !isVis
                              );
                            }}
                            className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
                              isVis
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                                : 'bg-rose-950 text-rose-300 border border-rose-500/30'
                            }`}
                          >
                            {isVis ? 'Visible' : 'Hidden'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Level 4: Engine Level */}
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                        TIER 4: ENGINE
                      </span>
                      <span className="text-xs font-bold text-slate-100">Core Processing Engine Subsystem</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Controls visibility of engine runtime widgets and diagnostic gauges.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const isVis = m2VisibilityEngine.isEngineVisible(selectedModule.id, 'ENGINE_CORE');
                      m2VisibilityEngine.setVisibility(selectedModule.id, 'ENGINE', 'ENGINE_CORE', !isVis);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      m2VisibilityEngine.isEngineVisible(selectedModule.id, 'ENGINE_CORE')
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                        : 'bg-rose-950 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {m2VisibilityEngine.isEngineVisible(selectedModule.id, 'ENGINE_CORE') ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-emerald-400" /> Engine Visible
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-rose-400" /> Engine Hidden
                      </>
                    )}
                  </button>
                </div>

                {/* Level 5, 6, 7, 8 summary indicators */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold">TIER 5: FUNCTIONS</span>
                      <span className="text-xs text-slate-200">play(), pause(), export()</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/30">
                      Inherited / Active
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold">TIER 6: CARDS / PANELS</span>
                      <span className="text-xs text-slate-200">Catalog Card, Mini-Player</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/30">
                      Inherited / Active
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold">TIER 7: ACTIONS / CONTROLS</span>
                      <span className="text-xs text-slate-200">OPEN, SHARE, BACKUP, RESTORE</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/30">
                      Inherited / Active
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold">TIER 8: CHILD COMPONENTS</span>
                      <span className="text-xs text-slate-200">Overlays, Audio Visualizers</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/30">
                      Inherited / Active
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CONTROLLED ID MIGRATION */}
          {activeTab === 'ID_MIGRATION' && selectedModule && (
            <div className="space-y-4 font-mono">
              <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-300 text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  M2 Module ID Safety Directive
                </div>
                <p>
                  Never blindly replace a production Module ID. Controlled ID migration retains the previous ID in
                  aliases, ensures route continuity, updates registry indexes, and generates an automatic rollback snapshot.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Current ID</span>
                    <span className="text-sm font-bold text-slate-100">{selectedModule.id}</span>
                  </div>
                  <ArrowRight className="w-5 h-5 text-slate-600" />
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">New Migrated ID</span>
                    <input
                      type="text"
                      value={newIdInput}
                      onChange={(e) => handleIdInputChange(e.target.value)}
                      placeholder="e.g. MOD-M2-PLAYER"
                      className="bg-slate-900 border border-slate-700 text-cyan-300 px-3 py-1 rounded text-xs uppercase font-bold focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                {idValidation?.errors && idValidation.errors.length > 0 && (
                  <div className="p-2 rounded bg-rose-950/50 border border-rose-500/30 text-rose-300 text-xs">
                    {idValidation.errors.map((e, i) => (
                      <div key={i}>• {e}</div>
                    ))}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-800 flex justify-end">
                  <button
                    type="button"
                    onClick={handleExecuteIdMigration}
                    disabled={isMigratingId || !idValidation?.valid}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isMigratingId && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>Perform Controlled ID Migration</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: MIGRATION & AUDIT HISTORY */}
          {activeTab === 'HISTORY' && (
            <div className="space-y-3 font-mono">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <History className="w-4 h-4 text-cyan-400" />
                  Immutable Identity Migration & Rollback Ledger
                </span>
                <span className="text-[10px] text-slate-400">{historyList.length} Recorded Migrations</span>
              </div>

              {historyList.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-slate-950/40 border border-slate-800 text-xs text-slate-500">
                  No module identity migrations recorded yet in this session.
                </div>
              ) : (
                <div className="space-y-2">
                  {historyList.map((rec) => (
                    <div
                      key={rec.migrationId}
                      className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold">
                            {rec.fromName} → {rec.toName}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(rec.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300">{rec.notes}</p>
                        <div className="text-[10px] text-slate-500">
                          Snapshot: {rec.snapshotId} | Operator: {rec.operator}
                        </div>
                      </div>

                      {rec.rollbackAvailable && (
                        <button
                          type="button"
                          onClick={() => handleRollback(rec.snapshotId)}
                          className="px-3 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-300 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
                          <span>Rollback</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/70 flex items-center justify-between shrink-0">
          <span className="text-[11px] font-mono text-slate-400">
            Authoritative Single Source: <strong>m2AuthoritativeModuleRegistryService</strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
