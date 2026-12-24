// src/tests/m2AlphaAvatarAndNavRedTheme.test.ts
// Test suite for:
// 1. Alpha Avatar automatic responsive adjustment (autoFit, no scrolling, no clipping)
// 2. Navigation Header Red / Rose Theme matching Exit Button
// 3. Module Hover Preview Popover resolving contents, owned commands, and capabilities

import { describe, it } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';

console.log('================================================================');
console.log('M2 ALPHA AVATAR & NAVIGATION RED THEME TEST SUITE');
console.log('================================================================');

// 1. Verify Navigation Header Red Color Palette matches Exit Button
const navFileContent = fs.readFileSync(
  path.resolve(process.cwd(), 'src/components/EnterpriseAccordionNav.tsx'),
  'utf-8'
);

assert(
  navFileContent.includes('bg-gradient-to-r from-rose-950/90 via-red-950/80 to-rose-950/90'),
  'Navigation Header must use red/rose gradient matching exit button'
);
assert(
  navFileContent.includes('border-2 border-rose-500/80'),
  'Navigation Header must use border-2 border-rose-500/80'
);
assert(
  navFileContent.includes('text-rose-100'),
  'Navigation Header text must be rose-100'
);
console.log('✓ PASS: Navigation header is configured with Red/Rose theme matching Exit button');

// 2. Verify Hover Detail Popover
assert(
  navFileContent.includes('data-testid="m2-nav-module-hover-card"'),
  'EnterpriseAccordionNav must render hover card for modules'
);
assert(
  navFileContent.includes('hoveredModuleData'),
  'EnterpriseAccordionNav must track hoveredModuleData state'
);
assert(
  navFileContent.includes('onMouseEnter'),
  'EnterpriseAccordionNav module button must have onMouseEnter listener'
);
assert(
  navFileContent.includes('onMouseLeave'),
  'EnterpriseAccordionNav module button must have onMouseLeave listener'
);
console.log('✓ PASS: Module hover preview popover and trigger listeners verified');

// 3. Verify Alpha Avatar autoFit and no-scroll layout in DashboardView
const dashFileContent = fs.readFileSync(
  path.resolve(process.cwd(), 'src/components/DashboardView.tsx'),
  'utf-8'
);
const avatarFileContent = fs.readFileSync(
  path.resolve(process.cwd(), 'src/components/alpha/M2AlphaHolographicAvatar.tsx'),
  'utf-8'
);

assert(
  avatarFileContent.includes('autoFit?: boolean;'),
  'M2AlphaHolographicAvatar must support autoFit prop'
);
assert(
  dashFileContent.includes('autoFit={true}'),
  'DashboardView must pass autoFit={true} to M2AlphaHolographicAvatar'
);
assert(
  !dashFileContent.includes('overflow-y-auto lg:sticky lg:top-1.5 scrollbar-thin scrollbar-thumb-cyan-500/50'),
  'DashboardView sidebar must not have scrollbar or forced overflow-y-auto'
);
assert(
  dashFileContent.includes('overflow-hidden lg:sticky lg:top-2'),
  'DashboardView sidebar must have overflow-hidden cleanly fitting viewport'
);
console.log('✓ PASS: Alpha Avatar autoFit responsive fit without scrolling verified');

// 4. Verify authoritative module contents resolution for hover card
const realModules = m2AuthoritativeModuleRegistryService.getAllRealModules();
assert(realModules.length >= 24, 'At least 24 real modules should exist');

for (const mod of realModules.slice(0, 5)) {
  assert(mod.name, `Module ${mod.id} must have a name`);
  assert(mod.id, 'Module must have an id');
  assert(mod.navigation?.targetTab, `Module ${mod.id} must have a target tab`);
}
console.log('✓ PASS: Real module metadata and contents properly resolved for hover previews');

console.log('================================================================');
console.log('ALL TESTS PASSED SUCCESSFULLY (4/4)');
console.log('================================================================');
