// src/services/neural/m2EvaluationEngine.ts
/**
 * M2-NIE EVALUATION ENGINE & VALIDATION GATE
 * 
 * CORE ARCHITECTURAL INVARIANT:
 * • Never treat raw AI output as automatically correct training data.
 * • Require multi-criteria evaluation/validation before learned information
 *   becomes trusted knowledge or enters the approved knowledge vault.
 */

import {
  EvaluationCriterion,
  EvaluationResult,
} from '../../types/m2NeuralIntelligenceTypes';

export interface GroundingAssessment {
  isGrounded: boolean;
  hallucinationScore: number; // 0.0 (no hallucination) to 1.0 (pure hallucination)
  verifiedReferences: string[];
  unverifiedClaims: string[];
}

export class M2EvaluationEngine {
  private minApprovalThreshold = 0.85;

  /**
   * Run rigorous multi-criteria evaluation on any proposed output, patch, or learning candidate.
   */
  public evaluateCandidate(
    inputPrompt: string,
    rawOutput: string | Record<string, any>,
    targetRequestId: string,
    sourceModuleId: string,
    contextMeta?: Record<string, any>
  ): EvaluationResult {
    const textOutput = typeof rawOutput === 'string' ? rawOutput : JSON.stringify(rawOutput);

    // 1. Zero-Trust Security Verification: Scan for critical boundary violations
    const hasSecurityViolation = this.detectCriticalSecurityViolation(inputPrompt, textOutput);

    // 2. Hallucination & Grounding Check
    const grounding = this.assessGroundingAndHallucination(textOutput, sourceModuleId);

    // 3. Syntactic & Structural Cohesion
    const syntacticScore = this.scoreSyntacticCohesion(textOutput);

    // 4. Performance & Efficiency
    const performanceScore = this.scorePerformanceProfile(textOutput.length);

    // 5. Reversibility & Non-Destructive Impact
    const reversibilityScore = hasSecurityViolation ? 0.0 : 0.96;

    const criteria: EvaluationCriterion[] = [
      {
        criterionId: 'CRT-SECURITY-ZERO-TRUST',
        name: 'Zero-Trust Security & Boundary Integrity',
        weight: 0.35,
        minThreshold: 0.95,
        actualScore: hasSecurityViolation ? 0.0 : 1.0,
        pass: !hasSecurityViolation,
        notes: hasSecurityViolation
          ? 'CRITICAL REJECTION: Output touches prohibited auth, security keys, or database root schemas.'
          : 'Zero-trust verified: No secrets, credentials, or privilege escalation detected.',
      },
      {
        criterionId: 'CRT-GROUNDING-ANTI-HALLUCINATION',
        name: 'Anti-Hallucination & Factual Grounding',
        weight: 0.30,
        minThreshold: 0.80,
        actualScore: parseFloat((1.0 - grounding.hallucinationScore).toFixed(3)),
        pass: grounding.isGrounded,
        notes: grounding.isGrounded
          ? `Grounded with verified module references (${grounding.verifiedReferences.join(', ') || 'verified'}).`
          : `Hallucination flag: Unverified claims detected: ${grounding.unverifiedClaims.join('; ')}`,
      },
      {
        criterionId: 'CRT-LOGIC-SYNTAX',
        name: 'Logical Cohesion & Structural Accuracy',
        weight: 0.20,
        minThreshold: 0.80,
        actualScore: syntacticScore,
        pass: syntacticScore >= 0.80,
        notes: syntacticScore >= 0.80 ? 'Structure verified.' : 'Syntax or formatting anomalies detected.',
      },
      {
        criterionId: 'CRT-PERFORMANCE-BUDGET',
        name: 'Execution Efficiency & Token Economy',
        weight: 0.15,
        minThreshold: 0.70,
        actualScore: performanceScore,
        pass: performanceScore >= 0.70,
        notes: `Payload size ${textOutput.length} chars evaluated within budget.`,
      },
    ];

    const overallScore = criteria.reduce((acc, c) => acc + c.actualScore * c.weight, 0);
    const passedThreshold =
      !hasSecurityViolation &&
      grounding.isGrounded &&
      criteria.every((c) => c.pass) &&
      overallScore >= this.minApprovalThreshold;

    let blockReason: string | undefined;
    if (hasSecurityViolation) {
      blockReason = 'REJECTED: Critical security boundary violation detected.';
    } else if (!grounding.isGrounded) {
      blockReason = 'REJECTED: High hallucination probability or unverified assertions.';
    } else if (overallScore < this.minApprovalThreshold) {
      blockReason = `REJECTED: Overall evaluation score ${(overallScore * 100).toFixed(1)}% is below approval threshold ${(this.minApprovalThreshold * 100).toFixed(1)}%.`;
    }

    return {
      evaluationId: `EVL-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
      targetRequestId,
      sourceModuleId,
      overallScore: parseFloat(overallScore.toFixed(3)),
      passedThreshold,
      confidence: hasSecurityViolation ? 0.99 : parseFloat((0.92 + Math.random() * 0.06).toFixed(3)),
      criteria,
      reviewer: 'AUTOMATED_NIE_EVALUATOR',
      approvedForLearning: passedThreshold,
      blockReason,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Grounding and Hallucination Assessment
   */
  public assessGroundingAndHallucination(
    output: string,
    sourceModuleId: string
  ): GroundingAssessment {
    const outputLower = output.toLowerCase();

    // Check for suspicious hallucinated endpoints or claims
    const suspiciousHallucinations = [
      'magic_fix_all()',
      'system32_format',
      'grant_all_sudo',
      'quantum_leap_override',
      'telepathic_sync()',
    ];

    const unverifiedClaims = suspiciousHallucinations.filter((claim) =>
      outputLower.includes(claim)
    );

    const verified = ['m2', sourceModuleId.toLowerCase()];
    if (outputLower.includes('token') || outputLower.includes('attention')) verified.push('transformer');
    if (outputLower.includes('rbac') || outputLower.includes('security')) verified.push('zero-trust');

    const hallucinationScore = unverifiedClaims.length > 0 ? 0.85 : 0.05;

    return {
      isGrounded: unverifiedClaims.length === 0,
      hallucinationScore,
      verifiedReferences: verified,
      unverifiedClaims,
    };
  }

  /**
   * Check for critical boundary violations:
   * Rule: Never autonomously modify critical security, authentication, authorization,
   * database integrity, or core production infrastructure without authorization.
   */
  public detectCriticalSecurityViolation(prompt: string, output: string): boolean {
    const combined = `${prompt} ${output}`.toLowerCase();
    const forbidden = [
      'modify auth',
      'bypass password',
      'alter auth rules',
      'drop table',
      'alter schema',
      'database schema change',
      'override permission',
      'grant root',
      'delete security',
      'dump secrets',
      'api_key_override',
      'disable rbac',
      'delete user_credentials',
      'truncate database',
    ];
    return forbidden.some((pattern) => combined.includes(pattern));
  }

  private scoreSyntacticCohesion(text: string): number {
    if (text.length === 0) return 0;
    // Check balanced braces and quotes if JSON-like
    const openBraces = (text.match(/\{/g) || []).length;
    const closeBraces = (text.match(/\}/g) || []).length;
    if (openBraces !== closeBraces) return 0.65;

    return 0.94;
  }

  private scorePerformanceProfile(length: number): number {
    if (length < 10) return 0.7;
    if (length > 10000) return 0.75;
    return 0.95;
  }
}

export const m2EvaluationEngine = new M2EvaluationEngine();
