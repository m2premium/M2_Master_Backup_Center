import React from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { AlphaCoreThemeTokens } from './authDesignTokens';

interface M2PrimarySignInButtonProps {
  tokens: AlphaCoreThemeTokens;
  label: string;
  loadingLabel?: string;
  isLoading?: boolean;
  disabled?: boolean;
}

/**
 * M2PrimarySignInButton
 * Full-width luminous gradient primary CTA button matching the approved ALPHA CORE spec.
 */
export const M2PrimarySignInButton: React.FC<M2PrimarySignInButtonProps> = ({
  tokens,
  label,
  loadingLabel = 'VERIFYING...',
  isLoading = false,
  disabled = false,
}) => {
  return (
    <button
      type="submit"
      data-testid="m2-primary-auth-submit"
      disabled={disabled || isLoading}
      className={`w-full h-10 sm:h-11 rounded-full flex items-center justify-center gap-2 text-xs sm:text-sm font-extrabold tracking-[0.06em] uppercase whitespace-nowrap transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 disabled:opacity-65 disabled:cursor-not-allowed ${tokens.primaryButtonClass} ${tokens.primaryButtonShadowClass}`}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin shrink-0" aria-hidden="true" />
          <span>{loadingLabel}</span>
        </>
      ) : (
        <>
          <span>{label}</span>
          <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" strokeWidth={2.6} aria-hidden="true" />
        </>
      )}
    </button>
  );
};
