// src/services/api-os/m2ApiCacheLayer.ts
/**
 * M2 API-OS COMPONENT 11: API CACHE LAYER
 * 
 * High-performance deterministic in-memory cache with TTL, LRU eviction,
 * and hit/miss telemetry tracking.
 */

import { M2ApiCacheEntry, M2StandardCapabilityKey } from '../../types/m2ApiOsTypes';

export class M2ApiCacheLayer {
  private static instance: M2ApiCacheLayer;
  private cache: Map<string, M2ApiCacheEntry> = new Map();
  private maxEntries: number = 500;
  private stats = {
    hits: 0,
    misses: 0,
    evictions: 0,
  };

  private constructor() {}

  public static getInstance(): M2ApiCacheLayer {
    if (!M2ApiCacheLayer.instance) {
      M2ApiCacheLayer.instance = new M2ApiCacheLayer();
    }
    return M2ApiCacheLayer.instance;
  }

  public generateCacheKey(
    capability: M2StandardCapabilityKey,
    action: string,
    parameters: Record<string, any>
  ): string {
    const sortedParamKeys = Object.keys(parameters || {}).sort();
    const normalizedParamObj: Record<string, any> = {};
    for (const k of sortedParamKeys) {
      normalizedParamObj[k] = parameters[k];
    }
    return `CACHE:${capability}:${action}:${JSON.stringify(normalizedParamObj)}`;
  }

  public get(keyOrModule: string, capability?: string): any | null {
    const key = capability ? `CACHE:MOD:${keyOrModule}:${capability}` : keyOrModule;
    const entry = this.cache.get(key);
    if (!entry) {
      this.stats.misses++;
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      this.stats.misses++;
      return null;
    }

    entry.accessCount++;
    this.stats.hits++;
    return entry.data;
  }

  public getSafeWithFallback<T>(keyOrModule: string, capability: string, fallbackFn: () => T): T {
    try {
      const existing = this.get(keyOrModule, capability);
      if (existing !== null && existing !== undefined) {
        return existing;
      }
    } catch (e) {
      console.warn('[M2ApiCacheLayer] Cache read exception, failing open to live request:', e);
    }
    return fallbackFn();
  }

  public set(
    capabilityOrKey: M2StandardCapabilityKey | string,
    actionOrData: string | any,
    parametersOrTtl?: Record<string, any> | number,
    data?: any,
    ttlSeconds?: number
  ): void {
    let key: string;
    let payload: any;
    let ttl: number;
    let cap: M2StandardCapabilityKey = 'custom.data' as any;
    let act = 'default';

    if (typeof actionOrData === 'string' && typeof parametersOrTtl !== 'number' && data !== undefined) {
      // Called with (module, capability, payload, ttlMs)
      key = `CACHE:MOD:${capabilityOrKey}:${actionOrData}`;
      payload = parametersOrTtl;
      ttl = typeof data === 'number' ? (data > 1000 ? Math.ceil(data / 1000) : data) : 60;
    } else if (typeof parametersOrTtl === 'number' && data === undefined && ttlSeconds === undefined) {
      // Called with (key, data, ttlSeconds)
      key = capabilityOrKey as string;
      payload = actionOrData;
      ttl = parametersOrTtl > 1000 ? Math.ceil(parametersOrTtl / 1000) : parametersOrTtl;
    } else {
      // Called with (capability, action, parameters, data, ttlSeconds)
      cap = capabilityOrKey as M2StandardCapabilityKey;
      act = actionOrData as string;
      const params = (parametersOrTtl as Record<string, any>) || {};
      key = this.generateCacheKey(cap, act, params);
      payload = data;
      ttl = ttlSeconds || 60;
    }

    if (ttl <= 0) return;

    // Evict oldest if full
    if (this.cache.size >= this.maxEntries) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
        this.stats.evictions++;
      }
    }

    const now = Date.now();
    this.cache.set(key, {
      cacheKey: key,
      capability: cap,
      action: act,
      data: payload,
      createdAt: now,
      expiresAt: now + ttl * 1000,
      accessCount: 1,
    });
  }

  public clear(): void {
    this.cache.clear();
  }

  public getStats(): {
    hits: number;
    misses: number;
    evictions: number;
    hitRatio: number;
    currentSize: number;
  } {
    const total = this.stats.hits + this.stats.misses;
    const hitRatio = total > 0 ? parseFloat((this.stats.hits / total).toFixed(3)) : 1.0;
    return {
      hits: this.stats.hits,
      misses: this.stats.misses,
      evictions: this.stats.evictions,
      hitRatio,
      currentSize: this.cache.size,
    };
  }
}

export const m2ApiCacheLayer = M2ApiCacheLayer.getInstance();
