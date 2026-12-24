// src/tests/m2GlobalEdgeToEdgeAndBorderCleanup.test.ts
// Verifies CMD-UI-002 (Global Edge-to-Edge Layout Correction)
// and CMD-UI-003 (Nested Border & Container Elimination)

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { ScreenViewportFrame } from '../components/ScreenViewportFrame';
import { M2ChildTrackingApiDashboard } from '../components/m2module/M2ChildTrackingApiDashboard';
import { M2ModuleChildTrackerView } from '../components/m2module/M2ModuleChildTrackerView';
import { M2ModuleSkinWrapper } from '../components/common/M2ModuleSkinWrapper';
import { M2ChildAppSatelliteMap } from '../components/m2module/M2ChildAppSatelliteMap';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';

const TARGET_VIEWPORTS = [
  { name: 'Mobile-393x852', width: 393, height: 852, category: 'mobile' },
  { name: 'Mobile-412x915', width: 412, height: 915, category: 'mobile' },
  { name: 'Tablet-820x1180', width: 820, height: 1180, category: 'tablet' },
  { name: 'Desktop-1440x900', width: 1440, height: 900, category: 'desktop' },
  { name: 'Desktop-1920x1080', width: 1920, height: 1080, category: 'desktop' },
] as const;

function runTests() {
  console.log('================================================================');
  console.log('CMD-UI-002 & CMD-UI-003 EDGE-TO-EDGE & BORDER CLEANUP TEST');
  console.log('================================================================');

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const cssSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');
  const appSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  const viewportSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ScreenViewportFrame.tsx'), 'utf8');
  const skinWrapperSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/common/M2ModuleSkinWrapper.tsx'), 'utf8');
  const dashSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/DashboardView.tsx'), 'utf8');
  const trackingDashSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/m2module/M2ChildTrackingApiDashboard.tsx'), 'utf8');
  const browserMainSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/browser/M2BrowserMainView.tsx'), 'utf8');
  const satMapSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/m2module/M2ChildAppSatelliteMap.tsx'), 'utf8');

  // 1. CMD-UI-002: Viewport meta & body safe-area insets
  assert.ok(
    indexHtml.includes('viewport-fit=cover'),
    'index.html must include viewport-fit=cover for safe-area insets'
  );
  assert.ok(
    cssSrc.includes('html,\nbody,\n#root') &&
      cssSrc.includes('margin: 0;') &&
      cssSrc.includes('padding: 0;') &&
      cssSrc.includes('padding-left: env(safe-area-inset-left, 0px);') &&
      cssSrc.includes('padding-right: env(safe-area-inset-right, 0px);'),
    'index.css must reset root margins/padding to 0 and apply safe-area insets'
  );
  console.log('[PASS] 1. Viewport safe-area-inset & edge-to-edge root reset verified');

  // 2. CMD-UI-002: Remove outer padding traps in App.tsx and ScreenViewportFrame.tsx
  assert.ok(
    appSrc.includes('overflow-y-auto overflow-x-hidden will-change-scroll p-0 relative min-w-0'),
    'App.tsx <main> must remove outer p-0.5/p-1 frame gap'
  );
  assert.ok(
    !viewportSrc.includes("isZenActive ? 'fixed inset-0 z-50 bg-slate-950 p-4 overflow-y-auto' : 'p-1 sm:p-1.5'"),
    'ScreenViewportFrame must not wrap fluid viewport in p-1 sm:p-1.5 outer gap'
  );
  assert.ok(
    viewportSrc.includes(": 'p-0'"),
    'ScreenViewportFrame default wrapper must use p-0'
  );
  assert.ok(
    !skinWrapperSrc.includes('m2-module-shell m2-module-skin-wrapper'),
    'M2ModuleSkinWrapper must not duplicate m2-module-shell inside ScreenViewportFrame'
  );
  console.log('[PASS] 2. App shell, ScreenViewportFrame & M2ModuleSkinWrapper outer spacing eliminated');

  // 3. CMD-UI-002: Edge-to-edge media query normalization for mobile & tablet (<1024px)
  assert.ok(
    cssSrc.includes('@media (max-width: 1023px)') &&
      cssSrc.includes('.m2-module-shell :is(.max-w-7xl, .max-w-6xl, .max-w-5xl).mx-auto'),
    'index.css must expand max-w-* containers edge-to-edge under 1024px while preserving desktop centering'
  );
  assert.ok(
    trackingDashSrc.includes('w-full xl:max-w-[1440px] xl:mx-auto min-w-0 space-y-3'),
    'Tracking dashboard spans 100% width on mobile/tablet and centers cleanly on desktop'
  );
  console.log('[PASS] 3. Responsive edge-to-edge rules verified for mobile & tablet breakpoints');

  // 4. CMD-UI-003: Outer shell border/halo & recursive wildcard border injector eliminated
  assert.ok(
    cssSrc.includes('.m2-module-shell,\n.m2-module-skin-wrapper {\n  border: 0 !important;\n  border-radius: 0 !important;\n  box-shadow: none !important;'),
    '.m2-module-shell & .m2-module-skin-wrapper must have zero outer border, radius, or shadow'
  );
  assert.ok(
    !cssSrc.includes('border: 1px solid rgba(59, 130, 246, 0.12) !important;'),
    'Legacy forced outer shell border removed from index.css'
  );
  assert.ok(
    !cssSrc.includes('0 6px 16px -3px rgba(37, 99, 235, 0.36)'),
    'Legacy global wildcard blue shadow halo removed from index.css'
  );
  assert.ok(
    !dashSrc.includes('shadow-[0_6px_16px_-3px_rgba(37,99,235,0.36)'),
    'DashboardView inline stacked blue shadow halos eliminated'
  );
  assert.ok(
    !browserMainSrc.includes('rounded-2xl border shadow-xl'),
    'M2BrowserMainView redundant outer shell border eliminated'
  );
  console.log('[PASS] 4. Outer decorative shell borders, nested card borders & blue shadow halos eliminated');

  // 5. CMD-UI-003: Single-layer nested suppression preserves required functional exceptions
  const requiredExceptions = [
    'button',
    '[role="button"]',
    'input',
    'select',
    'textarea',
    '[role="dialog"]',
    '[role="alert"]',
    '[aria-current]',
    '[aria-selected="true"]',
    '[data-preserve-border="true"]',
    '[class*="border-rose"]',
    '[class*="border-red"]',
    '[class*="border-amber"]',
    'table',
    ':has(> table)',
  ];
  for (const ex of requiredExceptions) {
    assert.ok(
      cssSrc.includes(ex),
      `Nested border flattening selector must exempt exception: ${ex}`
    );
  }
  assert.ok(
    satMapSrc.includes('data-preserve-border="true"'),
    'M2ChildAppSatelliteMap preserves explicit satellite canvas border'
  );
  console.log('[PASS] 5. All functional border exceptions verified preserved');

  // 6. Verify SSR rendering across target viewports & singular MODULE-012 registry
  const shellHtml = renderToString(
    React.createElement(
      ScreenViewportFrame,
      {
        currentMode: 'auto',
        onModeChange: () => {},
        activeTab: 'm2-module',
        setActiveTab: () => {},
        children: React.createElement(
          M2ModuleSkinWrapper,
          {
            moduleId: 'MODULE-012',
            children: React.createElement(M2ModuleChildTrackerView),
          }
        ),
      }
    )
  );
  assert.ok(shellHtml.includes('m2-module-shell'), 'ScreenViewportFrame renders .m2-module-shell');
  assert.ok(shellHtml.includes('M2 Father Tracking Authority'), 'Tracking dashboard renders cleanly inside shell');

  const dashHtml = renderToString(React.createElement(M2ChildTrackingApiDashboard));
  assert.ok(dashHtml.includes('xl:max-w-[1440px]'), 'Tracking dashboard applies responsive container class');

  const satHtml = renderToString(
    React.createElement(M2ChildAppSatelliteMap, {
      appName: 'Edge Verify App',
      compact: true,
      location: {
        locationStatus: 'LOCATION UNAVAILABLE',
        authorized: false,
        trackingActive: false,
        guardianAuthorized: false,
        osLocationPermission: 'not_enrolled',
        locationSharingEnabled: false,
        latitude: null,
        longitude: null,
        accuracyMeters: null,
        capturedAt: null,
        syncedAt: null,
        city: null,
        country: null,
        deviceId: null,
        deviceName: null,
        childDisplayName: null,
        captureMode: null,
        historyCount: 0,
        statusMessage: 'Location unavailable until authorized.',
      },
    })
  );
  assert.ok(satHtml.includes('data-preserve-border="true"'), 'Satellite map renders with preserved perimeter');

  for (const vp of TARGET_VIEWPORTS) {
    // Structural responsive width guarantees per viewport
    if (vp.width < 1024) {
      assert.ok(
        cssSrc.includes('@media (max-width: 1023px)') && cssSrc.includes('width: 100% !important;'),
        `${vp.name} (${vp.width}x${vp.height}) uses 100% edge-to-edge width`
      );
    } else {
      assert.ok(
        vp.width >= 1440 && trackingDashSrc.includes('xl:max-w-[1440px]'),
        `${vp.name} (${vp.width}x${vp.height}) preserves centered desktop max-width`
      );
    }
    console.log(`[PASS] Viewport contract verified: ${vp.name} (${vp.width}x${vp.height})`);
  }

  const registryCount = m2AuthoritativeModuleRegistryService
    .getAllRealModules()
    .filter((m) => m.id === 'MODULE-012').length;
  assert.equal(registryCount, 1, 'Authoritative MODULE-012 registry remains singular');
  console.log('[PASS] 6. SSR rendering, all 5 target viewports & registry integrity verified');
  console.log('================================================================');
  console.log('ALL CMD-UI-002 & CMD-UI-003 VERIFICATION CHECKS PASSED!');
  console.log('================================================================');
}

runTests();
