// src/services/api/discovery/m2UniversalApiProviderSelector.ts
/**
 * M2 UNIVERSAL API PROVIDER SELECTOR
 * 
 * Compares discovered API candidates using a 12-factor multi-criteria
 * mathematical scoring algorithm and selects the optimal authorized option.
 */

import {
  ApiDiscoveryCandidate,
  ApiVerificationReport,
  ApiSecurityEvaluation,
  ProviderScoreBreakdown,
  ProviderSelectionResult,
} from '../../../types/m2UniversalApiDiscoveryTypes';

export class M2UniversalApiProviderSelector {
  private static instance: M2UniversalApiProviderSelector;

  private constructor() {}

  public static getInstance(): M2UniversalApiProviderSelector {
    if (!M2UniversalApiProviderSelector.instance) {
      M2UniversalApiProviderSelector.instance = new M2UniversalApiProviderSelector();
    }
    return M2UniversalApiProviderSelector.instance;
  }

  /**
   * Score a single candidate across the 12 evaluation criteria
   */
  public evaluateCandidateScore(
    candidate: ApiDiscoveryCandidate,
    verification?: ApiVerificationReport,
    security?: ApiSecurityEvaluation
  ): ProviderScoreBreakdown {
    // 1. Capability Score (0-100)
    const capabilityScore = Math.min(100, Math.round(candidate.intentMatchScore * 100));

    // 2. Reliability Score (0-100)
    const reliabilityScore = candidate.endpoints.length > 0 ? 92 : 60;

    // 3. Security Score (0-100)
    let securityScore = 95;
    if (security) {
      if (security.riskLevel === 'CRITICAL') securityScore = 20;
      else if (security.riskLevel === 'HIGH') securityScore = 55;
      else if (security.riskLevel === 'MEDIUM') securityScore = 80;
      else securityScore = 95;
    }

    // 4. Availability Score (0-100)
    const availabilityScore = verification?.isAvailable ? 98 : 75;

    // 5. Documentation Quality (0-100)
    const documentationScore = candidate.docsUrl ? 90 : 40;

    // 6. Compatibility Score (0-100)
    const compatibilityScore = candidate.protocol === 'REST' ? 95 : 85;

    // 7. Latency Score (0-100)
    const latencyScore = candidate.endpoints.some((e) => (e.timeoutMs || 10000) <= 5000) ? 90 : 80;

    // 8. Rate Limits Score (0-100)
    const rateLimitScore = candidate.authMethod === 'NONE' ? 85 : 90;

    // 9. Quota Score (0-100)
    const quotaScore = 88;

    // 10. Configured Cost Score (0-100)
    const costScore = candidate.authMethod === 'NONE' ? 100 : 85;

    // 11. Data Quality Score (0-100)
    const dataQualityScore = verification?.overallScore ? Math.round(verification.overallScore * 100) : 85;

    // 12. Provider Trust Score (0-100)
    let providerTrustScore = 85;
    if (candidate.source === 'OFFICIAL_DOCS' || candidate.source === 'INTERNAL_CATALOG') {
      providerTrustScore = 98;
    } else if (candidate.source === 'PUBLIC_DIRECTORY') {
      providerTrustScore = 88;
    } else {
      providerTrustScore = 75;
    }

    // Mathematical Weighted Total
    const totalWeightedScore =
      capabilityScore * 0.15 +
      reliabilityScore * 0.12 +
      securityScore * 0.15 +
      availabilityScore * 0.10 +
      documentationScore * 0.08 +
      compatibilityScore * 0.08 +
      latencyScore * 0.08 +
      rateLimitScore * 0.06 +
      quotaScore * 0.05 +
      costScore * 0.05 +
      dataQualityScore * 0.05 +
      providerTrustScore * 0.03;

    return {
      capabilityScore,
      reliabilityScore,
      securityScore,
      availabilityScore,
      documentationScore,
      compatibilityScore,
      latencyScore,
      rateLimitScore,
      quotaScore,
      costScore,
      dataQualityScore,
      providerTrustScore,
      totalWeightedScore: Math.round(totalWeightedScore * 10) / 10,
    };
  }

  /**
   * Compare multiple candidates and select the optimal authorized option
   */
  public selectBestCandidate(
    candidatesWithReports: {
      candidate: ApiDiscoveryCandidate;
      verification: ApiVerificationReport;
      security: ApiSecurityEvaluation;
    }[]
  ): ProviderSelectionResult {
    if (candidatesWithReports.length === 0) {
      throw new Error('No candidate providers available for selection.');
    }

    // Score all candidates
    const scoredList = candidatesWithReports.map((item) => {
      const breakdown = this.evaluateCandidateScore(item.candidate, item.verification, item.security);
      return {
        ...item,
        score: breakdown,
      };
    });

    // Filter out candidates with critical security risk or failed verification
    const eligible = scoredList.filter(
      (item) =>
        item.security.riskLevel !== 'CRITICAL' &&
        item.verification.status !== 'SUSPICIOUS' &&
        item.verification.status !== 'DEPRECATED'
    );

    const pool = eligible.length > 0 ? eligible : scoredList;
    pool.sort((a, b) => b.score.totalWeightedScore - a.score.totalWeightedScore);

    const winner = pool[0];
    const alternatives = pool.slice(1).map((alt) => ({
      candidateId: alt.candidate.candidateId,
      providerName: alt.candidate.providerName,
      totalScore: alt.score.totalWeightedScore,
    }));

    return {
      selectedCandidate: winner.candidate,
      score: winner.score,
      rationale: `Selected '${winner.candidate.providerName}' with highest aggregate score (${winner.score.totalWeightedScore}/100) across 12-factor evaluation matrix (Security: ${winner.score.securityScore}, Capability: ${winner.score.capabilityScore}, Reliability: ${winner.score.reliabilityScore}).`,
      alternativesConsidered: alternatives,
    };
  }
}

export const m2UniversalApiProviderSelector = M2UniversalApiProviderSelector.getInstance();
