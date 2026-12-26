// src/tests/m2UniversalSplashEngine.test.ts
// Verification suite for the Universal M2 Ecosystem Splash Screen Engine.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  M2_ALL_SPLASH_PROFILES,
  M2_CHILD_SPLASH_PROFILES,
  M2_PARENT_SPLASH_PROFILE,
  M2_SPLASH_COMPANY_BRAND,
  getM2SplashProfile,
} from '../data/m2SplashProfiles';
import {
  M2_ECOSYSTEM_CHILD_APPS,
  M2_ECOSYSTEM_IDENTITY,
} from '../data/parentChildAppRegistryData';

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`  PASS  ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error('       ', err instanceof Error ? err.message : String(err));
    failed += 1;
  }
}

console.log('=== M2 Universal Splash Screen Engine Tests ===');

test('Parent profile uses official company name M2 Master Ecosystem Solutions', () => {
  assert.equal(M2_SPLASH_COMPANY_BRAND, M2_ECOSYSTEM_IDENTITY.companyName);
  assert.equal(M2_PARENT_SPLASH_PROFILE.name, 'M2 Master Ecosystem Solutions');
  assert.equal(M2_PARENT_SPLASH_PROFILE.kind, 'PARENT');
  assert.equal(M2_PARENT_SPLASH_PROFILE.ctaLabel, 'Enter Portal');
});

test('All 15 authoritative child apps have a matching splash profile', () => {
  assert.equal(M2_CHILD_SPLASH_PROFILES.length, M2_ECOSYSTEM_CHILD_APPS.length);
  assert.equal(M2_CHILD_SPLASH_PROFILES.length, 15);
  assert.equal(M2_ALL_SPLASH_PROFILES.length, 16);

  const registryIds = new Set(M2_ECOSYSTEM_CHILD_APPS.map((a) => a.appId));
  for (const profile of M2_CHILD_SPLASH_PROFILES) {
    assert.ok(registryIds.has(profile.appId), `Missing registry appId: ${profile.appId}`);
    const regEntry = M2_ECOSYSTEM_CHILD_APPS.find((a) => a.appId === profile.appId)!;
    assert.equal(profile.slug, regEntry.slug);
    assert.equal(profile.name, regEntry.name);
    assert.equal(profile.kind, 'CHILD');
  }
});

test('Every profile has unique appId, slug, name, iconKey, and non-empty theme/description', () => {
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const names = new Set<string>();
  const icons = new Set<string>();

  for (const p of M2_ALL_SPLASH_PROFILES) {
    assert.ok(!ids.has(p.appId), `Duplicate appId: ${p.appId}`);
    assert.ok(!slugs.has(p.slug), `Duplicate slug: ${p.slug}`);
    assert.ok(!names.has(p.name), `Duplicate name: ${p.name}`);
    assert.ok(!icons.has(p.iconKey), `Duplicate iconKey: ${p.iconKey}`);
    ids.add(p.appId);
    slugs.add(p.slug);
    names.add(p.name);
    icons.add(p.iconKey);

    assert.ok(p.description.trim().length >= 20, `Short description on ${p.name}`);
    assert.ok(p.theme.bgBase.startsWith('#'));
    assert.ok(p.theme.accentText.startsWith('#'));
    assert.ok(p.theme.glowPrimary.startsWith('#'));
    assert.ok(p.theme.iconGradientFrom.startsWith('#'));
    assert.ok(p.theme.iconGradientTo.startsWith('#'));
  }
});

test('M2 Wallet profile matches reference design details', () => {
  const wallet = getM2SplashProfile('m2-wallet');
  assert.equal(wallet.appId, 'M2-APP-WALLET');
  assert.equal(wallet.name, 'M2 Wallet');
  assert.equal(wallet.iconKey, 'wallet');
  assert.equal(
    wallet.description,
    'A unified platform for VTU telecom, utility bills, validation and agency banking.'
  );
  assert.equal(getM2SplashProfile('M2-APP-WALLET').slug, 'm2-wallet');
});

test('getM2SplashProfile safely falls back to parent profile for unknown/empty ids', () => {
  assert.equal(getM2SplashProfile().appId, M2_PARENT_SPLASH_PROFILE.appId);
  assert.equal(getM2SplashProfile(null).appId, M2_PARENT_SPLASH_PROFILE.appId);
  assert.equal(getM2SplashProfile('unknown-app').appId, M2_PARENT_SPLASH_PROFILE.appId);
});

test('Splash component avoids <main> tag collision and keeps zero merged authentication logic', () => {
  const componentPath = path.resolve(process.cwd(), 'src/components/splash/M2UniversalSplashScreen.tsx');
  const src = fs.readFileSync(componentPath, 'utf8');
  assert.ok(!/<main[\s>]/.test(src), 'Splash engine must not use <main> tag overridden by global solid background');
  assert.ok(!src.includes('m2AuthService'), 'Splash engine must not couple to m2AuthService');
  assert.ok(!src.includes('password'), 'Splash engine must not contain login/password fields');
  assert.ok(!src.includes('EnterprisePreBootAuthenticatorGate'), 'Splash engine must stay decoupled from login gate');
  assert.ok(src.includes('onEnterPortal'), 'Splash engine must delegate login transition via onEnterPortal');
  assert.ok(src.includes('M2_SPLASH_ENTER_PORTAL'), 'Primary Enter Portal button id present');
});

test('App.tsx shows Universal Splash Screen immediately on load before EnterprisePreBootAuthenticatorGate and resets on logout', () => {
  const appPath = path.resolve(process.cwd(), 'src/App.tsx');
  const src = fs.readFileSync(appPath, 'utf8');
  const splashIdx = src.indexOf('<M2UniversalSplashScreen');
  const firstLaunchIdx = src.indexOf('id="M2_FIRST_LAUNCH"');
  const gateIdx = src.indexOf('<EnterprisePreBootAuthenticatorGate');
  assert.ok(splashIdx > 0, 'M2UniversalSplashScreen rendered in App.tsx');
  assert.ok(splashIdx < firstLaunchIdx, 'M2UniversalSplashScreen shows immediately before #M2_FIRST_LAUNCH');
  assert.ok(gateIdx > splashIdx, 'M2UniversalSplashScreen renders before EnterprisePreBootAuthenticatorGate');
  assert.ok(src.includes('useState<boolean>(false)'), 'Splash resets cleanly on fresh reload');
  assert.ok(src.includes('setIsSplashDismissed(true)'), 'Clicking Enter Portal opens Login Page');
  assert.ok(src.includes('setIsSplashDismissed(false)'), 'Logout returns to Welcome / Splash Screen');
});

test('Reduced-motion guard and non-colliding wave keyframes exist in src/index.css', () => {
  const cssPath = path.resolve(process.cwd(), 'src/index.css');
  const css = fs.readFileSync(cssPath, 'utf8');
  assert.ok(css.includes('.m2-splash-enter'));
  assert.ok(css.includes('.m2-splash-progress'));
  assert.ok(css.includes('.m2-splash-wave-mid'));
  assert.ok(!css.includes('translate3d(-50%, -50%, 0)'), 'No Tailwind v4 double-transform collision');
  assert.ok(css.includes('animation: none !important'));
});

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
  process.exit(1);
}
