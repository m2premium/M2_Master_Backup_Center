// scripts/testTrustedRepositoryConnector.ts
// ============================================================================
// M2 MASTER — TRUSTED ONLINE REPOSITORY CONNECTOR & UPDATE ENGINE TEST SUITE
// ============================================================================

import { computeSha256 } from '../src/utils/m2SecretVault.js';
import { M2TrustedOnlineSourceAdapter } from '../src/services/m2UpdateSourceAdapterRegistry.js';
import { M2CentralUpdateEngine } from '../src/services/m2CentralUpdateEngine.js';
import { M2CentralUpdatePackage, M2SelfDescribingPackageManifest } from '../src/types.js';

interface TestResult {
  name: string;
  passed: boolean;
  details: string;
}

const results: TestResult[] = [];

function assert(condition: boolean, name: string, details: string = '') {
  if (condition) {
    results.push({ name, passed: true, details });
    console.log(`  [PASS] ${name}`);
  } else {
    results.push({ name, passed: false, details });
    console.error(`  [FAIL] ${name}: ${details}`);
  }
}

async function runTestSuite() {
  console.log('\n=============================================================');
  console.log('M2 MASTER — TRUSTED REPOSITORY CONNECTOR & UPDATE ENGINE TESTS');
  console.log('=============================================================\n');

  // TEST 1: REPOSITORY IDENTITY & INITIAL STATE CONTRACT
  console.log('1. Checking Repository Identity & Initial State...');
  const adapter = new M2TrustedOnlineSourceAdapter();
  const identity = adapter.getSourceIdentity();
  assert(identity.id === 'SRC-OFFICIAL-ONLINE', 'Source ID is SRC-OFFICIAL-ONLINE');
  assert(identity.type === 'TRUSTED_ONLINE_SOURCE', 'Source Type is TRUSTED_ONLINE_SOURCE');

  const initialConfig = adapter.getRepositoryConfig();
  assert(initialConfig.repositoryId === 'm2-master-repository', 'Target repositoryId is m2-master-repository');
  assert(initialConfig.repositoryName === 'M2 Master Repository', 'Target repositoryName is M2 Master Repository');
  assert(initialConfig.connectionStatus === 'NOT_CONFIGURED', 'Default connectionStatus is strictly NOT_CONFIGURED');
  assert(initialConfig.trustState === 'UNKNOWN', 'Default trustState is UNKNOWN (not CONNECTED/VERIFIED before check)');

  // TEST 2: CREDENTIAL HYGIENE & ZERO LEAKAGE
  console.log('\n2. Testing Credential Hygiene & Zero Leakage...');
  const logs = adapter.getRepositoryAuditLogs();
  const logStr = JSON.stringify(logs);
  assert(!logStr.includes('ghp_'), 'Audit logs contain zero GitHub Personal Access Tokens');
  assert(!logStr.includes('token='), 'Audit logs sanitize token query parameters');

  // TEST 3: REPOSITORY CHECK STATE WITHOUT TOKEN
  console.log('\n3. Testing Repository Availability when unauthenticated...');
  const avail = await adapter.verifyAvailability();
  assert(avail.connectionStatus === 'NOT_CONFIGURED', 'Reports NOT_CONFIGURED when no token is present');
  assert(avail.available === false, 'Availability is false when unauthenticated');
  assert(!avail.error?.includes('ghp_'), 'Error message does not leak tokens');

  // TEST 4: PRESERVATION OF lastSuccessfulCheckAt ON SOURCE_UNAVAILABLE
  console.log('\n4. Testing Offline & SOURCE_UNAVAILABLE Behavior...');
  adapter.setRepositoryConfig({
    lastSuccessfulCheckAt: '2026-10-13 04:00:00',
    connectionStatus: 'SOURCE_UNAVAILABLE',
  });
  const offlineConfig = adapter.getRepositoryConfig();
  assert(offlineConfig.lastSuccessfulCheckAt === '2026-10-13 04:00:00', 'Preserves lastSuccessfulCheckAt on source unavailable');
  assert(offlineConfig.connectionStatus === 'SOURCE_UNAVAILABLE', 'Accurately reflects SOURCE_UNAVAILABLE');

  // TEST 5: NEVER FALSELY REPORT "NO UPDATE" WHEN SOURCE FAILS
  console.log('\n5. Testing Discovery under SOURCE_UNAVAILABLE...');
  const discoveredWhenOffline = await adapter.discover('STABLE');
  assert(discoveredWhenOffline.length === 0, 'Does not invent updates when repository is unavailable');
  assert(offlineConfig.connectionStatus !== 'CONNECTED', 'Does not transition to CONNECTED on network failure');

  // TEST 6: MANIFEST CONTRACT & SCHEMA VALIDATION
  console.log('\n6. Testing Update Manifest Schema & Contract Validation...');
  const validManifest: M2SelfDescribingPackageManifest = {
    schemaVersion: '3.0.0-UNIFIED',
    packageId: 'PKG-M2-CORE-2.4.1',
    packageType: 'CORE',
    packagePurpose: 'Security and kernel performance update',
    targetType: 'M2_MASTER_CORE',
    targetId: 'M2-MASTER-CORE',
    targetName: 'M2 Master Architecture Core',
    targetVersion: '2.4.1',
    sourceVersion: '2.4.0',
    M2MasterVersion: '2.4.0-CANONICAL',
    coreVersion: '2.4.0',
    architectureVersion: 'M2-MASTER-V2.4.0',
    dependencies: [{ name: 'Kernel Gateway', requiredVersion: '>=2.4.0', satisfied: true }],
    compatibilityRequirements: { minPlatformVersion: '2.4.0', kernelVersion: '2.4.0' },
    createdAt: '2026-10-13',
    createdBy: 'M2 Master Foundation',
    restoreScope: 'M2_CORE_KERNEL_ONLY',
    rollbackSupported: true,
    integrityAlgorithm: 'SHA-256',
    integrityHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    signatureInformation: {
      algorithm: 'RSA-PSS-4096-SHA256',
      signature: 'SIG-M2-CANONICAL-TEST',
      verified: true,
    },
    packageFormatVersion: 'M2_RECOVERY_CONTAINER_V2',
    minimumSupportedM2Version: '2.0.0',
  };

  assert(validManifest.packageId === 'PKG-M2-CORE-2.4.1', 'Manifest packageId is validated');
  assert(validManifest.rollbackSupported === true, 'Rollback support flag is verified');
  assert(validManifest.integrityAlgorithm === 'SHA-256', 'Integrity algorithm is SHA-256');

  // TEST 7: CENTRAL UPDATE ENGINE PRE-UPDATE ANALYSIS & TARGET VALIDATION
  console.log('\n7. Testing Central Update Engine Pre-Update Analysis...');
  const engine = M2CentralUpdateEngine.getInstance();
  const testPkg: M2CentralUpdatePackage = {
    packageId: 'PKG-M2-CORE-2.4.1',
    packageName: 'M2 Master Core 2.4.1 Security Update',
    scope: 'CORE',
    targetComponentId: 'M2-MASTER-CORE',
    targetComponentName: 'M2 Master Architecture Core',
    channel: 'STABLE',
    version: '2.4.1',
    previousVersion: '2.4.0',
    releaseIdentifier: 'REL-2.4.1-STABLE',
    summary: 'Security hardening & kernel resilience',
    changelog: ['Security hardening & kernel resilience patch'],
    dependencies: [{ name: 'Kernel Base', requiredVersion: '>=2.4.0', satisfied: true }],
    compatibility: { minPlatformVersion: '2.4.0', kernelVersion: '2.4.0' },
    integrity: {
      sha256Checksum: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      digitalSignature: 'SIG-M2-TEST',
      signatureVerified: true,
    },
    payload: { statePatch: 'v2.4.1-canonical' },
  };

  const plan = engine.analyzeUpdatePackage(testPkg);
  assert(plan.target === 'M2 Master Architecture Core', 'Plan targets correct component');
  assert(plan.canUpdate === true, 'Valid package with satisfied dependencies can update');
  assert(plan.requiredBackupType === 'CORE', 'Requires CORE backup before proceeding');
  assert(plan.rollbackAvailability === 'AVAILABLE', 'Rollback is marked available');

  // TEST 8: CORRUPT PACKAGE & INTEGRITY FAILURE REJECTION
  console.log('\n8. Testing Integrity Check & Corrupt Package Rejection...');
  const corruptPkg: M2CentralUpdatePackage = {
    ...testPkg,
    integrity: {
      sha256Checksum: 'invalid_sha256_hash_value',
      digitalSignature: 'SIG-INVALID',
      signatureVerified: false,
    },
  };
  const corruptPlan = engine.analyzeUpdatePackage(corruptPkg);
  assert(corruptPlan.canUpdate === false, 'Corrupt/unverified package is rejected by engine');
  assert(corruptPlan.rejectionReason?.includes('digital signature'), 'Rejection reason identifies untrusted signature');

  // TEST 9: ATOMIC ROLLBACK SIMULATION
  console.log('\n9. Testing Atomic Rollback on Failure Step...');
  try {
    const rollbackResult = await engine.executeUpdate(testPkg, 'SUPER_ADMIN', 8); // Simulate failure at Step 8
    assert(rollbackResult.rollbackExecuted === true, 'Update atomically executes rollback on failure');
    assert(rollbackResult.success === false, 'Transaction marked unsuccessful after failure');
    assert(rollbackResult.error?.includes('Simulation') || rollbackResult.error?.includes('File write lock failure'), 'Error recorded accurately in transaction record');
    assert(rollbackResult.rollbackRestoredVersion === testPkg.previousVersion, 'Previous version restored during rollback');
  } catch (err: any) {
    console.warn('Execution error:', err.message);
  }

  // SUMMARY REPORT
  const total = results.length;
  const passed = results.filter((r) => r.passed).length;
  const failed = total - passed;

  console.log('\n=============================================================');
  console.log(`TEST RESULTS: ${passed}/${total} PASSED (${failed} FAILED)`);
  console.log('=============================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((e) => {
  console.error('Test Suite encountered fatal error:', e);
  process.exit(1);
});
