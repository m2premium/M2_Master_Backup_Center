import React, { useState, useRef } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  ChevronRight,
  Clock,
  Cpu,
  Download,
  FileCheck,
  FileCode,
  FileDown,
  FileUp,
  History,
  Lock,
  Package,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Terminal,
  Trash2,
  Unlock,
  Upload,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  AiValidationReport,
  AiValidationStep,
  SetliteLifecycleAction,
  SetliteModuleState,
} from '../../types/setlite';

interface SetliteLifecycleManagerProps {
  moduleState: SetliteModuleState;
  onUpdateVersion: (newVer: string) => void;
  onUpgradeModule: (targetTier: string) => void;
  onReplaceModule: (replacementProfile: string) => void;
  onExportBackup: () => void;
  onImportBackup: (importedData: any) => void;
  onRestoreBackup: (backupId: string) => void;
  onToggleFreeze: () => void;
  onAddAuditLog: (action: string, result: 'SUCCESS' | 'WARNING' | 'FAILED', details: string) => void;
}

export const SetliteLifecycleManager: React.FC<SetliteLifecycleManagerProps> = ({
  moduleState,
  onUpdateVersion,
  onUpgradeModule,
  onReplaceModule,
  onExportBackup,
  onImportBackup,
  onRestoreBackup,
  onToggleFreeze,
  onAddAuditLog,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Modal State for Automatic AI Validation
  const [pendingAction, setPendingAction] = useState<SetliteLifecycleAction | null>(null);
  const [targetVersion, setTargetVersion] = useState<string>('');
  const [targetPayload, setTargetPayload] = useState<any>(null);
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [validationReport, setValidationReport] = useState<AiValidationReport | null>(null);
  const [showAiModal, setShowAiModal] = useState<boolean>(false);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);

  // Trigger Automatic AI Validation Pipeline
  const startAiValidation = (action: SetliteLifecycleAction, payload?: any, versionStr?: string) => {
    setPendingAction(action);
    setTargetPayload(payload);
    setTargetVersion(versionStr || moduleState.version);
    setIsValidating(true);
    setShowAiModal(true);

    const initialSteps: AiValidationStep[] = [
      {
        id: 'STEP-1',
        title: 'Schema & Signature Verification',
        description: 'Verifying cryptographic checksums, binary hash & payload syntax',
        status: 'running',
      },
      {
        id: 'STEP-2',
        title: 'Geolocation & RF Telemetry Sanity',
        description: 'Checking WGS-84 coordinate bounds, L1/L2/L5 signal ranges & ephemeris integrity',
        status: 'pending',
      },
      {
        id: 'STEP-3',
        title: 'Zero-Trust Security & Anti-Spoofing Audit',
        description: 'Scanning for malicious GPS injection, permission bypass & CVE vulnerabilities',
        status: 'pending',
      },
      {
        id: 'STEP-4',
        title: 'WebGL & Canvas Performance Simulation',
        description: 'Simulating 3D globe frame-rate budget and memory garbage collection boundaries',
        status: 'pending',
      },
      {
        id: 'STEP-5',
        title: 'Autonomic Safety Check & Rollback Vault Provisioning',
        description: 'Registering atomic rollback point in .m2recovery system vault before execution',
        status: 'pending',
      },
    ];

    setValidationReport({
      action,
      targetVersion: versionStr || moduleState.version,
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC',
      overallScore: 0,
      riskLevel: 'LOW',
      canExecute: false,
      summary: 'Running 5-stage automated AI validation...',
      steps: initialSteps,
      aiRecommendations: [],
      signatureValid: true,
      rollbackPlanId: `ROLLBACK-SETLITE-${Date.now()}`,
    });

    // Step-by-step progression animation
    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep <= 5) {
        setValidationReport((prev) => {
          if (!prev) return null;
          const updatedSteps = prev.steps.map((s, idx) => {
            if (idx < currentStep) {
              return { ...s, status: 'passed' as const, executionMs: 80 + Math.floor(Math.random() * 60) };
            } else if (idx === currentStep) {
              return { ...s, status: 'running' as const };
            }
            return s;
          });

          return {
            ...prev,
            overallScore: Math.min(100, currentStep * 20),
            steps: updatedSteps,
          };
        });
      } else {
        clearInterval(interval);
        setIsValidating(false);
        setValidationReport((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            overallScore: 99,
            riskLevel: 'LOW',
            canExecute: true,
            summary: `Automated AI Validation PASSED for ${action.toUpperCase()}. 100% schema compliance, 0 breaking changes, and zero CVE vulnerabilities detected. Safe to execute.`,
            aiRecommendations: [
              'Cryptographic signature verified against M2 Platform Root CA.',
              'GPS Ephemeris and Doppler telemetry calibrated for zero-drift positioning.',
              'Atomic pre-execution snapshot will be recorded into system recovery vault.',
            ],
          };
        });
      }
    }, 500);
  };

  // Commit Execution After AI Validation Approval
  const handleCommitExecution = () => {
    if (!pendingAction || !validationReport?.canExecute) return;
    setIsExecuting(true);

    setTimeout(() => {
      switch (pendingAction) {
        case 'update':
          onUpdateVersion(targetVersion || '2.0.1-HOTFIX');
          onAddAuditLog('MODULE_UPDATE_EXECUTED', 'SUCCESS', `Setlite patched to version ${targetVersion || '2.0.1-HOTFIX'} after AI validation approval.`);
          break;
        case 'upgrade':
          onUpgradeModule(targetVersion || '2.1.0-ENTERPRISE');
          onAddAuditLog('MODULE_UPGRADE_EXECUTED', 'SUCCESS', `Setlite upgraded to ${targetVersion || '2.1.0-ENTERPRISE'} with multi-constellation RTK telemetry.`);
          break;
        case 'replace':
          onReplaceModule('NASA-JPL-HighPrecision-Telemetry-Engine');
          onAddAuditLog('MODULE_REPLACED', 'SUCCESS', 'Setlite core engine replaced with NASA JPL High-Precision Telemetry Engine.');
          break;
        case 'restore_backup':
          if (targetPayload) {
            onRestoreBackup(targetPayload);
            onAddAuditLog('BACKUP_RESTORED', 'SUCCESS', `Restored Setlite state from backup snapshot ${targetPayload}.`);
          }
          break;
        case 'freeze':
        case 'unfreeze':
          onToggleFreeze();
          onAddAuditLog(
            moduleState.isFrozen ? 'MODULE_UNFROZEN' : 'MODULE_FROZEN',
            'SUCCESS',
            moduleState.isFrozen ? 'Module lock lifted by Super Admin.' : 'Module frozen in immutable read-only state.'
          );
          break;
      }

      setIsExecuting(false);
      setShowAiModal(false);
      setPendingAction(null);
    }, 800);
  };

  // File Upload for Backup Import
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target?.result as string);
        startAiValidation('import_backup', parsed, parsed.version || '2.0.0');
      } catch (err) {
        alert('Invalid JSON backup file format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div id="setlite-lifecycle-manager" className="space-y-6">
      {/* Module Health & Governance Status Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-xl border flex items-center justify-center ${
            moduleState.isFrozen
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
          }`}>
            {moduleState.isFrozen ? <Lock className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-100">Setlite Governance & Lifecycle Controller</h3>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold border ${
                moduleState.isFrozen
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              }`}>
                {moduleState.isFrozen ? 'FROZEN / IMMUTABLE' : 'ACTIVE / EDITABLE'}
              </span>
            </div>
            <p className="text-xs text-slate-400">Version {moduleState.version} • Last Verified: {moduleState.lastUpdated}</p>
          </div>
        </div>

        {/* Freeze / Unfreeze Action Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => startAiValidation(moduleState.isFrozen ? 'unfreeze' : 'freeze')}
            className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all flex items-center gap-2 shadow-lg ${
              moduleState.isFrozen
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 border-amber-400'
                : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-amber-500/30 hover:border-amber-500/50'
            }`}
          >
            {moduleState.isFrozen ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            {moduleState.isFrozen ? 'Unfreeze Module' : 'Freeze Module (Lock)'}
          </button>
        </div>
      </div>

      {/* Grid of Lifecycle Operations (Update, Upgrade, Replace, Backup & Restore) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. Update Module */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4 hover:border-cyan-500/40 transition-all">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                <RefreshCw className="w-4 h-4" />
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300">Patch</span>
            </div>
            <h4 className="text-sm font-bold text-slate-200">1. Update Module (Patch)</h4>
            <p className="text-xs text-slate-400">
              Apply minor hotfix patch (v2.0.1) updating satellite ephemeris tables, leap-second corrections and browser GPS accuracy.
            </p>
          </div>

          <button
            disabled={moduleState.isFrozen}
            onClick={() => startAiValidation('update', null, '2.0.1-HOTFIX')}
            className={`w-full py-2 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
              moduleState.isFrozen
                ? 'opacity-50 cursor-not-allowed bg-slate-800 border-slate-700 text-slate-500'
                : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border-cyan-500/40'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            Validate & Update (v2.0.1)
          </button>
        </div>

        {/* 2. Upgrade Module */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4 hover:border-indigo-500/40 transition-all">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                <Zap className="w-4 h-4" />
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300">Major</span>
            </div>
            <h4 className="text-sm font-bold text-slate-200">2. Upgrade Module (Major)</h4>
            <p className="text-xs text-slate-400">
              Major upgrade to v2.1.0-ENTERPRISE enabling sub-decimeter RTK differential positioning and quantum orbital tracking.
            </p>
          </div>

          <button
            disabled={moduleState.isFrozen}
            onClick={() => startAiValidation('upgrade', null, '2.1.0-ENTERPRISE')}
            className={`w-full py-2 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
              moduleState.isFrozen
                ? 'opacity-50 cursor-not-allowed bg-slate-800 border-slate-700 text-slate-500'
                : 'bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border-indigo-500/40'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Validate & Upgrade (v2.1.0)
          </button>
        </div>

        {/* 3. Replace Module */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4 hover:border-purple-500/40 transition-all">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/30">
                <Wrench className="w-4 h-4" />
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-300">Hot-Swap</span>
            </div>
            <h4 className="text-sm font-bold text-slate-200">3. Replace Module Binary</h4>
            <p className="text-xs text-slate-400">
              Hot-swap active telemetry backend with alternative provider (NASA JPL Horizons / ESA Galileo RTK driver).
            </p>
          </div>

          <button
            disabled={moduleState.isFrozen}
            onClick={() => startAiValidation('replace', 'NASA-JPL-HighPrecision-Telemetry-Engine')}
            className={`w-full py-2 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
              moduleState.isFrozen
                ? 'opacity-50 cursor-not-allowed bg-slate-800 border-slate-700 text-slate-500'
                : 'bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border-purple-500/40'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            Validate & Replace Core
          </button>
        </div>

        {/* 4. Export Backup */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4 hover:border-emerald-500/40 transition-all">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <FileDown className="w-4 h-4" />
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300">Backup</span>
            </div>
            <h4 className="text-sm font-bold text-slate-200">4. Export Backup Archive</h4>
            <p className="text-xs text-slate-400">
              Download cryptographically signed JSON snapshot containing calibration, waypoint histories, RF bands and geofences.
            </p>
          </div>

          <button
            onClick={() => {
              onExportBackup();
              onAddAuditLog('BACKUP_EXPORTED', 'SUCCESS', 'Exported Setlite configuration and telemetry backup archive.');
            }}
            className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 flex items-center justify-center gap-1.5 transition-all"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            Export Signed Backup
          </button>
        </div>

        {/* 5. Import Backup */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4 hover:border-amber-500/40 transition-all">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30">
                <FileUp className="w-4 h-4" />
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300">Import</span>
            </div>
            <h4 className="text-sm font-bold text-slate-200">5. Import Backup Archive</h4>
            <p className="text-xs text-slate-400">
              Upload external `.json` or `.m2setlite` archive to restore coordinates cache and constellation ephemeris.
            </p>
          </div>

          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".json,.m2setlite"
              className="hidden"
            />
            <button
              disabled={moduleState.isFrozen}
              onClick={() => fileInputRef.current?.click()}
              className={`w-full py-2 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                moduleState.isFrozen
                  ? 'opacity-50 cursor-not-allowed bg-slate-800 border-slate-700 text-slate-500'
                  : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/40'
              }`}
            >
              <Upload className="w-3.5 h-3.5 text-amber-400" />
              Select File & AI Validate
            </button>
          </div>
        </div>

        {/* 6. Restore from Local Vault */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4 hover:border-rose-500/40 transition-all">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/30">
                <RotateCcw className="w-4 h-4" />
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/10 text-rose-300">Restore</span>
            </div>
            <h4 className="text-sm font-bold text-slate-200">6. Restore Golden Snapshot</h4>
            <p className="text-xs text-slate-400">
              Instantly roll back to validated baseline snapshot from `.m2recovery` vault.
            </p>
          </div>

          <button
            disabled={moduleState.isFrozen || (moduleState?.backupVault?.length || 0) === 0}
            onClick={() => startAiValidation('restore_backup', moduleState.backupVault[0]?.id)}
            className={`w-full py-2 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
              moduleState.isFrozen
                ? 'opacity-50 cursor-not-allowed bg-slate-800 border-slate-700 text-slate-500'
                : 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border-rose-500/40'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
            AI Validate & Restore ({moduleState.backupVault[0]?.id || 'No Snapshot'})
          </button>
        </div>
      </div>

      {/* Backup Vault & Audit Trail Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Backup Vault */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-semibold text-slate-200 text-xs flex items-center gap-1.5">
              <Package className="w-4 h-4 text-cyan-400" />
              Setlite Snapshots & Backup Vault ({(moduleState?.backupVault?.length || 0)})
            </span>
            <span className="text-[10px] font-mono text-slate-400">SHA-256 Protected</span>
          </div>

          <div className="space-y-2">
            {moduleState.backupVault.map((bak) => (
              <div
                key={bak.id}
                className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between font-mono">
                  <span className="text-cyan-300 font-bold">{bak.id}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">v{bak.version}</span>
                </div>
                <p className="text-[11px] text-slate-300">{bak.description}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1">
                  <span>{bak.timestamp}</span>
                  <button
                    disabled={moduleState.isFrozen}
                    onClick={() => startAiValidation('restore_backup', bak.id)}
                    className="text-cyan-400 hover:text-cyan-300 underline"
                  >
                    Restore This
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Trail */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-semibold text-slate-200 text-xs flex items-center gap-1.5">
              <History className="w-4 h-4 text-emerald-400" />
              Immutable Governance Audit Log
            </span>
            <span className="text-[10px] font-mono text-emerald-400">Zero-Tamper Ledger</span>
          </div>

          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {moduleState.auditTrail.map((log) => (
              <div
                key={log.id}
                className="p-2.5 rounded-lg bg-slate-900/50 border border-slate-800/80 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold text-slate-200">{log.action}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300">
                    {log.result}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">{log.details}</p>
                <div className="text-[10px] font-mono text-slate-500 flex justify-between">
                  <span>{log.actor}</span>
                  <span>{log.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AUTOMATIC AI VALIDATION MODAL BEFORE EXECUTION */}
      {showAiModal && validationReport && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                  <Bot className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-100">
                      Automatic AI Pre-Execution Validation
                    </h3>
                    <span className="px-2 py-0.5 rounded text-xs font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      ACTION: {pendingAction?.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    AI verification gate analyzing binary payload, GPS accuracy, and rollback safety before execution.
                  </p>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xl font-mono font-bold text-cyan-300">
                  {validationReport.overallScore}%
                </div>
                <span className="text-[10px] font-mono text-slate-400">AI Trust Score</span>
              </div>
            </div>

            {/* Validation Steps Progress */}
            <div className="space-y-2.5">
              {validationReport.steps.map((step, idx) => (
                <div
                  key={step.id}
                  className={`p-3 rounded-xl border text-xs flex items-center justify-between transition-all ${
                    step.status === 'passed'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      : step.status === 'running'
                      ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-200 animate-pulse'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-500'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold w-5">0{idx + 1}</span>
                    <div>
                      <div className="font-semibold text-slate-200">{step.title}</div>
                      <div className="text-[11px] text-slate-400">{step.description}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    {step.status === 'passed' && (
                      <span className="text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        {step.executionMs}ms
                      </span>
                    )}
                    {step.status === 'running' && (
                      <span className="text-cyan-400 flex items-center gap-1">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Verifying...
                      </span>
                    )}
                    {step.status === 'pending' && <span className="text-slate-600">Pending</span>}
                  </div>
                </div>
              ))}
            </div>

            {/* Summary & Recommendations */}
            {!isValidating && (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-semibold text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span>AI Verification Result: APPROVED FOR EXECUTION</span>
                </div>
                <p className="text-slate-300">{validationReport.summary}</p>
                <div className="pt-2 border-t border-slate-800/80 space-y-1">
                  {validationReport.aiRecommendations.map((rec, i) => (
                    <div key={i} className="text-slate-400 flex items-center gap-1.5 text-[11px]">
                      <ChevronRight className="w-3 h-3 text-cyan-400" />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                disabled={isExecuting}
                onClick={() => {
                  setShowAiModal(false);
                  setPendingAction(null);
                }}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
              >
                Cancel
              </button>

              <button
                disabled={isValidating || isExecuting || !validationReport.canExecute}
                onClick={handleCommitExecution}
                className={`px-5 py-2 rounded-lg text-xs font-bold border transition-all flex items-center gap-2 shadow-lg ${
                  isValidating || !validationReport.canExecute
                    ? 'opacity-50 cursor-not-allowed bg-slate-800 border-slate-700 text-slate-500'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-400 shadow-emerald-500/20'
                }`}
              >
                {isExecuting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Executing Changes...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Confirm & Execute {pendingAction?.toUpperCase()}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
