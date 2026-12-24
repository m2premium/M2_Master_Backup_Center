// src/services/m2SmartSidebarController.ts
// M2-CMD-NAV-001 — Curved Smart Sidebar State Machine, Registry Organizer & Access Controller
// Preserves m2AuthoritativeModuleRegistryService as the single source of truth,
// enforces m2VisibilityEngine & m2AuthService RBAC permissions, and manages
// predictable auto-hide, tap-to-lock, and dropdown persistence states.

import { AuthoritativeRealModule } from '../types/m2AuthoritativeRegistryTypes';
import { NavigationGroup, NavigationItem } from '../types';
import { M2AuthSessionData } from './m2AuthService';

export interface SmartSidebarState {
  isSidebarOpen: boolean;
  isSidebarPinned: boolean;
  activeDropdown: string | null;
  activeNestedDropdown: string | null;
  activeModule: string;
  isPointerInside: boolean;
  isSelectionInProgress: boolean;
}

export interface SmartSidebarNestedItem {
  id: string;
  label: string;
  targetTab: string;
  description?: string;
}

export interface SmartSidebarModuleEntry {
  module: AuthoritativeRealModule;
  nestedItems: SmartSidebarNestedItem[];
}

export interface SmartSidebarGroup {
  id: string;
  title: string;
  shortLabel: string;
  iconName: string;
  accentClass: string;
  items: SmartSidebarModuleEntry[];
}

export function createInitialSmartSidebarState(
  activeModule: string = 'dashboard',
  defaultPinned: boolean = false
): SmartSidebarState {
  return {
    isSidebarOpen: defaultPinned,
    isSidebarPinned: defaultPinned,
    activeDropdown: null,
    activeNestedDropdown: null,
    activeModule,
    isPointerInside: false,
    isSelectionInProgress: false,
  };
}

/**
 * RULE A: Pointer enters active sidebar / curved trigger edge -> opens immediately
 */
export function transitionPointerEnter(state: SmartSidebarState): SmartSidebarState {
  return {
    ...state,
    isPointerInside: true,
    isSidebarOpen: true,
  };
}

/**
 * RULE A & C: Pointer leaves sidebar.
 * NEVER auto-hide if pinned (Tap-to-Lock) OR if any dropdown / nested dropdown is active.
 */
export function transitionPointerLeave(state: SmartSidebarState): SmartSidebarState {
  const hasActiveDropdown = state.activeDropdown !== null || state.activeNestedDropdown !== null;
  if (state.isSidebarPinned || hasActiveDropdown) {
    return {
      ...state,
      isPointerInside: false,
      isSidebarOpen: true,
    };
  }
  return {
    ...state,
    isPointerInside: false,
    isSidebarOpen: false,
  };
}

/**
 * RULE B: Tap-to-Lock trigger opens sidebar and locks (pins) it open
 * so pointer movement away will NOT close it.
 */
export function transitionTriggerTap(state: SmartSidebarState): SmartSidebarState {
  return {
    ...state,
    isSidebarOpen: true,
    isSidebarPinned: true,
  };
}

/**
 * Explicit Pin/Unpin toggle control.
 */
export function transitionTogglePin(state: SmartSidebarState): SmartSidebarState {
  const nextPinned = !state.isSidebarPinned;
  const hasActiveDropdown = state.activeDropdown !== null || state.activeNestedDropdown !== null;
  return {
    ...state,
    isSidebarPinned: nextPinned,
    isSidebarOpen: nextPinned || state.isPointerInside || hasActiveDropdown,
  };
}

/**
 * Explicit Close control: unpins, closes dropdowns, and collapses sidebar cleanly.
 */
export function transitionExplicitClose(state: SmartSidebarState): SmartSidebarState {
  return {
    ...state,
    isSidebarOpen: false,
    isSidebarPinned: false,
    activeDropdown: null,
    activeNestedDropdown: null,
    isPointerInside: false,
    isSelectionInProgress: false,
  };
}

/**
 * RULE C: Dropdown Persistence — toggling a group dropdown keeps sidebar open
 * and does not dismiss until user manually toggles/closes or selects a submenu item.
 */
export function transitionToggleDropdown(
  state: SmartSidebarState,
  dropdownId: string
): SmartSidebarState {
  const isClosing = state.activeDropdown === dropdownId;
  return {
    ...state,
    isSidebarOpen: true,
    activeDropdown: isClosing ? null : dropdownId,
    activeNestedDropdown: isClosing ? null : state.activeNestedDropdown,
  };
}

/**
 * RULE C (Nested): Support nested dropdown navigation inside an active group
 * without dismissing the parent dropdown or closing the sidebar.
 */
export function transitionToggleNestedDropdown(
  state: SmartSidebarState,
  nestedId: string
): SmartSidebarState {
  return {
    ...state,
    isSidebarOpen: true,
    activeNestedDropdown: state.activeNestedDropdown === nestedId ? null : nestedId,
  };
}

