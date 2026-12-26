import React from 'react';
import { AlphaCoreThemeTokens } from './authDesignTokens';

interface M2DigitalEarthVisualProps {
  tokens: AlphaCoreThemeTokens;
  isThinking?: boolean;
  shouldReduceMotion?: boolean;
}

/**
 * M2DigitalEarthVisual
 * Lightweight, pure-vector Digital Earth & global network visual for the
 * M2 Blue Galaxy authentication style. Zero external images, zero video,
 * GPU-only transform/opacity motion automatically suppressed under
 * prefers-reduced-motion.
 */
export const M2DigitalEarthVisual: React.FC<M2DigitalEarthVisualProps> = ({
  tokens,
  isThinking = false,
  shouldReduceMotion = false,
}) => {
  const globeGradId = `m2-galaxy-globe-${tokens.id}`;
  const atmosGradId = `m2-galaxy-atmos-${tokens.id}`;
  const orbitGradId = `m2-galaxy-orbit-${tokens.id}`;

  const networkNodes = [
    { cx: 146, cy: 96, r: 2.8 },
    { cx: 212, cy: 86, r: 2.6 },
    { cx: 184, cy: 124, r: 3.2 },
    { cx: 128, cy: 144, r: 2.4 },
    { cx: 236, cy: 138, r: 2.5 },
    { cx: 162, cy: 168, r: 2.6 },
    { cx: 218, cy: 174, r: 2.4 },
  ];

  return (
    <div
      data-testid="m2-digital-earth-visual"
      className="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden select-none"
    >
      {/* Subtle radial atmosphere backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] rounded-full opacity-55 bg-[radial-gradient(circle,rgba(56,189,248,0.28)_0%,rgba(59,130,246,0.12)_42%,rgba(129,140,248,0.06)_64%,transparent_75%)]"
      />

      <svg
        viewBox="0 0 360 270"
        role="img"
        aria-label="M2 Blue Galaxy global network globe"
        className={`relative z-10 w-[86%] max-w-[330px] h-[94%] max-h-[260px] transition-transform duration-500 ${
          isThinking && !shouldReduceMotion ? 'scale-[1.03]' : 'scale-100'
        }`}
      >
        <defs>
          <radialGradient id={globeGradId} cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.42" />
            <stop offset="38%" stopColor="#1d4ed8" stopOpacity="0.48" />
            <stop offset="72%" stopColor="#1e1b4b" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0.98" />
          </radialGradient>
          <radialGradient id={atmosGradId} cx="50%" cy="50%" r="50%">
            <stop offset="72%" stopColor="#22d3ee" stopOpacity="0" />
            <stop offset="90%" stopColor="#38bdf8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#818cf8" stopOpacity="0.48" />
          </radialGradient>
          <linearGradient id={orbitGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.1" />
            <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.95" />
            <stop offset="80%" stopColor="#818cf8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Outer tilted orbital rings */}
        <g
          className={shouldReduceMotion ? '' : 'm2-alpha-ring-pulse'}
          style={{ transformOrigin: '180px 136px' }}
        >
          <ellipse
            cx="180"
            cy="136"
            rx="148"
            ry="44"
            transform="rotate(-14 180 136)"
            fill="none"
            stroke={`url(#${orbitGradId})`}
            strokeWidth="1.5"
            opacity="0.85"
          />
          <ellipse
            cx="180"
            cy="136"
            rx="124"
            ry="32"
            transform="rotate(18 180 136)"
            fill="none"
            stroke="#818cf8"
            strokeWidth="1"
            strokeDasharray="4 6"
            opacity="0.55"
          />
        </g>

        {/* Planet core */}
        <circle cx="180" cy="136" r="88" fill={`url(#${globeGradId})`} />
        <circle cx="180" cy="136" r="91" fill={`url(#${atmosGradId})`} />
        <circle
          cx="180"
          cy="136"
          r="88"
          fill="none"
          stroke="#38bdf8"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />

        {/* Latitude & longitude wireframe arcs */}
        <g stroke="#7dd3fc" strokeOpacity="0.28" strokeWidth="0.9" fill="none">
          <ellipse cx="180" cy="136" rx="88" ry="26" />
          <ellipse cx="180" cy="136" rx="88" ry="54" />
          <ellipse cx="180" cy="136" rx="58" ry="88" />
          <ellipse cx="180" cy="136" rx="28" ry="88" />
          <line x1="180" y1="48" x2="180" y2="224" strokeOpacity="0.22" />
          <line x1="92" y1="136" x2="268" y2="136" strokeOpacity="0.22" />
        </g>

        {/* Global network connection arcs */}
        <g fill="none" stroke="#22d3ee" strokeWidth="1.2" strokeOpacity="0.72">
          <path d="M146 96 Q178 68 212 86" />
          <path d="M146 96 Q158 118 184 124" />
          <path d="M212 86 Q206 112 184 124" />
          <path d="M128 144 Q158 132 184 124" />
          <path d="M184 124 Q212 126 236 138" />
          <path d="M128 144 Q144 166 162 168" />
          <path d="M162 168 Q194 176 218 174" />
          <path d="M184 124 Q198 154 218 174" />
        </g>

        {/* Network nodes */}
        {networkNodes.map((n, idx) => (
          <g key={idx}>
            <circle cx={n.cx} cy={n.cy} r={n.r * 2.1} fill="#38bdf8" opacity="0.22" />
            <circle cx={n.cx} cy={n.cy} r={n.r} fill="#e0f2fe" />
          </g>
        ))}

        {/* Orbiting relay satellite dot */}
        <circle cx="318" cy="106" r="3.6" fill="#22d3ee" opacity="0.95" />
        <circle cx="318" cy="106" r="8" fill="#22d3ee" opacity="0.22" />
        <circle cx="72" cy="166" r="2.8" fill="#a5b4fc" opacity="0.9" />
      </svg>

      {/* Bottom atmospheric vignette into panel */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 ${tokens.chamberVignetteClass}`}
      />
    </div>
  );
};
