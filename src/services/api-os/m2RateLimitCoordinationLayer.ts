// src/services/api-os/m2RateLimitCoordinationLayer.ts
/**
 * M2 API-OS COMPONENT 12: RATE-LIMIT COORDINATION LAYER
 * 
 * Coordinates token-bucket rate limits across:
 * 1. Calling Module ID
 * 2. Capability Key
 * 3. Provider Slot
 * Aligns with the existing api.m2master.com Gateway Token-Bucket architecture.
 */

import { M2CapabilityRequest, M2ProviderSlot } from '../../types/m2ApiOsTypes';

interface TokenBucket {
  capacity: number;
  tokens: number;
  refillRatePerSec: number;
  lastRefillTimestamp: number;
}

export interface RateLimitCheckResult {
  allowed: boolean;
  retryAfterSeconds: number;
  remainingTokens: number;
  limitScope: 'MODULE' | 'CAPABILITY' | 'PROVIDER' | 'NONE';
}

export class M2RateLimitCoordinationLayer {
  private static instance: M2RateLimitCoordinationLayer;
  private moduleBuckets: Map<string, TokenBucket> = new Map();
  private capabilityBuckets: Map<string, TokenBucket> = new Map();
  private providerBuckets: Map<string, TokenBucket> = new Map();

  private constructor() {}

  public static getInstance(): M2RateLimitCoordinationLayer {
    if (!M2RateLimitCoordinationLayer.instance) {
      M2RateLimitCoordinationLayer.instance = new M2RateLimitCoordinationLayer();
    }
    return M2RateLimitCoordinationLayer.instance;
  }

  private refillBucket(bucket: TokenBucket): void {
    const now = Date.now();
    const elapsedSec = (now - bucket.lastRefillTimestamp) / 1000;
    if (elapsedSec > 0) {
      const addedTokens = elapsedSec * bucket.refillRatePerSec;
      bucket.tokens = Math.min(bucket.capacity, bucket.tokens + addedTokens);
      bucket.lastRefillTimestamp = now;
    }
  }

  private consumeFromBucket(bucket: TokenBucket): { allowed: boolean; retryAfterSeconds: number; remaining: number } {
    this.refillBucket(bucket);
    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      return { allowed: true, retryAfterSeconds: 0, remaining: Math.floor(bucket.tokens) };
    }
    const needed = 1 - bucket.tokens;
    const retryAfter = Math.ceil(needed / Math.max(0.1, bucket.refillRatePerSec));
    return { allowed: false, retryAfterSeconds: retryAfter, remaining: 0 };
  }

  public checkRateLimit(
    request: M2CapabilityRequest,
    slot: M2ProviderSlot,
    capabilityRateLimitPerMin: number = 300
  ): RateLimitCheckResult {
    // 1. Check Calling Module (Default: 600 req/min per module)
    const moduleKey = request.callerModuleId || 'ANONYMOUS';
    if (!this.moduleBuckets.has(moduleKey)) {
      this.moduleBuckets.set(moduleKey, {
        capacity: 100,
        tokens: 100,
        refillRatePerSec: 10, // 600 req/min
        lastRefillTimestamp: Date.now(),
      });
    }
    const moduleRes = this.consumeFromBucket(this.moduleBuckets.get(moduleKey)!);
    if (!moduleRes.allowed) {
      return {
        allowed: false,
        retryAfterSeconds: moduleRes.retryAfterSeconds,
        remainingTokens: 0,
        limitScope: 'MODULE',
      };
    }

    // 2. Check Capability Rate Limit
    const capKey = request.capability;
    if (!this.capabilityBuckets.has(capKey)) {
      const rps = Math.max(1, capabilityRateLimitPerMin / 60);
      this.capabilityBuckets.set(capKey, {
        capacity: Math.max(10, Math.floor(capabilityRateLimitPerMin / 4)),
        tokens: Math.max(10, Math.floor(capabilityRateLimitPerMin / 4)),
        refillRatePerSec: rps,
        lastRefillTimestamp: Date.now(),
      });
    }
    const capRes = this.consumeFromBucket(this.capabilityBuckets.get(capKey)!);
    if (!capRes.allowed) {
      return {
        allowed: false,
        retryAfterSeconds: capRes.retryAfterSeconds,
        remainingTokens: 0,
        limitScope: 'CAPABILITY',
      };
    }

    // 3. Check Provider Slot Rate Limit
    const slotKey = slot.slotId;
    if (!this.providerBuckets.has(slotKey)) {
      const maxPerMin = slot.rateLimit?.maxPerMinute || 600;
      this.providerBuckets.set(slotKey, {
        capacity: slot.rateLimit?.burstCapacity || 50,
        tokens: slot.rateLimit?.burstCapacity || 50,
        refillRatePerSec: Math.max(1, maxPerMin / 60),
        lastRefillTimestamp: Date.now(),
      });
    }
    const slotRes = this.consumeFromBucket(this.providerBuckets.get(slotKey)!);
    if (!slotRes.allowed) {
      return {
        allowed: false,
        retryAfterSeconds: slotRes.retryAfterSeconds,
        remainingTokens: 0,
        limitScope: 'PROVIDER',
      };
    }

    return {
      allowed: true,
      retryAfterSeconds: 0,
      remainingTokens: slotRes.remaining,
      limitScope: 'NONE',
    };
  }

  private recentSignatures: Map<string, number> = new Map();

  public isDuplicateRequestLoop(signature: string, windowMs: number = 2000): boolean {
    const now = Date.now();
    const lastSeen = this.recentSignatures.get(signature);
    if (lastSeen && now - lastSeen < windowMs) {
      return true;
    }
    this.recentSignatures.set(signature, now);
    // Cleanup aged signatures
    if (this.recentSignatures.size > 200) {
      for (const [k, v] of this.recentSignatures.entries()) {
        if (now - v > windowMs * 2) {
          this.recentSignatures.delete(k);
        }
      }
    }
    return false;
  }

  public resetAll(): void {
    this.moduleBuckets.clear();
    this.capabilityBuckets.clear();
    this.providerBuckets.clear();
    this.recentSignatures.clear();
  }
}

export const m2RateLimitCoordinationLayer = M2RateLimitCoordinationLayer.getInstance();
