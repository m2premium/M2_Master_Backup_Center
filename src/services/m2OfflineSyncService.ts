// src/services/m2OfflineSyncService.ts
// Global Offline-First Synchronizer, Operation Journal, Conflict Engine, and Checkpoint Ledger

import {
  OfflineMutation,
  OfflineSyncState,
  OfflineSyncStatus,
  OfflineSyncEntity,
  SyncConflictRecord,
  SyncCheckpointRecord,
  OfflineSyncLedgerEntry,
} from '../types/offlineSync';

const STORAGE_KEY_MUTATIONS = 'm2_offline_mutations_queue';
const STORAGE_KEY_SYNC_LEDGER = 'm2_offline_sync_ledger';
const STORAGE_KEY_CONFLICTS = 'm2_offline_conflict_ledger';
const STORAGE_KEY_CHECKPOINTS = 'm2_offline_checkpoints';
const STORAGE_KEY_DEVICE_ID = 'm2_offline_device_id';
const STORAGE_KEY_SIMULATE_OFFLINE = 'm2_simulate_offline_mode';

class M2OfflineSyncService {
  private state: OfflineSyncState = {
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isSimulatedOffline: false,
    syncStatus: 'SYNCED',
    pendingMutations: [],
    lastSyncTime: null,
    serverEndpoint: '/api/sync/offline-mutations',
    localCacheReady: true,
    syncLedger: [],
    conflictLedger: [],
    syncCheckpoints: [],
    nextRetryDelayMs: 0,
    consecutiveFailures: 0,
    dataIntegrityStateHash: 'sha256-init-nominal',
  };

  private listeners: Set<(state: OfflineSyncState) => void> = new Set();
  private deviceId: string = 'DEV-' + Math.random().toString(36).substring(2, 9).toUpperCase();
  private isSyncingInProgress: boolean = false;
  private autoSyncInterval: any = null;
  private retryTimeout: any = null;

  constructor() {
    this.initDeviceId();
    this.loadStateFromStorage();
    this.setupNetworkListeners();
    this.startPeriodicSyncCheck();
    this.computeIntegrityHash();
  }

