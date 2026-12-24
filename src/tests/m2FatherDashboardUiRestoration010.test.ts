// src/tests/m2FatherDashboardUiRestoration010.test.ts
// M2-CMD-FATHER-DASHBOARD-UI-RESTORATION-010 — UI Restoration & Layout Normalization Verification

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { M2ChildTrackingApiDashboard } from '../components/m2module/M2ChildTrackingApiDashboard';
import { M2ChildAppMonitoringCard } from '../components/m2module/M2ChildAppMonitoringCard';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';

function runVerification() {
  console.log('=== M2-CMD-FATHER-DASHBOARD-UI-RESTORATION-010 VERIFICATION ===');

  const dashSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/m2module/M2ChildTrackingApiDashboard.tsx'),
    'utf8'
  );
  const cardSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/m2module/M2ChildAppMonitoringCard.tsx'),
    'utf8'
  );
  const mapSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/m2module/M2ChildAppSatelliteMap.tsx'),
    'utf8'
  );
  const mainDashSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/DashboardView.tsx'),
    'utf8'
  );

  // Register two test Child Apps to exercise multi-card grid & independent expansion
  const reg1 = m2UniversalChildTrackingApiProvider.registerChildApp({
    appName: 'M2 Restore Alpha',
    packageIdentity: 'com.m2.restore.alpha',
    appVersion: '1.0.0',
    platform: 'Android',
    trackingEnabled: false,
  });
  const reg2 = m2UniversalChildTrackingApiProvider.registerChildApp({
    appName: 'M2 Restore Beta',
    packageIdentity: 'com.m2.restore.beta',
    appVersion: '2.0.0',
    platform: 'Web',
    trackingEnabled: false,
  });

  try {
    // 1. Dashboard loads cleanly without triggering provider state mutations / re-render loops
    let notifications = 0;
    const unsub = m2UniversalChildTrackingApiProvider.subscribe(() => {
      notifications++;
    });
    notifications = 0;
    const dashHtml = renderToString(React.createElement(M2ChildTrackingApiDashboard));
    unsub();
    assert.equal(notifications, 0, 'Dashboard render must not trigger synchronous subscriber notifications');
    assert.ok(dashHtml.includes('M2 Father Tracking Authority'), 'Dashboard header renders cleanly');
    console.log('[PASS] 1. Father Tracking Dashboard renders cleanly with zero re-render loops');

    // 2. All secondary dashboard sections start collapsed by default
    assert.ok(!dashHtml.includes('data-testid="secondary-api-config-panel"'), 'API Config panel collapsed by default');
    assert.ok(!dashHtml.includes('data-testid="secondary-advanced-controls-panel"'), 'Advanced Controls collapsed by default');
    assert.ok(!dashHtml.includes('data-testid="secondary-diagnostics-logs-panel"'), 'Diagnostics & Logs collapsed by default');
    assert.ok(!dashHtml.includes('data-testid="child-app-details-'), 'All Child App card details collapsed by default');
    assert.ok(
      mainDashSrc.includes('const [showTrackingAppsDetail, setShowTrackingAppsDetail] = useState(false);'),
      'Main DashboardView tracking detail grid collapsed by default'
    );
    console.log('[PASS] 2. All secondary sections verified collapsed by default');

    // 3. Compact Child App cards include required items & small satellite preview
    assert.ok(mapSrc.includes("compact ? 'h-24' : 'h-52'"), 'Satellite preview uses compact h-24 height');
    assert.ok(dashHtml.includes('M2 Restore Alpha') && dashHtml.includes(reg1.app.appRegistrationId));
    assert.ok(dashHtml.includes('Last Heartbeat') && dashHtml.includes('Last Online'));
    assert.ok(dashHtml.includes('Disconnect') && dashHtml.includes('Reconnect') && dashHtml.includes('Delete Connection'));
    assert.ok(dashHtml.includes('Details'));
    console.log('[PASS] 3. Compact Child App cards display required identity, status, heartbeat, preview & actions');

    // 4 & 5. Expanding ONE card renders ONLY that card's details without affecting other cards
    const cards = m2UniversalChildTrackingApiProvider.listChildAppsMonitoringCards().apps;
    const cardA = cards.find((c) => c.identity.appRegistrationId === reg1.app.appRegistrationId)!;
    const cardB = cards.find((c) => c.identity.appRegistrationId === reg2.app.appRegistrationId)!;

    const cardAExpandedHtml = renderToString(
      React.createElement(M2ChildAppMonitoringCard, {
        card: cardA,
        isExpanded: true,
        onToggleExpand: () => {},
        onCopyApiAddress: () => {},
        onDownloadApiText: () => {},
        onDisconnect: () => {},
        onReconnect: () => {},
        onRequestDelete: () => {},
        onEditApp: () => {},
        onAuthorizeTracking: async () => true,
        onStopTracking: async () => {},
      })
    );
    const cardBCollapsedHtml = renderToString(
      React.createElement(M2ChildAppMonitoringCard, {
        card: cardB,
        isExpanded: false,
        onToggleExpand: () => {},
        onCopyApiAddress: () => {},
        onDownloadApiText: () => {},
        onDisconnect: () => {},
        onReconnect: () => {},
        onRequestDelete: () => {},
        onEditApp: () => {},
        onAuthorizeTracking: async () => true,
        onStopTracking: async () => {},
      })
    );

    assert.ok(
      cardAExpandedHtml.includes(`data-testid="child-app-details-${cardA.identity.appRegistrationId}"`),
      'Selected card renders independent details panel'
    );
    assert.ok(
      !cardBCollapsedHtml.includes(`data-testid="child-app-details-${cardB.identity.appRegistrationId}"`),
      'Sibling card remains collapsed when first card is expanded'
    );
    assert.ok(
      cardAExpandedHtml.includes('Child App Detailed Information') &&
        cardAExpandedHtml.includes('API Configuration Details') &&
        cardAExpandedHtml.includes('Heartbeat History &amp; Connection Diagnostics') &&
        cardAExpandedHtml.includes('Location Metadata &amp; Guardian Consent'),
      'All secondary detail categories are available inside expandable drawer'
    );
    // All secondary accordions inside expanded card start collapsed
    assert.ok(
      !cardAExpandedHtml.includes('Package Identity') &&
        !cardAExpandedHtml.includes('Tracking Authorization Gates'),
      'Secondary accordions inside expanded card start collapsed by default'
    );
    console.log('[PASS] 4-5. Independent per-card expansion & collapsed secondary accordions verified');

    // 6 & 7 & 8. Responsive grid, no sibling stretching, and mobile width containment
    assert.ok(
      dashSrc.includes('grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 items-start'),
      'Responsive 1/2/3-col grid with items-start prevents sibling card stretching and mobile overflow'
    );
    assert.ok(
      cardSrc.includes('w-full min-w-0') && cardSrc.includes('flex-wrap'),
      'Cards enforce min-w-0 width containment and responsive wrapping buttons'
    );
    console.log('[PASS] 6-8. Desktop & mobile responsive layout and overflow safeguards verified');

    // 9 & 10. Secret hygiene & singular MODULE-012 registry preserved
    assert.ok(!dashHtml.includes(reg1.accessToken) && !dashHtml.includes(reg2.accessToken));
    assert.ok(!dashHtml.includes('accessTokenHash') && !dashHtml.includes('refreshTokenHash'));
    const trackingModules = m2AuthoritativeModuleRegistryService
      .getAllRealModules()
      .filter((m) => m.id === 'MODULE-012');
    assert.equal(trackingModules.length, 1, 'MODULE-012 registry remains singular');
    console.log('[PASS] 9-10. Zero leaked secrets & singular MODULE-012 authority preserved');
  } finally {
    m2UniversalChildTrackingApiProvider.deleteChildAppConnectionPermanently(
      reg1.app.appRegistrationId,
      'mm.yongcoder@gmail.com',
      'CMD-010 test cleanup'
    );
    m2UniversalChildTrackingApiProvider.deleteChildAppConnectionPermanently(
      reg2.app.appRegistrationId,
      'mm.yongcoder@gmail.com',
      'CMD-010 test cleanup'
    );
  }

  console.log('ALL 10 CMD-010 UI RESTORATION VERIFICATION CHECKS PASSED!');
}

runVerification();
