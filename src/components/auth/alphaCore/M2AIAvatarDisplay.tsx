import React, { useState, useEffect, useMemo } from 'react';
import { BrainCircuit, Box, Check } from 'lucide-react';
import { AlphaCoreThemeTokens } from './authDesignTokens';

// Permanent M2 AI Master female android avatar assets (never replaced!)
import fullbodyIdleAsset from '../../../assets/images/alpha_fullbody_idle_1792841737252.jpg';
import fullbodyListeningAsset from '../../../assets/images/alpha_fullbody_listening_1792841740399.jpg';
import fullbodySpeakingAsset from '../../../assets/images/alpha_fullbody_speaking_1792841740441.jpg';
import fullbodyThinkingAsset from '../../../assets/images/alpha_fullbody_thinking_1792841740491.jpg';

const ALPHA_AVATAR_MAP = {
  idle: fullbodyIdleAsset,
  listening: fullbodyListeningAsset,
  thinking: fullbodyThinkingAsset,
  speaking: fullbodySpeakingAsset,
};

interface M2AIAvatarDisplayProps {
  tokens: AlphaCoreThemeTokens;
  isListening?: boolean;
  isThinking?: boolean;
  isSpeaking?: boolean;
  shouldReduceMotion?: boolean;
}

/**
 * M2AIAvatarDisplay
 * Renders the permanent M2 AI Master female android avatar standing full-body
 * on a luminous circular holographic platform flanked by translucent sci-fi HUD panels.
 * Uses GPU-only CSS animations and respects prefers-reduced-motion.
 */
