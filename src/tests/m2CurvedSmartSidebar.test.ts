// src/tests/m2CurvedSmartSidebar.test.ts
// Automated Test Suite for M2-CMD-NAV-001 — Curved Smart Sidebar Upgrade

if (typeof globalThis.localStorage === 'undefined') {
  const store: Record<string, string> = {};
  (globalThis as any).localStorage = {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, val: string) => {
      store[key] = String(val);
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      Object.keys(store).forEach((k) => delete store[k]);
    },
  };
}

import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import {
  createInitialSmartSidebarState,
  transitionPointerEnter,
  transitionPointerLeave,
  transitionTriggerTap,
  transitionTogglePin,
  transitionExplicitClose,
  transitionToggleDropdown,
  transitionToggleNestedDropdown,
  transitionSelectionStart,
  transitionAfterSelection,
  transitionEscapeKey,
  buildLogicalSidebarGroups,
  validateNoDuplicateSidebarModules,
  hasSidebarModuleAccess,
} from '../services/m2SmartSidebarController';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { INITIAL_NAVIGATION_GROUPS } from '../data/initialData';

console.log('================================================================');
console.log('M2-CMD-NAV-001 — CURVED SMART SIDEBAR UPGRADE TEST SUITE');
console.log('================================================================');

// 1. Auto-Hide State Transitions
let state = createInitialSmartSidebarState('dashboard', false);
assert.strictEqual(state.isSidebarOpen, false, 'Initial unpinned sidebar starts auto-hidden');
assert.strictEqual(state.isSidebarPinned, false, 'Initial sidebar starts unpinned');

state = transitionPointerEnter(state);
assert.strictEqual(state.isSidebarOpen, true, 'Pointer enter opens sidebar');
assert.strictEqual(state.isPointerInside, true, 'Pointer inside flag updated');

state = transitionPointerLeave(state);
assert.strictEqual(
  state.isSidebarOpen,
  false,
  'Pointer leave auto-hides sidebar when unpinned and no dropdown is open'
);
assert.strictEqual(state.isPointerInside, false, 'Pointer inside cleared on leave');
console.log('✓ PASS: 1. Smart Auto-Hide works cleanly on pointer enter/leave');

// 2 & 3. Tap-to-Lock (Pin) & Pointer Movement Protection
state = transitionTriggerTap(state);
assert.strictEqual(state.isSidebarOpen, true, 'Trigger tap opens sidebar');
assert.strictEqual(state.isSidebarPinned, true, 'Trigger tap locks (pins) sidebar');

state = transitionPointerLeave(state);
assert.strictEqual(
  state.isSidebarOpen,
  true,
  'Pointer leaving does NOT close pinned sidebar'
);
assert.strictEqual(state.isSidebarPinned, true, 'Pinned state persists on pointer leave');
console.log('✓ PASS: 2 & 3. Tap-to-Lock pins sidebar and resists pointer exit');

// Explicit unpin + auto-hide behavior
state = transitionTogglePin(state);
assert.strictEqual(state.isSidebarPinned, false, 'Toggle pin unpins sidebar');
assert.strictEqual(
  state.isSidebarOpen,
  false,
  'Unpinned sidebar with pointer outside and no active dropdown auto-hides'
);
console.log('✓ PASS: Explicit unpin control works cleanly');

// 4 & 5. Dropdown Persistence & Nested Dropdown Resistance
state = transitionPointerEnter(state);
state = transitionToggleDropdown(state, 'GRP-BUILD');
assert.strictEqual(state.activeDropdown, 'GRP-BUILD', 'Dropdown GRP-BUILD opened');

// Moving pointer outside an open dropdown must NOT close dropdown or sidebar
state = transitionPointerLeave(state);
assert.strictEqual(state.isPointerInside, false, 'Pointer marked outside');
assert.strictEqual(
  state.isSidebarOpen,
  true,
  'Sidebar remains open while dropdown GRP-BUILD is active'
);
assert.strictEqual(
  state.activeDropdown,
  'GRP-BUILD',
  'Open dropdown persists when pointer moves outside'
);

// Nested dropdown inside open group
state = transitionToggleNestedDropdown(state, 'MODULE-001');
assert.strictEqual(state.activeNestedDropdown, 'MODULE-001', 'Nested submenu opens');
assert.strictEqual(state.activeDropdown, 'GRP-BUILD', 'Parent dropdown remains open');
state = transitionPointerLeave(state);
assert.strictEqual(state.isSidebarOpen, true, 'Nested dropdown prevents auto-hide');
console.log('✓ PASS: 4 & 5. Dropdown & nested dropdown persistence prevents auto-dismissal');

