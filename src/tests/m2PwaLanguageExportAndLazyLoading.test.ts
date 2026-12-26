import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { m2LanguageService } from '../services/m2LanguageService';

const root = process.cwd();

console.log('================================================================');
console.log('M2 PWA, BILINGUAL, REPORT EXPORT & LAZY CODE-SPLITTING VERIFICATION');
console.log('================================================================');

// 1. PWA Manifest, Icons & HTML Meta Tags
const requiredPublicAssets = [
  'public/icon.svg',
  'public/pwa-192x192.png',
  'public/pwa-512x512.png',
  'public/pwa-maskable-512x512.png',
  'public/apple-touch-icon.png',
];
for (const rel of requiredPublicAssets) {
  const full = path.resolve(root, rel);
  assert.ok(fs.existsSync(full), `Missing required PWA asset: ${rel}`);
  assert.ok(fs.statSync(full).size > 100, `Asset must not be empty: ${rel}`);
}

const viteCfg = fs.readFileSync(path.resolve(root, 'vite.config.ts'), 'utf8');
assert.ok(viteCfg.includes('VitePWA('), 'vite.config.ts must configure VitePWA');
assert.ok(viteCfg.includes("short_name: 'M2 Master'"), 'Manifest short_name must be <= 12 chars');
assert.ok(viteCfg.includes("purpose: 'maskable'"), 'Manifest must separate maskable icon');
assert.ok(viteCfg.includes('devOptions:') && viteCfg.includes('enabled: false'), 'devOptions.enabled must be false in dev preview');

const indexHtml = fs.readFileSync(path.resolve(root, 'index.html'), 'utf8');
assert.ok(indexHtml.includes('apple-touch-icon.png'), 'index.html must reference PNG apple-touch-icon');
assert.ok(indexHtml.includes('application/ld+json'), 'index.html must include Schema.org JSON-LD');
assert.ok(indexHtml.includes('twitter:card'), 'index.html must include Twitter card tags');

const mainTsx = fs.readFileSync(path.resolve(root, 'src/main.tsx'), 'utf8');
assert.ok(mainTsx.includes("virtual:pwa-register"), 'main.tsx must register PWA service worker');
assert.ok(mainTsx.includes('import.meta.env.PROD'), 'main.tsx must guard SW registration to production builds');
console.log('✓ Test 1 PASS: PWA manifest, PNG icons, SEO metadata, and SW registration verified');

// 2. Bilingual Language Engine (EN <-> HA)
assert.equal(m2LanguageService.getLanguage(), 'en');
assert.equal(m2LanguageService.t('export.button'), 'Export Report');
m2LanguageService.setLanguage('ha');
assert.equal(m2LanguageService.getLanguage(), 'ha');
assert.equal(m2LanguageService.t('export.button'), 'Fitar da Rahoto');
m2LanguageService.toggleLanguage();
assert.equal(m2LanguageService.getLanguage(), 'en');
console.log('✓ Test 2 PASS: Bilingual Hausa/English switcher & translations verified');

// 3. Install UI, Offline Indicator & Report Export Integrations
const headerSrc = fs.readFileSync(path.resolve(root, 'src/components/HeaderNavbar.tsx'), 'utf8');
const dashSrc = fs.readFileSync(path.resolve(root, 'src/components/DashboardView.tsx'), 'utf8');
const verifySrc = fs.readFileSync(path.resolve(root, 'src/components/verification/M2VerificationMainView.tsx'), 'utf8');
const appSrc = fs.readFileSync(path.resolve(root, 'src/App.tsx'), 'utf8');

assert.ok(headerSrc.includes('PWAInstallButton'), 'HeaderNavbar must mount PWAInstallButton');
assert.ok(headerSrc.includes('btn-language-toggle'), 'HeaderNavbar must include EN/HA language toggle');
assert.ok(appSrc.includes('OfflineIndicator'), 'App.tsx must mount OfflineIndicator');
assert.ok(dashSrc.includes('M2ReportExportMenu'), 'DashboardView must include M2ReportExportMenu');
assert.ok(verifySrc.includes('M2ReportExportMenu'), 'M2VerificationMainView must include M2ReportExportMenu');
console.log('✓ Test 3 PASS: In-app install button, offline indicator, and report export integrations verified');

// 4. Lazy Code-Splitting & Dynamic Theme-Color Sync
assert.ok(appSrc.includes('React.lazy('), 'App.tsx must use React.lazy for secondary feature views');
assert.ok(appSrc.includes('<React.Suspense'), 'App.tsx must wrap routes in React.Suspense');
assert.ok(appSrc.includes('meta[name="theme-color"]'), 'App.tsx must dynamically sync theme-color meta with active skin');
console.log('✓ Test 4 PASS: Code splitting and dynamic theme-color sync verified');

console.log('ALL PWA, BILINGUAL, EXPORT & OPTIMIZATION TESTS PASSED!');
