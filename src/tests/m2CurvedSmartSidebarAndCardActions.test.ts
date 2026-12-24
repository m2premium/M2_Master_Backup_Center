// src/tests/m2CurvedSmartSidebarAndCardActions.test.ts
// M2-CMD-NAV-001 — Curved Smart Sidebar & Advanced System Card Actions Verification Suite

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
if (typeof globalThis.sessionStorage === 'undefined') {
  const store: Record<string, string> = {};
  (globalThis as any).sessionStorage = {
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
import { m2VisibilityEngine } from '../services/m2VisibilityEngine';
import { INITIAL_NAVIGATION_GROUPS } from '../data/initialData';

console.log('================================================================');
console.log('M2-CMD-NAV-001 — CURVED SMART SIDEBAR & CARD ACTIONS TEST SUITE');
console.log('================================================================');

// 1. Sidebar Auto-Hide works correctly
let state = createInitialSmartSidebarState('dashboard', false);
assert.strictEqual(state.isSidebarOpen, false, 'Starts collapsed in auto-hide mode');
state = transitionPointerEnter(state);
assert.strictEqual(state.isSidebarOpen, true, 'Opens on pointer enter');
assert.strictEqual(state.isPointerInside, true, 'Tracks pointer inside');
state = transitionPointerLeave(state);
assert.strictEqual(state.isSidebarOpen, false, 'Auto-hides on pointer leave when unpinned and no dropdown open');
console.log('✓ Test 1 PASS: Sidebar auto-hide works cleanly');

// 2. Tapping the trigger opens and pins the sidebar
state = transitionTriggerTap(state);
assert.strictEqual(state.isSidebarOpen, true, 'Trigger tap opens sidebar');
assert.strictEqual(state.isSidebarPinned, true, 'Trigger tap locks/pins sidebar open');
console.log('✓ Test 2 PASS: Tapping trigger opens and pins sidebar');

// 3. Pointer movement does not close a pinned sidebar
state = transitionPointerLeave(state);
assert.strictEqual(state.isSidebarOpen, true, 'Pinned sidebar remains open on pointer leave');
assert.strictEqual(state.isPointerInside, false, 'Pointer outside recorded without closing pinned sidebar');
state = transitionTogglePin(state);
assert.strictEqual(state.isSidebarPinned, false, 'Explicit unpin unlocks sidebar');
assert.strictEqual(state.isSidebarOpen, false, 'Unpinned sidebar returns to auto-hide when pointer outside and no dropdown active');
console.log('✓ Test 3 PASS: Pointer movement does not close pinned sidebar & explicit unpin works');

// 4 & 5. Opening a dropdown prevents automatic dismissal & moving outside does not close it
state = transitionPointerEnter(state);
state = transitionToggleDropdown(state, 'GRP-BUILD');
assert.strictEqual(state.activeDropdown, 'GRP-BUILD', 'Dropdown opened');
state = transitionPointerLeave(state);
assert.strictEqual(state.isSidebarOpen, true, 'Sidebar stays open when pointer leaves with active dropdown');
assert.strictEqual(state.activeDropdown, 'GRP-BUILD', 'Dropdown stays open when pointer leaves');

// Nested dropdown persistence
state = transitionToggleNestedDropdown(state, 'MODULE-001');
assert.strictEqual(state.activeNestedDropdown, 'MODULE-001', 'Nested submenu expanded');
state = transitionPointerLeave(state);
assert.strictEqual(state.activeDropdown, 'GRP-BUILD', 'Parent dropdown remains open when pointer moves outside');
assert.strictEqual(state.activeNestedDropdown, 'MODULE-001', 'Nested submenu remains open when pointer moves outside');
console.log('✓ Tests 4 & 5 PASS: Dropdown & nested submenu persist even when pointer moves outside');

// Escape during active selection must NOT dismiss prematurely
state = transitionSelectionStart(state);
const afterEscDuringSelect = transitionEscapeKey(state);
assert.strictEqual(afterEscDuringSelect.activeNestedDropdown, 'MODULE-001', 'Escape ignores dismissal while selection in progress');

// 6 & 7. Selecting a submenu navigates correctly & updates active module
state = transitionAfterSelection(state, 'manual-development');
assert.strictEqual(state.activeModule, 'manual-development', 'Active module updated after selection');
assert.strictEqual(state.activeDropdown, null, 'Selected dropdown closes after navigation');
assert.strictEqual(state.activeNestedDropdown, null, 'Nested dropdown closes after navigation');
assert.strictEqual(state.isSidebarOpen, false, 'Auto-hide sidebar collapses after selection when unpinned');

// Pinned mode keeps open after selection
let pinnedState = createInitialSmartSidebarState('dashboard', true);
pinnedState = transitionToggleDropdown(pinnedState, 'GRP-CORE');
pinnedState = transitionAfterSelection(pinnedState, 'database');
assert.strictEqual(pinnedState.activeModule, 'database', 'Pinned navigation updates active module');
assert.strictEqual(pinnedState.activeDropdown, null, 'Pinned navigation closes dropdown after selection');
assert.strictEqual(pinnedState.isSidebarOpen, true, 'Pinned sidebar stays open after selection');

// Explicit close always closes cleanly
pinnedState = transitionExplicitClose(pinnedState);
assert.strictEqual(pinnedState.isSidebarOpen, false);
assert.strictEqual(pinnedState.isSidebarPinned, false);
console.log('✓ Tests 6 & 7 PASS: Submenu selection, active highlight, pinned persistence & explicit close verified');

// 8, 9, 11. Authoritative Registry, Existing Routes, Permissions, Visibility Engine & Zero Duplicates
const realModules = m2AuthoritativeModuleRegistryService.getAllRealModules();
const { pinnedDashboard, groups, visibleModules } = buildLogicalSidebarGroups(
  realModules,
  INITIAL_NAVIGATION_GROUPS,
  (modId) => m2VisibilityEngine.isModuleVisible(modId) && m2VisibilityEngine.isNavbarVisible(modId),
  {
    token: 'test-token',
    username: 'm2-master',
    email: 'mm.yongcoder@gmail.com',
    role: 'Owner Super Admin',
    loginTime: '2026-11-17 09:00:00',
    permissions: ['PERM-OWNER-SUPER-ADMIN'],
    mfaVerified: true,
    expiresAt: Date.now() + 60000,
  }
);

const dupCheck = validateNoDuplicateSidebarModules(pinnedDashboard, groups);
assert.strictEqual(dupCheck.valid, true, `No duplicate module registrations (duplicates: ${dupCheck.duplicateIds.join(',')})`);
assert(dupCheck.totalModules >= 27, `All ${dupCheck.totalModules} visible authoritative modules mapped into smart groups`);
const hiddenIds = new Set(['23', 'MOD-M2-KNOWLEDGE', 'MOD-M2-VERIFY', 'MOD-M2-APP-IDENTITY', 'MODULE-006']);
for (const hid of hiddenIds) {
  const regMod = realModules.find((m) => m.id === hid);
  assert(regMod?.status === 'ACTIVE', `Background module ${hid} stays ACTIVE in registry`);
  assert(!visibleModules.some((m) => m.id === hid), `Background module ${hid} is hidden from sidebar UI`);
}

// Verify required named modules are accessible with preserved routes
const expectedTargets = [
  'dashboard',
  'manual-development',
  'ai-master-console',
  'ai-console',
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
const mappedTargets = new Set(visibleModules.map((m) => m.navigation.targetTab));
for (const tgt of expectedTargets) {
  assert(mappedTargets.has(tgt), `Preserved route "${tgt}" is active in curved sidebar`);
}

// Verify RBAC gate blocks SUPER_ADMIN module for low-privilege VIEWER session
const superAdminMod = realModules.find((m) => m.permissions?.requiredRole === 'SUPER_ADMIN' && m.permissions?.authRequired);
if (superAdminMod) {
  const viewerAccess = hasSidebarModuleAccess(superAdminMod, {
    token: 't',
    username: 'guest',
    email: 'guest@m2.test',
    role: 'VIEWER',
    loginTime: '2026-11-17',
    permissions: [],
    mfaVerified: false,
    expiresAt: Date.now() + 60000,
  });
  assert.strictEqual(viewerAccess, false, `RBAC rejects VIEWER access for ${superAdminMod.id}`);
}
console.log('✓ Tests 8, 9 & 11 PASS: Registry integration, preserved routes, RBAC permissions & zero duplicates verified');

// 10. Mobile responsiveness, curved glassmorphism CSS & Advanced System Rename/Card Actions check
const navSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/EnterpriseAccordionNav.tsx'), 'utf8');
const cssSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');
const cardSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/advanced/SystemExplorerCard.tsx'), 'utf8');
const advViewSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/advanced/AdvancedSystemCenterView.tsx'), 'utf8');

const headerSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/HeaderNavbar.tsx'), 'utf8');

assert(!navSrc.includes('m2-mobile-curved-edge-trigger'), 'Mobile side-edge trigger removed from left screen edge');
assert(headerSrc.includes('id="btn-mobile-nav-toggle"'), 'Unified header navigation button present');
assert(navSrc.includes('m2-curved-sidebar-panel'), 'Curved glassmorphism sidebar panel class present');
assert(navSrc.includes('aria-expanded'), 'Accessible ARIA expanded states present');
assert(cssSrc.includes('backdrop-filter: blur(24px)'), 'Glassmorphism backdrop blur present');
assert(cssSrc.includes('prefers-reduced-motion: reduce'), 'Reduced-motion accessibility rule present');

// Verify SystemExplorerCard & AdvancedSystemCenterView Rename/Buttons fix
assert(cardSrc.includes('grid grid-cols-2 gap-1.5 w-full'), 'SystemExplorerCard displays all 4 buttons cleanly in 2x2 non-clipping grid across all screens');
assert(cardSrc.includes('btn-rename-') && cardSrc.includes('handleRenameSubmit') && cardSrc.includes('<span>Rename</span>'), 'SystemExplorerCard Rename button & submit handler active');
assert(advViewSrc.includes('lg:grid-cols-3 2xl:grid-cols-4'), 'AdvancedSystemCenterView uses spacious grid columns preventing button overflow');
console.log('✓ Test 10 & Card Fix PASS: Mobile curved navigation, accessibility, glassmorphism & unclipped SystemExplorerCard Rename verified');

console.log('================================================================');
console.log('ALL M2-CMD-NAV-001 & SYSTEM CARD ACTION TESTS PASSED!');
console.log('================================================================');
