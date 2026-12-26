import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AUTH_THEMES, m2AuthThemeService } from '../services/m2AuthThemeService';
import { ALPHA_CORE_THEME_TOKENS } from '../components/auth/alphaCore/authDesignTokens';
import { M2DigitalEarthVisual } from '../components/auth/alphaCore/M2DigitalEarthVisual';
import { M2AuthStyleSwitcher } from '../components/auth/alphaCore/M2AuthStyleSwitcher';
import { M2BrandHeader } from '../components/auth/alphaCore/M2BrandHeader';
import { M2PrimarySignInButton } from '../components/auth/alphaCore/M2PrimarySignInButton';

const read = (p: string) => fs.readFileSync(p, 'utf8');

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`PASS [${passed}]: ${name}`);
}

test('Both M2 Purple Nexus and M2 Blue Galaxy are registered in AUTH_THEMES and tokens', () => {
  assert.ok(AUTH_THEMES.THEME_PURPLE_NEXUS);
  assert.equal(AUTH_THEMES.THEME_PURPLE_NEXUS.name, 'M2 Purple Nexus');
  assert.ok(AUTH_THEMES.THEME_BLUE_GALAXY);
  assert.equal(AUTH_THEMES.THEME_BLUE_GALAXY.name, 'M2 Blue Galaxy');
  assert.ok(ALPHA_CORE_THEME_TOKENS.THEME_PURPLE_NEXUS);
  assert.ok(ALPHA_CORE_THEME_TOKENS.THEME_BLUE_GALAXY);
});

test('Both new themes are thin wrappers reusing unified M2AlphaCoreAuthView (zero duplicated auth logic)', () => {
  const purple = read('src/components/auth/themes/PurpleNexusAuthTheme.tsx');
  const galaxy = read('src/components/auth/themes/BlueGalaxyAuthTheme.tsx');
  assert.match(purple, /M2AlphaCoreAuthView/);
  assert.match(purple, /THEME_PURPLE_NEXUS/);
  assert.match(galaxy, /M2AlphaCoreAuthView/);
  assert.match(galaxy, /THEME_BLUE_GALAXY/);

  const gate = read('src/components/EnterprisePreBootAuthenticatorGate.tsx');
  assert.match(gate, /PurpleNexusAuthTheme/);
  assert.match(gate, /BlueGalaxyAuthTheme/);
});

test('Style Switcher exposes accessible keyboard menu, active indicator, and dual options', () => {
  const src = read('src/components/auth/alphaCore/M2AuthStyleSwitcher.tsx');
  assert.match(src, /aria-haspopup="menu"/);
  assert.match(src, /aria-expanded=\{open\}/);
  assert.match(src, /role="menuitemradio"/);
  assert.match(src, /aria-checked=\{isActive\}/);
  assert.match(src, /e\.key === 'Escape'/);
  assert.match(src, /THEME_PURPLE_NEXUS/);
  assert.match(src, /THEME_BLUE_GALAXY/);
});

test('M2 Digital Earth visual uses pure vector SVG with zero external URLs or video', () => {
  const src = read('src/components/auth/alphaCore/M2DigitalEarthVisual.tsx');
  assert.match(src, /<svg/);
  assert.match(src, /shouldReduceMotion/);
  assert.doesNotMatch(src, /<video/i);
  assert.doesNotMatch(src, /https?:\/\//i);
});

test('No fake/unconfigured Google, Microsoft, or GitHub OAuth login buttons rendered', () => {
  const view = read('src/components/auth/alphaCore/M2AlphaCoreAuthView.tsx');
  assert.doesNotMatch(view, /Continue with Google/i);
  assert.doesNotMatch(view, /Sign in with Microsoft/i);
  assert.doesNotMatch(view, /Sign in with GitHub/i);
});

test('Preference persistence & Super Admin platform default NEVER overwrites user preference', () => {
  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  };
  (globalThis as any).window = { localStorage: mockLocalStorage };

  try {
    // 1. User has NO personal preference -> Super Admin sets default to Blue Galaxy
    m2AuthThemeService.clearUserPreference();
    m2AuthThemeService.setPlatformDefaultTheme('THEME_BLUE_GALAXY');
    assert.equal(m2AuthThemeService.getPlatformDefaultThemeId(), 'THEME_BLUE_GALAXY');
    assert.equal(m2AuthThemeService.getActiveThemeId(), 'THEME_BLUE_GALAXY');

    // 2. User explicitly chooses Purple Nexus -> personal preference persisted
    m2AuthThemeService.setActiveTheme('THEME_PURPLE_NEXUS');
    assert.equal(store.get('m2_active_auth_theme'), 'THEME_PURPLE_NEXUS');
    assert.equal(m2AuthThemeService.getActiveThemeId(), 'THEME_PURPLE_NEXUS');

    // 3. Super Admin changes platform default to Dark Blue -> MUST NOT overwrite user's personal Purple Nexus!
    m2AuthThemeService.setPlatformDefaultTheme('THEME_DARK_BLUE');
    assert.equal(m2AuthThemeService.getPlatformDefaultThemeId(), 'THEME_DARK_BLUE');
    assert.equal(m2AuthThemeService.getActiveThemeId(), 'THEME_PURPLE_NEXUS');

    // 4. Clearing personal preference falls back to current platform default (Dark Blue)
    m2AuthThemeService.clearUserPreference();
    assert.equal(m2AuthThemeService.getActiveThemeId(), 'THEME_DARK_BLUE');

    // Restore original default
    store.clear();
    m2AuthThemeService.setActiveTheme('THEME_ORIGINAL_TEAL');
  } finally {
    delete (globalThis as any).window;
  }
});

test('SSR render of Purple Nexus components renders Style Switcher, orbital header, and CTA cleanly', () => {
  const tokens = ALPHA_CORE_THEME_TOKENS.THEME_PURPLE_NEXUS;
  const switcherHtml = renderToStaticMarkup(
    React.createElement(M2AuthStyleSwitcher, {
      tokens,
      currentThemeId: 'THEME_PURPLE_NEXUS',
      onSelectTheme: () => {},
    })
  );
  const headerHtml = renderToStaticMarkup(React.createElement(M2BrandHeader, { tokens }));
  const ctaHtml = renderToStaticMarkup(
    React.createElement(M2PrimarySignInButton, {
      tokens,
      label: 'SIGN IN',
      loadingLabel: 'SIGNING IN...',
      isLoading: false,
    })
  );
  assert.match(switcherHtml, /m2-auth-style-switcher-btn/);
  assert.match(switcherHtml, /Style/);
  assert.match(headerHtml, /M2 MASTER/);
  assert.match(ctaHtml, /SIGN IN/);
});

test('SSR render of Blue Galaxy Digital Earth visual & Style Switcher renders cleanly', () => {
  const tokens = ALPHA_CORE_THEME_TOKENS.THEME_BLUE_GALAXY;
  const earthHtml = renderToStaticMarkup(
    React.createElement(M2DigitalEarthVisual, {
      tokens,
      isThinking: false,
      shouldReduceMotion: false,
    })
  );
  const switcherHtml = renderToStaticMarkup(
    React.createElement(M2AuthStyleSwitcher, {
      tokens,
      currentThemeId: 'THEME_BLUE_GALAXY',
      onSelectTheme: () => {},
    })
  );
  assert.match(earthHtml, /m2-digital-earth-visual/);
  assert.match(earthHtml, /M2 Blue Galaxy global network globe/);
  assert.match(switcherHtml, /m2-auth-style-switcher-btn/);
});

console.log(`\nALL ${passed} DUAL AUTH STYLE SWITCHER TESTS PASSED!`);
