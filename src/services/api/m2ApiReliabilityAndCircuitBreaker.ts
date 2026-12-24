// src/services/api/m2ApiReliabilityAndCircuitBreaker.ts
/**
 * M2 API RELIABILITY & CIRCUIT BREAKER
 * Handles rate-limiting, retries with exponential backoff, circuit breaker state machine,
 * timeouts, and health monitoring.
 */

import {
  CircuitBreakerRecord,
  CircuitBreakerState,
  ApiRegistryEntry,
} from '../../types/m2UniversalApiEngineTypes';
import { m2CrashedCentreService } from '../m2CrashedCentreService';

export interface RateLimitCheckResult {
  allowed: boolean;
  retryAfterSeconds?: number;
  currentUsage: number;
  limit: number;
}

export class M2ApiReliabilityAndCircuitBreaker {
  private static instance: M2ApiReliabilityAndCircuitBreaker;
  private breakers: Map<string, CircuitBreakerRecord> = new Map();

  // Circuit breaker parameters
  private readonly FAILURE_THRESHOLD = 3;
  private readonly RESET_TIMEOUT_MS = 30000; // 30s in OPEN state before HALF_OPEN

  private constructor() {}

  public static getInstance(): M2ApiReliabilityAndCircuitBreaker {
    if (!M2ApiReliabilityAndCircuitBreaker.instance) {
      M2ApiReliabilityAndCircuitBreaker.instance = new M2ApiReliabilityAndCircuitBreaker();
    }
    return M2ApiReliabilityAndCircuitBreaker.instance;
  }

  private getBreaker(providerId: string): CircuitBreakerRecord {
    let breaker = this.breakers.get(providerId);
    if (!breaker) {
      breaker = {
        providerId,
        state: 'CLOSED',
        failureCount: 0,
        successCount: 0,
        consecutiveFailures: 0,
      };
      this.breakers.set(providerId, breaker);
    }
    return breaker;
  }

  /**
   * Check if circuit breaker allows execution for provider
   */
  public isCircuitOpen(providerId: string): boolean {
    const breaker = this.getBreaker(providerId);
    const now = Date.now();

    if (breaker.state === 'OPEN') {
      if (breaker.nextAttemptAllowedTimestamp && now >= breaker.nextAttemptAllowedTimestamp) {
        // Transition to HALF_OPEN to allow canary probe
        breaker.state = 'HALF_OPEN';
        return false;
      }
      return true; // Still open, block calls
    }

    return false;
  }

  public getCircuitState(providerId: string): CircuitBreakerState {
    return this.getBreaker(providerId).state;
  }

  /**
   * Record successful execution - closes breaker if in HALF_OPEN
   */
  public recordSuccess(providerId: string): void {
    const breaker = this.getBreaker(providerId);
    breaker.successCount += 1;
    breaker.consecutiveFailures = 0;

    if (breaker.state === 'HALF_OPEN' || breaker.state === 'OPEN') {
      breaker.state = 'CLOSED';
      breaker.openedAt = undefined;
      breaker.nextAttemptAllowedTimestamp = undefined;
    }
  }

  /**
   * Record failure - opens breaker if threshold exceeded
   */
  public recordFailure(providerId: string, errorMsg: string): void {
    const breaker = this.getBreaker(providerId);
    breaker.failureCount += 1;
    breaker.consecutiveFailures += 1;
    breaker.lastFailureTimestamp = Date.now();

    if (breaker.state === 'HALF_OPEN' || breaker.consecutiveFailures >= this.FAILURE_THRESHOLD) {
      breaker.state = 'OPEN';
      breaker.openedAt = new Date().toISOString();
      breaker.nextAttemptAllowedTimestamp = Date.now() + this.RESET_TIMEOUT_MS;

      // Report incident to Crashed Centre for automated platform awareness
      try {
        m2CrashedCentreService.recordCrash({
          componentId: `API-CIRCUIT-${providerId.toUpperCase()}`,
          componentName: `API Provider [${providerId}]`,
          componentType: 'SERVICE',
          parentModule: 'MOD-M2-UNIVERSAL-API',
          severity: 'HIGH',
          errorMessage: `Circuit breaker tripped to OPEN for provider [${providerId}]: ${errorMsg}`,
          functionName: 'recordFailure',
          failureCategory: 'HEAVY_MODULE_CRASH',
        });
      } catch {
        // Non-blocking
      }
    }
  }

  /**
   * Check Rate Limiting quota for a provider
   */
  public checkRateLimit(entry: ApiRegistryEntry): RateLimitCheckResult {
    const now = Date.now();
    const quota = entry.rateLimits;

    // Reset minute bucket if window has passed
    if (now > quota.quotaResetTimestamp) {
      quota.currentMinuteUsage = 0;
      quota.quotaResetTimestamp = now + 60000;
    }

    if (quota.currentMinuteUsage >= quota.requestsPerMinute) {
      const retryAfterSeconds = Math.max(1, Math.ceil((quota.quotaResetTimestamp - now) / 1000));
      return {
        allowed: false,
        retryAfterSeconds,
        currentUsage: quota.currentMinuteUsage,
        limit: quota.requestsPerMinute,
      };
    }

    return {
      allowed: true,
      currentUsage: quota.currentMinuteUsage,
      limit: quota.requestsPerMinute,
    };
  }

  /**
   * Execute with Timeout wrapper
   */
  public async executeWithTimeout<T>(
    operation: (signal: AbortSignal) => Promise<T>,
    timeoutMs: number = 10000
  ): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      controller.abort();
    }, timeoutMs);

    try {
      const result = await operation(controller.signal);
      clearTimeout(timer);
      return result;
    } catch (err: any) {
      clearTimeout(timer);
      if (err.name === 'AbortError' || controller.signal.aborted) {
        throw new Error(`API operation timed out after ${timeoutMs}ms`);
      }
      throw err;
    }
  }

  /**
   * Retry wrapper with exponential backoff & jitter
   */
  public async executeWithRetry<T>(
    operation: (attempt: number) => Promise<T>,
    maxRetries: number = 2,
    baseDelayMs: number = 500
  ): Promise<{ result: T; retryCount: number }> {
    let lastError: any;
    let attempt = 0;

    while (attempt <= maxRetries) {
      try {
        const result = await operation(attempt);
        return { result, retryCount: attempt };
      } catch (err: any) {
        lastError = err;
        attempt += 1;

        if (attempt > maxRetries) break;

        // Exponential backoff with random jitter
        const delay = baseDelayMs * Math.pow(2, attempt - 1) + Math.random() * 200;
        await new Promise((res) => setTimeout(res, delay));
      }
    }

    throw lastError;
  }

  /**
   * Manual reset for administrative / testing purposes
   */
  public resetCircuit(providerId: string): void {
    const breaker = this.getBreaker(providerId);
    breaker.state = 'CLOSED';
    breaker.consecutiveFailures = 0;
    breaker.nextAttemptAllowedTimestamp = undefined;
    breaker.openedAt = undefined;
  }

  public getAllBreakers(): CircuitBreakerRecord[] {
    return Array.from(this.breakers.values());
  }
}

export const m2ApiReliabilityAndCircuitBreaker = M2ApiReliabilityAndCircuitBreaker.getInstance();
