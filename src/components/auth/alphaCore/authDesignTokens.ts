import { AuthThemeId } from '../../../types/authThemeTypes';

export interface AlphaCoreThemeTokens {
  id: AuthThemeId;
  // Shell & outer backdrop
  shellBgClass: string;
  frameBorderClass: string;
  frameGlowClass: string;
  topNotchBgClass: string;
  topNotchBorderClass: string;
  chamberBgClass: string;
  chamberVignetteClass: string;

  // Brand header
  brandTitleAccentClass: string;
  brandSubtitleDotClass: string;

  // Avatar & holographic HUD stage
  hudPanelClass: string;
  hudAccentTextClass: string;
  hudBarClass: string;
  hudBarDimClass: string;
  avatarFallbackBgClass: string;
  avatarFallbackBorderClass: string;
  avatarGlowRingClass: string;
  scanLineClass: string;

  // Alpha Core badge
  badgeContainerClass: string;
  badgeDotClass: string;
  badgeTextClass: string;

  // Auth glassmorphism panel
  panelClass: string;
  panelTopGlowClass: string;
  headingClass: string;
  subHeadingClass: string;

  // Tabs
  tabsRailClass: string;
  tabDividerClass: string;
  tabActiveClass: string;
  tabInactiveClass: string;

  // Inputs
  inputLabelClass: string;
  inputWrapClass: string;
  inputWrapFocusClass: string;
  inputIconClass: string;
  inputTextClass: string;
  validBadgeClass: string;
  eyeButtonClass: string;

  // Remember Me & Biometric Pass
  checkboxCheckedClass: string;
  checkboxUncheckedClass: string;
  checkboxLabelClass: string;
  actionDividerClass: string;
  biometricButtonClass: string;
  biometricIconClass: string;

  // Primary CTA button
  primaryButtonClass: string;
  primaryButtonShadowClass: string;

  // Feedback banners
  errorBannerClass: string;
  successBannerClass: string;

  // Vector accent palette for SVG logo & holographic platform
  svg: {
    primary: string;
    secondary: string;
    bright: string;
    glowRgba: string;
    cyanRgba: string;
    darkStop: string;
    midStop: string;
    ctaText: string;
  };
}

