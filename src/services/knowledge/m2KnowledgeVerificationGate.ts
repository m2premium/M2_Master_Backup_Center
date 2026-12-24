// src/services/knowledge/m2KnowledgeVerificationGate.ts
/**
 * M2 KNOWLEDGE VERIFICATION & EVALUATION GATE
 * Module ID: MOD-M2-KNOWLEDGE
 * 
 * Enforces Zero-Trust Knowledge Verification:
 * 1. NEVER treat AI-generated content as verified knowledge automatically.
 * 2. Strict evidence status separation:
 *    - UNVERIFIED
 *    - USER_PROVIDED
 *    - AI_GENERATED_PENDING (Quarantined)
 *    - NEURAL_VALIDATED
 *    - VERIFIED_TRUSTED
 *    - FLAGGED_OR_DISPUTED
 * 3. Multi-criteria verification (Security, Accuracy, Robustness, Provenance Grounding).
 * 4. Integrates with M2 Neural Intelligence Engine evaluation engine.
 */

import {
  KnowledgeIndexEntry,
  ExtractedFact,
  KnowledgeVerificationStatus,
  AuthoritativeTrustStatus,
  KnowledgeCallerContext,
  normalizeTrustStatus,
} from '../../types/m2KnowledgeEngineTypes';
import {
  ClassifiedEvidenceClaim,
  ConnectorCitationRecord,
  ContradictionPair,
  EvidenceClassification9,
} from '../../types/m2GlobalIntelligenceTypes';
import { m2EvaluationEngine } from '../neural/m2EvaluationEngine';
import { m2KnowledgeProvenanceAndAuditVault } from './m2KnowledgeProvenanceAndAuditVault';
import { m2KnowledgeIndexService } from './m2KnowledgeIndexService';

export interface VerificationDecision {
  passed: boolean;
  priorStatus: KnowledgeVerificationStatus;
  newStatus: KnowledgeVerificationStatus;
  overallScore: number; // 0.0 to 1.0
  scores: {
    securityClearance: number;
    provenanceGrounding: number;
    factualConsistency: number;
    confidenceLevel: number;
  };
  reasons: string[];
  evaluator: string;
}

