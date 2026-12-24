// src/services/m2ParentNavigationService.ts
// M2 UNIVERSAL SYSTEM BACK & PARENT NAVIGATION ENGINE — V2.0
// Authoritative global navigation stack, overlay/drawer priority manager,
// browser/Android/iOS native back integration, state/scroll preservation,
// and unsaved-form / financial-transaction safety layer.
//
// Reuses the existing M2 navigation architecture (zero duplicate routers).

import { m2AuthoritativeModuleRegistryService } from './m2AuthoritativeModuleRegistryService';

export type M2NavigationLevel =
  | 'MASTER'
  | 'MODULE'
  | 'SECTION'
  | 'ENGINE'
  | 'FUNCTION'
  | 'DETAIL';

export interface M2NavigationNode {
  id: string;
  name: string;
  level: M2NavigationLevel;
  parentId?: string | null;
  parentName?: string | null;
  targetTab?: string;
  customBackAction?: () => void;
  metadata?: Record<string, any>;
}

export interface ParentNavState {
  currentNode: M2NavigationNode;
  immediateParent: M2NavigationNode | null;
  breadcrumbTrail: M2NavigationNode[];
  canGoBack: boolean;
  historyDepth: number;
  forwardDepth: number;
  activeBackLayerCount: number;
  pendingConfirmation: M2BackSafetyConfirmation | null;
  rootBackPromptActive: boolean;
}

export const BACK_PRIORITY = {
  CRITICAL: 120,
  MODAL: 100,
  DRAWER: 80,
  FULLSCREEN: 60,
  NESTED: 40,
  HISTORY: 20,
  ROOT: 0,
} as const;

export type BackLayerPriorityValue = number;

export type SystemBackSource =
  | 'BROWSER_POPSTATE'
  | 'ANDROID_HARDWARE_BACK'
  | 'EDGE_SWIPE_GESTURE'
  | 'KEYBOARD_ESCAPE'
  | 'VISIBLE_BACK_BUTTON'
  | 'CUSTOM_EVENT'
  | 'PROGRAMMATIC';

export interface M2BackLayerRegistration {
  id: string;
  priority: BackLayerPriorityValue;
  label?: string;
  /** Return false to decline handling and fall through to next layer */
  handler: () => boolean | void;
  /** Whether unsaved-form / financial guards should be checked before running this layer */
  checkGuards?: boolean;
  /** Whether keyboard Escape should trigger this layer (default true for priority >= FULLSCREEN) */
  dismissOnEscape?: boolean;
  seq?: number;
}

export interface M2UnsavedFormGuard {
  id: string;
  label: string;
  message?: string;
  hasUnsavedChanges: () => boolean;
  onDiscard?: () => void | Promise<void>;
}

export interface M2FinancialTransactionGuard {
  id: string;
  label: string;
  message?: string;
  /** Pending / in-flight financial transaction that must not be silently cancelled/reversed/repeated */
  hasPendingTransaction: () => boolean;
  onKeepInBackground?: () => void;
  onSafeCancel?: () => void | Promise<void>;
}

export interface M2BackSafetyConfirmation {
  id: string;
  type: 'UNSAVED_FORM' | 'FINANCIAL_TX';
  title: string;
  message: string;
  guardLabel: string;
  primaryConfirmLabel: string;
  secondaryStayLabel: string;
  source: SystemBackSource;
}

export interface M2NavigationHistoryEntry {
  tab: string;
  label: string;
  timestamp: number;
  seq: number;
}

export interface M2ScrollSnapshot {
  scrollTop: number;
  scrollLeft: number;
  updatedAt: number;
}

export interface M2SystemBackResult {
  handled: boolean;
  action:
    | 'CANCEL_CONFIRMATION'
    | 'CLOSE_MODAL'
    | 'CLOSE_DRAWER'
    | 'EXIT_FULLSCREEN'
    | 'POP_NESTED'
    | 'POP_CHILD_NODE'
    | 'HISTORY_BACK'
    | 'PARENT_MODULE'
    | 'CONFIRM_UNSAVED'
    | 'CONFIRM_FINANCIAL'
    | 'ROOT_PROMPT'
    | 'ROOT_EXIT'
    | 'NONE';
  layerId?: string;
  fromTab?: string;
  toTab?: string;
  deferredForConfirmation?: boolean;
}

const ROOT_MASTER_NODE: M2NavigationNode = {
  id: 'dashboard',
  name: 'M2 Master',
  level: 'MASTER',
  parentId: null,
  parentName: null,
  targetTab: 'dashboard',
};

// Authoritative mapping of child tabs/sections to their direct parent module and section
const KNOWN_PARENT_MAP: Record<
  string,
  { parentId: string; parentName: string; parentTab: string; level: M2NavigationLevel; name: string }
