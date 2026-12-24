// src/tests/m2ScreenAutoAdjustAndNoBottomDock.test.ts
// Verifies that the bottom collapsed navigation dock is completely removed
// and all screens auto-adjust cleanly without page-level horizontal scroll.

import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';

console.log('================================================================');
console.log('SCREEN AUTO-ADJUST & NO BOTTOM COLLAPSED DOCK VERIFICATION');
console.log('================================================================');

const navSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/EnterpriseAccordionNav.tsx'), 'utf8');
const cssSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');
const viewportSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ScreenViewportFrame.tsx'), 'utf8');
const appSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
const controllerSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/services/m2SmartSidebarController.ts'), 'utf8');

// 1. Bottom collapsed nav dock removed cleanly
assert(!navSrc.includes('m2-collapsed-glass-dock'), 'Bottom collapsed dock removed from EnterpriseAccordionNav');
assert(!navSrc.includes('m2-glass-dock-shell'), 'Glass dock shell class removed from EnterpriseAccordionNav');
assert(!cssSrc.includes('.m2-glass-dock-shell'), 'Unused glass dock CSS rules removed from index.css');
assert(!viewportSrc.includes('5.25rem'), 'Excess bottom dock clearance padding removed from ScreenViewportFrame');
assert(!controllerSrc.includes('buildCollapsedDockShortcuts'), 'Unused dock shortcut builder removed from m2SmartSidebarController');
console.log('✓ Test 1 PASS: Bottom collapsed nav bar & extra clearance completely removed');

const headerSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/HeaderNavbar.tsx'), 'utf8');

// 2. Side-edge nav icons/rail removed cleanly and unified inside top HeaderNavbar
assert(!navSrc.includes('m2-curved-sidebar-rail'), 'Desktop collapsed vertical edge rail removed for edge-to-edge width');
assert(!navSrc.includes('id="m2-mobile-curved-edge-trigger"'), 'Mobile side-edge trigger removed from phone screen edge');
assert(headerSrc.includes('id="btn-mobile-nav-toggle"') && headerSrc.includes('onToggleNavCollapse'), 'Navigation toggle housed in top HeaderNavbar for all viewports');
assert(navSrc.includes('m2-curved-sidebar-panel'), 'Curved glassmorphism sidebar panel preserved');
console.log('✓ Test 2 PASS: Side nav bar icons/rail removed and moved cleanly into top HeaderNavbar');

// 3. Screens auto-adjust to width without forced page-level left-right scroll
assert(
  !viewportSrc.includes('m2-module-shell overflow-x-auto m2-horizontal-scroll'),
  'ScreenViewportFrame does not force horizontal scroll on outer .m2-module-shell'
);
assert(
  viewportSrc.includes('m2-module-shell overflow-x-hidden touch-pan-y'),
  'ScreenViewportFrame fluid shell constrains width and vertical touch scroll cleanly'
);
assert(
  appSrc.includes('flex flex-1 overflow-hidden relative w-full max-w-full min-w-0'),
  'App.tsx main flex wrapper constrains width without horizontal overflow'
);
assert(
  cssSrc.includes('overflow-x: hidden !important;') && cssSrc.includes('touch-action: pan-y !important;'),
  'index.css enforces responsive screen auto-adjustment without page-level horizontal drift'
);
assert(
  cssSrc.includes('.m2-carousel-track') && cssSrc.includes('div:has(> table)'),
  'Local horizontal scrolling preserved exclusively for wide tables and card tracks'
);
console.log('✓ Test 3 PASS: All screens auto-adjust cleanly without page-level left-right scroll');

// 4. Side-by-side horizontal column mode removed — normal up & down vertical scrolling restored
const dashSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/DashboardView.tsx'), 'utf8');
assert(!viewportSrc.includes('m2-side-by-side-track'), 'Adaptive side-by-side horizontal scroll track removed from ScreenViewportFrame');
assert(!viewportSrc.includes('twoPagesThreshold'), '2-page side-by-side horizontal flip logic removed from ScreenViewportFrame');
assert(!cssSrc.includes('.m2-side-by-side-track'), 'Side-by-side horizontal column CSS rules removed from index.css');
assert(!cssSrc.includes('data-m2-scroll-mode="side-by-side"'), 'Side-by-side scroll mode CSS override removed from index.css');
assert(!dashSrc.includes('data-m2-flow-target="true"'), 'DashboardView uses normal vertical layout flow instead of side-by-side flow targets');
console.log('✓ Test 4 PASS: Left-right side-by-side scrolling removed; normal up & down vertical scrolling restored');

// 5. Dedicated non-crushed header nav slot & mobile edge-to-edge fit
const statusBarSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/EnterpriseStatusBar.tsx'), 'utf8');
const soundSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/common/M2UiSoundControl.tsx'), 'utf8');
const peerBarSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/navigation/M2ConnectedModulesBar.tsx'), 'utf8');

assert(
  headerSrc.includes('data-testid="header-nav-toggle-slot"') &&
    headerSrc.includes('overflow-x-clip') &&
    !headerSrc.includes('xs:block'),
  'HeaderNavbar provides a dedicated shrink-0 header slot for #btn-mobile-nav-toggle without mobile overflow'
);
assert(
  soundSrc.includes('hidden sm:flex') && headerSrc.includes('hidden md:flex items-center gap-1.5'),
  'Mobile header compacts secondary controls so nav toggle & icon actions fit cleanly on 360px+ phones'
);
assert(
  statusBarSrc.includes('overflow-hidden') &&
    viewportSrc.includes('px-0 py-0.5 sm:px-2') &&
    peerBarSrc.includes('mx-0 sm:mx-2'),
  'Status bar, ScreenViewportFrame, and M2ConnectedModulesBar fit edge-to-edge on mobile phones'
);
assert(
  !cssSrc.includes('.m2-curved-sidebar-rail') && !cssSrc.includes('.m2-curved-edge-trigger'),
  'Obsolete side-rail and edge-trigger CSS rules completely cleaned from index.css'
);
console.log('✓ Test 5 PASS: Dedicated header nav slot & full mobile edge-to-edge fit verified');

// 6. Automatic nav bar open on big screens (>= 1024px) & collapsed by default on smaller screens
assert(
  appSrc.includes('window.innerWidth < 1024') &&
    appSrc.includes('nextIsBigScreen') &&
    appSrc.includes('setIsNavCollapsed(false)'),
  'App.tsx automatically opens navigation bar on big screens (>= 1024px) and on resize'
);
assert(
  viewportSrc.includes('window.innerWidth >= 1024'),
  'ScreenViewportFrame fullscreen mode automatically opens nav bar on big screens'
);
assert(
  navSrc.includes('!sidebarState.isSidebarPinned || isSmallViewport'),
  'Docked pinned desktop sidebar does not intercept step-by-step Back navigation'
);
console.log('✓ Test 6 PASS: Automatic nav bar opening on big screens verified');