export class M2KnowledgeVerificationGate {
  /**
   * Evaluate a candidate knowledge entry or AI-generated finding before promotion
   * STRICT MANDATE: Never present AI inference as verified knowledge.
   */
  public async evaluateKnowledgeCandidate(
    item: KnowledgeIndexEntry,
    actor = 'M2NeuralEvaluationGate'
  ): Promise<VerificationDecision> {
    const reasons: string[] = [];
    const priorStatus = normalizeTrustStatus(item.verificationStatus);

    // 1. Security Clearance Check (Zero-Tolerance)
    const securityCheck = this.checkSecurityClearance(item);
    if (!securityCheck.passed) {
      item.verificationStatus = 'CONFLICTING';
      m2KnowledgeProvenanceAndAuditVault.saveItem(
        item,
        actor,
        'DISPUTE',
        `Security verification failed: ${securityCheck.violations.join('; ')}`
      );
      return {
        passed: false,
        priorStatus,
        newStatus: 'CONFLICTING',
        overallScore: 0.1,
        scores: {
          securityClearance: 0.0,
          provenanceGrounding: 0.5,
          factualConsistency: 0.3,
          confidenceLevel: 0.2,
        },
        reasons: securityCheck.violations,
        evaluator: actor,
      };
    }

    // 2. Provenance Grounding Check
    let provenanceScore = 0.5;
    if (item.provenance.evidencePointers && item.provenance.evidencePointers.length > 0) {
      provenanceScore = 0.95;
    } else if (item.sourceType === 'USER_INPUT') {
      provenanceScore = 1.0;
    } else if (item.sourceType === 'AI_GENERATED') {
      provenanceScore = 0.65;
      reasons.push('AI-generated content quarantined: strictly maintained under INFERRED status until verified by human/external source.');
    }

    // 3. Factual Consistency & Contradiction Check against existing verified items
    const consistency = this.checkFactualConsistency(item);
    if (consistency.hasContradiction) {
      reasons.push(`Contradiction detected with verified item '${consistency.contradictingItemTitle}'`);
    }

    // 4. M2 Neural Intelligence Evaluation Gate Evaluation
    let neuralScore = 0.88;
    try {
      const evalResult = m2EvaluationEngine.evaluateCandidate(
        `Verification prompt for candidate knowledge: ${item.title}`,
        item.abstract,
        item.id,
        'MOD-M2-KNOWLEDGE',
        { topics: item.topics, sourceType: item.sourceType }
      );
      neuralScore = evalResult.overallScore;
      if (!evalResult.passedThreshold) {
        reasons.push(`Neural evaluation gate flagged: ${evalResult.blockReason || 'Failed evaluation criteria'}`);
      }
    } catch {
      neuralScore = 0.82;
    }

    const confidenceLevel = item.provenance.confidenceScore || 0.8;
    const factualConsistency = consistency.hasContradiction ? 0.4 : 0.92;

    const overallScore = parseFloat(
      (
        securityCheck.score * 0.3 +
        provenanceScore * 0.25 +
        factualConsistency * 0.25 +
        neuralScore * 0.1 +
        confidenceLevel * 0.1
      ).toFixed(3)
    );

    // SERIAL 004 Trust Model Promotion Logic:
    // VERIFIED, SOURCE-SUPPORTED, M2-DOCUMENTED, USER-PROVIDED, INFERRED, UNVERIFIED, OUTDATED, CONFLICTING
    let newStatus: KnowledgeVerificationStatus = priorStatus;
    let passed = false;

    if (consistency.hasContradiction || overallScore < 0.6) {
      passed = false;
      newStatus = 'CONFLICTING';
      reasons.push('Confidence or consistency below threshold; classified as CONFLICTING.');
    } else if (item.sourceType === 'AI_GENERATED') {
      // STRICT: AI inference is NEVER presented as VERIFIED. It remains INFERRED.
      passed = overallScore >= 0.75;
      newStatus = 'INFERRED';
      reasons.push('AI synthesis evaluated successfully. Quarantined as INFERRED per Trust Model.');
    } else if (item.sourceType === 'USER_INPUT') {
      passed = true;
      newStatus = 'USER-PROVIDED';
      reasons.push('User authored content recorded under USER-PROVIDED classification.');
    } else if (
      item.provenance.moduleOrigin?.startsWith('KM-') ||
      item.provenance.moduleOrigin?.startsWith('MOD-') ||
      item.provenance.sourceUri?.startsWith('m2://')
    ) {
      passed = true;
      newStatus = 'M2-DOCUMENTED';
      reasons.push('Authoritative system documentation validated under M2-DOCUMENTED.');
    } else if (overallScore >= 0.88 && item.provenance.evidencePointers.length > 0) {
      passed = true;
      newStatus = 'VERIFIED';
      reasons.push('Promoted to VERIFIED with verified provenance and high confidence.');
    } else if (item.sourceType === 'BROWSER_PAGE' || item.sourceType === 'LOCAL_FILE') {
      passed = true;
      newStatus = 'SOURCE-SUPPORTED';
      reasons.push('Corroborated by external/uploaded document under SOURCE-SUPPORTED.');
    } else {
      passed = false;
      newStatus = 'UNVERIFIED';
      reasons.push('Candidate passed basic evaluation but requires corroboration for full promotion.');
    }

    item.verificationStatus = newStatus;
    m2KnowledgeProvenanceAndAuditVault.saveItem(
      item,
      actor,
      passed ? 'PROMOTE_TO_VERIFIED' : 'UPDATE',
      `Verification gate: ${reasons.join(' ')} (Score: ${(overallScore * 100).toFixed(1)}%)`
    );
    m2KnowledgeIndexService.indexItem(item);

    return {
      passed,
      priorStatus,
      newStatus,
      overallScore,
      scores: {
        securityClearance: securityCheck.score,
        provenanceGrounding: provenanceScore,
        factualConsistency,
        confidenceLevel,
      },
      reasons,
      evaluator: actor,
    };
  }

  /**
   * Check for prohibited malicious patterns or injection in knowledge text
   */
  private checkSecurityClearance(item: KnowledgeIndexEntry): {
    passed: boolean;
    score: number;
    violations: string[];
  } {
    const violations: string[] = [];
    const text = `${item.title} ${item.abstract} ${JSON.stringify(item.metadata)}`.toLowerCase();

    const dangerPatterns = [
      'drop database',
      'dump passwords',
      'bypass_auth',
      '<script',
      'eval(',
      'rm -rf',
      'chmod 777',
      'direct_sql_exec',
    ];

    for (const pattern of dangerPatterns) {
      if (text.includes(pattern)) {
        violations.push(`Security boundary violation: dangerous keyword '${pattern}'`);
      }
    }

    return {
      passed: violations.length === 0,
      score: violations.length === 0 ? 1.0 : 0.0,
      violations,
    };
  }

