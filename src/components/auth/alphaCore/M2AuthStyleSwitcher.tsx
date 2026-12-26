import React, { useEffect, useRef, useState } from 'react';
import { Check, Globe, Palette, Sparkles } from 'lucide-react';
import { AuthThemeId } from '../../../types/authThemeTypes';
import { AlphaCoreThemeTokens } from './authDesignTokens';

interface M2AuthStyleSwitcherProps {
  tokens: AlphaCoreThemeTokens;
  currentThemeId: AuthThemeId;
  onSelectTheme: (themeId: AuthThemeId) => void;
  disabled?: boolean;
}

interface SwitcherOption {
  id: AuthThemeId;
  label: string;
  subtitle: string;
  swatchClass: string;
  dotColor: string;
  icon: React.FC<{ className?: string }>;
}

const DUAL_STYLE_OPTIONS: SwitcherOption[] = [
  {
    id: 'THEME_PURPLE_NEXUS',
    label: 'M2 Purple Nexus',
    subtitle: 'Deep navy · Violet neon orbit',
    swatchClass:
      'bg-[linear-gradient(135deg,#070316_0%,#2e1065_55%,#6d28d9_100%)] border-[#a855f7]/60',
    dotColor: '#c084fc',
    icon: Sparkles,
  },
  {
    id: 'THEME_BLUE_GALAXY',
    label: 'M2 Blue Galaxy',
    subtitle: 'Midnight navy · Digital Earth',
    swatchClass:
      'bg-[linear-gradient(135deg,#020617_0%,#1e3a8a_55%,#0891b2_100%)] border-[#38bdf8]/60',
    dotColor: '#22d3ee',
    icon: Globe,
  },
];

/**
 * M2AuthStyleSwitcher
 * Compact, accessible, keyboard-operable Style Switcher control rendered on
 * the authentication page. Updates the visual style instantaneously without
 * reloading or affecting any authentication logic or user roles.
 */
export const M2AuthStyleSwitcher: React.FC<M2AuthStyleSwitcherProps> = ({
  tokens,
  currentThemeId,
  onSelectTheme,
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleChoose = (themeId: AuthThemeId) => {
    onSelectTheme(themeId);
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <div ref={rootRef} className="relative z-40">
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="m2-auth-style-menu"
        data-testid="m2-auth-style-switcher-btn"
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 disabled:opacity-50 ${tokens.biometricButtonClass}`}
      >
        <Palette className={`w-3.5 h-3.5 shrink-0 ${tokens.inputIconClass}`} aria-hidden="true" />
        <span>Style</span>
      </button>

      {open && (
        <div
          id="m2-auth-style-menu"
          role="menu"
          aria-label="Authentication visual styles"
          data-testid="m2-auth-style-panel"
          className={`absolute right-0 mt-2 w-[248px] rounded-xl border p-2 backdrop-blur-xl shadow-2xl ${tokens.panelClass}`}
        >
          <div className={`px-2 py-1 text-[10px] font-semibold tracking-wide ${tokens.subHeadingClass}`}>
            Select Authentication Style
          </div>

          <div className="mt-1 space-y-1.5">
            {DUAL_STYLE_OPTIONS.map((opt) => {
              const isActive = currentThemeId === opt.id;
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isActive}
                  data-testid={`m2-auth-style-option-${opt.id}`}
                  onClick={() => handleChoose(opt.id)}
                  className={`w-full min-h-[52px] flex items-center gap-2.5 p-2 rounded-lg border text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                    isActive
                      ? 'bg-white/12 border-white/45'
                      : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.08] hover:border-white/25'
                  }`}
                >
                  {/* Miniature visual preview swatch */}
                  <div
                    aria-hidden="true"
                    className={`w-11 h-9 rounded-md border shrink-0 relative overflow-hidden flex items-center justify-center ${opt.swatchClass}`}
                  >
                    <Icon className="w-4 h-4 text-white/90" />
                    <span
                      className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: opt.dotColor }}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-white leading-tight truncate">
                      {opt.label}
                    </div>
                    <div className={`text-[10px] leading-tight truncate mt-0.5 ${tokens.subHeadingClass}`}>
                      {opt.subtitle}
                    </div>
                  </div>

                  {isActive && (
                    <span
                      aria-label="Active"
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${tokens.validBadgeClass}`}
                    >
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
