import React from 'react';
import { AlphaCoreThemeTokens } from './authDesignTokens';

interface M2AuthPanelProps {
  tokens: AlphaCoreThemeTokens;
  children: React.ReactNode;
  shakeKey?: number;
  shouldReduceMotion?: boolean;
}

/**
 * M2AuthPanel
 * Glassmorphic authentication card framing the greeting, tabs, feedback banner, and form.
 */
export const M2AuthPanel: React.FC<M2AuthPanelProps> = ({
  tokens,
  children,
  shakeKey = 0,
  shouldReduceMotion = false,
}) => {
  return (
    <div
      key={shakeKey > 0 ? `auth-panel-shake-${shakeKey}` : 'auth-panel-static'}
      data-testid="m2-auth-panel"
      className={`relative w-full rounded-[20px] sm:rounded-[26px] border backdrop-blur-xl px-3.5 py-3 sm:px-5 sm:py-3.5 overflow-hidden ${
        tokens.panelClass
      } ${shakeKey > 0 && !shouldReduceMotion ? 'm2-alpha-shake' : ''}`}
    >
      {/* Subtle top-edge ambient inner highlight */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-28 ${tokens.panelTopGlowClass}`}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
};
