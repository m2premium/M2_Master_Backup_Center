// src/services/m2ModuleSkinControllerService.ts
// =========================================================================
// M2 MODULE SKIN CONTROLLER (AUTHORITATIVE SINGLETON)
// Global Module Individual Skin Control Architecture
//
// Governed by M2 Single CMD:
// "Every eligible M2 AI Master module shall have an individual Module Skin
// control managed by the authoritative Global Module Skin Controller.
// Each module may independently select WHITE, BLACK, or DEFAULT.
// WHITE and BLACK override only that module's presentation.
// DEFAULT removes the module-specific override and returns control to
// the existing global M2 Themes system.
// Module skin preferences must never alter another module's skin,
// functionality, permissions, security, data, or behavior."
// =========================================================================

export type ModuleSkin = 'WHITE' | 'BLACK' | 'GOLDEN' | 'COPPER' | 'AZURE' | 'VIOLET' | 'SOLAR' | 'GLASS' | 'JARVIS' | 'DEFAULT';

export interface ModuleSkinTokens {
  background: string;
  surface: string;
  surfaceSecondary: string;
  surfaceElevated: string;
  text: string;
  textSecondary: string;
  border: string;
  borderStrong: string;
  input: string;
  shadow: string;
  backdropBlur?: string;
}

export const MODULE_SKIN_TOKENS: Record<'WHITE' | 'BLACK' | 'GOLDEN' | 'COPPER' | 'AZURE' | 'VIOLET' | 'SOLAR' | 'GLASS' | 'JARVIS', ModuleSkinTokens> = {
  JARVIS: {
    background: '#040d1a',
    surface: 'rgba(6, 26, 48, 0.78)',
    surfaceSecondary: 'rgba(10, 36, 66, 0.65)',
    surfaceElevated: 'rgba(14, 46, 82, 0.88)',
    text: '#E0F2FE',
    textSecondary: '#38BDF8',
    border: 'rgba(6, 182, 212, 0.45)',
    borderStrong: 'rgba(14, 165, 233, 0.85)',
    input: 'rgba(4, 18, 36, 0.82)',
    shadow: '0 8px 32px rgba(6, 182, 212, 0.28), 0 0 24px rgba(14, 165, 233, 0.22)',
    backdropBlur: '16px',
  },
  COPPER: {
    background: '#0F0705',
    surface: '#1C0D0A',
    surfaceSecondary: '#26120D',
    surfaceElevated: '#301711',
    text: '#FFF7ED',
    textSecondary: '#FDBA74',
    border: 'rgba(234, 88, 12, 0.34)',
    borderStrong: 'rgba(251, 146, 60, 0.65)',
    input: '#140907',
    shadow: '0 8px 24px rgba(0, 0, 0, 0.7), 0 0 18px rgba(234, 88, 12, 0.18)',
  },
  AZURE: {
    background: '#030B1C',
    surface: '#061635',
    surfaceSecondary: '#081D46',
    surfaceElevated: '#0B2452',
    text: '#F0F9FF',
    textSecondary: '#7DD3FC',
    border: 'rgba(14, 165, 233, 0.45)',
    borderStrong: 'rgba(56, 189, 248, 0.78)',
    input: '#041029',
    shadow: '0 8px 28px rgba(3, 11, 28, 0.82), 0 0 22px rgba(14, 165, 233, 0.28)',
  },
  VIOLET: {
    background: '#0D041C',
    surface: '#1A0836',
    surfaceSecondary: '#230C47',
    surfaceElevated: '#2A0E57',
    text: '#FAF5FF',
    textSecondary: '#D8B4FE',
    border: 'rgba(168, 85, 247, 0.45)',
    borderStrong: 'rgba(232, 121, 249, 0.78)',
    input: '#110524',
    shadow: '0 8px 28px rgba(13, 4, 28, 0.82), 0 0 22px rgba(168, 85, 247, 0.28)',
  },
  SOLAR: {
    background: '#0B0603',
    surface: '#1B0C04',
    surfaceSecondary: '#241005',
    surfaceElevated: '#2D1506',
    text: '#FFF7ED',
    textSecondary: '#FDBA74',
    border: 'rgba(249, 115, 22, 0.45)',
    borderStrong: 'rgba(251, 191, 36, 0.78)',
    input: '#120804',
    shadow: '0 8px 28px rgba(11, 6, 3, 0.82), 0 0 22px rgba(249, 115, 22, 0.28)',
  },
  WHITE: {
    background: '#FFFFFF',
    surface: '#F8FAFC',
    surfaceSecondary: '#F1F5F9',
    surfaceElevated: '#FFFFFF',
    text: '#0F172A',
    textSecondary: '#475569',
    border: '#E2E8F0',
    borderStrong: '#CBD5E1',
    input: '#FFFFFF',
    shadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
  },
  BLACK: {
    background: '#030712',
    surface: '#0B0F19',
    surfaceSecondary: '#111827',
    surfaceElevated: '#182234',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    border: '#1E293B',
    borderStrong: '#334155',
    input: '#020617',
    shadow: '0 8px 30px rgba(0, 0, 0, 0.85)',
  },
  GOLDEN: {
    background: '#070503',
    surface: '#110C06',
    surfaceSecondary: '#181108',
    surfaceElevated: '#22180B',
    text: '#FFF8EB',
    textSecondary: '#FCD34D',
    border: 'rgba(245, 158, 11, 0.28)',
    borderStrong: 'rgba(251, 191, 36, 0.6)',
    input: '#0C0804',
    shadow: '0 8px 24px rgba(0, 0, 0, 0.65), 0 0 16px rgba(245, 158, 11, 0.14)',
  },
  GLASS: {
    background: 'rgba(15, 23, 42, 0.70)',
    surface: 'rgba(30, 41, 59, 0.55)',
    surfaceSecondary: 'rgba(51, 65, 85, 0.40)',
    surfaceElevated: 'rgba(30, 41, 59, 0.75)',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    border: 'rgba(56, 189, 248, 0.28)',
    borderStrong: 'rgba(56, 189, 248, 0.65)',
    input: 'rgba(15, 23, 42, 0.65)',
    shadow: '0 8px 32px 0 rgba(0, 0, 0, 0.40), inset 0 1px 0 0 rgba(255, 255, 255, 0.12)',
    backdropBlur: '16px',
  },
};

