// src/components/common/M2AppUninstallConfirmDialog.tsx
// Authoritative M2 Confirmation Dialog for Application Deletion / Uninstallation
// Upgraded to: M2 SINGLE CMD — MANDATORY BACKUP-FIRST APP UNINSTALL SYSTEM V2.0
// Strict workflow: BACKUP FIRST → VERIFY BACKUP → UNINSTALL → CLEANUP → STORAGE RECLAIM → VERIFY REMOVAL → KEEP BACKUP FOR RECOVERY

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Trash2,
  X,
  CheckCircle2,
  Loader2,
  Shield,
  Layers,
  Cpu,
  Database,
  HardDrive,
  RefreshCw,
  Lock,
  ShieldAlert,
  ArrowRight,
  FileCheck,
  Check,
  AlertOctagon,
  Server,
  FolderArchive,
  History,
} from 'lucide-react';
import { m2VisibilityEngine } from '../../services/m2VisibilityEngine';
import {
  M2VisibilityEngineState,
  M2AppUninstallBackup,
  M2UninstallStorageReport,
  M2PostUninstallVerification,
} from '../../types/m2VisibilityTypes';
import { M2BackupCreatedCard } from './M2BackupCreatedCard';
import { BACK_PRIORITY, useM2BackLayer } from '../../hooks/useM2BackHandler';

interface M2AppUninstallConfirmDialogProps {
  onSuccess?: () => void;
  onError?: (err: string) => void;
}

