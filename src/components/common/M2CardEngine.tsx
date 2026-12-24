// src/components/common/M2CardEngine.tsx
// M2 3D CARD ENGINE
// Authoritative Consolidated Shared UI/Interaction 3D Card Engine for M2
// Supports modes: 'hero-3d' | 'grid' | 'horizontal' | 'list' | 'standard'
// Theme-aware dynamic shadows, 3D tilt, GPU acceleration, mobile swipe & touch, accessibility.

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  createContext,
  useContext,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  M2CardMode,
  M2CardEngineConfig,
  M2ShadowState,
  DEFAULT_M2_CARD_ENGINE_CONFIG,
  m2GlobalCardRuleService,
} from '../../services/m2GlobalCardRuleService';

// Context for child cards to inherit engine configuration
interface M2CardEngineContextValue {
  config: Required<M2CardEngineConfig>;
  activeHeroIndex: number;
  setActiveHeroIndex: (index: number) => void;
  totalCards: number;
  isReducedMotion: boolean;
}

const M2CardEngineContext = createContext<M2CardEngineContextValue | null>(null);

export const useM2CardEngine = () => {
  const ctx = useContext(M2CardEngineContext);
  return ctx;
};

export interface M2CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  itemIndex?: number;
  mode?: M2CardMode;
  isHero?: boolean;
  shadowState?: M2ShadowState;
  glowColor?: string;
  maxTilt?: number;
  className?: string;
  onClickCard?: () => void;
}

/**
 * M2Card — Single 3D-Interactive Card Component
 * Handles pointer tilt, hover lift, tactile touch, dynamic shadows, and accessibility.
 */
