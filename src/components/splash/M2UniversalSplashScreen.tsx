// src/components/splash/M2UniversalSplashScreen.tsx
// Universal Welcome / Splash Screen Engine for M2 Master Ecosystem Solutions
// and every independent M2 child application.
//
// Parent Flagship Visual Architecture:
// - Full-bleed executive portrait/desktop backdrop (Royal Blue & Cyan) with
//   "M2 Master Ecosystem Solutions" cleanly branded on the background monitor
// - Soft royal-navy lower atmospheric scrim ensuring crisp text legibility
// - Rounded-square glowing royal-blue M2 analytics icon tile
// - Stacked "Welcome to" (white) + "M2 Master Ecosystem Solutions" (cyan glow)
// - Thin luminous cyan/blue silk wave swoop directly beneath the headline
// - Sleek cyan-to-blue horizontal loading progress bar + pill "Enter Portal →" CTA
// - Strict login isolation: onEnterPortal ONLY opens the host app's own Login Page

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Building2,
  Check,
  ChevronDown,
  FileBarChart2,
  Globe,
  GraduationCap,
  HeartPulse,
  Layers,
  Monitor,
  Music,
  ShieldCheck,
  StickyNote,
  TrendingUp,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import type {
  M2SplashAppProfile,
  M2SplashIconKey,
  M2UniversalSplashScreenProps,
} from '../../types/m2SplashTypes';
import {
  M2_ALL_SPLASH_PROFILES,
  M2_SPLASH_COMPANY_BRAND,
} from '../../data/m2SplashProfiles';
import splashBgPortrait from '../../assets/images/m2_splash_bg_portrait_1798313108538.jpg';
import splashBgDesktop from '../../assets/images/m2_splash_bg_desktop_1798313109063.jpg';

function renderSplashGlyph(iconKey: M2SplashIconKey, className: string) {
  switch (iconKey) {
    case 'wallet':
      return <Wallet className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'graduation-cap':
      return <GraduationCap className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'file-bar-chart':
      return <FileBarChart2 className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'brain':
      return <Brain className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'building':
      return <Building2 className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'monitor':
      return <Monitor className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'book-open':
      return <BookOpen className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'globe':
      return <Globe className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'heart-pulse':
      return <HeartPulse className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'music':
      return <Music className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'shield-check':
      return <ShieldCheck className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'trending-up':
      return <TrendingUp className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'wrench':
      return <Wrench className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'sticky-note':
      return <StickyNote className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'award':
      return <Award className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'layers':
    default:
      return <Layers className={className} strokeWidth={1.85} aria-hidden="true" />;
  }
}

/** Compact vector mark matching the executive rounded-square M2 bar-chart tile. */
function M2BarChartTileMark() {
  return (
    <div className="flex flex-col items-center justify-center leading-none select-none" aria-hidden="true">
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
      <span className="mt-0.5 text-[22px] sm:text-[26px] font-extrabold tracking-tight text-white drop-shadow-sm">
        M2
      </span>
    </div>
  );
}

