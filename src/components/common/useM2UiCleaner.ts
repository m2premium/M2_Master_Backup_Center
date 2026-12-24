// src/components/common/useM2UiCleaner.ts
// ============================================================================
// M2 MASTER — UNIVERSAL UI CLEANER REACT HOOK (CMD 7)
// Authoritative hook providing UI cleanliness governance and presentation state
// ============================================================================

import { useState, useEffect, useCallback, useMemo } from 'react';
import { m2VisibilityEngine } from '../../services/m2VisibilityEngine';
import {
  M2UiCleanlinessPolicy,
  M2UiCleanerProfile,
  M2ElementContext,
} from '../../types/m2VisibilityTypes';

export interface UseM2UiCleanerResult {
  policy: M2UiCleanlinessPolicy;
  activeProfile: M2UiCleanerProfile;
  isDiagnosticMode: boolean;
  shouldShowExecutionSteps: (context?: string | M2ElementContext) => boolean;
  shouldShowTechnicalMetadata: (context?: string | M2ElementContext) => boolean;
  shouldShowInternalLogs: (context?: string | M2ElementContext) => boolean;
  shouldShowCard: (cardId: string, isInternal?: boolean) => boolean;
  shouldShowSection: (sectionId: string, isInternal?: boolean) => boolean;
  formatUserStatus: (
    internalStatus: string,
    context?: string
  ) => { label: string; tone: 'normal' | 'progress' | 'success' | 'warning' | 'error' };
  getCleanProgress: (
    currentStep: number,
    totalSteps: number,
    stageName?: string
  ) => { percent: number; label: string };
  setProfile: (profile: M2UiCleanerProfile) => void;
  toggleDiagnosticMode: () => void;
}

export const useM2UiCleaner = (moduleId: string): UseM2UiCleanerResult => {
  const [policy, setPolicy] = useState<M2UiCleanlinessPolicy>(() =>
    m2VisibilityEngine.getUiCleanlinessPolicy()
  );

  useEffect(() => {
    const unsub = m2VisibilityEngine.subscribe((state) => {
      if (state.cleanlinessPolicy) {
        setPolicy({ ...state.cleanlinessPolicy });
      } else {
        setPolicy(m2VisibilityEngine.getUiCleanlinessPolicy());
      }
    });
    return unsub;
  }, []);

  const activeProfile = policy.activeProfile;
  const isDiagnosticMode = activeProfile !== 'CLEAN_NORMAL';

  const shouldShowExecutionSteps = useCallback(
    (context?: string | M2ElementContext): boolean => {
      return m2VisibilityEngine.shouldShowExecutionStep(context || 'GENERIC_STEP', moduleId);
    },
    [moduleId]
  );

  const shouldShowTechnicalMetadata = useCallback(
    (context?: string | M2ElementContext): boolean => {
      return m2VisibilityEngine.shouldShowTechnicalMetadata(context || 'GENERIC_METADATA', moduleId);
    },
    [moduleId]
  );

  const shouldShowInternalLogs = useCallback(
    (context?: string | M2ElementContext): boolean => {
      return m2VisibilityEngine.shouldShowInternalLogs(context || 'GENERIC_LOG', moduleId);
    },
    [moduleId]
  );

  const shouldShowCard = useCallback(
    (cardId: string, isInternal: boolean = false): boolean => {
      return m2VisibilityEngine.shouldShowCard(moduleId, cardId, isInternal);
    },
    [moduleId]
  );

  const shouldShowSection = useCallback(
    (sectionId: string, isInternal: boolean = false): boolean => {
      return m2VisibilityEngine.shouldShowSection(moduleId, sectionId, isInternal);
    },
    [moduleId]
  );

  const formatUserStatus = useCallback(
    (internalStatus: string, context?: string) => {
      return m2VisibilityEngine.formatUserStatus(internalStatus, context);
    },
    []
  );

  const getCleanProgress = useCallback(
    (currentStep: number, totalSteps: number, stageName?: string) => {
      return m2VisibilityEngine.getCleanProgress(currentStep, totalSteps, stageName);
    },
    []
  );

  const setProfile = useCallback((profile: M2UiCleanerProfile) => {
    m2VisibilityEngine.setUiCleanerProfile(profile);
  }, []);

  const toggleDiagnosticMode = useCallback(() => {
    const next = isDiagnosticMode ? 'CLEAN_NORMAL' : 'DIAGNOSTIC_ADVANCED';
    m2VisibilityEngine.setUiCleanerProfile(next);
  }, [isDiagnosticMode]);

  return useMemo(
    () => ({
      policy,
      activeProfile,
      isDiagnosticMode,
      shouldShowExecutionSteps,
      shouldShowTechnicalMetadata,
      shouldShowInternalLogs,
      shouldShowCard,
      shouldShowSection,
      formatUserStatus,
      getCleanProgress,
      setProfile,
      toggleDiagnosticMode,
    }),
    [
      policy,
      activeProfile,
      isDiagnosticMode,
      shouldShowExecutionSteps,
      shouldShowTechnicalMetadata,
      shouldShowInternalLogs,
      shouldShowCard,
      shouldShowSection,
      formatUserStatus,
      getCleanProgress,
      setProfile,
      toggleDiagnosticMode,
    ]
  );
};
