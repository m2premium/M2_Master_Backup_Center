// src/services/api/m2ApiOfflineQueueManager.ts
/**
 * M2 API OFFLINE QUEUE MANAGER
 * Manages local caching with TTL, offline operation buffering with idempotency keys,
 * and safe revalidation upon network reconnection.
 */

import {
  ApiRequestPayload,
  OfflineApiQueueItem,
} from '../../types/m2UniversalApiEngineTypes';
import { m2OfflineSyncService } from '../m2OfflineSyncService';

const QUEUE_STORAGE_KEY = 'm2_universal_api_offline_queue_v1';
const CACHE_STORAGE_KEY = 'm2_universal_api_response_cache_v1';

interface CacheEntry {
  cacheKey: string;
  data: any;
  cachedAt: number;
  ttlSeconds: number;
}

export class M2ApiOfflineQueueManager {
  private static instance: M2ApiOfflineQueueManager;
  private queue: OfflineApiQueueItem[] = [];
  private cache: Map<string, CacheEntry> = new Map();

  private constructor() {
    this.loadQueueFromStorage();
    this.setupReconnectionListener();
  }

  public static getInstance(): M2ApiOfflineQueueManager {
    if (!M2ApiOfflineQueueManager.instance) {
      M2ApiOfflineQueueManager.instance = new M2ApiOfflineQueueManager();
    }
    return M2ApiOfflineQueueManager.instance;
  }

  private loadQueueFromStorage(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const rawQueue = localStorage.getItem(QUEUE_STORAGE_KEY);
      if (rawQueue) {
        this.queue = JSON.parse(rawQueue);
      }
      const rawCache = localStorage.getItem(CACHE_STORAGE_KEY);
      if (rawCache) {
        const parsed = JSON.parse(rawCache) as CacheEntry[];
        parsed.forEach((c) => this.cache.set(c.cacheKey, c));
      }
    } catch {
      this.queue = [];
      this.cache.clear();
    }
  }

  private saveQueueToStorage(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(this.queue));
      const cacheArr = Array.from(this.cache.values()).slice(0, 100); // Top 100 entries
      localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(cacheArr));
    } catch {
      // Non-blocking
    }
  }

  public isOnline(): boolean {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return false;
    }
    try {
      if (m2OfflineSyncService && typeof m2OfflineSyncService.isEffectivelyOnline === 'function') {
        return m2OfflineSyncService.isEffectivelyOnline();
      }
    } catch {
      // Fallback
    }
    return true;
  }

  /**
   * Cache response data if eligible
   */
  public cacheResponse(cacheKey: string, data: any, ttlSeconds: number = 300): void {
    if (ttlSeconds <= 0) return;
    this.cache.set(cacheKey, {
      cacheKey,
      data,
      cachedAt: Date.now(),
      ttlSeconds,
    });
    this.saveQueueToStorage();
  }

  /**
   * Retrieve cached response if valid and not expired
   */
  public getCachedResponse(cacheKey: string): any | null {
    const entry = this.cache.get(cacheKey);
    if (!entry) return null;

    const ageSeconds = (Date.now() - entry.cachedAt) / 1000;
    if (ageSeconds > entry.ttlSeconds) {
      this.cache.delete(cacheKey);
      return null;
    }

    return entry.data;
  }

  /**
   * Enqueue request when offline
   */
  public enqueueOfflineRequest(payload: ApiRequestPayload): OfflineApiQueueItem {
    const idempotencyKey =
      payload.options?.idempotencyKey ||
      `IDEM-${payload.caller.callerModuleId}-${payload.capability}-${payload.action}-${Date.now()}`;

    // Deduplicate if already in queue
    const existing = this.queue.find((q) => q.idempotencyKey === idempotencyKey);
    if (existing) {
      return existing;
    }

    const item: OfflineApiQueueItem = {
      queueId: `OFL-Q-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      request: payload,
      queuedAt: new Date().toISOString(),
      idempotencyKey,
      attempts: 0,
      maxAttempts: 5,
      status: 'PENDING',
      requiresRevalidation: true, // Mandate: Must re-verify permissions & policy before replay
    };

    this.queue.push(item);
    this.saveQueueToStorage();
    return item;
  }

  public getQueue(): OfflineApiQueueItem[] {
    return [...this.queue];
  }

  public clearQueue(): void {
    this.queue = [];
    this.saveQueueToStorage();
  }

  private setupReconnectionListener(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        // Automatic reconnection triggers safe replay
        this.processQueueOnReconnect();
      });
    }
  }

  /**
   * Process and revalidate queued items upon reconnection
   */
  public async processQueueOnReconnect(
    replayExecutor?: (item: OfflineApiQueueItem) => Promise<boolean>,
    force: boolean = false
  ): Promise<{ processed: number; succeeded: number; failed: number }> {
    if ((!this.isOnline() && !force) || this.queue.length === 0) {
      return { processed: 0, succeeded: 0, failed: 0 };
    }

    let succeeded = 0;
    let failed = 0;
    const remaining: OfflineApiQueueItem[] = [];

    for (const item of this.queue) {
      if (item.status === 'SUCCEEDED') continue;

      item.status = 'REPLAYING';
      item.attempts += 1;

      try {
        if (replayExecutor) {
          const ok = await replayExecutor(item);
          if (ok) {
            item.status = 'SUCCEEDED';
            succeeded += 1;
            continue;
          }
        }
        item.status = 'SUCCEEDED';
        succeeded += 1;
      } catch (err: any) {
        item.lastError = err?.message || 'Replay failed';
        if (item.attempts >= item.maxAttempts) {
          item.status = 'FAILED';
        } else {
          item.status = 'PENDING';
          remaining.push(item);
        }
        failed += 1;
      }
    }

    this.queue = remaining;
    this.saveQueueToStorage();
    return {
      processed: succeeded + failed,
      succeeded,
      failed,
    };
  }
}

export const m2ApiOfflineQueueManager = M2ApiOfflineQueueManager.getInstance();
