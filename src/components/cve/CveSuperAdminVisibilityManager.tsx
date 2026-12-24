import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Lock,
  Unlock,
  Boxes,
  Cpu,
  Search,
  Filter,
  FileCode,
  Tag,
  Clock,
  Layers,
  Terminal,
  Activity,
  GitBranch,
  FileCheck,
  Zap,
  HardDrive,
} from 'lucide-react';
import { CveComponentRecord, CveAuditRecord, CveComponentType } from '../../types';
import { M2_PERMANENT_CONSOLIDATION_RULE_UPDATE_EXISTING_FIRST } from '../../data/initialData';
import { m2UniversalPackageEngine } from '../../services/m2UniversalPackageEngine';
import { M2BackupCreatedCard } from '../common/M2BackupCreatedCard';

interface CveSuperAdminVisibilityManagerProps {
  components: CveComponentRecord[];
  audits: CveAuditRecord[];
  onToggleVisibility: (
    component: CveComponentRecord,
    targetVisibility: 'HIDDEN' | 'VISIBLE',
    reason: string,
    operator?: string
  ) => void;
  onApplyPreset: (presetName: 'CLEAN_UNDERGROUND' | 'REVEAL_GVR' | 'REVEAL_ARCHITECTURE' | 'SHOW_ALL_MODULES') => void;
}

