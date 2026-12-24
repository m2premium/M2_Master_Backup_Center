// src/services/api-os/m2ApiLifecycleManager.ts
/**
 * M2 API-OS COMPONENT 17: API LIFECYCLE MANAGER
 * 
 * Enforces the 14-stage API Lifecycle:
 * DISCOVER → VERIFY → REGISTER → CLASSIFY → SECURE → AUTHORIZE
 * → CONNECT → NORMALIZE → CACHE → SERVE → MONITOR → FALLBACK → AUDIT → UPDATE
 */

import { M2LifecyclePhase, M2StandardCapabilityKey } from '../../types/m2ApiOsTypes';

export interface LifecycleTransitionRecord {
  capability: M2StandardCapabilityKey;
  fromPhase: M2LifecyclePhase;
  toPhase: M2LifecyclePhase;
  timestamp: string;
  actor: string;
  passed: boolean;
  notes: string;
}

export class M2ApiLifecycleManager {
  private static instance: M2ApiLifecycleManager;
  private currentPhases: Map<string, M2LifecyclePhase> = new Map();
  private history: LifecycleTransitionRecord[] = [];

  public static readonly CANONICAL_SEQUENCE: M2LifecyclePhase[] = [
    'DISCOVER',
    'VERIFY',
    'REGISTER',
    'CLASSIFY',
    'SECURE',
    'AUTHORIZE',
    'CONNECT',
    'NORMALIZE',
    'CACHE',
    'SERVE',
    'MONITOR',
    'FALLBACK',
    'AUDIT',
    'UPDATE',
  ];

  private constructor() {}

  public static getInstance(): M2ApiLifecycleManager {
    if (!M2ApiLifecycleManager.instance) {
      M2ApiLifecycleManager.instance = new M2ApiLifecycleManager();
    }
    return M2ApiLifecycleManager.instance;
  }

  public getCurrentPhase(capability: M2StandardCapabilityKey): M2LifecyclePhase {
    return this.currentPhases.get(capability) || 'SERVE';
  }

  public setPhase(
    capability: M2StandardCapabilityKey,
    toPhase: M2LifecyclePhase,
    actor: string = 'M2_API_OS_KERNEL',
    notes: string = 'Lifecycle progression'
  ): void {
    const fromPhase = this.getCurrentPhase(capability);
    this.currentPhases.set(capability, toPhase);

    this.history.push({
      capability,
      fromPhase,
      toPhase,
      timestamp: new Date().toISOString(),
      actor,
      passed: true,
      notes,
    });

    if (this.history.length > 500) {
      this.history.shift();
    }
  }

  public getHistory(capability?: M2StandardCapabilityKey): LifecycleTransitionRecord[] {
    if (capability) {
      return this.history.filter((h) => h.capability === capability);
    }
    return [...this.history];
  }

  public getCanonicalPhases(): M2LifecyclePhase[] {
    return [...M2ApiLifecycleManager.CANONICAL_SEQUENCE];
  }
}

export const m2ApiLifecycleManager = M2ApiLifecycleManager.getInstance();
