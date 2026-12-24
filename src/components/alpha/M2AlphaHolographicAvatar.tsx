// src/components/alpha/M2AlphaHolographicAvatar.tsx
// ============================================================================
// M2-ALPHA AI — FULL-BODY FUTURISTIC FEMALE ANDROID AVATAR (OPTIMIZED 60 FPS)
// Performance & Animation Repair (Phase 2 & 3):
//
// 1. Off-main-thread 60 FPS GPU-accelerated CSS animations for breathing & posture sway
// 2. Elimination of React re-render loops (removed 100ms/110ms setIntervals)
// 3. Stacked image cross-fade (0ms decode latency; no unmounting/remounting)
// 4. RequestAnimationFrame (RAF) with linear interpolation (lerp) for 3D mouse parallax
// 5. Transform translateY scanline sweep (zero browser layout reflow)
// 6. Preloaded image textures in browser GPU cache
// 7. Full compliance with prefers-reduced-motion
// ============================================================================

import React, { useEffect, useState, useMemo, useRef } from 'react';

// Full-body female android avatar assets (head to feet on luminous circular holographic platform)
import fullbodyIdleAsset from '../../assets/images/alpha_fullbody_idle_1792841737252.jpg';
import fullbodySpeakingAsset from '../../assets/images/alpha_fullbody_speaking_1792841740441.jpg';
import fullbodyListeningAsset from '../../assets/images/alpha_fullbody_listening_1792841740399.jpg';
import fullbodyThinkingAsset from '../../assets/images/alpha_fullbody_thinking_1792841740491.jpg';

const AVATAR_ASSETS = {
  idle: fullbodyIdleAsset,
  speaking: fullbodySpeakingAsset,
  listening: fullbodyListeningAsset,
  thinking: fullbodyThinkingAsset,
};

export type AlphaAvatarMode =
  | 'dashboard-hero'
  | 'dashboard-left'
  | 'module-center'
  | 'floating'
  | 'compact'
  | 'login';

export interface M2AlphaAvatarProps {
  /** Layout mode */
  mode?: AlphaAvatarMode;
  /** Whether the avatar should automatically adjust to container without scrolling */
  autoFit?: boolean;
  /** Whether the user is actively talking, listening, or focusing chat */
  isInteracting?: boolean;
  /** Whether Alpha is actively speaking */
  isSpeaking?: boolean;
  /** Whether Alpha is actively listening to microphone or login inputs */
  isListening?: boolean;
  /** Whether Alpha is processing/thinking */
  isThinking?: boolean;
  /** Scale factor override */
  scale?: number;
  /** Callback when user clicks or taps the avatar */
  onClick?: () => void;
  shouldReduceMotion?: boolean;
  /** Optional custom status label */
  statusLabel?: string;
  /** Optional theme accent ('teal' | 'cyan' | 'amber') */
  themeAccent?: 'teal' | 'cyan' | 'amber';
  /** Password privacy mode (respectfully averts gaze from hidden password entry) */
  isPasswordPrivate?: boolean;
  /** Show embedded bottom audio visualizer overlay */
  showBottomVisualizer?: boolean;
  /** Show status badge below avatar platform */
  showStatusBadge?: boolean;
  /** Show rotating holographic platform beneath avatar feet */
  showPlatform?: boolean;
  /** Render avatar card flush against bottom edge with no bottom gap */
  flushBottom?: boolean;
  /** Whether to render flat without box border or corner brackets */
  borderless?: boolean;
  /** Custom extra CSS classes */
  className?: string;
}