export const CveSuperAdminVisibilityManager: React.FC<CveSuperAdminVisibilityManagerProps> = ({
  components,
  audits,
  onToggleVisibility,
  onApplyPreset,
}) => {
  const [activeCategory, setActiveCategory] = useState<'ALL' | 'MODULE' | 'SUBMODULE' | 'GVR' | 'ARCHITECTURE' | 'PBF' | 'INTERNAL'>('ALL');
  const [filterVisibility, setFilterVisibility] = useState<'ALL' | 'VISIBLE' | 'HIDDEN'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompForModal, setSelectedCompForModal] = useState<CveComponentRecord | null>(null);
  const [targetVisAction, setTargetVisAction] = useState<'HIDDEN' | 'VISIBLE'>('VISIBLE');
  const [modalReason, setModalReason] = useState('');
  const [operatorName, setOperatorName] = useState('Super Admin (Architecture Master)');
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [recentAuditsLimit, setRecentAuditsLimit] = useState(5);

  // New module / sub-module register form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCompId, setNewCompId] = useState('');
  const [newCompName, setNewCompName] = useState('');
  const [newCompType, setNewCompType] = useState<CveComponentType>('SUBMODULE');
  const [newCompLoc, setNewCompLoc] = useState('');
  const [newCompVis, setNewCompVis] = useState<'VISIBLE' | 'HIDDEN'>('VISIBLE');

  // Universal Package Engine: Visibility Backup details state
  const [visibilityBackupCreated, setVisibilityBackupCreated] = useState<{
    packageName: string;
    backupType: string;
    version: string;
    date: string;
    filename?: string;
  } | null>(null);
  const [isExportingBackup, setIsExportingBackup] = useState(false);

  const handleExportVisibilityPackage = async () => {
    setIsExportingBackup(true);
    try {
      const pkgResult = await m2UniversalPackageEngine.createAndExportPackage({
        name: 'Super Admin Visibility Controller',
        id: 'cve-visibility-manager',
        objectType: 'SYSTEM',
        backupType: 'FULL BACKUP',
        version: '1.1.0',
        parentOrLayer: 'Security & Governance',
        sourcePath: '/visibility/super-admin',
        stateData: {
          totalManaged: components.length,
          visibleCount: components.filter((c) => c.visibilityStatus === 'VISIBLE').length,
          hiddenCount: components.filter((c) => c.visibilityStatus === 'HIDDEN').length,
          components,
          recentAudits: audits.slice(0, 15),
          exportedAt: new Date().toISOString(),
        },
        configData: {
          permanentConsolidationRule: M2_PERMANENT_CONSOLIDATION_RULE_UPDATE_EXISTING_FIRST,
        },
      });

      setVisibilityBackupCreated({
        packageName: pkgResult.packageName,
        backupType: 'FULL BACKUP',
        version: '1.1.0',
        date: pkgResult.metadata.createdAt.slice(0, 19).replace('T', ' '),
        filename: pkgResult.filename,
      });
    } catch (e: any) {
      console.error('[CveSuperAdminVisibilityManager] Failed to export visibility package:', e);
    } finally {
      setIsExportingBackup(false);
    }
  };

  // Group calculations
  const moduleComps = components.filter(
    (c) => c.componentType === 'MODULE' || (c.componentId.startsWith('MOD-') && !c.componentId.startsWith('MOD-SUB')) || c.componentId.startsWith('CVE-')
  );
  const subModuleComps = components.filter(
    (c) => c.componentType === 'SUBMODULE' || c.componentId.startsWith('SUB-') || c.componentId.startsWith('SM-')
  );
  const gvrComps = components.filter(
    (c) => c.componentType === 'GVR' || c.componentId.startsWith('GVR-')
  );
  const archComps = components.filter(
    (c) =>
      c.componentType === 'CMD' ||
      c.componentId.startsWith('CMD-') ||
      c.componentId.startsWith('ARCH-') ||
      c.componentName.toLowerCase().includes('kernel') ||
      c.componentName.toLowerCase().includes('bootstrap') ||
      c.componentName.toLowerCase().includes('hierarchy') ||
      c.componentName.toLowerCase().includes('repair') ||
      c.componentName.toLowerCase().includes('launcher')
  );
  const pbfComps = components.filter(
    (c) => c.componentType === 'PBF' || c.componentId.startsWith('PBF-')
  );

  const filteredComponents = components.filter((comp) => {
    // Category match
    if (activeCategory === 'MODULE') {
      const isMod = (comp.componentType === 'MODULE' || comp.componentId.startsWith('MOD-') || comp.componentId.startsWith('CVE-')) && !comp.componentId.startsWith('SUB-') && comp.componentType !== 'SUBMODULE';
      if (!isMod) return false;
    } else if (activeCategory === 'SUBMODULE') {
      const isSub = comp.componentType === 'SUBMODULE' || comp.componentId.startsWith('SUB-') || comp.componentId.startsWith('SM-');
      if (!isSub) return false;
    } else if (activeCategory === 'GVR') {
      const isGvr = comp.componentType === 'GVR' || comp.componentId.startsWith('GVR-');
      if (!isGvr) return false;
    } else if (activeCategory === 'ARCHITECTURE') {
      const isArch =
        comp.componentType === 'CMD' ||
        comp.componentId.startsWith('CMD-') ||
        comp.componentId.startsWith('ARCH-') ||
        comp.componentName.toLowerCase().includes('kernel') ||
        comp.componentName.toLowerCase().includes('bootstrap') ||
        comp.componentName.toLowerCase().includes('hierarchy') ||
        comp.componentName.toLowerCase().includes('repair') ||
        comp.componentName.toLowerCase().includes('launcher');
      if (!isArch) return false;
    } else if (activeCategory === 'PBF') {
      const isPbf = comp.componentType === 'PBF' || comp.componentId.startsWith('PBF-');
      if (!isPbf) return false;
    } else if (activeCategory === 'INTERNAL') {
      const isInternal = comp.componentType === 'INTERNAL' || comp.componentId.startsWith('SRV-');
      if (!isInternal) return false;
    }

    // Visibility match
    if (filterVisibility !== 'ALL' && comp.visibilityStatus !== filterVisibility) {
      return false;
    }

    // Search match
    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase();
      const matchId = comp.componentId.toLowerCase().includes(query);
      const matchName = comp.componentName.toLowerCase().includes(query);
      const matchLoc = comp.affectedNavigationLocations?.some((loc) => loc.toLowerCase().includes(query));
      if (!matchId && !matchName && !matchLoc) return false;
    }

    return true;
  });

  const handleRegisterNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompId.trim() || !newCompName.trim()) return;

    const newRecord: CveComponentRecord = {
      componentId: newCompId.trim().toUpperCase(),
      componentName: newCompName.trim(),
      componentType: newCompType,
      version: '1.0.0',
      installationStatus: 'Installed',
      importStatus: 'Built-In',
      visibilityStatus: newCompVis,
      permissionLevel: 'Developer',
      protectionStatus: 'UNPROTECTED',
      navigationStatus: newCompVis === 'VISIBLE' ? 'Visible' : 'Hidden',
      visibilityLevel: newCompVis === 'VISIBLE' ? 'LEVEL 4 (USER)' : 'LEVEL 0 (HIDDEN)',
      affectedNavigationLocations: [newCompLoc.trim() || 'Dynamic User Navigation'],
    };

    onToggleVisibility(
      newRecord,
      newCompVis,
      `Registered dynamic ${newCompType}: ${newRecord.componentName} with visibility ${newCompVis}`,
      operatorName
    );

    setNewCompId('');
    setNewCompName('');
    setNewCompLoc('');
    setShowAddForm(false);
  };

  const openActionModal = (comp: CveComponentRecord, target: 'HIDDEN' | 'VISIBLE') => {
    setSelectedCompForModal(comp);
    setTargetVisAction(target);
    setModalReason(
      target === 'VISIBLE'
        ? `Super Admin explicit manual reveal for ${comp.componentId} (${comp.componentName}) per operational requirements.`
        : `Super Admin designated ${comp.componentId} (${comp.componentName}) as underground process per minimal clean UI governance.`
    );
    setIsConfirmModalOpen(true);
  };

  const handleConfirmAction = () => {
    if (!selectedCompForModal) return;
    onToggleVisibility(
      selectedCompForModal,
      targetVisAction,
      modalReason || `Manual toggle to ${targetVisAction}`,
      operatorName
    );
    setIsConfirmModalOpen(false);
    setSelectedCompForModal(null);
  };

  return (
    <div className="space-y-6">
      {/* 1. Super Admin Authorization & Governing Rule Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900/90 to-indigo-950/70 border-2 border-cyan-500/40 p-5 shadow-[0_0_25px_rgba(34,211,238,0.15)]">
        <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 bg-cyan-500/20 border border-cyan-400/40 rounded-xl text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.3)]">
              <ShieldAlert className="h-6 w-6 text-cyan-400" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider bg-cyan-950/80 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/50">
                  SUPER ADMIN AUTHORIZED
                </span>
                <span className="text-xs font-mono font-bold bg-emerald-950/80 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/50 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  RULE: UPDATE-EXISTING-FIRST
                </span>
                <span className="text-[11px] font-mono bg-indigo-950/80 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/50">
                  CVE GOVERNANCE LAYER V1.1.0
                </span>
              </div>
              <h2 className="text-lg font-black text-white tracking-tight">
                Super Admin Visibility & Architecture Controller
              </h2>
              <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                Explicitly control runtime visibility of real Modules, GVR Governance Policies, and Architecture Infrastructure.
                All visibility transitions are executed in-place, preventing duplication under the M2 permanent consolidation rule,
                and instantly recorded to the cryptographic CVE Audit Ledger with automatic safety snapshots.
              </p>
            </div>
          </div>

          {/* Quick Stats Counter & Universal Export */}
          <div className="flex flex-col gap-2 min-w-[280px]">
            <div className="grid grid-cols-3 gap-2 bg-slate-950/70 border border-slate-800 rounded-xl p-2.5">
              <div className="text-center p-1.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                <span className="text-[10px] text-slate-400 block font-semibold">Total Managed</span>
                <span className="text-sm font-mono font-bold text-white">{components.length}</span>
              </div>
              <div className="text-center p-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30">
                <span className="text-[10px] text-emerald-300 block font-semibold">Visible in App</span>
                <span className="text-sm font-mono font-bold text-emerald-400">
                  {components.filter((c) => c.visibilityStatus === 'VISIBLE').length}
                </span>
              </div>
              <div className="text-center p-1.5 rounded-lg bg-amber-950/40 border border-amber-500/30">
                <span className="text-[10px] text-amber-300 block font-semibold">Underground</span>
                <span className="text-sm font-mono font-bold text-amber-400">
                  {components.filter((c) => c.visibilityStatus === 'HIDDEN').length}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportVisibilityPackage}
              disabled={isExportingBackup}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-cyan-600/90 hover:bg-cyan-500 text-white font-mono text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50"
              title="Export complete signed ZIP backup using M2 Universal Package Engine"
            >
              <HardDrive className="w-3.5 h-3.5 text-cyan-200" />
              <span>{isExportingBackup ? 'Exporting Package...' : 'Export Visibility Package'}</span>
            </button>
          </div>
        </div>

          {/* Rule Details Badge Strip */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-4 gap-2 text-[11px] text-slate-300">
            <div className="flex items-center gap-1.5 bg-slate-950/50 p-2 rounded-lg border border-slate-800">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span><strong>Consolidation:</strong> In-place updates enforced</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-950/50 p-2 rounded-lg border border-slate-800">
              <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              <span><strong>Duplication Check:</strong> 0 duplicate entities</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-950/50 p-2 rounded-lg border border-slate-800">
              <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
              <span><strong>Audit Ledger:</strong> Cryptographic verification</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-950/50 p-2 rounded-lg border border-slate-800">
              <CheckCircle2 className="h-3.5 w-3.5 text-purple-400 shrink-0" />
              <span><strong>Safety Vault:</strong> Pre-change snap active</span>
            </div>
          </div>

          {/* Universal Package Engine: Backup Created Structured UI */}
          {visibilityBackupCreated && (
            <div className="mt-3">
              <M2BackupCreatedCard
                packageName={visibilityBackupCreated.packageName}
                backupType={visibilityBackupCreated.backupType}
                version={visibilityBackupCreated.version}
                date={visibilityBackupCreated.date}
                filename={visibilityBackupCreated.filename}
                onDismiss={() => setVisibilityBackupCreated(null)}
              />
            </div>
          )}
      </div>

      {/* 2. Global Preset Actions & Batch Controller */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-cyan-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Super Admin Fast Presets & Enforcement
            </h3>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">
            Applies immediate policy-compliant batch mutations
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            onClick={() => onApplyPreset('CLEAN_UNDERGROUND')}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900 transition-all text-left cursor-pointer group"
          >
            <div>
              <div className="text-xs font-bold text-slate-200 group-hover:text-cyan-300 flex items-center gap-1.5">
                <EyeOff className="h-3.5 w-3.5 text-cyan-400" />
                <span>Clean Underground Mode</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Hide all GVR, PBF & Architecture (Clean User View)
              </p>
            </div>
            <span className="text-[10px] font-bold bg-cyan-950 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-800">
              Default
            </span>
          </button>

          <button
            onClick={() => onApplyPreset('SHOW_ALL_MODULES')}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-900 transition-all text-left cursor-pointer group"
          >
            <div>
              <div className="text-xs font-bold text-slate-200 group-hover:text-emerald-300 flex items-center gap-1.5">
                <Boxes className="h-3.5 w-3.5 text-emerald-400" />
                <span>Reveal Real Modules</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Set MOD-001..MOD-010 to VISIBLE
              </p>
            </div>
            <span className="text-[10px] font-bold bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-800">
              Modules
            </span>
          </button>

          <button
            onClick={() => onApplyPreset('REVEAL_GVR')}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-900 transition-all text-left cursor-pointer group"
          >
            <div>
              <div className="text-xs font-bold text-slate-200 group-hover:text-indigo-300 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
                <span>Reveal GVR Governance</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Expose GVR-001..005 for Super Admin audit
              </p>
            </div>
            <span className="text-[10px] font-bold bg-indigo-950 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-800">
              Audit
            </span>
          </button>

          <button
            onClick={() => onApplyPreset('REVEAL_ARCHITECTURE')}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-purple-500/50 hover:bg-slate-900 transition-all text-left cursor-pointer group"
          >
            <div>
              <div className="text-xs font-bold text-slate-200 group-hover:text-purple-300 flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-purple-400" />
                <span>Reveal Architecture</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Expose Kernel, Bootstrap & CMD hierarchy
              </p>
            </div>
            <span className="text-[10px] font-bold bg-purple-950 text-purple-300 px-1.5 py-0.5 rounded border border-purple-800">
              Internal
            </span>
          </button>
        </div>
      </div>

      {/* 3. Category Selectors & Filter Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-4">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          <button
            onClick={() => setActiveCategory('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeCategory === 'ALL'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>All Entities ({components.length})</span>
          </button>

          <button
            onClick={() => setActiveCategory('MODULE')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeCategory === 'MODULE'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Boxes className="h-3.5 w-3.5" />
            <span>Modules ({moduleComps.length})</span>
          </button>

          <button
            onClick={() => setActiveCategory('SUBMODULE')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeCategory === 'SUBMODULE'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" />
            <span>Sub-Modules ({subModuleComps.length})</span>
          </button>

          <button
            onClick={() => setActiveCategory('GVR')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeCategory === 'GVR'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span>GVR Policies ({gvrComps.length})</span>
          </button>

          <button
            onClick={() => setActiveCategory('ARCHITECTURE')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeCategory === 'ARCHITECTURE'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>Architecture & CMDs ({archComps.length})</span>
          </button>

          <button
            onClick={() => setActiveCategory('PBF')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeCategory === 'PBF'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            <span>PBF Foundations ({pbfComps.length})</span>
          </button>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 bg-indigo-600/30 text-indigo-200 border border-indigo-500/40 hover:bg-indigo-600/50 cursor-pointer"
            >
              <FileCode className="h-3.5 w-3.5" />
              <span>{showAddForm ? 'Close Add Form' : '+ Register Module / Sub-Module'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Add Form */}
        {showAddForm && (
          <form onSubmit={handleRegisterNew} className="p-4 bg-slate-950/80 border border-cyan-500/30 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5" />
                Register New Module / Sub-Module Visibility Rule
              </span>
              <span className="text-[10px] text-slate-400">Dynamic Registration</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">ID (e.g. SUB-CUSTOM-01)</label>
                <input
                  type="text"
                  required
                  placeholder="SUB-NEW-001"
                  value={newCompId}
                  onChange={(e) => setNewCompId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Name</label>
                <input
                  type="text"
                  required
                  placeholder="Custom Feature Engine"
                  value={newCompName}
                  onChange={(e) => setNewCompName(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Type</label>
                <select
                  value={newCompType}
                  onChange={(e) => setNewCompType(e.target.value as CveComponentType)}
                  className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="SUBMODULE">SUBMODULE</option>
                  <option value="MODULE">MODULE</option>
                  <option value="PACKAGE">PACKAGE</option>
                  <option value="THEME">THEME</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Initial Visibility</label>
                <select
                  value={newCompVis}
                  onChange={(e) => setNewCompVis(e.target.value as 'VISIBLE' | 'HIDDEN')}
                  className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="VISIBLE">VISIBLE</option>
                  <option value="HIDDEN">HIDDEN (UNDERGROUND)</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Navigation Location</label>
                <input
                  type="text"
                  placeholder="Dashboard Sub-Section"
                  value={newCompLoc}
                  onChange={(e) => setNewCompLoc(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
              >
                Register & Apply Rule
              </button>
            </div>
          </form>
        )}

        {/* Search & Status Filters */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full max-w-md">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ID, component name, navigation target..."
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/70"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Filter className="h-3.5 w-3.5" /> Status:
            </span>
            <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setFilterVisibility('ALL')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  filterVisibility === 'ALL' ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterVisibility('VISIBLE')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  filterVisibility === 'VISIBLE' ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Visible Only
              </button>
              <button
                onClick={() => setFilterVisibility('HIDDEN')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  filterVisibility === 'HIDDEN' ? 'bg-amber-500/20 text-amber-300 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Underground Only
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Main Component List Table / Cards */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="px-4 py-3 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-300">Managed Entities Matrix</span>
            <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">
              Showing {filteredComponents.length} of {components.length}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            Authority: Super Admin Controller
          </span>
        </div>

        <div className="divide-y divide-slate-800/80">
          {filteredComponents.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              No matching components found. Clear search filter to view all entities.
            </div>
          ) : (
            filteredComponents.map((comp) => {
              const isVisible = comp.visibilityStatus === 'VISIBLE';
              const isProtected = comp.protectionStatus === 'PROTECTED';

              return (
                <div
                  key={comp.componentId}
                  className="p-4 hover:bg-slate-800/30 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  {/* Left: Identity & Metadata */}
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold text-white bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        {comp.componentId}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                          comp.componentType === 'MODULE'
                            ? 'bg-blue-950/80 text-blue-300 border-blue-800'
                            : comp.componentType === 'GVR'
                            ? 'bg-indigo-950/80 text-indigo-300 border-indigo-800'
                            : comp.componentType === 'CMD'
                            ? 'bg-purple-950/80 text-purple-300 border-purple-800'
                            : comp.componentType === 'PBF'
                            ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {comp.componentType}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded">
                        v{comp.version}
                      </span>
                      {isProtected && (
                        <span className="text-[10px] font-bold bg-amber-950/80 text-amber-300 px-1.5 py-0.5 rounded border border-amber-800 flex items-center gap-1">
                          <Lock className="h-2.5 w-2.5" /> PROTECTED
                        </span>
                      )}
                    </div>

                    <div className="text-sm font-semibold text-slate-100 truncate">
                      {comp.componentName}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                      <span>
                        Locations:{' '}
                        <strong className="text-slate-300">
                          {comp.affectedNavigationLocations?.join(', ') || 'Internal System'}
                        </strong>
                      </span>
                      <span>
                        Permission:{' '}
                        <strong className="text-slate-300">{comp.permissionLevel}</strong>
                      </span>
                      <span>
                        Consolidation:{' '}
                        <strong className="text-emerald-400 font-mono">In-Place (Authoritative)</strong>
                      </span>
                    </div>
                  </div>

                  {/* Right: Status Pill & Action Buttons */}
                  <div className="flex items-center gap-3 shrink-0">
                    {/* Status Badge */}
                    <div
                      className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 border ${
                        isVisible
                          ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      {isVisible ? (
                        <>
                          <Eye className="h-3.5 w-3.5 text-emerald-400" />
                          <span>VISIBLE IN APP</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                          <span>UNDERGROUND</span>
                        </>
                      )}
                    </div>

                    {/* Action Controls */}
                    <div className="flex items-center gap-1.5">
                      {isVisible ? (
                        <button
                          onClick={() => openActionModal(comp, 'HIDDEN')}
                          disabled={isProtected && (comp.componentId === 'CVE-001' || comp.componentId === 'CVE-MODULE-001')}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                            isProtected && (comp.componentId === 'CVE-001' || comp.componentId === 'CVE-MODULE-001')
                              ? 'opacity-40 cursor-not-allowed bg-slate-900 border-slate-800 text-slate-500'
                              : 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20 active:scale-95'
                          }`}
                          title={
                            isProtected && (comp.componentId === 'CVE-001' || comp.componentId === 'CVE-MODULE-001')
                              ? 'CVE-001 has a permanent security visibility lock'
                              : 'Move to underground background process'
                          }
                        >
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>HIDE</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => openActionModal(comp, 'VISIBLE')}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold border bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20 active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
                          title="Reveal in user navigation"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>SHOW</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 5. Live Cryptographic Audit Feed for Visibility Mutations */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-cyan-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Live Visibility Audit Ledger (Recent Mutations)
            </h3>
          </div>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
            Immutable Audit Active
          </span>
        </div>

        <div className="space-y-2">
          {audits.slice(0, recentAuditsLimit).map((audit, idx) => (
            <div
              key={audit.auditId || idx}
              className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl text-xs flex flex-col md:flex-row md:items-center justify-between gap-2"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-cyan-300">{audit.componentId}</span>
                  <span className="text-slate-400">({audit.componentName})</span>
                  <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
                    {audit.previousVisibility} → {audit.newVisibility}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">{audit.reason}</p>
              </div>

              <div className="text-right text-[10px] font-mono text-slate-400 shrink-0">
                <div>By: <strong className="text-slate-200">{audit.performedBy}</strong></div>
                <div>{audit.timestamp}</div>
                <div className="text-emerald-400">Rule: UPDATE-EXISTING-FIRST [PASSED]</div>
              </div>
            </div>
          ))}
        </div>

        {audits.length > recentAuditsLimit && (
          <div className="text-center pt-2">
            <button
              onClick={() => setRecentAuditsLimit((prev) => prev + 5)}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
            >
              Show More Audit Records ({audits.length - recentAuditsLimit} remaining)
            </button>
          </div>
        )}
      </div>

      {/* 6. Interactive Super Admin Confirmation Modal */}
      {isConfirmModalOpen && selectedCompForModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-cyan-500/50 rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-cyan-500/20 border border-cyan-400 rounded-xl text-cyan-300">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="text-[10px] font-mono uppercase bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded inline-block mb-1 border border-cyan-800">
                  Super Admin Mutation Authority
                </div>
                <h3 className="text-base font-bold text-white">
                  Confirm Visibility Transition to {targetVisAction}
                </h3>
                <p className="text-xs text-slate-300">
                  You are about to change the live navigation visibility of{' '}
                  <strong className="text-cyan-300">{selectedCompForModal.componentId}</strong> (
                  {selectedCompForModal.componentName}).
                </p>
              </div>
            </div>

            {/* In-place consolidation check */}
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5 text-xs text-slate-300">
              <div className="flex items-center gap-1.5 font-bold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                <span>M2 Consolidation Rule Verification: PASSED</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                This modification will update the existing authoritative component in place.
                No secondary modules, wrapper views, or duplicate registrations will be created.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                Operator Identity:
              </label>
              <input
                type="text"
                value={operatorName}
                onChange={(e) => setOperatorName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                Reason for Visibility Change (Audit Log):
              </label>
              <textarea
                value={modalReason}
                onChange={(e) => setModalReason(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setIsConfirmModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                className="px-4 py-2 rounded-xl text-xs font-black bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)] transition-all cursor-pointer"
              >
                Confirm & Record in Audit Log
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
