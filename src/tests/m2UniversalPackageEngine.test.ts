// src/tests/m2UniversalPackageEngine.test.ts
// Test suite for M2 CMD — UNIVERSAL PACKAGE ENGINE: CLEAN CANONICAL .PKG NAMING SYSTEM
// Verifies:
// 1. PRIMARY FILENAME RULE: ONLY M2_[OBJECT_NAME].pkg (e.g. M2_PLAYER.pkg, M2_AI_CONSOLE.pkg, etc.)
// 2. No secondary information in visible filename (no dates, backup types, random IDs)
// 3. Complete internal metadata inside package manifest and ZIP container
// 4. Source-type handling (JSON Package, Backup Package, Module Package, Layer Package, Configuration Package)
// 5. Duplicate handling with internal version tracking (packageVersion: 2, 3...) while keeping visible name clean
// 6. Formatted date for hover tooltip (DD/MM/YYYY HH:mm)

if (typeof globalThis.localStorage === 'undefined') {
  const store: Record<string, string> = {};
  (globalThis as any).localStorage = {
    getItem: (key: string) => store[key] || null,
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

import JSZip from 'jszip';
import {
  m2UniversalPackageEngine,
  getCanonicalPkgFilename,
  getCanonicalPkgObjectSlug,
  resolveCanonicalPackageType,
  formatPkgDate,
  M2UniversalBackupType,
} from '../services/m2UniversalPackageEngine';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { m2VisibilityEngine } from '../services/m2VisibilityEngine';
import { buildLogicalSidebarGroups } from '../services/m2SmartSidebarController';
import { INITIAL_NAVIGATION_GROUPS } from '../data/initialData';

console.log('--- STARTING M2 UNIVERSAL PACKAGE ENGINE CANONICAL .PKG TEST SUITE ---');

let passedTests = 0;
let totalTests = 0;

function assert(condition: boolean, testName: string, details?: string) {
  totalTests++;
  if (!condition) {
    console.error(`❌ FAIL: ${testName}`, details || '');
    throw new Error(`Test failed: ${testName} - ${details || ''}`);
  } else {
    passedTests++;
    console.log(`✅ PASS: ${testName}`);
  }
}

async function runTests() {
  m2UniversalPackageEngine.clearHistory();

  // -------------------------------------------------------------------------
  // TEST 1: SPECIFICATION EXAMPLES ENFORCEMENT
  // -------------------------------------------------------------------------
  const canonicalCases = [
    { name: 'M2 Player', id: 'm2-player', expected: 'M2_PLAYER.pkg' },
    { name: 'M2 AI Console', id: 'm2-ai-console', expected: 'M2_AI_CONSOLE.pkg' },
    { name: 'Browser', id: 'm2-browser', expected: 'M2_BROWSER.pkg' },
    { name: 'Media', id: 'm2-media', expected: 'M2_MEDIA.pkg' },
    { name: 'Health', id: 'm2-health', expected: 'M2_HEALTH.pkg' },
    { name: 'Device Repair', id: 'm2-device-repair', expected: 'M2_DEVICE_REPAIR.pkg' },
    { name: 'Trading', id: 'm2-trading', expected: 'M2_TRADING.pkg' },
    { name: 'Cyber', id: 'm2-cyber', expected: 'M2_CYBER.pkg' },
    { name: 'Dashboard', id: 'm2-dashboard', expected: 'M2_DASHBOARD.pkg' },
    { name: 'M2 Master', id: 'm2-master', expected: 'M2_MASTER.pkg' },
    { name: 'Manuel Work Space', id: 'manuel-work-space', expected: 'M2_MANUEL_WORK_SPACE.pkg' },
    { name: 'Visibility', id: 'cve-visibility-manager', expected: 'M2_VISIBILITY.pkg' },
  ];

  for (const item of canonicalCases) {
    const filename = getCanonicalPkgFilename(item.name, item.id);
    assert(
      filename === item.expected,
      `Canonical filename for "${item.name}" is strictly "${item.expected}"`,
      `Received: "${filename}"`
    );
  }

  // -------------------------------------------------------------------------
  // TEST 2: REJECTION OF DIRTY/LEGACY FILENAMES
  // -------------------------------------------------------------------------
  const dirtyOutputs = canonicalCases.map((c) => getCanonicalPkgFilename(c.name, c.id));
  for (const f of dirtyOutputs) {
    assert(!f.includes('_BACKUP_'), `Filename "${f}" does not contain "_BACKUP_"`);
    assert(!f.includes('2026-'), `Filename "${f}" does not contain date stamp`);
    assert(f.endsWith('.pkg'), `Filename "${f}" has canonical .pkg extension`);
    assert(!f.endsWith('.zip'), `Filename "${f}" does not have .zip extension`);
    assert(f.startsWith('M2_'), `Filename "${f}" starts with "M2_"`);
  }

  // -------------------------------------------------------------------------
  // TEST 3: SOURCE-TYPE HANDLING
  // -------------------------------------------------------------------------
  assert(
    resolveCanonicalPackageType(undefined, undefined, 'json') === 'JSON Package',
    'JSON source resolves to "JSON Package"'
  );
  assert(
    resolveCanonicalPackageType('FULL BACKUP', 'MODULE') === 'Module Package',
    'Module backup resolves to "Module Package"'
  );
  assert(
    resolveCanonicalPackageType('LAYER BACKUP', 'LAYER') === 'Layer Package',
    'Layer backup resolves to "Layer Package"'
  );
  assert(
    resolveCanonicalPackageType('CONFIGURATION BACKUP', 'CONFIGURATION') === 'Configuration Package',
    'Configuration source resolves to "Configuration Package"'
  );
  assert(
    resolveCanonicalPackageType('FULL BACKUP', 'SYSTEM') === 'System Package',
    'System backup resolves to "System Package"'
  );
  assert(
    resolveCanonicalPackageType('FULL BACKUP') === 'Backup Package',
    'Generic backup resolves to "Backup Package"'
  );

  // -------------------------------------------------------------------------
  // TEST 4: HOVER TOOLTIP DATE FORMAT (DD/MM/YYYY HH:mm)
  // -------------------------------------------------------------------------
  const testDate = new Date(2026, 9, 1, 16, 32); // 01/10/2026 16:32
  const formattedDate = formatPkgDate(testDate);
  assert(
    formattedDate === '01/10/2026 16:32',
    'Date formatted as DD/MM/YYYY HH:mm for compact tooltip',
    `Received: "${formattedDate}"`
  );

  // -------------------------------------------------------------------------
  // TEST 5: PACKAGE EXPORT & INTERNAL METADATA MANIFEST
  // -------------------------------------------------------------------------
  const pkg1 = await m2UniversalPackageEngine.createAndExportPackage({
    name: 'M2 Player',
    id: 'm2-player',
    objectType: 'MODULE',
    backupType: 'MODULE BACKUP',
    version: 'V1.2.4',
    parentOrLayer: 'Core Entertainment Layer',
    sourcePath: '/modules/player',
    stateData: { activeTrack: 'Audio 01', volume: 80 },
    configData: { codec: 'FLAC', equalizer: 'Bass-Boost' },
  });

  assert(
    pkg1.filename === 'M2_PLAYER.pkg',
    'Exported filename is strictly M2_PLAYER.pkg',
    `Received: "${pkg1.filename}"`
  );
  assert(
    pkg1.metadata.objectName === 'M2 Player',
    'Internal metadata retains complete objectName "M2 Player"'
  );
  assert(
    pkg1.metadata.objectId === 'm2-player',
    'Internal metadata retains objectId "m2-player"'
  );
  assert(
    pkg1.metadata.packageType === 'Module Package',
    'Internal metadata identifies packageType as "Module Package"'
  );
  assert(
    pkg1.metadata.packageVersion === 1,
    'First export has packageVersion = 1'
  );
  assert(
    pkg1.metadata.engineVersion.includes('CANONICAL-PKG'),
    'Internal metadata records M2 Universal Package Engine version'
  );
  assert(
    pkg1.metadata.status === 'Verified',
    'Internal metadata verification status is "Verified"'
  );

  // Inspect internal ZIP contents of .pkg
  const arrayBuffer = await pkg1.blob.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);
  assert(zip.file('m2-package-manifest.json') !== null, '.pkg contains m2-package-manifest.json');
  assert(zip.file('package-identity.json') !== null, '.pkg contains package-identity.json');
  assert(zip.file('state.json') !== null, '.pkg contains state.json');
  assert(zip.file('config.json') !== null, '.pkg contains config.json');
  assert(zip.file('checksum.sha256') !== null, '.pkg contains checksum.sha256');

  // -------------------------------------------------------------------------
  // TEST 6: DUPLICATE HANDLING (NEVER OVERWRITE SILENTLY)
  // -------------------------------------------------------------------------
  const pkg2 = await m2UniversalPackageEngine.createAndExportPackage({
    name: 'M2 Player',
    id: 'm2-player',
    objectType: 'MODULE',
    backupType: 'MODULE BACKUP',
    version: 'V1.2.5',
    stateData: { activeTrack: 'Audio 02', volume: 85 },
  });

  assert(
    pkg2.filename === 'M2_PLAYER.pkg',
    'Visible filename remains ONLY M2_PLAYER.pkg on duplicate',
    `Received: "${pkg2.filename}"`
  );
  assert(
    pkg2.metadata.packageVersion === 2,
    'Internal metadata increments packageVersion to 2',
    `Received: ${pkg2.metadata.packageVersion}`
  );
  assert(
    pkg2.metadata.previousVersion === 1,
    'Internal metadata records previousVersion = 1',
    `Received: ${pkg2.metadata.previousVersion}`
  );

  const history = m2UniversalPackageEngine.getPackageHistory();
  assert(
    history.length === 2,
    'Both package versions are preserved in authoritative history without silent overwrite'
  );
  assert(
    history[0].packageVersion === 2 && history[1].packageVersion === 1,
    'History tracks version progression chronologically'
  );

  // -------------------------------------------------------------------------
  // TEST 7: BACKGROUND-ONLY VISIBILITY MODE (HIDDEN FROM UI, ACTIVE IN BACKGROUND)
  // -------------------------------------------------------------------------
  const pkgMod = m2AuthoritativeModuleRegistryService.getModuleById('23');
  assert(!!pkgMod, 'Universal Package module (23) remains registered in authoritative registry');
  assert(pkgMod!.status === 'ACTIVE', 'Universal Package module remains ACTIVE in the background');
  assert(
    pkgMod!.healthStatus?.operationalStatus === 'OPERATIONAL',
    'Universal Package module operational status remains OPERATIONAL'
  );
  assert(
    pkgMod!.navigation.visibleInNavbar === false,
    'Universal Package module is hidden from navigation bar (visibleInNavbar === false)'
  );
  assert(
    m2VisibilityEngine.isModuleVisible('23') === false &&
      m2VisibilityEngine.isNavbarVisible('23') === false,
    'm2VisibilityEngine hides Universal Package from foreground module & navbar UI'
  );
  assert(
    m2VisibilityEngine.isEngineVisible('23', 'universal-package-engine') === true,
    'Universal Package background engine execution remains enabled via visibility override'
  );

  const navPkgItem = INITIAL_NAVIGATION_GROUPS.flatMap((g) => g.items || []).find(
    (item) => item.id === 'NAV-001-ITEM-PKG'
  );
  assert(
    navPkgItem?.visible === false,
    'NAV-001-ITEM-PKG navigation entry is hidden (visible === false)'
  );

  const realMods = m2AuthoritativeModuleRegistryService.getAllRealModules();
  const sidebarResult = buildLogicalSidebarGroups(
    realMods,
    INITIAL_NAVIGATION_GROUPS,
    (modId) => m2VisibilityEngine.isModuleVisible(modId) && m2VisibilityEngine.isNavbarVisible(modId),
    null
  );
  assert(
    !sidebarResult.visibleModules.some((m) => m.id === '23'),
    'Sidebar navigation groups omit Universal Package (23)'
  );

  console.log(`\n🎉 ALL ${passedTests}/${totalTests} TESTS PASSED SUCCESSFULLY!`);
}

runTests().catch((err) => {
  console.error('FATAL TEST ERROR:', err);
  process.exit(1);
});