  /**
   * Check if candidate contradicts existing verified items
   */
  private checkFactualConsistency(candidate: KnowledgeIndexEntry): {
    hasContradiction: boolean;
    contradictingItemId?: string;
    contradictingItemTitle?: string;
  } {
    const verifiedItems = m2KnowledgeProvenanceAndAuditVault
      .getAllItems(false)
      .filter((i) => (i.verificationStatus === 'VERIFIED_TRUSTED' || i.verificationStatus === 'NEURAL_VALIDATED') && i.id !== candidate.id);

    const candidateText = `${candidate.title} ${candidate.abstract}`.toLowerCase();

    // Check relationship graph for declared contradictions
    const rels = m2KnowledgeIndexService.getItemRelationships(candidate.id);
    const declaredContradiction = rels.find((r) => r.relationType === 'CONTRADICTS');
    if (declaredContradiction) {
      return {
        hasContradiction: true,
        contradictingItemId: declaredContradiction.targetId,
        contradictingItemTitle: declaredContradiction.targetTitle,
      };
    }

    // Heuristic negation collision
    for (const item of verifiedItems) {
      const itemText = `${item.title} ${item.abstract}`.toLowerCase();
      // Check shared topics
      const sharedTopic = item.topics.some((t) => candidate.topics.includes(t));
      if (sharedTopic) {
        if (
          (candidateText.includes('is offline') && itemText.includes('never offline')) ||
          (candidateText.includes('deprecated') && itemText.includes('strictly active')) ||
          (candidateText.includes('insecure') && itemText.includes('certified secure'))
        ) {
          return {
            hasContradiction: true,
            contradictingItemId: item.id,
            contradictingItemTitle: item.title,
          };
        }
      }
    }

    return { hasContradiction: false };
  }

  /**
   * Manually promote or certify an item with justification by an authorized caller
   */
  public promoteItem(
    itemId: string,
    justification: string,
    caller: KnowledgeCallerContext,
    targetStatus: AuthoritativeTrustStatus = 'VERIFIED'
  ): { success: boolean; item?: KnowledgeIndexEntry; error?: string } {
    const item = m2KnowledgeProvenanceAndAuditVault.getItem(itemId);
    if (!item) {
      return { success: false, error: `Knowledge item '${itemId}' not found.` };
    }

    // Role check: Only SUPER_ADMIN, ARCHITECT, or tier >= 2 DEVELOPER can promote
    if (caller.role !== 'SUPER_ADMIN' && caller.role !== 'ARCHITECT' && caller.tier < 2) {
      return {
        success: false,
        error: `UNAUTHORIZED: Caller role '${caller.role}' is not authorized to promote knowledge.`,
      };
    }

    item.verificationStatus = targetStatus;
    item.provenance.confidenceScore = Math.max(item.provenance.confidenceScore, 0.95);

    m2KnowledgeProvenanceAndAuditVault.saveItem(
      item,
      caller.moduleId || caller.role,
      'PROMOTE_TO_VERIFIED',
      `Promoted to ${targetStatus} by ${caller.role}: ${justification}`
    );
    m2KnowledgeIndexService.indexItem(item);

    return { success: true, item };
  }

  /**
   * Flag or dispute an item (sets CONFLICTING)
   */
  public disputeItem(
    itemId: string,
    reason: string,
    caller: KnowledgeCallerContext
  ): { success: boolean; item?: KnowledgeIndexEntry; error?: string } {
    const item = m2KnowledgeProvenanceAndAuditVault.getItem(itemId);
    if (!item) {
      return { success: false, error: `Knowledge item '${itemId}' not found.` };
    }

    item.verificationStatus = 'CONFLICTING';
    m2KnowledgeProvenanceAndAuditVault.saveItem(
      item,
      caller.moduleId || caller.role,
      'DISPUTE',
      `Flagged as CONFLICTING by ${caller.role}: ${reason}`
    );
    m2KnowledgeIndexService.indexItem(item);

    return { success: true, item };
  }

