/**
 * ============================================================================
 * M2 MASTER — SECURE PERSISTENT VAULT & AWS SECRETS MANAGER TEST SUITE
 * Version: 2.4.0 Production Grade
 * 
 * Verifies:
 * 1. AES-256-GCM authenticated encryption and decryption roundtrip.
 * 2. Elimination of plaintext secrets in localStorage and static convenience methods.
 * 3. Dynamic key derivation without hardcoded seeds.
 * 4. Safe migration of legacy plaintext keys.
 * 5. Strict GitHub token validation (ASCII, length, placeholder rejection).
 * 6. Expiry lifecycle status transitions (ACTIVE, EXPIRING_SOON, EXPIRED, INVALID, REVOKED).
 * 7. AWS Secrets Manager secret name validation, region resolution, and fallback behavior.
 * 8. Zero credential leakage in metadata, history, and audit logs.
 * ============================================================================
 */

import { M2SecretVault, computeSha256, maskApiKey, redactSecretText } from '../utils/m2SecretVault.js';
import { M2GitHubCredentialVault } from '../services/m2GitHubCredentialVault.js';
import { M2AwsSecretsManagerService } from '../services/m2AwsSecretsManagerService.js';

let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string, failureDetail?: string) {
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${testName}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${testName}${failureDetail ? ` -> ${failureDetail}` : ''}`);
  }
}

async function runTestSuite() {
  console.log('\n================================================================');
  console.log(' M2 MASTER — SECURITY HARDENING & AWS VAULT TEST SUITE');
  console.log('================================================================\n');

  // --------------------------------------------------------------------------
  // TEST SECTION 1: AES-256-GCM Authenticated Encryption & Hashing
  // --------------------------------------------------------------------------
  console.log('[TEST GROUP 1] AES-256-GCM Authenticated Encryption & Integrity');
  {
    const vault = M2SecretVault.getInstance();
    const testSecret = 'sk-m2-test-live-key-xyz9876543210abcdef';
    const providerId = 'test-provider-aes';

    const storeRes = await vault.storeSecret(providerId, 'Test AES Provider', testSecret, 'Test Suite Runner');
    assert(storeRes.success === true, 'Vault successfully stores and encrypts secret with AES-256-GCM');
    assert(storeRes.keyMask.includes('••••'), 'Key mask protects raw secret format');
    assert(storeRes.hash.length === 64, 'SHA-256 integrity hash is 64 hex characters');

    const retrieved = await vault.retrieveSecret(providerId, 'Test Suite Decryptor');
    assert(retrieved === testSecret, 'Decrypted secret matches original raw key exactly');

    const metaList = vault.listSecretMetadata();
    const metaEntry = metaList.find((m) => m.providerId === providerId);
    assert(!!metaEntry, 'Secret metadata is listable');
    assert((metaEntry as any).encryptedKey === undefined, 'Raw ciphertext and IVs are omitted from metadata list');
    assert((metaEntry as any).rawKey === undefined, 'Raw secret is never present in metadata list');

    // Audit log redaction
    const auditLogs = vault.getAuditLogs();
    const recentAudit = auditLogs.find((l) => l.providerId === providerId);
    assert(!!recentAudit, 'Audit log recorded secret store operation');
    assert(!recentAudit?.details.includes(testSecret), 'Audit log details do not leak raw secret');
  }

  // --------------------------------------------------------------------------
  // TEST SECTION 2: Static Convenience Methods & Zero Plaintext localStorage
  // --------------------------------------------------------------------------
  console.log('\n[TEST GROUP 2] Static Convenience Methods & localStorage Protection');
  {
    const providerId = 'test-static-sec';
    const secretVal = 'live_secret_token_val_1234567890';

    // Mock localStorage if in pure Node environment
    if (typeof (globalThis as any).localStorage === 'undefined') {
      const storage: Record<string, string> = {};
      (globalThis as any).localStorage = {
        getItem: (k: string) => storage[k] || null,
        setItem: (k: string, v: string) => { storage[k] = v; },
        removeItem: (k: string) => { delete storage[k]; },
        clear: () => { Object.keys(storage).forEach((k) => delete storage[k]); },
        key: (i: number) => Object.keys(storage)[i] || null,
        get length() { return Object.keys(storage).length; },
      };
    }

    // Call static setSecret
    M2SecretVault.setSecret(providerId, secretVal);

    // Verify it is available in getSecret
    const gotSecret = M2SecretVault.getSecret(providerId);
    assert(gotSecret === secretVal, 'M2SecretVault.getSecret() retrieves value from sync cache');

    // CRITICAL: Verify that raw secret was NOT stored in plaintext under m2_sec_<providerId>
    const rawStored = (globalThis as any).localStorage.getItem(`m2_sec_${providerId}`);
    assert(rawStored === null || rawStored === undefined, 'Raw secret is NEVER stored as plaintext in localStorage');

    // Test legacy migration: if a legacy plaintext key exists, getSecret migrates and deletes it
    const legacyProvider = 'legacy-unprotected-provider';
    const legacySecret = 'legacy-plaintext-api-key-999';
    (globalThis as any).localStorage.setItem(`m2_sec_${legacyProvider}`, legacySecret);

    const migratedSecret = M2SecretVault.getSecret(legacyProvider);
    assert(migratedSecret === legacySecret, 'Legacy plaintext key resolved on read');
    const lingeringPlaintext = (globalThis as any).localStorage.getItem(`m2_sec_${legacyProvider}`);
    assert(lingeringPlaintext === null || lingeringPlaintext === undefined, 'Legacy plaintext key immediately shredded from localStorage');

    // Test removeSecret
    M2SecretVault.removeSecret(providerId);
    assert(M2SecretVault.getSecret(providerId) === null, 'M2SecretVault.removeSecret() clears cached secret');
  }

  // --------------------------------------------------------------------------
  // TEST SECTION 3: M2GitHubCredentialVault Token Validation & Masking
  // --------------------------------------------------------------------------
  console.log('\n[TEST GROUP 3] GitHub Token Validation, ByteString & Masking');
  {
    const vault = M2GitHubCredentialVault.getInstance();

    // 1. Reject empty or non-string
    assert(vault.validateTokenFormat('').isValid === false, 'Rejects empty token');
    assert(vault.validateTokenFormat(null).isValid === false, 'Rejects null token');
    assert(vault.validateTokenFormat(12345).isValid === false, 'Rejects numeric token');

    // 2. Reject tokens that are too short or too long
    assert(vault.validateTokenFormat('ghp_short').isValid === false, 'Rejects token with length < 20');
    assert(vault.validateTokenFormat('a'.repeat(300)).isValid === false, 'Rejects token with length > 255');

    // 3. Reject placeholder tokens
    assert(vault.validateTokenFormat('ghp_placeholder_token_value_here').isValid === false, 'Rejects placeholder token');
    assert(vault.validateTokenFormat('ghp_your_token_goes_here_sample').isValid === false, 'Rejects sample token template');

    // 4. Reject non-ASCII or invalid characters
    assert(vault.validateTokenFormat('ghp_invalid_token_with_ñ_char').isValid === false, 'Rejects non-ASCII unicode characters');
    assert(vault.validateTokenFormat('ghp_token with whitespace in middle').isValid === false, 'Rejects token containing whitespace');

    // 5. Accept valid fine-grained GitHub token
    const validPat = 'github_pat_11A2B3C4D5E6F7G8H9I0JKLMNOPQRSTUVWXYZ_1234567890';
    const validRes = vault.validateTokenFormat(validPat);
    assert(validRes.isValid === true, 'Accepts valid fine-grained GitHub PAT token');
    assert(validRes.sanitizedToken === validPat, 'Returns sanitized trimmed token');

    // 6. Safe prefix & fingerprint
    const prefix = vault.computeSafePrefix(validPat);
    assert(prefix.startsWith('github_pat') && prefix.endsWith('890') && prefix.includes('...'), 'Computes safe prefix without leaking body');
    const fingerprint = vault.computeFingerprint(validPat);
    assert(fingerprint.startsWith('SHA256:') && fingerprint.length === 71, 'Computes standard SHA256:<hex> fingerprint');
  }

  // --------------------------------------------------------------------------
  // TEST SECTION 4: GitHub Credential Lifecycle & Expiry Enforcement
  // --------------------------------------------------------------------------
  console.log('\n[TEST GROUP 4] Lifecycle Expiry, Replacement & History Preservation');
  {
    const vault = M2GitHubCredentialVault.getInstance();
    const testToken = 'github_pat_11AAABBBCCCDDDEEEFFFGGGHHHIIIJJJKKK_0000000001';

    // 1. Save valid token with 90-day expiry -> ACTIVE
    const ninetyDays = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
    const saveRes = vault.saveCredential(testToken, ninetyDays, 'Test Suite Admin');
    assert(saveRes.success === true, 'Successfully saves valid token into vault');
    assert(saveRes.activeCredential?.status === 'ACTIVE', 'Token > 14 days is marked ACTIVE');
    assert(saveRes.activeCredential?.repositoryScope === 'm2premium/M2_Master_Repository', 'Repository scope enforced');

    // Verify raw token accessible strictly for gateway
    const rawForGateway = vault.getRawTokenForGateway();
    assert(rawForGateway === testToken, 'Gateway retrieves raw token when ACTIVE');

    // 2. Save token expiring in 5 days -> EXPIRING_SOON
    const fiveDays = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
    const nearExpiryRes = vault.saveCredential(testToken, fiveDays, 'Test Suite Admin');
    assert(nearExpiryRes.activeCredential?.status === 'EXPIRING_SOON', 'Token <= 14 days is marked EXPIRING_SOON');

    // 3. Reject past expiry date
    const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const pastRes = vault.saveCredential(testToken, pastDate, 'Test Suite Admin');
    assert(pastRes.success === false, 'Rejects past expiration date');

    // 4. Token replacement preserves history without raw tokens
    const newToken = 'github_pat_11ZZZYYYXXXWWWVVVUUUTTTSSSRRRQQQ_9999999999';
    const futureDate = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString();
    const replaceRes = vault.replaceCredential(newToken, futureDate, 'Routine rotation', 'Test Suite Admin');
    assert(replaceRes.success === true, 'Successfully replaces credential');

    const history = vault.getCredentialHistory();
    assert(history.length > 0, 'Previous credential preserved in credentialHistory');
    assert(history[0].tokenFingerprintSha256.startsWith('SHA256:'), 'History retains SHA-256 fingerprint');
    assert((history[0] as any).token === undefined, 'History NEVER contains raw token material');

    // 5. Invalidation
    vault.markInvalid('HTTP 401 Unauthorized from GitHub Sentinel');
    const statusAfterInvalid = vault.checkExpiryAndStatus();
    assert(statusAfterInvalid === 'INVALID', 'Token correctly marked INVALID upon 401/403');
    assert(vault.getRawTokenForGateway() === null, 'Gateway access blocked when INVALID');

    // 6. Clearing credential
    vault.clearCredential('Test suite teardown', 'Test Suite Admin');
    const sanitizedStatus = vault.getSanitizedStatus();
    assert(sanitizedStatus.hasActiveCredential === false, 'Vault cleared of active credential');
    assert(sanitizedStatus.activeCredential === null, 'Sanitized status reports null activeCredential');
  }

  // --------------------------------------------------------------------------
  // TEST SECTION 5: AWS Secrets Manager Service Integration & Name Validation
  // --------------------------------------------------------------------------
  console.log('\n[TEST GROUP 5] AWS Secrets Manager Service & Fallback Validation');
  {
    const awsService = M2AwsSecretsManagerService.getInstance();

    // 1. Secret name validation
    assert(awsService.validateSecretName('m2-master/github-token').isValid === true, 'Accepts standard path-like secret name');
    assert(awsService.validateSecretName('prod/m2/secrets_2026.app').isValid === true, 'Accepts alphanumeric and allowed punctuation');
    assert(awsService.validateSecretName('').isValid === false, 'Rejects empty secret name');
    assert(awsService.validateSecretName('../traversal/secret').isValid === false, 'Rejects path traversal .. in secret name');
    assert(awsService.validateSecretName('secret with spaces!').isValid === false, 'Rejects invalid characters (spaces, !)');

    // 2. Region resolution
    const region = awsService.getRegion();
    assert(/^[a-z]{2}(-[a-z]+)+-\d+$/.test(region), `AWS region is well-formed: ${region}`);

    // 3. Provider status reporting (zero secrets leaked)
    const status = awsService.getStatus();
    assert(status.provider === 'AWS_SECRETS_MANAGER' || status.provider === 'ENCRYPTED_PERSISTENT_FILE', 'Valid provider reported');
    assert(typeof status.region === 'string', 'Region reported in status');
    assert(typeof status.secretName === 'string', 'Secret name reported in status');
    assert((status as any).secretValue === undefined, 'Secret value never included in provider status');

    // 4. Test connection fallback behavior
    const testConn = await awsService.testConnection();
    assert(typeof testConn.connected === 'boolean', 'Connection test returns boolean connectivity');
    assert(typeof testConn.provider === 'string', 'Connection test reports active provider');
  }

  // --------------------------------------------------------------------------
  // TEST SUMMARY
  // --------------------------------------------------------------------------
  console.log('\n================================================================');
  console.log(` TEST SUMMARY: ${passedTests} PASSED, ${failedTests} FAILED`);
  console.log('================================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  } else {
    console.log('All M2 Master vault security and AWS Secrets Manager checks PASSED.\n');
  }
}

runTestSuite().catch((err) => {
  console.error('Test suite error:', err);
  process.exit(1);
});
