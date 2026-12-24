// src/hooks/useM2NeuralIntelligence.ts
/**
 * Standardized React hook for consuming M2 Neural Intelligence Engine (M2-NIE)
 * Allows any M2 module to request AI capabilities, establish module-aware context,
 * execute evaluation-gated learning, diagnose errors, apply safe self-repairs, and query knowledge.
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  m2NeuralIntelligenceEngine,
} from '../services/m2NeuralIntelligenceEngine';
import {
  M2AiRequestPayload,
  M2AiResponse,
  ModuleContext,
  NieTaskIntent,
  EvaluationResult,
  LearnRequest,
  ApprovedKnowledgeRecord,
  FailureEvent,
  DiagnosticReport,
  RepairPatch,
  KnowledgeQuery,
  KnowledgeQueryResult,
  M2NieTelemetrySummary,
} from '../types/m2NeuralIntelligenceTypes';

export interface UseM2NeuralIntelligenceOptions {
  moduleName?: string;
  featureKey?: string;
  defaultIntent?: NieTaskIntent;
  autoSubscribeTelemetry?: boolean;
}

export function useM2NeuralIntelligence(
  moduleId: string,
  options?: UseM2NeuralIntelligenceOptions
) {
  const [context, setContextState] = useState<ModuleContext>(() =>
    m2NeuralIntelligenceEngine.getContext(moduleId)
  );
  const [telemetry, setTelemetry] = useState<M2NieTelemetrySummary>(() =>
    m2NeuralIntelligenceEngine.getTelemetry()
  );
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [lastResponse, setLastResponse] = useState<M2AiResponse | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  // Initialize and update context on mount
  useEffect(() => {
    const updated = m2NeuralIntelligenceEngine.setContext(moduleId, {
      moduleName: options?.moduleName || moduleId,
      featureKey: options?.featureKey || 'DEFAULT_FEATURE',
    });
    setContextState(updated);

    const unsubscribe = m2NeuralIntelligenceEngine.subscribe((event, data) => {
      if (options?.autoSubscribeTelemetry !== false) {
        setTelemetry(m2NeuralIntelligenceEngine.getTelemetry());
      }
      if (event === 'CONTEXT_UPDATED' && data.moduleId === moduleId) {
        setContextState(data.context);
      }
    });

    return () => unsubscribe();
  }, [moduleId, options?.moduleName, options?.featureKey, options?.autoSubscribeTelemetry]);

  // Standardized AI Request
  const requestAi = useCallback(
    async (
      prompt: string,
      intent: NieTaskIntent = options?.defaultIntent || 'REASONING',
      inputData?: any,
      parameters?: M2AiRequestPayload['parameters']
    ): Promise<M2AiResponse> => {
      setIsProcessing(true);
      setLastError(null);

      try {
        const payload: M2AiRequestPayload = {
          requestId: `REQ-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          context,
          prompt,
          intent,
          inputData,
          parameters,
          timestamp: new Date().toISOString(),
        };

        const res = await m2NeuralIntelligenceEngine.aiRequest(payload);
        setLastResponse(res);
        setIsProcessing(false);
        return res;
      } catch (err: any) {
        setIsProcessing(false);
        const errorMsg = err.message || 'AI request execution error';
        setLastError(errorMsg);
        throw err;
      }
    },
    [context, options?.defaultIntent]
  );

  // Update Context
  const updateContext = useCallback(
    (patch: Partial<ModuleContext>) => {
      const updated = m2NeuralIntelligenceEngine.setContext(moduleId, patch);
      setContextState(updated);
      return updated;
    },
    [moduleId]
  );

  // Evaluate Before Learning
  const evaluateResult = useCallback(
    async (input: any, result: any, targetRequestId?: string): Promise<EvaluationResult> => {
      return await m2NeuralIntelligenceEngine.evaluate(input, result, targetRequestId, moduleId);
    },
    [moduleId]
  );

  // Learn Approved Knowledge
  const learnFromExperience = useCallback(
    async (
      input: any,
      result: any,
      evaluation: EvaluationResult,
      category: LearnRequest['category'] = 'SUCCESSFUL_SOLUTION',
      reusablePattern?: string
    ) => {
      return await m2NeuralIntelligenceEngine.learn({
        sourceModuleId: moduleId,
        taskKey: context.featureKey,
        input,
        result,
        evaluation,
        category,
        reusablePattern,
      });
    },
    [moduleId, context.featureKey]
  );

  // Error Diagnosis
  const diagnoseFailure = useCallback(
    async (
      errorType: FailureEvent['errorType'],
      errorMessage: string,
      triggerPayload?: any,
      severity: FailureEvent['severity'] = 'MEDIUM'
    ): Promise<DiagnosticReport> => {
      const failure: FailureEvent = {
        eventId: `FAIL-${Date.now()}`,
        moduleId,
        errorType,
        errorMessage,
        triggerPayload,
        severity,
        environment: context.environment,
        timestamp: new Date().toISOString(),
      };
      return await m2NeuralIntelligenceEngine.diagnose(failure);
    },
    [moduleId, context.environment]
  );

  // Propose, Sandbox Test, and Apply Repair
  const executeSafeRepair = useCallback(
    async (diagnosisId: string, previousState: Record<string, any> = {}) => {
      const patch = await m2NeuralIntelligenceEngine.proposeFix(diagnosisId);
      const verified = await m2NeuralIntelligenceEngine.verifyFix(patch.patchId);
      if (!verified.sandboxSuccess || !verified.regressionSuccess) {
        throw new Error(`Self-Repair verification failed in sandbox test for patch ${patch.patchId}`);
      }
      return await m2NeuralIntelligenceEngine.applyFix(patch.patchId, previousState);
    },
    []
  );

  // Rollback to Checkpoint
  const rollbackToCheckpoint = useCallback(async (checkpointId: string) => {
    return await m2NeuralIntelligenceEngine.rollback(checkpointId);
  }, []);

  // Query Knowledge Vault
  const searchKnowledge = useCallback(
    (queryText: string, category?: string, limit = 5): KnowledgeQueryResult => {
      return m2NeuralIntelligenceEngine.queryKnowledge({
        queryText,
        targetModuleId: moduleId,
        category,
        limit,
      });
    },
    [moduleId]
  );

  return {
    context,
    updateContext,
    requestAi,
    evaluateResult,
    learnFromExperience,
    diagnoseFailure,
    executeSafeRepair,
    rollbackToCheckpoint,
    searchKnowledge,
    isProcessing,
    lastResponse,
    lastError,
    telemetry,
    isOffline: telemetry.engineStatus === 'OFFLINE_AUTONOMOUS',
  };
}
