import React from 'react';
import { AlphaCoreThemeTokens } from './authDesignTokens';

interface M2AlphaCoreBadgeProps {
  tokens: AlphaCoreThemeTokens;
  label?: string;
}

/**
 * M2AlphaCoreBadge
 * Signature ALPHA CORE status pill positioned directly below the holographic platform.
 */
export const M2AlphaCoreBadge: React.FC<M2AlphaCoreBadgeProps> = ({
  tokens,
  label = 'ALPHA CORE',
}) => {
  return (
    <div
      data-testid="m2-alpha-core-badge"
      className={`relative shrink-0 z-30 -mt-2.5 inline-flex items-center justify-between gap-3.5 sm:gap-4 px-3.5 sm:px-4 py-1 rounded-full border backdrop-blur-md select-none ${tokens.badgeContainerClass}`}
    >
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className={`w-2.5 h-2.5 rounded-full shrink-0 ${tokens.badgeDotClass}`}
        />
        <span
          className={`text-[11px] sm:text-xs font-bold tracking-[0.14em] uppercase whitespace-nowrap ${tokens.badgeTextClass}`}
        >
          {label}
        </span>
      </div>

      <div aria-hidden="true" className="flex items-center gap-1.5">
        <span className={`w-1.5 h-1.5 rounded-full opacity-95 ${tokens.badgeDotClass}`} />
        <span className={`w-1.5 h-1.5 rounded-full opacity-65 ${tokens.badgeDotClass}`} />
        <span className={`w-1.5 h-1.5 rounded-full opacity-40 ${tokens.badgeDotClass}`} />
      </div>
    </div>
  );
};
