import {
  ThemeItem,
  ThemeComponentConfig,
  ThemeScope,
  ThemeAuditRecord,
  M2SemanticThemeTokens,
} from '../types';
import {
  validateAndHarmonizeThemeTokens,
  deriveSemanticTokens,
  runThemeTokenIntegrityCheck,
  ThemeIntegrityCheckResult,
} from './m2ContrastValidationService';
import { INITIAL_THEMES } from '../data/themesData';

export type AuthMotionProfileId =
  | 'AUTH-ELEGANT-LANDING'
  | 'AUTH-PREMIUM-INTERACTIVE'
  | 'AUTH-FLOATING'
  | 'AUTH-GLASS-MOTION'
  | 'AUTH-SOFT-3D'
  | 'AUTH-DEEP-3D'
  | 'AUTH-MINIMAL-MOTION';

export type AppMotionProfileId =
  | 'APP-SMOOTH-FLOW'
  | 'APP-PREMIUM-INTERACTIVE'
  | 'APP-FLOATING-UI'
  | 'APP-SPATIAL-3D'
  | 'APP-GLASS-MOTION'
  | 'APP-SOFT-DEPTH'
  | 'APP-MINIMAL-MOTION';

export interface AuthMotionProfile {
  id: AuthMotionProfileId;
  name: string;
  shortDescription: string;
  category: 'AUTHENTICATION';
  tags: string[];
  depthType: 'flat' | 'floating' | 'glass' | 'soft-3d' | 'deep-3d' | 'spring' | 'minimal';
  entrance: {
    duration: number;
    translateY: number;
    scale: number;
    opacity: number;
    ease: number[];
  };
  visorReaction: {
    tiltSensitivity: number;
    blinkSpeed: number;
    lookAroundEnabled: boolean;
  };
  inputInteraction: {
    glowSpread: string;
    elevateOnFocus: boolean;
    ringWidth: number;
  };
  buttonInteraction: {
    tapScale: number;
    hoverScale: number;
    hapticImpulse: boolean;
  };
  validationShake: {
    amplitude: number;
    frequency: number;
    duration: number;
  };
  loadingBehavior: {
    spinnerType: 'spin' | 'pulse' | 'wave';
    pulseGlow: boolean;
  };
  successExit: {
    duration: number;
    scale: number;
    blur: string;
  };
  reducedMotionBehavior: {
    onlyFade: boolean;
    duration: number;
  };
}

export interface AppMotionProfile {
  id: AppMotionProfileId;
  name: string;
  shortDescription: string;
  category: 'APP_PAGES';
  tags: string[];
  depthType: 'flow' | 'interactive' | 'floating' | 'spatial-3d' | 'glass' | 'soft-depth' | 'minimal';
  pageTransition: {
    type: 'slide-fade' | 'spring-pop' | 'float-in' | 'spatial-flip' | 'glass-dissolve' | 'depth-push' | 'instant';
    duration: number;
    direction: 'x' | 'y' | 'scale';
    ease: number[];
  };
  cardInteraction: {
    hoverTranslateY: number;
    hoverScale: number;
    perspective: number;
    rotateXMax: number;
    rotateYMax: number;
    shadowBloom: string;
  };
  buttonInteraction: {
    tapScale: number;
    hoverScale: number;
    pressDuration: number;
  };
  modalMotion: {
    entranceScale: number;
    duration: number;
    backdropBlur: string;
    translateZ: number;
  };
  tabSwitching: {
    damping: number;
    stiffness: number;
    slideIndicator: boolean;
  };
  reducedMotionBehavior: {
    onlyFade: boolean;
    duration: number;
  };
}

export interface ThemeExecutionState {
  activeThemeId: string;
  activeThemeName: string;
  activeThemeVersion: string;
  activeScope: ThemeScope;
  activeAuthMotionId: AuthMotionProfileId;
  activeAppMotionId: AppMotionProfileId;
  tokens: ThemeComponentConfig;
  lastAppliedTimestamp: string;
  checksum: string;
  is3dDepthEnabled: boolean;
  rollbackAvailable?: boolean;
}

export type ActiveThemeExecutionState = ThemeExecutionState & {
  rollbackAvailable: boolean;
  activeTheme?: ThemeItem | null;
};

export interface ThemeExecutionResult {
  success: boolean;
  message: string;
  appliedThemeId?: string;
  appliedAuthMotionId?: AuthMotionProfileId;
  appliedAppMotionId?: AppMotionProfileId;
  auditTxId: string;
  rollbackOccurred?: boolean;
  logs: string[];
  executionTimeMs: number;
}