> = {
  // Database Module & Children
  database: { parentId: 'dashboard', parentName: 'M2 Master', parentTab: 'dashboard', level: 'MODULE', name: 'Database' },
  'backup-recovery': { parentId: 'database', parentName: 'Database', parentTab: 'database', level: 'SECTION', name: 'Backup & Recovery' },
  'database-management': { parentId: 'database', parentName: 'Database', parentTab: 'database', level: 'SECTION', name: 'Database Management' },
  'database-abstraction': { parentId: 'database', parentName: 'Database', parentTab: 'database', level: 'SECTION', name: 'Database Abstraction' },
  'cloud-backup': { parentId: 'backup-recovery', parentName: 'Backup & Recovery', parentTab: 'backup-recovery', level: 'ENGINE', name: 'Cloud Backup' },
  'backup-details': { parentId: 'cloud-backup', parentName: 'Cloud Backup', parentTab: 'backup-recovery', level: 'DETAIL', name: 'Backup Details' },

  // Social Media & Accounts Module
  'm2-social': { parentId: 'dashboard', parentName: 'M2 Master', parentTab: 'dashboard', level: 'MODULE', name: 'Social Media & Accounts' },
  'm2-social-media': { parentId: 'dashboard', parentName: 'M2 Master', parentTab: 'dashboard', level: 'MODULE', name: 'M2 Social Media' },
  'social-accounts': { parentId: 'm2-social', parentName: 'Social Media & Accounts', parentTab: 'm2-social', level: 'SECTION', name: 'Account Manager' },
  'social-api-center': { parentId: 'm2-social', parentName: 'Social Media & Accounts', parentTab: 'm2-social', level: 'SECTION', name: 'Social API Center' },
  'social-vault': { parentId: 'm2-social', parentName: 'Social Media & Accounts', parentTab: 'm2-social', level: 'SECTION', name: 'Password Vault' },
  'social-sync-center': { parentId: 'm2-social', parentName: 'Social Media & Accounts', parentTab: 'm2-social', level: 'SECTION', name: 'M2 Sync Center' },

  // Browser Module
  'm2-browser': { parentId: 'dashboard', parentName: 'M2 Master', parentTab: 'dashboard', level: 'MODULE', name: 'M2 Browser' },
  'browser-downloads': { parentId: 'm2-browser', parentName: 'M2 Browser', parentTab: 'm2-browser', level: 'SECTION', name: 'Downloads' },
  'browser-history': { parentId: 'm2-browser', parentName: 'M2 Browser', parentTab: 'm2-browser', level: 'SECTION', name: 'History' },
  'browser-security': { parentId: 'm2-browser', parentName: 'M2 Browser', parentTab: 'm2-browser', level: 'SECTION', name: 'Security & Certs' },

  // Cybersecurity Module
  'm2-cybersecurity': { parentId: 'dashboard', parentName: 'M2 Master', parentTab: 'dashboard', level: 'MODULE', name: 'Cybersecurity' },
  cve: { parentId: 'm2-cybersecurity', parentName: 'Cybersecurity', parentTab: 'm2-cybersecurity', level: 'SECTION', name: 'CVE Ledger' },
  'cve-control': { parentId: 'm2-cybersecurity', parentName: 'Cybersecurity', parentTab: 'm2-cybersecurity', level: 'SECTION', name: 'CVE Control' },
  'threat-intel': { parentId: 'm2-cybersecurity', parentName: 'Cybersecurity', parentTab: 'm2-cybersecurity', level: 'SECTION', name: 'Threat Intelligence' },
  'crashed-centre': { parentId: 'm2-cybersecurity', parentName: 'Cybersecurity', parentTab: 'm2-cybersecurity', level: 'SECTION', name: 'Crashed Centre' },

  // Trading Module
  'm2-trading': { parentId: 'dashboard', parentName: 'M2 Master', parentTab: 'dashboard', level: 'MODULE', name: 'M2 Trading' },
  'trading-bots': { parentId: 'm2-trading', parentName: 'M2 Trading', parentTab: 'm2-trading', level: 'SECTION', name: 'Algorithmic Bots' },
  'trading-portfolio': { parentId: 'm2-trading', parentName: 'M2 Trading', parentTab: 'm2-trading', level: 'SECTION', name: 'Portfolio Overview' },

  // Academy Module
  academy: { parentId: 'dashboard', parentName: 'M2 Master', parentTab: 'dashboard', level: 'MODULE', name: 'M2 Academy' },
  'academy-courses': { parentId: 'academy', parentName: 'M2 Academy', parentTab: 'academy', level: 'SECTION', name: 'Courses' },
  'academy-lessons': { parentId: 'academy', parentName: 'M2 Academy', parentTab: 'academy', level: 'SECTION', name: 'Lesson Workspace' },

  // Device Repair Module
  'm2-device-repair': { parentId: 'dashboard', parentName: 'M2 Master', parentTab: 'dashboard', level: 'MODULE', name: 'Device Repair' },
  'repair-diagnostics': { parentId: 'm2-device-repair', parentName: 'Device Repair', parentTab: 'm2-device-repair', level: 'SECTION', name: 'Hardware Diagnostics' },

  // Verification & Validation Centre
  verification: { parentId: 'dashboard', parentName: 'M2 Master', parentTab: 'dashboard', level: 'MODULE', name: 'Verification Centre' },
  'account-verification': { parentId: 'verification', parentName: 'Verification Centre', parentTab: 'verification', level: 'SECTION', name: 'Account Verification' },
  'bulk-validation': { parentId: 'account-verification', parentName: 'Account Verification', parentTab: 'verification', level: 'ENGINE', name: 'Bulk Validation' },
  'batch-results': { parentId: 'bulk-validation', parentName: 'Bulk Validation', parentTab: 'verification', level: 'FUNCTION', name: 'Batch Results' },
  'individual-result': { parentId: 'batch-results', parentName: 'Batch Results', parentTab: 'verification', level: 'DETAIL', name: 'Individual Result' },

  // Advanced System & Settings
  'advanced-system': { parentId: 'dashboard', parentName: 'M2 Master', parentTab: 'dashboard', level: 'MODULE', name: 'Advanced System' },
  settings: { parentId: 'dashboard', parentName: 'M2 Master', parentTab: 'dashboard', level: 'MODULE', name: 'Settings' },
  kernel: { parentId: 'advanced-system', parentName: 'Advanced System', parentTab: 'advanced-system', level: 'SECTION', name: 'Kernel Core' },
  launcher: { parentId: 'advanced-system', parentName: 'Advanced System', parentTab: 'advanced-system', level: 'SECTION', name: 'App Launcher' },
  'update-center': { parentId: 'advanced-system', parentName: 'Advanced System', parentTab: 'advanced-system', level: 'SECTION', name: 'Update Center' },

  // Development & Build Workspace
  'manual-development': { parentId: 'dashboard', parentName: 'M2 Master', parentTab: 'dashboard', level: 'MODULE', name: 'Manual Dev Workspace' },
  'manual-dev': { parentId: 'dashboard', parentName: 'M2 Master', parentTab: 'dashboard', level: 'MODULE', name: 'Manual Dev Workspace' },
  preview: { parentId: 'manual-development', parentName: 'Manual Dev Workspace', parentTab: 'manual-development', level: 'SECTION', name: 'Live Preview' },
  'finalize-app': { parentId: 'manual-development', parentName: 'Manual Dev Workspace', parentTab: 'manual-development', level: 'SECTION', name: 'Finalize App' },

  // Theming & Skin Engine
  themes: { parentId: 'dashboard', parentName: 'M2 Master', parentTab: 'dashboard', level: 'MODULE', name: 'Themes Manager' },
  'theme-manager': { parentId: 'themes', parentName: 'Themes Manager', parentTab: 'themes', level: 'SECTION', name: 'Skin Overrides' },
};

class M2ParentNavigationService {
  private static instance: M2ParentNavigationService;
  private currentStack: M2NavigationNode[] = [ROOT_MASTER_NODE];
  private listeners: Set<() => void> = new Set();
  private globalSetActiveTab?: (tab: string) => void;

  // Step-by-step tab navigation history & forward stack (anti-duplicate, anti-loop)
  private currentActiveTab: string = 'dashboard';
  private navigationHistory: M2NavigationHistoryEntry[] = [];
  private forwardHistory: M2NavigationHistoryEntry[] = [];
  private historySeqCounter: number = 1;
  private isInternalHistoryTransition: boolean = false;
  private currentBrowserHistIdx: number = 0;

  // Priority-ordered back layers (MODAL > DRAWER > FULLSCREEN > NESTED)
  private backLayers: Map<string, M2BackLayerRegistration> = new Map();
  private layerSeqCounter: number = 1;

