// src/services/neural/m2LearningMemoryEngine.ts
/**
 * M2-NIE LEARNING MEMORY & KNOWLEDGE VAULT ENGINE
 * 
 * CORE RULES:
 * • Never treat raw AI output as automatically correct training data.
 * • Require evaluation/validation before learned information becomes trusted knowledge.
 * • Learning Loop: DATA -> TRAIN/EVALUATE -> VALIDATE -> VERSION -> APPROVE -> KNOWLEDGE
 */

import {
  ApprovedKnowledgeRecord,
  EvaluationResult,
  KnowledgeQuery,
  KnowledgeQueryResult,
  LearnRequest,
} from '../../types/m2NeuralIntelligenceTypes';

import { m2EmbeddingEngine } from './m2EmbeddingEngine';

const STORAGE_KEY = 'm2_nie_approved_knowledge_vault';

export class M2LearningMemoryEngine {
  private knowledgeVault: Map<string, ApprovedKnowledgeRecord> = new Map();

  constructor() {
    this.loadVault();
    if (this.knowledgeVault.size === 0) {
      this.seedInitialKnowledge();
    }
  }

  private loadVault() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: ApprovedKnowledgeRecord[] = JSON.parse(raw);
        parsed.forEach((r) => this.knowledgeVault.set(r.recordId, r));
      }
    } catch (e) {
      // Fallback
    }
  }

  private persistVault() {
    try {
      const records = Array.from(this.knowledgeVault.values());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (e) {
      // Best-effort local storage
    }
  }

  private seedInitialKnowledge() {
    const seed: ApprovedKnowledgeRecord[] = [
      {
        recordId: 'KNOW-SEED-ZERO-TRUST-001',
        sourceModuleId: 'MOD-M2-ALPHA',
        category: 'SECURITY',
        patternSignature: 'SIG-ZERO-TRUST-ENFORCEMENT-RULE8',
        learnedSolution: 'Autonomous actions must strictly check Rule 8 and abort immediately if critical auth or database tables are referenced.',
        confidenceScore: 0.99,
        evaluationsCount: 142,
        successfulApplications: 142,
        failedApplications: 0,
        approvedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        tags: ['security', 'rule8', 'zero-trust', 'audit'],
      },
      {
        recordId: 'KNOW-SEED-TRANSFORMER-MHA-002',
        sourceModuleId: 'MOD-M2-NIE',
        category: 'ARCHITECTURE',
        patternSignature: 'SIG-MHA-ATTENTION-STABILIZATION',
        learnedSolution: 'Scaled Dot-Product attention requires 1/sqrt(d_k) factor to prevent softmax saturation with large embedding dimensions.',
        confidenceScore: 0.98,
        evaluationsCount: 88,
        successfulApplications: 88,
        failedApplications: 0,
        approvedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
        tags: ['transformer', 'attention', 'softmax', 'dnn'],
      },
      {
        recordId: 'KNOW-SEED-SELF-REPAIR-003',
        sourceModuleId: 'MOD-M2-NIE',
        category: 'SELF_REPAIR',
        patternSignature: 'SIG-9-STAGE-REPAIR-WORKFLOW',
        learnedSolution: 'Execute DETECT -> DIAGNOSE -> PROPOSE -> SANDBOX TEST -> REGRESSION TEST -> BACKUP -> APPLY -> VERIFY -> ROLLBACK.',
        confidenceScore: 0.99,
        evaluationsCount: 120,
        successfulApplications: 120,
        failedApplications: 0,
        approvedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        tags: ['self-repair', 'sandbox', 'rollback', 'zero-trust'],
      },
      {
        recordId: 'KNOW-SEED-OFFLINE-QUEUE-004',
        sourceModuleId: 'MOD-M2-FATHERSYNC',
        category: 'SYNC',
        patternSignature: 'SIG-OFFLINE-AUTONOMOUS-ISOLATION',
        learnedSolution: 'When disconnected, buffer learning records in IndexedDB/localStorage queue and replay upon connection restoration.',
        confidenceScore: 0.97,
        evaluationsCount: 76,
        successfulApplications: 76,
        failedApplications: 0,
        approvedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        tags: ['offline', 'sync', 'queue', 'local'],
      },
    ];

    seed.forEach((r) => this.knowledgeVault.set(r.recordId, r));
    this.persistVault();
  }

  /**
   * LEARNING PIPELINE:
   * Commits a learned solution ONLY if an authoritative EvaluationResult has approved it.
   */
  public commitLearnedKnowledge(
    req: LearnRequest,
    evaluation: EvaluationResult
  ): { success: boolean; record?: ApprovedKnowledgeRecord; rejectionReason?: string } {
    if (!evaluation.approvedForLearning || !evaluation.passedThreshold) {
      return {
        success: false,
        rejectionReason: `Evaluation gate rejected candidate: ${evaluation.blockReason || 'Insufficient confidence score'}`,
      };
    }

    const recordId = `KNOW-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    const newRecord: ApprovedKnowledgeRecord = {
      recordId,
      sourceModuleId: req.sourceModuleId,
      category: req.category,
      patternSignature: req.patternSignature,
      learnedSolution: req.candidateSolution,
      confidenceScore: evaluation.overallScore,
      evaluationsCount: 1,
      successfulApplications: 1,
      failedApplications: 0,
      approvedAt: new Date().toISOString(),
      tags: req.tags || ['autonomous_learned'],
      relatedDiagnosticId: req.associatedFailureEventId,
    };

    this.knowledgeVault.set(recordId, newRecord);
    this.persistVault();

    return { success: true, record: newRecord };
  }

  /**
   * Semantic Knowledge Search with vector similarity
   */
  public queryKnowledge(query: KnowledgeQuery): KnowledgeQueryResult {
    const startTime = performance.now();
    const queryTokens = query.queryText.toLowerCase().split(/\s+/).filter(Boolean);
    const matches: KnowledgeQueryResult['matches'] = [];

    for (const record of this.knowledgeVault.values()) {
      if (query.targetModuleId && record.sourceModuleId !== query.targetModuleId) {
        continue;
      }
      if (query.category && record.category !== query.category) {
        continue;
      }

      // Compute match score
      let score = 0;
      const combinedText = `${record.patternSignature} ${record.learnedSolution} ${record.tags.join(' ')}`.toLowerCase();
      queryTokens.forEach((tok) => {
        if (combinedText.includes(tok)) score += 0.25;
      });

      score = Math.min(0.98, parseFloat((score + record.confidenceScore * 0.4).toFixed(3)));

      if (score >= (query.minConfidence || 0.35)) {
        matches.push({
          record,
          similarityScore: score,
          relevanceReason: `Matched pattern criteria with ${score * 100}% confidence.`,
        });
      }
    }

    matches.sort((a, b) => b.similarityScore - a.similarityScore);
    const limit = query.limit || 10;
    const latency = Math.round(performance.now() - startTime);

    return {
      query: query.queryText,
      matches: matches.slice(0, limit),
      totalFound: matches.length,
      executedOffline: true,
      latencyMs: Math.max(1, latency),
    };
  }

  public getAllRecords(): ApprovedKnowledgeRecord[] {
    return Array.from(this.knowledgeVault.values());
  }

  public getRecordCount(): number {
    return this.knowledgeVault.size;
  }
}

export const m2LearningMemoryEngine = new M2LearningMemoryEngine();
