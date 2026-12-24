/**
 * ============================================================================
 * M2 GLOBAL SCROLL ARCHITECTURE & PERMANENT LOCKED HEADER RULE V3.0.0
 * 
 * IMMUTABLE ARCHITECTURAL LAW:
 * 1. GLOBAL TOP HEADER (HeaderNavbar.tsx / #m2-global-app-header):
 *    - Permanent sticky/fixed at top of screen (z-index: 40).
 * 
 * 2. MODULE NAVIGATION & CONTROLS HEADER (#m2-module-navigation-control-header):
 *    - PERMANENTLY LOCKED & FIXED DIRECTLY BELOW GLOBAL HEADER (z-index: 30).
 *    - NEVER SCROLLS OR MOVES WHEN CONTENT/PAGES SCROLL.
 *    - Contains Compact Nav ([🏠][<][>], active module badge), Skin Control & Themes Manager.
 *    - NO MATTER WHAT, THIS RULE WILL NOT CHANGE.
 * 
 * 3. GLOBAL BOTTOM STATUS BAR (EnterpriseStatusBar.tsx / #m2-global-bottom-status-bar):
 *    - Permanent sticky/fixed at bottom of screen (z-index: 40).
 * 
 * 4. MODULE CONTENT, HERO CARDS, CARDS, TABLES, SECTIONS:
 *    - Normal document flow, scrolling smoothly underneath the fixed navigation header.
 * ============================================================================
 */

import { M2ComponentScope, M2ScrollBehavior, MasterConsoleComponent } from '../types';

export const M2_PERMANENT_UI_RULE =
  'LOCKED RULE: (1) Global Top Header is sticky at top (z-40). ' +
  '(2) Module Navigation & Controls Header (#m2-module-navigation-control-header) is PERMANENTLY LOCKED & FIXED ' +
  'directly below the Global Header (sticky top-0, z-30) and NEVER scrolls or moves. ' +
  '(3) Global Bottom Status Bar is sticky at bottom (z-40). ' +
  '(4) Module content and hero cards scroll naturally underneath the fixed navigation header.';

export const GLOBAL_APP_HEADER_ID = 'm2-global-app-header';
export const MODULE_NAVIGATION_CONTROL_HEADER_ID = 'm2-module-navigation-control-header';
export const GLOBAL_BOTTOM_STATUS_ID = 'm2-global-bottom-status-bar';

export const GLOBAL_APP_HEADER_LAYER = 40;
export const MODULE_NAVIGATION_CONTROL_HEADER_LAYER = 30;
export const GLOBAL_BOTTOM_STATUS_LAYER = 40;

/**
 * Maps componentScope to its authoritative scroll behavior.
 */
export function getAuthoritativeScrollBehavior(scope: M2ComponentScope): M2ScrollBehavior {
  switch (scope) {
    case 'GLOBAL':
      return 'PERSISTENT_STICKY'; // Authorized for Global M2 App Header & Locked Nav Control Header
    case 'MODULE':
    case 'SECTION':
    case 'CARD':
      return 'SCROLLABLE_FLOW'; // Strict normal content flow
    case 'OVERLAY':
      return 'OVERLAY_FIXED'; // Modals, toasts, floating action buttons
    default:
      return 'SCROLLABLE_FLOW';
  }
}

/**
 * Determines whether sticky positioning is authorized for a given component.
 */
export function isStickyHeaderAuthorized(scope: M2ComponentScope, componentId?: string): boolean {
  if (
    componentId === GLOBAL_APP_HEADER_ID ||
    componentId === MODULE_NAVIGATION_CONTROL_HEADER_ID ||
    componentId === GLOBAL_BOTTOM_STATUS_ID
  ) {
    return true;
  }
  return scope === 'GLOBAL';
}

/**
 * Returns the standardized layout class string for any component scope.
 */
export function getStandardHeaderClass(scope: M2ComponentScope): string {
  switch (scope) {
    case 'GLOBAL':
      return 'm2-global-app-header sticky top-0 z-40';
    case 'MODULE':
      return 'm2-module-header relative';
    case 'SECTION':
      return 'm2-section-header relative';
    case 'CARD':
      return 'm2-card-header relative';
    case 'OVERLAY':
      return 'm2-overlay-element fixed';
    default:
      return 'm2-module-header relative';
  }
}

/**
 * Validates a component's header configuration against the Global Scroll Architecture Policy.
 */
export interface ScrollComplianceCheck {
  componentId: string;
  scope: M2ComponentScope;
  isCompliant: boolean;
  message: string;
  suggestedAction?: string;
}

export function checkHeaderScrollCompliance(
  component: MasterConsoleComponent,
  hasStickyClasses: boolean
): ScrollComplianceCheck {
  const scope = component.componentScope || 'MODULE';
  const isAuthorizedSticky =
    component.id === GLOBAL_APP_HEADER_ID ||
    component.id === MODULE_NAVIGATION_CONTROL_HEADER_ID ||
    component.id === GLOBAL_BOTTOM_STATUS_ID;

  if (hasStickyClasses && !isAuthorizedSticky && scope !== 'OVERLAY') {
    return {
      componentId: component.id,
      scope,
      isCompliant: false,
      message: `Unauthorized sticky/fixed positioning detected on ${scope.toLowerCase()} component header [${component.name}].`,
      suggestedAction: 'Remove "sticky top-*" and use normal flow class ".m2-module-header".',
    };
  }

  return {
    componentId: component.id,
    scope,
    isCompliant: true,
    message: `Header conforms to M2 Global Scroll Architecture (${scope} -> ${getAuthoritativeScrollBehavior(scope)}).`,
  };
}