export const M2AIAvatarDisplay: React.FC<M2AIAvatarDisplayProps> = ({
  tokens,
  isListening = false,
  isThinking = false,
  isSpeaking = false,
  shouldReduceMotion = false,
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  const activePose: keyof typeof ALPHA_AVATAR_MAP = useMemo(() => {
    if (isSpeaking) return 'speaking';
    if (isThinking) return 'thinking';
    if (isListening) return 'listening';
    return 'idle';
  }, [isSpeaking, isThinking, isListening]);

  // Preload alternate pose textures once for instant cross-fade
  useEffect(() => {
    Object.values(ALPHA_AVATAR_MAP).forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  const motionAvatarClass = shouldReduceMotion ? '' : 'm2-alpha-float';
  const motionHudLeftClass = shouldReduceMotion ? '' : 'm2-alpha-hud-left';
  const motionHudRightClass = shouldReduceMotion ? '' : 'm2-alpha-hud-right';
  const motionRingClass = shouldReduceMotion ? '' : 'm2-alpha-ring-pulse';
  const motionScanClass = shouldReduceMotion ? 'hidden' : 'm2-alpha-scan';

  const platformGradId = `m2-platform-grad-${tokens.id}`;
  const beamGradId = `m2-beam-grad-${tokens.id}`;

  return (
    <div
      data-testid="m2-ai-avatar-display"
      data-avatar-pose={activePose}
      className="relative w-full flex-1 min-h-0 flex items-end justify-center overflow-hidden select-none"
    >
      {/* Translucent holographic cylinder light column */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 280"
        preserveAspectRatio="xMidYMax meet"
        className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-[88%] max-w-[360px] h-full"
      >
        <defs>
          <linearGradient id={beamGradId} x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor={tokens.svg.secondary} stopOpacity="0.42" />
            <stop offset="45%" stopColor={tokens.svg.secondary} stopOpacity="0.12" />
            <stop offset="100%" stopColor={tokens.svg.secondary} stopOpacity="0" />
          </linearGradient>
          <radialGradient id={platformGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={tokens.svg.bright} stopOpacity="0.92" />
            <stop offset="42%" stopColor={tokens.svg.secondary} stopOpacity="0.45" />
            <stop offset="76%" stopColor={tokens.svg.primary} stopOpacity="0.18" />
            <stop offset="100%" stopColor={tokens.svg.darkStop} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Cylinder glow */}
        <rect x="82" y="18" width="196" height="232" rx="98" fill={`url(#${beamGradId})`} opacity="0.65" />
        {/* Upper faint orbit halo */}
        <ellipse
          cx="180"
          cy="58"
          rx="96"
          ry="16"
          fill="none"
          stroke={tokens.svg.secondary}
          strokeWidth="1.4"
          strokeOpacity="0.42"
        />
        {/* Vertical cylinder edge hairlines */}
        <line x1="84" y1="58" x2="84" y2="236" stroke={tokens.svg.secondary} strokeWidth="0.9" strokeOpacity="0.32" />
        <line x1="276" y1="58" x2="276" y2="236" stroke={tokens.svg.secondary} strokeWidth="0.9" strokeOpacity="0.32" />

        {/* Luminous circular holographic platform under feet */}
        <g className={`origin-[180px_248px] ${motionRingClass}`}>
          <ellipse cx="180" cy="248" rx="138" ry="26" fill={`url(#${platformGradId})`} />
          <ellipse
            cx="180"
            cy="248"
            rx="126"
            ry="22"
            fill="none"
            stroke={tokens.svg.secondary}
            strokeWidth="1.8"
            strokeOpacity="0.65"
          />
          <ellipse
            cx="180"
            cy="248"
            rx="98"
            ry="16.5"
            fill="none"
            stroke={tokens.svg.bright}
            strokeWidth="2.2"
            strokeOpacity="0.88"
          />
          <ellipse
            cx="180"
            cy="248"
            rx="68"
            ry="11"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.6"
            strokeOpacity="0.78"
          />
        </g>
      </svg>

      {/* Left Floating Holographic HUD Panel (Decorative) */}
      <div
        aria-hidden="true"
        className={`hidden min-[340px]:flex [@media(max-height:540px)]:hidden flex-col justify-between pointer-events-none absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 w-[84px] sm:w-[106px] h-[80px] sm:h-[98px] rounded-xl border p-2 sm:p-2.5 backdrop-blur-sm z-10 ${tokens.hudPanelClass} ${motionHudLeftClass}`}
      >
        <div className="flex items-center gap-1.5">
          <BrainCircuit className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${tokens.hudAccentTextClass}`} />
          <span className="text-[9px] sm:text-[11px] font-extrabold tracking-wide text-white/95">
            M2 <span className={tokens.hudAccentTextClass}>AI</span>
          </span>
        </div>

        {/* Mini analytics bar graphic */}
        <div className="flex items-end gap-1.5 pt-1.5">
          <div className="flex items-end gap-1 h-7 sm:h-9">
            <span className={`w-1 sm:w-1.5 h-2.5 rounded-t-sm ${tokens.hudBarClass}`} />
            <span className={`w-1 sm:w-1.5 h-4 rounded-t-sm ${tokens.hudBarClass}`} />
            <span className={`w-1 sm:w-1.5 h-5.5 rounded-t-sm ${tokens.hudBarClass}`} />
            <span className={`w-1 sm:w-1.5 h-7 sm:h-8 rounded-t-sm ${tokens.hudBarClass}`} />
          </div>
          <div className="flex-1 space-y-1 pb-0.5">
            <div className={`h-1 w-full rounded-full ${tokens.hudBarDimClass}`} />
            <div className={`h-1 w-4/5 rounded-full ${tokens.hudBarDimClass}`} />
            <div className={`h-1 w-3/5 rounded-full ${tokens.hudBarDimClass}`} />
          </div>
        </div>
      </div>

      {/* Right Floating Holographic HUD Panel (Decorative) */}
      <div
        aria-hidden="true"
        className={`hidden min-[340px]:flex [@media(max-height:540px)]:hidden flex-col justify-between pointer-events-none absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 w-[84px] sm:w-[106px] h-[80px] sm:h-[98px] rounded-xl border p-2 sm:p-2.5 backdrop-blur-sm z-10 ${tokens.hudPanelClass} ${motionHudRightClass}`}
      >
        <div className="flex items-center justify-center pt-0.5">
          <Box className={`w-5 h-5 sm:w-6 sm:h-6 stroke-[1.6] ${tokens.hudAccentTextClass}`} />
        </div>
        <div className="space-y-1.5 pb-0.5">
          {['w-full', 'w-4/5', 'w-2/3'].map((widthClass) => (
            <div key={widthClass} className="flex items-center gap-1.5">
              <span
                className={`w-2.5 h-2.5 rounded-[3px] border flex items-center justify-center shrink-0 ${tokens.hudPanelClass}`}
              >
                <Check className={`w-1.5 h-1.5 ${tokens.hudAccentTextClass}`} strokeWidth={3} />
              </span>
              <span className={`h-1 rounded-full ${widthClass} ${tokens.hudBarDimClass}`} />
            </div>
          ))}
        </div>
      </div>

      {/* Permanent M2 AI Female Android Full-Body Avatar — fluid aspect-ratio fit */}
      <div
        className={`relative z-20 h-[96%] max-h-[340px] aspect-[3/4] max-w-[66%] flex items-end justify-center ${motionAvatarClass}`}
      >
        {imageFailed ? (
          <div
            className={`w-full h-full max-w-[144px] max-h-[192px] rounded-2xl border flex flex-col items-center justify-center gap-2 ${tokens.avatarFallbackBgClass} ${tokens.avatarFallbackBorderClass}`}
          >
            <BrainCircuit className={`w-10 h-10 ${tokens.hudAccentTextClass}`} />
            <span className="text-[10px] font-mono tracking-widest text-white/80">ALPHA CORE</span>
          </div>
        ) : (
          <div
            className="relative w-full h-full overflow-hidden rounded-t-full [mask-image:radial-gradient(ellipse_68%_92%_at_50%_48%,#000_58%,rgba(0,0,0,0.65)_74%,transparent_98%)] [-webkit-mask-image:radial-gradient(ellipse_68%_92%_at_50%_48%,#000_58%,rgba(0,0,0,0.65)_74%,transparent_98%)]"
          >
            {(Object.keys(ALPHA_AVATAR_MAP) as Array<keyof typeof ALPHA_AVATAR_MAP>).map((key) => (
              <img
                key={key}
                src={ALPHA_AVATAR_MAP[key]}
                alt={key === 'idle' ? 'M2 AI Master Alpha Core Avatar' : ''}
                aria-hidden={key !== activePose}
                onError={() => setImageFailed(true)}
                className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-300 ${
                  key === activePose ? 'opacity-100' : 'opacity-0'
                }`}
                draggable={false}
              />
            ))}

            {/* Subtle horizontal holographic scan shimmer */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 h-8 opacity-40 ${motionScanClass}`}
            >
              <div className={`w-full h-[2px] ${tokens.scanLineClass}`} />
            </div>
          </div>
        )}
      </div>

      {/* Bottom atmospheric blend into badge/panel */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 ${tokens.chamberVignetteClass}`}
      />
    </div>
  );
};