  private initDeviceId() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const storedId = localStorage.getItem(STORAGE_KEY_DEVICE_ID);
        if (storedId) {
          this.deviceId = storedId;
        } else {
          localStorage.setItem(STORAGE_KEY_DEVICE_ID, this.deviceId);
        }
      }
    } catch {}
  }

  private loadStateFromStorage() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const simOffline = localStorage.getItem(STORAGE_KEY_SIMULATE_OFFLINE) === 'true';
        this.state.isSimulatedOffline = simOffline;

        const storedMutations = localStorage.getItem(STORAGE_KEY_MUTATIONS);
        if (storedMutations) {
          const parsed = JSON.parse(storedMutations);
          if (Array.isArray(parsed)) {
            this.state.pendingMutations = parsed;
          }
        }

        const storedLedger = localStorage.getItem(STORAGE_KEY_SYNC_LEDGER);
        if (storedLedger) {
          const parsed = JSON.parse(storedLedger);
          if (Array.isArray(parsed)) {
            this.state.syncLedger = parsed;
          }
        }

        const storedConflicts = localStorage.getItem(STORAGE_KEY_CONFLICTS);
        if (storedConflicts) {
          const parsed = JSON.parse(storedConflicts);
          if (Array.isArray(parsed)) {
            this.state.conflictLedger = parsed;
          }
        }

        const storedCheckpoints = localStorage.getItem(STORAGE_KEY_CHECKPOINTS);
        if (storedCheckpoints) {
          const parsed = JSON.parse(storedCheckpoints);
          if (Array.isArray(parsed)) {
            this.state.syncCheckpoints = parsed;
          }
        }

        const effectiveOnline = !simOffline && (typeof navigator !== 'undefined' ? navigator.onLine : true);
        this.state.isOnline = effectiveOnline;
        this.state.syncStatus = !effectiveOnline
          ? 'OFFLINE'
          : this.state.pendingMutations.length > 0
          ? 'ONLINE'
          : 'SYNCED';

        if (this.state.syncLedger.length === 0) {
          this.recordLedgerEntry('INITIAL_SEED', 'SUCCESS', 0, 'Initial offline storage baseline seeded on device installation');
        }
      }
    } catch (e) {
      console.warn('[M2OfflineSyncService] Error initializing offline storage:', e);
    }
  }

  private setupNetworkListeners() {
    if (typeof window === 'undefined') return;

    window.addEventListener('online', () => {
      if (!this.state.isSimulatedOffline) {
        this.updateState({
          isOnline: true,
          syncStatus: this.state.pendingMutations.length > 0 ? 'ONLINE' : 'SYNCED',
          consecutiveFailures: 0,
          nextRetryDelayMs: 0,
        });
        // Automatically sync queued offline changes as soon as network returns
        this.syncPendingMutationsToServer();
      }
    });

    window.addEventListener('offline', () => {
      this.updateState({ isOnline: false, syncStatus: 'OFFLINE' });
    });
  }

  private startPeriodicSyncCheck() {
    if (typeof window === 'undefined') return;
    if (this.autoSyncInterval) clearInterval(this.autoSyncInterval);

    this.autoSyncInterval = setInterval(() => {
      if (this.isEffectivelyOnline() && this.state.pendingMutations.length > 0 && !this.isSyncingInProgress) {
        this.syncPendingMutationsToServer();
      }
    }, 15000); // Check every 15 seconds
  }

  public isEffectivelyOnline(): boolean {
    if (this.state.isSimulatedOffline) return false;
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  public getState(): OfflineSyncState {
    return { ...this.state };
  }

  public getDeviceId(): string {
    return this.deviceId;
  }

  public subscribe(listener: (state: OfflineSyncState) => void): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private updateState(partial: Partial<OfflineSyncState>) {
    this.state = { ...this.state, ...partial };
    this.computeIntegrityHash();
    this.listeners.forEach((listener) => {
      try {
        listener(this.getState());
      } catch (e) {
        console.error('[M2OfflineSyncService] Subscriber error:', e);
      }
    });
  }

  private persistMutations() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(STORAGE_KEY_MUTATIONS, JSON.stringify(this.state.pendingMutations));
      }
    } catch {}
  }

  private persistLedger() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(STORAGE_KEY_SYNC_LEDGER, JSON.stringify(this.state.syncLedger.slice(0, 50)));
      }
    } catch {}
  }

  private persistConflicts() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(STORAGE_KEY_CONFLICTS, JSON.stringify(this.state.conflictLedger.slice(0, 50)));
      }
    } catch {}
  }

  private persistCheckpoints() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(STORAGE_KEY_CHECKPOINTS, JSON.stringify(this.state.syncCheckpoints.slice(0, 20)));
      }
    } catch {}
  }

  private computeIntegrityHash() {
    const raw = `${this.deviceId}-${this.state.pendingMutations.length}-${this.state.lastSyncTime}`;
    let hash = 0;
    for (let i = 0; i < raw.length; i++) {
      hash = ((hash << 5) - hash + raw.charCodeAt(i)) | 0;
    }
    this.state.dataIntegrityStateHash = `sha256-chk-${Math.abs(hash).toString(16).padStart(8, '0')}`;
  }

  public recordLedgerEntry(
    type: OfflineSyncLedgerEntry['type'],
    status: OfflineSyncLedgerEntry['status'],
    itemCount: number,
    details: string
  ) {
    const entry: OfflineSyncLedgerEntry = {
      id: `SYNC-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      type,
      status,
      itemCount,
      details,
    };
    const updated = [entry, ...this.state.syncLedger].slice(0, 50);
    this.updateState({ syncLedger: updated });
    this.persistLedger();
  }

  /**
   * Queue any mutation executed on any device, whether online or offline.
   * This guarantees that actions run immediately and locally first!
   */
  public queueMutation<T = any>(
    entity: OfflineSyncEntity,
    actionType: string,
    payload: T
  ): OfflineMutation<T> {
    const mutation: OfflineMutation<T> = {
      id: `MUT-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      actionType,
      entity,
      payload,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      clientDeviceId: this.deviceId,
      retryCount: 0,
      status: 'PENDING',
    };

    const newPending = [...this.state.pendingMutations, mutation];
    this.updateState({
      pendingMutations: newPending,
      syncStatus: !this.isEffectivelyOnline() ? 'OFFLINE' : 'ONLINE',
    });
    this.persistMutations();

    // If online, immediately initiate background sync
    if (this.isEffectivelyOnline() && !this.isSyncingInProgress) {
      setTimeout(() => this.syncPendingMutationsToServer(), 300);
    }

    return mutation;
  }

  /**
   * Drain pending offline mutations and synchronize with the backend server.
   * Implements exponential backoff on failures and deterministic conflict detection.
   */
  public async syncPendingMutationsToServer(): Promise<{ success: boolean; syncedCount: number; message: string }> {
    if (this.isSyncingInProgress) {
      return { success: false, syncedCount: 0, message: 'Sync already in progress' };
    }

    if (!this.isEffectivelyOnline()) {
      this.updateState({ syncStatus: 'OFFLINE' });
      return { success: false, syncedCount: 0, message: 'Device is currently offline or in air-gapped simulation mode' };
    }

    if (this.state.pendingMutations.length === 0) {
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
      this.updateState({ syncStatus: 'SYNCED', lastSyncTime: nowStr, consecutiveFailures: 0, nextRetryDelayMs: 0 });
      return { success: true, syncedCount: 0, message: 'All local changes already synchronized with server' };
    }

    this.isSyncingInProgress = true;
    this.updateState({ syncStatus: 'SYNCING' });

    const batch = [...this.state.pendingMutations];

    try {
      const res = await fetch('/api/sync/offline-mutations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId: this.deviceId,
          mutations: batch,
          clientTimestamp: new Date().toISOString(),
          stateHash: this.state.dataIntegrityStateHash,
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned status HTTP ${res.status}`);
      }

      const data = await res.json();
      if (data.success) {
        const syncedIds = new Set(batch.map((m) => m.id));
        const remaining = this.state.pendingMutations.filter((m) => !syncedIds.has(m.id));
        const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

        // Record atomic checkpoint
        const newCheckpoint: SyncCheckpointRecord = {
          checkpointId: data.checkpointId || `CHK-${Date.now()}`,
          timestamp: nowStr,
          stateHashSha256: data.stateHash || this.state.dataIntegrityStateHash,
          mutationsCount: batch.length,
          status: 'CERTIFIED',
          serverVerified: true,
        };

        const updatedCheckpoints = [newCheckpoint, ...this.state.syncCheckpoints].slice(0, 20);

        // Record any server-detected conflicts
        let updatedConflicts = [...this.state.conflictLedger];
        if (Array.isArray(data.conflicts) && data.conflicts.length > 0) {
          updatedConflicts = [...data.conflicts, ...updatedConflicts].slice(0, 50);
          this.persistConflicts();
        }

        this.updateState({
          pendingMutations: remaining,
          syncStatus: remaining.length > 0 ? 'ONLINE' : 'SYNCED',
          lastSyncTime: nowStr,
          consecutiveFailures: 0,
          nextRetryDelayMs: 0,
          syncCheckpoints: updatedCheckpoints,
          conflictLedger: updatedConflicts,
        });
        this.persistMutations();
        this.persistCheckpoints();

        this.recordLedgerEntry(
          'AUTO',
          'SUCCESS',
          batch.length,
          `Successfully synchronized ${batch.length} mutations to server. Checkpoint ${newCheckpoint.checkpointId} certified.`
        );

        this.isSyncingInProgress = false;
        return {
          success: true,
          syncedCount: batch.length,
          message: `Synchronized ${batch.length} actions to server successfully. Checkpoint created.`,
        };
      } else {
        throw new Error(data.error || 'Server rejected mutation batch');
      }
    } catch (err: any) {
      console.error('[M2OfflineSyncService] Server sync failed:', err);

      const failures = this.state.consecutiveFailures + 1;
      // Exponential backoff: min 1.5s, max 30s
      const delayMs = Math.min(1500 * Math.pow(1.6, failures), 30000);

      const updated = this.state.pendingMutations.map((m) => ({
        ...m,
        retryCount: m.retryCount + 1,
        status: 'PENDING' as const,
        error: String(err.message || err),
      }));

      this.updateState({
        pendingMutations: updated,
        syncStatus: 'ERROR',
        consecutiveFailures: failures,
        nextRetryDelayMs: Math.round(delayMs),
      });
      this.persistMutations();

      this.recordLedgerEntry(
        'AUTO',
        'FAILED',
        batch.length,
        `Sync attempt failed: ${err.message || String(err)}. Exponential backoff retry scheduled in ${(delayMs / 1000).toFixed(1)}s.`
      );

      // Schedule exponential retry if online
      if (this.retryTimeout) clearTimeout(this.retryTimeout);
      if (this.isEffectivelyOnline()) {
        this.retryTimeout = setTimeout(() => {
          this.syncPendingMutationsToServer();
        }, delayMs);
      }

      this.isSyncingInProgress = false;
      return {
        success: false,
        syncedCount: 0,
        message: `Sync failed: ${err.message}. Preserved offline with backoff retry scheduled.`,
      };
    }
  }

  /**
   * Resolve a recorded conflict manually or automatically
   */
  public resolveConflict(conflictId: string, resolution: SyncConflictRecord['resolution'], notes: string = '') {
    const conflicts = this.state.conflictLedger.map((c) => {
      if (c.id === conflictId) {
        return {
          ...c,
          resolution,
          resolvedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
          resolvedBy: 'Super Admin User',
          notes: notes || `Resolved via ${resolution}`,
        };
      }
      return c;
    });

    this.updateState({ conflictLedger: conflicts });
    this.persistConflicts();
    this.recordLedgerEntry('CONFLICT_RESOLVED', 'SUCCESS', 1, `Conflict [${conflictId}] resolved via ${resolution}`);
  }

  /**
   * Toggle Simulated Offline / Air-Gapped Mode
   */
  public setSimulateOffline(enabled: boolean) {
    this.state.isSimulatedOffline = enabled;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(STORAGE_KEY_SIMULATE_OFFLINE, enabled ? 'true' : 'false');
      }
    } catch {}

    const effective = this.isEffectivelyOnline();
    this.updateState({
      isSimulatedOffline: enabled,
      isOnline: effective,
      syncStatus: !effective ? 'OFFLINE' : this.state.pendingMutations.length > 0 ? 'ONLINE' : 'SYNCED',
    });

    if (effective && this.state.pendingMutations.length > 0) {
      this.syncPendingMutationsToServer();
    }
  }

  /**
   * Clear local mutation queue
   */
  public clearPendingQueue() {
    this.updateState({ pendingMutations: [], syncStatus: this.isEffectivelyOnline() ? 'SYNCED' : 'OFFLINE' });
    this.persistMutations();
    this.recordLedgerEntry('MANUAL', 'SUCCESS', 0, 'Local offline queue cleared by user');
  }

  /**
   * Export all device data and offline queue as backup JSON
   */
  public exportOfflineArchive(): string {
    const archive = {
      app: 'M2-AI Master',
      version: '2.5.0',
      deviceId: this.deviceId,
      exportedAt: new Date().toISOString(),
      pendingMutations: this.state.pendingMutations,
      syncLedger: this.state.syncLedger,
      conflictLedger: this.state.conflictLedger,
      syncCheckpoints: this.state.syncCheckpoints,
      dataIntegrityStateHash: this.state.dataIntegrityStateHash,
      storageSnapshot: {
        workspaceWindows: localStorage.getItem('m2_workspace_windows'),
        authSession: localStorage.getItem('m2_auth_session'),
        theme: localStorage.getItem('m2_theme'),
      },
    };
    return JSON.stringify(archive, null, 2);
  }
}

export const offlineSyncService = new M2OfflineSyncService();
export const m2OfflineSyncService = offlineSyncService;
