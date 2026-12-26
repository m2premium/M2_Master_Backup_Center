import { AuthThemeId, AuthThemeDefinition } from '../types/authThemeTypes';

const STORAGE_KEY = 'm2_active_auth_theme';
const PLATFORM_DEFAULT_STORAGE_KEY = 'm2_platform_default_auth_theme';

export const AUTH_THEMES: Record<AuthThemeId, AuthThemeDefinition> = {
  THEME_ORIGINAL_TEAL: {
    id: 'THEME_ORIGINAL_TEAL',
    themeNumber: 1,
    name: 'Alpha Core — Cyan Emerald',
    shortTag: 'Alpha Core Cyan',
    badge: 'APPROVED DEFAULT',
    description: 'The flagship M2 AI Master ALPHA CORE login skin featuring deep black-green ambiance, neon cyan and emerald-green glassmorphism, and the permanent M2 AI holographic avatar.',
    visualFeatures: [
      'Unified ALPHA CORE holographic stage and glassmorphism panel',
      'Permanent M2 AI female android avatar on luminous circular platform',
      'Neon cyan and emerald-green high-contrast palette',
      'Segmented Sign In, Register, and Reset authentication tabs',
      'Remember Me username persistence and honest WebAuthn gating',
    ],
    colors: {
      primary: '#10E8A6',
      secondary: '#00E5FF',
      accent: '#63F2C9',
      bgGradient: 'from-[#062226]/70 via-[#031013]/95 to-[#020709]',
      cardBg: 'bg-[#041418]/85',
      border: 'border-[rgba(22,242,184,0.38)]',
      glow: 'rgba(16,232,166,0.28)',
    },
    characterName: 'M2 AI ALPHA CORE',
    characterDescription: 'Permanent M2 AI Master female android avatar standing on a holographic scanning platform.',
  },

  THEME_MODERN_ORANGE: {
    id: 'THEME_MODERN_ORANGE',
    themeNumber: 2,
    name: 'Alpha Core — Solar Amber',
    shortTag: 'Alpha Core Amber',
    badge: 'WARM SKIN',
    description: 'Alternate color skin for the unified ALPHA CORE login layout, replacing accent lighting with warm solar orange and amber while keeping the exact layout and M2 AI avatar intact.',
    visualFeatures: [
      'Exact same ALPHA CORE structural layout and panel geometry',
      'Permanent M2 AI female android avatar preserved unchanged',
      'Warm solar orange and amber neon highlights and glass borders',
      'High-contrast luminous gradient CTA and active tab indicators',
      'Theme-only swap with zero functional or security changes',
    ],
    colors: {
      primary: '#FF7A18',
      secondary: '#FFB347',
      accent: '#FF5500',
      bgGradient: 'from-[#281104]/80 via-[#120702]/95 to-[#070301]',
      cardBg: 'bg-[#170b05]/85',
      border: 'border-[rgba(255,140,56,0.38)]',
      glow: 'rgba(255,122,24,0.3)',
    },
    characterName: 'M2 AI ALPHA CORE',
    characterDescription: 'Permanent M2 AI Master female android avatar illuminated with warm amber holographic rings.',
  },

  THEME_DARK_BLUE: {
    id: 'THEME_DARK_BLUE',
    themeNumber: 3,
    name: 'Alpha Core — Cobalt Azure',
    shortTag: 'Alpha Core Cobalt',
    badge: 'CYBER SKIN',
    description: 'Alternate color skin for the unified ALPHA CORE login layout, applying deep cobalt midnight surfaces and electric azure cyan lighting around the permanent M2 AI avatar.',
    visualFeatures: [
      'Exact same ALPHA CORE structural layout and panel geometry',
      'Permanent M2 AI female android avatar preserved unchanged',
      'Deep cobalt midnight canvas with electric azure cyan lighting',
      'Frosted glassmorphic form panel with luminous edge accents',
      'Theme-only swap with zero functional or security changes',
    ],
    colors: {
      primary: '#00B4D8',
      secondary: '#48CAE4',
      accent: '#38BDF8',
      bgGradient: 'from-[#04183a]/80 via-[#020a1f]/95 to-[#01050f]',
      cardBg: 'bg-[#041028]/85',
      border: 'border-[rgba(56,189,248,0.38)]',
      glow: 'rgba(0,180,216,0.3)',
    },
    characterName: 'M2 AI ALPHA CORE',
    characterDescription: 'Permanent M2 AI Master female android avatar standing within deep azure holographic rings.',
  },

  THEME_PURPLE_NEXUS: {
    id: 'THEME_PURPLE_NEXUS',
    themeNumber: 4,
    name: 'M2 Purple Nexus',
    shortTag: 'Purple Nexus',
    badge: 'STYLE 01',
    description: 'Deep navy and black background with purple/violet neon accents, glassmorphism auth card, and 3D-inspired M2 orbital branding.',
    visualFeatures: [
      'Deep navy/black nexus backdrop with violet rim glow',
      'Glassmorphism authentication panel with crisp borders',
      '3D-inspired M2 orbital logo & permanent AI avatar stage',
      'Instant theme switching with zero functional or security changes',
      'Full keyboard accessibility and reduced-motion support',
    ],
    colors: {
      primary: '#A855F7',
      secondary: '#C084FC',
      accent: '#7C3AED',
      bgGradient: 'from-[#1e0b3a]/85 via-[#090414]/95 to-[#05030d]',
      cardBg: 'bg-[#120724]/88',
      border: 'border-[rgba(168,85,247,0.45)]',
      glow: 'rgba(168,85,247,0.32)',
    },
    characterName: 'M2 AI ALPHA CORE',
    characterDescription: 'Permanent M2 AI Master avatar illuminated by violet orbital nexus rings.',
  },

  THEME_BLUE_GALAXY: {
    id: 'THEME_BLUE_GALAXY',
    themeNumber: 5,
    name: 'M2 Blue Galaxy',
    shortTag: 'Blue Galaxy',
    badge: 'STYLE 02',
    description: 'Deep navy enterprise canvas with cyan, electric blue and indigo gradients, pure-vector Digital Earth network visual, and glassmorphism card.',
    visualFeatures: [
      'Deep navy backdrop with cyan, electric blue and purple gradients',
      'Lightweight pure-SVG Digital Earth & global network visual',
      'Modern enterprise glassmorphism authentication card',
      'Subtle GPU-only motion honoring prefers-reduced-motion',
      'Zero external image dependencies and identical auth logic',
    ],
    colors: {
      primary: '#22D3EE',
      secondary: '#3B82F6',
      accent: '#818CF8',
      bgGradient: 'from-[#0b1b3d]/85 via-[#030b1f]/95 to-[#020617]',
      cardBg: 'bg-[#060f26]/88',
      border: 'border-[rgba(56,189,248,0.45)]',
      glow: 'rgba(59,130,246,0.3)',
    },
    characterName: 'DIGITAL EARTH NETWORK',
    characterDescription: 'Vector orbital globe illustrating connected M2 Master Ecosystem Solutions applications.',
  },
};

