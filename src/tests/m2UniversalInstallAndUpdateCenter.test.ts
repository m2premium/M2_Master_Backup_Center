import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_MISSING_REQUIREMENTS,
  detectDevicePlatform,
  getBottomNavIndicator,
  getDesktopOsLabel,
  m2AppInstallAndUpdateService,
  resolveInstallState,
  sanitizePlatformPackage,
  verifyUpdateManifestIntegrity,
} from '../services/m2AppInstallAndUpdateService';
import { m2LanguageService } from '../services/m2LanguageService';

const ROOT = process.cwd();
let passed = 0;
let failed = 0;

function test(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed++;
      console.log(`PASS: ${name}`);
    })
    .catch((err) => {
      failed++;
      console.error(`FAIL: ${name}`);
      console.error(err);
    });
}

async function run() {
  // 1. Platform & OS Detection
  await test('Detects Android Chrome device correctly', () => {
    const res = detectDevicePlatform(
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36',
      'Linux armv8l',
      5
    );
    assert.equal(res.platform, 'android');
    assert.equal(res.browser, 'chrome');
  });

  await test('Detects iPhone Safari device correctly', () => {
    const res = detectDevicePlatform(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1',
      'iPhone',
      5
    );
    assert.equal(res.platform, 'ios');
    assert.equal(res.browser, 'safari');
  });

  await test('Detects iPadOS (MacIntel + touch points > 1) as iOS', () => {
    const res = detectDevicePlatform(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.5 Safari/605.1.15',
      'MacIntel',
      5
    );
    assert.equal(res.platform, 'ios');
  });

  await test('Detects Windows, macOS, and Linux desktops', () => {
    const win = detectDevicePlatform(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Edg/126.0.0.0',
      'Win32',
      0
    );
    assert.equal(win.platform, 'desktop');
    assert.equal(win.desktopOs, 'windows');
    assert.equal(getDesktopOsLabel(win.desktopOs), 'Windows');
    assert.equal(win.browser, 'edge');

    const mac = detectDevicePlatform(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
      'MacIntel',
      0
    );
    assert.equal(mac.platform, 'desktop');
    assert.equal(mac.desktopOs, 'macos');
    assert.equal(getDesktopOsLabel(mac.desktopOs), 'macOS');

    const linux = detectDevicePlatform(
      'Mozilla/5.0 (X11; Linux x86_64; rv:127.0) Gecko/20100101 Firefox/127.0',
      'Linux x86_64',
      0
    );
    assert.equal(linux.platform, 'desktop');
    assert.equal(linux.desktopOs, 'linux');
    assert.equal(getDesktopOsLabel(linux.desktopOs), 'Linux');
  });

  // 2. All 8 Install States
  await test('Resolves all 8 install states accurately', () => {
    const base = {
      isStandalone: false,
      canPromptInstall: false,
      isInstalling: false,
      isUpdating: false,
      installFailed: false,
      hasUpdateAvailable: false,
      hasCheckedUpdates: false,
      isSecureContext: true,
      detectedPlatform: 'android' as const,
      browser: 'chrome' as const,
      isNativePackageAvailable: false,
    };

    assert.equal(resolveInstallState(base), 'NOT_INSTALLED');
    assert.equal(resolveInstallState({ ...base, canPromptInstall: true }), 'INSTALL_AVAILABLE');
    assert.equal(resolveInstallState({ ...base, isInstalling: true }), 'INSTALLING');
    assert.equal(resolveInstallState({ ...base, isStandalone: true }), 'INSTALLED');
    assert.equal(
      resolveInstallState({ ...base, isStandalone: true, hasUpdateAvailable: true }),
      'UPDATE_AVAILABLE'
    );
    assert.equal(
      resolveInstallState({ ...base, isStandalone: true, hasCheckedUpdates: true }),
      'UP_TO_DATE'
    );
    assert.equal(resolveInstallState({ ...base, installFailed: true }), 'INSTALLATION_FAILED');
    assert.equal(
      resolveInstallState({ ...base, isSecureContext: false }),
      'PLATFORM_NOT_SUPPORTED'
    );
  });

  // 3. Bottom Nav Indicator states
  await test('Computes compact bottom navigation indicator states accurately', () => {
    assert.equal(getBottomNavIndicator('NOT_INSTALLED', false, false).label, 'Install App');
    assert.equal(getBottomNavIndicator('INSTALLED', false, false).label, 'Installed');
    assert.equal(getBottomNavIndicator('UP_TO_DATE', false, false).label, 'Up to date');
    assert.equal(getBottomNavIndicator('INSTALLING', true, false).label, 'Updating...');

    const upd = getBottomNavIndicator('UPDATE_AVAILABLE', false, true);
    assert.equal(upd.label, 'Install App');
    assert.equal(upd.badgeText, 'Update');
    assert.equal(upd.showDot, true);

    const updAck = getBottomNavIndicator('UPDATE_AVAILABLE', false, false);
    assert.equal(updAck.showDot, false);
  });

  // 4. Integrity Verification & URL Sanitization
  await test('Verifies valid update manifests and rejects tampered/unverified manifests', () => {
    const validUpdate = {
      packageId: 'PKG-CORE-2.4.1-LTS',
      packageName: 'Core Patch',
      version: '2.4.1',
      platform: 'all' as const,
      summary: 'Hardening patch',
      changelog: ['Security hardening'],
      integrity: {
        sha256Checksum: 'a'.repeat(64),
        signatureVerified: true,
      },
    };
    assert.equal(verifyUpdateManifestIntegrity(validUpdate).valid, true);

    assert.equal(
      verifyUpdateManifestIntegrity({
        ...validUpdate,
        integrity: { sha256Checksum: 'a'.repeat(64), signatureVerified: false },
      }).valid,
      false
    );

    assert.equal(
      verifyUpdateManifestIntegrity({
        ...validUpdate,
        integrity: { sha256Checksum: 'not-a-sha256', signatureVerified: true },
      }).valid,
      false
    );

    assert.equal(
      verifyUpdateManifestIntegrity({ ...validUpdate, version: 'invalid-ver' }).valid,
      false
    );
  });

  await test('Rejects unsafe download URLs and preserves NOT_CONFIGURED defaults', () => {
    const unsafeJs = sanitizePlatformPackage(
      { status: 'AVAILABLE', downloadUrl: 'javascript:alert(1)', version: '2.4.0' },
      DEFAULT_MISSING_REQUIREMENTS.android
    );
    assert.equal(unsafeJs.status, 'NOT_CONFIGURED');
    assert.equal(unsafeJs.downloadUrl, null);

    const unsafeHttp = sanitizePlatformPackage(
      { status: 'AVAILABLE', downloadUrl: 'http://example.com/app.apk', version: '2.4.0' },
      DEFAULT_MISSING_REQUIREMENTS.android
    );
    assert.equal(unsafeHttp.status, 'NOT_CONFIGURED');
    assert.equal(unsafeHttp.downloadUrl, null);

    const validHttps = sanitizePlatformPackage(
      {
        status: 'AVAILABLE',
        downloadUrl: 'https://downloads.example.com/m2-master-2.4.0.apk',
        version: '2.4.0',
      },
      DEFAULT_MISSING_REQUIREMENTS.android
    );
    assert.equal(validHttps.status, 'AVAILABLE');
    assert.equal(validHttps.downloadUrl, 'https://downloads.example.com/m2-master-2.4.0.apk');
  });

  // 5. Update detection, acknowledge dedup & unsaved-work reload guard
  await test('Service detects upgrade, respects dismiss acknowledgement, and blocks forced reload on unsaved work', async () => {
    m2AppInstallAndUpdateService.__applyTestManifestForVerification({
      success: true,
      appName: 'M2-AI Master',
      shortName: 'M2 Master',
      currentVersion: '2.4.0',
      httpsRequired: true,
      iconUrl: '/pwa-192x192.png',
      pwa: {
        configured: true,
        manifestUrl: '/manifest.webmanifest',
        serviceWorkerUrl: '/sw.js',
        display: 'standalone',
      },
      platforms: DEFAULT_MISSING_REQUIREMENTS,
      latestUpdate: {
        packageId: 'PKG-CORE-2.4.1-LTS',
        packageName: 'Core Security Patch',
        version: '2.4.1',
        platform: 'all',
        summary: 'Security update',
        changelog: ['Fix 1'],
        integrity: {
          sha256Checksum: 'b'.repeat(64),
          signatureVerified: true,
        },
      },
    });

    const snap1 = m2AppInstallAndUpdateService.getSnapshot();
    assert.equal(snap1.installState, 'UPDATE_AVAILABLE');
    assert.equal(snap1.latestVersion, '2.4.1');
    assert.equal(snap1.bottomIndicator.badgeText, 'Update');
    assert.equal(snap1.bottomIndicator.showDot, true);
    assert.equal(snap1.platforms.android.status, 'NOT_CONFIGURED');
    assert.equal(snap1.platforms.ios.status, 'NOT_CONFIGURED');
    assert.equal(snap1.platforms.desktop.status, 'NOT_CONFIGURED');

    // Dismiss should silence pulse dot for the same version
    m2AppInstallAndUpdateService.dismissUpdateNotification('2.4.1');
    const snap2 = m2AppInstallAndUpdateService.getSnapshot();
    assert.equal(snap2.updateAcknowledgedVersion, '2.4.1');
    assert.equal(snap2.bottomIndicator.showDot, false);

    // Dirty work guard prevents reload
    const unreg = m2AppInstallAndUpdateService.registerDirtyWorkGuard(() => true);
    assert.equal(m2AppInstallAndUpdateService.hasActiveUnsavedWork(), true);
    const reloaded = await m2AppInstallAndUpdateService.reloadToApplyPendingUpdate(false);
    assert.equal(reloaded, false);
    assert.equal(m2AppInstallAndUpdateService.getSnapshot().hasUnsavedWorkWarning, true);
    unreg();
  });

  // 6. Bilingual EN/HA dictionary completeness
  await test('English and Hausa dictionaries contain all installCenter keys', () => {
    const requiredKeys = [
      'installCenter.title',
      'installCenter.description',
      'installCenter.android',
      'installCenter.ios',
      'installCenter.desktop',
      'installCenter.updateNow',
      'installCenter.notConfigured',
    ];
    m2LanguageService.setLanguage('en');
    for (const key of requiredKeys) {
      assert.notEqual(m2LanguageService.t(key), key, `Missing EN key: ${key}`);
    }
    m2LanguageService.setLanguage('ha');
    for (const key of requiredKeys) {
      assert.notEqual(m2LanguageService.t(key), key, `Missing HA key: ${key}`);
    }
    m2LanguageService.setLanguage('en');
  });

  // 7. Static & Integration Contracts
  await test('Bottom bar, modal, header, main, vite, server, and App wiring preserve all contracts', () => {
    const statusBar = fs.readFileSync(
      path.join(ROOT, 'src/components/EnterpriseStatusBar.tsx'),
      'utf-8'
    );
    assert.ok(statusBar.includes('overflow-hidden'), 'EnterpriseStatusBar must preserve overflow-hidden');
    assert.ok(statusBar.includes('btn-bottom-install-app'), 'Bottom bar must include permanent install button');
    assert.ok(statusBar.includes('openInstallModal'), 'Bottom bar must open unified modal');

    const modal = fs.readFileSync(
      path.join(ROOT, 'src/components/common/M2InstallAppModal.tsx'),
      'utf-8'
    );
    assert.ok(modal.includes("t('installCenter.title')"), 'Modal must render INSTALL YOUR APP title');
    assert.ok(modal.includes('useM2BackLayer'), 'Modal must support universal system back navigation');
    assert.ok(modal.includes('platform-card-'), 'Modal must render selectable platform cards');

    const headerBtn = fs.readFileSync(
      path.join(ROOT, 'src/components/common/PWAInstallButton.tsx'),
      'utf-8'
    );
    assert.ok(headerBtn.includes('openInstallModal'), 'Header button must reuse unified modal');
    assert.ok(!headerBtn.includes('createPortal'), 'Header button must not duplicate modal portal');

    const mainTsx = fs.readFileSync(path.join(ROOT, 'src/main.tsx'), 'utf-8');
    assert.ok(mainTsx.includes('onNeedRefresh'), 'main.tsx must wire safe onNeedRefresh callback');
    assert.ok(mainTsx.includes('setServiceWorkerUpdater'), 'main.tsx must register SW updater');

    const viteCfg = fs.readFileSync(path.join(ROOT, 'vite.config.ts'), 'utf-8');
    assert.ok(viteCfg.includes("registerType: 'prompt'"), 'vite.config.ts must use safe prompt registerType');

    const serverTs = fs.readFileSync(path.join(ROOT, 'server.ts'), 'utf-8');
    assert.ok(serverTs.includes("'/api/app-install/manifest'"), 'server.ts must expose /api/app-install/manifest');

    const appTsx = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf-8');
    assert.ok(appTsx.includes('<M2InstallAppModal />'), 'App.tsx must mount M2InstallAppModal globally');
  });

  console.log(`\nM2 Universal Install & Update Center Tests: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

run();
