import React from 'react';
import { Fingerprint } from 'lucide-react';
import { AlphaCoreThemeTokens } from './authDesignTokens';

interface M2BiometricButtonProps {
  tokens: AlphaCoreThemeTokens;
  supported: boolean;
  onClick: () => void;
  disabled?: boolean;
}

/**
 * M2BiometricButton
 * Renders ONLY when a genuine WebAuthn platform authenticator is detected.
 * Never renders a fake biometric button on unsupported hosts.
 */
export const M2BiometricButton: React.FC<M2BiometricButtonProps> = ({
  tokens,
  supported,
  onClick,
  disabled = false,
}) => {
  if (!supported) {
    return null;
  }

  return (
    <button
      type="button"
      data-testid="m2-biometric-button"
      onClick={onClick}
      disabled={disabled}
      aria-label="Verify with Biometric Pass"
      className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 h-8 sm:h-9 rounded-full border text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:opacity-55 ${tokens.biometricButtonClass}`}
    >
      <Fingerprint className={`w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 ${tokens.biometricIconClass}`} aria-hidden="true" />
      <span>Biometric Pass</span>
    </button>
  );
};