export const M2AlphaHolographicAvatar: React.FC<M2AlphaAvatarProps> = ({
  mode = 'dashboard-left',
  autoFit = false,
  isInteracting = false,
  isSpeaking = false,
  isListening = false,
  isThinking = false,
  scale = 1,
  onClick,
  shouldReduceMotion = false,
  statusLabel,
  themeAccent,
  isPasswordPrivate = false,
  showBottomVisualizer = true,
  showStatusBadge = true,
  showPlatform = true,
  flushBottom = false,
  borderless = false,
  className = '',
}) => {
  const [blink, setBlink] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseTarget = useRef({ x: 0, y: 0 });
  const currentRot = useRef({ x: 0, y: 0 });
  const isHovered = useRef(false);

  // Determine current active asset state based on actual assistant state
  const currentStateKey: keyof typeof AVATAR_ASSETS = useMemo(() => {
    if (isSpeaking) return 'speaking';
    if (isListening) return 'listening';
    if (isThinking) return 'thinking';
    return 'idle';
  }, [isSpeaking, isListening, isThinking]);

  // Preload all 4 state textures into browser cache once on mount
  useEffect(() => {
    Object.values(AVATAR_ASSETS).forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Lifelike blinking cycle (natural 3 - 5s interval, 140ms duration)
  useEffect(() => {
    if (shouldReduceMotion) return;
    let timeout: NodeJS.Timeout;
    let active = true;

    const scheduleBlink = () => {
      const delay = Math.random() * 3200 + 2600;
      timeout = setTimeout(() => {
        if (!active) return;
        setBlink(true);
        setTimeout(() => {
          if (!active) return;
          setBlink(false);
          scheduleBlink();
        }, 140);
      }, delay);
    };

    scheduleBlink();
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [shouldReduceMotion]);

  // Sizing by mode — tailored for 3:4 aspect ratio full-body standing android
  const dims = useMemo(() => {
    switch (mode) {
      case 'dashboard-hero':
        return { w: 330, h: 480, platformWidth: 300, radius: 'rounded-2xl' };
      case 'dashboard-left':
        return { w: 260, h: 348, platformWidth: 240, radius: 'rounded-2xl' };
      case 'login':
        return { w: 270, h: 362, platformWidth: 250, radius: 'rounded-2xl' };
      case 'module-center':
        return { w: 300, h: 402, platformWidth: 280, radius: 'rounded-3xl' };
      case 'floating':
        return { w: 150, h: 200, platformWidth: 140, radius: 'rounded-xl' };
      case 'compact':
      default:
        return { w: 120, h: 160, platformWidth: 110, radius: 'rounded-lg' };
    }
  }, [mode]);

  // Theme accent color resolution
  const accentScheme = useMemo(() => {
    if (themeAccent === 'amber') {
      return { primary: '#FFA043', glow: 'rgba(255, 136, 0, 0.55)', ring: 'rgba(255, 136, 0, 0.45)' };
    }
    if (themeAccent === 'teal') {
      return { primary: '#63F2C9', glow: 'rgba(32, 230, 178, 0.55)', ring: 'rgba(32, 230, 178, 0.45)' };
    }
    return null;
  }, [themeAccent]);

  // Assistant cognitive state colors & labels
  const stateColor = useMemo(() => {
    if (isListening) {
      return { primary: '#00F0FF', secondary: '#38BDF8', glow: 'rgba(6, 182, 212, 0.65)', label: statusLabel || 'LISTENING...' };
    }
    if (isThinking) {
      return { primary: '#A855F7', secondary: '#C084FC', glow: 'rgba(168, 85, 247, 0.65)', label: statusLabel || 'THINKING & PROCESSING...' };
    }
    if (isSpeaking) {
      return { primary: '#00F0FF', secondary: '#38BDF8', glow: 'rgba(0, 240, 255, 0.75)', label: statusLabel || 'ALPHA ACTIVE' };
    }
    if (accentScheme) {
      return { primary: accentScheme.primary, secondary: '#38BDF8', glow: accentScheme.glow, label: statusLabel || 'M2-ALPHA • IDLE (ONLINE)' };
    }
    return { primary: '#00D4FF', secondary: '#38BDF8', glow: 'rgba(0, 212, 255, 0.45)', label: statusLabel || 'ALPHA • IDLE (ONLINE)' };
  }, [isListening, isThinking, isSpeaking, accentScheme, statusLabel]);

  // Natural 3D parallax posture tracking on mouse move (RAF lerp, zero React re-renders)
  const handlePointerMove = (e: React.PointerEvent) => {
    if (shouldReduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    mouseTarget.current = {
      x: Math.max(-1, Math.min(1, nx)) * 5.5, // max 5.5 deg Y
      y: Math.max(-1, Math.min(1, ny)) * -4.5, // max 4.5 deg X
    };
  };

  const handlePointerEnter = () => {
    isHovered.current = true;
  };

  const handlePointerLeave = () => {
    isHovered.current = false;
    mouseTarget.current = { x: 0, y: 0 };
  };

  // Hardware-accelerated RAF posture interpolation loop
  useEffect(() => {
    if (shouldReduceMotion) return;
    let active = true;
    let rafId: number;

    const baseRotationY =
      mode === 'dashboard-left'
        ? isInteracting || isSpeaking || isListening || isThinking
          ? 0
          : 12
        : 0;

    const privacyRotY = isPasswordPrivate ? -10 : 0;
    const privacyRotX = isPasswordPrivate ? 6 : 0;

    const updateLoop = () => {
      if (!active) return;

      // Smooth linear interpolation damping (0.09) for 60 FPS motion
      currentRot.current.x += (mouseTarget.current.x - currentRot.current.x) * 0.09;
      currentRot.current.y += (mouseTarget.current.y - currentRot.current.y) * 0.09;

      if (cardRef.current) {
        const rotY = baseRotationY + privacyRotY + currentRot.current.x;
        const rotX = privacyRotX + currentRot.current.y;
        cardRef.current.style.transform = `perspective(1200px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) translateZ(0)`;
      }

      rafId = requestAnimationFrame(updateLoop);
    };

    rafId = requestAnimationFrame(updateLoop);
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, [shouldReduceMotion, mode, isInteracting, isSpeaking, isListening, isThinking, isPasswordPrivate]);

  return (
    <div
      ref={containerRef}
      onClick={onClick}
      onMouseEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative w-full max-w-full flex flex-col items-center select-none cursor-pointer transition-transform group touch-pan-y ${autoFit ? `h-full flex-1 ${showPlatform ? 'min-h-[300px]' : 'min-h-[240px]'}` : ''} ${className}`}
      style={{
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
        touchAction: 'pan-y',
      }}
      aria-label={`M2-Alpha AI Full-Body Android Avatar (${stateColor.label})`}
    >
      {/* ───────────────────────────────────────────────────────────── */}
      {/* PURE GPU-ACCELERATED STYLES FOR ZERO-JANK 60 FPS ANIMATION     */}
      {/* ───────────────────────────────────────────────────────────── */}
      <style>{`
        @keyframes m2-alpha-breathing-anim {
          0%, 100% {
            transform: translate3d(0, 0, 0);
          }
          50% {
            transform: translate3d(0, -3.5px, 0);
          }
        }
        @keyframes m2-alpha-scanline-anim {
          0% {
            transform: translate3d(0, -100%, 0);
          }
          100% {
            transform: translate3d(0, 480%, 0);
          }
        }
        @keyframes m2-platform-spin-cw {
          from {
            transform: rotate(0deg) translateZ(0);
          }
          to {
            transform: rotate(360deg) translateZ(0);
          }
        }
        @keyframes m2-platform-spin-ccw {
          from {
            transform: rotate(0deg) translateZ(0);
          }
          to {
            transform: rotate(-360deg) translateZ(0);
          }
        }
        @keyframes m2-aura-pulse-anim {
          0%, 100% {
            transform: scale(1) translateZ(0);
            opacity: 0.55;
          }
          50% {
            transform: scale(1.08) translateZ(0);
            opacity: 0.85;
          }
        }
        @keyframes m2-equalizer-bar-anim {
          0%, 100% {
            height: 3px;
          }
          50% {
            height: 12px;
          }
        }
      `}</style>

      {/* 1. Holographic Aura Ambient Radial Glow (Off-main-thread CSS animation) */}
      <div
        className="absolute rounded-full pointer-events-none will-change-transform"
        style={{
          width: dims.platformWidth * 1.3,
          height: dims.platformWidth * 1.3,
          top: 10,
          background: `radial-gradient(circle, ${stateColor.glow} 0%, rgba(6, 182, 212, 0.12) 50%, transparent 75%)`,
          animation: shouldReduceMotion ? 'none' : 'm2-aura-pulse-anim 3.2s ease-in-out infinite',
        }}
      />

      {/* 2. Main Full-Body Avatar Card with 3D Perspective Rotation & Natural Breathing */}
      <div
        ref={cardRef}
        className={`relative w-full flex flex-col items-center justify-center will-change-transform ${autoFit ? `h-full flex-1 ${showPlatform ? 'min-h-[280px]' : 'min-h-[240px]'}` : ''}`}
        style={{
          perspective: 1200,
          animation: shouldReduceMotion ? 'none' : 'm2-alpha-breathing-anim 4.2s ease-in-out infinite',
        }}
      >
        {/* Holographic Full-Body Container — Responsive fitting with explicit minimum height */}
        <div
          style={
            autoFit
              ? showPlatform
                ? {
                    aspectRatio: '3 / 4',
                    maxHeight: '100%',
                    maxWidth: '100%',
                  }
                : {
                    width: '100%',
                    height: '100%',
                  }
              : { width: dims.w, height: dims.h }
          }
          className={`relative ${flushBottom ? 'rounded-t-2xl rounded-b-none' : dims.radius} overflow-hidden ${
            autoFit
              ? showPlatform
                ? 'w-auto h-full max-h-full min-h-[280px] sm:min-h-[360px] flex items-center justify-center aspect-[3/4]'
                : 'w-full h-full max-h-full min-h-[240px] flex items-center justify-center'
              : ''
          } ${
            borderless
              ? 'border-0 bg-transparent shadow-none'
              : `border-2 border-cyan-400/50 ${flushBottom ? 'border-b-0' : ''} bg-gradient-to-b from-[#031326]/85 via-[#020b18]/90 to-[#010712]/95 shadow-[0_0_35px_rgba(0,180,216,0.35)] backdrop-blur-xl ring-1 ring-cyan-400/30`
          } transition-all duration-300`}
        >
          {/* Futuristic Sci-Fi Corner Brackets */}
          {!borderless && (
            <>
              <div className="absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-cyan-300 pointer-events-none z-20" />
              <div className="absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-cyan-300 pointer-events-none z-20" />
              {!flushBottom && (
                <>
                  <div className="absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-cyan-300 pointer-events-none z-20" />
                  <div className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-cyan-300 pointer-events-none z-20" />
                </>
              )}
            </>
          )}

          {/* ─────────────────────────────────────────────────────────── */}
          {/* STACKED FULL-BODY STATE ASSETS (ZERO LATENCY CROSS-FADE)     */}
          {/* ─────────────────────────────────────────────────────────── */}
          <div className={`w-full h-full ${autoFit ? (showPlatform ? 'min-h-[280px] sm:min-h-[360px]' : 'min-h-[240px]') : ''} relative overflow-hidden flex items-center justify-center`}>
            {(Object.entries(AVATAR_ASSETS) as [keyof typeof AVATAR_ASSETS, string][]).map(([key, src]) => {
              const isActive = currentStateKey === key;
              return (
                <img
                  key={key}
                  src={src}
                  alt={`M2-Alpha AI Full-Body Android Avatar - ${key}`}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-contain object-bottom select-none pointer-events-none filter contrast-[1.08] brightness-110 drop-shadow-[0_0_20px_rgba(0,212,255,0.45)] transition-opacity duration-300 ease-out will-change-[opacity] ${
                    isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
                  } ${isSpeaking && isActive ? 'scale-[1.01] transition-transform duration-200' : 'scale-100'}`}
                />
              );
            })}
          </div>

          {/* Natural Eye Blink Overlay */}
          {blink && !isPasswordPrivate && (
            <div
              className="absolute inset-x-0 top-[17%] h-3.5 bg-gradient-to-b from-slate-900/90 via-cyan-950/90 to-slate-900/90 backdrop-blur-xs pointer-events-none z-20 origin-center transition-all duration-75"
            />
          )}

          {/* Password Privacy Shield Effect (Discreet semi-opaque visor beam when password is typed hidden) */}
          {isPasswordPrivate && (
            <div
              className="absolute inset-0 bg-gradient-to-b from-cyan-950/40 via-slate-950/50 to-cyan-950/40 backdrop-blur-[1px] pointer-events-none z-20 flex flex-col items-center justify-center transition-opacity duration-200"
            >
              <div className="px-2.5 py-1 rounded-md bg-slate-950/90 border border-cyan-400/50 text-[9px] font-mono font-bold tracking-wider text-cyan-200 shadow-md">
                PRIVACY GUARD ENGAGED
              </div>
            </div>
          )}

          {/* Holographic Scanline Overlay Sweep (GPU translateY, zero layout reflow) */}
          <div
            className="absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-cyan-400/15 to-transparent pointer-events-none z-10 will-change-transform"
            style={{
              animation: shouldReduceMotion ? 'none' : 'm2-alpha-scanline-anim 3.2s linear infinite',
            }}
          />

          {/* Fine Grid Hologram Mesh Texture */}
          <div
            className="absolute inset-0 pointer-events-none opacity-15 z-10"
            style={{
              backgroundImage:
                'linear-gradient(rgba(0, 240, 255, 0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 240, 255, 0.15) 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
          />

          {/* Glass Armor Specular Light Glint */}
          <div
            className="absolute inset-0 pointer-events-none z-15 bg-gradient-to-tr from-transparent via-cyan-300/10 to-transparent transition-opacity duration-500"
            style={{
              opacity: isSpeaking || isListening ? 0.35 : 0.15,
            }}
          />

          {/* Subtle Bottom Vignette (Only active when bottom visualizer overlay is requested) */}
          {showBottomVisualizer && (
            <div className="absolute inset-x-0 bottom-0 h-10 pointer-events-none bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent z-10" />
          )}

          {/* Live Voice Audio Waveform Overlay (Bottom of card) */}
          {showBottomVisualizer && mode !== 'compact' && (
            <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between px-2.5 py-1 rounded-lg bg-slate-950/85 border border-cyan-500/40 backdrop-blur-md z-20 shadow-lg">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    backgroundColor: stateColor.primary,
                    boxShadow: `0 0 8px ${stateColor.primary}`,
                  }}
                />
                <span className="text-[9px] font-mono font-bold tracking-wider text-cyan-300">
                  {isSpeaking ? 'VOICE SYNC' : isListening ? 'MIC ACTIVE' : isThinking ? 'PROCESSING' : 'ALPHA CORE'}
                </span>
              </div>

              {/* Hardware-accelerated Micro Audio Equalizer Frequency Bars */}
              <div className="flex items-end gap-0.5 h-3">
                {[0.05, 0.15, 0.25, 0.18, 0.08].map((delay, idx) => {
                  const isActive = isSpeaking || isListening;
                  return (
                    <span
                      key={idx}
                      className="w-0.5 rounded-full will-change-transform"
                      style={{
                        backgroundColor: stateColor.primary,
                        height: isActive ? undefined : '3px',
                        animationName: isActive && !shouldReduceMotion ? 'm2-equalizer-bar-anim' : 'none',
                        animationDuration: '0.45s',
                        animationTimingFunction: 'ease-in-out',
                        animationIterationCount: 'infinite',
                        animationDelay: `${delay}s`,
                        opacity: isActive ? 1 : 0.4,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 3. Luminous Circular Holographic Platform Beneath Her Feet */}
        {showPlatform && (
          <div className="relative flex flex-col items-center -mt-2 sm:-mt-3 pointer-events-none z-20 w-full max-w-[280px]">
            {/* Outer Rotating Laser Platform Ring (GPU transform: rotate) */}
            <div
              className="rounded-full border-2 border-dashed pointer-events-none will-change-transform"
              style={{
                width: autoFit ? '82%' : dims.platformWidth,
                height: autoFit ? 22 : Math.round(dims.platformWidth * 0.22),
                borderColor: stateColor.primary,
                boxShadow: `0 0 20px ${stateColor.glow}, inset 0 0 15px ${stateColor.glow}`,
                animation: shouldReduceMotion ? 'none' : 'm2-platform-spin-cw 22s linear infinite',
              }}
            />

            {/* Inner Counter-Rotating Concentric Ring */}
            <div
              className="absolute rounded-full border border-cyan-300/60 pointer-events-none will-change-transform"
              style={{
                width: autoFit ? '62%' : Math.round(dims.platformWidth * 0.75),
                height: autoFit ? 16 : Math.round(dims.platformWidth * 0.16),
                top: '15%',
                animation: shouldReduceMotion ? 'none' : 'm2-platform-spin-ccw 15s linear infinite',
              }}
            />

            {/* Radial Glowing Ground Pool Beneath Pedestal */}
            <div
              className="absolute rounded-full blur-md pointer-events-none -z-10 transition-all duration-500"
              style={{
                width: autoFit ? '75%' : Math.round(dims.platformWidth * 0.9),
                height: autoFit ? 20 : Math.round(dims.platformWidth * 0.25),
                top: '5%',
                background: `radial-gradient(ellipse at center, ${stateColor.glow} 0%, rgba(6, 182, 212, 0.25) 50%, transparent 80%)`,
                transform: isSpeaking || isListening ? 'scale(1.1)' : 'scale(1)',
                opacity: isSpeaking || isListening ? 0.9 : 0.6,
              }}
            />
          </div>
        )}
      </div>

      {/* 4. Clean Metadata / Status Badge */}
      {showStatusBadge && mode !== 'compact' && (
        <div
          className="mt-1 text-[10px] font-mono tracking-wider text-center flex items-center gap-2 px-3 py-0.5 rounded-full border shadow-sm backdrop-blur-md transition-all z-20"
          style={{
            background: 'rgba(2, 11, 24, 0.92)',
            borderColor: `${stateColor.primary}66`,
            color: stateColor.primary,
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{
              backgroundColor: stateColor.primary,
              boxShadow: `0 0 6px ${stateColor.primary}`,
            }}
          />
          <span className="font-bold">{stateColor.label}</span>
        </div>
      )}
    </div>
  );
};
