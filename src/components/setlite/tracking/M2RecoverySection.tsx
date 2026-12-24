// src/components/setlite/tracking/M2RecoverySection.tsx
// Incident Recovery & Secure Reconnection Center for M2 Application Identity & Secure Communication Center

import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  Cpu,
  FolderArchive,
  History,
  Layers,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Unlock,
  Zap,
} from 'lucide-react';
import {
  M2TrackedApplication,
  M2RecoveryPhase,
} from '../../../types/m2TrackingTypes';
import { m2ApplicationIdentityService } from '../../../services/m2ApplicationIdentityService';
import { m2AppManagementService } from '../../../services/m2AppManagementService';
import { M2AppUninstallBackup } from '../../../types/m2VisibilityTypes';
import { M2BackupCreatedCard } from '../../common/M2BackupCreatedCard';

interface M2RecoverySectionProps {
  applications: M2TrackedApplication[];
  onRefresh: () => void;
  onSelectAppForMonitoring: (app: M2TrackedApplication) => void;
}

export const M2RecoverySection: React.FC<M2RecoverySectionProps> = ({
  applications,
  onRefresh,
  onSelectAppForMonitoring,
}) => {
  const [selectedAppId, setSelectedAppId] = useState<string>(applications[0]?.id || '');
  const [recoveryLog, setRecoveryLog] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uninstallBackups, setUninstallBackups] = useState<M2AppUninstallBackup[]>(() =>
    m2AppManagementService.listUninstallBackups()
  );
  const [restoringBackupId, setRestoringBackupId] = useState<string | null>(null);

  const loadBackups = () => {
    setUninstallBackups(m2AppManagementService.listUninstallBackups());
  };

  useEffect(() => {
    loadBackups();
    const unsub = m2AppManagementService.subscribe(() => {
      loadBackups();
    });
    return unsub;
  }, []);

  const currentApp = applications.find((a) => a.id === selectedAppId) || applications[0];

  const recoveryPhases: { phase: M2RecoveryPhase; label: string; desc: string }[] = [
    { phase: 'ISOLATED', label: '1. Incident Isolation', desc: 'Mutations blocked & ledger locked' },
    { phase: 'DIAGNOSIS', label: '2. Deep Diagnosis', desc: 'Root cause telemetry inspection' },
    { phase: 'REPAIR_UPDATE', label: '3. Repair / Update', desc: 'Deploy security binary hotfix' },
    { phase: 'VERIFICATION', label: '4. Verification', desc: 'Zero-Trust checksum attestation' },
    { phase: 'SECURITY_CHECK', label: '5. Security Check', desc: 'Dual-key clearance validation' },
    { phase: 'RESTORE_COMM', label: '6. Restore Comm', desc: 'Reopen TLS 1.3 telemetry pipe' },
    { phase: 'RECONNECTED', label: '7. Full Reconnect', desc: 'Restore normal production state' },
  ];

  const handleAdvanceStep = async (targetPhase: M2RecoveryPhase) => {
    if (!currentApp) return;
    setIsProcessing(true);

    const nowStr = new Date().toISOString().slice(11, 19);
    setRecoveryLog((prev) => [
      `[${nowStr}] Advancing ${currentApp.name} to phase: ${targetPhase}...`,
      ...prev,
    ]);

    await new Promise((r) => setTimeout(r, 400));
    m2ApplicationIdentityService.advanceRecoveryPhase(currentApp.id, targetPhase);

    setRecoveryLog((prev) => [
      `[${nowStr}] Phase ${targetPhase} certified. Cryptographic ledger updated.`,
      ...prev,
    ]);
    setIsProcessing(false);
    onRefresh();
  };

  const handleFullRecoverySequence = async () => {
    if (!currentApp) return;
    setIsProcessing(true);
    setRecoveryLog([`Starting automated end-to-end recovery sequence for ${currentApp.name}...`]);

    const phases: M2RecoveryPhase[] = [
      'DIAGNOSIS',
      'REPAIR_UPDATE',
      'VERIFICATION',
      'SECURITY_CHECK',
      'RESTORE_COMM',
      'RECONNECTED',
    ];

    for (const p of phases) {
      await new Promise((r) => setTimeout(r, 500));
      m2ApplicationIdentityService.advanceRecoveryPhase(currentApp.id, p);
      const nowStr = new Date().toISOString().slice(11, 19);
      setRecoveryLog((prev) => [`[${nowStr}] Step ${p} completed successfully.`, ...prev]);
    }

    setIsProcessing(false);
    onRefresh();
  };

  const handleRestoreBackup = (backupId: string) => {
    setRestoringBackupId(backupId);
    setTimeout(() => {
      const res = m2AppManagementService.restoreAppFromBackup(backupId);
      setRestoringBackupId(null);
      if (res.success) {
        onRefresh();
        loadBackups();
        const nowStr = new Date().toISOString().slice(11, 19);
        setRecoveryLog((prev) => [
          `[${nowStr}] Application successfully restored from backup: ${backupId}`,
          ...prev,
        ]);
      } else {
        alert(res.message);
      }
    }, 450);
  };

  const currentPhase = currentApp?.recoveryPhase || 'NONE';

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* 1. HEADER */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-indigo-500/40 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <RefreshCw className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-100">
                Incident Recovery & Secure Reconnection Workflow
              </h2>
              <p className="text-slate-400 mt-0.5">
                Incident → Isolation → Diagnosis → Repair/Update → Verify → Security Check → Restore Comm → Reconnect
              </p>
            </div>
          </div>

          <button
            onClick={handleFullRecoverySequence}
            disabled={isProcessing}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold transition flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20 active:scale-95 disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            <span>{isProcessing ? 'Executing Recovery...' : 'Automate Full Recovery'}</span>
          </button>
        </div>
      </div>

      {/* 2. RECOVERY SELECTOR & STAGES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold uppercase text-slate-100 flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-400" />
              <span>Target Application</span>
            </h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-slate-400 block mb-1">SELECT APPLICATION</label>
              <select
                value={selectedAppId}
                onChange={(e) => setSelectedAppId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.name} (#{app.childRegNumber})
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Current Phase:</span>
                <span className="text-indigo-400 font-bold">{currentPhase}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Isolation Level:</span>
                <span
                  className={`font-bold ${
                    currentApp?.isolationState?.level === 'ISOLATED' ||
                    currentApp?.isolationState?.level === 'EMERGENCY_LOCK'
                      ? 'text-rose-400'
                      : 'text-emerald-400'
                  }`}
                >
                  {currentApp?.isolationState?.level || 'NORMAL'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Online Status:</span>
                <span className="text-slate-200">{currentApp?.onlineStatus}</span>
              </div>
            </div>

            <button
              onClick={() => onSelectAppForMonitoring(currentApp)}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Activity className="w-3.5 h-3.5 text-indigo-400" />
              <span>Inspect Application Dashboard</span>
            </button>
          </div>
        </div>

        {/* 7 Phase Advancer Buttons */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold uppercase text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Step-by-Step Phase Execution</span>
            </h3>
            <span className="text-[10px] text-slate-500">Zero Data Loss Protocol</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {recoveryPhases.map((rp) => {
              const isCurrent = currentPhase === rp.phase;
              return (
                <div
                  key={rp.phase}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                    isCurrent
                      ? 'bg-indigo-950/40 border-indigo-500 text-slate-100'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="font-bold block">{rp.label}</span>
                    <span className="text-[10px] text-slate-500 block">{rp.desc}</span>
                  </div>

                  <button
                    onClick={() => handleAdvanceStep(rp.phase)}
                    disabled={isProcessing}
                    className="px-2.5 py-1.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600 border border-indigo-500/40 text-indigo-200 hover:text-white font-bold text-[10px] transition cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    Set Phase
                  </button>
                </div>
              );
            })}
          </div>

          {/* Execution Log */}
          {recoveryLog.length > 0 && (
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1 max-h-36 overflow-y-auto">
              <div className="text-[10px] text-slate-500 font-bold uppercase">Recovery Audit Log:</div>
              {recoveryLog.map((log, idx) => (
                <div key={idx} className="text-[11px] text-emerald-400 font-mono">
                  {log}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3. UNINSTALL BACKUPS & RECOVERY VAULT (Section 15) */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4 font-mono text-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <FolderArchive className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold uppercase text-slate-100">
                Uninstall Backups & Recovery Vault (Section 15)
              </h3>
              <p className="text-[11px] text-slate-400 font-normal">
                Verified application recovery points preserved before permanent uninstallation
              </p>
            </div>
          </div>

          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            {uninstallBackups.length} Preserved Backups
          </span>
        </div>

        {uninstallBackups.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-slate-950/60 border border-slate-800 text-slate-500 space-y-1">
            <FolderArchive className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="font-bold text-slate-400">No Uninstall Backups Stored</p>
            <p className="text-[11px]">
              When an application is uninstalled through the Mandatory Backup-First system, its verified recovery snapshot will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {uninstallBackups.map((bak) => (
              <div
                key={bak.backupId}
                className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3"
              >
                <M2BackupCreatedCard
                  packageName={bak.packageName || bak.backupId}
                  backupType={bak.backupType || 'FULL BACKUP'}
                  version={bak.version}
                  date={
                    bak.createdAt
                      ? bak.createdAt.slice(0, 19).replace('T', ' ')
                      : 'N/A'
                  }
                  filename={bak.filename}
                  compact={true}
                />

                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                  <div>
                    <span className="text-slate-500 block text-[10px]">APP ID</span>
                    <span className="text-cyan-400 font-bold">{bak.appId}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">VERSION</span>
                    <span className="text-slate-200">{bak.version}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">BACKUP ID</span>
                    <span className="text-indigo-300 font-bold truncate block" title={bak.backupId}>
                      {bak.backupId}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">CREATED AT</span>
                    <span className="text-slate-300 text-[10px]">
                      {bak.createdAt ? new Date(bak.createdAt).toLocaleString() : 'N/A'}
                    </span>
                  </div>
                  {bak.uninstallEventId && (
                    <div className="col-span-2">
                      <span className="text-slate-500 block text-[10px]">UNINSTALL EVENT</span>
                      <span className="text-amber-400 font-bold">{bak.uninstallEventId}</span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">
                    Size: {bak.sizeFormatted || '14.2 MB'}
                  </span>

                  <button
                    onClick={() => handleRestoreBackup(bak.backupId)}
                    disabled={restoringBackupId === bak.backupId}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 ${restoringBackupId === bak.backupId ? 'animate-spin' : ''}`} />
                    <span>{restoringBackupId === bak.backupId ? 'Restoring...' : 'Restore Application'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
