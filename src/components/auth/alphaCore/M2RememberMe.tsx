import React from 'react';
import { Check } from 'lucide-react';
import { AlphaCoreThemeTokens } from './authDesignTokens';

interface M2RememberMeProps {
  tokens: AlphaCoreThemeTokens;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

/**
 * M2RememberMe
 * Accessible styled checkbox storing only non-sensitive username preference.
 * Never persists passwords or auth tokens in localStorage.
 */
export const M2RememberMe: React.FC<M2RememberMeProps> = ({
  tokens,
  checked,
  onChange,
  disabled = false,
}) => {
  return (
    <label
      htmlFor="m2-auth-remember-me"
      className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap ${
        disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
      }`}
    >
      <input
        id="m2-auth-remember-me"
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only peer"
      />
      <span
        aria-hidden="true"
        className={`w-5 h-5 rounded-[6px] border flex items-center justify-center shrink-0 transition-all duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-white/70 ${
          checked ? tokens.checkboxCheckedClass : tokens.checkboxUncheckedClass
        }`}
      >
        <Check className="w-3.5 h-3.5" strokeWidth={3.5} />
      </span>
      <span className={`text-xs sm:text-[13px] font-semibold ${tokens.checkboxLabelClass}`}>
        Remember Me
      </span>
    </label>
  );
};