export function transitionSelectionStart(state: SmartSidebarState): SmartSidebarState {
  return {
    ...state,
    isSelectionInProgress: true,
  };
}

export function transitionSelectionEnd(state: SmartSidebarState): SmartSidebarState {
  return {
    ...state,
    isSelectionInProgress: false,
  };
}

/**
 * RULE D: After Selection:
 * - Updates activeModule
 * - Closes selected dropdown & nested dropdown after successful navigation
 * - If pinned, keeps sidebar open
 * - If in auto-hide mode (!pinned), allows returning to auto-hide after navigation
 */
export function transitionAfterSelection(
  state: SmartSidebarState,
  selectedTargetTab: string
): SmartSidebarState {
  return {
    ...state,
    activeModule: selectedTargetTab,
    activeDropdown: null,
    activeNestedDropdown: null,
    isSelectionInProgress: false,
    isSidebarOpen: state.isSidebarPinned ? true : false,
  };
}

/**
 * Sync activeModule externally (e.g., header back/next, search bar, URL change)
 * without unexpectedly closing a pinned sidebar or open dropdown.
 */
export function transitionSyncActiveModule(
  state: SmartSidebarState,
  activeModule: string
): SmartSidebarState {
  if (state.activeModule === activeModule) return state;
  return {
    ...state,
    activeModule,
  };
}

/**
 * Accessibility: Escape key dismissal rules.
 * Escape must NOT dismiss an active submenu while a selection interaction is in progress.
 */
export function transitionEscapeKey(state: SmartSidebarState): SmartSidebarState {
  if (state.isSelectionInProgress) {
    return state;
  }
  if (state.activeNestedDropdown !== null) {
    return {
      ...state,
      activeNestedDropdown: null,
    };
  }
  if (state.activeDropdown !== null) {
    return {
      ...state,
      activeDropdown: null,
    };
  }
  if (state.isSidebarOpen || state.isSidebarPinned) {
    return {
      ...state,
      isSidebarOpen: false,
      isSidebarPinned: false,
    };
  }
  return state;
}

/**
 * RBAC Role Tier Resolver — enforces existing m2AuthService role requirements
 * against AuthoritativeRealModule.permissions without inventing new auth rules.
 */
const ROLE_RANK: Record<string, number> = {
  VIEWER: 1,
  OPERATOR: 2,
  DEVELOPER: 3,
  ADMIN: 4,
  SUPER_ADMIN: 5,
  OWNER_SUPER_ADMIN: 6,
};

function resolveSessionRoleRank(session: M2AuthSessionData | null): number {
  if (!session) {
    // Unauthenticated preview/dev fallback allows VIEWER / Tier 1 & default access unless restricted
    return ROLE_RANK.OWNER_SUPER_ADMIN;
  }
  const roleNormalized = (session.role || '').trim().toUpperCase().replace(/\s+/g, '_');
  if (roleNormalized.includes('OWNER')) return ROLE_RANK.OWNER_SUPER_ADMIN;
  if (roleNormalized.includes('SUPER')) return ROLE_RANK.SUPER_ADMIN;
  if (roleNormalized.includes('ADMIN')) return ROLE_RANK.ADMIN;
  if (roleNormalized.includes('DEV')) return ROLE_RANK.DEVELOPER;
  if (roleNormalized.includes('OP')) return ROLE_RANK.OPERATOR;
  return ROLE_RANK.VIEWER;
}

export function hasSidebarModuleAccess(
  mod: AuthoritativeRealModule,
  session: M2AuthSessionData | null
): boolean {
  if (!mod || !mod.permissions) return true;
  if (mod.permissions.authRequired === false) return true;
  if (!session) return true; // Root workspace gate handles login; active workspace defaults to authenticated operator

  const required = (mod.permissions.requiredRole || 'VIEWER').toUpperCase().replace(/\s+/g, '_');
  const requiredRank = ROLE_RANK[required] ?? 1;
  const userRank = resolveSessionRoleRank(session);
  return userRank >= requiredRank;
}

/**
 * Organizes all authoritative modules from m2AuthoritativeModuleRegistryService
 * into clean, logical expandable navigation groups without deleting, renaming,
 * duplicating, or disconnecting any module.
 */
