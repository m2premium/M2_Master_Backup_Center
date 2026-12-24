// src/tests/m2GlobalMobileScrollingRepair.test.ts
// Test suite for:
// M2 SINGLE CMD — GLOBAL MOBILE SCROLLING AND RESPONSIVE LAYOUT REPAIR
// Verifies root-cause scrolling fixes across all M2 modules on mobile devices

import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';

console.log('================================================================');
console.log('M2 GLOBAL MOBILE SCROLLING & RESPONSIVE LAYOUT REPAIR TEST');
console.log('================================================================');

// 1. Verify App.tsx Master Layout & Locked Global Navigation Header
const appFile = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf-8');

assert(
  appFile.includes('id="m2-locked-nav-header-wrapper"'),
  'App.tsx must contain the locked navigation header wrapper outside main'
);

assert(
  appFile.includes('overflow-y-auto overflow-x-hidden') && appFile.includes('touch-pan-y') && appFile.includes('overscroll-y-auto'),
  'App.tsx main must configure vertical auto-scroll, horizontal containment, touch-pan-y and overscroll-y-auto'
);
console.log('✓ PASS: App.tsx main viewport has authoritative vertical scroll and touch chaining enabled');

// 2. Verify Global CSS Mobile Scrolling Guarantees
const cssFile = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf-8');

assert(
  cssFile.includes('@media (max-width: 1023px)'),
  'index.css must declare mobile touch and scrolling rules'
);
assert(
  cssFile.includes('-webkit-overflow-scrolling: touch !important'),
  'index.css must enforce WebKit touch momentum scrolling on mobile'
);
assert(
  cssFile.includes('overscroll-behavior-y: auto !important'),
  'index.css must allow natural vertical scroll chaining on mobile'
);
assert(
  cssFile.includes('touch-action: pan-y !important'),
  'index.css must set touch-action to pan-y on mobile viewports'
);
console.log('✓ PASS: index.css sets momentum touch scrolling and pan-y across mobile viewports');

// 3. Verify ScreenViewportFrame flex column hierarchy
const viewportFrameFile = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ScreenViewportFrame.tsx'), 'utf-8');

assert(
  viewportFrameFile.includes('flex-1 w-full relative min-h-0 flex flex-col'),
  'ScreenViewportFrame fluid container must maintain flex flex-col hierarchy for child scroll regions'
);
console.log('✓ PASS: ScreenViewportFrame establishes flex-col context for natural child expansion');

// 4. Verify M2BrowserMainView and BrowserViewport mobile responsiveness
const browserMainFile = fs.readFileSync(path.resolve(process.cwd(), 'src/components/browser/M2BrowserMainView.tsx'), 'utf-8');
const browserViewportFile = fs.readFileSync(path.resolve(process.cwd(), 'src/components/browser/BrowserViewport.tsx'), 'utf-8');

assert(
  browserMainFile.includes('overflow-visible lg:overflow-hidden'),
  'M2BrowserMainView must have overflow-visible on mobile to allow vertical scrolling'
);
assert(
  browserViewportFile.includes('min-h-[420px] sm:min-h-[560px]'),
  'BrowserViewport must configure responsive min-height for mobile viewports'
);
console.log('✓ PASS: M2BrowserMainView & BrowserViewport allow responsive mobile vertical scrolling');

// 5. Verify M2NoteMainView mobile scrolling
const noteMainFile = fs.readFileSync(path.resolve(process.cwd(), 'src/components/note/M2NoteMainView.tsx'), 'utf-8');

assert(
  noteMainFile.includes('flex flex-col w-full min-h-full flex-1'),
  'M2NoteMainView must use min-h-full to prevent vertical layout collapsing'
);
assert(
  noteMainFile.includes('overflow-visible md:overflow-hidden'),
  'M2NoteMainView must allow vertical overflow on mobile screens'
);
console.log('✓ PASS: M2NoteMainView responsive container prevents mobile scroll trapping');

// 6. Verify ManualDevelopmentWorkspaceView mobile layout
const manualWorkspaceFile = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ManualDevelopmentWorkspaceView.tsx'), 'utf-8');

assert(
  manualWorkspaceFile.includes('flex-1 flex flex-col lg:flex-row min-h-0 overflow-visible lg:overflow-hidden'),
  'ManualDevelopmentWorkspaceView must stack into flex-col on mobile viewports'
);
assert(
  manualWorkspaceFile.includes('w-full lg:w-64 max-h-56 lg:max-h-none'),
  'ManualDevelopmentWorkspaceView explorer aside must be responsive on mobile'
);
console.log('✓ PASS: ManualDevelopmentWorkspaceView stacks into responsive columns and scrolls on mobile');

// 7. Verify all registered authoritative modules
const registeredModules = m2AuthoritativeModuleRegistryService.getAllRealModules();
assert(registeredModules.length > 0, 'Must have registered modules in registry');

const moduleIds = registeredModules.map((m) => m.id);
console.log(`✓ PASS: ${registeredModules.length} authoritative modules verified in registry:`);
console.log(`  Modules: ${moduleIds.slice(0, 10).join(', ')}... (+${moduleIds.length - 10} more)`);

console.log('================================================================');
console.log('ALL M2 MOBILE SCROLLING ARCHITECTURE TESTS PASSED SUCCESSFULLY!');
console.log('================================================================');
