/**
 * M2 THEME ENGINE — AUTHORITATIVE DEVELOPMENT-TIME DIAGNOSTIC SENTINEL
 * ============================================================================
 * Scans the active DOM and runtime state to detect:
 * 1. UI elements bypassing the authoritative theme system with hardcoded styles
 * 2. Theme CSS token coverage and consistency across the active viewport
 * 3. LocalStorage persistence integrity across all theme storage keys
 * 4. Visual highlighting of legacy hardcoded styling elements in Dev mode
 * ============================================================================
 */

import { m2ThemeExecutionService } from './m2ThemeExecutionService';
import { INITIAL_THEMES } from '../data/themesData';

export interface ThemeDiagnosticViolation {
  id: string;
  tag: string;
  selector: string;
  className: string;
  issueType: 'INLINE_STYLE_COLOR' | 'HARDCODED_SURFACE' | 'HARDCODED_TEXT' | 'LEGACY_CLASS_BYPASS' | 'MISSING_THEME_TOKEN';
  property: string;
  rawValue: string;
  recommendation: string;
}

export interface ThemeStorageAudit {
  primaryKeyPresent: boolean;
  legacyKeyPresent: boolean;
  activeKeyPresent: boolean;
  activeThemeId: string;
  matchedInRegistry: boolean;
  activeThemeName: string;
  storageConsistent: boolean;
}

export interface ThemeDiagnosticScanResult {
  scanTimestamp: string;
  activeThemeId: string;
  activeThemeName: string;
  totalElementsScanned: number;
  compliantCount: number;
  legacyCount: number;
  consistencyScore: number; // 0 to 100%
  violations: ThemeDiagnosticViolation[];
  storageAudit: ThemeStorageAudit;
  activeCssVariables: Record<string, string>;
  wcagAAMinimumContrastRatio: number;
}

class M2ThemeDiagnosticService {
  private static instance: M2ThemeDiagnosticService;
  private isHighlightEnabled: boolean = false;
  private lastScanResult: ThemeDiagnosticScanResult | null = null;
  private listeners: Array<(result: ThemeDiagnosticScanResult) => void> = [];

  private constructor() {}

  public static getInstance(): M2ThemeDiagnosticService {
    if (!M2ThemeDiagnosticService.instance) {
      M2ThemeDiagnosticService.instance = new M2ThemeDiagnosticService();
    }
    return M2ThemeDiagnosticService.instance;
  }

  /**
   * Runs an authoritative diagnostic scan on the document DOM
   */
  public runDiagnosticScan(): ThemeDiagnosticScanResult {
    if (typeof document === 'undefined') {
      return this.createEmptyResult();
    }

    const startTime = performance.now();
    const activeTheme = m2ThemeExecutionService.getActiveTheme();
    const activeThemeId = activeTheme.id;
    const activeThemeName = activeTheme.name;

    // 1. Audit Local Storage Persistence
    const primaryKey = localStorage.getItem('m2_authoritative_active_theme');
    const legacyKey = localStorage.getItem('m2_theme');
    const activeKey = localStorage.getItem('m2_active_theme_id');

    const matchedInRegistry = INITIAL_THEMES.some((t) => t.id === activeThemeId);
    const storageAudit: ThemeStorageAudit = {
      primaryKeyPresent: Boolean(primaryKey),
      legacyKeyPresent: Boolean(legacyKey),
      activeKeyPresent: Boolean(activeKey),
      activeThemeId,
      matchedInRegistry,
      activeThemeName,
      storageConsistent: Boolean(primaryKey && (legacyKey === activeThemeId || activeKey === activeThemeId)),
    };

    // 2. Sample Injected Active CSS Variables
    const computedRoot = getComputedStyle(document.documentElement);
    const inspectedVars = [
      '--theme-bg',
      '--theme-card',
      '--theme-card-border',
      '--theme-text-primary',
      '--color-primary',
      '--m2-primary',
      '--m2-background',
      '--m2-surface',
      '--m2-border',
      '--m2-button',
    ];
    const activeCssVariables: Record<string, string> = {};
    inspectedVars.forEach((v) => {
      activeCssVariables[v] = computedRoot.getPropertyValue(v).trim() || '(unset)';
    });

    // 3. Scan DOM Elements
    // We target visual interactive containers, cards, buttons, inputs, panels, headers, tables
    const elements = document.querySelectorAll(
      'main *, header *, aside *, [role="dialog"] *, .aurora-card, .m2-card, button, input, select, textarea, table, nav, div[class*="bg-"], span[class*="text-"]'
    );

    const violations: ThemeDiagnosticViolation[] = [];
    let compliantCount = 0;
    let totalScanned = 0;

    // Hardcoded color patterns that indicate legacy bypasses when not inheriting variables
    const rawLegacyColors = [
      '#0c0705',
      '#030712',
      '#140b08',
      '#fff8f3',
      'rgb(12, 7, 5)',
      'rgb(3, 7, 18)',
      'rgb(20, 11, 8)',
      'rgb(255, 248, 243)',
      'rgba(26, 14, 10',
      'rgba(217, 119, 6',
      'rgba(56, 189, 248',
    ];

    elements.forEach((el, index) => {
      // Limit scan size to avoid performance degradation in large trees
      if (index > 800) return;
      totalScanned++;

      const htmlEl = el as HTMLElement;
      const tag = htmlEl.tagName.toLowerCase();
      const className = htmlEl.className || '';
      const styleAttr = htmlEl.getAttribute('style') || '';
      const id = htmlEl.id || `el-${index}`;
      const selector = `${tag}${htmlEl.id ? `#${htmlEl.id}` : ''}${typeof className === 'string' && className.length > 0 ? '.' + className.split(' ').slice(0, 2).join('.') : ''}`;

      let isViolating = false;

      // Check inline style overrides containing raw colors
      if (styleAttr) {
        for (const rawCol of rawLegacyColors) {
          if (styleAttr.includes(rawCol)) {
            violations.push({
              id: `${id}-inline`,
              tag,
              selector,
              className: typeof className === 'string' ? className : '',
              issueType: 'INLINE_STYLE_COLOR',
              property: 'inline style',
              rawValue: rawCol,
              recommendation: 'Replace raw inline color with var(--theme-card), var(--m2-surface), or var(--color-primary)',
            });
            isViolating = true;
            break;
          }
        }
      }

      // Check for hardcoded legacy background classes without CSS variable fallback on top-level panels
      if (
        typeof className === 'string' &&
        (className.includes('bg-slate-950') || className.includes('bg-[#0c0705]')) &&
        !className.includes('var(--') &&
        !className.includes('m2-theme') &&
        (tag === 'div' || tag === 'main' || tag === 'header' || tag === 'aside')
      ) {
        // Only flag if it's a structural container
        if (htmlEl.clientWidth > 250 || htmlEl.clientHeight > 100) {
          violations.push({
            id: `${id}-bg-bypass`,
            tag,
            selector,
            className,
            issueType: 'HARDCODED_SURFACE',
            property: 'background-color',
            rawValue: className.includes('bg-[#0c0705]') ? '#0c0705' : 'bg-slate-950',
            recommendation: 'Use bg-[var(--m2-background,var(--theme-bg))] or .aurora-card for theme compliance',
          });
          isViolating = true;
        }
      }

      if (!isViolating) {
        compliantCount++;
      }
    });

    const legacyCount = violations.length;
    const consistencyScore = totalScanned > 0
      ? Math.round((compliantCount / totalScanned) * 1000) / 10
      : 100;

    const result: ThemeDiagnosticScanResult = {
      scanTimestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      activeThemeId,
      activeThemeName,
      totalElementsScanned: totalScanned,
      compliantCount,
      legacyCount,
      consistencyScore,
      violations: violations.slice(0, 50), // Cap top 50 violations
      storageAudit,
      activeCssVariables,
      wcagAAMinimumContrastRatio: 4.5,
    };

    this.lastScanResult = result;
    this.notify(result);

    // Apply or refresh visual highlight if active
    if (this.isHighlightEnabled) {
      this.applyVisualHighlight(violations);
    }

    return result;
  }