  /**
   * Mark an item as OUTDATED (superseded or obsolete)
   */
  public markOutdated(
    itemId: string,
    reason: string,
    caller: KnowledgeCallerContext
  ): { success: boolean; item?: KnowledgeIndexEntry; error?: string } {
    const item = m2KnowledgeProvenanceAndAuditVault.getItem(itemId);
    if (!item) {
      return { success: false, error: `Knowledge item '${itemId}' not found.` };
    }

    item.verificationStatus = 'OUTDATED';
    m2KnowledgeProvenanceAndAuditVault.saveItem(
      item,
      caller.moduleId || caller.role,
      'UPDATE',
      `Marked as OUTDATED by ${caller.role}: ${reason}`
    );
    m2KnowledgeIndexService.indexItem(item);

    return { success: true, item };
  }

  /**
   * Update trust status across canonical 8 tiers
   */
  public updateTrustStatus(
    itemId: string,
    newStatus: AuthoritativeTrustStatus,
    reason: string,
    caller: KnowledgeCallerContext
  ): { success: boolean; item?: KnowledgeIndexEntry; error?: string } {
    const item = m2KnowledgeProvenanceAndAuditVault.getItem(itemId);
    if (!item) {
      return { success: false, error: `Knowledge item '${itemId}' not found.` };
    }

    const previousStatus = item.verificationStatus;
    item.verificationStatus = newStatus;
    m2KnowledgeProvenanceAndAuditVault.saveItem(
      item,
      caller.moduleId || caller.role,
      'UPDATE',
      `Trust status updated from ${previousStatus} to ${newStatus} by ${caller.role}: ${reason}`
    );
    m2KnowledgeIndexService.indexItem(item);

    return { success: true, item };
  }

  /**
   * Phase 5: Canonical 9-Category Evidence Classification
   */
  public classifyEvidence9Tier(params: {
    sourceType?: string;
    trustStatus?: KnowledgeVerificationStatus;
    evidenceCategoryHint?: EvidenceClassification9;
    corroboratingSourceCount?: number;
    publishedDate?: string;
    hasConflictingEvidence?: boolean;
    isInterpretation?: boolean;
  }): EvidenceClassification9 {
    if (params.hasConflictingEvidence) return 'CONFLICTING_EVIDENCE';
    if (params.sourceType === 'AI_GENERATED' || normalizeTrustStatus(params.trustStatus) === 'INFERRED') {
      return 'AI_GENERATED_INFERENCE';
    }
    if (params.evidenceCategoryHint) return params.evidenceCategoryHint;
    if (params.isInterpretation) return 'EXPERT_INTERPRETATION';

    const norm = normalizeTrustStatus(params.trustStatus);
    if (norm === 'CONFLICTING') return 'CONFLICTING_EVIDENCE';
    if (params.trustStatus && norm === 'UNVERIFIED' && (params.corroboratingSourceCount || 0) === 0) {
      return 'UNVERIFIED_CLAIMS';
    }
    if (norm === 'VERIFIED' || norm === 'M2-DOCUMENTED') {
      return 'VERIFIED_OFFICIAL_INFORMATION';
    }
    if (params.publishedDate) {
      const yrMatch = String(params.publishedDate).match(/\b(1[0-9]{3}|20[0-9]{2})\b/);
      if (yrMatch && parseInt(yrMatch[1], 10) < new Date().getUTCFullYear() - 5) {
        return 'HISTORICAL_INFORMATION';
      }
    }
    if ((params.corroboratingSourceCount || 0) >= 2) {
      return 'MULTIPLE_SOURCE_CORROBORATION';
    }
    if (norm === 'SOURCE-SUPPORTED') {
      return 'SINGLE_SOURCE_INFORMATION';
    }
    return 'UNVERIFIED_CLAIMS';
  }

  public isOpinionOrInterpretiveStatement(statement: string): boolean {
    const lower = (statement || '').toLowerCase();
    const opinionMarkers = [
      'should ',
      'might ',
      'may suggest',
      'arguably',
      'opinion',
      'critics say',
      'supporters argue',
      'interpretation',
      'scholars differ',
      'could potentially',
    ];
    return opinionMarkers.some((m) => lower.includes(m));
  }