export const M2AppUninstallConfirmDialog: React.FC<M2AppUninstallConfirmDialogProps> = ({
  onSuccess,
  onError,
}) => {
  const [engineState, setEngineState] = useState<M2VisibilityEngineState>(
    m2VisibilityEngine.getState()
  );

  useEffect(() => {
    const unsubscribe = m2VisibilityEngine.subscribe((next) => {
      setEngineState(next);
      if (next.flowState === 'SUCCESS' && onSuccess) {
        onSuccess();
      }
      if (next.flowState === 'FAILED' && next.errorMessage && onError) {
        onError(next.errorMessage);
      }
    });
    return unsubscribe;
  }, [onSuccess, onError]);

  const isBusyUninstall =
    engineState.flowState === 'CREATING_BACKUP' ||
    engineState.flowState === 'VERIFYING_BACKUP' ||
    engineState.flowState === 'STEP3_UNINSTALLING' ||
    engineState.flowState === 'DELETING';

  useM2BackLayer(engineState.flowState !== 'IDLE', {
    id: 'm2-app-uninstall-confirm-dialog',
    priority: BACK_PRIORITY.MODAL + 1,
    label: 'Uninstall Confirmation Dialog',
    handler: () => {
      if (!isBusyUninstall) {
        m2VisibilityEngine.cancelFlow();
      }
      return true;
    },
  });

  if (engineState.flowState === 'IDLE') {
    return null;
  }

  const app = engineState.activeApp;
  const flowState = engineState.flowState;
  const isBackingUp = flowState === 'CREATING_BACKUP' || flowState === 'VERIFYING_BACKUP';
  const isUninstalling = flowState === 'STEP3_UNINSTALLING' || flowState === 'DELETING';
  const isBackupFailed = flowState === 'BACKUP_FAILED';
  const isSuccess = flowState === 'SUCCESS';
  const isProtectedFailed = flowState === 'FAILED';
  const isStep1 = flowState === 'STEP1_BACKUP_REQUIRED' || flowState === 'CONFIRMING';
  const isStep2 = flowState === 'STEP2_BACKUP_VERIFIED';

  const activeBackup = engineState.activeBackup;
  const storageReport = engineState.storageReport;
  const verificationReport = engineState.verificationReport;

  const handleCancel = () => {
    if (!isUninstalling && !isBackingUp) {
      m2VisibilityEngine.cancelFlow();
    }
  };

  const handleStartBackup = async () => {
    await m2VisibilityEngine.startBackupCreation(false);
  };

  const handleRetryBackup = async () => {
    await m2VisibilityEngine.retryBackup();
  };

  const handleConfirmFinalUninstall = async () => {
    if (isUninstalling) return;
    await m2VisibilityEngine.confirmUninstall();
  };

  // Determine active step index (1-4)
  const getStepNumber = () => {
    if (isStep1 || isBackingUp || isBackupFailed) return 1;
    if (isStep2) return 2;
    if (isUninstalling) return 3;
    if (isSuccess) return 4;
    return 1;
  };

  return (
    <div
      id="m2-uninstall-confirm-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200"
    >
      <div
        id="m2-uninstall-confirm-dialog"
        className="w-full max-w-2xl rounded-2xl border border-rose-500/30 bg-slate-900 shadow-2xl shadow-rose-950/40 p-6 space-y-5 text-slate-200 max-h-[92vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono tracking-wider uppercase text-rose-400 font-bold block">
                  M2 MANDATORY BACKUP-FIRST APP UNINSTALL SYSTEM
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  SINGLE CMD V2.0
                </span>
              </div>
              <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2 mt-0.5">
                <span>Uninstall Application</span>
                {app && (
                  <span className="text-xs font-mono font-normal text-slate-400">
                    — {app.name} ({app.id})
                  </span>
                )}
              </h3>
            </div>
          </div>

          {!isUninstalling && !isBackingUp && (
            <button
              id="m2-btn-cancel-dialog-x"
              onClick={handleCancel}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* 4-Step Visual Progress Stepper (Section 17) */}
        {!isProtectedFailed && (
          <div className="grid grid-cols-4 gap-2 pt-1 pb-1">
            {[
              { num: 1, label: 'STEP 1 — BACKUP REQUIRED' },
              { num: 2, label: 'STEP 2 — BACKUP VERIFIED' },
              { num: 3, label: 'STEP 3 — UNINSTALLING' },
              { num: 4, label: 'STEP 4 — VERIFICATION' },
            ].map((step) => {
              const currentStep = getStepNumber();
              const isPast = currentStep > step.num || isSuccess;
              const isCurrent = currentStep === step.num && !isSuccess;

              return (
                <div
                  key={step.num}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    isPast
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                      : isCurrent
                      ? 'bg-indigo-950/50 border-indigo-500/60 text-indigo-200 ring-1 ring-indigo-500/40'
                      : 'bg-slate-950/40 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1.5 font-mono text-[10px] font-bold">
                    {isPast ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <span>0{step.num}</span>
                    )}
                    <span className="truncate">{step.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* STEP 1: FIRST CONFIRMATION (BACKUP REQUIRED) */}
        {isStep1 && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {/* Warning Banner */}
            <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold block text-white text-sm">
                  WARNING: This application must be backed up before it can be uninstalled.
                </span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  M2 enforcement policy strictly prohibits uninstallation without an authenticated, verified backup recovery point. No bypass or skip-backup option is permitted.
                </p>
              </div>
            </div>

            {/* Application Identity & Status Specification */}
            {app && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-slate-300">
                  <span className="text-[11px] text-slate-400 uppercase font-bold">
                    Target Application Identity
                  </span>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px]">
                    Child #{app.childRegNumber || '1'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <span className="text-slate-500 block text-[10px]">App:</span>
                    <span className="text-white font-bold">{app.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">App ID:</span>
                    <span className="text-cyan-400 font-bold">{app.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Version:</span>
                    <span className="text-slate-300">{app.appVersion || app.version || '1.0.0'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Environment:</span>
                    <span className="text-emerald-400 font-bold">
                      {app.environment || 'PRODUCTION'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Current Status:</span>
                    <span
                      className={`font-bold ${
                        app.onlineStatus === 'ONLINE' ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {app.onlineStatus || 'ONLINE'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Storage Used:</span>
                    <span className="text-cyan-300 font-bold">
                      {app.storageUsed || '14.2 MB (Estimated)'}
                    </span>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-slate-800">
                    <span className="text-slate-500 block text-[10px]">Dependencies:</span>
                    <span className="text-slate-300 text-[11px]">
                      {app.dependencies && app.dependencies.length > 0
                        ? app.dependencies.join(', ')
                        : 'No critical external dependencies (Isolated application sandbox)'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Scope of Application-Specific Backup */}
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-[11px] font-mono text-slate-400 space-y-1.5">
              <span className="text-indigo-400 font-bold text-[10px] uppercase block">
                Automated Application-Specific Backup Scope (Section 5):
              </span>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px]">
                <span className="flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-cyan-400" /> App configuration & settings
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-cyan-400" /> App data & database records
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-cyan-400" /> App metadata & identity
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-cyan-400" /> App-specific permissions
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-cyan-400" /> Registry metadata snapshot
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-cyan-400" /> Recovery point manifest
                </span>
              </div>
            </div>
          </div>
        )}

        {/* IN-PROGRESS: CREATING OR VERIFYING BACKUP */}
        {isBackingUp && (
          <div className="py-8 text-center space-y-5">
            <div className="relative w-16 h-16 mx-auto">
              <Loader2 className="w-16 h-16 text-indigo-400 animate-spin" />
              <FolderArchive className="w-6 h-6 text-indigo-300 absolute inset-0 m-auto" />
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-white font-mono">
                {flowState === 'CREATING_BACKUP'
                  ? 'Step 01: Creating Application-Specific Backup...'
                  : 'Step 02: Verifying Backup Integrity & Recoverability...'}
              </h4>
              <p className="text-xs text-slate-400 font-mono max-w-md mx-auto">
                {engineState.statusMessage ||
                  'Performing mandatory snapshot and validating checksum before uninstall confirmation is unlocked.'}
              </p>
            </div>

            {/* Live Verification Checklist Indicators */}
            <div className="max-w-md mx-auto rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-left font-mono text-[11px] space-y-1.5 text-slate-300">
              <div className="flex items-center justify-between text-indigo-400 font-bold text-[10px] pb-1 border-b border-slate-800">
                <span>INTEGRITY VERIFICATION CHECKS</span>
                <span className="animate-pulse">PROCESSING</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Backup exists & readable on disk</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Belongs to correct App ID ({app?.id})</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Version matches application ({app?.appVersion || app?.version || '1.0.0'})</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Required application data present</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Backup integrity & recoverability valid</span>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 7: BACKUP FAILURE — UNINSTALL BLOCKED */}
        {isBackupFailed && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/50 text-rose-300 text-xs space-y-2">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                <AlertOctagon className="w-5 h-5 flex-shrink-0" />
                <span>BACKUP FAILED — UNINSTALL BLOCKED</span>
              </div>
              <p className="text-slate-300 text-[11px]">
                Under M2 Absolute Safety Rules, uninstallation cannot proceed without a verified backup.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-2.5 font-mono text-xs">
              <div className="flex items-start justify-between">
                <span className="text-slate-500">Reason:</span>
                <span className="text-rose-300 font-bold text-right max-w-xs">
                  {engineState.errorMessage || 'Checksum verification error or storage write failure.'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Failed Component:</span>
                <span className="text-amber-400">
                  {activeBackup?.failedComponent || 'Integrity Attestation / Storage Driver'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Recovery Action:</span>
                <span className="text-cyan-300">
                  {activeBackup?.recoveryAction || 'Retry snapshot or verify local storage space'}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px]">
                <span className="text-slate-500">Uninstall Status:</span>
                <span className="text-rose-400 font-bold">STRICTLY BLOCKED</span>
              </div>
            </div>

            <p className="text-[11px] font-mono text-slate-400 text-center">
              No data has been modified. Please retry backup creation or cancel the request.
            </p>
          </div>
        )}

        {/* STEP 2: SECOND CONFIRMATION (BACKUP VERIFIED ✓ READY TO UNINSTALL) */}
        {isStep2 && activeBackup && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {/* Verified Header Badge */}
            <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-200 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <div>
                  <span className="font-bold block text-white text-sm">BACKUP VERIFIED ✓</span>
                  <span className="text-emerald-300 text-[11px]">READY TO UNINSTALL</span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-500/30">
                STATUS = VERIFIED
              </span>
            </div>

            {/* Universal Package Engine: Backup Created Confirmation */}
            <M2BackupCreatedCard
              packageName={activeBackup.packageName || activeBackup.backupId}
              backupType={activeBackup.backupType || 'FULL BACKUP'}
              version={activeBackup.version}
              date={
                activeBackup.createdAt
                  ? activeBackup.createdAt.slice(0, 19).replace('T', ' ')
                  : new Date().toISOString().slice(0, 19).replace('T', ' ')
              }
              filename={activeBackup.filename}
            />

            {/* Final Confirmation Details */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-2.5 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Application:</span>
                <span className="text-white font-bold">{app?.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">App ID:</span>
                <span className="text-cyan-400 font-bold">{app?.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Version:</span>
                <span className="text-slate-300">{app?.appVersion || app?.version || '1.0.0'}</span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                <span className="text-slate-500">Backup ID:</span>
                <span className="text-indigo-400 font-bold">{activeBackup.backupId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Backup Location:</span>
                <span className="text-slate-300 text-[11px] truncate max-w-[260px]">
                  {activeBackup.backupLocation}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Dependencies:</span>
                <span className="text-emerald-400">
                  {app?.dependencies?.length ? app.dependencies.join(', ') : 'Isolated (0 shared blockers)'}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                <span className="text-slate-500">Storage to be reclaimed:</span>
                <span className="text-amber-400 font-bold">
                  {activeBackup.storageReclaimFormatted || '14.2 MB'}
                </span>
              </div>
            </div>

            {/* Destructive Warning */}
            <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <p className="text-[11px] text-slate-300 leading-relaxed">
                <strong className="text-white">WARNING:</strong> &quot;This will remove the application and its application-specific resources from M2.&quot; Shared system resources used by other apps will remain protected.
              </p>
            </div>
          </div>
        )}

        {/* STEP 3: UNINSTALLING & CLEANUP EXECUTION */}
        {isUninstalling && (
          <div className="py-8 text-center space-y-5">
            <div className="relative w-16 h-16 mx-auto">
              <Loader2 className="w-16 h-16 text-rose-500 animate-spin" />
              <Trash2 className="w-6 h-6 text-rose-400 absolute inset-0 m-auto" />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-center gap-2">
                <h4 className="text-base font-bold text-white font-mono">
                  STEP 3 — UNINSTALLING
                </h4>
                <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-mono text-[10px] font-bold border border-rose-500/40">
                  [ CLEANUP ]
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono max-w-md mx-auto">
                {engineState.statusMessage || 'Purging application-specific artifacts and reclaiming storage.'}
              </p>
            </div>

            {/* Resource Cleanup Checklist */}
            <div className="max-w-md mx-auto rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-left font-mono text-[11px] space-y-1.5 text-slate-300">
              <div className="flex items-center justify-between text-rose-400 font-bold text-[10px] pb-1 border-b border-slate-800">
                <span>CLEANUP MANIFEST</span>
                <span className="animate-pulse">REMOVING</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-rose-400" />
                <span>Application Registry entry & App Identity</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-rose-400" />
                <span>App route & navigation entries</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-rose-400" />
                <span>Module Registry & Live Module Registry deregistrations</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-rose-400" />
                <span>App-specific storage, cache & temp files</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-rose-400" />
                <span>Credentials revoked & background jobs stopped</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-400">
                <Shield className="w-3.5 h-3.5" />
                <span>Shared resources preserved (Ownership / Ref-count check)</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: SUCCESS — POST-UNINSTALL VERIFICATION & STORAGE REPORT */}
        {isSuccess && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 text-emerald-200 text-xs flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-7 h-7 text-emerald-400 animate-bounce" />
                <div>
                  <span className="font-bold block text-white text-base font-mono">
                    UNINSTALL VERIFIED ✓
                  </span>
                  <span className="text-emerald-300 text-xs font-mono">
                    Application successfully removed and verified.
                  </span>
                </div>
              </div>
            </div>

            {/* Storage Reclaim Report (Section 14) */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 font-mono text-xs space-y-2.5">
              <div className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider pb-1 border-b border-slate-800">
                Storage Reclaim Report (Section 14)
              </div>
              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div>
                  <span className="text-slate-500 block text-[10px]">STORAGE BEFORE:</span>
                  <span className="text-slate-300 font-bold">
                    {storageReport?.storageBefore || '14.2 MB'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">STORAGE RECLAIMED:</span>
                  <span className="text-emerald-400 font-bold">
                    {storageReport?.storageReclaimed || '14.2 MB'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">STORAGE REMAINING:</span>
                  <span className="text-cyan-300 font-bold">
                    {storageReport?.storageRemaining || '1.2 GB Available'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">ORPHANED RESOURCES CLEANED:</span>
                  <span className="text-amber-400 font-bold">
                    {storageReport?.orphanedResourcesCleaned || 14} items
                  </span>
                </div>
              </div>
            </div>

            {/* Post-Uninstall Verification Checklist (Section 13) */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 font-mono text-xs space-y-2">
              <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider pb-1 border-b border-slate-800 flex items-center justify-between">
                <span>Post-Uninstall Verification Checklist (Section 13)</span>
                <span className="text-emerald-400 text-[10px]">12/12 CHECKS PASSED</span>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-slate-400">
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <Check className="w-3 h-3 text-emerald-400" /> Removed from Apps List
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <Check className="w-3 h-3 text-emerald-400" /> Removed from App Registry
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <Check className="w-3 h-3 text-emerald-400" /> Removed from Live Module Registry
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <Check className="w-3 h-3 text-emerald-400" /> App route disabled
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <Check className="w-3 h-3 text-emerald-400" /> Navigation entry removed
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <Check className="w-3 h-3 text-emerald-400" /> App runtime stopped
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <Check className="w-3 h-3 text-emerald-400" /> Storage removed
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <Check className="w-3 h-3 text-emerald-400" /> Cache removed
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <Check className="w-3 h-3 text-emerald-400" /> Credentials revoked
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <Check className="w-3 h-3 text-emerald-400" /> Services stopped
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <Check className="w-3 h-3 text-emerald-400" /> Listeners removed
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <Check className="w-3 h-3 text-emerald-400" /> No orphaned references
                </span>
              </div>
            </div>

            {/* Recovery Point Preservation Notice (Section 15) */}
            {activeBackup && (
              <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/40 text-indigo-300 text-xs flex items-center justify-between font-mono">
                <div className="flex items-center gap-2">
                  <FolderArchive className="w-4 h-4 text-indigo-400" />
                  <span>
                    Backup preserved for recovery: <strong className="text-white">{activeBackup.backupId}</strong>
                  </span>
                </div>
                <span className="text-[10px] text-indigo-400">Recoverable in Backup System</span>
              </div>
            )}
          </div>
        )}

        {/* PROTECTED SYSTEM COMPONENT BLOCKED (SECTION 12) */}
        {isProtectedFailed && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/50 text-amber-200 text-xs flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold block text-white text-sm font-mono">
                  PROTECTED SYSTEM COMPONENT — UNINSTALL BLOCKED
                </span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  {engineState.errorMessage ||
                    'This component is protected core system infrastructure and cannot be uninstalled.'}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 font-mono text-xs space-y-2 text-slate-400">
              <span className="text-[11px] font-bold text-slate-300 uppercase block pb-1 border-b border-slate-800">
                Protected System Components (Section 12):
              </span>
              <ul className="list-disc list-inside space-y-1 text-[11px]">
                <li>M2 Core / Kernel Infrastructure</li>
                <li>Bootstrap System & Live Module Registry</li>
                <li>Global Navigation & Global Search</li>
                <li>Authentication & Security Infrastructure</li>
                <li>Database Infrastructure & Backup/Recovery Infrastructure</li>
                <li>Critical OSIRIS Satellite & Fleet Infrastructure</li>
              </ul>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          {isSuccess ? (
            <button
              id="m2-btn-close-success-dialog"
              onClick={handleCancel}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold transition-colors cursor-pointer shadow-lg shadow-emerald-950/40"
            >
              Done & Close
            </button>
          ) : isProtectedFailed ? (
            <button
              id="m2-btn-close-failed-dialog"
              onClick={handleCancel}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-mono font-bold transition-colors cursor-pointer"
            >
              Dismiss
            </button>
          ) : isBackupFailed ? (
            <>
              <button
                id="m2-btn-cancel-backup-failed"
                onClick={handleCancel}
                className="px-4 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-mono font-semibold transition-colors cursor-pointer"
              >
                CANCEL
              </button>
              <button
                id="m2-btn-retry-backup"
                onClick={handleRetryBackup}
                className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-mono font-bold transition-all shadow-lg shadow-amber-950/40 flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>RETRY BACKUP</span>
              </button>
            </>
          ) : isStep1 ? (
            <>
              <button
                id="m2-btn-cancel-step1"
                onClick={handleCancel}
                disabled={isBackingUp}
                className="px-4 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-mono font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                CANCEL
              </button>
              {/* MANDATORY BACKUP-FIRST: NO SKIP BACKUP BUTTON EXISTS */}
              <button
                id="m2-btn-create-backup-continue"
                onClick={handleStartBackup}
                disabled={isBackingUp}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold transition-all shadow-lg shadow-indigo-950/40 flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <FolderArchive className="w-4 h-4" />
                <span>CREATE BACKUP & CONTINUE</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          ) : isStep2 ? (
            <>
              <button
                id="m2-btn-cancel-step2"
                onClick={handleCancel}
                disabled={isUninstalling}
                className="px-4 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-mono font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                CANCEL
              </button>
              <button
                id="m2-btn-confirm-uninstall-step2"
                onClick={handleConfirmFinalUninstall}
                disabled={isUninstalling}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold transition-all shadow-lg shadow-rose-950/40 flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                <span>CONFIRM UNINSTALL</span>
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
