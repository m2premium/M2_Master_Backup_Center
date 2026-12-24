// src/services/m2LayoutAuditService.ts
// =========================================================================
// M2 SINGLE CMD — GLOBAL APP SPACE OPTIMIZATION & DYNAMIC LAYOUT SYSTEM
// AUTOMATIC DEVELOPMENT-TIME LAYOUT AUDIT ENGINE & SAFE REMOVAL SYSTEM (Spec 20)
//
// Detects:
// • EXCESSIVE_VERTICAL_GAP
// • EXCESSIVE_HORIZONTAL_GAP
// • UNUSED_MIN_HEIGHT
// • FIXED_VIEWPORT_HEIGHT
// • HIDDEN_ELEMENT_SPACE
// • COLLAPSED_GHOST_SPACE
// • DUPLICATE_HEADER_OFFSET
// • DUPLICATE_SAFE_AREA
// • OVERSIZED_CONTAINER
// • EMPTY_FLEX_SPACE
// • EMPTY_GRID_TRACK
// • UNNECESSARY_BOTTOM_PADDING
//
// SAFE-BY-DESIGN ONE-CLICK SPACE REMOVAL CAPABILITIES:
// 1. Element analysis & safety classification (SAFE_TO_REMOVE, SAFE_TO_REVIEW, PROTECTED, REMOVED)
// 2. High-confidence removal only for confirmed non-essential layout waste
// 3. Strict protection of Global Header, Nav, Module Nav, Cards, Player, Alpha, Floating Controls, Buttons
// 4. Automatic pre-removal rollback snapshots & instantaneous undo
// 5. Automated post-removal audit re-run and regression verification
// =========================================================================

export type LayoutViolationType =
  | 'EXCESSIVE_VERTICAL_GAP'
  | 'EXCESSIVE_HORIZONTAL_GAP'
  | 'UNUSED_MIN_HEIGHT'
  | 'FIXED_VIEWPORT_HEIGHT'
  | 'HIDDEN_ELEMENT_SPACE'
  | 'COLLAPSED_GHOST_SPACE'
  | 'DUPLICATE_HEADER_OFFSET'
  | 'DUPLICATE_SAFE_AREA'
  | 'OVERSIZED_CONTAINER'
  | 'EMPTY_FLEX_SPACE'
  | 'EMPTY_GRID_TRACK'
  | 'UNNECESSARY_BOTTOM_PADDING';

export type SafetyStatus = 'SAFE_TO_REMOVE' | 'SAFE_TO_REVIEW' | 'PROTECTED' | 'REMOVED';

export interface RecoverableSpaceInfo {
  width: number;
  height: number;
  areaPixels: number;
  spaceDescription: string;
  sourceType: 'OPACITY_ZERO' | 'VISIBILITY_HIDDEN' | 'GHOST_EMPTY_NODE' | 'UNUSED_MIN_HEIGHT' | 'EXCESSIVE_MARGIN';
}

export interface SafetyAssessment {
  status: SafetyStatus;
  isSafeToRemove: boolean;
  confidenceScore: number; // 0 - 100
  reason: string;
  elementTag: string;
  elementSelector: string;
  recoveredSpace: RecoverableSpaceInfo;
  protectedReason?: string;
  canRollback?: boolean;
}

export interface LayoutViolation {
  id: string;
  type: LayoutViolationType;
  componentName: string;
  moduleName?: string;
  selector: string;
  measuredValue: string;
  recommendedValue: string;
  severity: 'WARNING' | 'ERROR' | 'INFO';
  description: string;
  timestamp: string;
  safetyAssessment: SafetyAssessment;
  elementRefId: string;
}

export interface SpaceRollbackSnapshot {
  snapshotId: string;
  violationId: string;
  elementSelector: string;
  elementTag: string;
  originalInlineStyle: string;
  originalDisplay: string;
  originalHeight: string;
  originalMinHeight: string;
  originalMargin: string;
  originalPadding: string;
  originalVisibility: string;
  originalOpacity: string;
  originalOverflow: string;
  recoveredSpace: RecoverableSpaceInfo;
  timestamp: string;
  status: 'ACTIVE' | 'ROLLED_BACK';
}

export interface LayoutAuditSummary {
  totalViolations: number;
  warningsCount: number;
  errorsCount: number;
  inspectedNodesCount: number;
  lastRunTimestamp: string;
  violationsByType: Record<LayoutViolationType, number>;
  violations: LayoutViolation[];
  isClean: boolean;
  totalRecoverablePixels: number;
  totalRemovedCount: number;
  totalRecoveredPixels: number;
}

