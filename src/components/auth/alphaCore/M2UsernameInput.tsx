import React from 'react';
import { User, Mail, Check } from 'lucide-react';
import { AlphaCoreThemeTokens } from './authDesignTokens';

interface M2UsernameInputProps {
  tokens: AlphaCoreThemeTokens;
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  isValid?: boolean;
  isFocused?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  iconType?: 'user' | 'mail';
  inputType?: 'text' | 'email';
  autoComplete?: string;
  disabled?: boolean;
  required?: boolean;
}

/**
 * M2UsernameInput
 * Styled pill input for username, email, or account recovery identifier.
 */
export const M2UsernameInput: React.FC<M2UsernameInputProps> = ({
  tokens,
  id = 'm2-auth-username',
  label = 'USERNAME',
  value,
  onChange,
  placeholder = 'm2-master or email',
  isValid = false,
  isFocused = false,
  onFocus,
  onBlur,
  iconType = 'user',
  inputType = 'text',
  autoComplete = 'username',
  disabled = false,
  required = true,
}) => {
  const Icon = iconType === 'mail' ? Mail : User;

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
        <Icon className={`w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 ${tokens.inputIconClass}`} aria-hidden="true" />
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required={required}
          disabled={disabled}
          className={`flex-1 min-w-0 bg-transparent text-sm sm:text-[15px] font-medium focus:outline-none disabled:opacity-60 ${tokens.inputTextClass}`}
        />
        {isValid && (
          <span
            aria-label="Valid input"
            className={`w-5 h-5 sm:w-[22px] sm:h-[22px] rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${tokens.validBadgeClass}`}
          >
            <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" strokeWidth={3} aria-hidden="true" />
          </span>
        )}
      </div>
    </div>
  );
};
