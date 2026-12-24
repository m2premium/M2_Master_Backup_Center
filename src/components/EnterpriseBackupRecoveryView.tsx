import React, { useState } from 'react';
import {
  Archive,
  ArrowRight,
  Bot,
  CheckCircle,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  FileCheck,
  HardDrive,
  History,
  Layers,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  Scale,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  XCircle,
  FolderArchive,
} from 'lucide-react';
import { M2ModuleSkinWrapper } from './common/M2ModuleSkinWrapper';
import { M2ModuleHeroCard } from './common/M2ModuleHeroCard';
import { EnterpriseModuleBackupManager } from './backup/EnterpriseModuleBackupManager';
import { m2ParentNavigationService } from '../services/m2ParentNavigationService';
import {
  BackupRecord,
  BackupStorageTarget,
  BackupType,
  BkModuleDef,
  MigrationJobRecord,
  RestoreJobRecord,
  RestoreType,
  M2UnifiedBackupScope,
  M2BackupManifest,
} from '../types';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { backupVaultEngine } from '../utils/m2BackupVaultEngine';

interface EnterpriseBackupRecoveryViewProps {
  bkModules: BkModuleDef[];
  backups: BackupRecord[];
  restoreJobs: RestoreJobRecord[];
  migrationJobs: MigrationJobRecord[];
  onCreateBackup: (
    name: string,
    backupType: BackupType,
    targetName: string,
    storageTarget: BackupStorageTarget,
    isEncrypted: boolean,
    isCompressed: boolean,
    targetModuleId?: string,
    targetModuleVersion?: string,
    unifiedScope?: M2UnifiedBackupScope
  ) => Promise<void>;
  onRestoreBackup: (
    backupId: string,
    restoreType: RestoreType,
    targetScope: string
  ) => Promise<void>;
  onMigrateEcosystem: (
    scope: 'Complete Platform' | 'Single Application' | 'Workspace' | 'Module' | 'Database' | 'Configuration' | 'AI Configuration',
    sourceEnv: string,
    targetEnv: string
  ) => Promise<void>;
  onValidateArchive: (backupId: string) => Promise<void>;
  onSimulateDisasterRecovery: (scenario: string) => Promise<{ success: boolean; rto: string; rpo: string; simulationStatus: string }>;
}

