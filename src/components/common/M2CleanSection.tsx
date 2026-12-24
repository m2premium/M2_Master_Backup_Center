// src/components/common/M2CleanSection.tsx
// ============================================================================
// M2 MASTER — UNIVERSAL CLEAN SECTION COMPONENT (CMD 7)
// Conditionally renders section or card content respecting UI Cleanliness Policy
// ============================================================================

import React from 'react';
import { useM2UiCleaner } from './useM2UiCleaner';

export interface M2CleanSectionProps {
  moduleId: string;
  sectionId?: string;
  cardId?: string;
  isInternal?: boolean;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const M2CleanSection: React.FC<M2CleanSectionProps> = ({
  moduleId,
  sectionId,
  cardId,
  isInternal = false,
  fallback = null,
  children,
}) => {
  const { shouldShowSection, shouldShowCard } = useM2UiCleaner(moduleId);

  if (sectionId && !shouldShowSection(sectionId, isInternal)) {
    return <>{fallback}</>;
  }

  if (cardId && !shouldShowCard(cardId, isInternal)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