  // State, filter, tab & scroll preservation stores
  private screenStateStore: Map<string, any> = new Map();
  private scrollPositionStore: Map<string, M2ScrollSnapshot> = new Map();
  private scrollCaptureHandler?: () => { scrollTop: number; scrollLeft: number } | null;
  private scrollRestoreHandler?: (snap: M2ScrollSnapshot) => void;

  // Safety guards & pending confirmation modal state
  private unsavedGuards: Map<string, M2UnsavedFormGuard> = new Map();
  private financialGuards: Map<string, M2FinancialTransactionGuard> = new Map();
  private pendingConfirmation: M2BackSafetyConfirmation | null = null;
  private pendingBackResumeAction: (() => void) | null = null;

  // Auth / App root awareness & double-back exit protection
  private isAuthRootActive: boolean = false;
  private rootBackPromptTimer: ReturnType<typeof setTimeout> | null = null;
  private rootBackPromptActive: boolean = false;

  // Native integration lifecycle
  private isNativeInitialized: boolean = false;
  private nativeTeardownFns: Array<() => void> = [];

  private constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('m2:parent-nav-set', ((e: CustomEvent<M2NavigationNode>) => {
        if (e.detail) {
          this.setChildContext(e.detail);
        }
      }) as EventListener);

      window.addEventListener('m2:parent-nav-pop', (() => {
        this.popChildView();
      }) as EventListener);
    }
  }

  public static getInstance(): M2ParentNavigationService {
    if (!M2ParentNavigationService.instance) {
      M2ParentNavigationService.instance = new M2ParentNavigationService();
    }
    return M2ParentNavigationService.instance;
  }

  /**
   * Bind the activeTab dispatcher from App.tsx or ScreenViewportFrame
   */
  public bindTabNavigator(dispatcher: (tab: string) => void): void {
    this.globalSetActiveTab = dispatcher;
  }

  /**
   * Inform navigation engine whether user is on Pre-Boot Auth screen vs authenticated shell
   */
  public setAuthRootMode(isAuthRoot: boolean): void {
    this.isAuthRootActive = isAuthRoot;
    this.clearRootBackPrompt();
    this.notifyListeners();
  }

  public getIsAuthRootMode(): boolean {
    return this.isAuthRootActive;
  }

  /**
   * Bind active scroll container capture/restore callbacks from ScreenViewportFrame
   */
  public bindScrollHandlers(
    captureFn: () => { scrollTop: number; scrollLeft: number } | null,
    restoreFn: (snap: M2ScrollSnapshot) => void
  ): () => void {
    this.scrollCaptureHandler = captureFn;
    this.scrollRestoreHandler = restoreFn;
    return () => {
      if (this.scrollCaptureHandler === captureFn) this.scrollCaptureHandler = undefined;
      if (this.scrollRestoreHandler === restoreFn) this.scrollRestoreHandler = undefined;
    };
  }

  /**
   * Navigate directly to a specific target tab using the bound dispatcher or global event
   */
  public navigateToTab(tab: string): void {
    this.captureCurrentScrollPosition();
    if (this.globalSetActiveTab) {
      this.globalSetActiveTab(tab);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('m2:navigate', { detail: tab }));
    }
  }

  /**
   * Capture current viewport scroll before switching tabs/screens
   */
  public captureCurrentScrollPosition(tabKey?: string): void {
    const key = (tabKey || this.currentActiveTab || 'dashboard').toLowerCase().trim();
    if (this.scrollCaptureHandler) {
      try {
        const coords = this.scrollCaptureHandler();
        if (coords) {
          this.scrollPositionStore.set(key, {
            scrollTop: coords.scrollTop,
            scrollLeft: coords.scrollLeft,
            updatedAt: Date.now(),
          });
        }
      } catch {}
    }
  }

  /**
   * Save & retrieve preserved screen state (search filters, active sub-tabs, pagination, drafts)
   */
  public saveScreenState<T>(screenKey: string, value: T): void {
    this.screenStateStore.set(screenKey, value);
  }

  public getScreenState<T>(screenKey: string): T | undefined {
    return this.screenStateStore.get(screenKey) as T | undefined;
  }

  public clearScreenState(screenKey: string): void {
    this.screenStateStore.delete(screenKey);
  }

  public saveScrollPosition(screenKey: string, scrollTop: number, scrollLeft = 0): void {
    this.scrollPositionStore.set(screenKey.toLowerCase().trim(), {
      scrollTop,
      scrollLeft,
      updatedAt: Date.now(),
    });
  }

  public getScrollPosition(screenKey: string): M2ScrollSnapshot | undefined {
    return this.scrollPositionStore.get(screenKey.toLowerCase().trim());
  }

  public restoreScrollForTab(tabKey: string): void {
    const snap = this.getScrollPosition(tabKey);
    if (snap && this.scrollRestoreHandler) {
      this.scrollRestoreHandler(snap);
    }
  }

  /**
   * Register a priority-based back-dismissible layer (Modal, Drawer, Fullscreen, Nested Screen).
   * Returns an unregister cleanup function.
   */
  public registerBackLayer(reg: M2BackLayerRegistration): () => void {
    const existing = this.backLayers.get(reg.id);
    const seq = existing?.seq ?? ++this.layerSeqCounter;
    this.backLayers.set(reg.id, {
      ...reg,
      seq,
      dismissOnEscape:
        reg.dismissOnEscape !== undefined
          ? reg.dismissOnEscape
          : reg.priority >= BACK_PRIORITY.FULLSCREEN,
    });
    this.notifyListeners();

    return () => {
      const current = this.backLayers.get(reg.id);
      if (current && current.seq === seq) {
        this.backLayers.delete(reg.id);
        this.notifyListeners();
      }
    };
  }

  public getSortedBackLayers(): M2BackLayerRegistration[] {
    return Array.from(this.backLayers.values()).sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return (b.seq || 0) - (a.seq || 0);
    });
  }

  /**
   * Register unsaved form / dirty editor protection
   */
  public registerUnsavedGuard(guard: M2UnsavedFormGuard): () => void {
    this.unsavedGuards.set(guard.id, guard);
    return () => {
      this.unsavedGuards.delete(guard.id);
    };
  }

  /**
   * Register pending financial transaction protection
   */
  public registerFinancialGuard(guard: M2FinancialTransactionGuard): () => void {
    this.financialGuards.set(guard.id, guard);
    return () => {
      this.financialGuards.delete(guard.id);
    };
  }

  /**
   * Check whether any registered financial or unsaved guard blocks immediate departure
   */
  public checkDepartureSafety(
    source: SystemBackSource,
    resumeAction: () => void
  ): M2BackSafetyConfirmation | null {
    for (const guard of this.financialGuards.values()) {
      try {
        if (guard.hasPendingTransaction()) {
          const confirmation: M2BackSafetyConfirmation = {
            id: `CONFIRM-FIN-${Date.now()}`,
            type: 'FINANCIAL_TX',
            title: 'Active Financial Operation Protected',
            message:
              guard.message ||
              `${guard.label} has an active or pending financial operation. Navigating away will keep it running safely without cancelling, reversing, or duplicating it.`,
            guardLabel: guard.label,
            primaryConfirmLabel: 'Keep Safe & Go Back',
            secondaryStayLabel: 'Stay Here',
            source,
          };
          this.pendingConfirmation = confirmation;
          this.pendingBackResumeAction = () => {
            try {
              guard.onKeepInBackground?.();
            } catch {}
            resumeAction();
          };
          this.notifyListeners();
          return confirmation;
        }
      } catch {}
    }

    for (const guard of this.unsavedGuards.values()) {
      try {
        if (guard.hasUnsavedChanges()) {
          const confirmation: M2BackSafetyConfirmation = {
            id: `CONFIRM-DIRTY-${Date.now()}`,
            type: 'UNSAVED_FORM',
            title: 'Unsaved Changes Detected',
            message:
              guard.message ||
              `You have unsaved changes in ${guard.label}. Do you want to discard them and return to the previous screen?`,
            guardLabel: guard.label,
            primaryConfirmLabel: 'Discard & Go Back',
            secondaryStayLabel: 'Continue Editing',
            source,
          };
          this.pendingConfirmation = confirmation;
          this.pendingBackResumeAction = () => {
            try {
              const maybePromise = guard.onDiscard?.();
              if (maybePromise && typeof (maybePromise as Promise<void>).then === 'function') {
                (maybePromise as Promise<void>).then(
                  () => resumeAction(),
                  () => resumeAction()
                );
                return;
              }
            } catch {}
            resumeAction();
          };
          this.notifyListeners();
          return confirmation;
        }
      } catch {}
    }

    return null;
  }

  public getPendingConfirmation(): M2BackSafetyConfirmation | null {
    return this.pendingConfirmation;
  }

  public confirmPendingBack(): void {
    const resume = this.pendingBackResumeAction;
    this.pendingConfirmation = null;
    this.pendingBackResumeAction = null;
    this.notifyListeners();
    if (resume) {
      resume();
    }
  }

  public cancelPendingBack(): void {
    this.pendingConfirmation = null;
    this.pendingBackResumeAction = null;
    this.notifyListeners();
  }

  /**
   * Synchronize navigation state with the current top-level active tab.
   * Automatically resolves whether activeTab is M2 Master, a Real Module, or a Section,
   * and maintains step-by-step history without duplicate entries or loops.
   */
  public syncActiveTab(activeTab: string): void {
    const rawKey = (activeTab || 'dashboard').toLowerCase().trim();
    const tabKey = rawKey === 'm2-master' || rawKey === 'mod-dash' ? 'dashboard' : rawKey;

    const prevTab = this.currentActiveTab;
    const isTransition = prevTab !== tabKey;

    if (isTransition && !this.isInternalHistoryTransition) {
      this.captureCurrentScrollPosition(prevTab);
      const prevTop = this.navigationHistory[this.navigationHistory.length - 1];
      if (!prevTop || prevTop.tab !== prevTab) {
        this.navigationHistory.push({
          tab: prevTab,
          label: this.resolveTabLabel(prevTab),
          timestamp: Date.now(),
          seq: ++this.historySeqCounter,
        });
        if (this.navigationHistory.length > 50) {
          this.navigationHistory.shift();
        }
      }
      // Clear forward stack on genuine new forward navigation
      this.forwardHistory = [];
      this.pushBrowserHistoryState(tabKey);
    }

    this.isInternalHistoryTransition = false;
    this.currentActiveTab = tabKey;
    if (isTransition) {
      this.clearRootBackPrompt();
    }

    if (tabKey === 'dashboard') {
      this.currentStack = [ROOT_MASTER_NODE];
      this.notifyListeners();
      return;
    }

    // Check if known in KNOWN_PARENT_MAP
    if (KNOWN_PARENT_MAP[tabKey]) {
      const mapping = KNOWN_PARENT_MAP[tabKey];
      const currentNode: M2NavigationNode = {
        id: tabKey,
        name: mapping.name,
        level: mapping.level,
        parentId: mapping.parentId,
        parentName: mapping.parentName,
        targetTab: tabKey,
      };

      const trail = this.buildKnownAncestorTrail(tabKey);
      this.currentStack = [ROOT_MASTER_NODE, ...trail, currentNode];
      this.notifyListeners();
      return;
    }

    // Otherwise lookup in authoritative registry
    let realModule = null;
    try {
      const allMods = m2AuthoritativeModuleRegistryService.getAllRealModules();
      realModule = allMods.find(
        (m) =>
          m.navigation?.targetTab?.toLowerCase() === tabKey ||
          m.id?.toLowerCase() === tabKey
      );
    } catch {
      // fallback
    }

    if (realModule) {
      const parentId = realModule.parentId || 'dashboard';
      let parentName = 'M2 Master';
      let parentTab = 'dashboard';

      if (parentId !== 'dashboard') {
        try {
          const parentMod = m2AuthoritativeModuleRegistryService.getModuleById(parentId);
          if (parentMod) {
            parentName = parentMod.name;
            parentTab = parentMod.navigation?.targetTab || parentId;
          }
        } catch {
          // ignore
        }
      }

      const modNode: M2NavigationNode = {
        id: realModule.navigation?.targetTab || tabKey,
        name: realModule.name || tabKey,
        level: 'MODULE',
        parentId,
        parentName,
        targetTab: realModule.navigation?.targetTab || tabKey,
      };

      if (parentId === 'dashboard') {
        this.currentStack = [ROOT_MASTER_NODE, modNode];
      } else {
        this.currentStack = [
          ROOT_MASTER_NODE,
          {
            id: parentTab,
            name: parentName,
            level: 'MODULE',
            parentId: 'dashboard',
            parentName: 'M2 Master',
            targetTab: parentTab,
          },
          modNode,
        ];
      }

      this.notifyListeners();
      return;
    }

    // Generic fallback for any arbitrary route: parent is M2 Master
    const genericNode: M2NavigationNode = {
      id: tabKey,
      name: tabKey.toUpperCase().replace(/-/g, ' '),
      level: 'MODULE',
      parentId: 'dashboard',
      parentName: 'M2 Master',
      targetTab: tabKey,
    };
    this.currentStack = [ROOT_MASTER_NODE, genericNode];
    this.notifyListeners();
  }

  private buildKnownAncestorTrail(tabKey: string): M2NavigationNode[] {
    const ancestors: M2NavigationNode[] = [];
    const visited = new Set<string>([tabKey]);
    let cursor = KNOWN_PARENT_MAP[tabKey]?.parentId;

    while (cursor && cursor !== 'dashboard' && !visited.has(cursor)) {
      visited.add(cursor);
      const mapEntry = KNOWN_PARENT_MAP[cursor];
      if (!mapEntry) break;
      ancestors.unshift({
        id: cursor,
        name: mapEntry.name,
        level: mapEntry.level,
        parentId: mapEntry.parentId,
        parentName: mapEntry.parentName,
        targetTab: cursor,
      });
      cursor = mapEntry.parentId;
    }
    return ancestors;
  }

  private resolveTabLabel(tabKey: string): string {
    if (tabKey === 'dashboard') return 'M2 Master';
    if (KNOWN_PARENT_MAP[tabKey]) return KNOWN_PARENT_MAP[tabKey].name;
    try {
      const mod = m2AuthoritativeModuleRegistryService
        .getAllRealModules()
        .find(
          (m) =>
            m.navigation?.targetTab?.toLowerCase() === tabKey ||
            m.id?.toLowerCase() === tabKey
        );
      if (mod?.name) return mod.name;
    } catch {}
    return tabKey.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  /**
   * Called by sub-views, drawers, sections, or engines to announce a deeper hierarchy level
   * (e.g. Engine inside Section, Function inside Engine, Detail inside Function)
   */
  public pushChildView(child: M2NavigationNode): void {
    const currentTop = this.currentStack[this.currentStack.length - 1] || ROOT_MASTER_NODE;
    if (currentTop.id === child.id) {
      return; // Deduplicate identical top view
    }

    const resolvedChild: M2NavigationNode = {
      ...child,
      parentId: child.parentId || currentTop.id,
      parentName: child.parentName || currentTop.name,
      targetTab: child.targetTab || currentTop.targetTab,
      metadata: { ...child.metadata, isDynamicChild: true },
    };

    this.currentStack.push(resolvedChild);
    this.notifyListeners();
  }

  /**
   * Set explicit child view context (overwriting stack above the immediate parent)
   */
  public setChildContext(child: M2NavigationNode): void {
    const currentTop = this.currentStack[this.currentStack.length - 1];
    if (currentTop && currentTop.id === child.id) {
      return; // Already active
    }

    const dynamicChild: M2NavigationNode = {
      ...child,
      metadata: { ...child.metadata, isDynamicChild: true },
    };

    if (dynamicChild.parentId && currentTop && currentTop.id === dynamicChild.parentId) {
      this.currentStack.push(dynamicChild);
    } else {
      const parentIdx = this.currentStack.findIndex((n) => n.id === dynamicChild.parentId);
      if (parentIdx >= 0) {
        this.currentStack = this.currentStack.slice(0, parentIdx + 1);
        this.currentStack.push(dynamicChild);
      } else {
        this.currentStack.push(dynamicChild);
      }
    }
    this.notifyListeners();
  }

  /**
   * Pop child view, returning to immediate parent
   */
  public popChildView(): M2NavigationNode | null {
    if (this.currentStack.length <= 1) {
      return null;
    }
    const popped = this.currentStack.pop() || null;
    this.notifyListeners();
    return popped;
  }

  /**
   * Execute unified system back with strict overlay priority, nested step-by-step traversal,
   * state/scroll preservation, and unsaved/financial safety confirmation.
   *
   * Priority Order:
   * 1. Dismiss pending safety confirmation modal (CRITICAL = 120)
   * 2. Topmost open dialog/modal (MODAL = 100)
   * 3. Topmost expanded drawer/menu/popover (DRAWER = 80)
   * 4. Exit fullscreen or nested preview (FULLSCREEN = 60)
   * 5. Previous nested screen / sub-tab / child node (NESTED = 40)
   * 6. Previous tab in step-by-step history or immediate parent module (HISTORY = 20)
   * 7. At App Root: double-back root safety or Android/iOS native bridge exit (ROOT = 0)
   */
  public executeSystemBack(
    source: SystemBackSource = 'PROGRAMMATIC',
    options: { skipGuards?: boolean } = {}
  ): M2SystemBackResult {
    // 1. If safety confirmation dialog itself is open, dismiss it safely (stay on current screen)
    if (this.pendingConfirmation) {
      this.cancelPendingBack();
      return { handled: true, action: 'CANCEL_CONFIRMATION' };
    }

    const sortedLayers = this.getSortedBackLayers();

    // For keyboard Escape, only dismiss overlays/drawers/fullscreen (>= FULLSCREEN priority)
    const eligibleLayers =
      source === 'KEYBOARD_ESCAPE'
        ? sortedLayers.filter((l) => l.dismissOnEscape && l.priority >= BACK_PRIORITY.FULLSCREEN)
        : sortedLayers;

    // 2-5. Priority Layers (MODAL -> DRAWER -> FULLSCREEN -> NESTED)
    for (const layer of eligibleLayers) {
      const performLayerBack = () => {
        try {
          const result = layer.handler();
          return result !== false;
        } catch (err) {
          console.warn('[M2SystemBack] Layer handler failed:', layer.id, err);
          return false;
        }
      };

      if (layer.checkGuards && !options.skipGuards) {
        const hasGuard = this.checkDepartureSafety(source, () => {
          performLayerBack();
        });
        if (hasGuard) {
          return {
            handled: true,
            action: hasGuard.type === 'FINANCIAL_TX' ? 'CONFIRM_FINANCIAL' : 'CONFIRM_UNSAVED',
            layerId: layer.id,
            deferredForConfirmation: true,
          };
        }
      }

      if (performLayerBack()) {
        const action: M2SystemBackResult['action'] =
          layer.priority >= BACK_PRIORITY.MODAL
            ? 'CLOSE_MODAL'
            : layer.priority >= BACK_PRIORITY.DRAWER
            ? 'CLOSE_DRAWER'
            : layer.priority >= BACK_PRIORITY.FULLSCREEN
            ? 'EXIT_FULLSCREEN'
            : 'POP_NESTED';
        return {
          handled: true,
          action,
          layerId: layer.id,
        };
      }
    }

    // Keyboard Escape stops after overlay/fullscreen dismissal (do not switch module tabs on Escape)
    if (source === 'KEYBOARD_ESCAPE') {
      return { handled: false, action: 'NONE' };
    }

    // In Pre-Boot Auth screen root (when no nested auth sub-mode handled it above)
    if (this.isAuthRootActive) {
      return this.handleRootBack(source);
    }

    // 5b. Check deep dynamic in-tab child nodes pushed onto currentStack beyond tab level
    const topNode = this.currentStack[this.currentStack.length - 1];
    if (this.currentStack.length > 2 && topNode?.metadata?.isDynamicChild) {
      const execChildPop = () => {
        if (topNode.customBackAction) {
          try {
            topNode.customBackAction();
          } catch {}
        }
        this.popChildView();
      };

      if (!options.skipGuards) {
        const confirm = this.checkDepartureSafety(source, execChildPop);
        if (confirm) {
          return {
            handled: true,
            action: confirm.type === 'FINANCIAL_TX' ? 'CONFIRM_FINANCIAL' : 'CONFIRM_UNSAVED',
            deferredForConfirmation: true,
          };
        }
      }
      execChildPop();
      return {
        handled: true,
        action: 'POP_CHILD_NODE',
        fromTab: this.currentActiveTab,
        toTab: this.currentActiveTab,
      };
    }

    // 6. Step-by-step Tab Navigation History (never skip intermediate visited steps!)
    if (this.navigationHistory.length > 0) {
      const fromTab = this.currentActiveTab;
      const execHistoryPop = () => {
        const prev = this.navigationHistory.pop();
        if (!prev) return;
        this.captureCurrentScrollPosition(fromTab);
        this.forwardHistory.push({
          tab: fromTab,
          label: this.resolveTabLabel(fromTab),
          timestamp: Date.now(),
          seq: ++this.historySeqCounter,
        });
        this.isInternalHistoryTransition = true;
        this.navigateToTab(prev.tab);
        this.notifyListeners();
      };

      if (!options.skipGuards) {
        const confirm = this.checkDepartureSafety(source, execHistoryPop);
        if (confirm) {
          return {
            handled: true,
            action: confirm.type === 'FINANCIAL_TX' ? 'CONFIRM_FINANCIAL' : 'CONFIRM_UNSAVED',
            fromTab,
            deferredForConfirmation: true,
          };
        }
      }

      const targetPreview = this.navigationHistory[this.navigationHistory.length - 1];
      execHistoryPop();
      return {
        handled: true,
        action: 'HISTORY_BACK',
        fromTab,
        toTab: targetPreview?.tab,
      };
    }

    // 6b. If history stack is empty but user is inside a non-dashboard module/section,
    // return to immediate parent (or dashboard) cleanly
    if (this.currentActiveTab !== 'dashboard') {
      const state = this.getState();
      const targetTab = state.immediateParent?.targetTab || 'dashboard';
      const fromTab = this.currentActiveTab;

      const execParentReturn = () => {
        this.captureCurrentScrollPosition(fromTab);
        this.forwardHistory.push({
          tab: fromTab,
          label: this.resolveTabLabel(fromTab),
          timestamp: Date.now(),
          seq: ++this.historySeqCounter,
        });
        this.isInternalHistoryTransition = true;
        this.navigateToTab(targetTab);
        this.notifyListeners();
      };

      if (!options.skipGuards) {
        const confirm = this.checkDepartureSafety(source, execParentReturn);
        if (confirm) {
          return {
            handled: true,
            action: confirm.type === 'FINANCIAL_TX' ? 'CONFIRM_FINANCIAL' : 'CONFIRM_UNSAVED',
            fromTab,
            toTab: targetTab,
            deferredForConfirmation: true,
          };
        }
      }

      execParentReturn();
      return {
        handled: true,
        action: 'PARENT_MODULE',
        fromTab,
        toTab: targetTab,
      };
    }

    // 7. At Application Root (Dashboard or Auth Root)
    return this.handleRootBack(source);
  }

  /**
   * Step forward if user previously navigated back via history
   */
  public executeSystemForward(): M2SystemBackResult {
    if (this.forwardHistory.length === 0) {
      return { handled: false, action: 'NONE' };
    }
    const next = this.forwardHistory.pop()!;
    const fromTab = this.currentActiveTab;
    this.captureCurrentScrollPosition(fromTab);
    this.navigationHistory.push({
      tab: fromTab,
      label: this.resolveTabLabel(fromTab),
      timestamp: Date.now(),
      seq: ++this.historySeqCounter,
    });
    this.isInternalHistoryTransition = true;
    this.navigateToTab(next.tab);
    this.notifyListeners();
    return {
      handled: true,
      action: 'HISTORY_BACK',
      fromTab,
      toTab: next.tab,
    };
  }

  private handleRootBack(source: SystemBackSource): M2SystemBackResult {
    if (typeof window === 'undefined') {
      return { handled: false, action: 'NONE' };
    }

    const w = window as any;

    // Second back press within 2.2s confirms root exit behavior on native shells
    if (this.rootBackPromptActive) {
      this.clearRootBackPrompt();
      const bridged = this.invokeNativeExitBridge(w);
      window.dispatchEvent(
        new CustomEvent('m2:root-back-confirmed', { detail: { source, nativeExitInvoked: bridged } })
      );
      return { handled: bridged, action: 'ROOT_EXIT' };
    }

    // First back press at root -> activate brief confirmation toast
    this.rootBackPromptActive = true;
    if (this.rootBackPromptTimer) clearTimeout(this.rootBackPromptTimer);
    this.rootBackPromptTimer = setTimeout(() => {
      this.clearRootBackPrompt();
    }, 2200);
    this.notifyListeners();

    window.dispatchEvent(new CustomEvent('m2:root-back-requested', { detail: { source } }));
    return { handled: true, action: 'ROOT_PROMPT' };
  }

  private clearRootBackPrompt(): void {
    if (this.rootBackPromptTimer) {
      clearTimeout(this.rootBackPromptTimer);
      this.rootBackPromptTimer = null;
    }
    if (this.rootBackPromptActive) {
      this.rootBackPromptActive = false;
      this.notifyListeners();
    }
  }

  private invokeNativeExitBridge(w: any): boolean {
    try {
      if (w.AndroidBridge?.onBackAtRoot) {
        w.AndroidBridge.onBackAtRoot();
        return true;
      }
      if (w.AndroidBridge?.exitApp) {
        w.AndroidBridge.exitApp();
        return true;
      }
      if (w.Android?.exitApp) {
        w.Android.exitApp();
        return true;
      }
      if (w.android?.closeApp) {
        w.android.closeApp();
        return true;
      }
      if (w.Capacitor?.Plugins?.App?.exitApp) {
        w.Capacitor.Plugins.App.exitApp();
        return true;
      }
      if (w.navigator?.app?.exitApp) {
        w.navigator.app.exitApp();
        return true;
      }
      if (w.webkit?.messageHandlers?.M2NativeBack?.postMessage) {
        w.webkit.messageHandlers.M2NativeBack.postMessage({ action: 'exitAtRoot' });
        return true;
      }
    } catch {}
    return false;
  }

  /**
   * Execute Back to Immediate Parent action (preserved compatibility API for M2ParentBackButton).
   */
  public navigateBack(): boolean {
    if (this.currentStack.length <= 1) {
      return false; // Already at root (M2 Master)
    }

    const currentNode = this.currentStack[this.currentStack.length - 1];

    if (currentNode.customBackAction) {
      try {
        currentNode.customBackAction();
      } catch (err) {
        console.warn('[M2ParentNav] Error executing custom back action:', err);
      }
    }

    this.currentStack.pop();
    const parentNode = this.currentStack[this.currentStack.length - 1] || ROOT_MASTER_NODE;

    if (parentNode.targetTab && this.globalSetActiveTab) {
      this.isInternalHistoryTransition = true;
      this.globalSetActiveTab(parentNode.targetTab);
    }

    this.notifyListeners();

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('m2:parent-nav-executed', {
          detail: {
            fromNode: currentNode,
            toParentNode: parentNode,
          },
        })
      );
    }

    return true;
  }

  /**
   * Directly navigate back to a specific ancestor in the trail
   */
  public navigateToAncestor(targetNodeId: string): void {
    const idx = this.currentStack.findIndex((n) => n.id === targetNodeId);
    if (idx < 0) return;

    this.currentStack = this.currentStack.slice(0, idx + 1);
    const targetNode = this.currentStack[idx];
    if (targetNode.targetTab && this.globalSetActiveTab) {
      this.globalSetActiveTab(targetNode.targetTab);
    }
    this.notifyListeners();
  }

  /**
   * Push browser history entry safely without breaking SSR / iframe environments.
   * When `targetIdx` is provided, keeps `histIdx` aligned instead of drifting upward.
   */
  private pushBrowserHistoryState(
    tabKey: string,
    extra: { isGuardFrame?: boolean; targetIdx?: number } = {}
  ): void {
    if (typeof window === 'undefined' || !window.history?.pushState) return;
    try {
      const nextIdx =
        typeof extra.targetIdx === 'number' ? extra.targetIdx : this.currentBrowserHistIdx + 1;
      this.currentBrowserHistIdx = Math.max(nextIdx, 1);
      window.history.pushState(
        {
          __m2Nav: true,
          tab: tabKey,
          histIdx: this.currentBrowserHistIdx,
          historyDepth: this.navigationHistory.length,
          ...(extra.isGuardFrame ? { isGuardFrame: true } : {}),
        },
        ''
      );
    } catch {}
  }

  /**
   * Ensure a live guard entry sits above the root sentinel so the phone's Back button
   * or edge-swipe fires `popstate` inside the app instead of immediately exiting.
   */
  private ensureGuardHistoryFrame(): void {
    if (typeof window === 'undefined' || !window.history?.pushState) return;
    try {
      const state = window.history.state;
      if (!state || !state.__m2Nav || state.isRootSentinel) {
        this.pushBrowserHistoryState(this.currentActiveTab, {
          isGuardFrame: true,
          targetIdx: 1,
        });
      }
    } catch {}
  }

  /**
   * Initialize platform-native back integrations once per window lifecycle:
   * - Browser History API (`popstate` back & forward with root sentinel + guard frame)
   * - Android Chrome gesture-backed guard frame (prevents Chrome history-skipping intervention)
   * - Android hardware back (`backbutton`, `M2HandleSystemBack`, `onAndroidBackPressed`, Capacitor)
   * - Android & iOS edge-swipe touch gesture
   * - Desktop Keyboard `Escape` for overlays/modals/drawers/fullscreen
   */
  public initNativeBackIntegration(): () => void {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return () => {};
    }
    if (this.isNativeInitialized) {
      return () => {};
    }
    this.isNativeInitialized = true;

    const w = window as any;
    let hasUserGestureGuard = false;
    let allowNaturalBrowserExit = false;

    // Seed initial browser history sentinel floor (histIdx: 0) AND one active guard entry (histIdx: 1)
    // so the very first phone Back press stays inside the app (e.g. closing modals/drawers, returning
    // from Register/Reset to Sign In, or showing "Press Back again to exit").
    try {
      if (!window.history.state || !window.history.state.__m2Nav) {
        window.history.replaceState(
          {
            __m2Nav: true,
            tab: this.currentActiveTab,
            histIdx: 0,
            isRootSentinel: true,
          },
          ''
        );
        this.currentBrowserHistIdx = 0;
        this.pushBrowserHistoryState(this.currentActiveTab, {
          isGuardFrame: true,
          targetIdx: 1,
        });
      } else if (window.history.state.isRootSentinel) {
        this.currentBrowserHistIdx = 0;
        this.pushBrowserHistoryState(this.currentActiveTab, {
          isGuardFrame: true,
          targetIdx: 1,
        });
      } else if (typeof window.history.state.histIdx === 'number') {
        this.currentBrowserHistIdx = window.history.state.histIdx;
      }
    } catch {}

    // Android Chrome skips programmatic pushState entries created before user interaction.
    // On the very first real user gesture, guarantee a gesture-backed guard frame exists.
    const onFirstUserGesture = () => {
      if (hasUserGestureGuard) return;
      hasUserGestureGuard = true;
      allowNaturalBrowserExit = false;
      try {
        const st = window.history.state;
        if (!st || !st.__m2Nav || st.isRootSentinel) {
          this.ensureGuardHistoryFrame();
        }
      } catch {}
    };
    window.addEventListener('pointerdown', onFirstUserGesture, { passive: true });
    window.addEventListener('touchstart', onFirstUserGesture, { passive: true });

    // 1. Browser Back / Forward (`popstate`) — handles phone hardware back, gesture back & browser buttons
    const onPopState = (e: PopStateEvent) => {
      if (allowNaturalBrowserExit) {
        return;
      }

      const state = e.state;
      const incomingIdx = typeof state?.histIdx === 'number' ? state.histIdx : null;
      const prevIdx = this.currentBrowserHistIdx;

      // Browser Forward detection
      if (incomingIdx !== null && incomingIdx > prevIdx && this.forwardHistory.length > 0) {
        this.currentBrowserHistIdx = incomingIdx;
        this.executeSystemForward();
        return;
      }

      // If any high-priority layer (Modal, Drawer, Fullscreen, Nested, or Safety Confirm) is active,
      // consume the back gesture at that layer and keep the current history index aligned.
      const topStackNode = this.currentStack[this.currentStack.length - 1];
      const hasOverlayOrNested =
        Boolean(this.pendingConfirmation) ||
        this.getSortedBackLayers().length > 0 ||
        Boolean(topStackNode?.metadata?.isDynamicChild);

      if (hasOverlayOrNested) {
        const res = this.executeSystemBack('BROWSER_POPSTATE');
        if (res.handled) {
          this.pushBrowserHistoryState(this.currentActiveTab, {
            targetIdx: Math.max(prevIdx, 1),
          });
          return;
        }
      }

      if (incomingIdx !== null) {
        this.currentBrowserHistIdx = incomingIdx;
      }

      // Step-by-step history back
      const res = this.executeSystemBack('BROWSER_POPSTATE');

      if (res.action === 'ROOT_EXIT') {
        // Native WebView/Capacitor handled exit directly; in a normal mobile browser/PWA,
        // allow the next history back to naturally leave the app.
        if (!res.handled) {
          allowNaturalBrowserExit = true;
          try {
            window.history.back();
          } catch {}
        }
        return;
      }

      // Re-arm the guard entry if confirmation is open, root toast was shown,
      // or we landed back on the root sentinel while still inside the app.
      if (
        res.deferredForConfirmation ||
        res.action === 'ROOT_PROMPT' ||
        (res.handled && (state?.isRootSentinel || this.currentBrowserHistIdx <= 0))
      ) {
        this.pushBrowserHistoryState(this.currentActiveTab, {
          isGuardFrame: true,
          targetIdx: 1,
        });
      }
    };
    window.addEventListener('popstate', onPopState);

    // 2. Android Hardware Back Button (Cordova / WebView / Capacitor)
    const onCordovaBackButton = (e: Event) => {
      if (typeof (e as any).preventDefault === 'function') {
        (e as any).preventDefault();
      }
      this.executeSystemBack('ANDROID_HARDWARE_BACK');
    };
    document.addEventListener('backbutton', onCordovaBackButton, false);

    // Global Native Android WebView & iOS WKWebView Bridges
    w.M2HandleSystemBack = (source?: SystemBackSource) => {
      const result = this.executeSystemBack(source || 'ANDROID_HARDWARE_BACK');
      return result.handled;
    };
    w.onAndroidBackPressed = () => {
      const result = this.executeSystemBack('ANDROID_HARDWARE_BACK');
      return result.handled;
    };

    const onCustomSystemBack = (e: CustomEvent<{ source?: SystemBackSource }>) => {
      this.executeSystemBack(e?.detail?.source || 'CUSTOM_EVENT');
    };
    window.addEventListener('m2:system-back', onCustomSystemBack as EventListener);

    // Optional Capacitor App plugin listener
    let capHandle: { remove?: () => void } | null = null;
    try {
      if (w.Capacitor?.Plugins?.App?.addListener) {
        capHandle = w.Capacitor.Plugins.App.addListener('backButton', () => {
          this.executeSystemBack('ANDROID_HARDWARE_BACK');
        });
      }
    } catch {}

    // 3. Touch Edge-Swipe Back Gesture (Android left/right edge + iOS left edge)
    let touchTracking: {
      startX: number;
      startY: number;
      edge: 'LEFT' | 'RIGHT';
      startTime: number;
    } | null = null;

    const onTouchStart = (e: TouchEvent) => {
      if (!e.touches || e.touches.length !== 1) {
        touchTracking = null;
        return;
      }
      const t = e.touches[0];
      const vw = window.innerWidth || 1024;
      const target = e.target as HTMLElement | null;
      if (
        target?.closest?.('[data-no-back-swipe="true"]') ||
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT'
      ) {
        touchTracking = null;
        return;
      }

      if (t.clientX <= 28) {
        touchTracking = { startX: t.clientX, startY: t.clientY, edge: 'LEFT', startTime: Date.now() };
      } else if (t.clientX >= vw - 28) {
        touchTracking = { startX: t.clientX, startY: t.clientY, edge: 'RIGHT', startTime: Date.now() };
      } else {
        touchTracking = null;
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!touchTracking || !e.changedTouches || e.changedTouches.length === 0) {
        touchTracking = null;
        return;
      }
      const t = e.changedTouches[0];
      const dx = t.clientX - touchTracking.startX;
      const dy = t.clientY - touchTracking.startY;
      const elapsed = Date.now() - touchTracking.startTime;
      const isLeftValid = touchTracking.edge === 'LEFT' && dx >= 64;
      const isRightValid = touchTracking.edge === 'RIGHT' && dx <= -64;

      touchTracking = null;

      if (elapsed <= 800 && (isLeftValid || isRightValid) && Math.abs(dy) <= 48 && Math.abs(dx) >= Math.abs(dy) * 1.5) {
        this.executeSystemBack('EDGE_SWIPE_GESTURE');
      }
    };

    const onTouchCancel = () => {
      touchTracking = null;
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchCancel, { passive: true });

    // 4. Unified Keyboard Escape Handler (respects overlay/drawer/fullscreen LIFO priority)
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const res = this.executeSystemBack('KEYBOARD_ESCAPE');
      if (res.handled) {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const cleanup = () => {
      window.removeEventListener('pointerdown', onFirstUserGesture);
      window.removeEventListener('touchstart', onFirstUserGesture);
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('backbutton', onCordovaBackButton, false);
      window.removeEventListener('m2:system-back', onCustomSystemBack as EventListener);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchCancel);
      window.removeEventListener('keydown', onKeyDown);
      try {
        capHandle?.remove?.();
      } catch {}
      this.isNativeInitialized = false;
    };
    this.nativeTeardownFns.push(cleanup);
    return cleanup;
  }

  /**
   * Reset runtime navigation history & transient guards (primarily for isolated unit testing)
   */
  public resetRuntimeStateForTesting(initialTab = 'dashboard'): void {
    this.navigationHistory = [];
    this.forwardHistory = [];
    this.backLayers.clear();
    this.unsavedGuards.clear();
    this.financialGuards.clear();
    this.screenStateStore.clear();
    this.scrollPositionStore.clear();
    this.pendingConfirmation = null;
    this.pendingBackResumeAction = null;
    this.isAuthRootActive = false;
    this.clearRootBackPrompt();
    this.currentActiveTab = initialTab;
    this.isInternalHistoryTransition = true;
    this.syncActiveTab(initialTab);
  }

  /**
   * Retrieve current state snapshot
   */
  public getState(): ParentNavState {
    const currentNode = this.currentStack[this.currentStack.length - 1] || ROOT_MASTER_NODE;
    const immediateParent =
      this.currentStack.length > 1
        ? this.currentStack[this.currentStack.length - 2]
        : null;

    return {
      currentNode,
      immediateParent,
      breadcrumbTrail: [...this.currentStack],
      canGoBack: this.currentStack.length > 1 || this.navigationHistory.length > 0,
      historyDepth: this.navigationHistory.length,
      forwardDepth: this.forwardHistory.length,
      activeBackLayerCount: this.backLayers.size,
      pendingConfirmation: this.pendingConfirmation,
      rootBackPromptActive: this.rootBackPromptActive,
    };
  }

  public getNavigationHistory(): M2NavigationHistoryEntry[] {
    return [...this.navigationHistory];
  }

  public getForwardHistory(): M2NavigationHistoryEntry[] {
    return [...this.forwardHistory];
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    for (const listener of this.listeners) {
      try {
        listener();
      } catch (e) {
        console.error('[M2ParentNav] Listener error:', e);
      }
    }
  }
}

export const m2ParentNavigationService = M2ParentNavigationService.getInstance();