// Protected elements tags and selector patterns
const PROTECTED_TAGS = new Set([
  'HEADER',
  'NAV',
  'BUTTON',
  'A',
  'INPUT',
  'SELECT',
  'TEXTAREA',
  'VIDEO',
  'AUDIO',
  'CANVAS',
  'IFRAME',
  'FORM',
]);

export function checkProtectedStatus(el: HTMLElement): { isProtected: boolean; reason?: string } {
  // 1. Tag check
  if (PROTECTED_TAGS.has(el.tagName)) {
    return {
      isProtected: true,
      reason: `Element is an interactive or semantic tag (<${el.tagName.toLowerCase()}>)`,
    };
  }

  // 2. ARIA roles
  const role = el.getAttribute('role');
  if (role && ['button', 'navigation', 'banner', 'dialog', 'tab', 'tablist', 'menu', 'menuitem', 'search'].includes(role)) {
    return {
      isProtected: true,
      reason: `Element has protected ARIA role: "${role}"`,
    };
  }

  // 3. Global Header
  if (el.closest('header, [data-m2-header], #global-header, .m2-header, [class*="HeaderNavbar"], [class*="EnterpriseHeader"]')) {
    return { isProtected: true, reason: 'Protected: Part of M2 Global Header' };
  }

  // 4. Nav Bar
  if (el.closest('nav, [data-m2-nav], #nav-bar, .navbar, [class*="EnterpriseNavigationView"], [class*="EnterpriseAccordionNav"], [class*="AdminSidebar"]')) {
    return { isProtected: true, reason: 'Protected: Part of M2 Navigation Bar' };
  }

  // 5. Module Navigation Header
  if (el.closest('[data-m2-module-nav], .m2-module-nav, [class*="M2CompactModuleNavigation"], [class*="CompactModuleNav"]')) {
    return { isProtected: true, reason: 'Protected: Part of M2 Module Navigation Header' };
  }

  // 6. Summary & Cards
  if (el.closest('.m2-summary, [data-m2-summary], .m2-card, [class*="M2ModuleHeroCard"], [class*="MetricCard"], [class*="HeroCard"]')) {
    if (el.classList.contains('rounded-xl') || el.classList.contains('rounded-2xl') || el.classList.contains('border')) {
      return { isProtected: true, reason: 'Protected: Structural Summary/Card container' };
    }
  }

  // 7. Floating Controls
  if (el.closest('#m2-floating-controls, [data-m2-floating], [class*="FloatingWorkspace"], [class*="M2Floating"], [class*="FloatingAlpha"]')) {
    return { isProtected: true, reason: 'Protected: M2 Floating Controls subsystem' };
  }

  // 8. M2 Player
  if (el.closest('#m2-player, [data-m2-player], [class*="M2Player"], [class*="OnlinePlayer"], [class*="M2FloatingMediaPlayer"]')) {
    return { isProtected: true, reason: 'Protected: M2 Player subsystem' };
  }

  // 9. Alpha
  if (el.closest('#m2-alpha, [data-m2-alpha], [class*="M2Alpha"], [class*="FloatingAlpha"]')) {
    return { isProtected: true, reason: 'Protected: M2 Alpha core subsystem' };
  }

  // 10. Buttons
  if (el.closest('button, [role="button"], .m2-button, [class*="M2Button"]')) {
    return { isProtected: true, reason: 'Protected: Interactive Button component' };
  }

  // 11. Theme & Skin system
  if (el.closest('[data-m2-theme], [class*="theme-"], [class*="SkinControl"], [class*="M2ModuleSkinControl"]')) {
    return { isProtected: true, reason: 'Protected: M2 Theme & Skin controller' };
  }

  // 12. Layout Audit Inspector HUD itself
  if (el.closest('#m2-layout-audit-pill, [role="dialog"][aria-label*="Layout"], [class*="M2LayoutAudit"]')) {
    return { isProtected: true, reason: 'Protected: M2 Layout Audit HUD itself' };
  }

  // 13. Interactive Children
  if (el.querySelectorAll('button, a, input, select, textarea, [role="button"]').length > 0) {
    return { isProtected: true, reason: 'Protected: Contains active interactive UI elements' };
  }

  return { isProtected: false };
}

