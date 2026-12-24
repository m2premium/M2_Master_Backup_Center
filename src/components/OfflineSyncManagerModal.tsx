// src/components/OfflineSyncManagerModal.tsx
// Authoritative Global Offline-First Synchronizer, Conflict Resolver, and Checkpoints Inspector

import React, { useState, useEffect } from 'react';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  Server,
  HardDrive,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Download,
  Trash2,
  Clock,
  Laptop,
  Check,
  X,
  Layers,
  Sparkles,
  GitBranch,
  FileCheck,
  HelpCircle,
  Hash,
  Database,
  Globe,
  Radio,
} from 'lucide-react';
import { offlineSyncService } from '../services/m2OfflineSyncService';
import { OfflineSyncState, SyncConflictRecord } from '../types/offlineSync';

interface OfflineSyncManagerModalProps {
  onClose: () => void;
}

export const OfflineSyncManagerModal: React.FC<OfflineSyncManagerModalProps> = ({ onClose }) => {
  const [syncState, setSyncState] = useState<OfflineSyncState>(offlineSyncService.getState());
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'status' | 'queue' | 'conflicts' | 'checkpoints' | 'services' | 'ledger'>('status');
  const [selectedConflict, setSelectedConflict] = useState<SyncConflictRecord | null>(null);

  useEffect(() => {
    const unsub = offlineSyncService.subscribe((s) => setSyncState(s));
    return unsub;
  }, []);

  const handleSyncNow = async () => {
    setIsSyncing(true);
    setSyncFeedback('Connecting to central server and synchronizing local offline queue...');
    const result = await offlineSyncService.syncPendingMutationsToServer();
    setIsSyncing(false);
    setSyncFeedback(result.message);
  };

  const handleToggleSimulateOffline = () => {
    offlineSyncService.setSimulateOffline(!syncState.isSimulatedOffline);
  };

  const handleClearQueue = () => {
    if (window.confirm('Are you sure you want to clear the pending local offline queue?')) {
      offlineSyncService.clearPendingQueue();
      setSyncFeedback('Local offline queue cleared.');
    }
  };

  const handleExportBackup = () => {
    const json = offlineSyncService.exportOfflineArchive();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `m2-offline-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSyncFeedback('Offline backup archive downloaded successfully.');
  };

  const handleResolveConflict = (conflictId: string, resolution: 'LAST_WRITE_WINS' | 'LOCAL_KEPT' | 'REMOTE_KEPT') => {
    offlineSyncService.resolveConflict(conflictId, resolution);
    setSelectedConflict(null);
    setSyncFeedback(`Conflict resolved using ${resolution}.`);
  };

  return (
    <div className="w-[95vw] max-w-3xl bg-slate-950 border-2 border-cyan-500/40 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.25)] text-slate-100 overflow-hidden flex flex-col font-sans animate-scale-in max-h-[85vh]">
      {/* Header */}
      <div className="px-5 py-4 bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 border-b border-cyan-500/20 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl border ${
            syncState.isOnline && !syncState.isSimulatedOffline
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
          }`}>
            {syncState.isOnline && !syncState.isSimulatedOffline ? (
              <Wifi className="w-5 h-5" />
            ) : (
              <WifiOff className="w-5 h-5 animate-pulse" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white tracking-wide uppercase">
                M2 Global Offline-First Sync & Conflict Architecture
              </h2>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                syncState.isOnline && !syncState.isSimulatedOffline
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              }`}>
                {syncState.isSimulatedOffline ? 'SIMULATED OFFLINE' : syncState.isOnline ? 'ONLINE' : 'OFFLINE'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">
              Device: <span className="text-cyan-300 font-semibold">{offlineSyncService.getDeviceId()}</span> • State Hash: <span className="text-slate-300 font-mono">{syncState.dataIntegrityStateHash}</span>
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-900/60 px-5 text-xs font-mono shrink-0 overflow-x-auto">
        <button
          onClick={() => setActiveTab('status')}
          className={`px-3 py-2.5 border-b-2 font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'status'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          Status & Sync
        </button>
        <button
          onClick={() => setActiveTab('queue')}
          className={`px-3 py-2.5 border-b-2 font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'queue'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Pending Queue ({syncState.pendingMutations.length})
        </button>
        <button
          onClick={() => setActiveTab('conflicts')}
          className={`px-3 py-2.5 border-b-2 font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'conflicts'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <GitBranch className="w-3.5 h-3.5" />
          Conflict Ledger ({syncState.conflictLedger.length})
        </button>
        <button
          onClick={() => setActiveTab('checkpoints')}
          className={`px-3 py-2.5 border-b-2 font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'checkpoints'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileCheck className="w-3.5 h-3.5" />
          Checkpoints ({syncState.syncCheckpoints.length})
        </button>
        <button
          onClick={() => setActiveTab('services')}
          className={`px-3 py-2.5 border-b-2 font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'services'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          Offline vs Online Matrix
        </button>
        <button
          onClick={() => setActiveTab('ledger')}
          className={`px-3 py-2.5 border-b-2 font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'ledger'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          Audit Ledger
        </button>
      </div>

      {/* Feedback Banner */}
      {syncFeedback && (
        <div className="px-5 py-2 bg-cyan-950/70 border-b border-cyan-500/30 text-xs font-mono text-cyan-300 flex items-center justify-between">
          <span>{syncFeedback}</span>
          <button onClick={() => setSyncFeedback(null)} className="text-cyan-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Content Body */}
      <div className="p-5 overflow-y-auto flex-1 font-sans text-xs">
        {/* TAB 1: STATUS */}
        {activeTab === 'status' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
                <div className="flex items-center justify-between text-slate-400 mb-1">
                  <span>Network Status</span>
                  <Laptop className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="text-sm font-bold text-white">
                  {syncState.isSimulatedOffline ? 'Air-Gapped (Simulated)' : syncState.isOnline ? 'Online Connected' : 'Offline Disconnected'}
                </div>
                <div className="text-[10px] text-slate-500 mt-1 font-mono">
                  {syncState.isOnline && !syncState.isSimulatedOffline ? 'Central server reachable' : 'Mutations stored safely locally'}
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
                <div className="flex items-center justify-between text-slate-400 mb-1">
                  <span>Pending Journal</span>
                  <HardDrive className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-sm font-bold text-amber-300">
                  {syncState.pendingMutations.length} Local Actions
                </div>
                <div className="text-[10px] text-slate-500 mt-1 font-mono">
                  {syncState.nextRetryDelayMs > 0 ? `Backoff: ${(syncState.nextRetryDelayMs / 1000).toFixed(1)}s` : 'Ready to drain'}
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
                <div className="flex items-center justify-between text-slate-400 mb-1">
                  <span>Last Server Check</span>
                  <Server className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-sm font-bold text-white">
                  {syncState.lastSyncTime || 'Pending sync'}
                </div>
                <div className="text-[10px] text-slate-500 mt-1 font-mono">
                  Endpoint: /api/sync/offline-mutations
                </div>
              </div>
            </div>

            {/* Offline-First Controls */}
            <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 space-y-3">
              <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                Offline-First Governance & Simulation Controls
              </h3>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                M2 AI Master is architected with a local-first engine. Every action executed in M2 Note, Media, Trading, or System Tools is saved immediately to IndexedDB and queued in the cryptographic change journal. When network connection is severed or unstable, the entire platform remains 100% operational.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={handleSyncNow}
                  disabled={isSyncing || syncState.isSimulatedOffline || !syncState.isOnline}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 text-white rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-cyan-900/30 transition-all"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  {isSyncing ? 'Synchronizing Queue...' : 'Force Immediate Server Sync'}
                </button>

                <button
                  onClick={handleToggleSimulateOffline}
                  className={`px-3 py-2 rounded-lg font-mono font-bold border transition-all flex items-center gap-2 ${
                    syncState.isSimulatedOffline
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 hover:bg-amber-500/30'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <WifiOff className="w-3.5 h-3.5" />
                  {syncState.isSimulatedOffline ? 'Disable Air-Gapped Simulation' : 'Simulate Air-Gapped Offline Mode'}
                </button>

                <button
                  onClick={handleExportBackup}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-mono transition-all flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Device Offline Archive
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: QUEUE */}
        {activeTab === 'queue' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-slate-400 font-mono text-[11px]">
                {syncState.pendingMutations.length} mutations in local operation journal
              </div>
              {syncState.pendingMutations.length > 0 && (
                <button
                  onClick={handleClearQueue}
                  className="text-rose-400 hover:text-rose-300 font-mono text-[11px] flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear Queue
                </button>
              )}
            </div>

            {syncState.pendingMutations.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl text-slate-500">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                <p className="font-semibold text-slate-400">Operation Journal is Clear</p>
                <p className="text-[11px] mt-1">All actions have been committed and synced to central server.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {syncState.pendingMutations.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 bg-slate-900/90 border border-slate-800 rounded-xl flex items-center justify-between gap-3 font-mono text-[11px]"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-cyan-400 font-bold">{m.actionType}</span>
                        <span className="text-slate-500">[{m.entity}]</span>
                        <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                          {m.id}
                        </span>
                      </div>
                      <div className="text-slate-400 text-[10px]">
                        {m.timestamp} • Retries: {m.retryCount} • Device: {m.clientDeviceId}
                      </div>
                      {m.error && <div className="text-rose-400 text-[10px]">{m.error}</div>}
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {m.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CONFLICTS */}
        {activeTab === 'conflicts' && (
          <div className="space-y-3">
            <div className="text-slate-400 text-[11px] leading-relaxed">
              Deterministic Last-Write-Wins (LWW) conflict engine detects when multiple clients or offline nodes update the same record simultaneously. Conflicting records are never dropped silently; they are preserved here for full manual inspection and rollback.
            </div>

            {syncState.conflictLedger.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl text-slate-500">
                <ShieldCheck className="w-8 h-8 text-cyan-400 mx-auto mb-2 opacity-80" />
                <p className="font-semibold text-slate-400">Zero Active Conflicts</p>
                <p className="text-[11px] mt-1">All replicated entities are in consensus with 100% integrity.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {syncState.conflictLedger.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-mono text-xs font-bold text-amber-400">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {c.entity} • {c.actionType}
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                        Resolution: {c.resolution}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      Detected: {c.detectedAt} • Resolved: {c.resolvedAt} by {c.resolvedBy}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => handleResolveConflict(c.id, 'LOCAL_KEPT')}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded font-mono text-[10px] border border-cyan-500/30"
                      >
                        Keep Local Version
                      </button>
                      <button
                        onClick={() => handleResolveConflict(c.id, 'REMOTE_KEPT')}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded font-mono text-[10px] border border-amber-500/30"
                      >
                        Keep Remote Version
                      </button>
                      <button
                        onClick={() => handleResolveConflict(c.id, 'LAST_WRITE_WINS')}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded font-mono text-[10px] border border-emerald-500/30"
                      >
                        Enforce LWW Default
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CHECKPOINTS */}
        {activeTab === 'checkpoints' && (
          <div className="space-y-3">
            <div className="text-slate-400 text-[11px] leading-relaxed">
              Sync checkpoints are atomic cryptographic commits certified during server reconciliation. Each checkpoint validates state integrity with a SHA-256 hash snapshot.
            </div>

            {syncState.syncCheckpoints.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl text-slate-500">
                <FileCheck className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="font-semibold text-slate-400">No Checkpoints Yet</p>
                <p className="text-[11px] mt-1">Checkpoints generate automatically on successful server batch synchronization.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {syncState.syncCheckpoints.map((cp) => (
                  <div
                    key={cp.checkpointId}
                    className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl flex items-center justify-between font-mono text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-white font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        {cp.checkpointId}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Hash: <span className="text-cyan-300">{cp.stateHashSha256}</span> • Committed {cp.mutationsCount} mutations
                      </div>
                      <div className="text-[10px] text-slate-500">{cp.timestamp}</div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {cp.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: SERVICES MATRIX */}
        {activeTab === 'services' && (
          <div className="space-y-3">
            <div className="text-slate-400 text-[11px] leading-relaxed">
              Clear distinction between services that run 100% offline versus those requiring an active internet connection:
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
              <div className="bg-slate-900/90 border border-emerald-500/30 rounded-xl p-3 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  100% Offline-First Modules
                </div>
                <ul className="space-y-1.5 text-[11px] text-slate-300">
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <strong>M2 Note</strong>: Notes, Checklists, Canvas Drawings, Voice Recordings, ZIP Vault
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <strong>M2 Media</strong>: Offline Audio Vault, Quran Audio, Local Playlists
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <strong>M2 Device Repair</strong>: Hardware Diagnostics, Schematics, Repair Tools
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <strong>M2 Crashed Centre</strong>: Local Self-Healing, Checksums, Recovery
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <strong>Database Management</strong>: Local DAL, Connection Pool Simulator, Backups
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <strong>M2 Trading & Crypto</strong>: Local Simulator, Technical Indicators, Offline Charts
                  </li>
                </ul>
              </div>

              <div className="bg-slate-900/90 border border-amber-500/30 rounded-xl p-3 space-y-2">
                <div className="flex items-center gap-2 text-amber-400 font-bold">
                  <Radio className="w-4 h-4" />
                  Online-Only External Services
                </div>
                <ul className="space-y-1.5 text-[11px] text-slate-300">
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                    <strong>M2 Web Browser</strong>: External website navigation & live internet search
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                    <strong>M2 Media Streaming</strong>: YouTube video search, VidMate live streaming
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                    <strong>Remote AI Providers</strong>: OpenAI, Anthropic, DeepSeek remote cloud endpoints
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                    <strong>Multi-Device Sync</strong>: Synchronizing local changes with remote central cloud
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: AUDIT LEDGER */}
        {activeTab === 'ledger' && (
          <div className="space-y-2">
            <div className="text-slate-400 font-mono text-[11px]">
              Chronological Audit Trail of Synchronization Events
            </div>
            {syncState.syncLedger.map((entry) => (
              <div
                key={entry.id}
                className="p-2.5 bg-slate-900/60 border border-slate-800 rounded-lg flex items-center justify-between font-mono text-[11px]"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`font-bold ${entry.status === 'SUCCESS' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      [{entry.status}]
                    </span>
                    <span className="text-white">{entry.type}</span>
                    <span className="text-slate-500">({entry.itemCount} items)</span>
                  </div>
                  <div className="text-slate-400 text-[10px] mt-0.5">{entry.details}</div>
                </div>
                <div className="text-slate-500 text-[10px] shrink-0">{entry.timestamp}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 py-3 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between shrink-0 font-mono text-xs">
        <span className="text-slate-400">
          Sync Status: <span className="text-cyan-300 font-bold">{syncState.syncStatus}</span>
        </span>
        <button
          onClick={onClose}
          className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors font-sans font-bold"
        >
          Close
        </button>
      </div>
    </div>
  );
};
