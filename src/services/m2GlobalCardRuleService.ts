// src/services/m2GlobalCardRuleService.ts
/**
 * M2 Authoritative Global Card Content Rule Service
 * 
 * Enforces the authoritative 10-Point Global Card Content Rule across all M2 cards and components:
 * 1. Show only useful user-facing information.
 * 2. Keep the primary title clean and prominent.
 * 3. Keep meaningful live status when relevant (e.g., Online, Healthy, Active).
 * 4. Keep useful actions (Launch, Configure, Inspect, Open).
 * 5. Keep short descriptions only when necessary.
 * 6. Remove redundant, technical, decorative, or developer-facing content 
 *    (e.g., version strings, internal IDs, registry sequences, architecture phases, build numbers).
 * 7. Never duplicate the card/module name.
 * 8. Preserve existing functionality, navigation, and underlying metadata internally.
 * 9. Make cards compact and responsive across mobile, tablet, and desktop.
 * 10. On mobile, prioritize useful content and reduce vertical spacing without hiding important information.
 */

export interface M2CardConfig {
  title: string;
  subtitle?: string;
  status?: string;
  statusVariant?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  description?: string;
  actions?: Array<{
    label: string;
    onClick: () => void;
    icon?: string;
    variant?: 'primary' | 'secondary' | 'ghost';
  }>;
}

export type M2CardMode = 'hero-3d' | 'grid' | 'horizontal' | 'list' | 'standard';

export type M2ShadowState = 'base' | 'hover' | 'hero' | 'deep' | 'active';

export interface M2CardEngineConfig {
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
}

export const DEFAULT_M2_CARD_ENGINE_CONFIG: Required<M2CardEngineConfig> = {
  mode: 'standard',
  hero: false,
  perspective: true,
  depth: true,
  rotation: true,
  hover: true,
  tilt: true,
  lift: true,
  scaleOnHover: true,
  dynamicShadow: true,
  glow: true,
  swipe: true,
  touch: true,
  responsive: true,
  reducedMotion: false,
};

// Patterns of developer/technical labels that must not appear in user-facing card presentations
export const BANNED_CARD_LABELS: RegExp[] = [
  /DASHBOARD MODULE V\d+\.\d+\.\d+/i,
  /GLOBAL PLATFORM DASHBOARD/i,
  /TOP\s*\/\s*PINNED\s*\([^)]*\)/i,
  /ONE GLOBAL DASHBOARD ENFORCED/i,
  /PERMANENT MODULE/i,
  /AUTHORITATIVE REAL MODULE/i,
  /OUTSIDE NAV SERIAL/i,
  /PHASE\s+[A-Z0-9]/i,
  /STAGE\s+[A-Z0-9]/i,
  /CMD-\d+/i,
  /BUILD-[A-Z0-9-]+/i,
  /SEQ\s*#\d+/i,
  /BUILD\s*#\d+/i,
  /MOD-M2-[A-Z0-9-]+/i,
  /M2-MASTER\s+V\d+\.\d+\.\d+/i,
  /BLUEPRINT\s+VERIFIED/i,
  /LEVEL\s+0\s+\(HIDDEN\s+ENFORCED\)/i,
  /RBAC_OWNERSHIP_ENFORCED/i,
];

class M2GlobalCardRuleService {
  /**
   * Generates dynamic, theme-aware shadow CSS strings based on shadow state and depth.
   */
  getDynamicShadow(
    state: M2ShadowState = 'base',
    customGlowColor?: string
  ): string {
    const glowVar = customGlowColor || 'rgba(59, 130, 246, 0.24)';
    const blueDeep = 'rgba(37, 99, 235, 0.36)';

    switch (state) {
      case 'hero':
        return `0 10px 24px -4px rgba(29, 78, 216, 0.42), 0 0 16px ${glowVar}`;
      case 'hover':
        return `0 8px 20px -3px rgba(37, 99, 235, 0.45), 0 0 16px rgba(56, 189, 248, 0.32)`;
      case 'deep':
        return `0 10px 22px -4px ${blueDeep}, 0 0 14px rgba(96, 165, 250, 0.26)`;
      case 'active':
        return `0 4px 12px -2px rgba(37, 99, 235, 0.3), 0 0 10px rgba(59, 130, 246, 0.22)`;
      case 'base':
      default:
        return `0 6px 16px -3px ${blueDeep}, 0 0 12px rgba(59, 130, 246, 0.24)`;
    }
  }

