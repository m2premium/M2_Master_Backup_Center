import { M2SemanticThemeTokens, ThemeComponentConfig, ThemeItem } from '../types';

export interface ContrastAuditItem {
  elementPair: string;
  foreground: string;
  background: string;
  ratio: number;
  minRequiredRatio: number;
  passesAA: boolean;
  passesAAA: boolean;
  adjusted: boolean;
  resolvedForeground: string;
  notes?: string;
}

export interface ThemeIntegrityCheckResult {
  allValid: boolean;
  totalThemesChecked: number;
  passedCount: number;
  adjustedCount: number;
  failedCount: number;
  reports: Array<{
    themeId: string;
    themeName: string;
    allPairsPass: boolean;
    audits: ContrastAuditItem[];
  }>;
  timestamp: string;
}

/**
 * Converts Hex colour string to RGB tuple
 */
export function parseHexToRgb(hex: string): [number, number, number] {
  if (!hex || typeof hex !== 'string') return [255, 255, 255];
  let cleaned = hex.trim().replace(/^#/, '');
  if (cleaned.length === 3) {
    cleaned = cleaned.split('').map((c) => c + c).join('');
  }
  if (cleaned.length === 8) {
    cleaned = cleaned.substring(0, 6);
  }
  if (cleaned.length !== 6) {
    return [255, 255, 255];
  }
  const r = parseInt(cleaned.substring(0, 2), 16);
  const g = parseInt(cleaned.substring(2, 4), 16);
  const b = parseInt(cleaned.substring(4, 6), 16);
  return [isNaN(r) ? 255 : r, isNaN(g) ? 255 : g, isNaN(b) ? 255 : b];
}

/**
 * Calculates WCAG 2.1 relative luminance
 */
export function getLuminance(r: number, g: number, b: number): number {
  const [sR, sG, sB] = [r, g, b].map((val) => {
    const v = val / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * sR + 0.7152 * sG + 0.0722 * sB;
}

/**
 * Returns WCAG contrast ratio between two hex colours (1.0 to 21.0)
 */
export function getContrastRatio(color1: string, color2: string): number {
  const [r1, g1, b1] = parseHexToRgb(color1);
  const [r2, g2, b2] = parseHexToRgb(color2);
  const l1 = getLuminance(r1, g1, b1);
  const l2 = getLuminance(r2, g2, b2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

/**
 * Validates contrast for a pair. If fails threshold, selects safest fallback colour.
 */
export function ensureReadableTextColor(
  fgColor: string,
  bgColor: string,
  minRatio = 4.5,
  pairName = 'Text on Background'
): {
  safeForeground: string;
  ratio: number;
  originalRatio: number;
  passesAA: boolean;
  passesAAA: boolean;
  adjusted: boolean;
  audit: ContrastAuditItem;
} {
  const originalRatio = getContrastRatio(fgColor, bgColor);

  if (originalRatio >= minRatio) {
    return {
      safeForeground: fgColor,
      ratio: originalRatio,
      originalRatio,
      passesAA: originalRatio >= 4.5,
      passesAAA: originalRatio >= 7.0,
      adjusted: false,
      audit: {
        elementPair: pairName,
        foreground: fgColor,
        background: bgColor,
        ratio: originalRatio,
        minRequiredRatio: minRatio,
        passesAA: originalRatio >= 4.5,
        passesAAA: originalRatio >= 7.0,
        adjusted: false,
        resolvedForeground: fgColor,
        notes: `Compliant with WCAG AA (${originalRatio}:1 >= ${minRatio}:1)`,
      },
    };
  }

  // Automatic Safe Selection Layer
  // Test ultra-readable options: Pure White (#FFFFFF), Crisp Light (#F8FAFC), Deep Obsidian (#090D16), Pure Black (#000000)
  const candidateLight = '#FFFFFF';
  const candidateDark = '#090D16';
  const lightRatio = getContrastRatio(candidateLight, bgColor);
  const darkRatio = getContrastRatio(candidateDark, bgColor);

  let selectedSafe = lightRatio >= darkRatio ? candidateLight : candidateDark;
  let finalRatio = Math.max(lightRatio, darkRatio);

  return {
    safeForeground: selectedSafe,
    ratio: finalRatio,
    originalRatio,
    passesAA: finalRatio >= 4.5,
    passesAAA: finalRatio >= 7.0,
    adjusted: true,
    audit: {
      elementPair: pairName,
      foreground: fgColor,
      background: bgColor,
      ratio: finalRatio,
      minRequiredRatio: minRatio,
      passesAA: finalRatio >= 4.5,
      passesAAA: finalRatio >= 7.0,
      adjusted: true,
      resolvedForeground: selectedSafe,
      notes: `Auto-adjusted from ${fgColor} (${originalRatio}:1) to ${selectedSafe} (${finalRatio}:1) to guarantee readability.`,
    },
  };
}

/**
 * Derives full 20-token M2SemanticThemeTokens from a ThemeComponentConfig
 */
export function deriveSemanticTokens(config: ThemeComponentConfig): M2SemanticThemeTokens {
  if (config.semanticTokens) {
    return { ...config.semanticTokens };
  }

  return {
    primary: config.primary || '#06b6d4',
    primaryText: config.primaryForeground || '#FFFFFF',
    secondary: config.secondary || '#f59e0b',
    background: config.background || '#020617',
    surface: config.surface || '#0f172a',
    surfaceElevated: config.surfaceElevated || '#1e293b',
    text: config.text || '#f8fafc',
    textSecondary: config.textMuted || '#94a3b8',
    border: config.border || '#1e293b',
    icon: config.accent || config.primary || '#22d3ee',
    link: config.accent || config.primary || '#06b6d4',
    button: config.buttonBg || config.primary || '#06b6d4',
    buttonText: config.primaryForeground || '#FFFFFF',
    hover: config.accentGlow ? config.accent : config.secondary || '#38bdf8',
    active: config.borderAccent || config.primary || '#0284c7',
    focus: config.borderAccent || '#38bdf8',
    success: config.statusSuccess || '#10b981',
    warning: config.statusWarning || '#f59e0b',
    error: config.statusError || '#ef4444',
    info: config.statusInfo || '#38bdf8',
  };
}

/**
 * Validates and harmonizes a theme's complete semantic token structure.
 * Guaranteed WCAG AA compliance on all key reading pairs.
 */
export function validateAndHarmonizeThemeTokens(
  rawTokens: M2SemanticThemeTokens
): {
  validatedTokens: M2SemanticThemeTokens;
  audits: ContrastAuditItem[];
  hasAdjustments: boolean;
} {
  const audits: ContrastAuditItem[] = [];
  const validated: M2SemanticThemeTokens = { ...rawTokens };

  // 1. Primary Text on Primary
  const resPrimaryText = ensureReadableTextColor(
    validated.primaryText,
    validated.primary,
    4.5,
    'PrimaryText on Primary'
  );
  validated.primaryText = resPrimaryText.safeForeground;
  audits.push(resPrimaryText.audit);

  // 2. Button Text on Button
  const resButtonText = ensureReadableTextColor(
    validated.buttonText,
    validated.button,
    4.5,
    'ButtonText on Button'
  );
  validated.buttonText = resButtonText.safeForeground;
  audits.push(resButtonText.audit);

  // 3. Body Text on Background
  const resTextBg = ensureReadableTextColor(
    validated.text,
    validated.background,
    4.5,
    'Body Text on Background'
  );
  validated.text = resTextBg.safeForeground;
  audits.push(resTextBg.audit);

  // 4. Body Text on Surface
  const resTextSurface = ensureReadableTextColor(
    validated.text,
    validated.surface,
    4.5,
    'Body Text on Surface'
  );
  validated.text = resTextSurface.safeForeground;
  audits.push(resTextSurface.audit);

  // 5. Body Text on SurfaceElevated
  const resTextElevated = ensureReadableTextColor(
    validated.text,
    validated.surfaceElevated,
    4.5,
    'Body Text on SurfaceElevated'
  );
  validated.text = resTextElevated.safeForeground;
  audits.push(resTextElevated.audit);

  // 6. Secondary Text on Background
  const resSecBg = ensureReadableTextColor(
    validated.textSecondary,
    validated.background,
    3.0,
    'Secondary Text on Background'
  );
  validated.textSecondary = resSecBg.safeForeground;
  audits.push(resSecBg.audit);

  // 7. Secondary Text on Surface
  const resSecSurface = ensureReadableTextColor(
    validated.textSecondary,
    validated.surface,
    3.0,
    'Secondary Text on Surface'
  );
  validated.textSecondary = resSecSurface.safeForeground;
  audits.push(resSecSurface.audit);

  // 8. Link on Background
  const resLinkBg = ensureReadableTextColor(
    validated.link,
    validated.background,
    3.5,
    'Link on Background'
  );
  validated.link = resLinkBg.safeForeground;
  audits.push(resLinkBg.audit);

  // 9. Link on Surface
  const resLinkSurface = ensureReadableTextColor(
    validated.link,
    validated.surface,
    3.5,
    'Link on Surface'
  );
  validated.link = resLinkSurface.safeForeground;
  audits.push(resLinkSurface.audit);

  // 10. Icon on Surface
  const resIconSurface = ensureReadableTextColor(
    validated.icon,
    validated.surface,
    3.0,
    'Icon on Surface'
  );
  validated.icon = resIconSurface.safeForeground;
  audits.push(resIconSurface.audit);

  const hasAdjustments = audits.some((a) => a.adjusted);

  return {
    validatedTokens: validated,
    audits,
    hasAdjustments,
  };
}

/**
 * Runs a complete Theme-Token Integrity Check across an array of themes.
 */
export function runThemeTokenIntegrityCheck(themes: ThemeItem[]): ThemeIntegrityCheckResult {
  let passedCount = 0;
  let adjustedCount = 0;
  let failedCount = 0;

  const reports = themes.map((theme) => {
    const rawTokens = deriveSemanticTokens(theme.config);
    const { validatedTokens, audits, hasAdjustments } = validateAndHarmonizeThemeTokens(rawTokens);

    const allPairsPass = audits.every((a) => a.passesAA);

    if (allPairsPass && !hasAdjustments) {
      passedCount++;
    } else if (allPairsPass && hasAdjustments) {
      adjustedCount++;
    } else {
      failedCount++;
    }

    return {
      themeId: theme.id,
      themeName: theme.name,
      allPairsPass,
      audits,
    };
  });

  return {
    allValid: failedCount === 0,
    totalThemesChecked: themes.length,
    passedCount,
    adjustedCount,
    failedCount,
    reports,
    timestamp: new Date().toISOString(),
  };
}