// 6. After Selection: Navigates, updates activeModule, closes dropdown, respects pin vs auto-hide
const postAutoHideNav = transitionAfterSelection(state, 'manual-development');
assert.strictEqual(postAutoHideNav.activeModule, 'manual-development', 'activeModule updated');
assert.strictEqual(postAutoHideNav.activeDropdown, null, 'Dropdown closed after selection');
assert.strictEqual(
  postAutoHideNav.activeNestedDropdown,
  null,
  'Nested dropdown closed after selection'
);
assert.strictEqual(
  postAutoHideNav.isSidebarOpen,
  false,
  'Unpinned sidebar returns to auto-hide after navigation'
);

// Same selection when pinned keeps sidebar open
let pinnedState = transitionTriggerTap(createInitialSmartSidebarState('dashboard', false));
pinnedState = transitionToggleDropdown(pinnedState, 'GRP-INTELLIGENCE');
const postPinnedNav = transitionAfterSelection(pinnedState, 'setlite');
assert.strictEqual(postPinnedNav.activeModule, 'setlite', 'Pinned navigation updates activeModule');
assert.strictEqual(postPinnedNav.activeDropdown, null, 'Dropdown closes after pinned navigation');
assert.strictEqual(postPinnedNav.isSidebarOpen, true, 'Pinned sidebar stays open after navigation');
assert.strictEqual(postPinnedNav.isSidebarPinned, true, 'Pinned lock preserved after navigation');
console.log('✓ PASS: 6. Submenu selection closes dropdown & respects pin/auto-hide mode');

// Escape Key Hierarchy & Mid-Selection Protection
let escState = transitionTriggerTap(createInitialSmartSidebarState('dashboard', false));
escState = transitionToggleDropdown(escState, 'GRP-CORE');
escState = transitionToggleNestedDropdown(escState, 'MOD-005-DB');
escState = transitionSelectionStart(escState);
const duringSelectionEsc = transitionEscapeKey(escState);
assert.strictEqual(
  duringSelectionEsc.activeNestedDropdown,
  'MOD-005-DB',
  'Escape does NOT dismiss active submenu while selection interaction is in progress'
);

// After selection interaction flag cleared, Escape steps cleanly: nested -> group -> close
escState = { ...escState, isSelectionInProgress: false };
escState = transitionEscapeKey(escState);
assert.strictEqual(escState.activeNestedDropdown, null, 'First Escape closes nested submenu');
assert.strictEqual(escState.activeDropdown, 'GRP-CORE', 'Parent dropdown stays open');
escState = transitionEscapeKey(escState);
assert.strictEqual(escState.activeDropdown, null, 'Second Escape closes parent dropdown');
escState = transitionEscapeKey(escState);
assert.strictEqual(escState.isSidebarOpen, false, 'Third Escape closes sidebar');
console.log('✓ PASS: Escape key hierarchy & mid-selection guard verified');

// 7, 8, 9 & 11. Registry Single Source of Truth, All Modules Present, Permissions & No Duplicates
const realModules = m2AuthoritativeModuleRegistryService.getAllRealModules();
const organized = buildLogicalSidebarGroups(
  realModules,
  INITIAL_NAVIGATION_GROUPS,
  () => true,
  null
);

const visibleNavRealModules = realModules.filter(
  (m) => m.navigation?.visibleInNavbar !== false
);

const dupCheck = validateNoDuplicateSidebarModules(
  organized.pinnedDashboard,
  organized.groups
);
assert.strictEqual(dupCheck.valid, true, `No duplicates found (dups: ${dupCheck.duplicateIds.join(',')})`);
assert(
  dupCheck.totalModules === visibleNavRealModules.length,
  `All ${visibleNavRealModules.length} visible authoritative modules preserved (${dupCheck.totalModules})`
);
for (const hiddenId of ['23', 'MOD-M2-KNOWLEDGE', 'MOD-M2-VERIFY', 'MOD-M2-APP-IDENTITY', 'MODULE-006']) {
  const regMod = realModules.find((m) => m.id === hiddenId);
  assert(regMod?.status === 'ACTIVE', `Background module (${hiddenId}) stays ACTIVE in registry`);
  assert(
    !organized.visibleModules.some((m) => m.id === hiddenId),
    `Background module (${hiddenId}) is hidden from visible sidebar navigation`
  );
}

// Verify all required modules are reachable through organized registry groups
const allReachableTabs = new Set<string>();
const allReachableLabels: string[] = [];
if (organized.pinnedDashboard) {
  allReachableTabs.add(organized.pinnedDashboard.module.navigation.targetTab);
  allReachableLabels.push(organized.pinnedDashboard.module.name);
}
for (const grp of organized.groups) {
  for (const item of grp.items) {
    allReachableTabs.add(item.module.navigation.targetTab);
    allReachableLabels.push(item.module.name);
    for (const sub of item.nestedItems) {
      allReachableTabs.add(sub.targetTab);
      allReachableLabels.push(sub.label);
    }
  }
}