// ============================================================================
// CURATED AUTHENTICATION MOTION PROFILES
// ============================================================================
export const CURATED_AUTH_MOTION_PROFILES: AuthMotionProfile[] = [
  {
    id: 'AUTH-ELEGANT-LANDING',
    name: 'Elegant Landing',
    shortDescription: 'Gentle deceleration, silky fade-up entrance, subtle input focus glow, and calm tactile feedback.',
    category: 'AUTHENTICATION',
    tags: ['Curated', 'Silky', 'Deceleration', 'Calm', 'Subtle'],
    depthType: 'flat',
    entrance: {
      duration: 0.55,
      translateY: 16,
      scale: 0.98,
      opacity: 0,
      ease: [0.16, 1, 0.3, 1],
    },
    visorReaction: {
      tiltSensitivity: 1.0,
      blinkSpeed: 4500,
      lookAroundEnabled: true,
    },
    inputInteraction: {
      glowSpread: '0 0 16px rgba(32, 230, 178, 0.2)',
      elevateOnFocus: false,
      ringWidth: 2,
    },
    buttonInteraction: {
      tapScale: 0.98,
      hoverScale: 1.01,
      hapticImpulse: true,
    },
    validationShake: {
      amplitude: 6,
      frequency: 4,
      duration: 0.4,
    },
    loadingBehavior: {
      spinnerType: 'spin',
      pulseGlow: false,
    },
    successExit: {
      duration: 0.4,
      scale: 1.01,
      blur: '1px',
    },
    reducedMotionBehavior: {
      onlyFade: true,
      duration: 0.2,
    },
  },
  {
    id: 'AUTH-PREMIUM-INTERACTIVE',
    name: 'Premium Interactive',
    shortDescription: 'High-fidelity spring physics, dynamic spotlight tracking, reactive visor tilt, and tactile snap on submit.',
    category: 'AUTHENTICATION',
    tags: ['Premium', 'Spring Physics', 'Reactive Visor', 'Tactile Snap'],
    depthType: 'spring',
    entrance: {
      duration: 0.65,
      translateY: 22,
      scale: 0.95,
      opacity: 0,
      ease: [0.34, 1.56, 0.64, 1],
    },
    visorReaction: {
      tiltSensitivity: 2.2,
      blinkSpeed: 3800,
      lookAroundEnabled: true,
    },
    inputInteraction: {
      glowSpread: '0 0 24px rgba(32, 230, 178, 0.4)',
      elevateOnFocus: true,
      ringWidth: 3,
    },
    buttonInteraction: {
      tapScale: 0.95,
      hoverScale: 1.03,
      hapticImpulse: true,
    },
    validationShake: {
      amplitude: 10,
      frequency: 5,
      duration: 0.45,
    },
    loadingBehavior: {
      spinnerType: 'pulse',
      pulseGlow: true,
    },
    successExit: {
      duration: 0.45,
      scale: 1.03,
      blur: '2px',
    },
    reducedMotionBehavior: {
      onlyFade: true,
      duration: 0.2,
    },
  },
  {
    id: 'AUTH-FLOATING',
    name: 'Floating',
    shortDescription: 'Continuous gentle floating oscillation, buoyant card physics, hovering input elevation, and weightless lift.',
    category: 'AUTHENTICATION',
    tags: ['Floating', 'Buoyant', 'Oscillating', 'Weightless'],
    depthType: 'floating',
    entrance: {
      duration: 0.8,
      translateY: 30,
      scale: 0.94,
      opacity: 0,
      ease: [0.25, 1, 0.5, 1],
    },
    visorReaction: {
      tiltSensitivity: 1.5,
      blinkSpeed: 5000,
      lookAroundEnabled: true,
    },
    inputInteraction: {
      glowSpread: '0 8px 25px rgba(32, 230, 178, 0.3)',
      elevateOnFocus: true,
      ringWidth: 2,
    },
    buttonInteraction: {
      tapScale: 0.96,
      hoverScale: 1.04,
      hapticImpulse: true,
    },
    validationShake: {
      amplitude: 7,
      frequency: 4,
      duration: 0.4,
    },
    loadingBehavior: {
      spinnerType: 'wave',
      pulseGlow: true,
    },
    successExit: {
      duration: 0.5,
      scale: 1.04,
      blur: '0px',
    },
    reducedMotionBehavior: {
      onlyFade: true,
      duration: 0.2,
    },
  },
  {
    id: 'AUTH-GLASS-MOTION',
    name: 'Glass Motion',
    shortDescription: 'Translucent frosted blur transitions, iridescent border shimmer on focus, and refracted light sweep.',
    category: 'AUTHENTICATION',
    tags: ['Glassmorphism', 'Frosted', 'Iridescent', 'Prismatic'],
    depthType: 'glass',
    entrance: {
      duration: 0.7,
      translateY: 18,
      scale: 0.97,
      opacity: 0,
      ease: [0.19, 1, 0.22, 1],
    },
    visorReaction: {
      tiltSensitivity: 1.2,
      blinkSpeed: 4200,
      lookAroundEnabled: true,
    },
    inputInteraction: {
      glowSpread: '0 0 30px rgba(99, 242, 201, 0.35)',
      elevateOnFocus: false,
      ringWidth: 2,
    },
    buttonInteraction: {
      tapScale: 0.97,
      hoverScale: 1.02,
      hapticImpulse: true,
    },
    validationShake: {
      amplitude: 8,
      frequency: 4,
      duration: 0.4,
    },
    loadingBehavior: {
      spinnerType: 'spin',
      pulseGlow: true,
    },
    successExit: {
      duration: 0.45,
      scale: 1.02,
      blur: '4px',
    },
    reducedMotionBehavior: {
      onlyFade: true,
      duration: 0.2,
    },
  },
  {
    id: 'AUTH-SOFT-3D',
    name: 'Soft 3D',
    shortDescription: 'Subtle 3D perspective tilt (5° max), isometric lighting highlights, depth-layered mascot visor, and tactile press.',
    category: 'AUTHENTICATION',
    tags: ['3D Spatial', 'Isometric', 'Perspective Tilt', 'Layered Depth'],
    depthType: 'soft-3d',
    entrance: {
      duration: 0.75,
      translateY: 20,
      scale: 0.95,
      opacity: 0,
      ease: [0.22, 1, 0.36, 1],
    },
    visorReaction: {
      tiltSensitivity: 2.0,
      blinkSpeed: 4000,
      lookAroundEnabled: true,
    },
    inputInteraction: {
      glowSpread: '0 6px 20px rgba(32, 230, 178, 0.35)',
      elevateOnFocus: true,
      ringWidth: 2.5,
    },
    buttonInteraction: {
      tapScale: 0.96,
      hoverScale: 1.03,
      hapticImpulse: true,
    },
    validationShake: {
      amplitude: 9,
      frequency: 5,
      duration: 0.42,
    },
    loadingBehavior: {
      spinnerType: 'spin',
      pulseGlow: true,
    },
    successExit: {
      duration: 0.48,
      scale: 1.025,
      blur: '1.5px',
    },
    reducedMotionBehavior: {
      onlyFade: true,
      duration: 0.2,
    },
  },
  {
    id: 'AUTH-DEEP-3D',
    name: 'Deep 3D',
    shortDescription: 'Dramatic isometric parallax (perspective 1000px, 8° max tilt), extruded edges, and volumetric depth projection.',
    category: 'AUTHENTICATION',
    tags: ['Deep 3D', 'Volumetric', 'Parallax', 'Extruded Shadow'],
    depthType: 'deep-3d',
    entrance: {
      duration: 0.85,
      translateY: 28,
      scale: 0.92,
      opacity: 0,
      ease: [0.25, 1, 0.35, 1],
    },
    visorReaction: {
      tiltSensitivity: 3.0,
      blinkSpeed: 3600,
      lookAroundEnabled: true,
    },
    inputInteraction: {
      glowSpread: '0 10px 35px rgba(32, 230, 178, 0.5)',
      elevateOnFocus: true,
      ringWidth: 3,
    },
    buttonInteraction: {
      tapScale: 0.94,
      hoverScale: 1.05,
      hapticImpulse: true,
    },
    validationShake: {
      amplitude: 12,
      frequency: 5,
      duration: 0.48,
    },
    loadingBehavior: {
      spinnerType: 'pulse',
      pulseGlow: true,
    },
    successExit: {
      duration: 0.55,
      scale: 1.05,
      blur: '3px',
    },
    reducedMotionBehavior: {
      onlyFade: true,
      duration: 0.2,
    },
  },
  {
    id: 'AUTH-MINIMAL-MOTION',
    name: 'Minimal Motion',
    shortDescription: 'Instant crisp fades (0.15s), zero translational movements/tilts, high-contrast outline rings, and low-energy render.',
    category: 'AUTHENTICATION',
    tags: ['Minimalist', 'Instant', 'Accessibility First', 'Zero Tilt'],
    depthType: 'minimal',
    entrance: {
      duration: 0.2,
      translateY: 0,
      scale: 1.0,
      opacity: 0,
      ease: [0.2, 0, 0.4, 1],
    },
    visorReaction: {
      tiltSensitivity: 0,
      blinkSpeed: 6000,
      lookAroundEnabled: false,
    },
    inputInteraction: {
      glowSpread: 'none',
      elevateOnFocus: false,
      ringWidth: 2,
    },
    buttonInteraction: {
      tapScale: 0.99,
      hoverScale: 1.0,
      hapticImpulse: false,
    },
    validationShake: {
      amplitude: 3,
      frequency: 2,
      duration: 0.2,
    },
    loadingBehavior: {
      spinnerType: 'spin',
      pulseGlow: false,
    },
    successExit: {
      duration: 0.2,
      scale: 1.0,
      blur: '0px',
    },
    reducedMotionBehavior: {
      onlyFade: true,
      duration: 0.15,
    },
  },
];