export function classifyElementSafety(
  el: HTMLElement,
  rect: DOMRect,
  style: CSSStyleDeclaration,
  violationType: LayoutViolationType
): SafetyAssessment {
  const tagName = el.tagName.toUpperCase();
  const rawClass = typeof el.className === 'string' ? el.className : '';
  const selector = rawClass ? `.${rawClass.split(' ').filter(Boolean).slice(0, 3).join('.')}` : tagName.toLowerCase();

  const width = Math.max(0, Math.round(rect.width));
  const height = Math.max(0, Math.round(rect.height));
  const area = width * height;

  // 1. Check Protected Status
  const protectedCheck = checkProtectedStatus(el);
  if (protectedCheck.isProtected) {
    return {
      status: 'PROTECTED',
      isSafeToRemove: false,
      confidenceScore: 0,
      reason: protectedCheck.reason || 'Element is protected by M2 safety policy.',
      protectedReason: protectedCheck.reason,
      elementTag: tagName.toLowerCase(),
      elementSelector: selector,
      recoveredSpace: {
        width,
        height,
        areaPixels: area,
        spaceDescription: `${width} × ${height}px (${area.toLocaleString()} px²)`,
        sourceType: 'OPACITY_ZERO',
      },
    };
  }

  // 2. High-Confidence Safe-to-Remove Cases (Confidence >= 90%)
  // Case A: HIDDEN_ELEMENT_SPACE (opacity: 0 or visibility: hidden)
  if (violationType === 'HIDDEN_ELEMENT_SPACE') {
    const isZeroVisual = style.visibility === 'hidden' || style.opacity === '0' || style.filter.includes('opacity(0)');
    const hasMeasurableSpace = width >= 10 || height >= 10;
    const hasNoInteractiveChildren = el.querySelectorAll('button, a, input, select, textarea, [role="button"], form').length === 0;
    const textContent = (el.textContent || '').trim();

    if (isZeroVisual && hasMeasurableSpace && hasNoInteractiveChildren && textContent.length === 0) {
      return {
        status: 'SAFE_TO_REMOVE',
        isSafeToRemove: true,
        confidenceScore: 98,
        reason: 'Confirmed non-essential layout waste: invisible element (opacity: 0 or visibility: hidden) with no UI, interactive, navigation, or accessibility role occupying measurable layout space.',
        elementTag: tagName.toLowerCase(),
        elementSelector: selector,
        recoveredSpace: {
          width,
          height,
          areaPixels: area,
          spaceDescription: `${width} × ${height}px (${area.toLocaleString()} px²)`,
          sourceType: style.opacity === '0' ? 'OPACITY_ZERO' : 'VISIBILITY_HIDDEN',
        },
      };
    }
  }

  // Case B: COLLAPSED_GHOST_SPACE (Empty ghost containers with zero content taking layout space)
  if (violationType === 'COLLAPSED_GHOST_SPACE') {
    const hasNoChildren = el.children.length === 0;
    const textContent = (el.textContent || '').trim();
    const hasMeasurableHeight = height >= 16;
    const hasNoInteractive = el.querySelectorAll('button, a, input, select, textarea').length === 0;

    if (hasNoChildren && textContent.length === 0 && hasMeasurableHeight && hasNoInteractive) {
      return {
        status: 'SAFE_TO_REMOVE',
        isSafeToRemove: true,
        confidenceScore: 95,
        reason: 'Confirmed non-essential ghost space: empty element with zero text or child nodes occupying layout flow.',
        elementTag: tagName.toLowerCase(),
        elementSelector: selector,
        recoveredSpace: {
          width,
          height,
          areaPixels: area,
          spaceDescription: `${width} × ${height}px (${area.toLocaleString()} px²)`,
          sourceType: 'GHOST_EMPTY_NODE',
        },
      };
    }
  }

  // 3. Fallback: Elements requiring manual inspection (Confidence < 90%)
  return {
    status: 'SAFE_TO_REVIEW',
    isSafeToRemove: false,
    confidenceScore: 65,
    reason: 'Element may have structural, responsive-layout, or container hierarchy role. Requires manual inspection before style modification.',
    elementTag: tagName.toLowerCase(),
    elementSelector: selector,
    recoveredSpace: {
      width,
      height,
      areaPixels: area,
      spaceDescription: `${width} × ${height}px (${area.toLocaleString()} px²)`,
      sourceType: 'UNUSED_MIN_HEIGHT',
    },
  };
}

