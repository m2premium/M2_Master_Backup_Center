// src/types/m2SplashTypes.ts
// Authoritative type contract for the Universal M2 Ecosystem Splash Screen Engine.
// Each M2 app supplies its own profile (name, icon/logo, colors, description) while
// preserving completely independent Login Pages across the ecosystem.

export type M2SplashIconKey =
  | 'layers'
  | 'wallet'
  | 'graduation-cap'
  | 'file-bar-chart'
  | 'brain'
  | 'building'
  | 'monitor'
  | 'book-open'
  | 'globe'
  | 'heart-pulse'
  | 'music'
  | 'shield-check'
  | 'trending-up'
  | 'wrench'
  | 'sticky-note'
  | 'award';

export interface M2SplashThemePalette {
  /** Base deep background color (hex). */
  bgBase: string;
  /** Top radial glow color (hex or rgba). */
  bgTopGlow: string;
  /** Bottom horizon glow color (hex or rgba). */
  bgBottomGlow: string;
  /** Vibrant accent color for the app name in "Welcome to {App Name}". */
  accentText: string;
  /** Primary glow color used on borders, icon bloom, and SVG wave crests (hex). */
  glowPrimary: string;
  /** Secondary wave ribbon color (hex). */
  glowSecondary: string;
  /** Start color for the rounded-square icon tile gradient (hex). */
  iconGradientFrom: string;
  /** Middle color for the rounded-square icon tile gradient (hex). */
  iconGradientVia: string;
  /** End color for the rounded-square icon tile gradient (hex). */
  iconGradientTo: string;
  /** Progress track fill highlight (hex). */
  progressColor: string;
  /** Button border glow color (rgba). */
  buttonBorder: string;
  /** Button surface tint (rgba). */
  buttonSurface: string;
}

export interface M2SplashAppProfile {
  /** Authoritative M2 Application ID (matches parentChildAppRegistryData). */
  appId: string;
  /** Stable kebab-case slug. */
  slug: string;
  /** App display name rendered right after "Welcome to ". */
  name: string;
  /** Short 2-line description of what this app does. */
  description: string;
  /** Category label for preview switcher grouping. */
  category: string;
  /** Whether this is the parent platform or an independent child app. */
  kind: 'PARENT' | 'CHILD';
  /** Built-in Lucide glyph identifier used inside the glowing icon tile. */
  iconKey: M2SplashIconKey;
  /** Optional custom logo image URL/path overriding the built-in glyph. */
  logoUrl?: string;
  /** Optional custom welcome prefix (defaults to "Welcome to"). */
  welcomePrefix?: string;
  /** Optional CTA button label (defaults to "Enter Portal"). */
  ctaLabel?: string;
  /** Company brand subtitle displayed subtly in the footer. */
  companyBrand?: string;
  /** Visual palette for background, silk wave ribbons, icon tile, and CTA. */
  theme: M2SplashThemePalette;
}

export interface M2UniversalSplashScreenProps {
  /** Active application's splash profile. */
  profile: M2SplashAppProfile;
  /** Callback invoked when the user clicks "Enter Portal" to proceed to this app's independent Login Page. */
  onEnterPortal: () => void;
  /** Optional custom label override for the primary portal button. */
  ctaLabelOverride?: string;
  /** Enable a discreet ecosystem switcher to preview all M2 app welcome screens without merging logins. */
  allowEcosystemPreview?: boolean;
  /** Optional custom preview catalog; defaults to parent + all 15 child app profiles. */
  previewProfiles?: M2SplashAppProfile[];
  /** Optional className applied to the outermost full-viewport container. */
  className?: string;
}