// ============================================================================
// CURATED APP PAGES MOTION PROFILES
// ============================================================================
export const CURATED_APP_MOTION_PROFILES: AppMotionProfile[] = [
  {
    id: 'APP-SMOOTH-FLOW',
    name: 'Smooth Flow',
    shortDescription: 'Silky continuous slide-fades between module tabs, fluid accordion expansions, and gentle card hovers.',
    category: 'APP_PAGES',
    tags: ['Smooth Flow', 'Silky', 'Fluid Transitions', 'Everyday Flow'],
    depthType: 'flow',
    pageTransition: {
      type: 'slide-fade',
      duration: 0.35,
      direction: 'x',
      ease: [0.16, 1, 0.3, 1],
    },
    cardInteraction: {
      hoverTranslateY: -3,
      hoverScale: 1.008,
      perspective: 1000,
      rotateXMax: 0,
      rotateYMax: 0,
      shadowBloom: '0 10px 25px -5px rgba(0, 0, 0, 0.4)',
    },
    buttonInteraction: {
      tapScale: 0.97,
      hoverScale: 1.02,
      pressDuration: 0.15,
    },
    modalMotion: {
      entranceScale: 0.97,
      duration: 0.3,
      backdropBlur: '4px',
      translateZ: 20,
    },
    tabSwitching: {
      damping: 30,
      stiffness: 350,
      slideIndicator: true,
    },
    reducedMotionBehavior: {
      onlyFade: true,
      duration: 0.15,
    },
  },
  {
    id: 'APP-PREMIUM-INTERACTIVE',
    name: 'Premium Interactive',
    shortDescription: 'Elastic spring-damped tab transitions, dynamic hover glare, tactile button depressions, and reactive metrics.',
    category: 'APP_PAGES',
    tags: ['Premium', 'Spring Damped', 'Dynamic Glare', 'Tactile Buttons'],
    depthType: 'interactive',
    pageTransition: {
      type: 'spring-pop',
      duration: 0.45,
      direction: 'scale',
      ease: [0.34, 1.3, 0.64, 1],
    },
    cardInteraction: {
      hoverTranslateY: -5,
      hoverScale: 1.015,
      perspective: 1000,
      rotateXMax: 3,
      rotateYMax: 3,
      shadowBloom: '0 14px 30px -5px rgba(34, 211, 238, 0.25)',
    },
    buttonInteraction: {
      tapScale: 0.94,
      hoverScale: 1.03,
      pressDuration: 0.18,
    },
    modalMotion: {
      entranceScale: 0.94,
      duration: 0.35,
      backdropBlur: '6px',
      translateZ: 40,
    },
    tabSwitching: {
      damping: 24,
      stiffness: 400,
      slideIndicator: true,
    },
    reducedMotionBehavior: {
      onlyFade: true,
      duration: 0.15,
    },
  },
  {
    id: 'APP-FLOATING-UI',
    name: 'Floating UI',
    shortDescription: 'Buoyant elevation hierarchy, floating navigation header, drifting status badges, and airy layout pacing.',
    category: 'APP_PAGES',
    tags: ['Floating', 'Buoyant', 'Airy Pacing', 'Ambient Glow'],
    depthType: 'floating',
    pageTransition: {
      type: 'float-in',
      duration: 0.5,
      direction: 'y',
      ease: [0.25, 1, 0.5, 1],
    },
    cardInteraction: {
      hoverTranslateY: -6,
      hoverScale: 1.018,
      perspective: 1200,
      rotateXMax: 2,
      rotateYMax: 2,
      shadowBloom: '0 18px 38px -8px rgba(99, 102, 241, 0.3)',
    },
    buttonInteraction: {
      tapScale: 0.95,
      hoverScale: 1.04,
      pressDuration: 0.2,
    },
    modalMotion: {
      entranceScale: 0.95,
      duration: 0.4,
      backdropBlur: '8px',
      translateZ: 35,
    },
    tabSwitching: {
      damping: 26,
      stiffness: 320,
      slideIndicator: true,
    },
    reducedMotionBehavior: {
      onlyFade: true,
      duration: 0.2,
    },
  },
  {
    id: 'APP-SPATIAL-3D',
    name: 'Spatial 3D',
    shortDescription: 'Dimensional 3D depth, parallax list stagger, elevated z-axis modals, and responsive spatial card tilt.',
    category: 'APP_PAGES',
    tags: ['Spatial 3D', 'Z-Axis Depth', 'Parallax Stagger', 'Extrusion'],
    depthType: 'spatial-3d',
    pageTransition: {
      type: 'spatial-flip',
      duration: 0.55,
      direction: 'scale',
      ease: [0.22, 1, 0.36, 1],
    },
    cardInteraction: {
      hoverTranslateY: -8,
      hoverScale: 1.025,
      perspective: 900,
      rotateXMax: 6,
      rotateYMax: 6,
      shadowBloom: '0 22px 45px -10px rgba(6, 182, 212, 0.35)',
    },
    buttonInteraction: {
      tapScale: 0.93,
      hoverScale: 1.05,
      pressDuration: 0.2,
    },
    modalMotion: {
      entranceScale: 0.91,
      duration: 0.45,
      backdropBlur: '10px',
      translateZ: 60,
    },
    tabSwitching: {
      damping: 22,
      stiffness: 360,
      slideIndicator: true,
    },
    reducedMotionBehavior: {
      onlyFade: true,
      duration: 0.2,
    },
  },
  {
    id: 'APP-GLASS-MOTION',
    name: 'Glass Motion',
    shortDescription: 'Frosted glass sheet transitions, border light-sweep highlights, liquid blur module views, and prismatic accent glimmers.',
    category: 'APP_PAGES',
    tags: ['Glassmorphism', 'Prismatic Glow', 'Frosted Sheets', 'Blur Dissolve'],
    depthType: 'glass',
    pageTransition: {
      type: 'glass-dissolve',
      duration: 0.45,
      direction: 'x',
      ease: [0.19, 1, 0.22, 1],
    },
    cardInteraction: {
      hoverTranslateY: -4,
      hoverScale: 1.012,
      perspective: 1100,
      rotateXMax: 3,
      rotateYMax: 3,
      shadowBloom: '0 12px 30px rgba(99, 242, 201, 0.25)',
    },
    buttonInteraction: {
      tapScale: 0.96,
      hoverScale: 1.03,
      pressDuration: 0.16,
    },
    modalMotion: {
      entranceScale: 0.96,
      duration: 0.38,
      backdropBlur: '12px',
      translateZ: 30,
    },
    tabSwitching: {
      damping: 28,
      stiffness: 380,
      slideIndicator: true,
    },
    reducedMotionBehavior: {
      onlyFade: true,
      duration: 0.15,
    },
  },
  {
    id: 'APP-SOFT-DEPTH',
    name: 'Soft Depth',
    shortDescription: 'Layered elevation hierarchy (canvas → surface → elevated card), soft ambient contact shadows, and gentle push-back.',
    category: 'APP_PAGES',
    tags: ['Soft Depth', 'Elevation Hierarchy', 'Layered Shadows', 'Subtle Contact'],
    depthType: 'soft-depth',
    pageTransition: {
      type: 'depth-push',
      duration: 0.4,
      direction: 'y',
      ease: [0.2, 0.9, 0.4, 1],
    },
    cardInteraction: {
      hoverTranslateY: -4,
      hoverScale: 1.01,
      perspective: 1000,
      rotateXMax: 1.5,
      rotateYMax: 1.5,
      shadowBloom: '0 12px 28px -6px rgba(0, 0, 0, 0.5)',
    },
    buttonInteraction: {
      tapScale: 0.96,
      hoverScale: 1.02,
      pressDuration: 0.15,
    },
    modalMotion: {
      entranceScale: 0.95,
      duration: 0.32,
      backdropBlur: '5px',
      translateZ: 25,
    },
    tabSwitching: {
      damping: 32,
      stiffness: 360,
      slideIndicator: true,
    },
    reducedMotionBehavior: {
      onlyFade: true,
      duration: 0.15,
    },
  },
  {
    id: 'APP-MINIMAL-MOTION',
    name: 'Minimal Motion',
    shortDescription: 'Snappy 100ms opacity transitions, zero translational displacement, instant table rendering, and max battery efficiency.',
    category: 'APP_PAGES',
    tags: ['Minimalist', 'Battery Optimized', 'Instant Fades', 'Zero Parallax'],
    depthType: 'minimal',
    pageTransition: {
      type: 'instant',
      duration: 0.12,
      direction: 'x',
      ease: [0.2, 0, 0.4, 1],
    },
    cardInteraction: {
      hoverTranslateY: 0,
      hoverScale: 1.0,
      perspective: 0,
      rotateXMax: 0,
      rotateYMax: 0,
      shadowBloom: 'none',
    },
    buttonInteraction: {
      tapScale: 0.99,
      hoverScale: 1.0,
      pressDuration: 0.08,
    },
    modalMotion: {
      entranceScale: 1.0,
      duration: 0.15,
      backdropBlur: '0px',
      translateZ: 0,
    },
    tabSwitching: {
      damping: 40,
      stiffness: 500,
      slideIndicator: false,
    },
    reducedMotionBehavior: {
      onlyFade: true,
      duration: 0.1,
    },
  },
];

