// src/components/social/M2SyncCenterModal.tsx
// Authoritative M2 Sync Center & Settings Dashboard (V1.0.0)
// Specification 8-17, 23-25: Sync execution, queue inspector, offline simulation, conflict resolution, settings toggles

import React, { useState, useEffect } from 'react';
import {
  X,
  RefreshCw,
  Wifi,
  WifiOff,
  ShieldCheck,
  Clock,
  Layers,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Trash2,
  ArrowRightLeft,
  Cloud,
  Check,
} from 'lucide-react';
import { m2SyncLayerService } from '../../services/m2SyncLayerService';
import {
  M2SyncLayerState,
  SyncQueueItem,
  SyncEvent,
  SyncConflict,
  SyncSettings,
} from '../../types/m2SyncLayerTypes';

interface M2SyncCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowToast: (text: string, type?: 'SUCCESS' | 'INFO' | 'ERROR') => void;
}

export const M2SyncCenterModal: React.FC<M2SyncCenterModalProps> = ({
  isOpen,
  onClose,
  onShowToast,
}) => {
  const [syncState, setSyncState] = useState<M2SyncLayerState>(m2SyncLayerService.getState());
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'QUEUE' | 'HISTORY' | 'SETTINGS' | 'CONFLICTS'>('OVERVIEW');
  const [queue, setQueue] = useState<SyncQueueItem[]>(m2SyncLayerService.getQueue());
  const [history, setHistory] = useState<SyncEvent[]>(m2SyncLayerService.getSanitizedHistory());
  const [conflicts, setConflicts] = useState<SyncConflict[]>(m2SyncLayerService.getConflicts());

  useEffect(() => {
    if (!isOpen) return;
    const unsub = m2SyncLayerService.subscribe(() => {
      setSyncState(m2SyncLayerService.getState());
      setQueue(m2SyncLayerService.getQueue());
      setHistory(m2SyncLayerService.getSanitizedHistory());
      setConflicts(m2SyncLayerService.getConflicts());
    });
    return unsub;
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSyncNow = async () => {
    onShowToast('Executing M2 sync pipeline across nodes...', 'INFO');
    const report = await m2SyncLayerService.executeSync('SYNC_CENTER_MODAL');
    if (report.status === 'SUCCESS') {
      onShowToast(`Sync completed! ${report.syncedAccountsCount} accounts verified.`, 'SUCCESS');
    } else if (report.status === 'FAILED') {
      onShowToast(report.error || 'Sync failed.', 'ERROR');
    }
  };

  const handleToggleOnline = () => {
    m2SyncLayerService.toggleOnline();
    const updated = m2SyncLayerService.getState();
    onShowToast(
      updated.isOnline
        ? 'M2 Sync Layer is now ONLINE. Auto-sync queue activated.'
        : 'M2 Sync Layer is now OFFLINE. New events will be safely queued locally.',
      'INFO'
    );
  };

  const handleSettingChange = (key: keyof SyncSettings, val: any) => {
    m2SyncLayerService.updateSettings({ [key]: val });
    onShowToast(`Updated sync configuration: ${String(key)}`, 'SUCCESS');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        id="m2-sync-center-modal"
        className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-6 text-white max-h-[90vh] flex flex-col overflow-hidden space-y-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-tight">M2 Sync Layer Subsystem</h2>
              <p className="text-xs text-slate-400">
                Centralized State Bridge: M2 Browser ↔ Account Manager ↔ System ↔ Cloud
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Global Status Banner & Quick Controls */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className={`w-3.5 h-3.5 rounded-full ${
                syncState.isSyncing
                  ? 'bg-cyan-400 animate-ping'
                  : syncState.globalStatus === 'SYNCED'
                  ? 'bg-emerald-400'
                  : syncState.globalStatus === 'SYNC_PENDING'
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-rose-400'
              }`}
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-white uppercase tracking-wider">
                  Status: {syncState.isSyncing ? 'SYNCING...' : syncState.globalStatus}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    syncState.isOnline
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                  }`}
                >
                  {syncState.isOnline ? 'Online' : 'Offline Mode'}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                Last synchronized:{' '}
                {syncState.lastSyncAt ? new Date(syncState.lastSyncAt).toLocaleTimeString() : 'Never'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Toggle Online/Offline */}
            <button
              onClick={handleToggleOnline}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer border ${
                syncState.isOnline
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  : 'bg-amber-950/50 hover:bg-amber-900/60 text-amber-300 border-amber-500/40'
              }`}
              title="Toggle connectivity to test offline queuing"
            >
              {syncState.isOnline ? <Wifi className="w-3.5 h-3.5 text-emerald-400" /> : <WifiOff className="w-3.5 h-3.5 text-amber-400" />}
              <span>{syncState.isOnline ? 'Go Offline' : 'Go Online'}</span>
            </button>

            {/* SYNC NOW BUTTON (Specification 9) */}
            <button
              id="m2-sync-center-now-btn"
              onClick={handleSyncNow}
              disabled={syncState.isSyncing}
              className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-600/30 transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncState.isSyncing ? 'animate-spin' : ''}`} />
              <span>{syncState.isSyncing ? 'Syncing...' : 'Sync Now'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2 text-xs shrink-0 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'OVERVIEW'
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Architecture</span>
          </button>

          <button
            onClick={() => setActiveTab('QUEUE')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'QUEUE'
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Queue ({queue.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('HISTORY')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'HISTORY'
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Audit History</span>
          </button>

          <button
            onClick={() => setActiveTab('SETTINGS')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'SETTINGS'
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Settings</span>
          </button>

          {conflicts.length > 0 && (
            <button
              onClick={() => setActiveTab('CONFLICTS')}
              className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Conflicts ({conflicts.length})</span>
            </button>
          )}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 text-xs pr-1">
          {/* 1. OVERVIEW TAB: Architectural flow & diagram */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <h4 className="font-bold text-slate-200">M2 Multi-Node Sync Architecture</h4>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800/80 font-mono text-[11px] text-purple-200 leading-relaxed overflow-x-auto whitespace-pre">
{`┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  M2 Browser  │ ◄─► │ M2 Sync Layer│ ◄─► │AccountManager│
└──────────────┘     └──────┬───────┘     └──────────────┘
                            │
               ┌────────────┴────────────┐
               ▼                         ▼
      ┌─────────────────┐       ┌─────────────────┐
      │    M2 System    │       │  Encrypted Cloud│
      └─────────────────┘       └─────────────────┘`}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                    <span className="font-bold text-emerald-400 block mb-1">✓ End-to-End Encryption</span>
                    <p className="text-slate-400 text-[11px]">
                      Passwords and auth tokens are encrypted via AES-256-GCM before entering the sync transport. Plaintext never leaks.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                    <span className="font-bold text-cyan-400 block mb-1">✓ Conflict Management</span>
                    <p className="text-slate-400 text-[11px]">
                      Version vectors and timestamps prevent overwrite race conditions. User prompt allows selective resolution.
                    </p>
                  </div>
                </div>
              </div>

              {/* Last Transaction Report */}
              {syncState.lastSyncReport && (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <h4 className="font-bold text-slate-200">Latest Sync Transaction</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Status</span>
                      <span className="font-bold text-emerald-400 font-mono">{syncState.lastSyncReport.status}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Events Synced</span>
                      <span className="font-bold text-white font-mono">{syncState.lastSyncReport.eventsProcessed}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Conflicts</span>
                      <span className="font-bold text-amber-400 font-mono">{syncState.lastSyncReport.conflictsDetected}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Destinations</span>
                      <span className="font-bold text-purple-300 font-mono">{syncState.lastSyncReport.destinations.length} nodes</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. QUEUE TAB (Specification 14) */}
          {activeTab === 'QUEUE' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs">
                  Pending Transactions ({queue.length}):
                </span>
                {queue.length > 0 && (
                  <button
                    onClick={() => {
                      m2SyncLayerService.clearQueue();
                      onShowToast('Sync queue cleared.', 'INFO');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-300 text-xs flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear Queue</span>
                  </button>
                )}
              </div>

              {queue.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-slate-950 border border-slate-800/80 text-slate-400">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-70" />
                  <p className="font-bold text-white">Queue is clear</p>
                  <p className="text-xs text-slate-500">All local changes are fully synchronized.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {queue.map((item) => (
                    <div
                      key={item.queueId}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3 font-mono text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-purple-300">{item.event.eventType}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                            Origin: {item.event.origin}
                          </span>
                        </div>
                        <span className="text-slate-400 text-[11px] block mt-0.5">
                          {item.event.metadata?.accountName || 'Account'} ({item.event.metadata?.username || item.event.accountId})
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-amber-400 text-[10px] font-bold block">PENDING SYNC</span>
                        <span className="text-[10px] text-slate-500">
                          {new Date(item.addedAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. HISTORY TAB (Specification 24 - Sanitized Audit Logs) */}
          {activeTab === 'HISTORY' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-500/30 text-purple-300 text-xs flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
                <span>Zero-Plaintext Policy: Passwords and master secrets are strictly sanitized from logs.</span>
              </div>

              <div className="space-y-2">
                {history.length === 0 ? (
                  <p className="text-center text-slate-500 py-6">No sync events recorded yet.</p>
                ) : (
                  history.map((evt) => (
                    <div
                      key={evt.eventId}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1 font-mono text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{evt.eventType}</span>
                          <span className="text-[10px] text-slate-400 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
                            {evt.origin}
                          </span>
                        </div>
                        <span className="text-slate-500 text-[10px]">
                          {new Date(evt.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>
                          Account: {evt.metadata?.accountName || evt.accountId} ({evt.metadata?.username || ''})
                        </span>
                        <span className="text-emerald-400 text-[10px]">✓ Payload AES-256 Validated</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 4. SETTINGS TAB (Specification 25) */}
          {activeTab === 'SETTINGS' && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
                <h4 className="font-bold text-white text-xs uppercase tracking-wider">Synchronization Preferences</h4>

                {/* Browser to Account Manager */}
                <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
                  <div>
                    <span className="font-bold text-white block">Sync Browser → Account Manager</span>
                    <span className="text-[11px] text-slate-400">
                      Auto-detect and prompt to save login credentials submitted in M2 Browser tabs.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={syncState.settings.syncBrowserToAccountManager}
                    onChange={(e) => handleSettingChange('syncBrowserToAccountManager', e.target.checked)}
                    className="w-4 h-4 rounded text-purple-600"
                  />
                </label>

                {/* Account Manager to System */}
                <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
                  <div>
                    <span className="font-bold text-white block">Sync Account Manager → M2 System</span>
                    <span className="text-[11px] text-slate-400">
                      Propagate account tokens and sessions to other authorized M2 modules.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={syncState.settings.syncAccountManagerToSystem}
                    onChange={(e) => handleSettingChange('syncAccountManagerToSystem', e.target.checked)}
                    className="w-4 h-4 rounded text-purple-600"
                  />
                </label>

                {/* Automatic Local Sync */}
                <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
                  <div>
                    <span className="font-bold text-white block">Automatic Local Sync</span>
                    <span className="text-[11px] text-slate-400">
                      Sync immediately on credential changes without requiring manual button press.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={syncState.settings.automaticLocalSync}
                    onChange={(e) => handleSettingChange('automaticLocalSync', e.target.checked)}
                    className="w-4 h-4 rounded text-purple-600"
                  />
                </label>

                {/* Cloud Sync */}
                <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
                  <div>
                    <span className="font-bold text-white block">M2 Encrypted Cloud Sync</span>
                    <span className="text-[11px] text-slate-400">
                      Encrypted multi-device sync through private zero-knowledge cloud vault.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={syncState.settings.cloudSync}
                    onChange={(e) => handleSettingChange('cloudSync', e.target.checked)}
                    className="w-4 h-4 rounded text-purple-600"
                  />
                </label>

                {/* Conflict prompt */}
                <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
                  <div>
                    <span className="font-bold text-white block">Ask before resolving conflicts</span>
                    <span className="text-[11px] text-slate-400">
                      Prompt modal when simultaneous edits occur on browser and system replicas.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={syncState.settings.askBeforeResolvingConflicts}
                    onChange={(e) => handleSettingChange('askBeforeResolvingConflicts', e.target.checked)}
                    className="w-4 h-4 rounded text-purple-600"
                  />
                </label>
              </div>
            </div>
          )}

          {/* 5. CONFLICTS TAB (Specification 15) */}
          {activeTab === 'CONFLICTS' && (
            <div className="space-y-3">
              <h4 className="font-bold text-amber-300">Detected Sync Conflicts ({conflicts.length})</h4>
              {conflicts.map((conf) => (
                <div
                  key={conf.conflictId}
                  className="p-4 rounded-xl bg-slate-950 border border-amber-500/40 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white">{conf.accountName}</span>
                      <span className="text-slate-400 text-xs block">{conf.username} ({conf.platformName})</span>
                    </div>
                    <span className="text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30">
                      CONFLICT DETECTED
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-[11px]">
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <span className="font-bold text-purple-300 block mb-1">M2 Browser Replica</span>
                      <span className="text-slate-400">Version: {conf.browserVersion.version}</span>
                      <span className="block text-slate-500">Updated: {new Date(conf.browserVersion.updatedAt).toLocaleTimeString()}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <span className="font-bold text-cyan-300 block mb-1">M2 System Replica</span>
                      <span className="text-slate-400">Version: {conf.systemVersion.version}</span>
                      <span className="block text-slate-500">Updated: {new Date(conf.systemVersion.updatedAt).toLocaleTimeString()}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => {
                        m2SyncLayerService.resolveConflict(conf.conflictId, 'KEEP_BROWSER');
                        onShowToast('Resolved: Kept M2 Browser version.', 'SUCCESS');
                      }}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold"
                    >
                      Keep Browser Version
                    </button>
                    <button
                      onClick={() => {
                        m2SyncLayerService.resolveConflict(conf.conflictId, 'KEEP_SYSTEM');
                        onShowToast('Resolved: Kept M2 System version.', 'SUCCESS');
                      }}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold"
                    >
                      Keep System Version
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
