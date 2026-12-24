import React from 'react';
import { User, UserPlus, RefreshCw } from 'lucide-react';
import { AuthMode } from '../../../types/authThemeTypes';
import { AlphaCoreThemeTokens } from './authDesignTokens';

interface M2AuthTabsProps {
  tokens: AlphaCoreThemeTokens;
  activeMode: AuthMode;
  onChangeMode: (mode: AuthMode) => void;
  disabled?: boolean;
}

const TAB_ITEMS: Array<{ mode: AuthMode; label: string; Icon: React.FC<{ className?: string }> }> = [
  { mode: 'SIGN_IN', label: 'Sign In', Icon: User },
  { mode: 'REGISTER', label: 'Register', Icon: UserPlus },
  { mode: 'RESET_PASSWORD', label: 'Reset', Icon: RefreshCw },
];

/**
 * M2AuthTabs
 * Segmented 3-tab selector (Sign In, Register, Reset) with icons, single-line labels,
 * accessible tablist semantics, and keyboard arrow navigation.
 */
export const M2AuthTabs: React.FC<M2AuthTabsProps> = ({
  tokens,
  activeMode,
  onChangeMode,
  disabled = false,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = TAB_ITEMS[(idx + 1) % TAB_ITEMS.length];
      onChangeMode(next.mode);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = TAB_ITEMS[(idx - 1 + TAB_ITEMS.length) % TAB_ITEMS.length];
      onChangeMode(prev.mode);
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Authentication mode"
      className={`inline-flex items-stretch rounded-2xl border p-0.5 sm:p-1 shrink-0 ${tokens.tabsRailClass}`}
    >
      {TAB_ITEMS.map(({ mode, label, Icon }, idx) => {
        const isActive = activeMode === mode;
        const showDivider =
          !isActive &&
          idx < TAB_ITEMS.length - 1 &&
          activeMode !== TAB_ITEMS[idx + 1].mode;

        return (
          <React.Fragment key={mode}>
            <button
              type="button"
              role="tab"
              id={`auth-tab-${mode.toLowerCase()}`}
              aria-selected={isActive}
              aria-controls="m2-auth-form-panel"
              tabIndex={isActive ? 0 : -1}
              disabled={disabled}
              onClick={() => onChangeMode(mode)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`relative flex flex-col items-center justify-center gap-0.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.01em] whitespace-nowrap transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:opacity-60 ${
                isActive ? tokens.tabActiveClass : tokens.tabInactiveClass
              }`}
            >
              <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>{label}</span>
            </button>
            {showDivider && (
              <span
                aria-hidden="true"
                className={`w-[1px] self-center h-6 shrink-0 ${tokens.tabDividerClass}`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
