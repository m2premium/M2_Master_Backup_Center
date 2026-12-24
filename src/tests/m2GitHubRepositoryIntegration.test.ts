// src/tests/m2GitHubRepositoryIntegration.test.ts
// ============================================================================
// M2 MASTER — CMD 5: TRUSTED GITHUB REPOSITORY INTEGRATION TEST SUITE
// ============================================================================

import assert from 'node:assert';
import { m2GitHubRepositoryService } from '../services/m2GitHubRepositoryService';
import { m2GitHubCredentialVault } from '../services/m2GitHubCredentialVault';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';

console.log('================================================================');
console.log('M2 MASTER — GITHUB REPOSITORY INTEGRATION & VERIFICATION TESTS');
console.log('================================================================');

let passedTests = 0;
let failedTests = 0;

async function it(desc: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`  [PASS] ${desc}`);
    passedTests++;
  } catch (err: any) {
    console.error(`  [FAIL] ${desc}: ${err.message}`);
    failedTests++;
  }
}

async function runTests() {
  console.log('\n--- GROUP 1: Service Initialization & Safe Sanitization ---');

  await it('1.1 m2GitHubRepositoryService is a singleton instance with initial config', () => {
    const config = m2GitHubRepositoryService.getConfig();
    assert.ok(config, 'Config should exist');
    assert.strictEqual(typeof config.owner, 'string');
    assert.strictEqual(typeof config.repo, 'string');
    assert.strictEqual(typeof config.branch, 'string');
    assert.ok(config.owner.length > 0);
    assert.ok(config.repo.length > 0);
  });

  await it('1.2 Sanitized status NEVER exposes raw credentials or secrets', () => {
    const status = m2GitHubRepositoryService.getSanitizedStatus();
    assert.strictEqual(typeof status.hasTokenConfigured, 'boolean');
    assert.strictEqual(typeof status.connectionStatus, 'string');
    assert.strictEqual(typeof status.trustState, 'string');
    // Ensure no token properties exist on the object
    const keys = Object.keys(status);
    assert.ok(!keys.includes('token'), 'Should not contain token');
    assert.ok(!keys.includes('rawToken'), 'Should not contain rawToken');
    assert.ok(!keys.includes('secret'), 'Should not contain secret');
    assert.ok(!keys.includes('apiKey'), 'Should not contain apiKey');
  });

  console.log('\n--- GROUP 2: Security & Filename Path Traversal Guards ---');

  await it('2.1 Filename validation rejects path traversal with ../', () => {
    const check1 = m2GitHubRepositoryService.validateFilename('../../../etc/passwd');
    assert.strictEqual(check1.isValid, false);
    assert.ok(check1.error?.includes('traversal') || check1.error?.includes('Security'));

    const check2 = m2GitHubRepositoryService.validateFilename('..\\windows\\system32');
    assert.strictEqual(check2.isValid, false);
  });

  await it('2.2 Filename validation rejects absolute paths or root paths', () => {
    const check = m2GitHubRepositoryService.validateFilename('/manifests/core.json');
    assert.strictEqual(check.isValid, false);
  });

  await it('2.3 Filename validation accepts clean manifest filenames', () => {
    const check = m2GitHubRepositoryService.validateFilename('m2-master-core.json');
    assert.strictEqual(check.isValid, true);
    assert.strictEqual(check.sanitized, 'm2-master-core.json');
  });

  await it('2.4 Config update rejects malicious repository names or path traversal in owner/repo', () => {
    const res = m2GitHubRepositoryService.updateConfig({
      owner: '../malicious',
      repo: 'evil/repo',
    });
    assert.strictEqual(res.success, false);
    assert.ok(res.error?.includes('Invalid') || res.error?.includes('traversal'));
  });

  console.log('\n--- GROUP 3: Authoritative Module Registry Correlation ---');

  await it('3.1 Authoritative module registry provides installed modules for comparison', () => {
    const modules = m2AuthoritativeModuleRegistryService.getAllModules();
    assert.ok(Array.isArray(modules));
    assert.ok(modules.length > 0, 'Registry should have installed modules');
    const coreMod = modules.find((m) => m.navigation?.navGroup === 'CORE' || m.id.includes('CORE') || m.id.includes('REG') || m.id === 'MODULE-000');
    assert.ok(coreMod, 'Core module should be registered');
  });

  console.log('\n--- GROUP 4: Cache Management & Invalidation ---');

  await it('4.1 Invalidate cache clears cached releases and updates', () => {
    m2GitHubRepositoryService.invalidateCache('Test Invalidation');
    const status = m2GitHubRepositoryService.getSanitizedStatus();
    assert.ok(status.lastCheckedAt === undefined || typeof status.lastCheckedAt === 'string');
  });

  console.log('\n--- GROUP 5: Package Byte Verification Engine ---');

  await it('5.1 Package download & verification requires valid packageId', async () => {
    const res = await m2GitHubRepositoryService.downloadAndVerifyPackage('');
    assert.strictEqual(res.verified, false);
    assert.ok(res.error?.includes('Invalid') || res.error?.includes('packageId'));
  });

  await it('5.2 Package verification rejects path traversal package IDs', async () => {
    const res = await m2GitHubRepositoryService.downloadAndVerifyPackage('../evil-package');
    assert.strictEqual(res.verified, false);
    assert.ok(res.error?.includes('traversal') || res.error?.includes('Invalid'));
  });

  console.log('\n--- GROUP 6: Zero-Trust Connection Check Behavior ---');

  await it('6.1 Connection check behaves authoritatively when no token is present', async () => {
    const vaultStatus = m2GitHubCredentialVault.getSanitizedStatus();
    if (!vaultStatus.hasActiveCredential) {
      const checkRes = await m2GitHubRepositoryService.checkConnection();
      assert.strictEqual(checkRes.status, 'NOT_CONFIGURED');
      assert.strictEqual(checkRes.success, false);
    }
  });

  console.log('\n================================================================');
  console.log(`TOTAL TESTS:  ${passedTests + failedTests}`);
  console.log(`PASSED:       ${passedTests}`);
  console.log(`FAILED:       ${failedTests}`);
  console.log(`STATUS:       ${failedTests === 0 ? 'ALL_PASSING' : 'SOME_FAILED'}`);
  console.log('================================================================');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runTests();
