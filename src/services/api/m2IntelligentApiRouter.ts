// src/services/api/m2IntelligentApiRouter.ts
/**
 * M2 INTELLIGENT API ROUTER
 * Selects the optimal API provider based on capability matching, availability,
 * health status, latency, quota headroom, cost, and circuit breaker status.
 * Provides fallback routing chains without bypassing provider constraints.
 */

import {
  ApiCapabilityCategory,
  ApiRegistryEntry,
  ApiRequestPayload,
} from '../../types/m2UniversalApiEngineTypes';
import { m2ApiRegistryVault } from './m2ApiRegistryVault';

export interface RouteSelectionResult {
  selectedProvider: ApiRegistryEntry;
  fallbackProviders: ApiRegistryEntry[];
  routingScore: number;
  decisionReason: string;
  evaluatedCandidatesCount: number;
}

export class M2IntelligentApiRouter {
  private static instance: M2IntelligentApiRouter;

  private constructor() {}

  public static getInstance(): M2IntelligentApiRouter {
    if (!M2IntelligentApiRouter.instance) {
      M2IntelligentApiRouter.instance = new M2IntelligentApiRouter();
    }
    return M2IntelligentApiRouter.instance;
  }

  /**
   * Route request to best provider and compute fallback list
   */
  public selectOptimalRoute(
    payload: ApiRequestPayload,
    isCircuitOpenFn: (providerId: string) => boolean
  ): RouteSelectionResult {
    const candidates = m2ApiRegistryVault.getApisByCapability(payload.capability);

    if (candidates.length === 0) {
      throw new Error(`No registered and enabled API providers found for capability '${payload.capability}'`);
    }

    // Filter out providers with OPEN circuit breakers unless no other option exists
    const availableCandidates = candidates.filter(
      (c) => !isCircuitOpenFn(c.providerId) && c.healthStatus !== 'UNAVAILABLE'
    );

    const eligibleList = availableCandidates.length > 0 ? availableCandidates : candidates;

    // Check if caller preferred a specific provider
    if (payload.options?.preferredProviderId) {
      const preferred = eligibleList.find(
        (c) => c.providerId === payload.options!.preferredProviderId
      );
      if (preferred && (!isCircuitOpenFn(preferred.providerId) || !payload.options?.allowFallback)) {
        const fallbacks = eligibleList.filter((c) => c.providerId !== preferred.providerId);
        return {
          selectedProvider: preferred,
          fallbackProviders: fallbacks,
          routingScore: 1.0,
          decisionReason: `Explicit caller preference satisfied for [${preferred.providerName}]`,
          evaluatedCandidatesCount: eligibleList.length,
        };
      }
    }

    // Score and rank all eligible providers
    const scoredCandidates = eligibleList.map((entry) => {
      const score = this.calculateProviderScore(entry);
      return { entry, score };
    });

    scoredCandidates.sort((a, b) => b.score - a.score);

    const best = scoredCandidates[0].entry;
    const fallbacks = scoredCandidates.slice(1).map((s) => s.entry);

    return {
      selectedProvider: best,
      fallbackProviders: fallbacks,
      routingScore: scoredCandidates[0].score,
      decisionReason: `Ranked top provider [${best.providerName}] via multi-criteria heuristic (Score: ${scoredCandidates[0].score.toFixed(3)})`,
      evaluatedCandidatesCount: eligibleList.length,
    };
  }

  /**
   * Compute multi-criteria ranking score:
   * Availability (30%) + Latency (25%) + Health (20%) + Quota Margin (15%) + Cost Efficiency (10%)
   */
  private calculateProviderScore(entry: ApiRegistryEntry): number {
    // 1. Availability (0 - 1.0)
    const availabilityWeight = entry.availabilityScore * 0.30;

    // 2. Latency: Normalize so lower latency gives higher score (0 - 1.0)
    // 50ms -> ~0.95, 200ms -> ~0.80, 1000ms -> ~0.50
    const latencyNorm = 1 / (1 + entry.averageLatencyMs / 500);
    const latencyWeight = latencyNorm * 0.25;

    // 3. Health State
    let healthNorm = 0.5;
    if (entry.healthStatus === 'HEALTHY') healthNorm = 1.0;
    else if (entry.healthStatus === 'DEGRADED') healthNorm = 0.5;
    else if (entry.healthStatus === 'MAINTENANCE') healthNorm = 0.2;
    else if (entry.healthStatus === 'UNAVAILABLE') healthNorm = 0.0;
    const healthWeight = healthNorm * 0.20;

    // 4. Quota Headroom
    const rpmLimit = entry.rateLimits.requestsPerMinute || 60;
    const currentUsage = entry.rateLimits.currentMinuteUsage || 0;
    const quotaHeadroom = Math.max(0, (rpmLimit - currentUsage) / rpmLimit);
    const quotaWeight = quotaHeadroom * 0.15;

    // 5. Cost Efficiency
    const cost = entry.rateLimits.costPerCallEstimateUsd || 0.0;
    const costScore = cost === 0.0 ? 1.0 : Math.max(0, 1.0 - cost * 100);
    const costWeight = costScore * 0.10;

    return parseFloat((availabilityWeight + latencyWeight + healthWeight + quotaWeight + costWeight).toFixed(4));
  }
}

export const m2IntelligentApiRouter = M2IntelligentApiRouter.getInstance();