// Canonical Module ID to targetTab / alias mappings
const MODULE_ID_MAP: Record<string, string> = {
  // Core Modules
  'dashboard': 'MOD-DASH',
  'MOD-DASH': 'MOD-DASH',
  'modules': 'MOD-001',
  'admin-modules': 'MOD-001',
  'MOD-001': 'MOD-001',
  'registries': 'MOD-002',
  'MOD-002': 'MOD-002',
  'navigation': 'MOD-003',
  'MOD-003': 'MOD-003',
  'hierarchy': 'MOD-004',
  'MOD-004': 'MOD-004',
  'database': 'MOD-005',
  'MOD-005': 'MOD-005',
  'apps': 'MOD-006',
  'applications': 'MOD-006',
  'MOD-006': 'MOD-006',
  'governance': 'MOD-007',
  'MOD-007': 'MOD-007',
  'kernel': 'MOD-008',
  'MOD-008': 'MOD-008',
  'launcher': 'MOD-009-LNCH',
  'MOD-009-LNCH': 'MOD-009-LNCH',
  'cve': 'MOD-009',
  'cve-control': 'MOD-009',
  'command-visibility-engine': 'MOD-009',
  'MOD-009': 'MOD-009',
  'sdp': 'MOD-010',
  'm2-sdp': 'MOD-010',
  'surveillance-device-presence': 'MOD-010',
  'MOD-010': 'MOD-010',
  'setlite': 'MOD-011',
  'satellite': 'MOD-011',
  'setlite-monitor': 'MOD-011',
  'MOD-011': 'MOD-011',
  'universal-package-engine': 'MOD-012',
  'package-hub': 'MOD-012',
  'packages': 'MOD-012',
  'MOD-012': 'MOD-012',
  'security': 'MOD-013',
  'MOD-013': 'MOD-013',
  'master-controller': 'MOD-014',
  'MOD-014': 'MOD-014',
  'workspace-foundation': 'MOD-015',
  'development-workspace': 'MOD-015',
  'MOD-015': 'MOD-015',
  'project-structure': 'MOD-016',
  'MOD-016': 'MOD-016',
  'source-repository': 'MOD-017',
  'MOD-017': 'MOD-017',
  'development-launcher': 'MOD-018',
  'MOD-018': 'MOD-018',
  'environment-profile': 'MOD-019',
  'MOD-019': 'MOD-019',
  'ai-config': 'MOD-020',
  'enterprise-ai-config': 'MOD-020',
  'MOD-020': 'MOD-020',
  'database-config': 'MOD-021',
  'MOD-021': 'MOD-021',
  'build-tools': 'MOD-022',
  'MOD-022': 'MOD-022',
  'testing-framework': 'MOD-023',
  'MOD-023': 'MOD-023',
  'self-healing': 'MOD-024',
  'MOD-024': 'MOD-024',

  // Extensions & Active Real Modules
  'media': 'MOD-M2-MEDIA',
  'm2-media': 'MOD-M2-MEDIA',
  'audio-player': 'MOD-M2-MEDIA',
  'media-player': 'MOD-M2-MEDIA',
  'MOD-M2-MEDIA': 'MOD-M2-MEDIA',

  'alpha': 'MOD-M2-ALPHA',
  'm2-alpha': 'MOD-M2-ALPHA',
  'voice-assistant': 'MOD-M2-ALPHA',
  'MOD-M2-ALPHA': 'MOD-M2-ALPHA',

  'note': 'MOD-M2-NOTE',
  'm2-note': 'MOD-M2-NOTE',
  'notes': 'MOD-M2-NOTE',
  'MOD-M2-NOTE': 'MOD-M2-NOTE',

  'themes': 'MOD-THEMES',
  'theme-manager': 'MOD-THEMES',
  'MOD-THEMES': 'MOD-THEMES',

  'cybersecurity': 'MOD-M2-CYBER',
  'm2-cybersecurity': 'MOD-M2-CYBER',
  'MOD-M2-CYBER': 'MOD-M2-CYBER',

  'trading': 'MOD-M2-TRADING',
  'm2-trading': 'MOD-M2-TRADING',
  'MOD-M2-TRADING': 'MOD-M2-TRADING',

  'browser': 'MOD-M2-BROWSER',
  'm2-browser': 'MOD-M2-BROWSER',
  'MOD-M2-BROWSER': 'MOD-M2-BROWSER',

  'device-repair': 'MOD-M2-REPAIR',
  'm2-device-repair': 'MOD-M2-REPAIR',
  'MOD-M2-REPAIR': 'MOD-M2-REPAIR',

  'health': 'MOD-M2-HEALTH',
  'm2-health-check': 'MOD-M2-HEALTH',
  'MOD-M2-HEALTH': 'MOD-M2-HEALTH',

  'crashed-centre': 'MOD-M2-CRASH',
  'm2-crashed-centre': 'MOD-M2-CRASH',
  'MOD-M2-CRASH': 'MOD-M2-CRASH',

  'child-tracker': 'MOD-M2-TRACKER',
  'm2-module-child-tracker': 'MOD-M2-TRACKER',
  'MOD-M2-TRACKER': 'MOD-M2-TRACKER',

  'm2-child-control-panel': 'MOD-M2-CCP',
  'child-control-panel': 'MOD-M2-CCP',
  'm2-ccp': 'MOD-M2-CCP',
  'ccp': 'MOD-M2-CCP',
  'MOD-M2-CCP': 'MOD-M2-CCP',

  'build': 'MOD-BUILD',
  'framework': 'MOD-FRAMEWORK',
  'advanced-system': 'MOD-ADVANCED-SYSTEM',
  'ai-platform': 'MOD-AI-PLATFORM',
  'backup': 'MOD-M2-BACKUP',
  'backup-recovery': 'MOD-M2-BACKUP',
  'MOD-BACKUP': 'MOD-M2-BACKUP',
  'MOD-M2-BACKUP': 'MOD-M2-BACKUP',
  'version-mgmt': 'MOD-VERSION',
  'platform-governance': 'MOD-PLAT-GOV',
  'installation-bootstrap': 'MOD-BOOTSTRAP',
  'manual-development': 'MOD-MANUAL-DEV',
  'global-hover-styles': 'MOD-HOVER',
};

