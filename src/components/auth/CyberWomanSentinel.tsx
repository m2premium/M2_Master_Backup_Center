// src/components/auth/CyberWomanSentinel.tsx
// ============================================================================
// M2 MASTER AUTHENTICATION — M2-ALPHA GLASS HOLOGRAPHIC AI SENTINEL
// Authoritative Login Page Avatar Integration
//
// Reuses the authoritative M2AlphaHolographicAvatar component directly.
// Displays the photorealistic holographic female AI avatar with blue luminous hair,
// transparent glass armor, cyan-blue highlights, and reactive authentication telemetry.
// ============================================================================

import React, { useMemo } from 'react';
import { M2AlphaHolographicAvatar } from '../alpha/M2AlphaHolographicAvatar';

export interface CyberWomanSentinelProps {
  focusedField: string | null;
  showPassword: boolean;
  shouldReduceMotion: boolean;
  themeAccent?: 'teal' | 'cyan' | 'amber';
  isSubmitting?: boolean;
  isSuccessExit?: boolean;
  successStatus?: string | null;
  errorMessage?: string | null;
  onAvatarClick?: () => void;
}

export const CyberWomanSentinel: React.FC<CyberWomanSentinelProps> = ({
  focusedField,
  showPassword,
  shouldReduceMotion = false,
  themeAccent = 'teal',
  isSubmitting = false,
  isSuccessExit = false,
  successStatus = null,
  errorMessage = null,
  onAvatarClick,
}) => {
  const isPasswordPrivate = focusedField === 'password' && !showPassword;
  const isSpeaking = isSuccessExit || Boolean(successStatus);
  const isListening = (Boolean(focusedField) && !isPasswordPrivate) || (focusedField === 'password' && showPassword);
  const isThinking = isSubmitting;

  const statusLabel = useMemo(() => {
    if (isSuccessExit || successStatus) return 'ALPHA AI • ACCESS GRANTED';
    if (isSubmitting) return 'ALPHA AI • NEURAL COMPUTATION';
    if (errorMessage) return 'ALPHA AI • AUTH FAILED';
    if (isPasswordPrivate) return 'ALPHA AI • PRIVACY GUARD';
    if (focusedField === 'username' || focusedField === 'email') return 'ALPHA AI • IDENTITY SCAN';
    if (focusedField === 'mfa') return 'ALPHA AI • MFA VALIDATION';
    return 'M2-ALPHA';
  }, [isSuccessExit, successStatus, isSubmitting, errorMessage, isPasswordPrivate, focusedField]);

  return (
    <div className="relative flex flex-col items-center select-none mt-auto">
      <M2AlphaHolographicAvatar
        mode="login"
        isSpeaking={isSpeaking}
        isListening={isListening}
        isThinking={isThinking}
        isPasswordPrivate={isPasswordPrivate}
        shouldReduceMotion={shouldReduceMotion}
        themeAccent={themeAccent}
        statusLabel={statusLabel}
        showPlatform={false}
        showStatusBadge={false}
        flushBottom={true}
        onClick={onAvatarClick}
      />
    </div>
  );
};