export const M2Card: React.FC<M2CardProps> = ({
  children,
  itemIndex = 0,
  mode: propMode,
  isHero: propIsHero,
  shadowState: propShadowState,
  glowColor,
  maxTilt = 6,
  className = '',
  onClickCard,
  style,
  ...rest
}) => {
  const engineContext = useM2CardEngine();
  const cardRef = useRef<HTMLDivElement>(null);

  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const effectiveConfig = engineContext?.config || DEFAULT_M2_CARD_ENGINE_CONFIG;
  const isReducedMotion = engineContext?.isReducedMotion || false;
  const mode = propMode || effectiveConfig.mode;
  const isHeroMode = mode === 'hero-3d';

  const isCurrentHero = isHeroMode
    ? (engineContext?.activeHeroIndex ?? 0) === itemIndex
    : propIsHero ?? false;

  // Pointer follow 3D tilt calculation
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!effectiveConfig.tilt || isReducedMotion || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rawRotateX = -((mouseY - centerY) / centerY) * maxTilt;
      const rawRotateY = ((mouseX - centerX) / centerX) * maxTilt;

      // Restrict tilt within safe bounds to keep text and controls stable
      const rotateX = Math.max(-maxTilt, Math.min(maxTilt, rawRotateX));
      const rotateY = Math.max(-maxTilt, Math.min(maxTilt, rawRotateY));

      setTilt({ rotateX, rotateY });
    },
    [effectiveConfig.tilt, isReducedMotion, maxTilt]
  );

  const handleMouseEnter = () => {
    if (effectiveConfig.hover) {
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const handleTouchStart = () => {
    if (effectiveConfig.touch) {
      setIsPressed(true);
    }
  };

  const handleTouchEnd = () => {
    setIsPressed(false);
  };

  // Determine current shadow state
  const currentShadowState: M2ShadowState = useMemo(() => {
    if (propShadowState) return propShadowState;
    if (isPressed) return 'active';
    if (isCurrentHero) return isHovered ? 'hover' : 'hero';
    if (isHovered) return 'hover';
    return 'base';
  }, [propShadowState, isPressed, isCurrentHero, isHovered]);

  const dynamicBoxShadow = useMemo(() => {
    if (!effectiveConfig.dynamicShadow) return undefined;
    return m2GlobalCardRuleService.getDynamicShadow(currentShadowState, glowColor);
  }, [effectiveConfig.dynamicShadow, currentShadowState, glowColor]);

  // Compute transform
  const cardTransform = useMemo(() => {
    if (isHeroMode && engineContext) {
      const hero3D = m2GlobalCardRuleService.getHero3DCardTransform(
        itemIndex,
        engineContext.activeHeroIndex,
        engineContext.totalCards,
        isReducedMotion
      );
      if (!isReducedMotion && isHovered && effectiveConfig.tilt) {
        return `${hero3D.transform} rotateX(${tilt.rotateX.toFixed(1)}deg) rotateY(${tilt.rotateY.toFixed(1)}deg)`;
      }
      return hero3D.transform;
    }

    if (isReducedMotion) {
      return 'none';
    }

    const transforms: string[] = [];
    if (effectiveConfig.lift && isHovered && !isPressed) {
      transforms.push('translateY(-5px)');
    }
    if (effectiveConfig.scaleOnHover && isHovered && !isPressed) {
      transforms.push('scale(1.018)');
    }
    if (effectiveConfig.tilt && isHovered && (tilt.rotateX !== 0 || tilt.rotateY !== 0)) {
      transforms.push(`perspective(900px) rotateX(${tilt.rotateX.toFixed(1)}deg) rotateY(${tilt.rotateY.toFixed(1)}deg)`);
    }
    if (isPressed) {
      transforms.push('scale(0.985) translateY(1px)');
    }

    return transforms.length > 0 ? transforms.join(' ') : 'none';
  }, [
    isHeroMode,
    engineContext,
    itemIndex,
    isReducedMotion,
    isHovered,
    effectiveConfig.tilt,
    effectiveConfig.lift,
    effectiveConfig.scaleOnHover,
    tilt.rotateX,
    tilt.rotateY,
    isPressed,
  ]);

  // Handle Hero mode positioning styles
  const heroStyles: React.CSSProperties = useMemo(() => {
    if (!isHeroMode || !engineContext) return {};
    const hero3D = m2GlobalCardRuleService.getHero3DCardTransform(
      itemIndex,
      engineContext.activeHeroIndex,
      engineContext.totalCards,
      isReducedMotion
    );
    return {
      opacity: hero3D.opacity,
      zIndex: hero3D.zIndex,
      pointerEvents: hero3D.pointerEvents,
    };
  }, [isHeroMode, engineContext, itemIndex, isReducedMotion]);

  const combinedStyles: React.CSSProperties = {
    boxShadow: dynamicBoxShadow,
    transform: cardTransform,
    transition: isPressed
      ? 'transform 60ms ease'
      : 'transform 100ms ease-out, border-color 75ms ease',
    willChange: isHovered ? 'transform' : 'auto',
    ...heroStyles,
    ...style,
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={(e) => {
        // If clicking inside an interactive child element (button, link, input), don't intercept
        if ((e.target as HTMLElement).closest('button, a, input, select, textarea, [data-interactive]')) {
          return;
        }
        if (isHeroMode && !isCurrentHero && engineContext) {
          engineContext.setActiveHeroIndex(itemIndex);
        }
        if (onClickCard) {
          onClickCard();
        }
      }}
      tabIndex={0}
      role="region"
      aria-roledescription="card"
      aria-current={isCurrentHero ? 'true' : undefined}
      style={combinedStyles}
      className={`relative rounded-2xl border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
        isCurrentHero
          ? 'border-blue-400/18 bg-[var(--m2-surface-elevated,#0f172a)] shadow-[0_8px_20px_-3px_rgba(29,78,216,0.42),0_0_14px_rgba(96,165,250,0.28)]'
          : 'border-blue-400/10 bg-[var(--m2-surface,#090d16)] hover:border-blue-300/24 shadow-[0_6px_16px_-3px_rgba(37,99,235,0.36),0_0_12px_rgba(59,130,246,0.24)]'
      } ${className}`}
      {...rest}
    >
      {/* Theme-Aware Soft Ambient Highlight Layer */}
      {effectiveConfig.glow && (isCurrentHero || isHovered) && (
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl pointer-events-none opacity-20 bg-gradient-to-tr from-blue-500/40 via-transparent to-sky-300/30 transition-opacity duration-300"
        />
      )}
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
};

export interface M2CardEngineProps {
  children?: React.ReactNode;
  mode?: M2CardMode;
  hero?: boolean;
  perspective?: boolean;
  depth?: boolean;
  rotation?: boolean;
  hover?: boolean;
  tilt?: boolean;
  lift?: boolean;
  scaleOnHover?: boolean;
  dynamicShadow?: boolean;
  glow?: boolean;
  swipe?: boolean;
  touch?: boolean;
  responsive?: boolean;
  reducedMotion?: boolean;
  initialIndex?: number;
  className?: string;
  onCardChange?: (index: number) => void;
}

/**
 * M2CardEngine (M2 3D CARD ENGINE)
 * Unified, shared, configuration-driven container for M2 cards.
 */
export const M2CardEngine: React.FC<M2CardEngineProps> = ({
  children,
  mode = 'standard',
  hero,
  perspective = true,
  depth = true,
  rotation = true,
  hover = true,
  tilt = true,
  lift = true,
  scaleOnHover = true,
  dynamicShadow = true,
  glow = true,
  swipe = true,
  touch = true,
  responsive = true,
  reducedMotion,
  initialIndex = 0,
  className = '',
  onCardChange,
}) => {
  const [activeHeroIndex, setActiveHeroIndex] = useState(initialIndex);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  // Touch swipe gesture refs
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const isSwipingHorizontal = useRef<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const horizontalTrackRef = useRef<HTMLDivElement>(null);

  const scrollHorizontal = useCallback((direction: 'left' | 'right') => {
    if (!horizontalTrackRef.current) return;
    const step = Math.max(280, Math.round(horizontalTrackRef.current.clientWidth * 0.72));
    horizontalTrackRef.current.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  }, []);

  // Check user OS preference for reduced motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (reducedMotion !== undefined) {
      setIsReducedMotion(reducedMotion);
      return;
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [reducedMotion]);

  // Consolidate child elements
  const childArray = useMemo(() => {
    return React.Children.toArray(children);
  }, [children]);

  const totalCards = childArray.length;

  const changeHeroIndex = useCallback(
    (newIndex: number) => {
      if (totalCards === 0) return;
      const clamped = Math.max(0, Math.min(totalCards - 1, newIndex));
      setActiveHeroIndex(clamped);
      if (onCardChange) {
        onCardChange(clamped);
      }
    },
    [totalCards, onCardChange]
  );

  const handlePrev = useCallback(() => {
    if (totalCards <= 1) return;
    changeHeroIndex(activeHeroIndex <= 0 ? totalCards - 1 : activeHeroIndex - 1);
  }, [activeHeroIndex, totalCards, changeHeroIndex]);

  const handleNext = useCallback(() => {
    if (totalCards <= 1) return;
    changeHeroIndex(activeHeroIndex >= totalCards - 1 ? 0 : activeHeroIndex + 1);
  }, [activeHeroIndex, totalCards, changeHeroIndex]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (mode !== 'hero-3d') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'Home') {
        e.preventDefault();
        changeHeroIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        changeHeroIndex(totalCards - 1);
      }
    },
    [mode, handlePrev, handleNext, changeHeroIndex, totalCards]
  );

  // Mobile Swipe Gesture Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!swipe || mode !== 'hero-3d' || e.touches.length === 0) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    isSwipingHorizontal.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!swipe || mode !== 'hero-3d' || touchStartX.current === null || touchStartY.current === null) {
      return;
    }
    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    const dx = currentX - touchStartX.current;
    const dy = currentY - touchStartY.current;

    // Detect horizontal swipe intention vs vertical page scrolling
    if (!isSwipingHorizontal.current && Math.abs(dx) > 10) {
      if (Math.abs(dx) > Math.abs(dy)) {
        isSwipingHorizontal.current = true;
      }
    }

    if (isSwipingHorizontal.current && e.cancelable) {
      // Prevent page jitter during horizontal card swipe
      e.preventDefault();
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!swipe || mode !== 'hero-3d' || touchStartX.current === null) return;
    if (e.changedTouches.length > 0) {
      const currentX = e.changedTouches[0].clientX;
      const dx = currentX - touchStartX.current;
      const SWIPE_THRESHOLD = 45;

      if (dx > SWIPE_THRESHOLD) {
        handlePrev();
      } else if (dx < -SWIPE_THRESHOLD) {
        handleNext();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
    isSwipingHorizontal.current = false;
  };

  const engineConfig: Required<M2CardEngineConfig> = useMemo(
    () => ({
      mode,
      hero: hero !== undefined ? hero : mode === 'hero-3d',
      perspective,
      depth,
      rotation,
      hover,
      tilt,
      lift,
      scaleOnHover,
      dynamicShadow,
      glow,
      swipe,
      touch,
      responsive,
      reducedMotion: isReducedMotion,
    }),
    [
      mode,
      hero,
      perspective,
      depth,
      rotation,
      hover,
      tilt,
      lift,
      scaleOnHover,
      dynamicShadow,
      glow,
      swipe,
      touch,
      responsive,
      isReducedMotion,
    ]
  );

  const contextValue: M2CardEngineContextValue = useMemo(
    () => ({
      config: engineConfig,
      activeHeroIndex,
      setActiveHeroIndex: changeHeroIndex,
      totalCards,
      isReducedMotion,
    }),
    [engineConfig, activeHeroIndex, changeHeroIndex, totalCards, isReducedMotion]
  );

  // Render Modes
  if (mode === 'hero-3d') {
    return (
      <M2CardEngineContext.Provider value={contextValue}>
        <div
          ref={containerRef}
          onKeyDown={handleKeyDown}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          tabIndex={0}
          role="region"
          aria-label="3D Hero Card Carousel"
          style={{
            perspective: perspective && !isReducedMotion ? '1200px' : 'none',
            transformStyle: 'preserve-3d',
          }}
          className={`relative w-full overflow-visible select-none outline-none py-6 ${className}`}
        >
          {/* Main 3D Stage Container */}
          <div className="relative min-h-[380px] sm:min-h-[420px] flex items-center justify-center">
            {childArray.map((child, index) => {
              // Calculate distance to active hero to only mount nearby cards for performance
              const diff = Math.abs(index - activeHeroIndex);
              if (diff > 4) return null;

              return (
                <div
                  key={index}
                  style={{
                    position: index === activeHeroIndex ? 'relative' : 'absolute',
                    width: '100%',
                    maxWidth: '680px',
                    transition: isReducedMotion
                      ? 'opacity 250ms ease'
                      : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1), opacity 350ms ease',
                  }}
                  className="px-2"
                >
                  {React.isValidElement(child) ? (
                    React.cloneElement(child as React.ReactElement<any>, {
                      itemIndex: index,
                      mode: 'hero-3d',
                      isHero: index === activeHeroIndex,
                    })
                  ) : (
                    <M2Card itemIndex={index} mode="hero-3d" isHero={index === activeHeroIndex}>
                      {child}
                    </M2Card>
                  )}
                </div>
              );
            })}
          </div>

          {/* Navigation Controls: Prev / Next Buttons & Pagination Dots */}
          {totalCards > 1 && (
            <div className="mt-4 flex items-center justify-between gap-3 px-3">
              <button
                type="button"
                onClick={handlePrev}
                className="p-2 rounded-xl border border-[var(--m2-border,#1e293b)] bg-[var(--m2-surface,#0f172a)] text-slate-200 hover:text-cyan-300 hover:border-cyan-500/50 transition-all cursor-pointer shadow-md active:scale-95 flex items-center gap-1.5 text-xs font-bold"
                aria-label="Previous card"
                title="Previous card"
              >
                <ChevronLeft className="w-4 h-4 text-cyan-400" />
                <span className="hidden sm:inline">Prev</span>
              </button>

              {/* Scannable Dots / Counter */}
              <div className="flex items-center gap-1.5 max-w-[280px] overflow-x-auto py-1 px-2.5 rounded-full bg-slate-950/60 border border-slate-800">
                {childArray.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => changeHeroIndex(i)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      i === activeHeroIndex
                        ? 'w-6 bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.6)]'
                        : 'w-2 bg-slate-700 hover:bg-slate-500'
                    }`}
                    aria-label={`Go to card ${i + 1}`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="p-2 rounded-xl border border-[var(--m2-border,#1e293b)] bg-[var(--m2-surface,#0f172a)] text-slate-200 hover:text-cyan-300 hover:border-cyan-500/50 transition-all cursor-pointer shadow-md active:scale-95 flex items-center gap-1.5 text-xs font-bold"
                aria-label="Next card"
                title="Next card"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="w-4 h-4 text-cyan-400" />
              </button>
            </div>
          )}
        </div>
      </M2CardEngineContext.Provider>
    );
  }

  if (mode === 'grid') {
    return (
      <M2CardEngineContext.Provider value={contextValue}>
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4 w-full ${className}`}
        >
          {childArray.map((child, index) =>
            React.isValidElement(child) ? (
              React.cloneElement(child as React.ReactElement<any>, {
                key: index,
                itemIndex: index,
                mode: 'grid',
              })
            ) : (
              <M2Card key={index} itemIndex={index} mode="grid">
                {child}
              </M2Card>
            )
          )}
        </div>
      </M2CardEngineContext.Provider>
    );
  }

  if (mode === 'horizontal') {
    return (
      <M2CardEngineContext.Provider value={contextValue}>
        <div className="relative w-full space-y-2" data-card-mode="horizontal">
          {totalCards > 1 && (
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => scrollHorizontal('left')}
                className="p-1.5 rounded-lg border border-blue-400/15 bg-slate-900/90 text-slate-200 hover:text-cyan-300 hover:border-cyan-400/40 transition-all cursor-pointer shadow-sm active:scale-95"
                aria-label="Scroll cards left"
                title="Scroll Left"
              >
                <ChevronLeft className="w-4 h-4 text-cyan-400" />
              </button>
              <button
                type="button"
                onClick={() => scrollHorizontal('right')}
                className="p-1.5 rounded-lg border border-blue-400/15 bg-slate-900/90 text-slate-200 hover:text-cyan-300 hover:border-cyan-400/40 transition-all cursor-pointer shadow-sm active:scale-95"
                aria-label="Scroll cards right"
                title="Scroll Right"
              >
                <ChevronRight className="w-4 h-4 text-cyan-400" />
              </button>
            </div>
          )}
          <div
            ref={horizontalTrackRef}
            className={`flex gap-3.5 sm:gap-4 overflow-x-auto m2-horizontal-scroll pb-3 pt-1 snap-x ${className}`}
          >
            {childArray.map((child, index) =>
              React.isValidElement(child) ? (
                React.cloneElement(child as React.ReactElement<any>, {
                  key: index,
                  itemIndex: index,
                  mode: 'horizontal',
                  className: `${(child.props as any)?.className || ''} shrink-0 snap-start min-w-[260px] max-w-[340px]`,
                })
              ) : (
                <M2Card
                  key={index}
                  itemIndex={index}
                  mode="horizontal"
                  className="shrink-0 snap-start min-w-[260px] max-w-[340px]"
                >
                  {child}
                </M2Card>
              )
            )}
          </div>
        </div>
      </M2CardEngineContext.Provider>
    );
  }

  if (mode === 'list') {
    return (
      <M2CardEngineContext.Provider value={contextValue}>
        <div className={`space-y-3 ${className}`}>
          {childArray.map((child, index) =>
            React.isValidElement(child) ? (
              React.cloneElement(child as React.ReactElement<any>, {
                key: index,
                itemIndex: index,
                mode: 'list',
              })
            ) : (
              <M2Card key={index} itemIndex={index} mode="list">
                {child}
              </M2Card>
            )
          )}
        </div>
      </M2CardEngineContext.Provider>
    );
  }

  // Standard standalone or container mode
  return (
    <M2CardEngineContext.Provider value={contextValue}>
      <div className={`relative ${className}`}>
        {childArray.map((child, index) =>
          React.isValidElement(child) ? (
            React.cloneElement(child as React.ReactElement<any>, {
              key: index,
              itemIndex: index,
              mode: 'standard',
            })
          ) : (
            <M2Card key={index} itemIndex={index} mode="standard">
              {child}
            </M2Card>
          )
        )}
      </div>
    </M2CardEngineContext.Provider>
  );
};

// Aliases for explicit naming and backward compatibility
export const M23DCardEngine = M2CardEngine;
export const M2CardItem = M2Card;
