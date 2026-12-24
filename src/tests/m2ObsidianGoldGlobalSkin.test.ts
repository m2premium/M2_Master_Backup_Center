// src/tests/m2ObsidianGoldGlobalSkin.test.ts
// Verifies Global Obsidian Gold Skin across M2 AI Master services, shell, navigation,
// floating widgets, dashboard, and modules without breaking CMD-UI-002 / CMD-UI-003.

if (typeof globalThis.localStorage === 'undefined') {
  const store: Record<string, string> = {};
  (globalThis as unknown as { localStorage: Storage }).localStorage = {
    get length() {
      return Object.keys(store).length;
    },
    key: (index: number) => Object.keys(store)[index] ?? null,
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, val: string) => {
      store[key] = String(val);
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      Object.keys(store).forEach((k) => delete store[k]);
    },
  };
}

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { m2ModuleSkinControllerService, MODULE_SKIN_TOKENS } from '../services/m2ModuleSkinControllerService';
import { m2ThemeExecutionService } from '../services/m2ThemeExecutionService';
import { INITIAL_THEMES } from '../data/themesData';

async function runTests() {
  console.log('================================================================');
  console.log('M2 GLOBAL OBSIDIAN GOLD SKIN VERIFICATION TEST SUITE');
  console.log('================================================================');

  // 1. Themes catalog & Theme Execution Service defaults to Obsidian Gold
  assert.ok(INITIAL_THEMES.length > 0, 'INITIAL_THEMES must be populated');
  assert.equal(INITIAL_THEMES[0].id, 'THEME-OBSIDIAN-GOLD', 'First catalog theme is Obsidian Gold');
  assert.equal(INITIAL_THEMES[0].isSystemActive, true, 'Obsidian Gold is active in system');

  const themeState = m2ThemeExecutionService.getState();
  assert.equal(themeState.activeThemeId, 'THEME-OBSIDIAN-GOLD', 'Theme execution defaults to THEME-OBSIDIAN-GOLD');
  assert.equal(themeState.tokens.background, '#070503', 'Obsidian Gold background token matches #070503');
  assert.equal(themeState.tokens.primary, '#F59E0B', 'Obsidian Gold primary token matches #F59E0B');
  console.log('[PASS] 1. Theme execution defaults to THEME-OBSIDIAN-GOLD with Obsidian & 24K Gold tokens');

  // 2. Skin Controller Service defaults to GOLDEN across modules
  const goldenTokens = MODULE_SKIN_TOKENS.GOLDEN;
  assert.equal(goldenTokens.background, '#070503', 'GOLDEN module token background is #070503');
  assert.equal(goldenTokens.surface, '#110C06', 'GOLDEN module token surface is #110C06');
  assert.equal(goldenTokens.text, '#FFF8EB', 'GOLDEN module token text is warm ivory #FFF8EB');

  const sampleModules = [
    'GLOBAL_DEFAULT',
    'MOD-DASH',
    'MODULE-012',
    'MOD-M2-BROWSER',
    'MOD-M2-NOTE',
    'MOD-M2-CONSOLE',
    'MOD-M2-CYBER',
    'MOD-THEMES',
  ];

  for (const modId of sampleModules) {
    assert.equal(
      m2ModuleSkinControllerService.getSkin(modId),
      'GOLDEN',
      `Module ${modId} defaults to GOLDEN Obsidian Gold skin`
    );
    assert.equal(
      m2ModuleSkinControllerService.getSkinCssClass(modId),
      'm2-module-skin-golden',
      `Module ${modId} resolves CSS class m2-module-skin-golden`
    );
  }

  assert.equal(m2ModuleSkinControllerService.isGoldenActive(), true, 'isGoldenActive() returns true by default');
  assert.equal(m2ModuleSkinControllerService.isDashboardGolden(), true, 'isDashboardGolden() returns true by default');

  // Verify toggling still supports switching between GOLDEN and JARVIS, then applying Obsidian Gold globally
  const toggled = m2ModuleSkinControllerService.toggleDashboardSkin();
  assert.equal(toggled, 'JARVIS', 'Dashboard toggle switches GOLDEN -> JARVIS cleanly');

  // Verify applying JARVIS globally switches every module + exclusivity
  m2ModuleSkinControllerService.applyJarvisGlobally();
  assert.equal(m2ModuleSkinControllerService.isJarvisActive(), true, 'applyJarvisGlobally activates JARVIS');
  assert.equal(m2ModuleSkinControllerService.isGoldenActive(), false, 'GOLDEN is inactive when JARVIS is active');
  assert.equal(m2ModuleSkinControllerService.isCopperActive(), false, 'COPPER is inactive when JARVIS is active');
  for (const modId of sampleModules) {
    assert.equal(m2ModuleSkinControllerService.getSkin(modId), 'JARVIS', `${modId} switches to JARVIS`);
    assert.equal(m2ModuleSkinControllerService.getSkinCssClass(modId), 'm2-module-skin-jarvis', `${modId} gets m2-module-skin-jarvis`);
  }

  // Verify applying COPPER (Obsidian Copper) globally switches every module + exclusivity
  m2ModuleSkinControllerService.applyCopperGlobally();
  assert.equal(m2ModuleSkinControllerService.isCopperActive(), true, 'applyCopperGlobally activates COPPER');
  assert.equal(m2ModuleSkinControllerService.isGoldenActive(), false, 'GOLDEN is inactive when COPPER is active');
  assert.equal(m2ModuleSkinControllerService.isJarvisActive(), false, 'JARVIS is inactive when COPPER is active');
  for (const modId of sampleModules) {
    assert.equal(m2ModuleSkinControllerService.getSkin(modId), 'COPPER', `${modId} switches to COPPER`);
    assert.equal(m2ModuleSkinControllerService.getSkinCssClass(modId), 'm2-module-skin-copper', `${modId} gets m2-module-skin-copper`);
  }

  // Verify applying AZURE (Azure Pulse) globally switches every module + exclusivity
  const azureTokens = MODULE_SKIN_TOKENS.AZURE;
  assert.equal(azureTokens.background, '#030B1C', 'AZURE module token background is #030B1C');
  assert.equal(azureTokens.surface, '#061635', 'AZURE module token surface is #061635');
  assert.equal(azureTokens.text, '#F0F9FF', 'AZURE module token text is #F0F9FF');

  m2ModuleSkinControllerService.applyAzureGlobally();
  assert.equal(m2ModuleSkinControllerService.isAzureActive(), true, 'applyAzureGlobally activates AZURE');
  assert.equal(m2ModuleSkinControllerService.isGoldenActive(), false, 'GOLDEN is inactive when AZURE is active');
  assert.equal(m2ModuleSkinControllerService.isJarvisActive(), false, 'JARVIS is inactive when AZURE is active');
  assert.equal(m2ModuleSkinControllerService.isCopperActive(), false, 'COPPER is inactive when AZURE is active');
  assert.equal(m2ModuleSkinControllerService.isVioletActive(), false, 'VIOLET is inactive when AZURE is active');
  assert.equal(m2ModuleSkinControllerService.isSolarActive(), false, 'SOLAR is inactive when AZURE is active');
  for (const modId of sampleModules) {
    assert.equal(m2ModuleSkinControllerService.getSkin(modId), 'AZURE', `${modId} switches to AZURE`);
    assert.equal(m2ModuleSkinControllerService.getSkinCssClass(modId), 'm2-module-skin-azure', `${modId} gets m2-module-skin-azure`);
  }

  // Verify applying VIOLET (Royal Violet) globally switches every module + exclusivity
  const violetTokens = MODULE_SKIN_TOKENS.VIOLET;
  assert.equal(violetTokens.background, '#0D041C', 'VIOLET module token background is #0D041C');
  assert.equal(violetTokens.surface, '#1A0836', 'VIOLET module token surface is #1A0836');
  assert.equal(violetTokens.text, '#FAF5FF', 'VIOLET module token text is #FAF5FF');

  m2ModuleSkinControllerService.applyVioletGlobally();
  assert.equal(m2ModuleSkinControllerService.isVioletActive(), true, 'applyVioletGlobally activates VIOLET');
  assert.equal(m2ModuleSkinControllerService.isGoldenActive(), false, 'GOLDEN is inactive when VIOLET is active');
  assert.equal(m2ModuleSkinControllerService.isAzureActive(), false, 'AZURE is inactive when VIOLET is active');
  assert.equal(m2ModuleSkinControllerService.isSolarActive(), false, 'SOLAR is inactive when VIOLET is active');
  for (const modId of sampleModules) {
    assert.equal(m2ModuleSkinControllerService.getSkin(modId), 'VIOLET', `${modId} switches to VIOLET`);
    assert.equal(m2ModuleSkinControllerService.getSkinCssClass(modId), 'm2-module-skin-violet', `${modId} gets m2-module-skin-violet`);
  }

  // Restore Obsidian Gold globally
  m2ModuleSkinControllerService.applyObsidianGoldGlobally();
  assert.equal(m2ModuleSkinControllerService.isGoldenActive(), true, 'applyObsidianGoldGlobally restores GOLDEN everywhere');
  assert.equal(m2ModuleSkinControllerService.isCopperActive(), false, 'COPPER deactivated after restoring GOLDEN');
  assert.equal(m2ModuleSkinControllerService.isJarvisActive(), false, 'JARVIS deactivated after restoring GOLDEN');
  assert.equal(m2ModuleSkinControllerService.isAzureActive(), false, 'AZURE deactivated after restoring GOLDEN');
  assert.equal(m2ModuleSkinControllerService.isVioletActive(), false, 'VIOLET deactivated after restoring GOLDEN');
  assert.equal(m2ModuleSkinControllerService.getSkin('MOD-DASH'), 'GOLDEN', 'Dashboard restored to GOLDEN');
  console.log('[PASS] 2. Skin Controller defaults all modules to GOLDEN and switches cleanly across all 5 active skins');

  // 2b. Verify Theme Execution Service switches immediately across all 5 catalog themes (Solar Blaze removed)
  assert.equal(INITIAL_THEMES.length, 5, 'Themes module exposes strictly 5 colour styles');
  assert.equal(
    INITIAL_THEMES.some((t) => t.id === 'THEME-SOLAR-BLAZE'),
    false,
    'Solar Blaze is removed from INITIAL_THEMES'
  );
  const goldTheme = INITIAL_THEMES.find((t) => t.id === 'THEME-OBSIDIAN-GOLD');
  const jarvisTheme = INITIAL_THEMES.find((t) => t.id === 'THEME-JARVIS-HUD');
  const copperTheme = INITIAL_THEMES.find((t) => t.id === 'THEME-DEFAULT-001');
  const azureTheme = INITIAL_THEMES.find((t) => t.id === 'THEME-AZURE-PULSE');
  const violetTheme = INITIAL_THEMES.find((t) => t.id === 'THEME-ROYAL-VIOLET');
  assert.ok(
    goldTheme && jarvisTheme && copperTheme && azureTheme && violetTheme,
    'All 5 canonical theme specs must exist'
  );

  const jarvisResult = await m2ThemeExecutionService.executeApplyTheme(jarvisTheme, 'BOTH');
  assert.equal(jarvisResult.success, true, 'executeApplyTheme applies THEME-JARVIS-HUD cleanly');
  assert.equal(m2ThemeExecutionService.getState().activeThemeId, 'THEME-JARVIS-HUD');
  assert.equal(m2ThemeExecutionService.getState().tokens.primary, '#00F0FF');

  const copperResult = await m2ThemeExecutionService.executeApplyTheme(copperTheme, 'BOTH');
  assert.equal(copperResult.success, true, 'executeApplyTheme applies THEME-DEFAULT-001 (Obsidian Copper) cleanly');
  assert.equal(m2ThemeExecutionService.getState().activeThemeId, 'THEME-DEFAULT-001');
  assert.equal(m2ThemeExecutionService.getState().tokens.primary, '#EA580C');
  assert.equal(m2ThemeExecutionService.getState().tokens.background, '#0F0705');

  const azureResult = await m2ThemeExecutionService.executeApplyTheme(azureTheme, 'BOTH');
  assert.equal(azureResult.success, true, 'executeApplyTheme applies THEME-AZURE-PULSE cleanly');
  assert.equal(m2ThemeExecutionService.getState().activeThemeId, 'THEME-AZURE-PULSE');
  assert.equal(m2ThemeExecutionService.getState().tokens.primary, '#0EA5E9');
  assert.equal(m2ThemeExecutionService.getState().tokens.background, '#030B1C');

  const violetResult = await m2ThemeExecutionService.executeApplyTheme(violetTheme, 'BOTH');
  assert.equal(violetResult.success, true, 'executeApplyTheme applies THEME-ROYAL-VIOLET cleanly');
  assert.equal(m2ThemeExecutionService.getState().activeThemeId, 'THEME-ROYAL-VIOLET');
  assert.equal(m2ThemeExecutionService.getState().tokens.primary, '#A855F7');
  assert.equal(m2ThemeExecutionService.getState().tokens.background, '#0D041C');

  const goldRestoreResult = await m2ThemeExecutionService.executeApplyTheme(goldTheme, 'BOTH');
  assert.equal(goldRestoreResult.success, true, 'executeApplyTheme restores THEME-OBSIDIAN-GOLD cleanly');
  assert.equal(m2ThemeExecutionService.getState().activeThemeId, 'THEME-OBSIDIAN-GOLD');
  console.log('[PASS] 2b. Theme Execution Service switches immediately across all 5 global themes');

  // 3. Static verification across entry HTML, CSS, shell, navigation, floating bars & widgets
  const rootFiles: Array<{ file: string; checks: string[] }> = [
    {
      file: 'index.html',
      checks: ['data-app-skin="golden"'],
    },
    {
      file: 'src/index.css',
      checks: [
        '[data-theme="obsidian-gold"], [data-m2-theme-id="THEME-OBSIDIAN-GOLD"]',
        '[data-theme="obsidian-copper"], [data-m2-theme-id="THEME-DEFAULT-001"]',
        '[data-theme="azure-pulse"], [data-m2-theme-id="THEME-AZURE-PULSE"]',
        '[data-theme="royal-violet"], [data-m2-theme-id="THEME-ROYAL-VIOLET"]',
        '[data-theme="solar-blaze"], [data-m2-theme-id="THEME-SOLAR-BLAZE"]',
        '.m2-module-skin-golden',
        '.m2-module-skin-copper',
        '.m2-module-skin-azure',
        '.m2-module-skin-violet',
        '.m2-module-skin-solar',
        '[data-app-skin="golden"] .m2-module-skin-default',
        '[data-app-skin="copper"] .m2-module-skin-default',
        '[data-app-skin="azure"] .m2-module-skin-default',
        '[data-app-skin="violet"] .m2-module-skin-default',
        '[data-app-skin="solar"] .m2-module-skin-default',
        '.golden-skin-active #m2-global-app-header',
        '.copper-skin-active #m2-global-app-header',
        '.azure-skin-active #m2-global-app-header',
        '.violet-skin-active #m2-global-app-header',
        '.solar-skin-active #m2-global-app-header',
        '.golden-skin-active .m2-curved-sidebar-panel',
        '.copper-skin-active .m2-curved-sidebar-panel',
        '.azure-skin-active .m2-curved-sidebar-panel',
        '.violet-skin-active .m2-curved-sidebar-panel',
        '.solar-skin-active .m2-curved-sidebar-panel',
        '.golden-skin-active .m2-curved-active-item',
        '.copper-skin-active .m2-curved-active-item',
        '.azure-skin-active .m2-curved-active-item',
        '.violet-skin-active .m2-curved-active-item',
        '.solar-skin-active .m2-curved-active-item',
      ],
    },
    {
      file: 'src/App.tsx',
      checks: [
        'isGoldenActive()',
        'isCopperActive()',
        'isAzureActive()',
        'isVioletActive()',
        'isSolarActive()',
        'golden-skin-active',
        'copper-skin-active',
        'azure-skin-active',
        'violet-skin-active',
        'solar-skin-active',
        "'golden'",
        "'copper'",
        "'azure'",
        "'violet'",
        "'solar'",
      ],
    },
    {
      file: 'src/components/HeaderNavbar.tsx',
      checks: ['isGoldenHeader', 'isCopperHeader', 'isAzureHeader', 'isVioletHeader', 'isSolarHeader', '#070503', '#0F0705', '#030B1C', '#0D041C', '#0B0603'],
    },
    {
      file: 'src/components/DashboardView.tsx',
      checks: ['isGolden', 'isCopper', 'isAzure', 'isViolet', 'isSolar'],
    },
    {
      file: 'src/components/ThemesManagerView.tsx',
      checks: [
        'Obsidian Gold',
        'Azure Pulse',
        'Royal Violet',
        'applyObsidianGoldGlobally',
        'applyJarvisGlobally',
        'applyCopperGlobally',
        'applyAzureGlobally',
        'applyVioletGlobally',
      ],
    },
    {
      file: 'src/components/EnterpriseAccordionNav.tsx',
      checks: ['isGoldenActive()', 'isGolden', 'isCopperActive()', 'isCopper', 'isAzureActive()', 'isAzure', 'isVioletActive()', 'isViolet', 'isSolarActive()', 'isSolar'],
    },
    {
      file: 'src/components/common/M2ModuleSkinControl.tsx',
      checks: ['Obsidian Gold Skin'],
    },
    {
      file: 'src/components/navigation/M2DraggableFloatingNavButton.tsx',
      checks: ['isGoldenActive()', 'isGolden', 'isCopperActive()', 'isCopper', 'isAzureActive()', 'isAzure', 'isVioletActive()', 'isViolet', 'isSolarActive()', 'isSolar'],
    },
    {
      file: 'src/components/ScreenViewportFrame.tsx',
      checks: ['isGolden', 'isCopper', 'isAzure', 'isViolet', 'isSolar', '#070503', '#0F0705', '#030B1C', '#0D041C', '#0B0603'],
    },
    {
      file: 'src/components/alpha/M2FloatingAlphaBar.tsx',
      checks: ['isGoldenActive()', 'isGolden', 'isCopperActive()', 'isCopper', 'isAzureActive()', 'isAzure', 'isVioletActive()', 'isViolet', 'isSolarActive()', 'isSolar'],
    },
    {
      file: 'src/components/media/M2FloatingMediaPlayer.tsx',
      checks: ['isGoldenActive()', 'isGolden', 'isCopperActive()', 'isCopper', 'isAzureActive()', 'isAzure', 'isVioletActive()', 'isViolet', 'isSolarActive()', 'isSolar'],
    },
  ];

  for (const entry of rootFiles) {
    const content = fs.readFileSync(path.resolve(process.cwd(), entry.file), 'utf8');
    for (const needle of entry.checks) {
      assert.ok(content.includes(needle), `${entry.file} must contain "${needle}"`);
    }
  }
  console.log('[PASS] 3. All shell, navigation, floating bar, media player, CSS & HTML hooks verified for all 6 global skins');
  console.log('================================================================');
  console.log('ALL 6 GLOBAL THEME SWITCHING CHECKS PASSED!');
  console.log('================================================================');
}

void runTests();
