// src/components/splash/M2ExecutiveLoadingView.tsx
// Shared Royal Blue & Cyan executive loading screen for full-app refresh
// and pre-boot session verification, visually aligned with the flagship
// M2 Master Ecosystem Solutions splash screen.

import React, { useId } from 'react';
import splashBgPortrait from '../../assets/images/m2_splash_bg_portrait_1798313108538.jpg';
import splashBgDesktop from '../../assets/images/m2_splash_bg_desktop_1798313109063.jpg';

interface M2ExecutiveLoadingViewProps {
  id: string;
  ariaLabel: string;
  statusText: string;
  subtitle?: string;
}

export const M2ExecutiveLoadingView: React.FC<M2ExecutiveLoadingViewProps> = ({
  id,
  ariaLabel,
  statusText,
  subtitle,
}) => {
  const uid = useId().replace(/:/g, '');
  const swoopGradId = `m2-load-swoop-${uid}`;
  const swoopHighlightId = `m2-load-swoop-hi-${uid}`;

  return (
    <div
      id={id}
      className="h-[100dvh] w-screen bg-[#030d24] text-white flex flex-col items-center justify-end px-6 pb-[max(2.75rem,env(safe-area-inset-bottom,0px))] sm:pb-14 select-none relative overflow-hidden"
      role="status"
      aria-live="polite"
      aria-label={ariaLabel}
    >
      {/* Full-bleed executive portrait / desktop backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-[#030d24]">
        <picture className="block w-full h-full">
          <source media="(min-width: 768px) and (orientation: landscape)" srcSet={splashBgDesktop} />
          <img
            src={splashBgPortrait}
            alt=""
            className="w-full h-full object-cover object-[50%_18%] md:object-[50%_20%]"
            draggable={false}
          />
        </picture>
        <div
          className="absolute inset-0"
          style={{
            background: [
              'linear-gradient(180deg, rgba(3,13,36,0.04) 0%, rgba(3,13,36,0.12) 34%, rgba(4,16,44,0.72) 58%, rgba(4,15,42,0.9) 78%, rgba(3,12,34,0.97) 100%)',
              'radial-gradient(ellipse 68% 42% at 50% 62%, rgba(29,78,216,0.22) 0%, transparent 72%)',
            ].join(', '),
          }}
        />
      </div>

      {/* Centered executive icon, brand title, wave swoop, and loading bar */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-[760px] w-full">
        <div
          className="relative w-[80px] h-[80px] sm:w-[92px] sm:h-[92px] rounded-[24px] sm:rounded-[26px] flex items-center justify-center mb-4 sm:mb-5"
          style={{
            backgroundImage: 'linear-gradient(155deg, #2563eb 0%, #1d4ed8 48%, #0f2d7a 100%)',
            border: '1.5px solid rgba(147, 197, 253, 0.72)',
            boxShadow:
              '0 18px 46px -8px rgba(37, 99, 235, 0.85), 0 0 28px rgba(56, 189, 248, 0.32), inset 0 2px 10px rgba(255, 255, 255, 0.28)',
          }}
        >
          <div className="flex flex-col items-center justify-center leading-none" aria-hidden="true">
            <svg
              viewBox="0 0 40 28"
              className="w-8 h-6 sm:w-9 sm:h-[26px] text-white drop-shadow-sm"
              fill="none"
            >
              <path
                d="M5 4v19a1 1 0 0 0 1 1h29"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x="10.5" y="13.5" width="3.8" height="7" rx="1.2" fill="currentColor" />
              <rect x="17.5" y="9" width="3.8" height="11.5" rx="1.2" fill="currentColor" />
              <rect x="24.5" y="5.5" width="3.8" height="15" rx="1.2" fill="currentColor" />
              <rect x="31.2" y="11" width="3.6" height="9.5" rx="1.2" fill="currentColor" opacity="0.92" />
            </svg>
            <span className="mt-0.5 text-[22px] sm:text-[26px] font-extrabold tracking-tight text-white">
              M2
            </span>
          </div>
        </div>

        <h1 className="flex flex-col items-center tracking-[-0.025em] leading-[1.08] drop-shadow-[0_4px_20px_rgba(2,10,30,0.85)]">
          <span className="text-[26px] sm:text-[36px] font-bold text-white">Welcome to</span>
          <span
            className="mt-0.5 text-[25px] sm:text-[38px] lg:text-[44px] font-extrabold text-transparent bg-clip-text"
            style={{
              backgroundImage: 'linear-gradient(90deg, #22d3ee 0%, #38bdf8 52%, #00e5ff 100%)',
              filter: 'drop-shadow(0 0 18px rgba(34, 211, 238, 0.35))',
            }}
          >
            M2 Master Ecosystem Solutions
          </span>
        </h1>

        <svg
          aria-hidden="true"
          viewBox="0 0 420 26"
          className="mt-2.5 w-[230px] sm:w-[320px] h-[18px] sm:h-[20px] overflow-visible"
          fill="none"
        >
          <defs>
            <linearGradient id={swoopGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
              <stop offset="22%" stopColor="#00d4ff" stopOpacity="0.85" />
              <stop offset="52%" stopColor="#38bdf8" stopOpacity="1" />
              <stop offset="82%" stopColor="#2563eb" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={swoopHighlightId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
              <stop offset="35%" stopColor="#e0f2fe" stopOpacity="0.95" />
              <stop offset="68%" stopColor="#38bdf8" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M12 16 C 110 26, 200 2, 300 7 C 350 9.5, 388 15, 408 18 C 360 11, 308 10, 224 14 C 148 18, 76 23, 12 16 Z"
            fill={`url(#${swoopGradId})`}
          />
          <path
            d="M36 16 C 122 23, 202 5, 296 9 C 344 11, 378 14, 396 16"
            stroke={`url(#${swoopHighlightId})`}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>

        {/* Loading bar */}
        <div
          aria-hidden="true"
          className="mt-6 w-[240px] sm:w-[320px] h-[5px] rounded-full bg-slate-200/55 overflow-hidden"
        >
          <div
            className="m2-splash-progress h-full w-full origin-left rounded-full"
            style={{
              backgroundImage: 'linear-gradient(90deg, #00e5ff 0%, #0ea5e9 52%, #2563eb 100%)',
              boxShadow: '0 0 14px rgba(0, 212, 255, 0.75)',
            }}
          />
        </div>

        <p className="mt-4 text-xs sm:text-sm font-medium text-sky-100/90 tracking-wide">
          {statusText}
        </p>
        {subtitle && (
          <p className="mt-1 text-[11px] sm:text-xs text-sky-200/70">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

export default M2ExecutiveLoadingView;