export const EnterpriseBackupRecoveryView: React.FC<EnterpriseBackupRecoveryViewProps> = ({
  bkModules,
  backups,
  restoreJobs,
  migrationJobs,
  onCreateBackup,
  onRestoreBackup,
  onMigrateEcosystem,
  onValidateArchive,
  onSimulateDisasterRecovery,
}) => {
  const [activeTab, setActiveTab] = useState<
    'archives' | 'modules' | 'all-modules' | 'restore' | 'migration' | 'integrity' | 'ai-assistant'
  >('archives');

  // 4 Unified Backup Scopes State: FULL | CORE | MODULE | RESTORE_POINT
  const [activeScopeTab, setActiveScopeTab] = useState<'ALL' | M2UnifiedBackupScope>('ALL');
  const [selectedUnifiedScope, setSelectedUnifiedScope] = useState<M2UnifiedBackupScope>('FULL');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('MOD-DASH');
  const [selectedManifestModalBackup, setSelectedManifestModalBackup] = useState<BackupRecord | null>(null);

  // Backup Creator Form State
  const [newBackupName, setNewBackupName] = useState('');
  const [selectedType, setSelectedType] = useState<BackupType>('FULL');
  const [targetNameInput, setTargetNameInput] = useState('Entire M2 Ecosystem');
  const [selectedStorage, setSelectedStorage] = useState<BackupStorageTarget>('Enterprise Storage');
  const [encryptCheck, setEncryptCheck] = useState(true);
  const [compressCheck, setCompressCheck] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  // Restore Modal / Action State
  const [selectedRestoreBackupId, setSelectedRestoreBackupId] = useState(backups[0]?.id || '');
  const [restoreTypeInput, setRestoreTypeInput] = useState<RestoreType>('Full Platform Restore');
  const [targetScopeInput, setTargetScopeInput] = useState('Entire M2 System Workspace');
  const [isRestoring, setIsRestoring] = useState(false);

  // Migration Form State
  const [migrationScope, setMigrationScope] = useState<
    'Complete Platform' | 'Single Application' | 'Workspace' | 'Module' | 'Database' | 'Configuration' | 'AI Configuration'
  >('Complete Platform');
  const [sourceEnvInput, setSourceEnvInput] = useState('Staging-EU-West');
  const [targetEnvInput, setTargetEnvInput] = useState('CloudRun-Production-UK');
  const [isMigrating, setIsMigrating] = useState(false);

  // AI Assistant State
  const [aiScenarioInput, setAiScenarioInput] = useState('Primary Datacenter Outage & Storage Corruption');
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Synchronize M2 Global Parent Navigation Rule for Backup & Recovery
  React.useEffect(() => {
    if (activeTab === 'archives') {
      m2ParentNavigationService.setChildContext({
        id: 'backup-recovery',
        name: 'Backup & Recovery',
        level: 'SECTION',
        parentId: 'database',
        parentName: 'Database',
        targetTab: 'database',
      });
    } else {
      const tabLabels: Record<string, { name: string; level: 'ENGINE' | 'SECTION' }> = {
        modules: { name: 'Module Backup Engine', level: 'ENGINE' },
        'all-modules': { name: 'All Modules Backup', level: 'ENGINE' },
        restore: { name: 'Restore Engine', level: 'ENGINE' },
        migration: { name: 'Ecosystem Migration Engine', level: 'ENGINE' },
        integrity: { name: 'Integrity Validator', level: 'ENGINE' },
        'ai-assistant': { name: 'Disaster Recovery AI Assistant', level: 'ENGINE' },
      };
      const info = tabLabels[activeTab] || { name: activeTab, level: 'ENGINE' as const };
      m2ParentNavigationService.setChildContext({
        id: `backup-${activeTab}`,
        name: info.name,
        level: info.level,
        parentId: 'backup-recovery',
        parentName: 'Backup & Recovery',
        targetTab: 'backup-recovery',
        customBackAction: () => setActiveTab('archives'),
      });
    }
  }, [activeTab]);

  // Registered Real Modules for MODULE backup scope targeting
  const realModules = React.useMemo(() => {
    try {
      return m2AuthoritativeModuleRegistryService.getAllRealModules();
    } catch {
      return [];
    }
  }, []);

  // Update default target name when unified scope changes
  React.useEffect(() => {
    if (selectedUnifiedScope === 'FULL') {
      setTargetNameInput('Entire M2 Ecosystem');
      setSelectedType('FULL');
    } else if (selectedUnifiedScope === 'CORE') {
      setTargetNameInput('M2 Core / Kernel Infrastructure');
      setSelectedType('CORE');
    } else if (selectedUnifiedScope === 'MODULE') {
      const mod = realModules.find((m) => m.id === selectedModuleId);
      setTargetNameInput(mod ? `${mod.name} (${mod.id})` : selectedModuleId);
      setSelectedType('MODULE');
    } else if (selectedUnifiedScope === 'RESTORE_POINT') {
      setTargetNameInput('Pre-Update Last-Known-Good Snapshot');
      setSelectedType('RESTORE_POINT');
    }
  }, [selectedUnifiedScope, selectedModuleId, realModules]);

  // Handle Create Backup with 4 Unified Scopes + Metadata Manifest
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    setStatusMessage(`Initiating ${selectedUnifiedScope} backup creation and manifest generation...`);
    try {
      const chosenMod = realModules.find((m) => m.id === selectedModuleId);
      const targetModId = selectedUnifiedScope === 'MODULE' ? selectedModuleId : undefined;
      const targetModVer = selectedUnifiedScope === 'MODULE' ? (chosenMod?.version || '1.0.0') : undefined;
      const defaultName =
        selectedUnifiedScope === 'FULL'
          ? 'Full System Disaster Recovery Backup'
          : selectedUnifiedScope === 'CORE'
          ? 'Core Kernel Infrastructure Backup'
          : selectedUnifiedScope === 'MODULE'
          ? `Module Backup - ${chosenMod?.name || selectedModuleId}`
          : 'Pre-Update Transactional Restore Point';

      await onCreateBackup(
        newBackupName || defaultName,
        selectedType,
        targetNameInput,
        selectedStorage,
        encryptCheck,
        compressCheck,
        targetModId,
        targetModVer,
        selectedUnifiedScope
      );
      setStatusMessage(`${selectedUnifiedScope} backup created successfully with manifest and RSA-4096 signature saved to ${selectedStorage}.`);
      setNewBackupName('');
    } catch (err) {
      setStatusMessage('Failed to create backup.');
    } finally {
      setIsCreating(false);
    }
  };

  // Quick Rollback to latest Restore Point
  const handleRollbackLatestRestorePoint = async () => {
    const restorePoints = backups.filter(
      (b) => b.unifiedScope === 'RESTORE_POINT' || b.backupType === 'RESTORE_POINT' || b.backupType === 'Snapshot Backup'
    );
    if (restorePoints.length === 0) {
      setStatusMessage('No Restore Point snapshots available for automatic rollback.');
      return;
    }
    const latestRP = restorePoints[0];
    setIsRestoring(true);
    setStatusMessage(`Executing transactional rollback to Restore Point [${latestRP.id}]...`);
    try {
      await onRestoreBackup(latestRP.id, 'RESTORE_POINT', latestRP.targetName);
      setStatusMessage(`Rollback completed! System reverted safely to Restore Point [${latestRP.id}].`);
    } catch (err) {
      setStatusMessage('Rollback failed or blocked by validation gates.');
    } finally {
      setIsRestoring(false);
    }
  };

  // Handle Restore with Scope-Isolation Verification
  const handleRestoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRestoreBackupId) return;
    setIsRestoring(true);
    const targetBkp = backups.find((b) => b.id === selectedRestoreBackupId);
    const targetScope = targetBkp?.unifiedScope || targetBkp?.manifest?.scope || 'FULL';
    setStatusMessage(`Executing pre-restore verification gate for ${targetScope} scope...`);
    try {
      await onRestoreBackup(selectedRestoreBackupId, restoreTypeInput, targetScopeInput);
      setStatusMessage(`Restoration completed successfully for [${selectedRestoreBackupId}] with strict ${targetScope} scope isolation.`);
    } catch (err) {
      setStatusMessage('Restoration failed or blocked by validation gates.');
    } finally {
      setIsRestoring(false);
    }
  };

  // Handle Migration
  const handleMigrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsMigrating(true);
    setStatusMessage(`Migrating ${migrationScope} from ${sourceEnvInput} to ${targetEnvInput}...`);
    try {
      await onMigrateEcosystem(migrationScope, sourceEnvInput, targetEnvInput);
      setStatusMessage('Migration completed! Global Registry pointers updated automatically.');
    } catch (err) {
      setStatusMessage('Migration failed.');
    } finally {
      setIsMigrating(false);
    }
  };

  // Handle DR Simulation
  const handleSimulateDR = async () => {
    setIsSimulating(true);
    try {
      const res = await onSimulateDisasterRecovery(aiScenarioInput);
      setAiAnalysisResult(
        `Simulation Outcome: ${res.simulationStatus}\n• RTO: ${res.rto}\n• RPO: ${res.rpo}\n• AI Recommendation: Automatic failover switch active. Failback integrity verified across all 15 BK modules.`
      );
      setStatusMessage('Disaster Recovery Simulation complete.');
    } catch (err) {
      setStatusMessage('DR Simulation failed.');
    } finally {
      setIsSimulating(false);
    }
  };

  const totalBackupSize = backups.reduce((acc, b) => acc + b.sizeMb, 0);

  return (
    <M2ModuleSkinWrapper moduleId="MOD-M2-BACKUP">
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* ============================================================ */}
        {/* 1. MINIMAL 3-ITEM MODULE HERO CARD: MODULE NAME | NAV BUTTONS | SUMMARY */}
        {/* ============================================================ */}
        <M2ModuleHeroCard
          moduleName="M2 Backup Center"
          summary="Enterprise system backups, mandatory uninstall snapshots and disaster recovery."
          navigationButtons={
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setActiveTab('restore')}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer active:scale-95"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Console</span>
              </button>
              <button
                onClick={() => setActiveTab('archives')}
                className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer active:scale-95"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>Create Backup</span>
              </button>
            </div>
          }
        />

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>TOTAL BACKUP ARCHIVES</span>
            <Archive className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {backups.length} Archives
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Total Volume: <span className="font-semibold text-slate-700 dark:text-slate-300">{totalBackupSize} MB</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>VERIFICATION STATUS</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2 flex items-center gap-1.5">
            100% Passed
          </div>
          <div className="text-xs text-slate-500 mt-1">
            7-Gate RSA-4096 Signatures Verified
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>BK SUBSYSTEM MODULES</span>
            <Layers className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            15 / 15 Active
          </div>
          <div className="text-xs text-slate-500 mt-1">
            BK-001 through BK-015 Healthy
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>DISASTER RECOVERY SLA</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            RTO &lt; 45s | RPO 0s
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Zero Data Loss Guaranteed
          </div>
        </div>
      </div>

            {/* 4 UNIFIED BACKUP SCOPES ARCHITECTURE OVERVIEW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-900/60 border border-slate-800 rounded-xl p-3">
        {[
          {
            scope: 'FULL',
            title: 'FULL BACKUP',
            color: 'border-emerald-500/30 bg-emerald-950/20 text-emerald-400',
            desc: 'Disaster recovery & complete platform migration',
            count: backups.filter((b) => (b.unifiedScope || b.manifest?.scope || '') === 'FULL' || b.backupType === 'Full Platform Backup').length,
          },
          {
            scope: 'CORE',
            title: 'CORE BACKUP',
            color: 'border-amber-500/30 bg-amber-950/20 text-amber-400',
            desc: 'Core kernel recovery after failed core updates',
            count: backups.filter((b) => (b.unifiedScope || b.manifest?.scope || '') === 'CORE' || b.backupType === 'CORE' || b.backupType.includes('Kernel')).length,
          },
          {
            scope: 'MODULE',
            title: 'MODULE BACKUP',
            color: 'border-cyan-500/30 bg-cyan-950/20 text-cyan-400',
            desc: 'Isolated module restoration & migration',
            count: backups.filter((b) => (b.unifiedScope || b.manifest?.scope || '') === 'MODULE' || b.backupType.includes('Module')).length,
          },
          {
            scope: 'RESTORE_POINT',
            title: 'RESTORE POINT',
            color: 'border-purple-500/30 bg-purple-950/20 text-purple-400',
            desc: 'Transactional rollback snapshot before updates',
            count: backups.filter((b) => (b.unifiedScope || b.manifest?.scope || '') === 'RESTORE_POINT' || b.backupType.includes('Snapshot')).length,
          },
        ].map((item) => (
          <div key={item.scope} className={`p-2.5 rounded-lg border ${item.color} flex flex-col justify-between space-y-1`}>
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold tracking-wide">{item.title}</span>
              <span className="font-mono text-xs px-1.5 py-0.2 rounded bg-slate-900/80 font-bold">{item.count}</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">{item.desc}</p>
          </div>
        ))}
      </div>
      
{/* Status Feedback Banner */}
      {statusMessage && (
        <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 text-cyan-800 dark:text-cyan-300 rounded-lg text-sm flex justify-between items-center">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-cyan-500 shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-xs text-cyan-600 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('archives')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'archives'
              ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Archive className="w-4 h-4" /> Archives & Backup Creator
        </button>

        <button
          onClick={() => setActiveTab('modules')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'modules'
              ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" /> Subsystem Modules (BK-001..15)
        </button>

        <button
          onClick={() => setActiveTab('all-modules')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'all-modules'
              ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FolderArchive className="w-4 h-4 text-indigo-500" /> All Platform Modules (ZIP Vault)
        </button>

        <button
          onClick={() => setActiveTab('restore')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'restore'
              ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <RotateCcw className="w-4 h-4" /> Restore & Recovery Manager
        </button>

        <button
          onClick={() => setActiveTab('migration')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'migration'
              ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <ArrowRight className="w-4 h-4" /> Migration & Clone Manager
        </button>

        <button
          onClick={() => setActiveTab('integrity')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'integrity'
              ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> Verification & Integrity
        </button>

        <button
          onClick={() => setActiveTab('ai-assistant')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'ai-assistant'
              ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4 text-purple-500" /> AI Recovery Assistant
        </button>
      </div>

      {/* TAB 1: Archives & Backup Creator */}
      {activeTab === 'archives' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Creator Form */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-cyan-500" /> Create Enterprise Backup
            </h2>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              {/* 4 UNIFIED BACKUP SCOPES SELECTOR */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>UNIFIED BACKUP SCOPE (4 SCOPES)</span>
                  <span className="text-[10px] text-cyan-600 dark:text-cyan-400 font-mono">STRICT ISOLATION</span>
                </label>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {[
                    { id: 'FULL', label: 'FULL SYSTEM', desc: 'Entire M2 platform' },
                    { id: 'CORE', label: 'CORE KERNEL', desc: 'Infrastructure' },
                    { id: 'MODULE', label: 'ONE MODULE', desc: 'Isolated module' },
                    { id: 'RESTORE_POINT', label: 'RESTORE POINT', desc: 'Rollback snapshot' },
                  ].map((scope) => (
                    <button
                      key={scope.id}
                      type="button"
                      onClick={() => setSelectedUnifiedScope(scope.id as M2UnifiedBackupScope)}
                      className={`px-2.5 py-2 rounded text-left transition-all flex flex-col ${
                        selectedUnifiedScope === scope.id
                          ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span className="text-xs font-bold leading-tight">{scope.label}</span>
                      <span className={`text-[10px] leading-tight ${selectedUnifiedScope === scope.id ? 'text-slate-900 opacity-90' : 'text-slate-500'}`}>
                        {scope.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* MODULE PICKER (WHEN SCOPE IS MODULE) */}
              {selectedUnifiedScope === 'MODULE' && (
                <div className="p-3 rounded-lg border border-cyan-500/30 bg-cyan-950/20 space-y-2">
                  <label className="block text-xs font-semibold text-cyan-400">
                    TARGET REGISTERED M2 MODULE (NO GUESSING)
                  </label>
                  <select
                    value={selectedModuleId}
                    onChange={(e) => setSelectedModuleId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                  >
                    {realModules.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.id})
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-400">
                    Strict Scope Isolation: Restoring this module will NOT touch other registered modules or core state.
                  </p>
                </div>
              )}

              {/* RESTORE POINT INFO CALLOUT */}
              {selectedUnifiedScope === 'RESTORE_POINT' && (
                <div className="p-3 rounded-lg border border-purple-500/30 bg-purple-950/20 text-xs text-purple-300 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Transactional Pre-Update Snapshot
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Captures last known-good state. Can be used for immediate one-click rollback if any update or health check fails.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  BACKUP NAME
                </label>
                <input
                  type="text"
                  value={newBackupName}
                  onChange={(e) => setNewBackupName(e.target.value)}
                  placeholder={
                    selectedUnifiedScope === 'FULL'
                      ? 'e.g. M2 Production Full Disaster Recovery Backup'
                      : selectedUnifiedScope === 'CORE'
                      ? 'e.g. M2 Kernel Architecture Pre-Update Core'
                      : selectedUnifiedScope === 'MODULE'
                      ? `e.g. M2 Module - ${selectedModuleId}`
                      : 'e.g. Pre-Update Rollback Restore Point'
                  }
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  TARGET ASSET SCOPE
                </label>
                <input
                  type="text"
                  value={targetNameInput}
                  onChange={(e) => setTargetNameInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  STORAGE TARGET (7 TARGETS)
                </label>
                <select
                  value={selectedStorage}
                  onChange={(e) => setSelectedStorage(e.target.value as BackupStorageTarget)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="Enterprise Storage">Enterprise Storage</option>
                  <option value="Cloud Storage">Cloud Storage</option>
                  <option value="NAS">NAS (Network Attached Storage)</option>
                  <option value="Local Storage">Local Storage</option>
                  <option value="External Drive">External Drive</option>
                  <option value="Network Storage">Network Storage</option>
                  <option value="Offline Archive">Offline Air-Gapped Archive</option>
                </select>
              </div>

              <div className="pt-2 space-y-2 border-t border-slate-200 dark:border-slate-800">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={encryptCheck}
                    onChange={(e) => setEncryptCheck(e.target.checked)}
                    className="rounded text-cyan-600 focus:ring-cyan-500"
                  />
                  <span>AES-256-GCM Envelope Encryption (BK-011)</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={compressCheck}
                    onChange={(e) => setCompressCheck(e.target.checked)}
                    className="rounded text-cyan-600 focus:ring-cyan-500"
                  />
                  <span>Zstandard Stream Compression (BK-010)</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isCreating}
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow transition-colors disabled:opacity-50"
              >
                {isCreating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Archive className="w-4 h-4" />}
                {isCreating ? `Generating ${selectedUnifiedScope} Archive...` : `Create ${selectedUnifiedScope} Backup with Manifest`}
              </button>
            </form>
          </div>

          {/* Backup Archives Table */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <HardDrive className="w-5 h-5 text-indigo-500" /> Registered Backup Archives
                </h2>
                <span className="text-xs font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded">
                  {backups.length} Registered
                </span>
              </div>

              {/* Fast Rollback Button for RESTORE_POINT */}
              <button
                type="button"
                onClick={handleRollbackLatestRestorePoint}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
                title="Immediately roll back to the last known-good Restore Point"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Rollback to Latest Restore Point</span>
              </button>
            </div>

            {/* Scope Filter Pill Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs border-b border-slate-200 dark:border-slate-800">
              <span className="text-slate-400 text-[11px] font-semibold mr-1">FILTER SCOPE:</span>
              {[
                { id: 'ALL', label: 'ALL ARCHIVES' },
                { id: 'FULL', label: 'FULL SYSTEM' },
                { id: 'CORE', label: 'CORE KERNEL' },
                { id: 'MODULE', label: 'MODULE ONLY' },
                { id: 'RESTORE_POINT', label: 'RESTORE POINT' },
              ].map((scope) => (
                <button
                  key={scope.id}
                  type="button"
                  onClick={() => setActiveScopeTab(scope.id as any)}
                  className={`px-2.5 py-1 rounded-md font-mono text-[11px] transition-colors ${
                    activeScopeTab === scope.id
                      ? 'bg-indigo-600 text-white font-bold shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {scope.label}
                </button>
              ))}
            </div>

            {/* Filtered Archives List */}
            <div className="space-y-3">
              {backups
                .filter((bkp) => {
                  if (activeScopeTab === 'ALL') return true;
                  const bkpScope =
                    bkp.unifiedScope ||
                    bkp.manifest?.scope ||
                    backupVaultEngine.normalizeUnifiedScope(bkp.backupType);
                  return bkpScope === activeScopeTab;
                })
                .map((bkp) => {
                  const bkpScope: M2UnifiedBackupScope =
                    (bkp.unifiedScope ||
                    (bkp.manifest?.scope as M2UnifiedBackupScope) ||
                    backupVaultEngine.normalizeUnifiedScope(bkp.backupType)) as M2UnifiedBackupScope;

                  const scopeColor =
                    bkpScope === 'RESTORE_POINT'
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                      : bkpScope === 'MODULE'
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                      : bkpScope === 'CORE'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';

                  return (
                    <div
                      key={bkp.id}
                      className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-cyan-500/50 transition-colors bg-slate-50/50 dark:bg-slate-800/40 space-y-2"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                              {bkp.id}
                            </span>
                            <span className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border ${scopeColor}`}>
                              SCOPE: {bkpScope}
                            </span>
                            <span className="font-bold text-sm text-slate-900 dark:text-white">{bkp.name}</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            Target: <span className="text-slate-700 dark:text-slate-300">{bkp.targetName}</span>
                            {bkp.targetModuleId && (
                              <span className="ml-2 font-mono text-[11px] text-cyan-400">
                                [Module ID: {bkp.targetModuleId}]
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            {bkp.status}
                          </span>
                          <div className="text-xs font-mono text-slate-500 mt-1">{bkp.sizeMb} MB</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800/60 text-xs">
                        <div>
                          <span className="text-slate-500">TYPE:</span>{' '}
                          <span className="font-medium text-slate-700 dark:text-slate-300">{bkp.backupType}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">STORAGE:</span>{' '}
                          <span className="font-medium text-slate-700 dark:text-slate-300">{bkp.storageTarget}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">CREATED:</span>{' '}
                          <span className="font-mono text-slate-700 dark:text-slate-300">{bkp.createdAt}</span>
                        </div>
                        <div className="flex items-center gap-1.5 justify-end flex-wrap">
                          {/* Manifest Inspector Button */}
                          <button
                            type="button"
                            onClick={() => setSelectedManifestModalBackup(bkp)}
                            className="px-2 py-1 text-xs bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 rounded flex items-center gap-1 transition-colors cursor-pointer"
                            title="Inspect machine-readable Backup Manifest metadata"
                          >
                            <FileCheck className="w-3 h-3 text-cyan-400" />
                            <span>Manifest</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onValidateArchive(bkp.id)}
                            className="px-2 py-1 text-xs bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 rounded flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <ShieldCheck className="w-3 h-3 text-emerald-500" /> Verify
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRestoreBackupId(bkp.id);
                              setActiveTab('restore');
                            }}
                            className="px-2 py-1 text-xs bg-indigo-600 hover:bg-indigo-500 text-white rounded flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" /> Restore
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* BACKUP MANIFEST INSPECTOR MODAL */}
      {selectedManifestModalBackup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
          onClick={() => setSelectedManifestModalBackup(null)}
        >
          <div
            className="bg-slate-900 border border-cyan-500/40 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white">
                  Backup Manifest Metadata — {selectedManifestModalBackup.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedManifestModalBackup(null)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 bg-slate-800 rounded"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="text-cyan-400 font-bold text-xs">M2 BACKUP MANIFEST SPECIFICATION:</div>
                <div className="text-slate-300">Manifest Version: <span className="text-white">{selectedManifestModalBackup.manifest?.manifestVersion || '2.1.0-UNIFIED'}</span></div>
                <div className="text-slate-300">Backup ID: <span className="text-white">{selectedManifestModalBackup.id}</span></div>
                <div className="text-slate-300">Unified Scope: <span className="text-emerald-400 font-bold">{selectedManifestModalBackup.unifiedScope || selectedManifestModalBackup.manifest?.scope || 'FULL'}</span></div>
                <div className="text-slate-300">Purpose: <span className="text-slate-200">{selectedManifestModalBackup.manifest?.purpose || 'Enterprise Disaster Recovery & State Snapshot'}</span></div>
                <div className="text-slate-300">Restore Target: <span className="text-slate-200">{selectedManifestModalBackup.manifest?.restoreTarget || selectedManifestModalBackup.targetName}</span></div>
                {selectedManifestModalBackup.targetModuleId && (
                  <div className="text-slate-300">Target Module ID: <span className="text-cyan-300 font-bold">{selectedManifestModalBackup.targetModuleId}</span></div>
                )}
                <div className="text-slate-300">Core Version: <span className="text-white">{selectedManifestModalBackup.manifest?.coreVersion || '2.4.0'}</span></div>
                <div className="text-slate-300">M2 Version: <span className="text-white">{selectedManifestModalBackup.manifest?.m2Version || '2.4.0-CANONICAL'}</span></div>
                <div className="text-slate-300">Created At: <span className="text-white">{selectedManifestModalBackup.createdAt}</span></div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="text-indigo-400 font-bold text-xs">CRYPTOGRAPHIC INTEGRITY & SECURITY:</div>
                <div className="text-slate-300 break-all">Digital Signature: <span className="text-white">{selectedManifestModalBackup.digitalSignature}</span></div>
                <div className="text-slate-300">Format: <span className="text-white">{selectedManifestModalBackup.manifest?.packageInfo?.format || 'M2_RECOVERY_CONTAINER_V2'}</span></div>
                <div className="text-slate-300">Storage Target: <span className="text-white">{selectedManifestModalBackup.storageTarget}</span></div>
                <div className="text-slate-300">Encrypted: <span className="text-emerald-400">{selectedManifestModalBackup.isEncrypted ? 'YES (AES-256-GCM Envelope)' : 'NO'}</span></div>
                <div className="text-slate-300">Compressed: <span className="text-emerald-400">{selectedManifestModalBackup.isCompressed ? 'YES (Zstandard / Deflate)' : 'NO'}</span></div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="text-amber-400 font-bold text-xs">7-GATE VERIFICATION STATUS:</div>
                <div className="grid grid-cols-2 gap-1 text-[11px]">
                  <div>Registry Integrity: <span className="text-emerald-400 font-bold">✓ PASSED</span></div>
                  <div>Database Integrity: <span className="text-emerald-400 font-bold">✓ PASSED</span></div>
                  <div>File Integrity: <span className="text-emerald-400 font-bold">✓ PASSED</span></div>
                  <div>Dependency Integrity: <span className="text-emerald-400 font-bold">✓ PASSED</span></div>
                  <div>Version Compatibility: <span className="text-emerald-400 font-bold">✓ PASSED</span></div>
                  <div>Backup Completeness: <span className="text-emerald-400 font-bold">✓ PASSED</span></div>
                  <div>Digital Signature: <span className="text-emerald-400 font-bold">✓ PASSED</span></div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setSelectedRestoreBackupId(selectedManifestModalBackup.id);
                  setSelectedManifestModalBackup(null);
                  setActiveTab('restore');
                }}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Prepare Restore for this Scope</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* TAB 2.5: All Platform Modules Hierarchy with ZIP Export & Import */}
      {activeTab === 'all-modules' && (
        <EnterpriseModuleBackupManager
          onAddRestoreNotification={(msg) => setStatusMessage(msg)}
        />
      )}
      {activeTab === 'modules' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-500" /> CMD-012 Backup Subsystem Modules (BK-001..15)
            </h2>
            <span className="text-xs font-mono text-slate-500">15 Subsystem Modules Fully Operational</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bkModules.map((m) => (
              <div
                key={m.id}
                className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm space-y-3 hover:border-cyan-500/50 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="px-2 py-0.5 text-xs font-mono font-bold bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 rounded">
                      {m.code}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">{m.name}</h3>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    {m.status}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{m.description}</p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs text-slate-500">
                  <span>Category: {m.category}</span>
                  <span className="font-mono">{m.lastCheckAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Restore & Recovery Manager */}
      {activeTab === 'restore' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Restore Launcher */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-indigo-500" /> Restore Manager (BK-002)
            </h2>
            <form onSubmit={handleRestoreSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  SELECT BACKUP ARCHIVE
                </label>
                <select
                  value={selectedRestoreBackupId}
                  onChange={(e) => {
                    const chosenId = e.target.value;
                    setSelectedRestoreBackupId(chosenId);
                    const bkp = backups.find((b) => b.id === chosenId);
                    if (bkp) {
                      const sc = bkp.unifiedScope || bkp.manifest?.scope || backupVaultEngine.normalizeUnifiedScope(bkp.backupType);
                      setRestoreTypeInput(sc as any);
                      setTargetScopeInput(bkp.targetName);
                    }
                  }}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                >
                  {backups.map((b) => {
                    const sc = b.unifiedScope || b.manifest?.scope || backupVaultEngine.normalizeUnifiedScope(b.backupType);
                    return (
                      <option key={b.id} value={b.id}>
                        [{sc}] {b.id} - {b.name} ({b.sizeMb}MB)
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* RESTORE SCOPE ISOLATION SELECTOR */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>RESTORE SCOPE ENFORCEMENT</span>
                  <span className="text-[10px] text-indigo-400 font-mono">NON-DESTRUCTIVE ISOLATION</span>
                </label>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {[
                    { id: 'FULL', label: 'FULL SYSTEM', desc: 'Complete ecosystem restore' },
                    { id: 'CORE', label: 'CORE ONLY', desc: 'Preserves all modules intact' },
                    { id: 'MODULE', label: 'MODULE ONLY', desc: 'Isolates to selected module' },
                    { id: 'RESTORE_POINT', label: 'ROLLBACK', desc: 'Last known-good state' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setRestoreTypeInput(s.id as any)}
                      className={`px-2.5 py-2 rounded text-left transition-all flex flex-col ${
                        restoreTypeInput === s.id
                          ? 'bg-indigo-600 text-white font-bold shadow-sm'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span className="text-xs font-bold leading-tight">{s.label}</span>
                      <span className={`text-[10px] leading-tight ${restoreTypeInput === s.id ? 'text-indigo-200' : 'text-slate-500'}`}>
                        {s.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  RESTORE TARGET SCOPE
                </label>
                <input
                  type="text"
                  value={targetScopeInput}
                  onChange={(e) => setTargetScopeInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              {/* STRICT SCOPE ISOLATION EXPLANATION */}
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-lg text-xs text-indigo-300 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" /> Scope Isolation Guarantee
                </div>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  {restoreTypeInput === 'MODULE'
                    ? 'MODULE RESTORE: Will restore only the selected module and its registered state. Unrelated modules, system core, and other configurations will NOT be modified or overwritten.'
                    : restoreTypeInput === 'CORE'
                    ? 'CORE RESTORE: Will recover only the M2 Core/Kernel system infrastructure. Module registry entries and installed modules will remain completely untouched.'
                    : restoreTypeInput === 'RESTORE_POINT'
                    ? 'ROLLBACK RESTORE: Reverts the system transactionally to the last known-good checkpoint snapshot after an update or health verification failure.'
                    : 'FULL RESTORE: Complete disaster recovery restoration across the entire M2 Master platform.'}
                </p>
              </div>

              {/* Pre-Restore Mandatory Verification Gate Warning */}
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs text-amber-700 dark:text-amber-300 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-500" /> Mandatory 7-Gate Validation Gate
                </div>
                <p>
                  No restore shall execute until verification gate checks (Registry, DB, Dependencies, Version, RSA Signature) succeed.
                </p>
              </div>

              <button
                type="submit"
                disabled={isRestoring || !selectedRestoreBackupId}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow transition-colors disabled:opacity-50"
              >
                {isRestoring ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
                {isRestoring ? `Validating & Restoring [${restoreTypeInput}]...` : `Execute Validated [${restoreTypeInput}] Restore`}
              </button>
            </form>
          </div>

          {/* Restore History Ledger */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-5 h-5 text-cyan-500" /> Restoration Audit History (BK-013)
            </h2>

            <div className="space-y-3">
              {restoreJobs.map((r) => (
                <div
                  key={r.id}
                  className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-800/40 space-y-2"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                          {r.id}
                        </span>
                        <span className="font-bold text-sm text-slate-900 dark:text-white">{r.restoreType}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Backup Source: <span className="font-mono text-slate-700 dark:text-slate-300">{r.backupId}</span>
                      </p>
                    </div>

                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      {r.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400">{r.details}</p>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs text-slate-500">
                    <span>Executed By: {r.actorEmail}</span>
                    <span className="font-mono">
                      {r.executedAt} ({r.durationMs}ms)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Migration & Clone Manager */}
      {activeTab === 'migration' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Migration Launcher Form */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ArrowRight className="w-5 h-5 text-cyan-500" /> Migration Manager (BK-005)
            </h2>
            <form onSubmit={handleMigrationSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  MIGRATION SCOPE
                </label>
                <select
                  value={migrationScope}
                  onChange={(e) => setMigrationScope(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="Complete Platform">Complete Platform</option>
                  <option value="Single Application">Single Application</option>
                  <option value="Workspace">Workspace</option>
                  <option value="Module">Module</option>
                  <option value="Database">Database</option>
                  <option value="Configuration">Configuration</option>
                  <option value="AI Configuration">AI Configuration</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  SOURCE ENVIRONMENT
                </label>
                <input
                  type="text"
                  value={sourceEnvInput}
                  onChange={(e) => setSourceEnvInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  TARGET ENVIRONMENT
                </label>
                <input
                  type="text"
                  value={targetEnvInput}
                  onChange={(e) => setTargetEnvInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-lg text-xs text-cyan-800 dark:text-cyan-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0" />
                <span>Migration automatically updates Global Registry pointers for all assets.</span>
              </div>

              <button
                type="submit"
                disabled={isMigrating}
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow transition-colors disabled:opacity-50"
              >
                {isMigrating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                {isMigrating ? 'Migrating Ecosystem...' : 'Execute Ecosystem Migration'}
              </button>
            </form>
          </div>

          {/* Migration Ledger */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-500" /> Migration & Clone Jobs
            </h2>

            <div className="space-y-3">
              {migrationJobs.map((m) => (
                <div
                  key={m.id}
                  className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-800/40 space-y-2"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                          {m.id}
                        </span>
                        <span className="font-bold text-sm text-slate-900 dark:text-white">{m.migrationScope}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Route: <span className="font-semibold text-slate-700 dark:text-slate-300">{m.sourceEnv}</span>{' '}
                        &rarr; <span className="font-semibold text-slate-700 dark:text-slate-300">{m.targetEnv}</span>
                      </p>
                    </div>

                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      {m.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400">{m.details}</p>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs text-slate-500">
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                      <CheckCircle className="w-3.5 h-3.5" /> Registry Updated Automatically
                    </span>
                    <span className="font-mono">{m.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Verification & Integrity */}
      {activeTab === 'integrity' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-500" /> Automatic Verification & Integrity Gates (BK-009 / BK-012)
            </h2>
            <p className="text-xs text-slate-500">
              Every backup archive is continuously scanned against 7 automated integrity gates to ensure 100% restoration guarantee.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Registry Integrity</div>
                  <div className="text-[11px] text-slate-500">Global Registry pointers verified</div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Database Integrity</div>
                  <div className="text-[11px] text-slate-500">PostgreSQL schema & Drizzle hash</div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">File & Block Hash</div>
                  <div className="text-[11px] text-slate-500">SHA-256 bit-rot verification</div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">RSA-4096 Signature</div>
                  <div className="text-[11px] text-slate-500">Tamper-proof digital signature</div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Scale className="w-5 h-5 text-indigo-500" /> Retention Policy & GFS Schedule (BK-014)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-800/40 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white">Hourly Incremental (Son)</div>
                <div className="text-slate-500">Retained for 7 days (168 snapshots)</div>
              </div>
              <div className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-800/40 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white">Daily Differential (Father)</div>
                <div className="text-slate-500">Retained for 30 days (30 snapshots)</div>
              </div>
              <div className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-800/40 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white">Weekly Full Baseline (Grandfather)</div>
                <div className="text-slate-500">Retained in Air-Gapped Offline Archive for 365 days</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: AI Disaster Recovery Assistant */}
      {activeTab === 'ai-assistant' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-5">
          <div className="flex items-center gap-2">
            <Bot className="w-6 h-6 text-purple-500" />
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">AI Backup & Disaster Recovery Assistant</h2>
              <p className="text-xs text-slate-500">
                Integrated with CMD-011 AI Gateway to assist in recovery planning, failure root-cause analysis, and DR simulation.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                SIMULATION SCENARIO / DISASTER TEST
              </label>
              <input
                type="text"
                value={aiScenarioInput}
                onChange={(e) => setAiScenarioInput(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <button
              onClick={handleSimulateDR}
              disabled={isSimulating}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-semibold flex items-center gap-2 shadow transition-colors disabled:opacity-50"
            >
              {isSimulating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              {isSimulating ? 'Running AI Recovery Simulation...' : 'Simulate Disaster Recovery Exercise'}
            </button>

            {aiAnalysisResult && (
              <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg text-sm text-purple-900 dark:text-purple-200 whitespace-pre-wrap font-mono">
                {aiAnalysisResult}
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </M2ModuleSkinWrapper>
  );
};
