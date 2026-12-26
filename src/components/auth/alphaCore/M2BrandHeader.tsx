import React from 'react';
import { AlphaCoreThemeTokens } from './authDesignTokens';

interface M2BrandHeaderProps {
  tokens: AlphaCoreThemeTokens;
}

/**
 * M2BrandHeader
 * Original M2 orbital logo mark, M2 AI MASTER title, and concise tagline.
 * Preserves authentic M2 brand identity inside a clean vector SVG.
 */
export const M2BrandHeader: React.FC<M2BrandHeaderProps> = ({ tokens }) => {
  const gradId = `m2-orbit-grad-${tokens.id}`;
  const glintId = `m2-orbit-glint-${tokens.id}`;

  return (
    <header
      data-testid="m2-brand-header"
      className="w-full flex items-center justify-center gap-2.5 sm:gap-3.5 select-none"
    >
      {/* Original M2 Orbital Logo Mark */}
      <div className="relative w-11 h-9 sm:w-14 sm:h-11 shrink-0 flex items-center justify-center">
        <svg
          viewBox="0 0 92 76"
          role="img"
          aria-label="M2 Master Ecosystem Solutions Logo"
          className="w-full h-full drop-shadow-[0_0_12px_rgba(255,255,255,0.25)]"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={tokens.svg.secondary} />
              <stop offset="55%" stopColor="#ffffff" />
              <stop offset="100%" stopColor={tokens.svg.primary} />
            </linearGradient>
            <radialGradient id={glintId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Outer sweeping crescent orbit */}
          <path
            d="M20 55 C 12 40, 22 18, 49 12 C 67 8, 82 14, 80 28 C 79 38, 68 48, 52 55 C 34 62, 17 62, 18 51"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="4.2"
            strokeLinecap="round"
            opacity="0.95"
          />
          {/* Inner subtle arc */}
          <path
            d="M26 62 C 42 68, 66 60, 77 44"
            fill="none"
            stroke={tokens.svg.primary}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Top-left star glint */}
          <circle cx="24" cy="24" r="5" fill={`url(#${glintId})`} />
          <path d="M24 16 L24 32 M16 24 L32 24" stroke="#ffffff" strokeWidth="1" opacity="0.85" />

          {/* Bold italic M2 wordmark */}
          <text
            x="45"
            y="49"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="30"
            fontWeight="900"
            fontStyle="italic"
            fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
            letterSpacing="-1.5"
          >
            M2
          </text>
        </svg>
      </div>

      {/* Brand Wordmark & Subtitle */}
      <div className="flex flex-col items-start min-w-0">
        <h1 className="text-[0.95rem] sm:text-[1.15rem] leading-[1.08] font-black tracking-[0.025em]">
          <span className="text-white">M2 MASTER </span>
          <span className={tokens.brandTitleAccentClass}>ECOSYSTEM SOLUTIONS</span>
        </h1>
        <p className="mt-1 text-[8.5px] sm:text-[9.5px] font-semibold tracking-[0.16em] text-[#d4ebea]/90 whitespace-nowrap flex items-center gap-1 sm:gap-1.5">
          <span>AI</span>
          <span aria-hidden="true" className={tokens.brandSubtitleDotClass}>•</span>
          <span>APPS</span>
          <span aria-hidden="true" className={tokens.brandSubtitleDotClass}>•</span>
          <span>DATA</span>
          <span aria-hidden="true" className={tokens.brandSubtitleDotClass}>•</span>
          <span>PLATFORM</span>
        </p>
      </div>
    </header>
  );
};