export const ALPHA_CORE_THEME_TOKENS: Record<AuthThemeId, AlphaCoreThemeTokens> = {
  THEME_ORIGINAL_TEAL: {
    id: 'THEME_ORIGINAL_TEAL',
    shellBgClass:
      'bg-[#02090b] bg-[radial-gradient(ellipse_80%_55%_at_50%_22%,rgba(0,229,255,0.16)_0%,rgba(16,232,166,0.06)_40%,rgba(2,9,11,1)_78%)]',
    frameBorderClass: 'border-[#16e0b8]/55',
    frameGlowClass: 'shadow-[0_0_48px_rgba(0,229,255,0.18),0_0_16px_rgba(16,232,166,0.22),inset_0_0_24px_rgba(0,229,255,0.08)]',
    topNotchBgClass: 'bg-[#030d10]/95',
    topNotchBorderClass: 'border-[#18e5b8]/55',
    chamberBgClass:
      'bg-[radial-gradient(ellipse_70%_75%_at_50%_46%,rgba(0,210,255,0.22)_0%,rgba(4,42,52,0.55)_42%,rgba(2,9,11,0.96)_78%)]',
    chamberVignetteClass:
      'bg-[linear-gradient(180deg,rgba(2,9,11,0.65)_0%,rgba(2,9,11,0)_20%,rgba(2,9,11,0)_74%,rgba(2,9,11,0.96)_100%)]',

    brandTitleAccentClass:
      'text-transparent bg-clip-text bg-gradient-to-r from-[#2af5c8] via-[#10e8a6] to-[#00e5ff] drop-shadow-[0_0_14px_rgba(16,232,166,0.45)]',
    brandSubtitleDotClass: 'text-[#18e5b8]',

    hudPanelClass:
      'bg-[#04242b]/45 border-[#00e5ff]/45 shadow-[0_0_20px_rgba(0,229,255,0.18),inset_0_0_12px_rgba(0,229,255,0.08)]',
    hudAccentTextClass: 'text-[#5ef2ff]',
    hudBarClass: 'bg-gradient-to-t from-[#00b4d8] to-[#5ef2ff]',
    hudBarDimClass: 'bg-[#5ef2ff]/30',
    avatarFallbackBgClass: 'bg-[#041d24]',
    avatarFallbackBorderClass: 'border-[#00e5ff]/40',
    avatarGlowRingClass: 'border-[#00e5ff]/35 shadow-[0_0_32px_rgba(0,229,255,0.28)]',
    scanLineClass: 'bg-gradient-to-r from-transparent via-[#38f2ff]/65 to-transparent',

    badgeContainerClass:
      'bg-[#031317]/90 border-[#1ee6be]/45 shadow-[0_0_20px_rgba(16,232,166,0.22),inset_0_1px_0_rgba(255,255,255,0.08)]',
    badgeDotClass: 'bg-[#19f0b8] shadow-[0_0_8px_rgba(25,240,184,0.9)]',
    badgeTextClass: 'text-[#eafcfb]',

    panelClass:
      'bg-[linear-gradient(180deg,rgba(7,31,34,0.88)_0%,rgba(4,19,21,0.92)_48%,rgba(2,13,15,0.96)_100%)] border-[#20efc2]/55 shadow-[0_0_36px_rgba(0,229,255,0.16),0_0_18px_rgba(16,232,166,0.18),inset_0_1px_0_rgba(160,255,235,0.35)]',
    panelTopGlowClass:
      'bg-[radial-gradient(ellipse_65%_50%_at_50%_0%,rgba(16,232,166,0.22)_0%,transparent_75%)]',
    headingClass: 'text-[#f3fefe]',
    subHeadingClass: 'text-[#89b5b3]',

    tabsRailClass: 'bg-[#020f12]/80 border-[#18e5b8]/30',
    tabDividerClass: 'bg-[#18e5b8]/25',
    tabActiveClass:
      'bg-gradient-to-b from-[#2bf5c5] via-[#12d89f] to-[#08a684] text-[#031815] shadow-[0_0_20px_rgba(22,242,184,0.55),inset_0_1px_0_rgba(255,255,255,0.55)]',
    tabInactiveClass: 'text-[#c9ebe8] hover:text-white hover:bg-white/5',

    inputLabelClass: 'text-[#28f0c0]',
    inputWrapClass: 'bg-[#041316]/85 border-[#19ddb2]/55 hover:border-[#3ff5cc]/80',
    inputWrapFocusClass:
      'border-[#3ff5cc] shadow-[0_0_18px_rgba(22,242,184,0.28),inset_0_0_10px_rgba(0,229,255,0.08)]',
    inputIconClass: 'text-[#3ff5cc]',
    inputTextClass: 'text-[#f2fefe] placeholder:text-[#5c8686]',
    validBadgeClass: 'bg-[#1ce8b2] text-[#021914] shadow-[0_0_10px_rgba(28,232,178,0.6)]',
    eyeButtonClass: 'text-[#b7e2df] hover:text-[#3ff5cc]',

    checkboxCheckedClass: 'bg-[#1ce8b2] border-[#1ce8b2] text-[#021914] shadow-[0_0_12px_rgba(28,232,178,0.5)]',
    checkboxUncheckedClass: 'bg-[#041316] border-[#19ddb2]/55 text-transparent',
    checkboxLabelClass: 'text-[#e3f7f5]',
    actionDividerClass: 'bg-[#89b5b3]/30',
    biometricButtonClass:
      'bg-[#04181b]/85 border-[#19ddb2]/55 text-[#effdfc] hover:border-[#3ff5cc] hover:shadow-[0_0_16px_rgba(22,242,184,0.28)]',
    biometricIconClass: 'text-[#1ce8b2]',

    primaryButtonClass:
      'bg-gradient-to-r from-[#00e5ff] via-[#1be8b5] to-[#08b88a] text-[#031a18] hover:brightness-110 active:scale-[0.99]',
    primaryButtonShadowClass:
      'shadow-[0_0_28px_rgba(16,232,166,0.45),0_6px_22px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.55)]',

    errorBannerClass: 'bg-[#2a0c14]/90 border-[#ff667a]/55 text-[#ffd1d8]',
    successBannerClass: 'bg-[#05261f]/90 border-[#1ce8b2]/60 text-[#c9ffef]',

    svg: {
      primary: '#10e8a6',
      secondary: '#00e5ff',
      bright: '#6dfde0',
      glowRgba: 'rgba(16,232,166,0.45)',
      cyanRgba: 'rgba(0,229,255,0.55)',
      darkStop: '#031215',
      midStop: '#083a44',
      ctaText: '#031815',
    },
  },

  THEME_MODERN_ORANGE: {
    id: 'THEME_MODERN_ORANGE',
    shellBgClass:
      'bg-[#090503] bg-[radial-gradient(ellipse_80%_55%_at_50%_22%,rgba(255,122,24,0.18)_0%,rgba(255,179,71,0.06)_40%,rgba(9,5,3,1)_78%)]',
    frameBorderClass: 'border-[#ff8c38]/55',
    frameGlowClass: 'shadow-[0_0_48px_rgba(255,122,24,0.2),0_0_16px_rgba(255,179,71,0.18),inset_0_0_24px_rgba(255,122,24,0.08)]',
    topNotchBgClass: 'bg-[#120804]/95',
    topNotchBorderClass: 'border-[#ff9242]/55',
    chamberBgClass:
      'bg-[radial-gradient(ellipse_70%_75%_at_50%_46%,rgba(255,130,36,0.22)_0%,rgba(54,24,8,0.55)_42%,rgba(9,5,3,0.96)_78%)]',
    chamberVignetteClass:
      'bg-[linear-gradient(180deg,rgba(9,5,3,0.65)_0%,rgba(9,5,3,0)_20%,rgba(9,5,3,0)_74%,rgba(9,5,3,0.96)_100%)]',

    brandTitleAccentClass:
      'text-transparent bg-clip-text bg-gradient-to-r from-[#ffbd59] via-[#ff8a24] to-[#ff5e14] drop-shadow-[0_0_14px_rgba(255,122,24,0.45)]',
    brandSubtitleDotClass: 'text-[#ff9c47]',

    hudPanelClass:
      'bg-[#2b1306]/45 border-[#ff9b42]/45 shadow-[0_0_20px_rgba(255,122,24,0.2),inset_0_0_12px_rgba(255,179,71,0.08)]',
    hudAccentTextClass: 'text-[#ffc073]',
    hudBarClass: 'bg-gradient-to-t from-[#ff6a00] to-[#ffd080]',
    hudBarDimClass: 'bg-[#ffad52]/30',
    avatarFallbackBgClass: 'bg-[#1c0c04]',
    avatarFallbackBorderClass: 'border-[#ff9b42]/40',
    avatarGlowRingClass: 'border-[#ff9b42]/35 shadow-[0_0_32px_rgba(255,122,24,0.28)]',
    scanLineClass: 'bg-gradient-to-r from-transparent via-[#ffbf75]/65 to-transparent',

    badgeContainerClass:
      'bg-[#170b05]/90 border-[#ff9c47]/45 shadow-[0_0_20px_rgba(255,122,24,0.24),inset_0_1px_0_rgba(255,255,255,0.08)]',
    badgeDotClass: 'bg-[#ff9c38] shadow-[0_0_8px_rgba(255,156,56,0.9)]',
    badgeTextClass: 'text-[#fff6eb]',

    panelClass:
      'bg-[linear-gradient(180deg,rgba(36,16,7,0.88)_0%,rgba(22,10,5,0.92)_48%,rgba(14,7,3,0.96)_100%)] border-[#ff9640]/55 shadow-[0_0_36px_rgba(255,122,24,0.18),0_0_18px_rgba(255,179,71,0.16),inset_0_1px_0_rgba(255,215,170,0.32)]',
    panelTopGlowClass:
      'bg-[radial-gradient(ellipse_65%_50%_at_50%_0%,rgba(255,138,36,0.24)_0%,transparent_75%)]',
    headingClass: 'text-[#fff7ed]',
    subHeadingClass: 'text-[#cfa686]',

    tabsRailClass: 'bg-[#140904]/80 border-[#ff9640]/30',
    tabDividerClass: 'bg-[#ff9640]/25',
    tabActiveClass:
      'bg-gradient-to-b from-[#ffc266] via-[#ff8824] to-[#d94d00] text-[#1c0a00] shadow-[0_0_20px_rgba(255,138,36,0.52),inset_0_1px_0_rgba(255,255,255,0.55)]',
    tabInactiveClass: 'text-[#f2d6be] hover:text-white hover:bg-white/5',

    inputLabelClass: 'text-[#ffb15c]',
    inputWrapClass: 'bg-[#160a04]/85 border-[#ff9640]/55 hover:border-[#ffb86b]/80',
    inputWrapFocusClass:
      'border-[#ffb86b] shadow-[0_0_18px_rgba(255,138,36,0.3),inset_0_0_10px_rgba(255,179,71,0.08)]',
    inputIconClass: 'text-[#ffb86b]',
    inputTextClass: 'text-[#fff7ed] placeholder:text-[#9c7050]',
    validBadgeClass: 'bg-[#ff9c38] text-[#1c0a00] shadow-[0_0_10px_rgba(255,156,56,0.6)]',
    eyeButtonClass: 'text-[#ebd0b8] hover:text-[#ffb86b]',

    checkboxCheckedClass: 'bg-[#ff9c38] border-[#ff9c38] text-[#1c0a00] shadow-[0_0_12px_rgba(255,156,56,0.5)]',
    checkboxUncheckedClass: 'bg-[#160a04] border-[#ff9640]/55 text-transparent',
    checkboxLabelClass: 'text-[#fbeade]',
    actionDividerClass: 'bg-[#cfa686]/30',
    biometricButtonClass:
      'bg-[#1c0c05]/85 border-[#ff9640]/55 text-[#fff6ed] hover:border-[#ffb86b] hover:shadow-[0_0_16px_rgba(255,138,36,0.28)]',
    biometricIconClass: 'text-[#ff9c38]',

    primaryButtonClass:
      'bg-gradient-to-r from-[#ffcb6b] via-[#ff8c24] to-[#e65100] text-[#1c0a00] hover:brightness-110 active:scale-[0.99]',
    primaryButtonShadowClass:
      'shadow-[0_0_28px_rgba(255,138,36,0.45),0_6px_22px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.5)]',

    errorBannerClass: 'bg-[#2f0b12]/90 border-[#ff667a]/55 text-[#ffd1d8]',
    successBannerClass: 'bg-[#05261f]/90 border-[#1ce8b2]/60 text-[#c9ffef]',

    svg: {
      primary: '#ff8a24',
      secondary: '#ffbd59',
      bright: '#ffd899',
      glowRgba: 'rgba(255,138,36,0.48)',
      cyanRgba: 'rgba(255,189,89,0.52)',
      darkStop: '#140904',
      midStop: '#451e08',
      ctaText: '#1c0a00',
    },
  },

  THEME_DARK_BLUE: {
    id: 'THEME_DARK_BLUE',
    shellBgClass:
      'bg-[#020816] bg-[radial-gradient(ellipse_80%_55%_at_50%_22%,rgba(0,180,216,0.18)_0%,rgba(56,189,248,0.06)_40%,rgba(2,8,22,1)_78%)]',
    frameBorderClass: 'border-[#38bdf8]/55',
    frameGlowClass: 'shadow-[0_0_48px_rgba(0,180,216,0.2),0_0_16px_rgba(56,189,248,0.2),inset_0_0_24px_rgba(0,180,216,0.08)]',
    topNotchBgClass: 'bg-[#030d22]/95',
    topNotchBorderClass: 'border-[#38bdf8]/55',
    chamberBgClass:
      'bg-[radial-gradient(ellipse_70%_75%_at_50%_46%,rgba(0,180,216,0.24)_0%,rgba(6,36,80,0.55)_42%,rgba(2,8,22,0.96)_78%)]',
    chamberVignetteClass:
      'bg-[linear-gradient(180deg,rgba(2,8,22,0.65)_0%,rgba(2,8,22,0)_20%,rgba(2,8,22,0)_74%,rgba(2,8,22,0.96)_100%)]',

    brandTitleAccentClass:
      'text-transparent bg-clip-text bg-gradient-to-r from-[#7dd3fc] via-[#38bdf8] to-[#00b4d8] drop-shadow-[0_0_14px_rgba(56,189,248,0.45)]',
    brandSubtitleDotClass: 'text-[#38bdf8]',

    hudPanelClass:
      'bg-[#051d42]/45 border-[#38bdf8]/45 shadow-[0_0_20px_rgba(56,189,248,0.2),inset_0_0_12px_rgba(56,189,248,0.08)]',
    hudAccentTextClass: 'text-[#7dd3fc]',
    hudBarClass: 'bg-gradient-to-t from-[#0284c7] to-[#7dd3fc]',
    hudBarDimClass: 'bg-[#7dd3fc]/30',
    avatarFallbackBgClass: 'bg-[#051736]',
    avatarFallbackBorderClass: 'border-[#38bdf8]/40',
    avatarGlowRingClass: 'border-[#38bdf8]/35 shadow-[0_0_32px_rgba(56,189,248,0.28)]',
    scanLineClass: 'bg-gradient-to-r from-transparent via-[#7dd3fc]/65 to-transparent',

    badgeContainerClass:
      'bg-[#030e24]/90 border-[#38bdf8]/45 shadow-[0_0_20px_rgba(56,189,248,0.24),inset_0_1px_0_rgba(255,255,255,0.08)]',
    badgeDotClass: 'bg-[#38bdf8] shadow-[0_0_8px_rgba(56,189,248,0.9)]',
    badgeTextClass: 'text-[#eff8ff]',

    panelClass:
      'bg-[linear-gradient(180deg,rgba(7,26,58,0.88)_0%,rgba(4,16,38,0.92)_48%,rgba(2,11,26,0.96)_100%)] border-[#38bdf8]/55 shadow-[0_0_36px_rgba(0,180,216,0.18),0_0_18px_rgba(56,189,248,0.18),inset_0_1px_0_rgba(186,230,253,0.34)]',
    panelTopGlowClass:
      'bg-[radial-gradient(ellipse_65%_50%_at_50%_0%,rgba(56,189,248,0.24)_0%,transparent_75%)]',
    headingClass: 'text-[#f0f9ff]',
    subHeadingClass: 'text-[#8fb6d6]',

    tabsRailClass: 'bg-[#020c20]/80 border-[#38bdf8]/30',
    tabDividerClass: 'bg-[#38bdf8]/25',
    tabActiveClass:
      'bg-gradient-to-b from-[#7dd3fc] via-[#38bdf8] to-[#0284c7] text-[#021226] shadow-[0_0_20px_rgba(56,189,248,0.52),inset_0_1px_0_rgba(255,255,255,0.55)]',
    tabInactiveClass: 'text-[#cfe7fa] hover:text-white hover:bg-white/5',

    inputLabelClass: 'text-[#5cc8fb]',
    inputWrapClass: 'bg-[#031026]/85 border-[#38bdf8]/55 hover:border-[#7dd3fc]/80',
    inputWrapFocusClass:
      'border-[#7dd3fc] shadow-[0_0_18px_rgba(56,189,248,0.3),inset_0_0_10px_rgba(0,180,216,0.08)]',
    inputIconClass: 'text-[#7dd3fc]',
    inputTextClass: 'text-[#f0f9ff] placeholder:text-[#5d82a6]',
    validBadgeClass: 'bg-[#38bdf8] text-[#021226] shadow-[0_0_10px_rgba(56,189,248,0.6)]',
    eyeButtonClass: 'text-[#c3e2f7] hover:text-[#7dd3fc]',

    checkboxCheckedClass: 'bg-[#38bdf8] border-[#38bdf8] text-[#021226] shadow-[0_0_12px_rgba(56,189,248,0.5)]',
    checkboxUncheckedClass: 'bg-[#031026] border-[#38bdf8]/55 text-transparent',
    checkboxLabelClass: 'text-[#e5f4ff]',
    actionDividerClass: 'bg-[#8fb6d6]/30',
    biometricButtonClass:
      'bg-[#04142e]/85 border-[#38bdf8]/55 text-[#f0f9ff] hover:border-[#7dd3fc] hover:shadow-[0_0_16px_rgba(56,189,248,0.28)]',
    biometricIconClass: 'text-[#38bdf8]',

    primaryButtonClass:
      'bg-gradient-to-r from-[#7dd3fc] via-[#38bdf8] to-[#0284c7] text-[#021226] hover:brightness-110 active:scale-[0.99]',
    primaryButtonShadowClass:
      'shadow-[0_0_28px_rgba(56,189,248,0.45),0_6px_22px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.5)]',

    errorBannerClass: 'bg-[#2a0c14]/90 border-[#ff667a]/55 text-[#ffd1d8]',
    successBannerClass: 'bg-[#05261f]/90 border-[#1ce8b2]/60 text-[#c9ffef]',

    svg: {
      primary: '#00b4d8',
      secondary: '#38bdf8',
      bright: '#bae6fd',
      glowRgba: 'rgba(56,189,248,0.48)',
      cyanRgba: 'rgba(0,180,216,0.55)',
      darkStop: '#020c20',
      midStop: '#083268',
      ctaText: '#021226',
    },
  },
};

export function getAlphaCoreTokens(themeId: AuthThemeId): AlphaCoreThemeTokens {
  return ALPHA_CORE_THEME_TOKENS[themeId] || ALPHA_CORE_THEME_TOKENS.THEME_ORIGINAL_TEAL;
}