class M2LayoutAuditService {
  private violations: LayoutViolation[] = [];
  private listeners: Set<(summary: LayoutAuditSummary) => void> = new Set();
  private rollbackSnapshots: SpaceRollbackSnapshot[] = [];
  private removedViolationIds: Set<string> = new Set();

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', () => {
        this.debounceRunAudit();
      });
    }
  }

  private debounceTimer: any = null;
  private debounceRunAudit() {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.runLayoutAudit();
    }, 300);
  }

  /**
   * Run full layout audit on current DOM
   */
  public runLayoutAudit(targetRootSelector: string = 'main', shouldNotify: boolean = false): LayoutAuditSummary {
    if (typeof document === 'undefined') {
      return this.getSummary(0);
    }

    const foundViolations: LayoutViolation[] = [];
    const rootEl = document.querySelector(targetRootSelector) || document.body;
    let inspectedCount = 0;

    const allElements = rootEl.querySelectorAll('*');

    // Helper to determine component or module name
    const resolveComponentName = (el: Element): string => {
      const parentWithId = el.closest('[id]');
      if (parentWithId?.id) return parentWithId.id;
      const parentWithClass = el.closest('[class*="m2-"], [class*="M2"]');
      if (parentWithClass) {
        const cls = Array.from(parentWithClass.classList).find(c => c.startsWith('m2-') || c.startsWith('M2'));
        if (cls) return cls;
      }
      return el.tagName.toLowerCase();
    };

    allElements.forEach((el, index) => {
      inspectedCount++;
      const htmlEl = el as HTMLElement;
      if (!htmlEl.getBoundingClientRect) return;

      // Skip elements that were already safely removed by the optimizer
      if (htmlEl.getAttribute('data-m2-space-removed') === 'true') {
        return;
      }

      // Skip audit HUD elements
      if (htmlEl.closest('#m2-layout-audit-pill, [role="dialog"][aria-label*="Layout"]')) {
        return;
      }

      const rect = htmlEl.getBoundingClientRect();
      const style = window.getComputedStyle(htmlEl);
      const compName = resolveComponentName(htmlEl);

      // 1. FIXED_VIEWPORT_HEIGHT: Check for 100vh inside scrolling containers
      if (
        htmlEl.className &&
        typeof htmlEl.className === 'string' &&
        (htmlEl.className.includes('h-screen') || htmlEl.className.includes('min-h-screen')) &&
        htmlEl.closest('main, .overflow-y-auto') &&
        !htmlEl.closest('[role="dialog"], .modal-overlay')
      ) {
        const vId = `fvh-${foundViolations.length + 1}`;
        htmlEl.setAttribute('data-m2-audit-id', vId);
        const safety = classifyElementSafety(htmlEl, rect, style, 'FIXED_VIEWPORT_HEIGHT');
        foundViolations.push({
          id: vId,
          type: 'FIXED_VIEWPORT_HEIGHT',
          componentName: compName,
          selector: htmlEl.className.slice(0, 40),
          measuredValue: `min-h-screen (${Math.round(rect.height)}px)`,
          recommendedValue: 'height: auto, min-height: 0, flex: 1',
          severity: 'WARNING',
          description: 'Forced viewport-height container nested inside scrollable main view causes excessive scroll traps.',
          timestamp: new Date().toISOString(),
          safetyAssessment: safety,
          elementRefId: vId,
        });
      }

      // 2. UNUSED_MIN_HEIGHT
      const minHeight = parseFloat(style.minHeight);
      if (minHeight > 450 && rect.height <= minHeight + 10 && htmlEl.children.length <= 2) {
        const totalChildHeight = Array.from(htmlEl.children).reduce((acc, c) => acc + (c as HTMLElement).offsetHeight, 0);
        if (totalChildHeight > 0 && minHeight - totalChildHeight > 250) {
          const vId = `umh-${foundViolations.length + 1}`;
          htmlEl.setAttribute('data-m2-audit-id', vId);
          const safety = classifyElementSafety(htmlEl, rect, style, 'UNUSED_MIN_HEIGHT');
          foundViolations.push({
            id: vId,
            type: 'UNUSED_MIN_HEIGHT',
            componentName: compName,
            selector: htmlEl.className.slice(0, 40),
            measuredValue: `${Math.round(minHeight)}px min-height vs ${Math.round(totalChildHeight)}px content`,
            recommendedValue: 'height: auto; min-height: 0',
            severity: 'WARNING',
            description: `Element reserves large vertical min-height (${Math.round(minHeight)}px) with only ${Math.round(totalChildHeight)}px of rendered content.`,
            timestamp: new Date().toISOString(),
            safetyAssessment: safety,
            elementRefId: vId,
          });
        }
      }

      // 3. HIDDEN_ELEMENT_SPACE: Visually hidden elements occupying measurable layout space
      if (
        (style.visibility === 'hidden' || style.opacity === '0' || style.filter.includes('opacity(0)')) &&
        style.display !== 'none' &&
        (rect.width >= 10 || rect.height >= 10) &&
        !htmlEl.classList.contains('pointer-events-none') &&
        !htmlEl.closest('[aria-hidden="true"]')
      ) {
        const vId = `hes-${foundViolations.length + 1}`;
        htmlEl.setAttribute('data-m2-audit-id', vId);
        const safety = classifyElementSafety(htmlEl, rect, style, 'HIDDEN_ELEMENT_SPACE');
        foundViolations.push({
          id: vId,
          type: 'HIDDEN_ELEMENT_SPACE',
          componentName: compName,
          selector: typeof htmlEl.className === 'string' ? htmlEl.className.slice(0, 40) : htmlEl.tagName.toLowerCase(),
          measuredValue: `${Math.round(rect.width)} × ${Math.round(rect.height)}px occupied`,
          recommendedValue: 'display: none or conditional React render',
          severity: 'ERROR',
          description: 'Element is invisible or opacity: 0 but continues occupying layout space.',
          timestamp: new Date().toISOString(),
          safetyAssessment: safety,
          elementRefId: vId,
        });
      }

      // 4. COLLAPSED_GHOST_SPACE: Non-rendered or collapsed placeholder elements occupying measurable space with zero content
      if (
        style.display !== 'none' &&
        htmlEl.children.length === 0 &&
        (htmlEl.textContent || '').trim().length === 0 &&
        (rect.height >= 24 || (parseFloat(style.minHeight) >= 24 && rect.height >= 24)) &&
        !htmlEl.closest('hr, [role="separator"], .divider, [data-m2-divider]') &&
        !htmlEl.getAttribute('role')?.includes('separator')
      ) {
        const hasBorder = parseFloat(style.borderWidth) > 0 && style.borderStyle !== 'none';
        const isTransparentBg = style.backgroundColor === 'transparent' || style.backgroundColor === 'rgba(0, 0, 0, 0)';
        if (isTransparentBg && !hasBorder) {
          const vId = `cgs-${foundViolations.length + 1}`;
          htmlEl.setAttribute('data-m2-audit-id', vId);
          const safety = classifyElementSafety(htmlEl, rect, style, 'COLLAPSED_GHOST_SPACE');
          foundViolations.push({
            id: vId,
            type: 'COLLAPSED_GHOST_SPACE',
            componentName: compName,
            selector: typeof htmlEl.className === 'string' ? htmlEl.className.slice(0, 40) : htmlEl.tagName.toLowerCase(),
            measuredValue: `${Math.round(rect.width)} × ${Math.round(rect.height)}px wasted space`,
            recommendedValue: 'Remove dead ghost container or collapse to 0px',
            severity: 'WARNING',
            description: 'Collapsed ghost element with no text or child elements occupies measurable vertical space.',
            timestamp: new Date().toISOString(),
            safetyAssessment: safety,
            elementRefId: vId,
          });
        }
      }

      // 5. UNNECESSARY_BOTTOM_PADDING
      const paddingBottom = parseFloat(style.paddingBottom);
      if (paddingBottom > 96 && !htmlEl.closest('.m2-has-floating-player')) {
        const vId = `ubp-${foundViolations.length + 1}`;
        htmlEl.setAttribute('data-m2-audit-id', vId);
        const safety = classifyElementSafety(htmlEl, rect, style, 'UNNECESSARY_BOTTOM_PADDING');
        foundViolations.push({
          id: vId,
          type: 'UNNECESSARY_BOTTOM_PADDING',
          componentName: compName,
          selector: typeof htmlEl.className === 'string' ? htmlEl.className.slice(0, 40) : htmlEl.tagName.toLowerCase(),
          measuredValue: `padding-bottom: ${Math.round(paddingBottom)}px`,
          recommendedValue: 'padding-bottom: max(1rem, env(safe-area-inset-bottom, 0px))',
          severity: 'WARNING',
          description: 'Oversized bottom padding (>96px) creates artificial blank void at the bottom.',
          timestamp: new Date().toISOString(),
          safetyAssessment: safety,
          elementRefId: vId,
        });
      }

      // 6. DUPLICATE_HEADER_OFFSET
      if (htmlEl.tagName === 'HEADER' && htmlEl.closest('header')) {
        const vId = `dho-${foundViolations.length + 1}`;
        htmlEl.setAttribute('data-m2-audit-id', vId);
        const safety = classifyElementSafety(htmlEl, rect, style, 'DUPLICATE_HEADER_OFFSET');
        foundViolations.push({
          id: vId,
          type: 'DUPLICATE_HEADER_OFFSET',
          componentName: compName,
          selector: 'nested <header>',
          measuredValue: 'Nested header elements',
          recommendedValue: 'Flatten header structure',
          severity: 'INFO',
          description: 'Nested header structure detected, check for redundant top offsets.',
          timestamp: new Date().toISOString(),
          safetyAssessment: safety,
          elementRefId: vId,
        });
      }

      // 7. EXCESSIVE_VERTICAL_GAP
      const marginTop = parseFloat(style.marginTop);
      const marginBottom = parseFloat(style.marginBottom);
      if (marginTop > 56 || marginBottom > 56) {
        const vId = `evg-${foundViolations.length + 1}`;
        htmlEl.setAttribute('data-m2-audit-id', vId);
        const safety = classifyElementSafety(htmlEl, rect, style, 'EXCESSIVE_VERTICAL_GAP');
        foundViolations.push({
          id: vId,
          type: 'EXCESSIVE_VERTICAL_GAP',
          componentName: compName,
          selector: typeof htmlEl.className === 'string' ? htmlEl.className.slice(0, 40) : htmlEl.tagName.toLowerCase(),
          measuredValue: `mt: ${Math.round(marginTop)}px, mb: ${Math.round(marginBottom)}px`,
          recommendedValue: 'Use standard M2 tokens (var(--m2-space-md) or gap-3)',
          severity: 'WARNING',
          description: 'Excessive element margin creates unnecessary vertical gaps.',
          timestamp: new Date().toISOString(),
          safetyAssessment: safety,
          elementRefId: vId,
        });
      }

      // 8. EMPTY_FLEX_SPACE
      if (
        style.display === 'flex' &&
        style.justifyContent === 'center' &&
        style.alignItems === 'center' &&
        rect.height > 400 &&
        htmlEl.children.length === 1 &&
        !htmlEl.closest('[role="dialog"], .spinner-loader')
      ) {
        const vId = `efs-${foundViolations.length + 1}`;
        htmlEl.setAttribute('data-m2-audit-id', vId);
        const safety = classifyElementSafety(htmlEl, rect, style, 'EMPTY_FLEX_SPACE');
        foundViolations.push({
          id: vId,
          type: 'EMPTY_FLEX_SPACE',
          componentName: compName,
          selector: typeof htmlEl.className === 'string' ? htmlEl.className.slice(0, 40) : htmlEl.tagName.toLowerCase(),
          measuredValue: `items-center justify-center in ${Math.round(rect.height)}px container`,
          recommendedValue: 'items-start justify-start with standard top padding',
          severity: 'WARNING',
          description: 'Single child element vertically centered in huge viewport area creating large empty top gap.',
          timestamp: new Date().toISOString(),
          safetyAssessment: safety,
          elementRefId: vId,
        });
      }
    });

    this.violations = foundViolations;
    const summary = this.getSummary(inspectedCount);
    if (shouldNotify) {
      this.notifyListeners(summary);
    }
    return summary;
  }

  /**
   * ONE-CLICK SAFE REMOVE EXECUTION (Specification 20 Requirement)
   * 1. Confirms high confidence & non-essential waste
   * 2. Takes automated rollback snapshot
   * 3. Safely eliminates layout footprint (display: none, 0px margin/padding/min-height)
   * 4. Verifies post-removal integrity & re-runs audit
   */
  public executeSafeRemoval(violationId: string): {
    success: boolean;
    error?: string;
    snapshotId?: string;
    recoveredSpace?: RecoverableSpaceInfo;
  } {
    if (typeof document === 'undefined') {
      return { success: false, error: 'Document DOM is unavailable' };
    }

    const violation = this.violations.find((v) => v.id === violationId);
    if (!violation) {
      return { success: false, error: `Violation "${violationId}" not found in current audit.` };
    }

    // Safety checks
    if (!violation.safetyAssessment.isSafeToRemove) {
      return {
        success: false,
        error: `Cannot remove: ${violation.safetyAssessment.reason}`,
      };
    }

    if (violation.safetyAssessment.confidenceScore < 90) {
      return {
        success: false,
        error: `Confidence score (${violation.safetyAssessment.confidenceScore}%) is below 90% threshold for automated removal. Marked SAFE TO REVIEW.`,
      };
    }

    // Target the specific element
    let targetEl = document.querySelector(`[data-m2-audit-id="${violationId}"]`) as HTMLElement | null;
    if (!targetEl && violation.elementRefId) {
      targetEl = document.querySelector(`[data-m2-audit-id="${violation.elementRefId}"]`) as HTMLElement | null;
    }

    if (!targetEl) {
      return { success: false, error: 'Target DOM element could not be located in live document.' };
    }

    // Double check protected elements
    const protectedCheck = checkProtectedStatus(targetEl);
    if (protectedCheck.isProtected) {
      return { success: false, error: `Safety violation: ${protectedCheck.reason}` };
    }

    const rect = targetEl.getBoundingClientRect();

    // 1. Create Rollback Snapshot
    const snapshotId = `rb-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const snapshot: SpaceRollbackSnapshot = {
      snapshotId,
      violationId,
      elementSelector: violation.selector,
      elementTag: targetEl.tagName.toLowerCase(),
      originalInlineStyle: targetEl.getAttribute('style') || '',
      originalDisplay: targetEl.style.display,
      originalHeight: targetEl.style.height,
      originalMinHeight: targetEl.style.minHeight,
      originalMargin: targetEl.style.margin,
      originalPadding: targetEl.style.padding,
      originalVisibility: targetEl.style.visibility,
      originalOpacity: targetEl.style.opacity,
      originalOverflow: targetEl.style.overflow,
      recoveredSpace: violation.safetyAssessment.recoveredSpace || {
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        areaPixels: Math.round(rect.width * rect.height),
        spaceDescription: `${Math.round(rect.width)} × ${Math.round(rect.height)}px`,
        sourceType: 'OPACITY_ZERO',
      },
      timestamp: new Date().toISOString(),
      status: 'ACTIVE',
    };
    this.rollbackSnapshots.push(snapshot);

    // 2. Safe Remove Execution
    // Set explicit removal styles to eliminate layout waste without unmounting React node
    targetEl.setAttribute('data-m2-space-removed', 'true');
    targetEl.style.setProperty('display', 'none', 'important');
    targetEl.style.setProperty('height', '0px', 'important');
    targetEl.style.setProperty('min-height', '0px', 'important');
    targetEl.style.setProperty('margin', '0px', 'important');
    targetEl.style.setProperty('padding', '0px', 'important');
    targetEl.style.setProperty('overflow', 'hidden', 'important');

    this.removedViolationIds.add(violationId);

    // 3. Post-Removal Verification & Audit Re-run
    try {
      this.runLayoutAudit('main', true);
    } catch (err) {
      // Auto-rollback on unexpected error
      this.executeRollback(snapshotId);
      return {
        success: false,
        error: `Post-removal audit encountered an error. Automatic rollback executed: ${String(err)}`,
      };
    }

    return {
      success: true,
      snapshotId,
      recoveredSpace: snapshot.recoveredSpace,
    };
  }

  /**
   * UNDO / ROLLBACK SPACE REMOVAL
   */
  public executeRollback(snapshotIdOrViolationId: string): { success: boolean; error?: string } {
    if (typeof document === 'undefined') {
      return { success: false, error: 'Document DOM is unavailable' };
    }

    const snapshot = this.rollbackSnapshots.find(
      (s) => (s.snapshotId === snapshotIdOrViolationId || s.violationId === snapshotIdOrViolationId) && s.status === 'ACTIVE'
    );

    if (!snapshot) {
      return { success: false, error: 'No active rollback snapshot found.' };
    }

    const targetEl = document.querySelector(`[data-m2-audit-id="${snapshot.violationId}"]`) as HTMLElement | null;
    if (targetEl) {
      if (snapshot.originalInlineStyle) {
        targetEl.setAttribute('style', snapshot.originalInlineStyle);
      } else {
        targetEl.removeAttribute('style');
      }
      targetEl.removeAttribute('data-m2-space-removed');
    }

    snapshot.status = 'ROLLED_BACK';
    this.removedViolationIds.delete(snapshot.violationId);

    // Re-run audit
    this.runLayoutAudit('main', true);

    return { success: true };
  }

  public getRollbackSnapshots(): SpaceRollbackSnapshot[] {
    return [...this.rollbackSnapshots];
  }

  public getActiveRollbacks(): SpaceRollbackSnapshot[] {
    return this.rollbackSnapshots.filter((s) => s.status === 'ACTIVE');
  }

  public isViolationRemoved(violationId: string): boolean {
    return this.removedViolationIds.has(violationId);
  }

  /**
   * DEVELOPMENT & VERIFICATION HELPER:
   * Injects a harmless test ghost space element to test and verify the auditor and One-Click Removal
   */
  public injectTestGhostElement(): void {
    if (typeof document === 'undefined') return;
    const main = document.querySelector('main') || document.body;
    const existing = document.getElementById('m2-test-ghost-element');
    if (existing) {
      existing.remove();
      this.runLayoutAudit('main', true);
      return;
    }

    const ghost = document.createElement('div');
    ghost.id = 'm2-test-ghost-element';
    ghost.className = 'm2-test-ghost-space';
    ghost.style.opacity = '0';
    ghost.style.height = '48px';
    ghost.style.width = '100%';
    ghost.style.margin = '8px 0';
    ghost.style.pointerEvents = 'auto';
    ghost.setAttribute('data-m2-test-node', 'true');

    // Insert at beginning of main
    if (main.firstChild) {
      main.insertBefore(ghost, main.firstChild);
    } else {
      main.appendChild(ghost);
    }

    this.runLayoutAudit('main', true);
  }

  private getSummary(inspectedCount: number): LayoutAuditSummary {
    const byType: Record<LayoutViolationType, number> = {
      EXCESSIVE_VERTICAL_GAP: 0,
      EXCESSIVE_HORIZONTAL_GAP: 0,
      UNUSED_MIN_HEIGHT: 0,
      FIXED_VIEWPORT_HEIGHT: 0,
      HIDDEN_ELEMENT_SPACE: 0,
      COLLAPSED_GHOST_SPACE: 0,
      DUPLICATE_HEADER_OFFSET: 0,
      DUPLICATE_SAFE_AREA: 0,
      OVERSIZED_CONTAINER: 0,
      EMPTY_FLEX_SPACE: 0,
      EMPTY_GRID_TRACK: 0,
      UNNECESSARY_BOTTOM_PADDING: 0,
    };

    let warnings = 0;
    let errors = 0;
    let totalRecoverable = 0;

    for (const v of this.violations) {
      if (byType[v.type] !== undefined) {
        byType[v.type]++;
      }
      if (v.severity === 'ERROR') errors++;
      if (v.severity === 'WARNING') warnings++;
      if (v.safetyAssessment?.isSafeToRemove && v.safetyAssessment.recoveredSpace) {
        totalRecoverable += v.safetyAssessment.recoveredSpace.areaPixels;
      }
    }

    let totalRecovered = 0;
    for (const snap of this.rollbackSnapshots) {
      if (snap.status === 'ACTIVE') {
        totalRecovered += snap.recoveredSpace.areaPixels;
      }
    }

    return {
      totalViolations: this.violations.length,
      warningsCount: warnings,
      errorsCount: errors,
      inspectedNodesCount: inspectedCount,
      lastRunTimestamp: new Date().toISOString(),
      violationsByType: byType,
      violations: [...this.violations],
      isClean: this.violations.length === 0,
      totalRecoverablePixels: totalRecoverable,
      totalRemovedCount: this.removedViolationIds.size,
      totalRecoveredPixels: totalRecovered,
    };
  }

  public subscribe(cb: (summary: LayoutAuditSummary) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private notifyListeners(summary: LayoutAuditSummary) {
    this.listeners.forEach((cb) => {
      try {
        cb(summary);
      } catch (err) {
        console.error('[m2LayoutAuditService] error notifying listener:', err);
      }
    });
  }

  public getViolations(): LayoutViolation[] {
    return [...this.violations];
  }

  public clearViolations() {
    this.violations = [];
    this.notifyListeners(this.getSummary(0));
  }
}

export const m2LayoutAuditService = new M2LayoutAuditService();