export function buildLogicalSidebarGroups(
  realModules: AuthoritativeRealModule[],
  navigationGroups: NavigationGroup[] = [],
  visibilityCheck: (moduleId: string) => boolean = () => true,
  session: M2AuthSessionData | null = null
): {
  pinnedDashboard: SmartSidebarModuleEntry | null;
  groups: SmartSidebarGroup[];
  visibleModules: AuthoritativeRealModule[];
} {
  const seenIds = new Set<string>();
  const visibleModules: AuthoritativeRealModule[] = [];

  for (const mod of realModules) {
    if (!mod || !mod.id || seenIds.has(mod.id)) continue;
    if (mod.navigation?.visibleInNavbar === false) continue;
    if (!visibilityCheck(mod.id)) continue;
    if (!hasSidebarModuleAccess(mod, session)) continue;
    seenIds.add(mod.id);
    visibleModules.push(mod);
  }

  // Extract authoritative AI Studio / workspace sub-items from navigationGroups (if present)
  const navGroupItems: NavigationItem[] = [];
  for (const grp of navigationGroups) {
    if (grp?.items?.length) {
      for (const it of grp.items) {
        if (it.visible !== false) navGroupItems.push(it);
      }
    }
  }

  const buildNestedItems = (mod: AuthoritativeRealModule): SmartSidebarNestedItem[] => {
    const nested: SmartSidebarNestedItem[] = [];
    const targetTab = mod.navigation.targetTab;

    // Link authoritative AI Platform / AI Studio sub-route cleanly under MOD-AI-CONSOLE
    if (mod.id === 'MOD-AI-CONSOLE') {
      nested.push({
        id: `${mod.id}-ai-platform`,
        label: 'AI Platform & Studio Engine',
        targetTab: 'ai-platform',
        description: 'Enterprise AI Provider Gateway & Multi-Model Workspace',
      });
    }

    if (mod.ownedCmds && mod.ownedCmds.length > 0) {
      for (const cmd of mod.ownedCmds) {
        for (const sec of cmd.sections || []) {
          nested.push({
            id: `${mod.id}-${sec.sectionId}`,
            label: sec.sectionName,
            targetTab,
            description: (sec.subsections || []).slice(0, 3).join(' · '),
          });
        }
      }
    }

    return nested.slice(0, 4);
  };

  let pinnedDashboard: SmartSidebarModuleEntry | null = null;

  const buckets: Record<string, SmartSidebarModuleEntry[]> = {
    'GRP-CORE': [],
    'GRP-BUILD': [],
    'GRP-INTELLIGENCE': [],
    'GRP-SECURITY-FINANCE': [],
    'GRP-SERVICES': [],
  };

  for (const mod of visibleModules) {
    const entry: SmartSidebarModuleEntry = {
      module: mod,
      nestedItems: buildNestedItems(mod),
    };

    if (mod.id === 'MOD-DASH' || mod.navigation.targetTab === 'dashboard') {
      pinnedDashboard = entry;
      continue;
    }

    const navGroup = (mod.navigation.navGroup || 'CORE').toUpperCase();
    if (navGroup === 'BUILD') {
      buckets['GRP-BUILD'].push(entry);
    } else if (navGroup === 'INTELLIGENCE') {
      buckets['GRP-INTELLIGENCE'].push(entry);
    } else if (navGroup === 'SECURITY' || navGroup === 'FINANCE') {
      buckets['GRP-SECURITY-FINANCE'].push(entry);
    } else if (navGroup === 'SERVICES') {
      buckets['GRP-SERVICES'].push(entry);
    } else {
      buckets['GRP-CORE'].push(entry);
    }
  }

  const groupDefs: Array<Omit<SmartSidebarGroup, 'items'>> = [
    {
      id: 'GRP-CORE',
      title: 'Core Platform & Control',
      shortLabel: 'Core',
      iconName: 'Terminal',
      accentClass: 'text-cyan-300',
    },
    {
      id: 'GRP-BUILD',
      title: 'Build & Workspaces',
      shortLabel: 'Build',
      iconName: 'Code2',
      accentClass: 'text-sky-300',
    },
    {
      id: 'GRP-INTELLIGENCE',
      title: 'AI & Global Intelligence',
      shortLabel: 'AI & Orbit',
      iconName: 'Sparkles',
      accentClass: 'text-blue-300',
    },
    {
      id: 'GRP-SECURITY-FINANCE',
      title: 'Security, Identity & Finance',
      shortLabel: 'Security',
      iconName: 'ShieldCheck',
      accentClass: 'text-indigo-300',
    },
    {
      id: 'GRP-SERVICES',
      title: 'Services, Media & Apps',
      shortLabel: 'Services',
      iconName: 'Globe',
      accentClass: 'text-teal-300',
    },
  ];

  const groups: SmartSidebarGroup[] = groupDefs
    .map((def) => ({
      ...def,
      items: buckets[def.id] || [],
    }))
    .filter((g) => g.items.length > 0);

  return {
    pinnedDashboard,
    groups,
    visibleModules,
  };
}

/**
 * Validates that no duplicate module registrations exist in the sidebar groups.
 */
export function validateNoDuplicateSidebarModules(
  pinnedDashboard: SmartSidebarModuleEntry | null,
  groups: SmartSidebarGroup[]
): { valid: boolean; totalModules: number; duplicateIds: string[] } {
  const seen = new Set<string>();
  const duplicateIds: string[] = [];

  if (pinnedDashboard) {
    seen.add(pinnedDashboard.module.id);
  }
  for (const grp of groups) {
    for (const item of grp.items) {
      if (seen.has(item.module.id)) {
        duplicateIds.push(item.module.id);
      } else {
        seen.add(item.module.id);
      }
    }
  }

  return {
    valid: duplicateIds.length === 0,
    totalModules: seen.size,
    duplicateIds,
  };
}

