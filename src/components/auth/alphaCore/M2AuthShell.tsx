import React from 'react';
import { AlphaCoreThemeTokens } from './authDesignTokens';

interface M2AuthShellProps {
  tokens: AlphaCoreThemeTokens;
  header: React.ReactNode;
  stage: React.ReactNode;
  panel: React.ReactNode;
  styleSwitcher?: React.ReactNode;
  isSuccessExit?: boolean;
}

/**
 * M2AuthShell
 * Structural viewport shell for the approved ALPHA CORE authentication experience.
 * Provides edge-to-edge dark ambiance, beveled futuristic perimeter frame,
 * vertical scroll safety on small screens, and zero horizontal overflow.
 */
export const M2AuthShell: React.FC<M2AuthShellProps> = ({
  tokens,
  header,
  stage,
  panel,
  styleSwitcher,
  isSuccessExit = false,
}) => {
  return (
    <div
      data-testid="m2-auth-shell"
      data-auth-theme={tokens.id}
      className={`relative h-[100dvh] max-h-[100dvh] w-full overflow-hidden [@media(max-height:490px)]:overflow-y-auto flex flex-col items-center justify-center p-1.5 sm:p-3 transition-opacity duration-500 ${
        tokens.shellBgClass
      } ${isSuccessExit ? 'opacity-0 scale-[0.985] transition-all duration-300' : 'opacity-100'}`}
    >
      {/* Ambient architectural grid & subtle corridor glows (decorative) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.06] bg-[linear-gradient(to_right,rgba(255,255,255,0.22)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.22)_1px,transparent_1px)] bg-[size:48px_48px]"
      />

      {/* Centered Futuristic Portal Frame — scales cleanly to fill viewport without scrolling */}
      <main
        className={`relative z-10 w-full max-w-[460px] sm:max-w-[490px] h-full max-h-[840px] mx-auto flex flex-col rounded-[22px] sm:rounded-[30px] border overflow-hidden ${tokens.frameBorderClass} ${tokens.frameGlowClass} ${tokens.chamberBgClass}`}
      >
        {/* Top futuristic beveled contour line framing the brand header */}
        <div
          className={`relative shrink-0 w-full py-2 px-3 sm:py-2.5 sm:px-5 flex flex-col items-center justify-center border-b ${tokens.topNotchBorderClass} ${tokens.topNotchBgClass}`}
        >
          {/* Decorative side circuit trace accents */}
          <svg
            aria-hidden="true"
            viewBox="0 0 510 18"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -bottom-[1px] left-0 w-full h-[8px] sm:h-[10px] opacity-85"
          >
            <path
              d="M0 17 L64 17 L82 2 L428 2 L446 17 L510 17"
              fill="none"
              stroke={tokens.svg.primary}
              strokeWidth="1.2"
              strokeOpacity="0.6"
            />
          </svg>
          <div className="w-full flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0 flex items-center justify-center">{header}</div>
            {styleSwitcher && <div className="shrink-0">{styleSwitcher}</div>}
          </div>
        </div>

        {/* Central Holographic Avatar Stage — flex-1 min-h-0 auto-scales to remaining viewport height */}
        <section
          aria-label="M2 AI Master Alpha Core Avatar"
          className="relative flex-1 min-h-0 w-full flex flex-col items-center justify-end pt-1 pb-1.5 sm:pb-2 overflow-hidden"
        >
          {/* Subtle corridor depth lines */}
          <svg
            aria-hidden="true"
            viewBox="0 0 500 320"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
          >
            <path d="M0 40 L95 110 L95 290 L0 320" fill="none" stroke={tokens.svg.secondary} strokeWidth="1" strokeOpacity="0.35" />
            <path d="M500 40 L405 110 L405 290 L500 320" fill="none" stroke={tokens.svg.secondary} strokeWidth="1" strokeOpacity="0.35" />
            <path d="M0 245 L500 245" stroke={tokens.svg.secondary} strokeWidth="0.6" strokeOpacity="0.2" />
            <ellipse cx="250" cy="272" rx="220" ry="30" fill="none" stroke={tokens.svg.secondary} strokeWidth="0.8" strokeOpacity="0.22" />
          </svg>

          {stage}
        </section>

        {/* Bottom Glassmorphic Authentication Panel */}
        <div className="relative shrink-0 z-20 px-2 pb-2 sm:px-3 sm:pb-3">
          {panel}
        </div>
      </main>
    </div>
  );
};
