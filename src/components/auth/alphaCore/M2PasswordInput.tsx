import React from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { AlphaCoreThemeTokens } from './authDesignTokens';

interface M2PasswordInputProps {
  tokens: AlphaCoreThemeTokens;
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  showPassword: boolean;
  onToggleShowPassword: () => void;
  placeholder?: string;
  isFocused?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  autoComplete?: string;
  disabled?: boolean;
  required?: boolean;
}

/**
 * M2PasswordInput
 * Styled pill password field with accessible visibility toggle.
 */
export const M2PasswordInput: React.FC<M2PasswordInputProps> = ({
  tokens,
  id = 'm2-auth-password',
  label = 'PASSWORD',
  value,
  onChange,
  showPassword,
  onToggleShowPassword,
  placeholder = '••••••••',
  isFocused = false,
  onFocus,
  onBlur,
  autoComplete = 'current-password',
  disabled = false,
  required = true,
}) => {
  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className={`block text-[10px] font-bold tracking-[0.08em] uppercase pl-1 ${tokens.inputLabelClass}`}
      >
        {label}
      </label>
      <div
        className={`flex items-center gap-2.5 h-10 sm:h-11 px-3.5 rounded-full border transition-all duration-200 ${
          tokens.inputWrapClass
        } ${isFocused ? tokens.inputWrapFocusClass : ''}`}
      >
        <Lock className={`w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 ${tokens.inputIconClass}`} aria-hidden="true" />
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          className={`flex-1 min-w-0 bg-transparent text-sm sm:text-[15px] font-medium tracking-wider focus:outline-none disabled:opacity-60 ${tokens.inputTextClass}`}
        />
        <button
          type="button"
          onClick={onToggleShowPassword}
          disabled={disabled}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
          className={`p-1 rounded-full transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:opacity-50 ${tokens.eyeButtonClass}`}
        >
          {showPassword ? (
            <EyeOff className="w-4 h-4 sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4 sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
};