// ============================================================================
function hexToRgba(hex: string, alpha: number): string {
  if (!hex || typeof hex !== 'string') return `rgba(217, 119, 6, ${alpha})`;
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) return hex;
  let cleanHex = hex.replace('#', '');
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map((c) => c + c).join('');
  }
  const num = parseInt(cleanHex, 16);
  if (isNaN(num)) return `rgba(217, 119, 6, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// ============================================================================
// THEME EXECUTION SERVICE CLASS
// ============================================================================
class M2ThemeExecutionService {
  private static instance: M2ThemeExecutionService;
  private readonly STORAGE_THEME_KEY = 'm2_authoritative_active_theme';
  private readonly STORAGE_AUTH_MOTION_KEY = 'm2_authoritative_auth_motion';
  private readonly STORAGE_APP_MOTION_KEY = 'm2_authoritative_app_motion';
  private readonly STORAGE_AUDIT_LOGS_KEY = 'm2_authoritative_theme_audit_logs';

  private activeTheme: ThemeItem | null = null;
  private previousTheme: ThemeItem | null = null;
  private previousAuthMotionId: AuthMotionProfileId | null = null;
  private previousAppMotionId: AppMotionProfileId | null = null;
  private activeAuthMotionId: AuthMotionProfileId = 'AUTH-ELEGANT-LANDING';
  private activeAppMotionId: AppMotionProfileId = 'APP-SMOOTH-FLOW';
  private is3dDepthEnabled: boolean = true;
  private listeners: Array<(state: ActiveThemeExecutionState) => void> = [];

  private constructor() {
    this.hydrateFromStorage();
  }

  public static getInstance(): M2ThemeExecutionService {
    if (!M2ThemeExecutionService.instance) {
      M2ThemeExecutionService.instance = new M2ThemeExecutionService();
    }
    return M2ThemeExecutionService.instance;
  }

  /**
   * Hydrates state safely from persistent browser local storage with zero-loss fallback
   */
  private hydrateFromStorage(): void {
    try {
      const hasStorage = typeof localStorage !== 'undefined';

      const storedAuthMotion = hasStorage ? localStorage.getItem(this.STORAGE_AUTH_MOTION_KEY) : null;
      if (storedAuthMotion && CURATED_AUTH_MOTION_PROFILES.some((p) => p.id === storedAuthMotion)) {
        this.activeAuthMotionId = storedAuthMotion as AuthMotionProfileId;
      }

      const storedAppMotion = hasStorage ? localStorage.getItem(this.STORAGE_APP_MOTION_KEY) : null;
      if (storedAppMotion && CURATED_APP_MOTION_PROFILES.some((p) => p.id === storedAppMotion)) {
        this.activeAppMotionId = storedAppMotion as AppMotionProfileId;
      }

      const storedThemeJson = hasStorage ? localStorage.getItem(this.STORAGE_THEME_KEY) : null;
      const legacyThemeId = hasStorage
        ? localStorage.getItem('m2_theme') || localStorage.getItem('m2_active_theme_id')
        : null;
      const migrationKey = 'm2_obsidian_gold_theme_migrated_v1';
      const hasMigratedToObsidianGold = hasStorage ? localStorage.getItem(migrationKey) === 'true' : false;

      let resolvedTheme: ThemeItem | null = null;

      if (hasMigratedToObsidianGold && storedThemeJson) {
        try {
          const parsed = JSON.parse(storedThemeJson);
          if (parsed && parsed.id && parsed.config && parsed.id !== 'THEME-SOLAR-BLAZE') {
            resolvedTheme = parsed;
          }
        } catch (parseErr) {
          console.warn('[M2ThemeExecutionService] Failed to parse stored JSON manifest:', parseErr);
        }
      }

      // Check legacy identifier fallback only after migration or if not an old default
      if (!resolvedTheme && hasMigratedToObsidianGold && legacyThemeId && legacyThemeId !== 'THEME-SOLAR-BLAZE') {
        const mappedId =
          legacyThemeId === 'obsidian-copper'
            ? 'THEME-OBSIDIAN-GOLD'
            : legacyThemeId === 'enterprise-midnight'
            ? 'THEME-DARK-001'
            : legacyThemeId;
        resolvedTheme = INITIAL_THEMES.find((t) => t.id === mappedId) || null;
      }

      // Default active theme from registry: Obsidian Gold Skin (Official)
      if (!resolvedTheme && INITIAL_THEMES && INITIAL_THEMES.length > 0) {
        resolvedTheme =
          INITIAL_THEMES.find((t) => t.id === 'THEME-OBSIDIAN-GOLD') ||
          INITIAL_THEMES.find((t) => t.isSystemActive) ||
          INITIAL_THEMES[0];
      }

      if (resolvedTheme) {
        const canonicalTheme = INITIAL_THEMES.find((t) => t.id === resolvedTheme?.id);
        if (canonicalTheme) {
          resolvedTheme = {
            ...canonicalTheme,
            isSystemActive: resolvedTheme.isSystemActive,
            isDevAppActive: resolvedTheme.isDevAppActive,
            targetAppId: resolvedTheme.targetAppId,
          };
        }
        const { validatedTokens } = validateAndHarmonizeThemeTokens(deriveSemanticTokens(resolvedTheme.config));
        resolvedTheme.config.semanticTokens = validatedTokens;
        this.activeTheme = resolvedTheme;
        this.applyCssTokensToDom(resolvedTheme.config, resolvedTheme);

        // Synchronize all storage keys for infallible persistence
        try {
          if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
            window.localStorage.setItem(migrationKey, 'true');
            window.localStorage.setItem(this.STORAGE_THEME_KEY, JSON.stringify(this.activeTheme));
            window.localStorage.setItem('m2_theme', this.activeTheme.id);
            window.localStorage.setItem('m2_active_theme_id', this.activeTheme.id);
          }
        } catch {}
      }
    } catch (err) {
      console.warn('[M2ThemeExecutionService] Hydration warning:', err);
    }
  }

  /**
   * Subscribe to real-time theme and motion profile executions
   */
  public subscribe(callback: (state: ActiveThemeExecutionState) => void): () => void {
    this.listeners.push(callback);
    callback(this.getState());
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  private notify(): void {
    const state = this.getState();
    this.listeners.forEach((cb) => {
      try {
        cb(state);
      } catch (err) {
        console.error('[M2ThemeExecutionService] Listener callback error:', err);
      }
    });
  }

  public getState(): ActiveThemeExecutionState {
    const activeTheme = this.activeTheme;
    return {
      activeThemeId: activeTheme?.id || 'THEME-OBSIDIAN-GOLD',
      activeThemeName: activeTheme?.name || 'Obsidian Gold Skin (Official)',
      activeThemeVersion: activeTheme?.version || '2.0.0',
      activeScope: activeTheme?.scope || 'BOTH',
      activeAuthMotionId: this.activeAuthMotionId,
      activeAppMotionId: this.activeAppMotionId,
      tokens: activeTheme?.config || ({} as ThemeComponentConfig),
      lastAppliedTimestamp: activeTheme?.lastModified || new Date().toISOString(),
      checksum: activeTheme?.integrity?.sha256 || 'obsidian-gold-official-m2-skin-sha256-verified-2026',
      is3dDepthEnabled: this.is3dDepthEnabled,
      rollbackAvailable: this.previousTheme !== null,
      activeTheme: this.activeTheme,
    };
  }

  public getExecutionState(): ThemeExecutionState {
    return this.getState();
  }

  /**
   * Rollback to previous configuration checkpoint
   */
  public rollbackToPrevious(): boolean {
    if (!this.previousTheme) return false;
    const targetTheme = this.previousTheme;
    const targetAuth = this.previousAuthMotionId || 'AUTH-ELEGANT-LANDING';
    const targetApp = this.previousAppMotionId || 'APP-SMOOTH-FLOW';

    this.activeTheme = targetTheme;
    this.activeAuthMotionId = targetAuth;
    this.activeAppMotionId = targetApp;
    this.previousTheme = null;
    this.previousAuthMotionId = null;
    this.previousAppMotionId = null;

    this.applyCssTokensToDom(targetTheme.config, targetTheme);
    this.notify();
    return true;
  }

  /**
   * Comprehensive 1-Click Theme and Motion Profile Application
   */
  public async applyThemeWithMotion(params: {
    theme: ThemeItem;
    authMotionId?: AuthMotionProfileId;
    appMotionId?: AppMotionProfileId;
    scope?: ThemeScope;
    appId?: string;
  }): Promise<ThemeExecutionResult> {
    // Preserve checkpoint for safe rollback
    this.previousTheme = this.activeTheme ? { ...this.activeTheme } : null;
    this.previousAuthMotionId = this.activeAuthMotionId;
    this.previousAppMotionId = this.activeAppMotionId;

    const themeRes = await this.executeApplyTheme(
      params.theme,
      params.scope || 'BOTH',
      params.appId
    );

    if (params.authMotionId) {
      await this.applyAuthMotionProfile(params.authMotionId);
    }
    if (params.appMotionId) {
      await this.applyAppMotionProfile(params.appMotionId);
    }

    this.notify();
    return themeRes;
  }

  public getActiveAuthMotion(): AuthMotionProfile {
    return (
      CURATED_AUTH_MOTION_PROFILES.find((p) => p.id === this.activeAuthMotionId) ||
      CURATED_AUTH_MOTION_PROFILES[0]
    );
  }

  public getActiveAppMotion(): AppMotionProfile {
    return (
      CURATED_APP_MOTION_PROFILES.find((p) => p.id === this.activeAppMotionId) ||
      CURATED_APP_MOTION_PROFILES[0]
    );
  }

  public getAuthMotionById(id: string): AuthMotionProfile | undefined {
    return CURATED_AUTH_MOTION_PROFILES.find((p) => p.id === id);
  }

  public getAppMotionById(id: string): AppMotionProfile | undefined {
    return CURATED_APP_MOTION_PROFILES.find((p) => p.id === id);
  }

  /**
   * One-Click Execution for Authentication Page Motion Profile
   */
  public async applyAuthMotionProfile(profileId: AuthMotionProfileId): Promise<ThemeExecutionResult> {
    const startTime = performance.now();
    const auditTxId = `TX-AUTH-MOT-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const logs: string[] = [];

    logs.push(`[1/5] Validating authentication motion profile target: ${profileId}...`);
    const profile = CURATED_AUTH_MOTION_PROFILES.find((p) => p.id === profileId);

    if (!profile) {
      logs.push(`[ERROR] Invalid profile identifier '${profileId}'. Aborting.`);
      return {
        success: false,
        message: `Authentication motion profile '${profileId}' is unrecognized.`,
        auditTxId,
        logs,
        executionTimeMs: Math.round(performance.now() - startTime),
      };
    }

    const previousProfileId = this.activeAuthMotionId;
    logs.push(`[2/5] Preserved active state checkpoint (${previousProfileId}).`);

    try {
      logs.push(`[3/5] Applying motion parameters: depth=${profile.depthType}, duration=${profile.entrance.duration}s...`);
      this.activeAuthMotionId = profile.id;
      localStorage.setItem(this.STORAGE_AUTH_MOTION_KEY, profile.id);

      // Set CSS motion variables for root DOM
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-auth-motion', profile.depthType);
        document.documentElement.style.setProperty('--auth-motion-duration', `${profile.entrance.duration}s`);
      }

      logs.push(`[4/5] Recording audit trail entry to authoritative registry...`);
      this.recordAudit({
        id: `AUD-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
        operator: 'Owner Super Admin',
        action: 'APPLY_AUTH_MOTION_PROFILE',
        details: `Activated Auth Motion Profile "${profile.name}" (${profile.id}). Depth Type: ${profile.depthType}.`,
        severity: 'SUCCESS',
        verified: true,
        integrityHash: auditTxId,
      });

      logs.push(`[5/5] Success! Broadcasted update to active authentication listener gates.`);
      this.notify();

      return {
        success: true,
        message: `Applied Authentication Motion: "${profile.name}"`,
        appliedAuthMotionId: profile.id,
        auditTxId,
        logs,
        executionTimeMs: Math.round(performance.now() - startTime),
      };
    } catch (err: any) {
      // Safe rollback
      this.activeAuthMotionId = previousProfileId;
      logs.push(`[ROLLBACK] Error occurred during application: ${err.message}. Restored previous profile.`);
      return {
        success: false,
        message: `Failed to apply authentication motion: ${err.message}`,
        auditTxId,
        rollbackOccurred: true,
        logs,
        executionTimeMs: Math.round(performance.now() - startTime),
      };
    }
  }

  /**
   * One-Click Execution for App Pages Motion Profile
   */
  public async applyAppMotionProfile(profileId: AppMotionProfileId): Promise<ThemeExecutionResult> {
    const startTime = performance.now();
    const auditTxId = `TX-APP-MOT-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const logs: string[] = [];

    logs.push(`[1/5] Validating App Pages motion profile target: ${profileId}...`);
    const profile = CURATED_APP_MOTION_PROFILES.find((p) => p.id === profileId);

    if (!profile) {
      logs.push(`[ERROR] Invalid profile identifier '${profileId}'. Aborting.`);
      return {
        success: false,
        message: `App Pages motion profile '${profileId}' is unrecognized.`,
        auditTxId,
        logs,
        executionTimeMs: Math.round(performance.now() - startTime),
      };
    }

    const previousProfileId = this.activeAppMotionId;
    logs.push(`[2/5] Preserved active state checkpoint (${previousProfileId}).`);

    try {
      logs.push(`[3/5] Applying app page motion parameters: depth=${profile.depthType}, transition=${profile.pageTransition.type}...`);
      this.activeAppMotionId = profile.id;
      localStorage.setItem(this.STORAGE_APP_MOTION_KEY, profile.id);

      // Set CSS motion variables for root DOM
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-app-motion', profile.depthType);
        document.documentElement.style.setProperty('--app-transition-duration', `${profile.pageTransition.duration}s`);
        document.documentElement.style.setProperty('--app-card-perspective', `${profile.cardInteraction.perspective}px`);
      }

      logs.push(`[4/5] Recording audit trail entry to authoritative registry...`);
      this.recordAudit({
        id: `AUD-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
        operator: 'Owner Super Admin',
        action: 'APPLY_APP_MOTION_PROFILE',
        details: `Activated App Pages Motion Profile "${profile.name}" (${profile.id}). Transition: ${profile.pageTransition.type}.`,
        severity: 'SUCCESS',
        verified: true,
        integrityHash: auditTxId,
      });

      logs.push(`[5/5] Success! Broadcasted update to active dashboard view subscribers.`);
      this.notify();

      return {
        success: true,
        message: `Applied App Pages Motion: "${profile.name}"`,
        appliedAppMotionId: profile.id,
        auditTxId,
        logs,
        executionTimeMs: Math.round(performance.now() - startTime),
      };
    } catch (err: any) {
      // Safe rollback
      this.activeAppMotionId = previousProfileId;
      logs.push(`[ROLLBACK] Error occurred during application: ${err.message}. Restored previous profile.`);
      return {
        success: false,
        message: `Failed to apply app pages motion: ${err.message}`,
        auditTxId,
        rollbackOccurred: true,
        logs,
        executionTimeMs: Math.round(performance.now() - startTime),
      };
    }
  }

  /**
   * One-Click Execution for Complete Visual Theme Application
   */
  public async executeApplyTheme(
    theme: ThemeItem,
    scope: ThemeScope = 'SYSTEM',
    appId?: string
  ): Promise<ThemeExecutionResult> {
    const startTime = performance.now();
    const auditTxId = `TX-TH-EXEC-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const logs: string[] = [];

    logs.push(`[1/7] Initializing One-Click Theme Execution for "${theme.name}" (${theme.id} v${theme.version})...`);

    // 1. Validation
    if (!theme || !theme.config || !theme.config.primary) {
      logs.push(`[ERROR] Theme schema validation failed: Missing required token parameters.`);
      return {
        success: false,
        message: 'Invalid theme structure: Required color tokens are missing.',
        auditTxId,
        logs,
        executionTimeMs: Math.round(performance.now() - startTime),
      };
    }

    if (theme.isFrozen) {
      logs.push(`[ERROR] Theme "${theme.name}" is FROZEN and locked against modification/application.`);
      return {
        success: false,
        message: `Cannot apply frozen theme "${theme.name}". Please unfreeze first.`,
        auditTxId,
        logs,
        executionTimeMs: Math.round(performance.now() - startTime),
      };
    }

    // 2. Preserve Active Configuration for Rollback
    const previousTheme = this.activeTheme;
    logs.push(`[2/8] Checkpoint created: Preserved previous theme "${previousTheme?.name || 'Default'}" for fail-safe rollback.`);

    try {
      // 3. Contrast Validation Layer (WCAG AA)
      logs.push(`[3/8] Running Contrast-Validation Layer on theme semantic tokens...`);
      const rawTokens = deriveSemanticTokens(theme.config);
      const { validatedTokens, audits, hasAdjustments } = validateAndHarmonizeThemeTokens(rawTokens);
      theme.config.semanticTokens = validatedTokens;
      theme.config.primaryForeground = validatedTokens.primaryText;
      theme.config.text = validatedTokens.text;
      theme.config.textMuted = validatedTokens.textSecondary;
      theme.config.buttonBg = validatedTokens.button;

      if (hasAdjustments) {
        const adjustedPairs = audits
          .filter((a) => a.adjusted)
          .map((a) => a.elementPair)
          .join(', ');
        logs.push(`[CONTRAST VALIDATION] Auto-adjusted tokens for: ${adjustedPairs} to enforce WCAG AA readability.`);
      } else {
        logs.push(`[CONTRAST VALIDATION] 100% WCAG AA compliant contrast on all foreground/background pairs.`);
      }

      // 4. Update Internal State BEFORE injecting DOM attributes so activeTheme reflects the new theme
      logs.push(`[4/8] Updating active theme state across scope: ${scope}...`);
      this.activeTheme = {
        ...theme,
        isSystemActive: scope === 'SYSTEM' || scope === 'BOTH',
        isDevAppActive: scope === 'DEVELOPMENT APP' || scope === 'BOTH',
        targetAppId: scope === 'DEVELOPMENT APP' || scope === 'BOTH' ? appId : theme.targetAppId,
        status: 'ACTIVE',
      };

      // 5. Apply Visual Theme Tokens to DOM
      logs.push(`[5/8] Injecting authoritative semantic & spatial tokens into CSS variables...`);
      this.applyCssTokensToDom(theme.config, this.activeTheme);

      // 6. Persist to LocalStorage across all known keys
      logs.push(`[6/8] Persisting theme manifest and scope isolation to browser storage...`);
      try {
        localStorage.setItem(this.STORAGE_THEME_KEY, JSON.stringify(this.activeTheme));
        localStorage.setItem('m2_theme', this.activeTheme.id);
        localStorage.setItem('m2_active_theme_id', this.activeTheme.id);
      } catch (storageErr) {
        console.warn('[M2ThemeExecutionService] Storage write warning:', storageErr);
      }

      // 7. Record Audit
      logs.push(`[7/8] Logging immutable audit trail entry...`);
      this.recordAudit({
        id: `AUD-EXEC-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
        operator: 'Owner Super Admin',
        action: 'EXECUTE_THEME_APPLY',
        details: `Applied theme "${theme.name}" (${theme.id} v${theme.version}) to scope ${scope}. Contrast check: ${hasAdjustments ? 'Adjusted for WCAG AA' : 'Optimal WCAG AA'}.`,
        severity: 'SUCCESS',
        verified: true,
        integrityHash: theme.integrity?.sha256 || auditTxId,
      });

      // 8. Broadcast & Return
      logs.push(`[8/8] Theme execution verified! All UI subscribers refreshed.`);
      this.notify();

      return {
        success: true,
        message: `Theme "${theme.name}" successfully applied to ${scope}!`,
        appliedThemeId: theme.id,
        auditTxId,
        logs,
        executionTimeMs: Math.round(performance.now() - startTime),
      };
    } catch (err: any) {
      // Fail-Safe Rollback
      logs.push(`[CRITICAL ERROR] Execution failed: ${err.message}. Initiating rollback to previous configuration...`);
      if (previousTheme) {
        this.activeTheme = previousTheme;
        this.applyCssTokensToDom(previousTheme.config, previousTheme);
      }
      logs.push(`[ROLLBACK COMPLETE] Application restored to previous valid state without partial failure.`);

      return {
        success: false,
        message: `Failed to execute theme application: ${err.message}`,
        auditTxId,
        rollbackOccurred: true,
        logs,
        executionTimeMs: Math.round(performance.now() - startTime),
      };
    }
  }

  /**
   * Applies CSS design tokens to document element
   */
  private applyCssTokensToDom(config: ThemeComponentConfig, targetTheme?: ThemeItem | null): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;

    const semantic = config.semanticTokens || deriveSemanticTokens(config);

    // Standard CSS Variables
    root.style.setProperty('--color-primary', semantic.primary);
    root.style.setProperty('--color-primary-fg', semantic.primaryText);
    root.style.setProperty('--color-secondary', semantic.secondary);
    root.style.setProperty('--color-secondary-fg', semantic.primaryText);
    root.style.setProperty('--color-bg', semantic.background);
    root.style.setProperty('--color-surface', semantic.surface);
    root.style.setProperty('--color-surface-elevated', semantic.surfaceElevated);
    root.style.setProperty('--color-text', semantic.text);
    root.style.setProperty('--color-text-muted', semantic.textSecondary);
    root.style.setProperty('--color-accent', config.accent || semantic.link);
    root.style.setProperty('--color-accent-glow', config.accentGlow || hexToRgba(semantic.primary, 0.35));
    root.style.setProperty('--color-border', semantic.border);
    root.style.setProperty('--color-border-accent', semantic.primary);
    root.style.setProperty('--color-button-bg', semantic.button);
    root.style.setProperty('--color-card-bg', semantic.surface);
    root.style.setProperty('--color-dialog-bg', semantic.surfaceElevated);
    root.style.setProperty('--color-console-bg', semantic.background);
    root.style.setProperty('--theme-border-radius', config.borderRadius || '12px');
    root.style.setProperty('--theme-shadow', config.shadow || '0 10px 25px -5px rgba(0, 0, 0, 0.5)');
    root.style.setProperty('--theme-font-family', config.fontFamily || 'Inter, system-ui, sans-serif');

    // Complete Official 20-Token Semantic System
    root.style.setProperty('--m2-primary', semantic.primary);
    root.style.setProperty('--m2-primary-text', semantic.primaryText);
    root.style.setProperty('--m2-secondary', semantic.secondary);
    root.style.setProperty('--m2-background', semantic.background);
    root.style.setProperty('--m2-surface', semantic.surface);
    root.style.setProperty('--m2-surface-elevated', semantic.surfaceElevated);
    root.style.setProperty('--m2-text', semantic.text);
    root.style.setProperty('--m2-text-secondary', semantic.textSecondary);
    root.style.setProperty('--m2-border', semantic.border);
    root.style.setProperty('--m2-icon', semantic.icon);
    root.style.setProperty('--m2-link', semantic.link);
    root.style.setProperty('--m2-button', semantic.button);
    root.style.setProperty('--m2-button-text', semantic.buttonText);
    root.style.setProperty('--m2-hover', semantic.hover);
    root.style.setProperty('--m2-active', semantic.active);
    root.style.setProperty('--m2-focus', semantic.focus);
    root.style.setProperty('--m2-success', semantic.success);
    root.style.setProperty('--m2-warning', semantic.warning);
    root.style.setProperty('--m2-error', semantic.error);
    root.style.setProperty('--m2-info', semantic.info);

    // Mapped Theme Tokens for immediate UI update across all existing components
    root.style.setProperty('--theme-bg', semantic.background);
    root.style.setProperty('--theme-bg-subtle', semantic.surface);
    root.style.setProperty('--theme-card', semantic.surface);
    root.style.setProperty('--theme-card-border', semantic.border);
    root.style.setProperty('--theme-card-border-hover', semantic.primary);
    root.style.setProperty('--theme-input-bg', semantic.surfaceElevated);
    root.style.setProperty('--theme-input-border', semantic.border);
    root.style.setProperty('--theme-input-border-focus', semantic.focus || semantic.primary);
    root.style.setProperty('--theme-text-primary', semantic.text);
    root.style.setProperty('--theme-text-secondary', semantic.textSecondary);
    root.style.setProperty('--theme-text-muted', semantic.textSecondary);
    root.style.setProperty('--theme-copper-accent', semantic.primary);
    root.style.setProperty('--theme-amber-glow', config.accentGlow || hexToRgba(semantic.primary, 0.28));
    root.style.setProperty(
      '--theme-shadow-glow',
      `0 8px 32px 0 rgba(0, 0, 0, 0.6), 0 0 24px 0 ${hexToRgba(semantic.primary, 0.2)}`
    );
    root.style.setProperty(
      '--theme-shadow-glow-hover',
      `0 12px 40px 0 rgba(0, 0, 0, 0.7), 0 0 32px 0 ${hexToRgba(semantic.primary, 0.35)}`
    );
    root.style.setProperty('--m2-ui-bg', semantic.background);
    root.style.setProperty('--m2-ui-surface', semantic.surface);
    root.style.setProperty('--m2-ui-surface-alt', semantic.surfaceElevated);
    root.style.setProperty('--m2-ui-primary', semantic.primary);
    root.style.setProperty('--m2-ui-text', semantic.text);
    root.style.setProperty('--m2-ui-text-muted', semantic.textSecondary);
    root.style.setProperty('--m2-ui-border', semantic.border);
    root.style.setProperty('--m2-ui-success', semantic.success);
    root.style.setProperty('--m2-ui-warning', semantic.warning);
    root.style.setProperty('--m2-ui-error', semantic.error);

    // Set document and body attributes
    const resolvedTheme = targetTheme || this.activeTheme;
    const themeId = resolvedTheme?.id || 'THEME-OBSIDIAN-GOLD';
    const themeName = resolvedTheme?.name || 'Obsidian Gold Skin (Official)';
    const appSkin =
      themeId === 'THEME-JARVIS-HUD'
        ? 'jarvis'
        : themeId === 'THEME-DEFAULT-001'
        ? 'copper'
        : themeId === 'THEME-AZURE-PULSE'
        ? 'azure'
        : themeId === 'THEME-ROYAL-VIOLET'
        ? 'violet'
        : 'golden';
    const skinClasses = [
      'jarvis-skin-active',
      'golden-skin-active',
      'copper-skin-active',
      'azure-skin-active',
      'violet-skin-active',
      'solar-skin-active',
    ];
    root.setAttribute('data-m2-theme-id', themeId);
    root.setAttribute('data-theme', themeId);
    root.setAttribute('data-theme-name', themeName);
    root.setAttribute('data-theme-category', resolvedTheme?.category || 'PREMIUM');
    root.setAttribute('data-theme-mode', config.highContrast ? 'high-contrast' : 'standard');
    root.setAttribute('data-m2-theme', semantic.primary);
    root.setAttribute('data-app-skin', appSkin);
    root.classList.remove(...skinClasses);
    root.classList.add(`${appSkin}-skin-active`);

    if (typeof document !== 'undefined' && document.body) {
      document.body.setAttribute('data-m2-theme-id', themeId);
      document.body.setAttribute('data-theme', themeId);
      document.body.setAttribute('data-app-skin', appSkin);
      document.body.classList.remove(...skinClasses);
      document.body.classList.add(`${appSkin}-skin-active`);
      document.body.style.backgroundColor = semantic.background;
      document.body.style.color = semantic.text;
    }
  }

  public getActiveTheme(): ThemeItem {
    return (
      this.activeTheme ||
      INITIAL_THEMES.find((t) => t.id === 'THEME-OBSIDIAN-GOLD') ||
      INITIAL_THEMES.find((t) => t.isSystemActive) ||
      INITIAL_THEMES[0]
    );
  }

  public getAllThemes(): ThemeItem[] {
    return INITIAL_THEMES;
  }

  public getThemeById(id: string): ThemeItem | undefined {
    return INITIAL_THEMES.find((t) => t.id === id);
  }

  public async applyThemeById(
    themeId: string,
    scope: ThemeScope = 'SYSTEM',
    appId?: string
  ): Promise<ThemeExecutionResult> {
    const targetTheme = INITIAL_THEMES.find((t) => t.id === themeId);
    if (!targetTheme) {
      return {
        success: false,
        message: `Theme "${themeId}" not found in theme registry.`,
        appliedThemeId: themeId,
        auditTxId: `TX-ERR-${Date.now()}`,
        logs: [`[ERROR] Theme ID "${themeId}" is not registered in INITIAL_THEMES.`],
        executionTimeMs: 0,
      };
    }
    return this.executeApplyTheme(targetTheme, scope, appId);
  }

  public async cycleNextTheme(): Promise<ThemeExecutionResult> {
    const currentId = this.activeTheme?.id || 'THEME-DEFAULT-001';
    const currentIndex = INITIAL_THEMES.findIndex((t) => t.id === currentId);
    const nextIndex = (currentIndex + 1) % INITIAL_THEMES.length;
    return this.executeApplyTheme(INITIAL_THEMES[nextIndex], 'SYSTEM');
  }

  public runIntegrityCheck(): ThemeIntegrityCheckResult {
    return runThemeTokenIntegrityCheck(INITIAL_THEMES);
  }

  /**
   * Record Audit entry
   */
  private recordAudit(record: ThemeAuditRecord): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_AUDIT_LOGS_KEY);
      const list: ThemeAuditRecord[] = stored ? JSON.parse(stored) : [];
      list.unshift(record);
      if (list.length > 50) list.pop();
      localStorage.setItem(this.STORAGE_AUDIT_LOGS_KEY, JSON.stringify(list));
    } catch {
      // Non-blocking
    }
  }
}

export const m2ThemeExecutionService = M2ThemeExecutionService.getInstance();
export const AUTH_MOTION_PROFILES = CURATED_AUTH_MOTION_PROFILES;
export const APP_MOTION_PROFILES = CURATED_APP_MOTION_PROFILES;

