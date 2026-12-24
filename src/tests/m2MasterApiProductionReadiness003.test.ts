// src/tests/m2MasterApiProductionReadiness003.test.ts
// CMD-M2-MASTER-API-003 — Production Readiness Remediation & Verification Test Suite
// Covers Scenarios A–G, 9-Step Fail-Closed Startup Sequence, EFS Mount Verification,
// AWS Secrets Manager Fail-Closed Hydration, Interrupted Temp Write Recovery,
// 8-Subsystem Health/Readiness Reporting, and Elastic Beanstalk Hook/Nginx Verification.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import express from 'express';
import {
  classifyPermanentApiBaseUrl,
  inspectM2MasterEnvironment,
  validateM2MasterStartupReadiness,
  verifyEfsMountForDir,
} from '../server/m2MasterApiConfig.js';
import { M2MasterPersistentStore } from '../server/m2MasterPersistentStore.js';
import { M2MasterApiFoundationService } from '../server/m2MasterApiFoundationService.js';
import { createM2MasterApiRouter } from '../server/m2MasterApiRouter.js';
import { m2AwsSecretsManagerService } from '../services/m2AwsSecretsManagerService.js';
import { resetTrackingApiRateLimits } from '../services/m2UniversalChildTrackingSecurity.js';

function sha256File(filePath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

async function runCmdM2MasterApi003Tests() {
  const prevEnv = {
    NODE_ENV: process.env.NODE_ENV,
    M2_VAULT_DIR: process.env.M2_VAULT_DIR,
    M2_MASTER_DATA_DIR: process.env.M2_MASTER_DATA_DIR,
    M2_VAULT_MASTER_KEY: process.env.M2_VAULT_MASTER_KEY,
    M2_MASTER_API_SIGNING_SECRET: process.env.M2_MASTER_API_SIGNING_SECRET,
    M2_VAULT_OWNER_PASSWORD: process.env.M2_VAULT_OWNER_PASSWORD,
    M2_REQUIRE_HTTPS: process.env.M2_REQUIRE_HTTPS,
    M2_REQUIRE_EFS_MOUNT: process.env.M2_REQUIRE_EFS_MOUNT,
    M2_EFS_FILE_SYSTEM_ID: process.env.M2_EFS_FILE_SYSTEM_ID,
    M2_USE_AWS_SECRETS_MANAGER: process.env.M2_USE_AWS_SECRETS_MANAGER,
    M2_AWS_MASTER_SECRET_NAME: process.env.M2_AWS_MASTER_SECRET_NAME,
    M2_PERMANENT_API_BASE_URL: process.env.M2_PERMANENT_API_BASE_URL,
    M2_ALLOWED_CORS_ORIGINS: process.env.M2_ALLOWED_CORS_ORIGINS,
    AWS_REGION: process.env.AWS_REGION,
  };

  const sandboxRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-cmd003-test-'));
  const devVaultDir = path.join(sandboxRoot, 'dev_vault');
  const efsRoot = path.join(sandboxRoot, 'mnt', 'efs');
  const prodVaultDir = path.join(efsRoot, 'm2_vault');
  fs.mkdirSync(devVaultDir, { recursive: true });
  fs.mkdirSync(prodVaultDir, { recursive: true });

  const localOnlyMounts = path.join(sandboxRoot, 'mounts_local');
  fs.writeFileSync(localOnlyMounts, '/dev/xvda1 / ext4 rw,relatime 0 0\n', 'utf8');

  const efsSubdirMounts = path.join(sandboxRoot, 'mounts_efs_subdir');
  fs.writeFileSync(
    efsSubdirMounts,
    `/dev/xvda1 / ext4 rw,relatime 0 0\nfs-0a1b2c3d:/ ${efsRoot} nfs4 rw,relatime,vers=4.1 0 0\n`,
    'utf8'
  );

  const efsTlsStunnelMounts = path.join(sandboxRoot, 'mounts_efs_tls');
  fs.writeFileSync(
    efsTlsStunnelMounts,
    `/dev/xvda1 / ext4 rw,relatime 0 0\n127.0.0.1:/ ${efsRoot} nfs4 rw,relatime,vers=4.1 0 0\n`,
    'utf8'
  );

  const wrongEfsIdMounts = path.join(sandboxRoot, 'mounts_wrong_efs');
  fs.writeFileSync(
    wrongEfsIdMounts,
    `/dev/xvda1 / ext4 rw,relatime 0 0\nfs-99999999:/ ${efsRoot} nfs4 rw,relatime,vers=4.1 0 0\n`,
    'utf8'
  );

  try {
    console.log('=== Running CMD-M2-MASTER-API-003 Production Readiness Tests ===');

    const stableVaultKey = `m2-vault-prod-${crypto.randomBytes(24).toString('hex')}`;
    const stableSigningKey = `m2-sign-prod-${crypto.randomBytes(24).toString('hex')}`;
    const ownerPass = `m2-owner-${crypto.randomBytes(12).toString('hex')}`;

    // -------------------------------------------------------------------------
    // Pre-check: EB hook executability & permanent URL / preview rejection
    // -------------------------------------------------------------------------
    const envBaseline = inspectM2MasterEnvironment();
    assert.equal(envBaseline.elasticBeanstalkDetected.procfilePresent, true);
    assert.equal(envBaseline.elasticBeanstalkDetected.predeployHookPresent, true);
    assert.equal(envBaseline.elasticBeanstalkDetected.predeployHookExecutable, true);
    assert.equal(envBaseline.elasticBeanstalkDetected.predeployEfsHookPresent, true);
    assert.equal(envBaseline.elasticBeanstalkDetected.predeployEfsHookExecutable, true);
    assert.equal(envBaseline.elasticBeanstalkDetected.ebextensionsEfsPresent, true);
    assert.equal(envBaseline.elasticBeanstalkDetected.ebextensionsAlbPresent, true);
    assert.equal(envBaseline.elasticBeanstalkDetected.nginxProxyConfigPresent, true);
    assert.equal(envBaseline.elasticBeanstalkDetected.nginxHttpConfigPresent, true);
    assert.equal(envBaseline.elasticBeanstalkDetected.ebignorePresent, true);
    assert.equal(envBaseline.elasticBeanstalkDetected.ebReady, true);

    assert.equal(
      classifyPermanentApiBaseUrl('https://ais-dev-abc123.europe-west2.run.app').status,
      'EPHEMERAL_PREVIEW_REJECTED'
    );
    assert.equal(
      classifyPermanentApiBaseUrl('https://ais-pre-xyz987.us-central1.run.app').status,
      'EPHEMERAL_PREVIEW_REJECTED'
    );
    assert.equal(
      classifyPermanentApiBaseUrl('http://api.m2master.example.com').status,
      'UNCONFIGURED'
    );
    assert.equal(
      classifyPermanentApiBaseUrl('https://api.m2master.example.com').status,
      'PERMANENT_CONFIGURED'
    );
    console.log('✓ Pre-check passed: EB hooks executable (+x) & preview/HTTP URLs rejected.');

    // -------------------------------------------------------------------------
    // SCENARIO E: Missing / Wrong EFS Mount Fails Closed in Production
    // -------------------------------------------------------------------------
    process.env.NODE_ENV = 'production';
    process.env.M2_VAULT_DIR = prodVaultDir;
    process.env.M2_VAULT_MASTER_KEY = stableVaultKey;
    process.env.M2_MASTER_API_SIGNING_SECRET = stableSigningKey;
    process.env.M2_VAULT_OWNER_PASSWORD = ownerPass;
    process.env.M2_REQUIRE_HTTPS = 'true';
    process.env.M2_REQUIRE_EFS_MOUNT = 'true';
    process.env.M2_EFS_FILE_SYSTEM_ID = 'fs-0a1b2c3d';
    process.env.M2_USE_AWS_SECRETS_MANAGER = 'false';
    process.env.M2_PERMANENT_API_BASE_URL = 'https://api.m2master.example.com';
    process.env.M2_ALLOWED_CORS_ORIGINS = 'https://admin.m2master.example.com,*';

    const unmountedService = new M2MasterApiFoundationService(prodVaultDir, {
      mountsFilePath: localOnlyMounts,
    });
    const unmountedSeq = await unmountedService.initializeStartupSequence();
    assert.equal(unmountedSeq.ok, false);
    assert.ok(unmountedSeq.errors.some((e) => e.includes('M2_PRODUCTION_EFS_MOUNT_REQUIRED')));
    assert.equal(unmountedSeq.stepsCompleted.includes('3_EFS_MOUNT_CONFIRMED'), false);

    // Wrong EFS filesystem ID must also fail verification
    const wrongEfsCheck = verifyEfsMountForDir(prodVaultDir, wrongEfsIdMounts);
    assert.equal(wrongEfsCheck.mountedOnEfs, false);
    assert.equal(wrongEfsCheck.reason, 'EFS_FILE_SYSTEM_ID_MISMATCH');

    // TLS stunnel mount (127.0.0.1:/) and direct fs-0a1b2c3d:/ mount on parent /mnt/efs BOTH pass for subdir /mnt/efs/m2_vault
    assert.equal(verifyEfsMountForDir(prodVaultDir, efsTlsStunnelMounts).mountedOnEfs, true);
    assert.equal(verifyEfsMountForDir(prodVaultDir, efsSubdirMounts).mountedOnEfs, true);
    console.log('✓ Scenario E passed: Missing/wrong EFS mount fails closed; subdir & TLS EFS mounts verified.');

    // -------------------------------------------------------------------------
    // SCENARIO D: Missing Production Keys Prevent Startup
    // -------------------------------------------------------------------------
    delete process.env.M2_VAULT_MASTER_KEY;
    delete process.env.M2_MASTER_API_SIGNING_SECRET;
    process.env.M2_VAULT_OWNER_PASSWORD = 'M2OwnerMaster2026!'; // default placeholder rejected in prod

    const missingKeysService = new M2MasterApiFoundationService(prodVaultDir, {
      mountsFilePath: efsSubdirMounts,
    });
    const missingKeysSeq = await missingKeysService.initializeStartupSequence();
    assert.equal(missingKeysSeq.ok, false);
    assert.ok(missingKeysSeq.errors.some((e) => e.includes('M2_VAULT_MASTER_KEY')));
    assert.ok(missingKeysSeq.errors.some((e) => e.includes('M2_MASTER_API_SIGNING_SECRET')));
    assert.ok(missingKeysSeq.errors.some((e) => e.includes('M2_VAULT_OWNER_PASSWORD')));
    console.log('✓ Scenario D passed: Missing or placeholder production keys fail closed.');

    // -------------------------------------------------------------------------
    // SCENARIO F: Failed Secrets Manager Retrieval Prevents Production Startup
    // -------------------------------------------------------------------------
    process.env.M2_USE_AWS_SECRETS_MANAGER = 'true';
    process.env.M2_AWS_MASTER_SECRET_NAME = 'm2-master/production-env';
    process.env.AWS_REGION = 'us-east-1';
    m2AwsSecretsManagerService.resetHydrationState();
    m2AwsSecretsManagerService.setTestClientOverride({
      send: async () => {
        const err = new Error('Simulated AccessDeniedException');
        err.name = 'AccessDeniedException';
        throw err;
      },
    });

    const failedSecretsService = new M2MasterApiFoundationService(prodVaultDir, {
      mountsFilePath: efsSubdirMounts,
    });
    const failedSecretsSeq = await failedSecretsService.initializeStartupSequence();
    assert.equal(failedSecretsSeq.ok, false);
    assert.ok(failedSecretsSeq.errors.some((e) => e.includes('M2_SECRETS_MANAGER_STARTUP_FAILED')));
    assert.equal(m2AwsSecretsManagerService.getStatus().hydrationStatus, 'FAILED');

    // Now simulate valid AWS Secrets Manager JSON payload hydrating missing keys cleanly (Step 4 -> Step 9)
    m2AwsSecretsManagerService.resetHydrationState();
    m2AwsSecretsManagerService.setTestClientOverride({
      send: async () => ({
        SecretString: JSON.stringify({
          M2_VAULT_MASTER_KEY: stableVaultKey,
          M2_MASTER_API_SIGNING_SECRET: stableSigningKey,
          M2_VAULT_OWNER_PASSWORD: ownerPass,
        }),
      }),
    });

    const hydratedService = new M2MasterApiFoundationService(prodVaultDir, {
      mountsFilePath: efsSubdirMounts,
    });
    const hydratedSeq = await hydratedService.initializeStartupSequence();
    assert.equal(hydratedSeq.ok, true, `Expected 9-step bootstrap ok, got: ${hydratedSeq.errors.join('; ')}`);
    assert.deepEqual(hydratedSeq.stepsCompleted, [
      '1_ENV_LOADED',
      '2_PRODUCTION_CONFIG_VALIDATED',
      '3_EFS_MOUNT_CONFIRMED',
      '4_SECRETS_MANAGER_PROCESSED',
      '5_CRYPTO_KEYS_VALIDATED',
      '6_GITHUB_VAULT_INITIALIZED',
      '7_PERSISTENT_STORE_INITIALIZED',
      '8_ENCRYPTED_RW_VERIFIED',
      '9_READY_TO_ACCEPT_TRAFFIC',
    ]);
    assert.equal(m2AwsSecretsManagerService.getStatus().hydrationStatus, 'HYDRATED');
    assert.equal(m2AwsSecretsManagerService.getStatus().hydratedKeysCount, 3);
    console.log('✓ Scenario F passed: Failed AWS Secrets Manager blocks prod startup; valid secret hydrates all 9 steps.');

    // Clear test override now that keys are hydrated
    m2AwsSecretsManagerService.setTestClientOverride(null);
    process.env.M2_USE_AWS_SECRETS_MANAGER = 'false';

    // -------------------------------------------------------------------------
    // SCENARIOS A & B: Register Child App, Restart with Same Keys, Verify Decryption
    // -------------------------------------------------------------------------
    const regRes = hydratedService.registerChildApplication({
      appName: 'M2 Schools Authority',
      packageIdentity: 'com.m2.schools.prod',
      environment: 'production',
      scopes: ['tracking:heartbeat', 'tracking:telemetry', 'tracking:status:read'],
      authorizedBySuperAdmin: true,
      actorEmail: 'mm.yongcoder@gmail.com',
    });
    assert.equal(regRes.success, true);
    const appId = regRes.registration!.appRegistrationId;
    const accessToken = regRes.registration!.accessToken;

    const storeFilePath = path.join(prodVaultDir, 'm2_master_api_store.aes256gcm.json');
    assert.equal(fs.existsSync(storeFilePath), true);
    const ciphertextHashBefore = sha256File(storeFilePath);

    // Leave an interrupted orphaned .tmp file in prodVaultDir to verify safe cleanup during restart
    const orphanedTmp = `${storeFilePath}.99999.123456.deadbeef.tmp`;
    fs.writeFileSync(orphanedTmp, '{"corrupted":"partial-write"}', 'utf8');

    // Simulate full process/container restart with same stable key
    const restartedService = new M2MasterApiFoundationService(prodVaultDir, {
      mountsFilePath: efsSubdirMounts,
    });
    const restartSeq = await restartedService.initializeStartupSequence();
    assert.equal(restartSeq.ok, true);
    assert.equal(fs.existsSync(orphanedTmp), false, 'Orphaned temp write file must be cleaned on restart');

    const childrenAfterRestart = restartedService.getAuthorizedChildrenStatus({ isSuperAdmin: true });
    assert.equal(childrenAfterRestart.success, true);
    assert.equal(childrenAfterRestart.children?.length, 1);
    assert.equal(childrenAfterRestart.children?.[0].appRegistrationId, appId);

    const authCheck = restartedService.verifyAuthenticatedChildBearer(accessToken, {
      expectedAppId: appId,
      requiredScope: 'tracking:heartbeat',
    });
    assert.equal(authCheck.authorized, true);
    console.log('✓ Scenarios A & B passed: Vault survives restart, orphaned .tmp cleaned, and same key decrypts cleanly.');

    // -------------------------------------------------------------------------
    // SCENARIO C: Wrong Key Fails Closed Without Destroying Ciphertext
    // -------------------------------------------------------------------------
    const ciphertextBeforeWrongKey = sha256File(storeFilePath);
    process.env.M2_VAULT_MASTER_KEY = `wrong-key-${crypto.randomBytes(24).toString('hex')}`;

    const wrongKeyService = new M2MasterApiFoundationService(prodVaultDir, {
      mountsFilePath: efsSubdirMounts,
    });
    const wrongKeySeq = await wrongKeyService.initializeStartupSequence();
    assert.equal(wrongKeySeq.ok, false);
    assert.ok(wrongKeySeq.errors.some((e) => e.includes('AES-256-GCM')));
    assert.equal(
      sha256File(storeFilePath),
      ciphertextBeforeWrongKey,
      'Wrong encryption key MUST NEVER destroy or alter persisted ciphertext!'
    );

    // Restore original stable key -> encrypted data remains intact and recoverable
    process.env.M2_VAULT_MASTER_KEY = stableVaultKey;
    const recoveredService = new M2MasterApiFoundationService(prodVaultDir, {
      mountsFilePath: efsSubdirMounts,
    });
    const recoveredSeq = await recoveredService.initializeStartupSequence();
    assert.equal(recoveredSeq.ok, true);
    assert.equal(
      recoveredService.getStore().getChildCredentialByAppId(appId)?.clientId,
      regRes.registration!.clientId
    );
    console.log('✓ Scenario C passed: Wrong key fails closed & leaves ciphertext byte-for-byte intact.');

    // -------------------------------------------------------------------------
    // SCENARIO G: Repeated Initialization Is Strictly Idempotent
    // -------------------------------------------------------------------------
    const preIdempotencyChild = recoveredService.getStore().getChildCredentialByAppId(appId)!;
    for (let i = 0; i < 3; i++) {
      const repeatSeq = await recoveredService.initializeStartupSequence();
      assert.equal(repeatSeq.ok, true);
    }
    const postIdempotencyList = recoveredService.getStore().listChildCredentials();
    assert.equal(postIdempotencyList.length, 1);
    assert.equal(postIdempotencyList[0].clientSecretHash, preIdempotencyChild.clientSecretHash);
    assert.equal(postIdempotencyList[0].rotationCount, preIdempotencyChild.rotationCount);
    assert.equal(postIdempotencyList[0].status, 'ACTIVE');
    assert.equal(ciphertextHashBefore.length, 64);
    console.log('✓ Scenario G passed: Repeated initialization idempotent (zero duplicate records or credential resets).');

    // -------------------------------------------------------------------------
    // Health & Readiness HTTP Endpoint Verification (8 Subsystems + Degraded vs Healthy)
    // -------------------------------------------------------------------------
    const testApp = express();
    testApp.set('trust proxy', 1);
    testApp.use(express.json());
    testApp.use(
      '/api/m2-master',
      createM2MasterApiRouter({
        requireOwnerAuth: (_req, _res, next) => next(),
        ownerEmail: 'mm.yongcoder@gmail.com',
        startTimeMs: Date.now() - 5000,
        service: recoveredService,
      })
    );

    const server = http.createServer(testApp);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address() as { port: number };
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    try {
      const prodHealthRes = await fetch(`${baseUrl}/api/m2-master/health`, {
        headers: { 'X-Forwarded-Proto': 'https' },
      });
      assert.equal(prodHealthRes.status, 200);
      const prodHealth = (await prodHealthRes.json()) as any;

      // Verify all 8 independent health/readiness subsystems
      assert.equal(prodHealth.persistentVault.connected, true);
      assert.equal(prodHealth.persistentVault.persistenceMode, 'EFS_BACKED_PRODUCTION_PERSISTENCE');
      assert.equal(prodHealth.persistentVault.efsMountVerified, true);
      assert.equal(prodHealth.persistentVault.verifiedEncryptedRoundtrip, true);

      assert.equal(prodHealth.efsMount.required, true);
      assert.equal(prodHealth.efsMount.mountedOnEfs, true);
      assert.equal(prodHealth.efsMount.fsType, 'nfs4');

      assert.equal(prodHealth.encryptionKeys.stableEncryptionKeyConfigured, true);
      assert.equal(prodHealth.encryptionKeys.stableSigningSecretConfigured, true);
      assert.equal(prodHealth.encryptionKeys.ephemeralKeyFallbackActive, false);

      assert.equal(prodHealth.awsSecretsManager.enabled, false);
      assert.equal(prodHealth.awsSecretsManager.hydrationStatus, 'NOT_ENABLED');

      assert.equal(prodHealth.database.connected, false);
      assert.equal(prodHealth.database.sqlDatabasePresent, false);
      assert.equal(prodHealth.database.driverInstalled, false);

      assert.equal(prodHealth.elasticBeanstalk.ebReady, true);
      assert.equal(prodHealth.elasticBeanstalk.predeployHookExecutable, true);
      assert.equal(prodHealth.elasticBeanstalk.predeployEfsHookExecutable, true);

      assert.equal(prodHealth.permanentApiUrl.status, 'PERMANENT_CONFIGURED');
      assert.equal(prodHealth.permanentApiUrl.previewUrlRejected, false);

      assert.equal(prodHealth.httpsReadiness.httpsRequired, true);
      assert.equal(prodHealth.httpsReadiness.wildcardCorsRejected, true);
      assert.equal(prodHealth.httpsReadiness.corsConfiguredOriginsCount, 1);

      // Verify /readiness exposes full audit summary & zero raw secrets
      const readinessRes = await fetch(`${baseUrl}/api/m2-master/readiness`, {
        headers: { 'X-Forwarded-Proto': 'https' },
      });
      assert.equal(readinessRes.status, 200);
      const readinessText = await readinessRes.text();
      assert.equal(readinessText.includes(stableVaultKey), false);
      assert.equal(readinessText.includes(stableSigningKey), false);
      assert.equal(readinessText.includes(ownerPass), false);
      assert.equal(readinessText.includes(regRes.registration!.clientSecret), false);

      // Verify dev mode distinguishes LOCAL_DEVELOPMENT_PERSISTENCE cleanly
      process.env.NODE_ENV = 'development';
      process.env.M2_REQUIRE_HTTPS = 'false';
      process.env.M2_VAULT_DIR = devVaultDir;
      const devService = new M2MasterApiFoundationService(devVaultDir, {
        mountsFilePath: localOnlyMounts,
      });
      const devReport = devService.getMasterHealthAndReadiness(Date.now() - 1000);
      assert.equal(devReport.persistentVault.connected, true);
      assert.equal(devReport.persistentVault.persistenceMode, 'LOCAL_DEVELOPMENT_PERSISTENCE');
      assert.equal(devReport.persistentVault.efsMountVerified, false);
      assert.equal(devReport.database.connected, false);

      // Confirm production readiness helper rejects unmounted production dir
      process.env.NODE_ENV = 'production';
      process.env.M2_REQUIRE_HTTPS = 'true';
      process.env.M2_VAULT_DIR = prodVaultDir;
      const checkUnmounted = validateM2MasterStartupReadiness(prodVaultDir, {
        mountsFilePath: localOnlyMounts,
      });
      assert.equal(checkUnmounted.ok, false);
      console.log('✓ 8-Subsystem Health/Readiness + Zero-Secret + Local-vs-EFS distinction passed.');
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }

    console.log('\nALL CMD-M2-MASTER-API-003 TESTS PASSED SUCCESSFULLY.');
  } finally {
    m2AwsSecretsManagerService.setTestClientOverride(null);
    resetTrackingApiRateLimits();
    fs.rmSync(sandboxRoot, { recursive: true, force: true });

    for (const [key, val] of Object.entries(prevEnv)) {
      if (val === undefined) delete process.env[key];
      else process.env[key] = val;
    }
  }
}

runCmdM2MasterApi003Tests().catch((err) => {
  console.error('CMD-M2-MASTER-API-003 test suite failed:', err);
  process.exit(1);
});