const requiredRoutes = [
  'dashboard',
  'manual-development',
  'ai-master-console',
  'ai-console',
  'ai-platform',
  'preview',
  'finalize-app',
  'global-communication',
  'database',
  'setlite',
  'm2-cybersecurity',
  'm2-trading',
  'm2-device-repair',
  'health-check',
  'themes',
  'm2-browser',
  'm2-module',
  'update-center',
  'backup-recovery',
];

for (const route of requiredRoutes) {
  assert(allReachableTabs.has(route), `Authoritative route "${route}" is reachable`);
}
console.log(`✓ PASS: 7, 8 & 11. All 20+ required routes & ${visibleNavRealModules.length} visible authoritative modules reachable with zero duplicates`);

// 9. Enforce Visibility Engine filter & RBAC Role filter
const hiddenTest = buildLogicalSidebarGroups(
  realModules,
  INITIAL_NAVIGATION_GROUPS,
  (id) => id !== 'MODULE-011',
  null
);
const hiddenDup = validateNoDuplicateSidebarModules(
  hiddenTest.pinnedDashboard,
  hiddenTest.groups
);
assert.strictEqual(
  hiddenDup.totalModules,
  visibleNavRealModules.length - 1,
  'Visibility engine exclusion hides hidden module cleanly'
);

const viewerSession: any = {
  token: 'test',
  username: 'viewer',
  email: 'v@m2.test',
  role: 'VIEWER',
  loginTime: '',
  permissions: [],
  mfaVerified: false,
  expiresAt: Date.now() + 10000,
};
const superAdminMod = realModules.find((m) => m.permissions.requiredRole === 'SUPER_ADMIN');
const viewerMod = realModules.find((m) => m.permissions.authRequired === false);
assert(!!superAdminMod && !!viewerMod, 'Sample RBAC modules found');
assert.strictEqual(
  hasSidebarModuleAccess(superAdminMod!, viewerSession),
  false,
  'VIEWER role is blocked from SUPER_ADMIN authRequired module'
);
assert.strictEqual(
  hasSidebarModuleAccess(viewerMod!, viewerSession),
  true,
  'VIEWER role can access public/VIEWER module'
);
console.log('✓ PASS: 9. Central Visibility Engine & RBAC permissions enforced cleanly');

// 10. UI Component & CSS Integrity Checks (Glassmorphism, Curved Trigger, Mobile Guard, Reduced Motion)
const navComponent = fs.readFileSync(
  path.resolve(process.cwd(), 'src/components/EnterpriseAccordionNav.tsx'),
  'utf-8'
);
const headerComponent = fs.readFileSync(
  path.resolve(process.cwd(), 'src/components/HeaderNavbar.tsx'),
  'utf-8'
);
const cssFile = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');

assert(navComponent.includes('m2-curved-sidebar-panel'), 'Curved glassmorphism sidebar panel class present');
assert(!navComponent.includes('m2-curved-sidebar-trigger'), 'Desktop side-edge trigger removed from left edge');
assert(!navComponent.includes('m2-mobile-curved-edge-trigger'), 'Mobile side-edge trigger removed from left edge');
assert(headerComponent.includes('id="btn-mobile-nav-toggle"') && !headerComponent.includes('className={`lg:hidden p-2 rounded-xl'), 'Header nav bar toggle placed inside top header across all viewports');
assert(navComponent.includes('btn-pin-sidebar'), 'Explicit Pin/Unpin control present');
assert(
  navComponent.includes('if (sidebarState.activeDropdown !== null || sidebarState.activeNestedDropdown !== null)'),
  'Mobile backdrop blocks accidental closure during open dropdown'
);
assert(navComponent.includes('m2-curved-active-item'), 'Active module curved highlight applied');
assert(cssFile.includes('backdrop-filter: blur(24px)'), 'Dark smoked-glass backdrop blur CSS present');
assert(cssFile.includes('border-radius: 28px'), 'Curved rounded edge geometry present');
assert(cssFile.includes('@media (prefers-reduced-motion: reduce)'), 'Reduced motion CSS rule present');
console.log('✓ PASS: 10. Curved glassmorphism, mobile dropdown guard, & accessibility verified');

// Verify explicit close resets everything
const closed = transitionExplicitClose(postPinnedNav);
assert.strictEqual(closed.isSidebarOpen, false);
assert.strictEqual(closed.isSidebarPinned, false);
assert.strictEqual(closed.activeDropdown, null);

console.log('================================================================');
console.log('ALL M2-CMD-NAV-001 CURVED SMART SIDEBAR TESTS PASSED!');
console.log('================================================================');