class M2ModuleSkinControllerService {
  private readonly STORAGE_KEY = 'm2_module_skin_preferences_v1';
  private preferences: Record<string, ModuleSkin> = {};
  private listeners: Set<(moduleId?: string) => void> = new Set();

  constructor() {
    this.loadPreferences();
  }

  /**
   * Resolves canonical module ID from any alias or navigation tab.
   */
  public getCanonicalModuleId(idOrTab: string): string {
    if (!idOrTab) return 'MOD-UNKNOWN';
    const cleaned = idOrTab.toLowerCase().trim();
    if (MODULE_ID_MAP[idOrTab]) return MODULE_ID_MAP[idOrTab];
    if (MODULE_ID_MAP[cleaned]) return MODULE_ID_MAP[cleaned];
    return idOrTab.toUpperCase();
  }

  /**
   * Load stored preferences from persistent storage with automatic one-time migration to Obsidian Gold.
   */
  private loadPreferences(): void {
    const migrationKey = 'm2_obsidian_gold_skin_migrated_v1';
    try {
      if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
        this.preferences = { GLOBAL_DEFAULT: 'GOLDEN', 'MOD-DASH': 'GOLDEN' };
        return;
      }
      const migrated = window.localStorage.getItem(migrationKey) === 'true';
      const stored = window.localStorage.getItem(this.STORAGE_KEY);
      if (stored && migrated) {
        const parsed = JSON.parse(stored) as Record<string, ModuleSkin>;
        let changed = false;
        for (const key of Object.keys(parsed)) {
          if (parsed[key] === 'SOLAR') {
            parsed[key] = 'GOLDEN';
            changed = true;
          }
        }
        this.preferences = parsed;
        if (changed) {
          this.savePreferences();
        }
      } else {
        this.preferences = { GLOBAL_DEFAULT: 'GOLDEN', 'MOD-DASH': 'GOLDEN' };
        window.localStorage.setItem(migrationKey, 'true');
        this.savePreferences();
      }
    } catch {
      this.preferences = { GLOBAL_DEFAULT: 'GOLDEN', 'MOD-DASH': 'GOLDEN' };
    }
  }

  /**
   * Save preferences to persistent storage.
   */
  private savePreferences(): void {
    try {
      if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
        return;
      }
      window.localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.preferences));
    } catch {
      // Storage unavailable or quota exceeded
    }
  }

  /**
   * Gets the skin setting for a specific module.
   * Obsidian Gold ('GOLDEN') is the authoritative default skin for the entire application.
   */
  public getSkin(moduleIdOrTab: string): ModuleSkin {
    const canonicalId = this.getCanonicalModuleId(moduleIdOrTab);
    const stored = this.preferences[canonicalId];
    if (stored !== undefined && stored !== 'DEFAULT') {
      return stored;
    }
    const globalPref = this.preferences['GLOBAL_DEFAULT'];
    if (globalPref !== undefined && globalPref !== 'DEFAULT') {
      return globalPref;
    }
    // Default skin for the entire app is Obsidian Gold ('GOLDEN')
    return 'GOLDEN';
  }

  /**
   * Sets the skin setting for a specific module without affecting any other module.
   */
  public setSkin(moduleIdOrTab: string, skin: ModuleSkin): void {
    const canonicalId = this.getCanonicalModuleId(moduleIdOrTab);
    this.preferences[canonicalId] = skin;
    this.savePreferences();
    this.notify(canonicalId);
  }

  /**
   * Resets a module back to its natural default ('GOLDEN' / Obsidian Gold).
   */
  public resetSkin(moduleIdOrTab: string): void {
    const canonicalId = this.getCanonicalModuleId(moduleIdOrTab);
    delete this.preferences[canonicalId];
    this.savePreferences();
    this.notify(canonicalId);
  }

  /**
   * Applies Obsidian Gold Skin across all modules in the app and saves as default.
   */
  public applyObsidianGoldGlobally(): void {
    this.preferences = {};
    this.preferences['GLOBAL_DEFAULT'] = 'GOLDEN';
    this.preferences['MOD-DASH'] = 'GOLDEN';
    this.savePreferences();
    this.notify();
  }

  /**
   * Applies Jarvis Holographic HUD skin across all modules in the app and saves as default.
   */
  public applyJarvisGlobally(): void {
    this.preferences = {};
    this.preferences['GLOBAL_DEFAULT'] = 'JARVIS';
    this.preferences['MOD-DASH'] = 'JARVIS';
    this.savePreferences();
    this.notify();
  }

  /**
   * Applies Obsidian Copper skin across all modules in the app and saves as default.
   */
  public applyCopperGlobally(): void {
    this.preferences = {};
    this.preferences['GLOBAL_DEFAULT'] = 'COPPER';
    this.preferences['MOD-DASH'] = 'COPPER';
    this.savePreferences();
    this.notify();
  }

  /**
   * Applies Azure Pulse skin across all modules in the app and saves as default.
   */
  public applyAzureGlobally(): void {
    this.preferences = {};
    this.preferences['GLOBAL_DEFAULT'] = 'AZURE';
    this.preferences['MOD-DASH'] = 'AZURE';
    this.savePreferences();
    this.notify();
  }

  /**
   * Applies Royal Violet skin across all modules in the app and saves as default.
   */
  public applyVioletGlobally(): void {
    this.preferences = {};
    this.preferences['GLOBAL_DEFAULT'] = 'VIOLET';
    this.preferences['MOD-DASH'] = 'VIOLET';
    this.savePreferences();
    this.notify();
  }

  /**
   * Applies Solar Blaze skin across all modules in the app and saves as default.
   */
  public applySolarGlobally(): void {
    this.preferences = {};
    this.preferences['GLOBAL_DEFAULT'] = 'SOLAR';
    this.preferences['MOD-DASH'] = 'SOLAR';
    this.savePreferences();
    this.notify();
  }

  /**
   * Specifically sets Dashboard to M2 Default fallback
   */
  public setDashboardM2Default(): void {
    this.setSkin('MOD-DASH', 'DEFAULT');
  }

  /**
   * Specifically sets Dashboard to Obsidian Gold
   */
  public setDashboardGolden(): void {
    this.setSkin('MOD-DASH', 'GOLDEN');
  }

  /**
   * Specifically sets Dashboard to Jarvis Holographic HUD
   */
  public setDashboardJarvis(): void {
    this.setSkin('MOD-DASH', 'JARVIS');
  }

  /**
   * Specifically sets Dashboard to Obsidian Copper
   */
  public setDashboardCopper(): void {
    this.setSkin('MOD-DASH', 'COPPER');
  }

  /**
   * Specifically sets Dashboard to Azure Pulse
   */
  public setDashboardAzure(): void {
    this.setSkin('MOD-DASH', 'AZURE');
  }

  /**
   * Specifically sets Dashboard to Royal Violet
   */
  public setDashboardViolet(): void {
    this.setSkin('MOD-DASH', 'VIOLET');
  }

  /**
   * Specifically sets Dashboard to Solar Blaze
   */
  public setDashboardSolar(): void {
    this.setSkin('MOD-DASH', 'SOLAR');
  }

  /**
   * Toggles Dashboard skin between Obsidian Gold and Jarvis Holographic HUD
   */
  public toggleDashboardSkin(): ModuleSkin {
    const current = this.getSkin('MOD-DASH');
    const nextSkin: ModuleSkin = current === 'GOLDEN' ? 'JARVIS' : 'GOLDEN';
    this.setSkin('MOD-DASH', nextSkin);
    return nextSkin;
  }

  /**
   * Checks if Dashboard is currently running Obsidian Gold Skin
   */
  public isDashboardGolden(): boolean {
    const dash = this.getSkin('MOD-DASH');
    return dash === 'GOLDEN' || dash === 'DEFAULT';
  }

  /**
   * Checks if Dashboard is currently running Jarvis Holographic HUD
   */
  public isDashboardJarvis(): boolean {
    return this.getSkin('MOD-DASH') === 'JARVIS';
  }

  /**
   * Checks if Dashboard is currently running Obsidian Copper
   */
  public isDashboardCopper(): boolean {
    return this.getSkin('MOD-DASH') === 'COPPER';
  }

  /**
   * Checks if Dashboard is currently running Azure Pulse
   */
  public isDashboardAzure(): boolean {
    return this.getSkin('MOD-DASH') === 'AZURE';
  }

  /**
   * Checks if Dashboard is currently running Royal Violet
   */
  public isDashboardViolet(): boolean {
    return this.getSkin('MOD-DASH') === 'VIOLET';
  }

  /**
   * Checks if Dashboard is currently running Solar Blaze
   */
  public isDashboardSolar(): boolean {
    return this.getSkin('MOD-DASH') === 'SOLAR';
  }

  /**
   * Checks if Obsidian Gold is the active app-wide skin
   */
  public isGoldenActive(): boolean {
    const globalPref = this.preferences['GLOBAL_DEFAULT'];
    if (globalPref && globalPref !== 'GOLDEN' && globalPref !== 'DEFAULT') return false;
    const dashSkin = this.getSkin('MOD-DASH');
    return dashSkin === 'GOLDEN' || dashSkin === 'DEFAULT';
  }

  /**
   * Checks if Jarvis Holographic HUD is the active app-wide skin
   */
  public isJarvisActive(): boolean {
    const globalPref = this.preferences['GLOBAL_DEFAULT'];
    if (globalPref && globalPref !== 'JARVIS') return false;
    const dashSkin = this.getSkin('MOD-DASH');
    return dashSkin === 'JARVIS';
  }

  /**
   * Checks if Obsidian Copper is the active app-wide skin
   */
  public isCopperActive(): boolean {
    const globalPref = this.preferences['GLOBAL_DEFAULT'];
    if (globalPref && globalPref !== 'COPPER') return false;
    const dashSkin = this.getSkin('MOD-DASH');
    return dashSkin === 'COPPER';
  }

  /**
   * Checks if Azure Pulse is the active app-wide skin
   */
  public isAzureActive(): boolean {
    const globalPref = this.preferences['GLOBAL_DEFAULT'];
    if (globalPref && globalPref !== 'AZURE') return false;
    const dashSkin = this.getSkin('MOD-DASH');
    return dashSkin === 'AZURE';
  }

  /**
   * Checks if Royal Violet is the active app-wide skin
   */
  public isVioletActive(): boolean {
    const globalPref = this.preferences['GLOBAL_DEFAULT'];
    if (globalPref && globalPref !== 'VIOLET') return false;
    const dashSkin = this.getSkin('MOD-DASH');
    return dashSkin === 'VIOLET';
  }

  /**
   * Checks if Solar Blaze is the active app-wide skin
   */
  public isSolarActive(): boolean {
    const globalPref = this.preferences['GLOBAL_DEFAULT'];
    if (globalPref && globalPref !== 'SOLAR') return false;
    const dashSkin = this.getSkin('MOD-DASH');
    return dashSkin === 'SOLAR';
  }

  /**
   * Resets all module skin overrides back to system defaults (Obsidian Gold).
   */
  public resetAll(): void {
    this.preferences = { GLOBAL_DEFAULT: 'GOLDEN', 'MOD-DASH': 'GOLDEN' };
    this.savePreferences();
    this.notify();
  }

  /**
   * Returns a copy of all active preferences.
   */
  public getAllPreferences(): Record<string, ModuleSkin> {
    return { ...this.preferences };
  }

  /**
   * Returns CSS class name to apply to the module container.
   */
  public getSkinCssClass(moduleIdOrTab: string): string {
    const skin = this.getSkin(moduleIdOrTab);
    switch (skin) {
      case 'JARVIS':
        return 'm2-module-skin-jarvis';
      case 'COPPER':
        return 'm2-module-skin-copper';
      case 'AZURE':
        return 'm2-module-skin-azure';
      case 'VIOLET':
        return 'm2-module-skin-violet';
      case 'SOLAR':
        return 'm2-module-skin-solar';
      case 'WHITE':
        return 'm2-module-skin-white';
      case 'BLACK':
        return 'm2-module-skin-black';
      case 'GLASS':
        return 'm2-module-skin-glass';
      case 'GOLDEN':
      case 'DEFAULT':
      default:
        return 'm2-module-skin-golden';
    }
  }

  /**
   * Subscribes to skin preference changes.
   */
  public subscribe(listener: (moduleId?: string) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(moduleId?: string): void {
    this.listeners.forEach((listener) => {
      try {
        listener(moduleId);
      } catch (err) {
        console.error('Error notifying skin controller listener:', err);
      }
    });
  }
}

export const m2ModuleSkinControllerService = new M2ModuleSkinControllerService();
