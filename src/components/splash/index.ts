// src/components/splash/index.ts
// Barrel export for the Universal M2 Ecosystem Splash Screen Engine.
// Reuse across M2 Master Ecosystem Solutions and all independent M2 child apps.

export { M2UniversalSplashScreen, default } from './M2UniversalSplashScreen';
export { M2ExecutiveLoadingView } from './M2ExecutiveLoadingView';
export {
  M2_ALL_SPLASH_PROFILES,
  M2_CHILD_SPLASH_PROFILES,
  M2_PARENT_SPLASH_PROFILE,
  M2_SPLASH_COMPANY_BRAND,
  getM2SplashProfile,
} from '../../data/m2SplashProfiles';
export type {
  M2SplashAppProfile,
  M2SplashIconKey,
  M2SplashThemePalette,
  M2UniversalSplashScreenProps,
} from '../../types/m2SplashTypes';