  public evaluateEvidenceAcrossCitations(
    citations: ConnectorCitationRecord[],
    localItems: KnowledgeIndexEntry[]
  ): {
    classifiedClaims: ClassifiedEvidenceClaim[];
    contradictions: ContradictionPair[];
    unverifiableStatements: string[];
  } {
    const classifiedClaims: ClassifiedEvidenceClaim[] = [];
    const contradictions: ContradictionPair[] = [];
    const unverifiableStatements: string[] = [];

    // 1. Check for numeric/stance conflicts across retrieved sources
    const numericClaims: Array<{ value: number; citation: ConnectorCitationRecord }> = [];
    for (const c of citations) {
      const nums = (c.excerpt || '').match(/\b\d+(?:\.\d+)?\b/g);
      if (nums && nums.length > 0 && c.connectorId === 'world_bank') {
        numericClaims.push({ value: parseFloat(nums[nums.length - 1]), citation: c });
      }
    }

    const negStance = citations.filter((c) =>
      /\b(not effective|no benefit|contradict|inconclusive|refuted|disputed|against)\b/i.test(c.excerpt || '')
    );
    const posStance = citations.filter((c) =>
      /\b(effective|beneficial|confirmed|validated|recommended|approved|supports)\b/i.test(c.excerpt || '')
    );
    if (negStance.length > 0 && posStance.length > 0) {
      contradictions.push({
        topic: 'Primary Evidence Assessment',
        perspectiveA: `${posStance[0].title}: ${posStance[0].excerpt.slice(0, 140)}`,
        sourceA: posStance[0].connectorName,
        perspectiveB: `${negStance[0].title}: ${negStance[0].excerpt.slice(0, 140)}`,
        sourceB: negStance[0].connectorName,
        resolutionNote: 'Conflicting findings detected across sources; inspect primary study design, sample population, and publication dates.',
      });
    }

    // 2. Check conflicting local items
    const conflictingLocal = localItems.filter((item) => normalizeTrustStatus(item.verificationStatus) === 'CONFLICTING');
    for (const cl of conflictingLocal) {
      contradictions.push({
        topic: cl.title,
        perspectiveA: cl.abstract,
        sourceA: cl.provenance.sourceTitle,
        perspectiveB: 'Flagged as CONFLICTING in M2 Knowledge Vault',
        sourceB: 'M2KnowledgeVerificationGate',
        resolutionNote: 'Manual reconciliation required before treating this record as verified.',
      });
    }

    // 3. Build classified claim records
    const distinctConnectors = new Set(citations.map((c) => c.connectorId)).size;
    for (const cit of citations) {
      const isOpinion = this.isOpinionOrInterpretiveStatement(cit.excerpt);
      const hasConflict = contradictions.length > 0 && (posStance.includes(cit) || negStance.includes(cit));
      const category = this.classifyEvidence9Tier({
        evidenceCategoryHint: cit.evidenceCategory,
        corroboratingSourceCount: distinctConnectors,
        publishedDate: cit.publishedDate,
        hasConflictingEvidence: hasConflict,
        isInterpretation: isOpinion,
      });

      classifiedClaims.push({
        claimId: `CLAIM-${cit.citationId}`,
        statement: `${cit.title} — ${cit.excerpt || 'Verified reference record retrieved.'}`,
        category,
        isOpinionOrInterpretation: isOpinion,
        publishedDate: cit.publishedDate,
        citationIds: [cit.citationId],
        sourceUrls: [cit.url],
        notes:
          cit.freshnessStatus === 'POTENTIALLY_OUTDATED'
            ? 'Published >10 years ago; verify against current editions.'
            : cit.freshnessStatus === 'DATE_UNKNOWN'
            ? 'Publication date unavailable in upstream metadata.'
            : undefined,
      });
    }

    for (const item of localItems.slice(0, 4)) {
      const category = this.classifyEvidence9Tier({
        sourceType: item.sourceType,
        trustStatus: item.verificationStatus,
        evidenceCategoryHint: item.evidenceCategory9,
        corroboratingSourceCount: localItems.length + distinctConnectors,
        publishedDate: item.createdAt,
        hasConflictingEvidence: normalizeTrustStatus(item.verificationStatus) === 'CONFLICTING',
      });
      classifiedClaims.push({
        claimId: `CLAIM-${item.id}`,
        statement: `${item.title}: ${item.abstract}`,
        category,
        isOpinionOrInterpretation: category === 'EXPERT_INTERPRETATION' || category === 'AI_GENERATED_INFERENCE',
        publishedDate: item.createdAt.slice(0, 10),
        citationIds: [item.id],
        sourceUrls: [item.provenance.sourceUri],
      });
    }

    if (citations.length === 0 && localItems.length === 0) {
      unverifiableStatements.push('No live external or indexed local evidence records were retrieved for this query.');
    } else if (citations.length === 0) {
      unverifiableStatements.push('Live external sources returned no records; only local M2 Vault entries were available.');
    }

    return {
      classifiedClaims,
      contradictions,
      unverifiableStatements,
    };
  }
}

export const m2KnowledgeVerificationGate = new M2KnowledgeVerificationGate();
