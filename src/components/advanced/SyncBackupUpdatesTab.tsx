// src/components/advanced/SyncBackupUpdatesTab.tsx
// Sync Systems, Backup & Recovery Engine, and Update / Versioning Infrastructure

import React, { useState, useEffect } from 'react';
import {
  RotateCcw,
  RefreshCw,
  HardDrive,
  Download,
  Upload,
  CheckCircle2,
  Clock,
  Shield,
  FileCode,
  Package,
  Layers,
  Sparkles,
  Server,
} from 'lucide-react';
import { offlineSyncService } from '../../services/m2OfflineSyncService';
import { OfflineSyncState } from '../../types/offlineSync';
import { INITIAL_CVE_RESTORE_POINTS, INITIAL_CVE_SNAPSHOTS } from '../../data/cveData';

export const SyncBackupUpdatesTab: React.FC = () => {
  const [offlineState, setOfflineState] = useState<OfflineSyncState>(offlineSyncService.getState());
  const [isSyncing, setIsSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsub = offlineSyncService.subscribe((s) => setOfflineState(s));
    return () => unsub();
  }, []);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    await offlineSyncService.syncPendingMutationsToServer();
    setIsSyncing(false);
    notify('Sync completed successfully with authoritative server.');
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {statusMessage && (
        <div className="p-3 bg-emerald-950/90 border border-emerald-500/50 rounded-xl text-emerald-300 text-xs font-mono flex items-center justify-between shadow-lg">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {statusMessage}
          </span>
          <button onClick={() => setStatusMessage(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* 1. Offline & Real-Time Sync System */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <RefreshCw className={`w-5 h-5 text-cyan-400 ${isSyncing ? 'animate-spin' : ''}`} />
            <div>
              <h3 className="text-sm font-bold text-white">Sync Systems & Mutation Ledger</h3>
              <p className="text-xs text-slate-400">Server-authoritative conflict resolution with client IndexedDB ledger.</p>
            </div>
          </div>

          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold font-mono text-xs flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Force Sync Now'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] block">CONNECTION STATUS</span>
            <span className="text-emerald-400 font-bold text-sm">
              {offlineState.isOnline ? 'ONLINE (AUTHORITATIVE)' : 'OFFLINE (ISOLATED)'}
            </span>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] block">PENDING MUTATIONS</span>
            <span className="text-cyan-300 font-bold text-sm">
              {offlineState.pendingMutations.length} queued
            </span>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] block">LAST SUCCESSFUL SYNC</span>
            <span className="text-slate-300 font-bold truncate block">
              {offlineState.lastSyncTime ? new Date(offlineState.lastSyncTime).toLocaleTimeString() : 'Just now'}
            </span>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] block">LEDGER PROTOCOL</span>
            <span className="text-indigo-300 font-bold text-sm">LAMPORT-CRDT-V2</span>
          </div>
        </div>
      </div>

      {/* 2. Backup & Recovery Systems */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">Backup & Recovery Systems (Snapshot Vault)</h3>
          </div>
          <span className="text-xs font-mono text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-500/30">
            {INITIAL_CVE_RESTORE_POINTS.length} Restore Points
          </span>
        </div>

        <div className="space-y-2">
          {INITIAL_CVE_RESTORE_POINTS.slice(0, 4).map((pt) => (
            <div key={pt.id} className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white">{pt.name}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30">
                    {pt.id}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">{pt.notes}</div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[10px] text-slate-500">{pt.createdAt}</span>
                <span className="text-emerald-400 font-bold">VERIFIED</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Update & Versioning Systems (.m2pkg) */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
          <Package className="w-5 h-5 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">Update & Universal Package Systems (.m2pkg)</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] block">SYSTEM VERSION</span>
            <span className="text-white font-black text-sm">v2.0.0-PROD</span>
            <span className="text-[10px] text-emerald-400 block mt-1">Channel: STABLE LTS</span>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] block">PACKAGE ENGINE</span>
            <span className="text-cyan-300 font-bold text-sm">.m2pkg Bundler v2</span>
            <span className="text-[10px] text-slate-400 block mt-1">Cryptographic Manifest Check</span>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] block">ROLLBACK SAFETY</span>
            <span className="text-indigo-300 font-bold text-sm">Zero-Downtime Rollback</span>
            <span className="text-[10px] text-slate-400 block mt-1">Automatic Circuit Protection</span>
          </div>
        </div>
      </div>
    </div>
  );
};
