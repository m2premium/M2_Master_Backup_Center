import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const read = (relPath: string): string =>
  fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');

const exists = (relPath: string): boolean =>
  fs.existsSync(path.resolve(process.cwd(), relPath));

function run(): void {
  let passed = 0;
  const check = (name: string, fn: () => void) => {
    fn();
    passed += 1;
    console.log(`PASS [${passed}]: ${name}`);
  };

  check('All 11 reusable ALPHA CORE auth components and view exist', () => {
    const required = [
      'src/components/auth/alphaCore/authDesignTokens.ts',
      'src/components/auth/alphaCore/M2AuthShell.tsx',
      'src/components/auth/alphaCore/M2BrandHeader.tsx',
      'src/components/auth/alphaCore/M2AIAvatarDisplay.tsx',
      'src/components/auth/alphaCore/M2AlphaCoreBadge.tsx',
      'src/components/auth/alphaCore/M2AuthPanel.tsx',
      'src/components/auth/alphaCore/M2AuthTabs.tsx',
      'src/components/auth/alphaCore/M2UsernameInput.tsx',
      'src/components/auth/alphaCore/M2PasswordInput.tsx',
      'src/components/auth/alphaCore/M2RememberMe.tsx',
      'src/components/auth/alphaCore/M2BiometricButton.tsx',
      'src/components/auth/alphaCore/M2PrimarySignInButton.tsx',
      'src/components/auth/alphaCore/M2AlphaCoreAuthView.tsx',
    ];
    for (const file of required) {
      assert.equal(exists(file), true, `Missing required component: ${file}`);
    }
  });

  check('Permanent M2 AI female android avatar assets are reused and screenshot reference is NOT used', () => {
    const avatarSrc = read('src/components/auth/alphaCore/M2AIAvatarDisplay.tsx');
    assert.match(avatarSrc, /alpha_fullbody_idle_1792841737252\.jpg/);
    assert.match(avatarSrc, /alpha_fullbody_listening_1792841740399\.jpg/);
    assert.match(avatarSrc, /alpha_fullbody_speaking_1792841740441\.jpg/);
    assert.match(avatarSrc, /alpha_fullbody_thinking_1792841740491\.jpg/);
    assert.doesNotMatch(avatarSrc, /file_00000000084c82108bb91690f089c46c/);

    const viewSrc = read('src/components/auth/alphaCore/M2AlphaCoreAuthView.tsx');
    assert.doesNotMatch(viewSrc, /file_00000000084c82108bb91690f089c46c/);
  });

  check('Brand header, ALPHA CORE badge, tabs, Remember Me, and CTA copy match approved specification', () => {
    const header = read('src/components/auth/alphaCore/M2BrandHeader.tsx');
    assert.match(header, /M2 MASTER/);
    assert.match(header, /ECOSYSTEM/);
    assert.match(header, /APPS/);
    assert.match(header, /DATA/);
    assert.match(header, /SOLUTIONS/);

    const badge = read('src/components/auth/alphaCore/M2AlphaCoreBadge.tsx');
    assert.match(badge, /ALPHA CORE/);

    const tabs = read('src/components/auth/alphaCore/M2AuthTabs.tsx');
    assert.match(tabs, /Sign In/);
    assert.match(tabs, /Register/);
    assert.match(tabs, /Reset/);
    assert.match(tabs, /role="tablist"/);
    assert.match(tabs, /role="tab"/);

    const remember = read('src/components/auth/alphaCore/M2RememberMe.tsx');
    assert.match(remember, /Remember Me/);

    const view = read('src/components/auth/alphaCore/M2AlphaCoreAuthView.tsx');
    assert.match(view, /Welcome Back/);
    assert.match(view, /Sign in to your M2 Master Ecosystem Solutions account/);
    assert.match(view, /SIGN IN/);
  });

  check('Mandatory removals: no +2FA Code toggle and no footer shortcuts on login UI', () => {
    const filesToCheck = [
      'src/components/auth/alphaCore/M2AlphaCoreAuthView.tsx',
      'src/components/auth/alphaCore/M2AuthShell.tsx',
      'src/components/auth/alphaCore/M2AuthPanel.tsx',
      'src/components/auth/themes/OriginalTealAuthTheme.tsx',
      'src/components/auth/themes/ModernOrangeAuthTheme.tsx',
      'src/components/auth/themes/DarkBlueAuthTheme.tsx',
    ];
    for (const file of filesToCheck) {
      const content = read(file)
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/gm, '');
      assert.doesNotMatch(content, /\+\s*2FA Code/i, `${file} must not render + 2FA Code`);
      assert.doesNotMatch(content, /AI Platform/, `${file} must not render AI Platform footer link`);
      assert.doesNotMatch(content, /App Builder/, `${file} must not render App Builder footer link`);
      assert.doesNotMatch(content, /Data Hub/, `${file} must not render Data Hub footer link`);
    }
  });

  check('Biometric Pass is strictly hidden when unsupported and never simulates login bypass', () => {
    const bioBtn = read('src/components/auth/alphaCore/M2BiometricButton.tsx');
    assert.match(bioBtn, /if \(!supported\)\s*\{\s*return null;/);

    const view = read('src/components/auth/alphaCore/M2AlphaCoreAuthView.tsx');
    assert.match(view, /biometricSupported\s*&&/);

    const gate = read('src/components/EnterprisePreBootAuthenticatorGate.tsx');
    assert.match(gate, /isUserVerifyingPlatformAuthenticatorAvailable/);
    assert.match(gate, /runPlatformBiometricVerification/);
    assert.doesNotMatch(gate, /password:\s*'123456'/);
  });

  check('Remember Me stores only non-sensitive username preference and never stores passwords or tokens', () => {
    const gate = read('src/components/EnterprisePreBootAuthenticatorGate.tsx');
    assert.match(gate, /REMEMBER_ME_FLAG_KEY = 'm2_remember_me'/);
    assert.match(gate, /REMEMBERED_USERNAME_KEY = 'm2_remembered_username'/);
    assert.doesNotMatch(gate, /localStorage\.setItem\([^)]*password/i);
    assert.doesNotMatch(gate, /localStorage\.setItem\([^)]*token/i);
    assert.match(gate, /useState<string>\(''\)/);
  });

  check('All 3 auth theme wrappers delegate to unified M2AlphaCoreAuthView with separated theme tokens', () => {
    const teal = read('src/components/auth/themes/OriginalTealAuthTheme.tsx');
    const orange = read('src/components/auth/themes/ModernOrangeAuthTheme.tsx');
    const blue = read('src/components/auth/themes/DarkBlueAuthTheme.tsx');
    assert.match(teal, /M2AlphaCoreAuthView/);
    assert.match(teal, /ALPHA_CORE_THEME_TOKENS\.THEME_ORIGINAL_TEAL/);
    assert.match(orange, /M2AlphaCoreAuthView/);
    assert.match(orange, /ALPHA_CORE_THEME_TOKENS\.THEME_MODERN_ORANGE/);
    assert.match(blue, /M2AlphaCoreAuthView/);
    assert.match(blue, /ALPHA_CORE_THEME_TOKENS\.THEME_DARK_BLUE/);
  });

  check('Default auth theme is THEME_ORIGINAL_TEAL and reduced motion CSS guard exists', () => {
    const service = read('src/services/m2AuthThemeService.ts');
    assert.match(service, /private currentThemeId: AuthThemeId = 'THEME_ORIGINAL_TEAL'/);

    const css = read('src/index.css');
    assert.match(css, /\.m2-alpha-float/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  });

  check('Auth page fits viewport height (100dvh) with zero scroll via flex-1 auto-scaling stage', () => {
    const shell = read('src/components/auth/alphaCore/M2AuthShell.tsx');
    assert.match(shell, /h-\[100dvh\]/);
    assert.match(shell, /overflow-hidden/);
    assert.match(shell, /flex-1 min-h-0/);

    const avatar = read('src/components/auth/alphaCore/M2AIAvatarDisplay.tsx');
    assert.match(avatar, /flex-1 min-h-0/);
    assert.match(avatar, /aspect-\[3\/4\]/);
  });

  check('Protected owner bootstrap backend auth routing in m2AuthService remains intact', () => {
    const authSvc = read('src/services/m2AuthService.ts');
    assert.match(authSvc, /m2premium\.bus@gmail\.com/);
    assert.match(authSvc, /\/api\/auth\/login/);
    assert.match(authSvc, /sessionStorage/);
  });

  console.log(`\nALL ${passed} ALPHA CORE AUTH REDESIGN ASSERTIONS PASSED.`);
}

run();
