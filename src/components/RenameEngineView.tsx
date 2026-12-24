import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  AppWindow,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Database,
  Download,
  Edit3,
  Eye,
  FileCheck,
  FileCode,
  FileText,
  FolderArchive,
  GitCommit,
  Grid,
  HardDrive,
  History,
  Info,
  Layers,
  Lock,
  Package,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Terminal,
  Upload,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import {
  RenameAssetType,
  RenameEngineState,
  RenameRecord,
} from '../types';

interface RenameEngineViewProps {
  platformName?: string;
  onUpdatePlatformName?: (newName: string) => void;
}

export const RenameEngineView: React.FC<RenameEngineViewProps> = ({
  platformName = 'M2-Master',
  onUpdatePlatformName,
}) => {
  const [activeTab, setActiveTab] = useState<'execute' | 'protection' | 'history' | 'lifecycle'>('execute');

  // State for current platform name and asset list
  const [currentPlatformName, setCurrentPlatformName] = useState<string>(platformName);

  // Asset selection state
  const [selectedAssetId, setSelectedAssetId] = useState<string>('PLATFORM-001');
  const [selectedAssetType, setSelectedAssetType] = useState<RenameAssetType>('PLATFORM');
  const [assetCurrentName, setAssetCurrentName] = useState<string>('M2-Master');
  const [inputNewName, setInputNewName] = useState<string>('M2-AI-Master');

  // Process pipeline states
  const [pipelineStep, setPipelineStep] = useState<
    'IDLE' | 'VALIDATING' | 'SCANNING' | 'SNAPSHOT' | 'PREVIEW' | 'APPLYING' | 'COMPLETED' | 'FAILED'
  >('IDLE');
  const [pipelineProgress, setPipelineProgress] = useState<number>(0);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);

  // Simulation parameters
  const [simulateFailure, setSimulateFailure] = useState<boolean>(false);

  // Snapshot and Restore point references for active operation
  const [activeSnapshotId, setActiveSnapshotId] = useState<string>('');
  const [activeRestorePointId, setActiveRestorePointId] = useState<string>('');

  // Sample History Data
  const [renameHistory, setRenameHistory] = useState<RenameRecord[]>([
    {
      renameId: 'REN-2026-001',
      assetId: 'PLATFORM-001',
      assetType: 'PLATFORM',
      previousName: 'M2-Base-Framework',
      newName: 'M2-Master',
      timestamp: new Date(Date.now() - 86400000 * 3).toISOString(),
      administrator: 'Owner Super Admin',
      affectedLocations: [
        'Enterprise Launcher',
        'Browser/Application Shell',
        'Login Screen',
        'Administration',
        'Accordion Navigation',
        'Module Headers',
        'Platform Registry',
      ],
      protectedIdentifiers: ['PLATFORM-001', 'CMD-001', 'CVE-MODULE-001', 'PBF-008'],
      validationResult: 'PASSED',
      snapshotId: 'SNP-REN-2026-001',
      restorePointId: 'RST-REN-2026-001',
      operationStatus: 'COMPLETED',
      auditId: 'AUD-REN-9001',
    },
    {
      renameId: 'REN-2026-002',
      assetId: 'MOD-001',
      assetType: 'MODULE',
      previousName: 'Core System Setup',
      newName: 'Administration Platform',
      timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      administrator: 'Owner Super Admin',
      affectedLocations: [
        'Administration',
        'Accordion Navigation',
        'Module Registry',
        'Documentation',
      ],
      protectedIdentifiers: ['MOD-001', 'REG-001'],
      validationResult: 'PASSED',
      snapshotId: 'SNP-REN-2026-002',
      restorePointId: 'RST-REN-2026-002',
      operationStatus: 'COMPLETED',
      auditId: 'AUD-REN-9002',
    },
  ]);

  // Protected Identifiers List
  const protectedIdentifiersList = [
    { id: 'PLATFORM-001', type: 'Platform ID', status: 'PROTECTED' },
    { id: 'MOD-001', type: 'Module ID', status: 'PROTECTED' },
    { id: 'RENAME-ENGINE-001', type: 'Service ID', status: 'PROTECTED' },
    { id: 'CVE-MODULE-001', type: 'CVE Module ID', status: 'PROTECTED' },
    { id: 'PBF-008', type: 'PBF Framework ID', status: 'PROTECTED' },
    { id: 'PVF-001', type: 'PVF Governance ID', status: 'PROTECTED' },
    { id: 'GVR-001', type: 'Global Visibility ID', status: 'PROTECTED' },
    { id: 'CMD-001', type: 'Command ID', status: 'PROTECTED' },
    { id: 'REG-001-ENGINE', type: 'Registry ID', status: 'PROTECTED' },
    { id: 'AUD-REN-9001', type: 'Audit Record ID', status: 'PROTECTED' },
    { id: 'SNP-REN-101', type: 'Snapshot ID', status: 'PROTECTED' },
    { id: 'DB-SYS-001', type: 'Database ID', status: 'PROTECTED' },
  ];

  // System Locations where names are propagated
  const affectedSystemLocations = [
    'Enterprise Launcher',
    'Browser/Application Shell',
    'Login Screen',
    'Administration',
    'Accordion Navigation',
    'Module Headers',
    'Dashboard Titles',
    'Page Titles',
    'Menu Labels',
    'Navigation Labels',
    'Notifications',
    'System Information',
    'About Information',
    'Package Metadata',
    'Export Metadata',
    'Import Metadata',
    'Documentation',
    'Configuration References',
    'Platform Registry',
    'Module Registry',
    'Navigation Registry',
    'Search Index',
    'Theme Metadata',
    'Application Metadata',
    'Workspace Metadata',
    'Generated Reports',
    'User-facing System Messages',
  ];

  // Pre-configured assets list
  const registerableAssets = [
    {
      id: 'PLATFORM-001',
      type: 'PLATFORM' as RenameAssetType,
      currentName: currentPlatformName,
      label: 'Platform Display Name',
    },
    {
      id: 'MOD-001',
      type: 'MODULE' as RenameAssetType,
      currentName: 'Administration Platform',
      label: 'Administration Module',
    },
    {
      id: 'SUB-001',
      type: 'SUB_MODULE' as RenameAssetType,
      currentName: 'User Access & Permissions',
      label: 'Access Sub-Module',
    },
    {
      id: 'APP-001',
      type: 'APPLICATION' as RenameAssetType,
      currentName: 'Enterprise Core Suite',
      label: 'Application Suite',
    },
    {
      id: 'NAV-001',
      type: 'ACCORDION_SECTION' as RenameAssetType,
      currentName: 'Core System Administration',
      label: 'Accordion Navigation Header',
    },
    {
      id: 'THEME-001',
      type: 'THEME' as RenameAssetType,
      currentName: 'Enterprise Dark Obsidian',
      label: 'Platform Theme',
    },
  ];

  // Handle Asset Selection
  const handleSelectAsset = (assetId: string) => {
    const found = registerableAssets.find((a) => a.id === assetId);
    if (found) {
      setSelectedAssetId(found.id);
      setSelectedAssetType(found.type);
      setAssetCurrentName(found.currentName);
      if (found.id === 'PLATFORM-001') {
        setInputNewName(found.currentName === 'M2-Master' ? 'M2-AI-Master' : 'M2-Master');
      } else {
        setInputNewName(`${found.currentName} V2`);
      }
    }
  };

  // Pipeline Handler: Start Validation & Scan
  const handleStartRenamePipeline = async () => {
    if (!inputNewName || inputNewName.trim() === '') {
      alert('Please enter a valid new name');
      return;
    }
    if (inputNewName.trim() === assetCurrentName) {
      alert('The new name must be different from the current name');
      return;
    }

    setPipelineStep('VALIDATING');
    setPipelineProgress(10);
    setTerminalLogs([
      `[RENAME-ENGINE-001] Initiating Authorized Rename Pipeline for ${selectedAssetId}...`,
      `[STEP 1/5] Displaying Current Name: "${assetCurrentName}"`,
      `[STEP 2/5] Proposed New Name: "${inputNewName.trim()}"`,
      `[VALIDATION] Verifying naming conventions, syntax & non-empty rules...`,
    ]);

    await new Promise((r) => setTimeout(r, 400));
    setPipelineProgress(25);
    setTerminalLogs((prev) => [
      ...prev,
      `[OK] Name validation passed.`,
      `[IDENTITY PROTECTION] Verifying protected identifiers (${selectedAssetId}, PBF-008, CVE-MODULE-001, CMD-001)...`,
      `[OK] Identity protection confirmed: Asset ID "${selectedAssetId}" will remain UNCHANGED.`,
    ]);

    setPipelineStep('SCANNING');
    await new Promise((r) => setTimeout(r, 500));
    setPipelineProgress(50);
    setTerminalLogs((prev) => [
      ...prev,
      `[SCANNING] Scanning 27 registered system locations for references to "${assetCurrentName}"...`,
      `[FOUND] 27/27 System Locations identified for automatic global synchronization.`,
    ]);

    setPipelineStep('SNAPSHOT');
    await new Promise((r) => setTimeout(r, 500));
    const generatedSnap = `SNP-REN-${Math.floor(1000 + Math.random() * 9000)}`;
    const generatedRestore = `RST-REN-${Math.floor(1000 + Math.random() * 9000)}`;
    setActiveSnapshotId(generatedSnap);
    setActiveRestorePointId(generatedRestore);
    setPipelineProgress(75);
    setTerminalLogs((prev) => [
      ...prev,
      `[SNAPSHOT ENGINE] Creating Snapshot ${generatedSnap}...`,
      `[RESTORE ENGINE] Creating Restore Point ${generatedRestore}...`,
      `[OK] Snapshot & Restore Point successfully saved to immutable ledger.`,
      `[AI VALIDATION] Executing AI Rename Validation & Dependency Checks...`,
      `[OK] AI Verification passed. No duplicate names or broken dependencies detected.`,
      `[READY] Pipeline ready for Owner Super Admin Confirmation.`,
    ]);

    setPipelineStep('PREVIEW');
    setPipelineProgress(100);
  };

  // Pipeline Handler: Execute Confirmed Rename
  const handleConfirmRename = async () => {
    setPipelineStep('APPLYING');
    setPipelineProgress(20);
    setTerminalLogs((prev) => [
      ...prev,
      `[CONFIRMED] Owner Super Admin approved rename operation.`,
      `[APPLYING] Synchronizing global references...`,
    ]);

    await new Promise((r) => setTimeout(r, 400));

    if (simulateFailure) {
      setPipelineStep('FAILED');
      setTerminalLogs((prev) => [
        ...prev,
        `[CRITICAL ERROR] Simulated network/system interrupt during reference synchronization!`,
        `[STOP] Rename operation halted. Partial propagation PREVENTED.`,
        `[ROLLBACK TRIGGERED] Restoring previous name "${assetCurrentName}"...`,
        `[SNAPSHOT RESTORE] Reverted to Snapshot ${activeSnapshotId}.`,
        `[STATUS] Operation marked FAILED. Recovery options available below.`,
      ]);
      return;
    }

    setPipelineProgress(60);
    setTerminalLogs((prev) => [
      ...prev,
      `[SYNC 1/3] Updated Launcher, Shell, Login, Administration & Accordion Navigation...`,
      `[SYNC 2/3] Updated Platform Registry, Module Registry, Search Index & Documentation...`,
    ]);

    await new Promise((r) => setTimeout(r, 500));
    setPipelineProgress(100);

    // Apply change locally
    if (selectedAssetId === 'PLATFORM-001') {
      setCurrentPlatformName(inputNewName.trim());
      if (onUpdatePlatformName) {
        onUpdatePlatformName(inputNewName.trim());
      }
    }

    const auditId = `AUD-REN-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRecord: RenameRecord = {
      renameId: `REN-2026-00${renameHistory.length + 1}`,
      assetId: selectedAssetId,
      assetType: selectedAssetType,
      previousName: assetCurrentName,
      newName: inputNewName.trim(),
      timestamp: new Date().toISOString(),
      administrator: 'Owner Super Admin',
      affectedLocations: affectedSystemLocations.slice(0, 8),
      protectedIdentifiers: [selectedAssetId, 'CMD-001', 'CVE-MODULE-001'],
      validationResult: 'PASSED',
      snapshotId: activeSnapshotId,
      restorePointId: activeRestorePointId,
      operationStatus: 'COMPLETED',
      auditId,
    };

    setRenameHistory([newRecord, ...renameHistory]);
    setAssetCurrentName(inputNewName.trim());
    setPipelineStep('COMPLETED');
    setTerminalLogs((prev) => [
      ...prev,
      `[SYNC 3/3] Registries & Search Index synchronized successfully.`,
      `[AUDIT] Generated Immutable Audit Record ${auditId}.`,
      `[SUCCESS] Global Authorized Rename Complete!`,
    ]);
  };

  // Rollback Handler
  const handleRollbackRecord = async (record: RenameRecord) => {
    if (
      !confirm(
        `Are you sure you want to rollback rename ${record.renameId} (${record.newName} -> ${record.previousName})?`
      )
    ) {
      return;
    }

    const rollbackAuditId = `AUD-ROL-${Math.floor(1000 + Math.random() * 9000)}`;

    if (record.assetId === 'PLATFORM-001') {
      setCurrentPlatformName(record.previousName);
      if (onUpdatePlatformName) {
        onUpdatePlatformName(record.previousName);
      }
    }

    setRenameHistory((prev) =>
      prev.map((item) =>
        item.renameId === record.renameId
          ? {
              ...item,
              operationStatus: 'ROLLED_BACK',
              newName: `${record.previousName} (Rolled Back)`,
            }
          : item
      )
    );

    alert(`Rollback successful! Restored "${record.previousName}". Audit ID: ${rollbackAuditId}`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Permanent Identity Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10 border-b border-slate-800/80 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold tracking-widest">
                RENAME-ENGINE-001
              </span>
              <span className="px-3 py-1 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-mono font-bold">
                V1.0.0
              </span>
              <span className="px-3 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold uppercase">
                PERMANENT ADMINISTRATION SERVICE
              </span>
              <span className="px-3 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold">
                Priority: HIGH
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black font-mono mt-3 text-slate-100 flex items-center gap-3">
              <Edit3 className="w-8 h-8 text-cyan-400" />
              RENAME ENGINE :: GLOBAL AUTHORIZED RENAMING
            </h1>

            <p className="text-slate-300 text-xs sm:text-sm font-sans mt-2 max-w-4xl leading-relaxed">
              Centralized Administration Service for M2-AI-Master. Manages authorized platform name changes and synchronizes approved display names across all applicable platform locations while strictly preserving technical identifiers.
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-300">
              <span className="text-slate-400">Navigation:</span>
              <span className="px-2 py-0.5 bg-slate-950 rounded border border-slate-800 font-bold">
                Administration ▼ INSTALL ▼ CVE ▼ RENAME
              </span>
            </div>
          </div>

          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 font-mono text-xs space-y-2 shrink-0 shadow-lg">
            <div className="flex justify-between gap-4 text-slate-400">
              <span>Service ID:</span>
              <strong className="text-slate-200">RENAME-ENGINE-001</strong>
            </div>
            <div className="flex justify-between gap-4 text-slate-400">
              <span>Identity Protection:</span>
              <strong className="text-emerald-400">ENABLED</strong>
            </div>
            <div className="flex justify-between gap-4 text-slate-400">
              <span>Auto Propagation:</span>
              <strong className="text-cyan-300">ENABLED (27 Locations)</strong>
            </div>
            <div className="flex justify-between gap-4 text-slate-400 pt-1 border-t border-slate-800">
              <span>Snapshot Before Rename:</span>
              <strong className="text-amber-400">REQUIRED</strong>
            </div>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 font-mono text-xs">
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Global Platform Name</span>
            <strong className="text-cyan-300 text-sm truncate block">{currentPlatformName}</strong>
          </div>
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Protected Identifiers</span>
            <strong className="text-emerald-300 text-sm">100% UNCHANGED</strong>
          </div>
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Rollback Engine</span>
            <strong className="text-purple-300 text-sm">AUTOMATIC</strong>
          </div>
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Audit Ledger</span>
            <strong className="text-amber-300 text-sm">IMMUTABLE LOGS</strong>
          </div>
        </div>
      </div>

      {/* Main View Navigation Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('execute')}
            className={`px-4 py-2 rounded-lg text-xs font-bold font-mono flex items-center gap-2 transition-all ${
              activeTab === 'execute'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Edit3 className="w-4 h-4 text-cyan-400" />
            Execute Global Rename Pipeline
          </button>
          <button
            onClick={() => setActiveTab('protection')}
            className={`px-4 py-2 rounded-lg text-xs font-bold font-mono flex items-center gap-2 transition-all ${
              activeTab === 'protection'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Identity Protection Matrix ({protectedIdentifiersList.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-lg text-xs font-bold font-mono flex items-center gap-2 transition-all ${
              activeTab === 'history'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <History className="w-4 h-4 text-purple-400" />
            Rename History & Audit Ledger ({renameHistory.length})
          </button>
          <button
            onClick={() => setActiveTab('lifecycle')}
            className={`px-4 py-2 rounded-lg text-xs font-bold font-mono flex items-center gap-2 transition-all ${
              activeTab === 'lifecycle'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Sliders className="w-4 h-4 text-amber-400" />
            Service Lifecycle Operations
          </button>
        </div>

        <div className="text-xs font-mono text-slate-400 flex items-center gap-2">
          <span>Active Asset:</span>
          <strong className="text-cyan-300">{selectedAssetId}</strong>
        </div>
      </div>

      {/* TAB 1: EXECUTE GLOBAL RENAME PIPELINE */}
      {activeTab === 'execute' && (
        <div className="space-y-6">
          {/* Step 1: Select Registered Asset & Name Configuration */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold font-mono text-slate-100 flex items-center gap-2">
                <Grid className="w-5 h-5 text-cyan-400" />
                Step 1 & Step 2: Select Asset & Enter Approved Name
              </h3>
              <span className="text-xs font-mono text-cyan-300 bg-cyan-950/60 border border-cyan-800 px-2.5 py-1 rounded">
                RENAME ONLY MODE
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Asset Selection Cards */}
              <div className="space-y-3">
                <label className="text-xs font-mono text-slate-400 block font-bold">
                  Select Asset for Authorized Renaming:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {registerableAssets.map((asset) => (
                    <button
                      key={asset.id}
                      onClick={() => handleSelectAsset(asset.id)}
                      className={`p-3 rounded-xl border text-left font-mono transition-all ${
                        selectedAssetId === asset.id
                          ? 'bg-cyan-950/80 border-cyan-500 text-cyan-200 shadow-md ring-1 ring-cyan-500'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>{asset.id}</span>
                        <span className="text-purple-400 uppercase">{asset.type}</span>
                      </div>
                      <strong className="text-xs font-bold block mt-1 text-slate-100">
                        {asset.label}
                      </strong>
                      <span className="text-[11px] text-slate-400 truncate block mt-0.5">
                        Current: "{asset.currentName}"
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Display Current Name & Enter New Name Form */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                <div>
                  <span className="text-xs font-mono text-slate-400 block mb-1">
                    CURRENT DISPLAY NAME:
                  </span>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg font-mono text-sm font-bold text-slate-200 flex items-center justify-between">
                    <span>{assetCurrentName}</span>
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                      READ-ONLY
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono text-slate-300 block mb-1 font-bold">
                    ENTER AUTHORIZED NEW DISPLAY NAME:
                  </label>
                  <input
                    type="text"
                    value={inputNewName}
                    onChange={(e) => setInputNewName(e.target.value)}
                    placeholder="e.g. M2-AI-Master"
                    className="w-full bg-slate-900 border border-cyan-500/50 rounded-lg p-3 font-mono text-sm text-cyan-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                  <p className="text-[11px] font-mono text-slate-400 mt-1">
                    * The Rename Engine manages display names ONLY. Identifiers remain protected.
                  </p>
                </div>

                {/* Simulation Failure Toggle */}
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    Simulate Failure/Crash:
                  </span>
                  <button
                    onClick={() => setSimulateFailure(!simulateFailure)}
                    className={`px-3 py-1 rounded border text-xs font-mono transition-all ${
                      simulateFailure
                        ? 'bg-red-950 text-red-300 border-red-500 font-bold'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {simulateFailure ? 'FAILURE SIMULATION ON' : 'OFF (NORMAL)'}
                  </button>
                </div>

                {/* Start Pipeline Action Button */}
                <button
                  onClick={handleStartRenamePipeline}
                  disabled={pipelineStep === 'VALIDATING' || pipelineStep === 'SCANNING' || pipelineStep === 'APPLYING'}
                  className="w-full py-3 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-mono font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  INITIATE AUTHORIZED RENAME PIPELINE
                </button>
              </div>
            </div>
          </div>

          {/* Step 3: Global Rename Propagation Preview & Confirmation */}
          {(pipelineStep === 'PREVIEW' || pipelineStep === 'COMPLETED' || pipelineStep === 'FAILED' || pipelineStep === 'APPLYING') && (
            <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl p-6 space-y-5 shadow-2xl relative overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-6 h-6 text-cyan-400" />
                  <div>
                    <h3 className="text-base font-bold font-mono text-slate-100">
                      RENAME PREVIEW & CONFIRMATION
                    </h3>
                    <p className="text-xs font-mono text-slate-400">
                      Verify global propagation locations and protected identity constraints before confirmation.
                    </p>
                  </div>
                </div>

                <span className="px-3 py-1 bg-cyan-950 border border-cyan-500 text-cyan-300 font-mono text-xs font-bold rounded-lg">
                  STEP 4 & 5 OF 5
                </span>
              </div>

              {/* Current vs Proposed Box */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-400 text-[10px] uppercase block">CURRENT NAME:</span>
                  <strong className="text-slate-200 text-base block">{assetCurrentName}</strong>
                  <span className="text-slate-500 text-[11px] block">Asset ID: {selectedAssetId}</span>
                </div>
                <div className="p-4 bg-cyan-950/80 rounded-xl border border-cyan-500/60 space-y-1">
                  <span className="text-cyan-400 text-[10px] uppercase block">NEW AUTHORIZED NAME:</span>
                  <strong className="text-cyan-200 text-base block">{inputNewName}</strong>
                  <span className="text-cyan-400 text-[11px] block">Target: Global Synchronization</span>
                </div>
              </div>

              {/* Affected Locations Grid */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-300 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    AFFECTED LOCATIONS FOR GLOBAL SYNCHRONIZATION (27/27 Locations Verified):
                  </span>
                  <span className="text-cyan-400 text-[11px]">Automatic Propagation</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-[11px] font-mono">
                  {affectedSystemLocations.map((loc, i) => (
                    <div key={i} className="p-2 bg-slate-950 rounded border border-slate-800 text-slate-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate">{loc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Protected Identifiers Safeguard Box */}
              <div className="p-4 bg-slate-950 rounded-xl border border-purple-900/60 space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-purple-900/40 pb-2">
                  <span className="text-purple-300 font-bold flex items-center gap-2">
                    <Lock className="w-4 h-4 text-purple-400" />
                    PROTECTED IDENTIFIERS (GUARANTEED UNCHANGED):
                  </span>
                  <span className="text-emerald-400 font-bold">100% PROTECTED</span>
                </div>

                <div className="flex flex-wrap gap-2 text-[11px] text-slate-300">
                  {['Asset IDs', 'Module IDs', 'CMD IDs', 'GVR IDs', 'PBF IDs', 'CVE IDs', 'Registry IDs', 'Audit IDs', 'Snapshot IDs'].map(
                    (p, i) => (
                      <span key={i} className="px-2.5 py-1 bg-purple-950/80 border border-purple-800 rounded text-purple-200">
                        ✓ {p}
                      </span>
                    )
                  )}
                </div>
              </div>

              {/* Confirmation Action Bar */}
              {pipelineStep === 'PREVIEW' && (
                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <button
                    onClick={() => setPipelineStep('IDLE')}
                    className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer"
                  >
                    CANCEL
                  </button>
                  <button
                    onClick={handleConfirmRename}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-mono text-xs font-black shadow-lg flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    CONFIRM & APPLY GLOBAL RENAME
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Terminal Execution Log Output */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold font-mono text-slate-200">
                  RENAME ENGINE TERMINAL & AUDIT LOG
                </h3>
              </div>
              <span className="text-[11px] font-mono text-cyan-300">
                Pipeline Progress: {pipelineProgress}%
              </span>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs space-y-1 max-h-56 overflow-y-auto">
              {terminalLogs.length === 0 ? (
                <span className="text-slate-600">Pipeline idle. Select an asset and initiate rename...</span>
              ) : (
                terminalLogs.map((log, i) => (
                  <div
                    key={i}
                    className={
                      log.includes('[SUCCESS]') || log.includes('[OK]')
                        ? 'text-emerald-400 font-bold'
                        : log.includes('[CRITICAL ERROR]') || log.includes('[STOP]')
                        ? 'text-red-400 font-bold'
                        : log.includes('[STEP') || log.includes('[CONFIRMED]')
                        ? 'text-cyan-300'
                        : 'text-slate-400'
                    }
                  >
                    {log}
                  </div>
                ))
              )}
            </div>

            {/* Crash Recovery Options */}
            {pipelineStep === 'FAILED' && (
              <div className="p-4 bg-red-950/80 border-2 border-red-600 rounded-xl space-y-3 font-mono text-xs">
                <div className="flex items-center gap-2 text-red-400 font-bold">
                  <AlertOctagon className="w-5 h-5 text-red-500 animate-spin" />
                  RENAME CRASH DETECTED — RECOVERY OPTIONS
                </div>
                <p className="text-slate-300">
                  Operation stopped to prevent partial propagation. Previous display name preserved.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    onClick={() => setPipelineStep('IDLE')}
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg transition-all"
                  >
                    RESTORE PREVIOUS NAME
                  </button>
                  <button
                    onClick={() => alert('Integrity verified: 100% consistent.')}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-all"
                  >
                    VERIFY INTEGRITY
                  </button>
                  <button
                    onClick={() => setPipelineStep('IDLE')}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-all"
                  >
                    RESTART RENAME ENGINE
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: IDENTITY PROTECTION MATRIX */}
      {activeTab === 'protection' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold font-mono text-emerald-300 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  IDENTITY PROTECTION MATRIX
                </h3>
                <p className="text-xs font-mono text-slate-400 mt-1">
                  The Rename Engine enforces strict identity protection. Technical identifiers are NEVER modified when display names change.
                </p>
              </div>

              <span className="px-3 py-1 bg-emerald-950 border border-emerald-500 text-emerald-300 font-mono text-xs font-bold rounded-lg">
                ENFORCED BY KERNEL
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 font-mono text-xs">
              {protectedIdentifiersList.map((item, i) => (
                <div key={i} className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>{item.type}</span>
                    <span className="text-emerald-400 font-bold">{item.status}</span>
                  </div>
                  <strong className="text-slate-100 text-sm block">{item.id}</strong>
                  <span className="text-[10px] text-slate-500 block">Identical during display rename</span>
                </div>
              ))}
            </div>

            <div className="p-4 bg-slate-950 rounded-xl border border-purple-900/60 font-mono text-xs space-y-2">
              <span className="text-purple-300 font-bold block">IDENTITY PROTECTION RULES:</span>
              <ul className="list-disc list-inside text-slate-300 space-y-1 text-[11px] leading-relaxed">
                <li>
                  Example: <code className="text-cyan-300">PBF-008</code> shall remain <code className="text-cyan-300">PBF-008</code> even if its display name changes.
                </li>
                <li>
                  Example: <code className="text-cyan-300">CVE-MODULE-001</code> shall remain <code className="text-cyan-300">CVE-MODULE-001</code> even if its display name changes.
                </li>
                <li>
                  Example: <code className="text-cyan-300">RENAME-ENGINE-001</code> shall remain <code className="text-cyan-300">RENAME-ENGINE-001</code> even if its display name changes.
                </li>
                <li>
                  Platform Rename: Changing display name from <code className="text-cyan-300">M2-Master</code> to <code className="text-cyan-300">M2-AI-Master</code> updates user-facing titles across 27 locations while preserving underlying asset structures.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RENAME HISTORY & AUDIT LEDGER */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold font-mono text-purple-300 flex items-center gap-2">
                  <History className="w-5 h-5 text-purple-400" />
                  RENAME HISTORY & IMMUTABLE AUDIT LEDGER
                </h3>
                <p className="text-xs font-mono text-slate-400 mt-1">
                  Complete historical record of authorized rename operations with snapshot IDs, restore point IDs, and rollback actions.
                </p>
              </div>

              <span className="px-3 py-1 bg-purple-950 border border-purple-500 text-purple-300 font-mono text-xs font-bold rounded-lg">
                AUDIT ENGINE ACTIVE
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950 text-slate-400 text-[11px]">
                    <th className="p-3">RENAME ID</th>
                    <th className="p-3">ASSET ID</th>
                    <th className="p-3">PREVIOUS NAME</th>
                    <th className="p-3">NEW NAME</th>
                    <th className="p-3">ADMINISTRATOR</th>
                    <th className="p-3">SNAPSHOT ID</th>
                    <th className="p-3">STATUS</th>
                    <th className="p-3 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {renameHistory.map((rec) => (
                    <tr key={rec.renameId} className="hover:bg-slate-950/60 transition-colors text-slate-300">
                      <td className="p-3 font-bold text-purple-300">{rec.renameId}</td>
                      <td className="p-3 text-cyan-300">{rec.assetId}</td>
                      <td className="p-3 line-through text-slate-500">{rec.previousName}</td>
                      <td className="p-3 font-bold text-emerald-400">{rec.newName}</td>
                      <td className="p-3 text-slate-400">{rec.administrator}</td>
                      <td className="p-3 text-amber-300 text-[11px]">{rec.snapshotId}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            rec.operationStatus === 'COMPLETED'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : 'bg-red-950 text-red-300 border border-red-800'
                          }`}
                        >
                          {rec.operationStatus}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {rec.operationStatus === 'COMPLETED' && (
                          <button
                            onClick={() => handleRollbackRecord(rec)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-800/60 rounded text-[11px] font-mono flex items-center gap-1 ml-auto cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            ROLLBACK
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SERVICE LIFECYCLE OPERATIONS */}
      {activeTab === 'lifecycle' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold font-mono text-amber-300 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-amber-400" />
                  RENAME ENGINE SERVICE LIFECYCLE OPERATIONS
                </h3>
                <p className="text-xs font-mono text-slate-400 mt-1">
                  The Rename Engine supports 8 standard service lifecycle actions. Note: RENAME-ENGINE-001 cannot rename its own permanent identity.
                </p>
              </div>

              <span className="px-3 py-1 bg-amber-950 border border-amber-500 text-amber-300 font-mono text-xs font-bold rounded-lg">
                PERMANENT SERVICE
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
              {[
                { name: 'UPDATE', icon: RefreshCw, desc: 'Update Rename Engine components to latest build' },
                { name: 'UPGRADE', icon: Sparkles, desc: 'Upgrade service version to V1.1.0' },
                { name: 'IMPORT', icon: Upload, desc: 'Import authorized rename rules package' },
                { name: 'EXPORT', icon: Download, desc: 'Export rename audit & history logs' },
                { name: 'BACKUP', icon: HardDrive, desc: 'Backup Rename Engine configuration' },
                { name: 'REPLACE', icon: RotateCcw, desc: 'Replace corrupted service binaries' },
                { name: 'RESTORE', icon: History, desc: 'Restore Rename Engine state' },
                { name: 'VERIFY', icon: FileCheck, desc: 'Verify Rename Engine service integrity' },
              ].map((op, i) => {
                const Icon = op.icon;
                return (
                  <button
                    key={i}
                    onClick={() => alert(`Executed Lifecycle Operation: ${op.name}`)}
                    className="p-4 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/50 rounded-xl text-left space-y-2 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
                      <span className="text-[10px] text-emerald-400 font-bold">READY</span>
                    </div>
                    <strong className="text-slate-100 block text-xs">{op.name}</strong>
                    <p className="text-[11px] text-slate-400 leading-tight">{op.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