  /**
   * Toggles visual DOM highlighting for detected legacy/bypass elements
   */
  public toggleVisualHighlight(forceState?: boolean): boolean {
    if (typeof document === 'undefined') return false;

    this.isHighlightEnabled = forceState !== undefined ? forceState : !this.isHighlightEnabled;

    if (!this.isHighlightEnabled) {
      // Remove all diagnostic highlight markers
      document.querySelectorAll('.m2-theme-diagnostic-highlight').forEach((el) => {
        el.classList.remove('m2-theme-diagnostic-highlight');
      });
      return false;
    }

    // Run scan and apply highlight
    const res = this.runDiagnosticScan();
    this.applyVisualHighlight(res.violations);
    return true;
  }

  public getIsHighlightEnabled(): boolean {
    return this.isHighlightEnabled;
  }

  public getLastScanResult(): ThemeDiagnosticScanResult | null {
    return this.lastScanResult;
  }

  public subscribe(callback: (result: ThemeDiagnosticScanResult) => void): () => void {
    this.listeners.push(callback);
    if (this.lastScanResult) {
      callback(this.lastScanResult);
    }
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  private notify(result: ThemeDiagnosticScanResult): void {
    this.listeners.forEach((cb) => {
      try {
        cb(result);
      } catch (err) {
        console.error('[M2ThemeDiagnosticService] Callback error:', err);
      }
    });
  }

  private applyVisualHighlight(violations: ThemeDiagnosticViolation[]): void {
    if (typeof document === 'undefined') return;

    // Inject diagnostic highlight style if not present
    let styleTag = document.getElementById('m2-theme-diagnostic-styles') as HTMLStyleElement;
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'm2-theme-diagnostic-styles';
      styleTag.textContent = `
        .m2-theme-diagnostic-highlight {
          outline: 2px dashed #f43f5e !important;
          outline-offset: 1px !important;
          box-shadow: 0 0 12px rgba(244, 63, 94, 0.4) !important;
          position: relative !important;
        }
      `;
      document.head.appendChild(styleTag);
    }

    violations.forEach((v) => {
      try {
        const matchingEl = document.querySelector(v.selector);
        if (matchingEl) {
          matchingEl.classList.add('m2-theme-diagnostic-highlight');
        }
      } catch {}
    });
  }

  private createEmptyResult(): ThemeDiagnosticScanResult {
    return {
      scanTimestamp: new Date().toISOString(),
      activeThemeId: 'THEME-DEFAULT-001',
      activeThemeName: 'Default Obsidian Copper',
      totalElementsScanned: 0,
      compliantCount: 0,
      legacyCount: 0,
      consistencyScore: 100,
      violations: [],
      storageAudit: {
        primaryKeyPresent: true,
        legacyKeyPresent: true,
        activeKeyPresent: true,
        activeThemeId: 'THEME-DEFAULT-001',
        matchedInRegistry: true,
        activeThemeName: 'Default Obsidian Copper',
        storageConsistent: true,
      },
      activeCssVariables: {},
      wcagAAMinimumContrastRatio: 4.5,
    };
  }
}

export const m2ThemeDiagnosticService = M2ThemeDiagnosticService.getInstance();
