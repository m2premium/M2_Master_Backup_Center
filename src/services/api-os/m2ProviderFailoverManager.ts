// src/services/api-os/m2ProviderFailoverManager.ts
/**
 * M2 API-OS COMPONENT 14: PROVIDER FAILOVER / FALLBACK MANAGER
 * 
 * Manages circuit breakers (CLOSED, OPEN, HALF_OPEN), automated failover chains,
 * and resilient provider fallback selection.
 * FAILURE ISOLATION:
 * Provider failures never crash M2 AI Master; failures seamlessly trigger fallbacks.
 */

import { M2CircuitState, M2ProviderSlot, M2CapabilityDefinition } from '../../types/m2ApiOsTypes';
import { m2CrashedCentreService } from '../m2CrashedCentreService';

export class M2ProviderFailoverManager {
  private static instance: M2ProviderFailoverManager;

  private constructor() {}

  public static getInstance(): M2ProviderFailoverManager {
    if (!M2ProviderFailoverManager.instance) {
      M2ProviderFailoverManager.instance = new M2ProviderFailoverManager();
    }
    return M2ProviderFailoverManager.instance;
  }

  /**
   * Check if circuit breaker allows execution for a given slot
   */
  public isSlotAvailable(slot: M2ProviderSlot): boolean {
    const cb = slot.circuitBreaker;
    if (cb.state === 'CLOSED') return true;

    if (cb.state === 'OPEN') {
      const now = Date.now();
      const lastFail = cb.lastFailureTime || 0;
      if (now - lastFail > cb.cooldownMs) {
        // Half-open probationary trial
        cb.state = 'HALF_OPEN';
        return true;
      }
      return false;
    }

    if (cb.state === 'HALF_OPEN') {
      return true;
    }

    return true;
  }

  /**
   * Record a successful execution on a provider slot
   */
  public recordSuccess(slot: M2ProviderSlot): void {
    const cb = slot.circuitBreaker;
    if (cb.state === 'HALF_OPEN') {
      cb.state = 'CLOSED';
      cb.consecutiveFailures = 0;
    } else {
      cb.consecutiveFailures = 0;
    }
    slot.telemetry.successfulRequests++;
    slot.telemetry.totalRequests++;
  }

  /**
   * Record a failure on a provider slot and trip circuit if threshold exceeded
   */
  public recordFailure(slot: M2ProviderSlot, error: any): void {
    const cb = slot.circuitBreaker;
    cb.consecutiveFailures++;
    cb.lastFailureTime = Date.now();
    slot.telemetry.failedRequests++;
    slot.telemetry.totalRequests++;

    if (cb.consecutiveFailures >= cb.failureThreshold) {
      cb.state = 'OPEN';
      // Record in M2 Crashed Centre
      m2CrashedCentreService.recordCrash({
        componentId: `API-OS-SLOT-${slot.slotId}`,
        componentName: `API Circuit Breaker: ${slot.providerName}`,
        componentType: 'SERVICE',
        parentModule: 'M2 Universal API Operating System',
        severity: 'MEDIUM',
        errorMessage: `Consecutive failures (${cb.consecutiveFailures}) reached threshold (${cb.failureThreshold}). Error: ${error?.message || 'Unknown provider fault'}`,
        sanitizedStackTrace: `Circuit breaker tripped for ${slot.slotId} - state transitioned to OPEN`,
        failureCategory: 'INTEGRATION_FAULT',
        relatedDependencies: ['API-OS Failover Manager', 'Provider Registry'],
      });
    }
  }

  /**
   * Select candidate provider slots for a capability in order of priority:
   * [Primary Slot] -> [Fallback Slot 1] -> [Fallback Slot 2] ...
   */
  public resolveProviderChain(
    capability: M2CapabilityDefinition,
    getSlotById: (id: string) => M2ProviderSlot | undefined
  ): {
    primarySlot: M2ProviderSlot | null;
    availableChain: M2ProviderSlot[];
    allCandidates: string[];
  } {
    const candidateIds = [
      capability.primaryProviderSlotId,
      ...(capability.fallbackProviderSlotIds || []),
    ];

    const availableChain: M2ProviderSlot[] = [];
    let primarySlot: M2ProviderSlot | null = null;

    for (let i = 0; i < candidateIds.length; i++) {
      const slot = getSlotById(candidateIds[i]);
      if (slot) {
        if (i === 0) primarySlot = slot;
        if (this.isSlotAvailable(slot)) {
          availableChain.push(slot);
        }
      }
    }

    return {
      primarySlot,
      availableChain,
      allCandidates: candidateIds,
    };
  }
}

export const m2ProviderFailoverManager = M2ProviderFailoverManager.getInstance();