type ThemeChangeListener = (themeId: AuthThemeId) => void;

class M2AuthThemeService {
  private static instance: M2AuthThemeService;
  private currentThemeId: AuthThemeId = 'THEME_ORIGINAL_TEAL';
  private listeners: Set<ThemeChangeListener> = new Set();

  private constructor() {
    this.restoreFromStorage();
  }

  public static getInstance(): M2AuthThemeService {
    if (!M2AuthThemeService.instance) {
      M2AuthThemeService.instance = new M2AuthThemeService();
    }
    return M2AuthThemeService.instance;
  }

  private restoreFromStorage(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const personal = window.localStorage.getItem(STORAGE_KEY) as AuthThemeId;
        if (personal && AUTH_THEMES[personal]) {
          this.currentThemeId = personal;
          return;
        }
        const platformDefault = window.localStorage.getItem(PLATFORM_DEFAULT_STORAGE_KEY) as AuthThemeId;
        if (platformDefault && AUTH_THEMES[platformDefault]) {
          this.currentThemeId = platformDefault;
          return;
        }
      }
    } catch {
      // storage unavailable
    }
    this.currentThemeId = 'THEME_ORIGINAL_TEAL';
  }

  public hasUserPreference(): boolean {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = window.localStorage.getItem(STORAGE_KEY) as AuthThemeId;
        return Boolean(saved && AUTH_THEMES[saved]);
      }
    } catch {
      // ignore
    }
    return false;
  }

  public getPlatformDefaultThemeId(): AuthThemeId {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = window.localStorage.getItem(PLATFORM_DEFAULT_STORAGE_KEY) as AuthThemeId;
        if (saved && AUTH_THEMES[saved]) return saved;
      }
    } catch {
      // ignore
    }
    return 'THEME_ORIGINAL_TEAL';
  }

  /**
   * Super Admin platform default setter.
   * NEVER overwrites an existing user's personal preference.
   */
  public setPlatformDefaultTheme(themeId: AuthThemeId): void {
    if (!AUTH_THEMES[themeId]) return;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(PLATFORM_DEFAULT_STORAGE_KEY, themeId);
      }
    } catch {
      // storage unavailable
    }
    if (!this.hasUserPreference()) {
      this.currentThemeId = themeId;
      this.notifyListeners();
    }
  }

  public clearUserPreference(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore
    }
    this.currentThemeId = this.getPlatformDefaultThemeId();
    this.notifyListeners();
  }

  public getActiveThemeId(): AuthThemeId {
    return this.currentThemeId;
  }

  public getActiveTheme(): AuthThemeDefinition {
    return AUTH_THEMES[this.currentThemeId] || AUTH_THEMES.THEME_ORIGINAL_TEAL;
  }

  public getAllThemes(): AuthThemeDefinition[] {
    return [
      AUTH_THEMES.THEME_PURPLE_NEXUS,
      AUTH_THEMES.THEME_BLUE_GALAXY,
      AUTH_THEMES.THEME_ORIGINAL_TEAL,
      AUTH_THEMES.THEME_MODERN_ORANGE,
      AUTH_THEMES.THEME_DARK_BLUE,
    ];
  }

  public setActiveTheme(themeId: AuthThemeId): void {
    if (!AUTH_THEMES[themeId]) return;
    this.currentThemeId = themeId;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, themeId);
      }
    } catch {
      // storage unavailable
    }
    this.notifyListeners();
  }

  public subscribe(listener: ThemeChangeListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => {
      try {
        listener(this.currentThemeId);
      } catch (err) {
        console.error('Error notifying auth theme listener:', err);
      }
    });
  }
}

export const m2AuthThemeService = M2AuthThemeService.getInstance();