export const M2UniversalSplashScreen: React.FC<M2UniversalSplashScreenProps> = ({
  profile,
  onEnterPortal,
  ctaLabelOverride,
  allowEcosystemPreview = false,
  previewProfiles,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const catalog = useMemo(
    () => (previewProfiles && previewProfiles.length > 0 ? previewProfiles : M2_ALL_SPLASH_PROFILES),
    [previewProfiles]
  );

  const [previewAppId, setPreviewAppId] = useState<string | null>(null);
  const [isSwitcherOpen, setIsSwitcherOpen] = useState<boolean>(false);
  const switcherRef = useRef<HTMLDivElement | null>(null);

  const activeProfile: M2SplashAppProfile = useMemo(() => {
    if (!allowEcosystemPreview || !previewAppId) return profile;
    return catalog.find((item) => item.appId === previewAppId) ?? profile;
  }, [allowEcosystemPreview, previewAppId, catalog, profile]);

  const isPreviewingOtherApp = activeProfile.appId !== profile.appId;
  const isParentHeroStyle = activeProfile.kind === 'PARENT';
  const { theme } = activeProfile;
  const welcomePrefix = activeProfile.welcomePrefix ?? 'Welcome to';
  const companyBrand = activeProfile.companyBrand ?? M2_SPLASH_COMPANY_BRAND;
  const ctaLabel = ctaLabelOverride ?? activeProfile.ctaLabel ?? 'Enter Portal';

  useEffect(() => {
    if (!isSwitcherOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(event.target as Node)) {
        setIsSwitcherOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSwitcherOpen]);

  const midRibbonGradId = `m2-splash-mid-${uid}`;
  const midRibbonSoftId = `m2-splash-mid-soft-${uid}`;
  const midCrestGradId = `m2-splash-crest-${uid}`;
  const bottomArcGradId = `m2-splash-arc-${uid}`;
  const bottomArcDeepId = `m2-splash-arc-deep-${uid}`;
  const bottomGlowId = `m2-splash-glow-${uid}`;
  const swoopGradId = `m2-splash-swoop-${uid}`;
  const swoopHighlightId = `m2-splash-swoop-hi-${uid}`;

  return (
    <section
      id="M2_UNIVERSAL_SPLASH"
      role="main"
      data-splash-app-id={activeProfile.appId}
      data-splash-slug={activeProfile.slug}
      data-splash-style={isParentHeroStyle ? 'executive-portrait-blue' : 'ecosystem-silk'}
      aria-label={`${welcomePrefix} ${activeProfile.name}`}
      className={`relative min-h-[100dvh] h-[100dvh] w-full overflow-hidden flex flex-col justify-between select-none text-white ${className}`}
      style={{
        backgroundColor: theme.bgBase,
        backgroundImage: isParentHeroStyle
          ? undefined
          : [
              `radial-gradient(ellipse 90% 52% at 50% 34%, ${theme.bgTopGlow} 0%, ${theme.bgBase} 68%)`,
              `radial-gradient(ellipse 105% 42% at 50% 100%, ${theme.bgBottomGlow} 0%, transparent 74%)`,
            ].join(', '),
      }}
    >
      {/* Background visual layer */}
      {isParentHeroStyle ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden bg-[#030d24]"
        >
          <picture className="block w-full h-full">
            <source media="(min-width: 768px) and (orientation: landscape)" srcSet={splashBgDesktop} />
            <img
              src={splashBgPortrait}
              alt=""
              className="w-full h-full object-cover object-[50%_18%] md:object-[50%_20%]"
              draggable={false}
            />
          </picture>
          {/* Subtle top vignette for header controls legibility */}
          <div
            className="absolute inset-x-0 top-0 h-24"
            style={{
              background:
                'linear-gradient(180deg, rgba(2,10,30,0.62) 0%, rgba(2,10,30,0.18) 60%, transparent 100%)',
            }}
          />
          {/* Smooth atmospheric royal-blue scrim over lower half so portrait stays vivid while overlay reads crisply */}
          <div
            className="absolute inset-0"
            style={{
              background: [
                'linear-gradient(180deg, rgba(3,13,36,0.02) 0%, rgba(3,13,36,0.08) 32%, rgba(4,16,44,0.66) 56%, rgba(4,15,42,0.88) 76%, rgba(3,12,34,0.96) 100%)',
                'radial-gradient(ellipse 68% 42% at 50% 62%, rgba(29,78,216,0.22) 0%, transparent 72%)',
              ].join(', '),
            }}
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* Soft center bloom positioned with flex so Tailwind v4 translate never collides */}
          <div className="absolute inset-x-0 top-[20%] bottom-[32%] flex items-center justify-center">
            <div
              className="m2-splash-aura w-[290px] h-[290px] sm:w-[390px] sm:h-[390px] rounded-full blur-3xl opacity-45"
              style={{
                background: `radial-gradient(circle, ${theme.glowPrimary} 0%, ${theme.glowSecondary}55 34%, transparent 70%)`,
              }}
            />
          </div>

          {/* Mid-field luminous silk wave ribbon sweeping horizontally behind icon tile */}
          <svg
            className="m2-splash-wave-mid absolute -left-[18%] w-[136%] top-[24%] sm:top-[22%] h-[280px] sm:h-[340px]"
            viewBox="0 0 1440 360"
            fill="none"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={midRibbonGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={theme.glowPrimary} stopOpacity="0" />
                <stop offset="18%" stopColor={theme.glowPrimary} stopOpacity="0.22" />
                <stop offset="48%" stopColor={theme.glowSecondary} stopOpacity="0.42" />
                <stop offset="76%" stopColor={theme.glowPrimary} stopOpacity="0.28" />
                <stop offset="100%" stopColor={theme.glowPrimary} stopOpacity="0" />
              </linearGradient>
              <linearGradient id={midRibbonSoftId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={theme.glowSecondary} stopOpacity="0" />
                <stop offset="25%" stopColor={theme.glowSecondary} stopOpacity="0.16" />
                <stop offset="55%" stopColor={theme.glowPrimary} stopOpacity="0.24" />
                <stop offset="82%" stopColor={theme.glowSecondary} stopOpacity="0.14" />
                <stop offset="100%" stopColor={theme.glowSecondary} stopOpacity="0" />
              </linearGradient>
              <linearGradient id={midCrestGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={theme.glowSecondary} stopOpacity="0" />
                <stop offset="22%" stopColor={theme.glowSecondary} stopOpacity="0.58" />
                <stop offset="50%" stopColor="#ffffff" stopOpacity="0.78" />
                <stop offset="78%" stopColor={theme.glowSecondary} stopOpacity="0.62" />
                <stop offset="100%" stopColor={theme.glowSecondary} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M-40 128 C 210 258, 490 256, 725 184 C 950 115, 1190 92, 1480 218 L 1480 296 C 1185 166, 945 168, 720 232 C 495 296, 215 304, -40 184 Z"
              fill={`url(#${midRibbonGradId})`}
            />
            <path
              d="M-40 176 C 245 278, 520 264, 755 198 C 980 135, 1210 130, 1480 266 L 1480 318 C 1205 186, 975 184, 750 242 C 520 302, 240 312, -40 220 Z"
              fill={`url(#${midRibbonSoftId})`}
            />
            <path
              d="M-40 126 C 210 256, 490 252, 725 182 C 950 112, 1190 88, 1480 216"
              stroke={`url(#${midCrestGradId})`}
              strokeWidth="2.8"
            />
            <path
              d="M-30 166 C 240 276, 515 268, 742 204 C 972 138, 1212 122, 1472 248"
              stroke={`url(#${midCrestGradId})`}
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
          </svg>

          {/* Bottom horizon wave arch sweeping behind progress bar & Enter Portal button */}
          <svg
            className="absolute bottom-0 -left-[16%] w-[132%] h-[210px] sm:h-[240px]"
            viewBox="0 0 1440 260"
            fill="none"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={bottomArcGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={theme.glowPrimary} stopOpacity="0.16" />
                <stop offset="30%" stopColor={theme.glowSecondary} stopOpacity="0.38" />
                <stop offset="68%" stopColor={theme.glowPrimary} stopOpacity="0.30" />
                <stop offset="100%" stopColor={theme.glowPrimary} stopOpacity="0.14" />
              </linearGradient>
              <linearGradient id={bottomArcDeepId} x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor={theme.glowPrimary} stopOpacity="0.28" />
                <stop offset="100%" stopColor={theme.bgBase} stopOpacity="0.88" />
              </linearGradient>
              <linearGradient id={bottomGlowId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={theme.glowSecondary} stopOpacity="0" />
                <stop offset="26%" stopColor={theme.glowSecondary} stopOpacity="0.72" />
                <stop offset="50%" stopColor="#ffffff" stopOpacity="0.58" />
                <stop offset="74%" stopColor={theme.glowPrimary} stopOpacity="0.72" />
                <stop offset="100%" stopColor={theme.glowSecondary} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M-40 164 C 210 26, 520 26, 780 128 C 1020 220, 1245 190, 1480 62 L 1480 260 L -40 260 Z"
              fill={`url(#${bottomArcGradId})`}
            />
            <path
              d="M-40 202 C 260 116, 620 108, 920 160 C 1160 200, 1340 164, 1480 106 L 1480 260 L -40 260 Z"
              fill={`url(#${bottomArcDeepId})`}
            />
            <path
              d="M-40 164 C 210 26, 520 26, 780 128 C 1020 220, 1245 190, 1480 62"
              stroke={`url(#${bottomGlowId})`}
              strokeWidth="2.4"
            />
            <path
              d="M-40 202 C 260 116, 620 108, 920 160 C 1160 200, 1340 164, 1480 106"
              stroke={`url(#${bottomGlowId})`}
              strokeWidth="1.5"
              strokeOpacity="0.68"
            />
          </svg>
        </div>
      )}

      {/* Minimal transparent top header — discreet Ecosystem App Preview switcher */}
      <header className="relative z-20 flex items-center justify-between px-5 sm:px-8 pt-4 sm:pt-5 bg-transparent">
        <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-sky-100/85 truncate pr-3 drop-shadow-sm">
          {isPreviewingOtherApp ? `Preview · ${activeProfile.category}` : companyBrand}
        </span>

        {allowEcosystemPreview && (
          <div ref={switcherRef} className="relative shrink-0">
            <button
              type="button"
              id="M2_SPLASH_PREVIEW_TRIGGER"
              onClick={() => setIsSwitcherOpen((open) => !open)}
              aria-expanded={isSwitcherOpen}
              aria-haspopup="listbox"
              aria-controls="M2_SPLASH_PREVIEW_PANEL"
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-xl text-xs font-medium text-white bg-[#06183f]/65 hover:bg-[#0a2661]/85 border border-sky-300/30 backdrop-blur-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 cursor-pointer"
            >
              <span>Preview Apps</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-sky-200 transition-transform duration-200 ${isSwitcherOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {isSwitcherOpen && (
              <div
                id="M2_SPLASH_PREVIEW_PANEL"
                role="listbox"
                aria-label="Preview M2 Ecosystem app welcome screens"
                className="absolute right-0 mt-2 w-[276px] sm:w-[308px] max-h-[62dvh] overflow-y-auto rounded-2xl bg-[#04102b]/95 border border-sky-300/20 backdrop-blur-xl shadow-2xl shadow-black/70 p-2"
              >
                <div className="flex items-center justify-between px-2.5 pt-1.5 pb-2 border-b border-white/10">
                  <div>
                    <p className="text-xs font-semibold text-white">M2 Splash Profiles</p>
                    <p className="text-[11px] text-slate-400">
                      Each app keeps its own separate login page.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsSwitcherOpen(false)}
                    aria-label="Close app preview menu"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="py-1.5 space-y-0.5">
                  {catalog.map((item) => {
                    const isSelected = item.appId === activeProfile.appId;
                    return (
                      <button
                        key={item.appId}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setPreviewAppId(item.appId === profile.appId ? null : item.appId);
                          setIsSwitcherOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer ${
                          isSelected
                            ? 'bg-sky-500/20 text-white'
                            : 'text-slate-300 hover:bg-white/8 hover:text-white'
                        }`}
                      >
                        <span
                          className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-white shadow-sm"
                          style={{
                            backgroundImage: `linear-gradient(145deg, ${item.theme.iconGradientFrom}, ${item.theme.iconGradientVia}, ${item.theme.iconGradientTo})`,
                          }}
                        >
                          {renderSplashGlyph(item.iconKey, 'w-4 h-4')}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold truncate">{item.name}</span>
                          <span className="block text-[11px] text-slate-400 truncate">
                            {item.category}
                          </span>
                        </span>
                        {isSelected && (
                          <Check
                            className="w-4 h-4 shrink-0"
                            style={{ color: item.theme.accentText }}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main foreground anchor — avoids HTML main tag so global styles never mask the background */}
      {isParentHeroStyle ? (
        <div className="relative z-10 flex-1 flex flex-col items-center justify-end px-6 pb-4 sm:pb-6 text-center bg-transparent">
          <div
            key={activeProfile.appId}
            className="m2-splash-enter flex flex-col items-center max-w-[760px] w-full"
          >
            {/* Glowing royal-blue rounded-square M2 analytics tile */}
            <div
              className="relative w-[82px] h-[82px] sm:w-[94px] sm:h-[94px] rounded-[24px] sm:rounded-[26px] flex items-center justify-center mb-4 sm:mb-5"
              style={{
                backgroundImage:
                  'linear-gradient(155deg, #2563eb 0%, #1d4ed8 48%, #0f2d7a 100%)',
                border: '1.5px solid rgba(147, 197, 253, 0.72)',
                boxShadow:
                  '0 18px 46px -8px rgba(37, 99, 235, 0.85), 0 0 28px rgba(56, 189, 248, 0.32), inset 0 2px 10px rgba(255, 255, 255, 0.28)',
              }}
            >
              <M2BarChartTileMark />
            </div>

            {/* Stacked Welcome headline matching the reference composition */}
            <h1 className="flex flex-col items-center tracking-[-0.025em] leading-[1.08] drop-shadow-[0_4px_20px_rgba(2,10,30,0.85)]">
              <span className="text-[28px] sm:text-[38px] lg:text-[42px] font-bold text-white">
                {welcomePrefix}
              </span>
              <span
                className="mt-0.5 text-[26px] sm:text-[40px] lg:text-[46px] font-extrabold text-transparent bg-clip-text"
                style={{
                  backgroundImage:
                    'linear-gradient(90deg, #22d3ee 0%, #38bdf8 52%, #00e5ff 100%)',
                  filter: 'drop-shadow(0 0 18px rgba(34, 211, 238, 0.35))',
                }}
              >
                {activeProfile.name}
              </span>
            </h1>

            {/* Crisp luminous cyan-blue curved wave swoop */}
            <svg
              aria-hidden="true"
              viewBox="0 0 420 26"
              className="mt-2.5 sm:mt-3 w-[240px] sm:w-[340px] h-[18px] sm:h-[22px] overflow-visible"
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
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center bg-transparent">
          <div
            key={activeProfile.appId}
            className="m2-splash-enter flex flex-col items-center max-w-[540px] w-full"
          >
            {/* Glowing rounded-square app icon tile */}
            <div
              className="relative w-[88px] h-[88px] sm:w-[98px] sm:h-[98px] rounded-[26px] sm:rounded-[28px] flex items-center justify-center mb-7"
              style={{
                backgroundImage: `linear-gradient(155deg, ${theme.iconGradientFrom} 0%, ${theme.iconGradientVia} 46%, ${theme.iconGradientTo} 100%)`,
                boxShadow: `0 20px 52px -6px ${theme.glowPrimary}cc, 0 0 0 1px rgba(255,255,255,0.34) inset, 0 3px 12px rgba(255,255,255,0.38) inset`,
              }}
            >
              {activeProfile.logoUrl ? (
                <img
                  src={activeProfile.logoUrl}
                  alt={`${activeProfile.name} logo`}
                  className="w-11 h-11 sm:w-12 sm:h-12 object-contain drop-shadow-sm"
                />
              ) : (
                renderSplashGlyph(
                  activeProfile.iconKey,
                  'w-10 h-10 sm:w-11 sm:h-11 text-white drop-shadow-sm'
                )
              )}
            </div>

            <h1
              className="text-[28px] sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.02em] leading-[1.16]"
              style={{ textWrap: 'balance' }}
            >
              <span className="text-white">{welcomePrefix} </span>
              <span style={{ color: theme.accentText }}>
                {activeProfile.name}
              </span>
            </h1>

            <p
              className="mt-4 text-[14.5px] sm:text-base leading-[1.6] text-slate-200/88 max-w-[40ch]"
              style={{ textWrap: 'balance' }}
            >
              {activeProfile.description}
            </p>
          </div>
        </div>
      )}

      {/* Bottom progress indicator & elevated "Enter Portal" action */}
      <footer className="relative z-10 flex flex-col items-center px-6 pt-3 pb-[max(2rem,env(safe-area-inset-bottom,0px))] sm:pb-9 gap-5 bg-transparent">
        <div
          aria-hidden="true"
          className={`rounded-full overflow-hidden ${
            isParentHeroStyle
              ? 'w-[240px] sm:w-[320px] h-[5px] bg-slate-200/55'
              : 'w-[216px] sm:w-[248px] h-[3.5px] bg-white/18'
          }`}
        >
          <div
            className="m2-splash-progress h-full w-full origin-left rounded-full"
            style={
              isParentHeroStyle
                ? {
                    backgroundImage:
                      'linear-gradient(90deg, #00e5ff 0%, #0ea5e9 52%, #2563eb 100%)',
                    boxShadow: '0 0 14px rgba(0, 212, 255, 0.75)',
                  }
                : {
                    backgroundColor: theme.progressColor,
                    boxShadow: `0 0 12px ${theme.glowPrimary}`,
                  }
            }
          />
        </div>

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            id="M2_SPLASH_ENTER_PORTAL"
            onClick={onEnterPortal}
            className={
              isParentHeroStyle
                ? 'inline-flex items-center justify-center gap-3 min-h-[50px] sm:min-h-[54px] px-10 sm:px-12 rounded-full text-[15px] sm:text-[16px] font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030d24] cursor-pointer'
                : 'min-h-[50px] px-11 rounded-2xl text-[15px] font-semibold text-white backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85 focus-visible:ring-offset-2 focus-visible:ring-offset-[#020b1e] cursor-pointer'
            }
            style={
              isParentHeroStyle
                ? {
                    backgroundImage:
                      'linear-gradient(90deg, #1d4ed8 0%, #2563eb 52%, #1d4ed8 100%)',
                    border: '1.5px solid #38bdf8',
                    boxShadow:
                      '0 0 28px -2px rgba(37, 99, 235, 0.85), 0 0 12px rgba(56, 189, 248, 0.45), 0 10px 24px -10px rgba(0, 0, 0, 0.85)',
                  }
                : {
                    backgroundColor: theme.buttonSurface,
                    border: `1.5px solid ${theme.buttonBorder}`,
                    boxShadow: `0 0 28px -4px ${theme.glowPrimary}bb, 0 10px 26px -10px rgba(0,0,0,0.8)`,
                  }
            }
          >
            <span>{ctaLabel}</span>
            {isParentHeroStyle && (
              <ArrowRight className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-white" strokeWidth={2.4} aria-hidden="true" />
            )}
          </button>

          {isPreviewingOtherApp && (
            <button
              type="button"
              onClick={() => setPreviewAppId(null)}
              className="text-xs text-slate-200/85 hover:text-white underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded cursor-pointer"
            >
              Return to {profile.name}
            </button>
          )}
        </div>
      </footer>
    </section>
  );
};

export default M2UniversalSplashScreen;
