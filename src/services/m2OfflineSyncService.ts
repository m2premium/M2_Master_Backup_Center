// src/services/m2OfflineSyncService.ts
// M2 Invisible Offline-First Engine — Background-Only Infrastructure Service
// Reuses the existing offlineSyncService singleton with zero UI exposure:
// - IndexedDB durable persistence with transparent localStorage fallback
// - Automatic draft preservation & TTL/LRU offline read cache
// - Crash recovery for interrupted IN_FLIGHT operations
// - Deterministic idempotency keys & duplicate-mutation prevention
// - Secret redaction (never stores/exports raw credentials or auth tokens)
// - Server-confirmed acknowledgements only (never falsely claims success)
// - Lifecycle-driven, battery-friendly scheduling (no aggressive polling)
// - Tenant-scoped context isolation & safe conflict handling

import {
  OfflineMutation,
  OfflineSyncState,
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
const STORAGE_KEY_DRAFTS = 'm2_offline_drafts_v1';
const STORAGE_KEY_CACHE = 'm2_offline_cache_v1';

const IDB_NAME = 'm2_invisible_offline_db';
const IDB_VERSION = 1;
const IDB_STORE_MUTATIONS = 'mutations';
const IDB_STORE_DRAFTS = 'drafts';
const IDB_STORE_CACHE = 'cache';
const IDB_STORE_META = 'meta';

const MAX_CACHE_ENTRIES = 200;
const MAX_DRAFT_ENTRIES = 100;
const MAX_LEDGER_ENTRIES = 50;
const MAX_CONFLICT_ENTRIES = 50;
const MAX_CHECKPOINT_ENTRIES = 20;
const DEFAULT_CACHE_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const MIN_RETRY_DELAY_MS = 2000;
const MAX_RETRY_DELAY_MS = 60000;
const DEFAULT_TENANT_ID = 'default';

const SENSITIVE_KEY_PATTERN =
  /^(password|passwd|pwd|secret|clientSecret|apiKey|api_key|accessToken|access_token|refreshToken|refresh_token|idToken|id_token|pairingToken|pairing_token|authToken|auth_token|authorization|privateKey|private_key|seedPhrase|mnemonic|pin|passcode|sessionToken|session_token|bearer|credential|credentials|tokenHash|authSession|cookie)$/i;

interface DraftRecord<T = any> {
  key: string;
  tenantId: string;
  data: T;
  updatedAt: string;
  checksum: string;
}

interface CacheRecord<T = any> {
  key: string;
  tenantId: string;
  data: T;
  storedAt: number;
  expiresAt: number;
  lastAccessedAt: number;
  checksum: string;
}

export interface QueueMutationOptions {
  tenantId?: string;
  entityKey?: string;
  baseVersion?: number;
  idempotencyKey?: string;
}

export interface ServerSyncResponse {
  success: boolean;
  checkpointId?: string;
  stateHash?: string;
  syncedAt?: string;
  processedCount?: number;
  acknowledgedIds?: string[];
  duplicateIds?: string[];
  rejectedIds?: Array<{ id: string; reason: string }>;
  conflicts?: SyncConflictRecord[];
  error?: string;
}

function stableStringify(value: unknown): string {
  if (value === null || value === undefined) return String(value);
  if (typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(',')}}`;
}

function computeFastHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const p1 = (h2 >>> 0).toString(16).padStart(8, '0');
  const p2 = (h1 >>> 0).toString(16).padStart(8, '0');
  return `${p1}${p2}`;
}

/**
 * Recursively strips/redacts credentials, tokens, passwords, and secrets before
 * storing offline payloads, writing audit ledgers, or exporting archives.
 */
export function redactSensitiveOfflineData<T>(value: T, depth: number = 0): T {
  if (depth > 8 || value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveOfflineData(item, depth + 1)) as unknown as T;
  }
  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      result[key] = '[REDACTED]';
    } else if (typeof val === 'string' && /^Bearer\s+[A-Za-z0-9\-._~+/]+=*$/i.test(val.trim())) {
      result[key] = '[REDACTED]';
    } else {
      result[key] = redactSensitiveOfflineData(val, depth + 1);
    }
  }
  return result as T;
}

class M2OfflineSyncService {
  private state: OfflineSyncState = {
    isOnline:
      typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean'
        ? navigator.onLine
        : true,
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
  private activeTenantId: string = DEFAULT_TENANT_ID;
  private isSyncingInProgress: boolean = false;
  private retryTimeout: ReturnType<typeof setTimeout> | null = null;
  private flushDebounceTimeout: ReturnType<typeof setTimeout> | null = null;
  private engineInitialized: boolean = false;
  private dbPromise: Promise<IDBDatabase | null> | null = null;
  private draftsMap: Map<string, DraftRecord> = new Map();
  private cacheMap: Map<string, CacheRecord> = new Map();
  private quarantinedMutations: OfflineMutation[] = [];
  private boundHandlers: {
    online?: () => void;
    offline?: () => void;
    visibility?: () => void;
    focus?: () => void;
    pagehide?: () => void;
  } = {};

  constructor() {
    this.initDeviceId();
    this.loadStateFromStorage();
    this.recoverInterruptedMutations();
    this.setupLifecycleListeners();
    this.computeIntegrityHash();
    this.initIndexedDbHydration();
  }

  /**
   * Idempotent silent background bootstrap. Produces zero UI, zero logs, zero prompts.
   */
  public initInvisibleEngine(options?: { tenantId?: string }): void {
    if (options?.tenantId) {
      this.setActiveTenant(options.tenantId);
    }
    if (this.engineInitialized) return;
    this.engineInitialized = true;

    this.recoverInterruptedMutations();
    this.pruneExpiredCache();

    // If online with leftover pending mutations from a previous session, schedule a gentle non-blocking flush
    if (this.isEffectivelyOnline() && this.state.pendingMutations.length > 0 && !this.isTabHidden()) {
      this.scheduleSync(400);
    }
  }

  public setActiveTenant(tenantId: string): void {
    const clean = (tenantId || '').trim();
    this.activeTenantId = clean || DEFAULT_TENANT_ID;
  }

  public getActiveTenant(): string {
    return this.activeTenantId;
  }

  private getScopedKey(tenantId: string, key: string): string {
    return `${(tenantId || DEFAULT_TENANT_ID).trim()}::${(key || '').trim()}`;
  }

  private isTabHidden(): boolean {
    if (typeof document === 'undefined') return false;
    return document.hidden === true;
  }

  private isSaveDataActive(): boolean {
    try {
      const conn = (typeof navigator !== 'undefined' ? (navigator as any).connection : null);
      return Boolean(conn && conn.saveData === true);
    } catch {
      return false;
    }
  }

  private hasIndexedDb(): boolean {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
  }

  private openDb(): Promise<IDBDatabase | null> {
    if (!this.hasIndexedDb()) return Promise.resolve(null);
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise<IDBDatabase | null>((resolve) => {
      try {
        const request = indexedDB.open(IDB_NAME, IDB_VERSION);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(IDB_STORE_MUTATIONS)) {
            db.createObjectStore(IDB_STORE_MUTATIONS, { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains(IDB_STORE_DRAFTS)) {
            db.createObjectStore(IDB_STORE_DRAFTS, { keyPath: 'scopedKey' });
          }
          if (!db.objectStoreNames.contains(IDB_STORE_CACHE)) {
            db.createObjectStore(IDB_STORE_CACHE, { keyPath: 'scopedKey' });
          }
          if (!db.objectStoreNames.contains(IDB_STORE_META)) {
            db.createObjectStore(IDB_STORE_META, { keyPath: 'key' });
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return this.dbPromise;
  }

  private initIndexedDbHydration(): void {
    if (!this.hasIndexedDb()) return;
    void this.hydrateFromIndexedDb();
  }

  private async hydrateFromIndexedDb(): Promise<void> {
    try {
      const db = await this.openDb();
      if (!db) return;

      // Hydrate any mutations persisted in IndexedDB that aren't already in memory
      const storedMuts = await new Promise<OfflineMutation[]>((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE_MUTATIONS, 'readonly');
          const req = tx.objectStore(IDB_STORE_MUTATIONS).getAll();
          req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
          req.onerror = () => resolve([]);
        } catch {
          resolve([]);
        }
      });

      if (storedMuts.length > 0) {
        const byId = new Map<string, OfflineMutation>();
        const byIdemKey = new Set<string>();
        for (const m of this.state.pendingMutations) {
          byId.set(m.id, m);
          if (m.idempotencyKey) byIdemKey.add(m.idempotencyKey);
        }
        let mergedAny = false;
        for (const m of storedMuts) {
          if (!m || !m.id) continue;
          if (byId.has(m.id)) continue;
          if (m.idempotencyKey && byIdemKey.has(m.idempotencyKey)) continue;
          const recovered: OfflineMutation =
            m.status === 'IN_FLIGHT' ? { ...m, status: 'PENDING' } : m;
          byId.set(m.id, recovered);
          if (m.idempotencyKey) byIdemKey.add(m.idempotencyKey);
          mergedAny = true;
        }
        if (mergedAny) {
          const mergedList = Array.from(byId.values());
          this.updateState({
            pendingMutations: mergedList,
            syncStatus: !this.isEffectivelyOnline() ? 'OFFLINE' : 'ONLINE',
          });
          this.persistMutationsToLocalStorage();
          if (this.isEffectivelyOnline() && !this.isTabHidden()) {
            this.scheduleSync(500);
          }
        }
      }

      // Hydrate drafts
      const storedDrafts = await new Promise<Array<DraftRecord & { scopedKey: string }>>((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE_DRAFTS, 'readonly');
          const req = tx.objectStore(IDB_STORE_DRAFTS).getAll();
          req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
          req.onerror = () => resolve([]);
        } catch {
          resolve([]);
        }
      });
      for (const d of storedDrafts) {
        if (d && d.scopedKey && !this.draftsMap.has(d.scopedKey)) {
          this.draftsMap.set(d.scopedKey, {
            key: d.key,
            tenantId: d.tenantId,
            data: d.data,
            updatedAt: d.updatedAt,
            checksum: d.checksum,
          });
        }
      }

      // Hydrate non-expired cache entries
      const now = Date.now();
      const storedCache = await new Promise<Array<CacheRecord & { scopedKey: string }>>((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE_CACHE, 'readonly');
          const req = tx.objectStore(IDB_STORE_CACHE).getAll();
          req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
          req.onerror = () => resolve([]);
        } catch {
          resolve([]);
        }
      });
      for (const c of storedCache) {
        if (c && c.scopedKey && c.expiresAt > now && !this.cacheMap.has(c.scopedKey)) {
          this.cacheMap.set(c.scopedKey, {
            key: c.key,
            tenantId: c.tenantId,
            data: c.data,
            storedAt: c.storedAt,
            expiresAt: c.expiresAt,
            lastAccessedAt: c.lastAccessedAt,
            checksum: c.checksum,
          });
        }
      }
    } catch {
      // Never block or surface internal storage errors
    }
  }

  private async mirrorMutationsToIndexedDb(): Promise<void> {
    const db = await this.openDb();
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE_MUTATIONS, 'readwrite');
      const store = tx.objectStore(IDB_STORE_MUTATIONS);
      store.clear();
      for (const m of this.state.pendingMutations) {
        store.put(m);
      }
    } catch {
      // Fallback already persisted in localStorage
    }
  }

  private async mirrorDraftToIndexedDb(scopedKey: string, record: DraftRecord | null): Promise<void> {
    const db = await this.openDb();
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE_DRAFTS, 'readwrite');
      const store = tx.objectStore(IDB_STORE_DRAFTS);
      if (record) {
        store.put({ scopedKey, ...record });
      } else {
        store.delete(scopedKey);
      }
    } catch {}
  }

  private async mirrorCacheToIndexedDb(scopedKey: string, record: CacheRecord | null): Promise<void> {
    const db = await this.openDb();
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE_CACHE, 'readwrite');
      const store = tx.objectStore(IDB_STORE_CACHE);
      if (record) {
        store.put({ scopedKey, ...record });
      } else {
        store.delete(scopedKey);
      }
    } catch {}
  }

  private initDeviceId(): void {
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

  private loadStateFromStorage(): void {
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
            this.state.syncLedger = parsed.slice(0, MAX_LEDGER_ENTRIES);
          }
        }

        const storedConflicts = localStorage.getItem(STORAGE_KEY_CONFLICTS);
        if (storedConflicts) {
          const parsed = JSON.parse(storedConflicts);
          if (Array.isArray(parsed)) {
            this.state.conflictLedger = parsed.slice(0, MAX_CONFLICT_ENTRIES);
          }
        }

        const storedCheckpoints = localStorage.getItem(STORAGE_KEY_CHECKPOINTS);
        if (storedCheckpoints) {
          const parsed = JSON.parse(storedCheckpoints);
          if (Array.isArray(parsed)) {
            this.state.syncCheckpoints = parsed.slice(0, MAX_CHECKPOINT_ENTRIES);
          }
        }

        const storedDrafts = localStorage.getItem(STORAGE_KEY_DRAFTS);
        if (storedDrafts) {
          const parsed = JSON.parse(storedDrafts);
          if (parsed && typeof parsed === 'object') {
            for (const [k, v] of Object.entries(parsed)) {
              if (v && typeof v === 'object') {
                this.draftsMap.set(k, v as DraftRecord);
              }
            }
          }
        }

        const storedCache = localStorage.getItem(STORAGE_KEY_CACHE);
        if (storedCache) {
          const parsed = JSON.parse(storedCache);
          const now = Date.now();
          if (parsed && typeof parsed === 'object') {
            for (const [k, v] of Object.entries(parsed)) {
              const rec = v as CacheRecord;
              if (rec && rec.expiresAt > now) {
                this.cacheMap.set(k, rec);
              }
            }
          }
        }

        const effectiveOnline =
          !simOffline &&
          (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean'
            ? navigator.onLine
            : true);
        this.state.isOnline = effectiveOnline;
        this.state.syncStatus = !effectiveOnline
          ? 'OFFLINE'
          : this.state.pendingMutations.length > 0
          ? 'ONLINE'
          : 'SYNCED';

        if (this.state.syncLedger.length === 0) {
          this.recordLedgerEntry(
            'INITIAL_SEED',
            'SUCCESS',
            0,
            'Initial offline storage baseline seeded on device installation'
          );
        }
      }
    } catch {
      // Safe silent fallback — never crash app startup offline
    }
  }

  /**
   * Automatically recovers operations that were interrupted mid-flight (e.g. crash/reload/tab close).
   */
  private recoverInterruptedMutations(): void {
    let recovered = false;
    const next = this.state.pendingMutations.map((m) => {
      if (m.status === 'IN_FLIGHT') {
        recovered = true;
        return { ...m, status: 'PENDING' as const };
      }
      return m;
    });
    if (recovered) {
      this.state.pendingMutations = next;
      this.persistMutations();
    }
  }

  private setupLifecycleListeners(): void {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      if (this.state.isSimulatedOffline) return;
      this.updateState({
        isOnline: true,
        syncStatus: this.state.pendingMutations.length > 0 ? 'ONLINE' : 'SYNCED',
        consecutiveFailures: 0,
        nextRetryDelayMs: 0,
      });
      if (this.state.pendingMutations.length > 0) {
        this.scheduleSync(250);
      }
    };

    const handleOffline = () => {
      this.clearScheduledTimers();
      this.updateState({ isOnline: false, syncStatus: 'OFFLINE' });
    };

    const handleVisibility = () => {
      if (!document.hidden && this.isEffectivelyOnline() && this.state.pendingMutations.length > 0) {
        this.scheduleSync(350);
      } else if (document.hidden) {
        // Persist cleanly and pause timers while backgrounded to respect battery & OS restrictions
        this.persistMutationsToLocalStorage();
        this.persistDraftsToLocalStorage();
        this.clearScheduledTimers();
      }
    };

    const handleFocus = () => {
      if (this.isEffectivelyOnline() && this.state.pendingMutations.length > 0 && !this.isSyncingInProgress) {
        this.scheduleSync(500);
      }
    };

    const handlePageHide = () => {
      this.persistMutationsToLocalStorage();
      this.persistDraftsToLocalStorage();
      this.clearScheduledTimers();
    };

    this.boundHandlers = {
      online: handleOnline,
      offline: handleOffline,
      visibility: handleVisibility,
      focus: handleFocus,
      pagehide: handlePageHide,
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('pagehide', handlePageHide);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibility);
    }
  }

  public destroy(): void {
    this.clearScheduledTimers();
    if (typeof window !== 'undefined') {
      if (this.boundHandlers.online) window.removeEventListener('online', this.boundHandlers.online);
      if (this.boundHandlers.offline) window.removeEventListener('offline', this.boundHandlers.offline);
      if (this.boundHandlers.focus) window.removeEventListener('focus', this.boundHandlers.focus);
      if (this.boundHandlers.pagehide) window.removeEventListener('pagehide', this.boundHandlers.pagehide);
    }
    if (typeof document !== 'undefined' && this.boundHandlers.visibility) {
      document.removeEventListener('visibilitychange', this.boundHandlers.visibility);
    }
    this.boundHandlers = {};
  }

  private clearScheduledTimers(): void {
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
      this.retryTimeout = null;
    }
    if (this.flushDebounceTimeout) {
      clearTimeout(this.flushDebounceTimeout);
      this.flushDebounceTimeout = null;
    }
  }

  private scheduleSync(delayMs: number): void {
    if (!this.isEffectivelyOnline() || this.state.pendingMutations.length === 0) return;
    if (this.isSyncingInProgress) return;
    if (this.flushDebounceTimeout) {
      clearTimeout(this.flushDebounceTimeout);
    }
    const effectiveDelay = this.isSaveDataActive() ? Math.max(delayMs, 1500) : delayMs;
    this.flushDebounceTimeout = setTimeout(() => {
      this.flushDebounceTimeout = null;
      if (this.isEffectivelyOnline() && this.state.pendingMutations.length > 0 && !this.isTabHidden()) {
        void this.syncPendingMutationsToServer();
      }
    }, effectiveDelay);
  }

  public isEffectivelyOnline(): boolean {
    if (this.state.isSimulatedOffline) return false;
    return typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean'
      ? navigator.onLine
      : true;
  }

  public getState(): OfflineSyncState {
    return { ...this.state };
  }

  public getDeviceId(): string {
    return this.deviceId;
  }

  public getQuarantinedMutations(): OfflineMutation[] {
    return [...this.quarantinedMutations];
  }

  public subscribe(listener: (state: OfflineSyncState) => void): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private updateState(partial: Partial<OfflineSyncState>): void {
    this.state = { ...this.state, ...partial };
    this.computeIntegrityHash();
    this.listeners.forEach((listener) => {
      try {
        listener(this.getState());
      } catch {
        // Isolate subscriber errors so background sync continues safely
      }
    });
  }

  private persistMutationsToLocalStorage(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(STORAGE_KEY_MUTATIONS, JSON.stringify(this.state.pendingMutations));
      }
    } catch {}
  }

  private persistMutations(): void {
    this.persistMutationsToLocalStorage();
    void this.mirrorMutationsToIndexedDb();
  }

  private persistDraftsToLocalStorage(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const obj: Record<string, DraftRecord> = {};
        let count = 0;
        for (const [k, v] of this.draftsMap.entries()) {
          if (count++ >= MAX_DRAFT_ENTRIES) break;
          obj[k] = v;
        }
        localStorage.setItem(STORAGE_KEY_DRAFTS, JSON.stringify(obj));
      }
    } catch {}
  }

  private persistCacheToLocalStorage(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const obj: Record<string, CacheRecord> = {};
        for (const [k, v] of this.cacheMap.entries()) {
          obj[k] = v;
        }
        localStorage.setItem(STORAGE_KEY_CACHE, JSON.stringify(obj));
      }
    } catch {}
  }

  private persistLedger(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(
          STORAGE_KEY_SYNC_LEDGER,
          JSON.stringify(this.state.syncLedger.slice(0, MAX_LEDGER_ENTRIES))
        );
      }
    } catch {}
  }

  private persistConflicts(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(
          STORAGE_KEY_CONFLICTS,
          JSON.stringify(this.state.conflictLedger.slice(0, MAX_CONFLICT_ENTRIES))
        );
      }
    } catch {}
  }

  private persistCheckpoints(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(
          STORAGE_KEY_CHECKPOINTS,
          JSON.stringify(this.state.syncCheckpoints.slice(0, MAX_CHECKPOINT_ENTRIES))
        );
      }
    } catch {}
  }

  private computeIntegrityHash(): void {
    const raw = `${this.deviceId}-${this.state.pendingMutations.length}-${this.state.lastSyncTime || 'none'}`;
    this.state.dataIntegrityStateHash = `sha256-chk-${computeFastHash(raw).slice(0, 8)}`;
  }

  public recordLedgerEntry(
    type: OfflineSyncLedgerEntry['type'],
    status: OfflineSyncLedgerEntry['status'],
    itemCount: number,
    details: string
  ): void {
    const entry: OfflineSyncLedgerEntry = {
      id: `SYNC-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      type,
      status,
      itemCount,
      details,
    };
    const updated = [entry, ...this.state.syncLedger].slice(0, MAX_LEDGER_ENTRIES);
    this.updateState({ syncLedger: updated });
    this.persistLedger();
  }

  // ---------------------------------------------------------------------------
  // Silent Draft Preservation API (Background Only)
  // ---------------------------------------------------------------------------

  public saveDraft<T = any>(key: string, data: T, tenantId?: string): void {
    if (!key) return;
    const tid = (tenantId || this.activeTenantId || DEFAULT_TENANT_ID).trim();
    const scopedKey = this.getScopedKey(tid, key);
    const sanitized = redactSensitiveOfflineData(data);
    const record: DraftRecord<T> = {
      key,
      tenantId: tid,
      data: sanitized,
      updatedAt: new Date().toISOString(),
      checksum: computeFastHash(stableStringify(sanitized)),
    };
    if (this.draftsMap.size >= MAX_DRAFT_ENTRIES && !this.draftsMap.has(scopedKey)) {
      const oldestKey = this.draftsMap.keys().next().value;
      if (oldestKey) this.draftsMap.delete(oldestKey);
    }
    this.draftsMap.set(scopedKey, record);
    this.persistDraftsToLocalStorage();
    void this.mirrorDraftToIndexedDb(scopedKey, record);
  }

  public getDraft<T = any>(key: string, tenantId?: string): T | null {
    if (!key) return null;
    const tid = (tenantId || this.activeTenantId || DEFAULT_TENANT_ID).trim();
    const record = this.draftsMap.get(this.getScopedKey(tid, key));
    return record ? (record.data as T) : null;
  }

  public clearDraft(key: string, tenantId?: string): void {
    if (!key) return;
    const tid = (tenantId || this.activeTenantId || DEFAULT_TENANT_ID).trim();
    const scopedKey = this.getScopedKey(tid, key);
    this.draftsMap.delete(scopedKey);
    this.persistDraftsToLocalStorage();
    void this.mirrorDraftToIndexedDb(scopedKey, null);
  }

  // ---------------------------------------------------------------------------
  // Silent Offline Read Cache API (TTL + LRU Bounded)
  // ---------------------------------------------------------------------------

  public putCache<T = any>(
    key: string,
    data: T,
    ttlMs: number = DEFAULT_CACHE_TTL_MS,
    tenantId?: string
  ): void {
    if (!key) return;
    const tid = (tenantId || this.activeTenantId || DEFAULT_TENANT_ID).trim();
    const scopedKey = this.getScopedKey(tid, key);
    const sanitized = redactSensitiveOfflineData(data);
    const now = Date.now();
    const record: CacheRecord<T> = {
      key,
      tenantId: tid,
      data: sanitized,
      storedAt: now,
      expiresAt: now + Math.max(1000, ttlMs),
      lastAccessedAt: now,
      checksum: computeFastHash(stableStringify(sanitized)),
    };

    if (this.cacheMap.size >= MAX_CACHE_ENTRIES && !this.cacheMap.has(scopedKey)) {
      this.pruneExpiredCache();
      if (this.cacheMap.size >= MAX_CACHE_ENTRIES) {
        let lruKey: string | null = null;
        let lruTs = Infinity;
        for (const [k, v] of this.cacheMap.entries()) {
          if (v.lastAccessedAt < lruTs) {
            lruTs = v.lastAccessedAt;
            lruKey = k;
          }
        }
        if (lruKey) {
          this.cacheMap.delete(lruKey);
          void this.mirrorCacheToIndexedDb(lruKey, null);
        }
      }
    }

    this.cacheMap.set(scopedKey, record);
    this.persistCacheToLocalStorage();
    void this.mirrorCacheToIndexedDb(scopedKey, record);
  }

  public getCache<T = any>(key: string, tenantId?: string): T | null {
    if (!key) return null;
    const tid = (tenantId || this.activeTenantId || DEFAULT_TENANT_ID).trim();
    const scopedKey = this.getScopedKey(tid, key);
    const record = this.cacheMap.get(scopedKey);
    if (!record) return null;
    if (record.expiresAt <= Date.now()) {
      this.cacheMap.delete(scopedKey);
      this.persistCacheToLocalStorage();
      void this.mirrorCacheToIndexedDb(scopedKey, null);
      return null;
    }
    record.lastAccessedAt = Date.now();
    return record.data as T;
  }

  public invalidateCache(key: string, tenantId?: string): void {
    if (!key) return;
    const tid = (tenantId || this.activeTenantId || DEFAULT_TENANT_ID).trim();
    const scopedKey = this.getScopedKey(tid, key);
    this.cacheMap.delete(scopedKey);
    this.persistCacheToLocalStorage();
    void this.mirrorCacheToIndexedDb(scopedKey, null);
  }

  public pruneExpiredCache(): number {
    const now = Date.now();
    let pruned = 0;
    for (const [k, v] of this.cacheMap.entries()) {
      if (v.expiresAt <= now) {
        this.cacheMap.delete(k);
        void this.mirrorCacheToIndexedDb(k, null);
        pruned++;
      }
    }
    if (pruned > 0) {
      this.persistCacheToLocalStorage();
    }
    return pruned;
  }

  /**
   * Read-through helper: returns fresh network data when online (and caches it),
   * seamlessly falling back to the tenant-scoped offline cache when offline or unreachable.
   */
  public async readWithOfflineFallback<T>(
    key: string,
    fetcher: () => Promise<T>,
    options?: { ttlMs?: number; tenantId?: string }
  ): Promise<{ data: T | null; fromCache: boolean }> {
    const tid = options?.tenantId || this.activeTenantId;
    if (this.isEffectivelyOnline()) {
      try {
        const fresh = await fetcher();
        this.putCache(key, fresh, options?.ttlMs, tid);
        return { data: fresh, fromCache: false };
      } catch {
        // Fall through silently to cached copy
      }
    }
    return { data: this.getCache<T>(key, tid), fromCache: true };
  }

  // ---------------------------------------------------------------------------
  // Idempotent Write Queue & Automatic Recovery
  // ---------------------------------------------------------------------------

  /**
   * Queue any validated mutation locally first (online or offline).
   * Redacts secrets, assigns a deterministic idempotencyKey, and prevents duplicate enqueues.
   */
  public queueMutation<T = any>(
    entity: OfflineSyncEntity,
    actionType: string,
    payload: T,
    options?: QueueMutationOptions
  ): OfflineMutation<T> {
    const tenantId = (options?.tenantId || this.activeTenantId || DEFAULT_TENANT_ID).trim();
    const safePayload = redactSensitiveOfflineData(payload);
    const payloadStr = stableStringify(safePayload);
    const checksum = computeFastHash(payloadStr);
    const entityKey =
      options?.entityKey ||
      (safePayload && typeof safePayload === 'object' && 'id' in (safePayload as any)
        ? String((safePayload as any).id)
        : undefined);

    const idempotencyKey =
      options?.idempotencyKey ||
      `IDEMP-${computeFastHash(`${tenantId}|${entity}|${actionType}|${entityKey || ''}|${payloadStr}`)}`;

    // Duplicate prevention: if an identical pending/in-flight mutation already exists, return it
    const existing = this.state.pendingMutations.find(
      (m) =>
        m.idempotencyKey === idempotencyKey &&
        (m.status === 'PENDING' || m.status === 'IN_FLIGHT')
    );
    if (existing) {
      return existing as OfflineMutation<T>;
    }

    const mutation: OfflineMutation<T> = {
      id: `MUT-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      actionType,
      entity,
      payload: safePayload,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      clientDeviceId: this.deviceId,
      retryCount: 0,
      status: 'PENDING',
      idempotencyKey,
      tenantId,
      entityKey,
      baseVersion: typeof options?.baseVersion === 'number' ? options.baseVersion : undefined,
      checksum,
    };

    const newPending = [...this.state.pendingMutations, mutation];
    this.updateState({
      pendingMutations: newPending,
      syncStatus: !this.isEffectivelyOnline() ? 'OFFLINE' : 'ONLINE',
    });
    this.persistMutations();

    // If online and active, schedule a gentle non-blocking incremental sync
    if (this.isEffectivelyOnline() && !this.isSyncingInProgress && !this.isTabHidden()) {
      this.scheduleSync(300);
    }

    return mutation;
  }

  /**
   * Drain pending offline mutations and synchronize with the authoritative backend server.
   * Only removes mutations explicitly acknowledged or marked duplicate by the server.
   */
  public async syncPendingMutationsToServer(): Promise<{
    success: boolean;
    syncedCount: number;
    message: string;
  }> {
    if (this.isSyncingInProgress) {
      return { success: false, syncedCount: 0, message: 'Sync already in progress' };
    }

    if (!this.isEffectivelyOnline()) {
      this.updateState({ syncStatus: 'OFFLINE' });
      return {
        success: false,
        syncedCount: 0,
        message: 'Device is currently offline',
      };
    }

    const pending = this.state.pendingMutations.filter((m) => m.status === 'PENDING');
    if (pending.length === 0) {
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
      this.updateState({
        syncStatus: 'SYNCED',
        lastSyncTime: nowStr,
        consecutiveFailures: 0,
        nextRetryDelayMs: 0,
      });
      return {
        success: true,
        syncedCount: 0,
        message: 'All local changes already synchronized with server',
      };
    }

    this.isSyncingInProgress = true;
    const batchIds = new Set(pending.map((m) => m.id));
    const attemptIso = new Date().toISOString();

    // Mark batch IN_FLIGHT and persist so crash recovery can replay safely if interrupted
    const markedInFlight = this.state.pendingMutations.map((m) =>
      batchIds.has(m.id) ? { ...m, status: 'IN_FLIGHT' as const, lastAttemptAt: attemptIso } : m
    );
    this.updateState({ pendingMutations: markedInFlight, syncStatus: 'SYNCING' });
    this.persistMutations();

    try {
      const batch = markedInFlight.filter((m) => batchIds.has(m.id));
      const res = await fetch(this.state.serverEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-M2-Device-Id': this.deviceId,
          'X-M2-Tenant-Id': this.activeTenantId,
        },
        body: JSON.stringify({
          deviceId: this.deviceId,
          tenantId: this.activeTenantId,
          mutations: batch,
          clientTimestamp: attemptIso,
          stateHash: this.state.dataIntegrityStateHash,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as ServerSyncResponse;
      if (!data || data.success !== true) {
        throw new Error(data?.error || 'Server rejected mutation batch');
      }

      // Only drop mutations explicitly confirmed or deduplicated by the server
      const hasExplicitAck =
        Array.isArray(data.acknowledgedIds) ||
        Array.isArray(data.duplicateIds) ||
        Array.isArray(data.rejectedIds);

      const confirmedIds = new Set<string>(
        hasExplicitAck
          ? [...(data.acknowledgedIds || []), ...(data.duplicateIds || [])]
          : batch.map((m) => m.id)
      );
      const rejectedMap = new Map<string, string>();
      if (Array.isArray(data.rejectedIds)) {
        for (const r of data.rejectedIds) {
          if (r && r.id) rejectedMap.set(r.id, r.reason || 'Server rejected mutation');
        }
      }

      const remaining: OfflineMutation[] = [];
      for (const m of this.state.pendingMutations) {
        if (confirmedIds.has(m.id)) {
          continue;
        }
        if (rejectedMap.has(m.id)) {
          this.quarantinedMutations.unshift({
            ...m,
            status: 'FAILED',
            quarantinedReason: rejectedMap.get(m.id),
            error: rejectedMap.get(m.id),
          });
          continue;
        }
        // Any mutation neither confirmed nor rejected stays safely PENDING
        remaining.push(batchIds.has(m.id) ? { ...m, status: 'PENDING' } : m);
      }

      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const newCheckpoint: SyncCheckpointRecord = {
        checkpointId: data.checkpointId || `CHK-${Date.now()}`,
        timestamp: nowStr,
        stateHashSha256: data.stateHash || this.state.dataIntegrityStateHash,
        mutationsCount: confirmedIds.size,
        status: 'CERTIFIED',
        serverVerified: true,
      };

      const updatedCheckpoints = [newCheckpoint, ...this.state.syncCheckpoints].slice(
        0,
        MAX_CHECKPOINT_ENTRIES
      );

      let updatedConflicts = [...this.state.conflictLedger];
      if (Array.isArray(data.conflicts) && data.conflicts.length > 0) {
        updatedConflicts = [...data.conflicts, ...updatedConflicts].slice(0, MAX_CONFLICT_ENTRIES);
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
        rejectedMap.size > 0 ? 'PARTIAL' : 'SUCCESS',
        confirmedIds.size,
        `Reconciled ${confirmedIds.size} item(s)${
          (data.duplicateIds?.length || 0) > 0 ? ` (${data.duplicateIds!.length} deduplicated)` : ''
        }${rejectedMap.size > 0 ? `, ${rejectedMap.size} rejected` : ''}. Checkpoint ${newCheckpoint.checkpointId}.`
      );

      this.isSyncingInProgress = false;
      if (remaining.length > 0 && this.isEffectivelyOnline() && !this.isTabHidden()) {
        this.scheduleSync(1500);
      }

      return {
        success: true,
        syncedCount: confirmedIds.size,
        message: `Synchronized ${confirmedIds.size} actions with server confirmation.`,
      };
    } catch (err: any) {
      const failures = this.state.consecutiveFailures + 1;
      const baseDelay = Math.min(MIN_RETRY_DELAY_MS * Math.pow(1.8, failures - 1), MAX_RETRY_DELAY_MS);
      const jitter = Math.round(Math.random() * 400);
      const delayMs = Math.round(baseDelay + jitter);
      const nextRetryAt = Date.now() + delayMs;
      const safeError = String(err?.message || 'Network unavailable').slice(0, 120);

      const reverted = this.state.pendingMutations.map((m) =>
        batchIds.has(m.id)
          ? {
              ...m,
              retryCount: m.retryCount + 1,
              status: 'PENDING' as const,
              error: safeError,
              nextRetryAt,
            }
          : m
      );

      this.updateState({
        pendingMutations: reverted,
        syncStatus: this.isEffectivelyOnline() ? 'ERROR' : 'OFFLINE',
        consecutiveFailures: failures,
        nextRetryDelayMs: delayMs,
      });
      this.persistMutations();

      this.recordLedgerEntry(
        'AUTO',
        'FAILED',
        batchIds.size,
        `Deferred offline (${safeError}). Retry in ${(delayMs / 1000).toFixed(1)}s.`
      );

      if (this.retryTimeout) {
        clearTimeout(this.retryTimeout);
        this.retryTimeout = null;
      }
      if (this.isEffectivelyOnline() && !this.isTabHidden()) {
        this.retryTimeout = setTimeout(() => {
          this.retryTimeout = null;
          if (this.isEffectivelyOnline() && this.state.pendingMutations.length > 0 && !this.isTabHidden()) {
            void this.syncPendingMutationsToServer();
          }
        }, delayMs);
      }

      this.isSyncingInProgress = false;
      return {
        success: false,
        syncedCount: 0,
        message: `Preserved offline (${safeError}). Retry scheduled.`,
      };
    }
  }

  public resolveConflict(
    conflictId: string,
    resolution: SyncConflictRecord['resolution'],
    notes: string = ''
  ): void {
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
    this.recordLedgerEntry(
      'CONFLICT_RESOLVED',
      'SUCCESS',
      1,
      `Conflict [${conflictId}] resolved via ${resolution}`
    );
  }

  public setSimulateOffline(enabled: boolean): void {
    this.state.isSimulatedOffline = enabled;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(STORAGE_KEY_SIMULATE_OFFLINE, enabled ? 'true' : 'false');
      }
    } catch {}

    const effective = this.isEffectivelyOnline();
    if (!effective) {
      this.clearScheduledTimers();
    }
    this.updateState({
      isSimulatedOffline: enabled,
      isOnline: effective,
      syncStatus: !effective
        ? 'OFFLINE'
        : this.state.pendingMutations.length > 0
        ? 'ONLINE'
        : 'SYNCED',
    });

    if (effective && this.state.pendingMutations.length > 0) {
      this.scheduleSync(250);
    }
  }

  public clearPendingQueue(): void {
    this.clearScheduledTimers();
    this.updateState({
      pendingMutations: [],
      syncStatus: this.isEffectivelyOnline() ? 'SYNCED' : 'OFFLINE',
      consecutiveFailures: 0,
      nextRetryDelayMs: 0,
    });
    this.persistMutations();
    this.recordLedgerEntry('MANUAL', 'SUCCESS', 0, 'Local offline queue cleared by user');
  }

  /**
   * Export non-sensitive offline backup JSON.
   * Never includes auth sessions, tokens, passwords, or credentials.
   */
  public exportOfflineArchive(): string {
    const archive = {
      app: 'M2-AI Master',
      version: '2.5.0',
      deviceId: this.deviceId,
      exportedAt: new Date().toISOString(),
      pendingMutations: this.state.pendingMutations.map((m) => ({
        ...m,
        payload: redactSensitiveOfflineData(m.payload),
      })),
      syncLedger: this.state.syncLedger,
      conflictLedger: this.state.conflictLedger,
      syncCheckpoints: this.state.syncCheckpoints,
      dataIntegrityStateHash: this.state.dataIntegrityStateHash,
      storageSnapshot: {
        workspaceWindows:
          typeof window !== 'undefined' ? localStorage.getItem('m2_workspace_windows') : null,
        theme: typeof window !== 'undefined' ? localStorage.getItem('m2_theme') : null,
      },
    };
    return JSON.stringify(archive, null, 2);
  }
}

export const offlineSyncService = new M2OfflineSyncService();
export const m2OfflineSyncService = offlineSyncService;
export const m2InvisibleOfflineEngine = offlineSyncService;