  /**
   * Computes 3D transform properties for cards in Hero-3D mode.
   */
  getHero3DCardTransform(
    itemIndex: number,
    activeIndex: number,
    totalCards: number,
    isReducedMotion: boolean = false
  ): {
    transform: string;
    opacity: number;
    zIndex: number;
    pointerEvents: 'auto' | 'none';
    isHero: boolean;
  } {
    if (totalCards <= 0) {
      return {
        transform: 'none',
        opacity: 1,
        zIndex: 10,
        pointerEvents: 'auto',
        isHero: true,
      };
    }

    const diff = itemIndex - activeIndex;

    // Center Hero Card
    if (diff === 0) {
      return {
        transform: isReducedMotion
          ? 'scale(1)'
          : 'translate3d(0, 0, 0) scale(1.03)',
        opacity: 1,
        zIndex: 30,
        pointerEvents: 'auto',
        isHero: true,
      };
    }

    // Immediate Left Card
    if (diff === -1) {
      return {
        transform: isReducedMotion
          ? 'translateX(-35%) scale(0.92)'
          : 'translate3d(-52%, 0, -110px) rotateY(16deg) scale(0.9)',
        opacity: 0.82,
        zIndex: 20,
        pointerEvents: 'auto',
        isHero: false,
      };
    }

    // Immediate Right Card
    if (diff === 1) {
      return {
        transform: isReducedMotion
          ? 'translateX(35%) scale(0.92)'
          : 'translate3d(52%, 0, -110px) rotateY(-16deg) scale(0.9)',
        opacity: 0.82,
        zIndex: 20,
        pointerEvents: 'auto',
        isHero: false,
      };
    }

    // Cards further left
    if (diff < -1) {
      const clampedOffset = Math.max(diff, -3);
      return {
        transform: isReducedMotion
          ? `translateX(${clampedOffset * 35}%) scale(0.8)`
          : `translate3d(${clampedOffset * 48}%, 0, -220px) rotateY(24deg) scale(0.78)`,
        opacity: Math.max(0.1, 0.6 - Math.abs(diff) * 0.2),
        zIndex: Math.max(1, 10 - Math.abs(diff)),
        pointerEvents: 'none',
        isHero: false,
      };
    }

    // Cards further right
    const clampedOffset = Math.min(diff, 3);
    return {
      transform: isReducedMotion
        ? `translateX(${clampedOffset * 35}%) scale(0.8)`
        : `translate3d(${clampedOffset * 48}%, 0, -220px) rotateY(-24deg) scale(0.78)`,
      opacity: Math.max(0.1, 0.6 - Math.abs(diff) * 0.2),
      zIndex: Math.max(1, 10 - Math.abs(diff)),
      pointerEvents: 'none',
      isHero: false,
    };
  }

  /**
   * Factory function to create or merge card engine configurations
   */
  createCardEngineConfig(overrides?: Partial<M2CardEngineConfig>): Required<M2CardEngineConfig> {
    return {
      ...DEFAULT_M2_CARD_ENGINE_CONFIG,
      ...overrides,
    };
  }
  /**
   * Checks whether a label string matches any internal developer/system pattern.
   */
  isInternalSystemLabel(text: string): boolean {
    if (!text || typeof text !== 'string') return false;
    const trimmed = text.trim();
    return BANNED_CARD_LABELS.some((pattern) => pattern.test(trimmed));
  }

  /**
   * Strips internal developer prefixes, IDs, or version numbers from a user-facing title.
   */
  sanitizeTitle(title: string): string {
    if (!title) return '';
    return title
      .replace(/MOD-M2-[A-Z0-9-]+/gi, '')
      .replace(/v\d+\.\d+\.\d+/gi, '')
      .replace(/\[.*?\]/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  /**
   * Returns consistent responsive card classes conforming to rule 9 and 10:
   * Compact, responsive, mobile density optimized.
   */
  getCardClasses(variant: 'default' | 'interactive' | 'highlight' = 'default'): string {
    const base = 'rounded-xl border transition-colors duration-75 overflow-hidden';
    const mobilePadding = 'p-3.5 sm:p-4 md:p-5';
    const themeColors = 'bg-[var(--m2-surface,var(--theme-surface,#0f172a))] border-blue-400/10 text-[var(--m2-text,var(--theme-text,#f8fafc))] shadow-[0_6px_16px_-3px_rgba(37,99,235,0.36),0_0_12px_rgba(59,130,246,0.24)]';

    switch (variant) {
      case 'interactive':
        return `${base} ${mobilePadding} ${themeColors} hover:border-blue-300/24 hover:shadow-[0_8px_20px_-3px_rgba(37,99,235,0.45),0_0_16px_rgba(56,189,248,0.32)] cursor-pointer active:scale-[0.99]`;
      case 'highlight':
        return `${base} ${mobilePadding} bg-gradient-to-br from-[var(--m2-surface-elevated,var(--theme-surface-elevated,#1e293b))] to-[var(--m2-surface,var(--theme-surface,#0f172a))] border-blue-400/14 shadow-[0_8px_20px_-3px_rgba(29,78,216,0.42),0_0_14px_rgba(96,165,250,0.28)]`;
      case 'default':
      default:
        return `${base} ${mobilePadding} ${themeColors}`;
    }
  }

  /**
   * Formats a raw status string into a clean, human-readable user status.
   */
  formatUserStatus(status: string): { label: string; colorClass: string } {
    const upper = (status || '').toUpperCase();
    if (upper === 'ACTIVE' || upper === 'ONLINE' || upper === 'OPERATIONAL' || upper === 'READY') {
      return { label: 'Online', colorClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' };
    }
    if (upper === 'MAINTENANCE' || upper === 'WARNING' || upper === 'PENDING') {
      return { label: 'Pending', colorClass: 'text-amber-400 bg-amber-500/10 border-amber-500/30' };
    }
    if (upper === 'ERROR' || upper === 'FAILED' || upper === 'CRITICAL' || upper === 'FROZEN') {
      return { label: upper === 'FROZEN' ? 'Frozen' : 'Issue Detected', colorClass: 'text-rose-400 bg-rose-500/10 border-rose-500/30' };
    }
    return { label: status, colorClass: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30' };
  }
}

export const m2GlobalCardRuleService = new M2GlobalCardRuleService();
