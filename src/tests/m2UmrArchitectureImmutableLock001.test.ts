// src/tests/m2UmrArchitectureImmutableLock001.test.ts
// M2-UMR-ARCHITECTURE-IMMUTABLE-LOCK-001 — Complete Protection, Integrity, Sync,
// Maintenance, Backup/Recovery, Persistent Vault & HTTP Verification Suite

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import express, { Request, Response, NextFunction } from 'express';

// Node polyfills before importing browser-capable singletons
const memStorage = new Map<string, string>();
if (typeof (globalThis as any).localStorage === 'undefined') {
  (globalThis as any).localStorage = {
    getItem: (k: string) => memStorage.get(k) ?? null,
    setItem: (k: string, v: string) => memStorage.set(k, String(v)),
    removeItem: (k: string) => memStorage.delete(k),
    clear: () => memStorage.clear(),
  };
}
if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = {
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true,
    localStorage: (globalThis as any).localStorage,
    location: { origin: 'https://m2-master.internal' },
  };
}

import {
  m2AuthoritativeModuleRegistryService,
  PART_1_MODULE_IDS,
  PART_2_MODULE_IDS,
  SINGLE_AUTHORITATIVE_REGISTRY_ID,
} from '../services/m2AuthoritativeModuleRegistryService';
import {
  createUmrArchitectureBackupAndCheckpoint,
  testUmrBackupRestorationNonDestructive,
} from '../services/m2UmrArchitectureBackupBridge';
import { M2MasterPersistentStore } from '../server/m2MasterPersistentStore';
import { M2MasterApiFoundationService } from '../server/m2MasterApiFoundationService';
import { createM2MasterApiRouter } from '../server/m2MasterApiRouter';
import { resetTrackingApiRateLimits } from '../services/m2UniversalChildTrackingSecurity';

async function runTests() {
  console.log('=== M2-UMR-ARCHITECTURE-IMMUTABLE-LOCK-001 VERIFICATION SUITE ===\n');

  const tempVaultDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-umr-lock-test-'));
  const prevDataDir = process.env.M2_MASTER_DATA_DIR;
  process.env.M2_MASTER_DATA_DIR = tempVaultDir;
  process.env.M2_REQUIRE_HTTPS = 'false';
  resetTrackingApiRateLimits();

  // Setup isolated HTTP server for registry lock API route tests
  const sessions = new Map<string, { csrfToken: string; expiresAt: number; actor: string }>();
  const requireOwnerAuth = (req: Request, res: Response, next: NextFunction) => {
    const sid = req.headers['x-m2-vault-session'] as string | undefined;
    if (!sid || !sessions.has(sid)) {
      return res.status(401).json({ success: false, error: 'Owner auth required' });
    }
    const sess = sessions.get(sid)!;
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
      const csrf = req.headers['x-m2-csrf-token'] as string | undefined;
      if (!csrf || csrf !== sess.csrfToken) {
        return res.status(403).json({ success: false, error: 'CSRF validation failed' });
      }
    }
    (req as any).ownerSession = sess;
    next();
  };

  const sessionToken = crypto.randomBytes(16).toString('hex');
  const csrfToken = crypto.randomBytes(16).toString('hex');
  sessions.set(sessionToken, {
    csrfToken,
    expiresAt: Date.now() + 3600_000,
    actor: 'Owner Super Admin (mm.yongcoder@gmail.com)',
  });

  const foundationService = new M2MasterApiFoundationService(tempVaultDir);
  const app = express();
  app.use(express.json());
  app.use(
    '/api/m2-master',
    createM2MasterApiRouter({
      requireOwnerAuth,
      ownerEmail: 'mm.yongcoder@gmail.com',
      startTimeMs: Date.now() - 1000,
      service: foundationService,
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert(address && typeof address !== 'string');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    m2AuthoritativeModuleRegistryService.resetUnifiedApplicationsToDefault();

    // -----------------------------------------------------------------------
    // 1. Authoritative Registry Protection & Competing Registry Rejection
    // -----------------------------------------------------------------------
    console.log('Running [1]: Single Authoritative Registry & Competing Registry Guard...');
    const authority = m2AuthoritativeModuleRegistryService.getRegistryAuthorityStatus();
    assert.equal(authority.authorityId, SINGLE_AUTHORITATIVE_REGISTRY_ID);
    assert.equal(authority.mode, 'SINGLE_AUTHORITATIVE_REGISTRY');
    assert.equal(authority.duplicateRegistriesProhibited, true);
    assert.equal(authority.lockState, 'NORMAL_LOCKED');

    const competingAttempt = m2AuthoritativeModuleRegistryService.rejectCompetingRegistryAttempt(
      'ShadowAppsRegistryService',
      'Rogue Module',
      'MOD-UNKNOWN',
      'DEVELOPER'
    );
    assert.equal(competingAttempt.allowed, false);
    assert.equal(competingAttempt.status, 403);
    assert.equal(competingAttempt.reasonCode, 'COMPETING_REGISTRY_PROHIBITED');
    assert.ok(
      m2AuthoritativeModuleRegistryService
        .getArchitectureLockAuditLogs(10)
        .some((a) => a.reasonCode === 'COMPETING_REGISTRY_PROHIBITED')
    );
    console.log('✓ [1] Passed\n');

    // -----------------------------------------------------------------------
    // 2. PART 1 & PART 2 Ownership Lock & Live Operations Under Lock
    // -----------------------------------------------------------------------
    console.log('Running [2]: PART 1 & PART 2 Ownership & Operations Under NORMAL_LOCKED...');
    const p1Before = m2AuthoritativeModuleRegistryService.getApplicationCounts('PART_1');
    const p2Before = m2AuthoritativeModuleRegistryService.getApplicationCounts('PART_2');
    assert.equal(p1Before.totalExternal, 0);
    assert.ok(p2Before.totalInternal === p1Before.totalInternal);

    const lockedInternalCreate = m2AuthoritativeModuleRegistryService.createInternalApplication(
      {
        appId: 'PROJ-LOCK-INT-01',
        appName: 'Locked Mode Internal App',
        packageIdentity: 'com.m2.internal.locktest01',
        developmentStatus: 'READY',
        previewStatus: 'VERIFIED',
        finalizationStatus: 'FINALIZED',
      },
      { actor: 'Studio Lead', role: 'DEVELOPER', sourceModule: 'MODULE-001' }
    );
    assert.equal(lockedInternalCreate.success, true);

    const lockedExtCreate = m2AuthoritativeModuleRegistryService.registerExternalApplication(
      {
        appId: 'EXT-LOCK-01',
        appName: 'Locked Mode External Fleet',
        packageIdentity: 'io.external.locktest01',
        platform: 'Android',
      },
      { actor: 'Ops Lead', role: 'OPERATOR', sourceModule: 'MODULE-012' }
    );
    assert.equal(lockedExtCreate.success, true);

    const p1After = m2AuthoritativeModuleRegistryService.getApplicationCounts('PART_1');
    const p2After = m2AuthoritativeModuleRegistryService.getApplicationCounts('PART_2');
    assert.equal(p1After.totalInternal, p1Before.totalInternal + 1);
    assert.equal(p1After.totalExternal, 0, 'PART 1 external remains 0 under lock');
    assert.equal(
      m2AuthoritativeModuleRegistryService.getPart1InternalApps().some((a) => a.appId === 'EXT-LOCK-01'),
      false,
      'EXTERNAL app never leaks into PART 1'
    );
    assert.equal(p2After.totalInternal, p1After.totalInternal);
    assert.equal(p2After.totalExternal, p2Before.totalExternal + 1);

    const opHeartbeat = m2AuthoritativeModuleRegistryService.updateOperationalState(
      'EXT-LOCK-01',
      { measuredLatencyMs: 14, healthStatus: 'ONLINE' },
      { actor: 'Child Tracker', role: 'OPERATOR', sourceModule: 'MODULE-012' }
    );
    assert.equal(opHeartbeat.success, true, 'Operational monitoring stays active under lock');
    console.log('✓ [2] Passed\n');

    // -----------------------------------------------------------------------
    // 3. Immutable Architecture Config SHA-256 & Strict Admin RBAC
    // -----------------------------------------------------------------------
    console.log('Running [3]: Immutable Config Hash & Architecture Admin RBAC...');
    const immutableCfg = m2AuthoritativeModuleRegistryService.getImmutableArchitectureConfiguration();
    assert.equal(immutableCfg.part1Modules.join(','), PART_1_MODULE_IDS.join(','));
    assert.equal(immutableCfg.part2Modules.join(','), PART_2_MODULE_IDS.join(','));
    assert.equal(immutableCfg.configurationHashSha256.length, 64);
    assert.equal(m2AuthoritativeModuleRegistryService.verifyConfigurationIntegrity().valid, true);

    for (const nonAdminRole of ['DEVELOPER', 'OPERATOR', 'VIEWER'] as const) {
      const denied = m2AuthoritativeModuleRegistryService.attemptProtectedConfigurationUpdate(
        { architectureVersion: '9.9.9-HACKED' },
        { actor: `Actor-${nonAdminRole}`, role: nonAdminRole, sourceModule: 'MODULE-001' }
      );
      assert.equal(denied.success, false);
      assert.equal(denied.status, 403);
      assert.equal(denied.reasonCode, 'ARCHITECTURE_ADMIN_REQUIRED');
    }

    const adminLockedDeny = m2AuthoritativeModuleRegistryService.attemptProtectedConfigurationUpdate(
      { architectureVersion: '1.0.1-UMR' },
      { actor: 'Super Admin', role: 'SUPER_ADMIN', sourceModule: 'MOD-M2-CONSOLE' }
    );
    assert.equal(adminLockedDeny.success, false);
    assert.equal(adminLockedDeny.status, 423);
    assert.equal(adminLockedDeny.reasonCode, 'ARCHITECTURE_LOCKED');
    console.log('✓ [3] Passed\n');

    // -----------------------------------------------------------------------
    // 4. Module Integration Contracts Validation
    // -----------------------------------------------------------------------
    console.log('Running [4]: Module Integration Contracts Enforcement...');
    const defaultContracts = m2AuthoritativeModuleRegistryService.listModuleIntegrationContracts();
    assert.equal(defaultContracts.length, 10, '4 PART 1 + 6 PART 2 default contracts active');
    for (const c of defaultContracts) {
      assert.equal(c.status, 'APPROVED');
      assert.equal(c.contractHashSha256.length, 64);
      assert.equal(c.identityReferenceField, 'appId');
    }

    const badContract = m2AuthoritativeModuleRegistryService.validateModuleContract({
      moduleId: 'MOD-ROGUE',
      moduleName: 'Rogue Module',
      group: 'PART_1',
      apiVersion: '1.0.0',
      approvedAccessMethods: ['custom'],
      writePermissions: ['EXTERNAL_APP_REGISTER'],
      identityReferenceField: 'customId' as any,
      alternativeCountingEngineForbidden: false as any,
      alternativeAuthoritativeDbForbidden: false as any,
    });
    assert.equal(badContract.valid, false);
    assert.equal(badContract.status, 422);
    assert.ok(badContract.errors.length >= 4);
    console.log('✓ [4] Passed\n');

    // -----------------------------------------------------------------------
    // 5. DB Referential Integrity, Soft-Delete, Accidental Delete Guard & Vault Constraints
    // -----------------------------------------------------------------------
    console.log('Running [5]: DB Integrity, Soft-Delete Guard & Persistent Store Constraints...');
    assert.equal(m2AuthoritativeModuleRegistryService.validateDatabaseReferentialIntegrity().valid, true);

    // Finalized app & External app block accidental deletion without confirmSoftDelete: true
    const accDelFinalized = m2AuthoritativeModuleRegistryService.removeApplication('PROJ-LOCK-INT-01', {
      actor: 'Dev',
      role: 'DEVELOPER',
      sourceModule: 'MODULE-001',
    });
    assert.equal(accDelFinalized.status, 409);
    assert.equal(accDelFinalized.reasonCode, 'ACCIDENTAL_DELETION_PREVENTED');

    const accDelExt = m2AuthoritativeModuleRegistryService.removeApplication('EXT-LOCK-01', {
      actor: 'Ops',
      role: 'OPERATOR',
      sourceModule: 'MOD-M2-CCP',
    });
    assert.equal(accDelExt.status, 409);
    assert.equal(accDelExt.reasonCode, 'ACCIDENTAL_DELETION_PREVENTED');

    // Protected core blocked from archival & deletion
    assert.equal(
      m2AuthoritativeModuleRegistryService.archiveApplication('PROJ-M2-NEXUS-01', {
        actor: 'Admin',
        role: 'SUPER_ADMIN',
        sourceModule: 'MODULE-008',
      }).status,
      403
    );

    // Safe archival preserves record
    const archiveTarget = m2AuthoritativeModuleRegistryService.createInternalApplication(
      { appId: 'PROJ-ARCH-01', appName: 'Archivable App', packageIdentity: 'com.m2.internal.arch01' },
      { actor: 'Dev', role: 'DEVELOPER', sourceModule: 'MODULE-001' }
    );
    assert.equal(archiveTarget.success, true);
    const archivedRes = m2AuthoritativeModuleRegistryService.archiveApplication('PROJ-ARCH-01', {
      actor: 'Release',
      role: 'DEVELOPER',
      sourceModule: 'MODULE-008',
    });
    assert.equal(archivedRes.success, true);
    assert.equal(archivedRes.app?.developmentStatus, 'ARCHIVED');

    // Soft-delete preserves historical appId lock against regeneration
    const softDelRes = m2AuthoritativeModuleRegistryService.removeApplication('PROJ-ARCH-01', {
      actor: 'Dev',
      role: 'DEVELOPER',
      sourceModule: 'MODULE-001',
      confirmSoftDelete: true,
    });
    assert.equal(softDelRes.success, true);
    assert.equal(m2AuthoritativeModuleRegistryService.isApplicationDeleted('PROJ-ARCH-01'), true);

    const regenRes = m2AuthoritativeModuleRegistryService.createInternalApplication(
      { appId: 'PROJ-ARCH-01', appName: 'Recycled ID App', packageIdentity: 'com.m2.internal.recycled' },
      { actor: 'Dev', role: 'DEVELOPER', sourceModule: 'MODULE-001' }
    );
    assert.equal(regenRes.success, false);
    assert.equal(regenRes.status, 409);
    assert.equal(regenRes.reasonCode, 'DUPLICATE_APP_ID');

    // Persistent store origin, stale recordVersion, and unique package constraints
    const dbStore = new M2MasterPersistentStore(tempVaultDir);
    const liveInt = m2AuthoritativeModuleRegistryService.getAuthoritativeAppById('PROJ-LOCK-INT-01', 'PART_2')!;
    assert.equal(dbStore.upsertPersistedAuthoritativeApp(liveInt).success, true);
    const originFlip = dbStore.upsertPersistedAuthoritativeApp({
      ...liveInt,
      applicationOrigin: 'EXTERNAL',
      recordVersion: liveInt.recordVersion + 1,
    });
    assert.equal(originFlip.success, false);
    assert.equal(originFlip.reasonCode, 'ORIGIN_IMMUTABLE_CONSTRAINT');

    const staleDbWrite = dbStore.upsertPersistedAuthoritativeApp({
      ...liveInt,
      recordVersion: liveInt.recordVersion - 1,
    });
    assert.equal(staleDbWrite.success, false);
    assert.equal(staleDbWrite.reasonCode, 'STALE_VERSION_REJECTED');

    const pkgConflict = dbStore.upsertPersistedAuthoritativeApp({
      ...liveInt,
      appId: 'PROJ-OTHER-99',
      recordVersion: 1,
    });
    assert.equal(pkgConflict.success, false);
    assert.equal(pkgConflict.reasonCode, 'UNIQUE_PACKAGE_CONSTRAINT');
    assert.equal(dbStore.verifyPersistedAuthoritativeDatabaseIntegrity().valid, true);
    console.log('✓ [5] Passed\n');

    // -----------------------------------------------------------------------
    // 6. Sync Outbox Backoff, Ack Validation, Dead-Letter Requeue & Stale Projection Reject
    // -----------------------------------------------------------------------
    console.log('Running [6]: Sync Outbox Reliability, Dead-Letter Recovery & Stale Projection Lock...');
    m2AuthoritativeModuleRegistryService.simulateModuleDeliveryFailure('setlite', true);
    const failEmit = m2AuthoritativeModuleRegistryService.updateOperationalState(
      'EXT-LOCK-01',
      { measuredLatencyMs: 55 },
      { actor: 'Ops', role: 'OPERATOR', sourceModule: 'MODULE-012' }
    );
    assert.equal(failEmit.success, true);
    const failedEvent = failEmit.event!;
    assert.equal(failedEvent.status, 'FAILED');
    assert.ok(typeof failedEvent.sequenceNumber === 'number' && failedEvent.sequenceNumber >= 1);

    // Out-of-order / stale ack rejected cleanly
    const staleAck = m2AuthoritativeModuleRegistryService.acknowledgeOutboxDelivery(
      failedEvent.eventId,
      'setlite',
      failedEvent.recordVersion - 1
    );
    assert.equal(staleAck.success, false);
    assert.equal(staleAck.status, 409);
    assert.equal(staleAck.reasonCode, 'OUT_OF_ORDER_ACK_REJECTED');

    const badModAck = m2AuthoritativeModuleRegistryService.acknowledgeOutboxDelivery(
      failedEvent.eventId,
      'MOD-UNAPPROVED',
      failedEvent.recordVersion
    );
    assert.equal(badModAck.status, 403);

    // Exhaust retries -> DEAD_LETTER (event preserved, not dropped)
    let deadLetterSeen = false;
    for (let i = 0; i < 6; i++) {
      const r = m2AuthoritativeModuleRegistryService.retryFailedOutboxEvents();
      if (r.deadLetteredCount > 0) {
        deadLetterSeen = true;
        break;
      }
    }
    assert.equal(deadLetterSeen, true, 'Exhausted outbox event moved to DEAD_LETTER');
    const dlEvt = m2AuthoritativeModuleRegistryService
      .getOutboxEvents(50)
      .find((e) => e.eventId === failedEvent.eventId)!;
    assert.equal(dlEvt.status, 'DEAD_LETTER');
    assert.ok(typeof dlEvt.backoffMs === 'number' && dlEvt.backoffMs >= 250);

    // Clear failure, requeue DEAD_LETTER, and recover
    m2AuthoritativeModuleRegistryService.simulateModuleDeliveryFailure('setlite', false);
    const reqRes = m2AuthoritativeModuleRegistryService.requeueDeadLetterEvent(failedEvent.eventId, {
      actor: 'Arch Admin',
      role: 'ARCHITECTURE_ADMIN',
      sourceModule: 'MOD-M2-CONSOLE',
    });
    assert.equal(reqRes.success, true);
    const recoverRes = m2AuthoritativeModuleRegistryService.retryFailedOutboxEvents();
    assert.ok(recoverRes.recoveredCount >= 1);
    assert.equal(m2AuthoritativeModuleRegistryService.getSyncHealthStatus().health, 'HEALTHY');

    // Stale projection overwrite blocked
    const staleProj = m2AuthoritativeModuleRegistryService.rejectStaleProjectionOverwrite(
      'EXT-LOCK-01',
      0,
      'setlite'
    );
    assert.equal(staleProj.rejected, true);
    assert.equal(staleProj.status, 409);
    assert.equal(staleProj.reasonCode, 'STALE_PROJECTION_REJECTED');
    console.log('✓ [6] Passed\n');

    // -----------------------------------------------------------------------
    // 7. Backup Center Integration & Non-Destructive Verification
    // -----------------------------------------------------------------------
    console.log('Running [7]: M2 Backup Center Signed Package & Non-Destructive Restore Check...');
    const backupBundle = await createUmrArchitectureBackupAndCheckpoint(
      'Pre-maintenance verified CORE backup checkpoint',
      { actor: 'Arch Admin', role: 'ARCHITECTURE_ADMIN', sourceModule: 'MOD-013-BACKUP' }
    );
    assert.ok(backupBundle.backupRecord.id);
    assert.ok(backupBundle.checkpoint.checkpointId.startsWith('UMR-CHK-'));

    const nonDestructive = await testUmrBackupRestorationNonDestructive(
      backupBundle.archive,
      backupBundle.checkpoint.checkpointId
    );
    assert.equal(nonDestructive.verified, true);
    assert.equal(nonDestructive.archiveValid, true);
    assert.equal(nonDestructive.checkpointValid, true);
    assert.equal(nonDestructive.productionDatasetUntouched, true);
    console.log('✓ [7] Passed\n');

    // -----------------------------------------------------------------------
    // 8. Controlled Maintenance Mode, Approved Migration & Re-Lock
    // -----------------------------------------------------------------------
    console.log('Running [8]: Authorized Maintenance Mode, Migration & Re-Lock...');
    const missingConfirm = m2AuthoritativeModuleRegistryService.enterMaintenanceMode(
      {
        reason: 'Schema upgrade',
        changeDescription: 'Bump version',
        impactAssessment: 'Zero downtime',
        confirmUnlock: false,
      },
      { actor: 'Arch Admin', role: 'ARCHITECTURE_ADMIN', sourceModule: 'MOD-M2-CONSOLE' }
    );
    assert.equal(missingConfirm.status, 400);

    const enterMaint = m2AuthoritativeModuleRegistryService.enterMaintenanceMode(
      {
        reason: 'Controlled UMR schema upgrade',
        changeDescription: 'Advance schema v2 -> v3 and arch 1.0.0 -> 1.1.0-UMR-LOCKED',
        impactAssessment: 'Backward-compatible projection metadata additions',
        confirmUnlock: true,
        backupId: backupBundle.backupRecord.id,
      },
      { actor: 'Arch Admin', role: 'ARCHITECTURE_ADMIN', sourceModule: 'MOD-M2-CONSOLE' }
    );
    assert.equal(enterMaint.success, true);
    assert.equal(m2AuthoritativeModuleRegistryService.getArchitectureLockState(), 'AUTHORIZED_MAINTENANCE');

    // Core invariants remain protected even inside AUTHORIZED_MAINTENANCE
    const tamperInMaint = m2AuthoritativeModuleRegistryService.attemptProtectedConfigurationUpdate(
      { allowExternalInPart1: true },
      { actor: 'Arch Admin', role: 'ARCHITECTURE_ADMIN', sourceModule: 'MOD-M2-CONSOLE' }
    );
    assert.equal(tamperInMaint.status, 403);
    assert.equal(tamperInMaint.reasonCode, 'IMMUTABLE_CORE_INVARIANT_VIOLATION');

    const badDowngrade = m2AuthoritativeModuleRegistryService.applyApprovedMigration(
      {
        migrationId: 'MIG-BAD-DOWN',
        toSchemaVersion: 1,
        toArchitectureVersion: '0.9.0',
        description: 'Invalid downgrade',
        impactAssessment: 'Unsafe',
      },
      { actor: 'Arch Admin', role: 'ARCHITECTURE_ADMIN', sourceModule: 'MOD-M2-CONSOLE' }
    );
    assert.equal(badDowngrade.status, 400);
    assert.equal(badDowngrade.reasonCode, 'INVALID_SCHEMA_DOWNGRADE');

    const migRes = m2AuthoritativeModuleRegistryService.applyApprovedMigration(
      {
        migrationId: 'MIG-UMR-003',
        toSchemaVersion: 3,
        toArchitectureVersion: '1.1.0-UMR-LOCKED',
        description: 'Approved UMR v3 hardening migration',
        impactAssessment: 'Non-destructive schema version advance',
      },
      { actor: 'Arch Admin', role: 'ARCHITECTURE_ADMIN', sourceModule: 'MOD-M2-CONSOLE' }
    );
    assert.equal(migRes.success, true);
    assert.equal(m2AuthoritativeModuleRegistryService.getMigrationHistory().length, 1);

    const relockRes = m2AuthoritativeModuleRegistryService.exitMaintenanceAndRelock({
      actor: 'Arch Admin',
      role: 'ARCHITECTURE_ADMIN',
      sourceModule: 'MOD-M2-CONSOLE',
    });
    assert.equal(relockRes.success, true);
    assert.equal(m2AuthoritativeModuleRegistryService.getArchitectureLockState(), 'NORMAL_LOCKED');
    assert.equal(relockRes.manifest?.architectureVersion, '1.1.0-UMR-LOCKED');
    console.log('✓ [8] Passed\n');

    // -----------------------------------------------------------------------
    // 9. Recovery Mode & Checkpoint Restoration Preserving Queued Events
    // -----------------------------------------------------------------------
    console.log('Running [9]: Recovery Mode Guard & Checkpoint Restore...');
    m2AuthoritativeModuleRegistryService.simulateModuleDeliveryFailure('setlite', true);
    m2AuthoritativeModuleRegistryService.updateOperationalState(
      'EXT-LOCK-01',
      { measuredLatencyMs: 99 },
      { actor: 'Ops', role: 'OPERATOR', sourceModule: 'MODULE-012' }
    );
    m2AuthoritativeModuleRegistryService.simulateModuleDeliveryFailure('setlite', false);

    const recEnter = m2AuthoritativeModuleRegistryService.enterRecoveryMode('Simulated anomaly test', {
      actor: 'Super Admin',
      role: 'SUPER_ADMIN',
      sourceModule: 'MOD-CRASHED-CENTRE',
    });
    assert.equal(recEnter.lockState, 'RECOVERY_MODE');
    assert.ok(recEnter.preservedOutboxCount >= 1);

    // Unsafe writes blocked during RECOVERY_MODE
    const blockedCreate = m2AuthoritativeModuleRegistryService.createInternalApplication(
      { appName: 'Should Block In Recovery' },
      { actor: 'Dev', role: 'DEVELOPER', sourceModule: 'MODULE-001' }
    );
    assert.equal(blockedCreate.status, 423);
    assert.equal(blockedCreate.reasonCode, 'RECOVERY_MODE_ACTIVE');

    // Restore back to pre-maintenance checkpoint (v1.0.0-UMR-LOCKED / schema 2) preserving queued events
    const restoreRes = m2AuthoritativeModuleRegistryService.restoreFromRecoveryCheckpoint(
      backupBundle.checkpoint.checkpointId,
      { actor: 'Super Admin', role: 'SUPER_ADMIN', sourceModule: 'MOD-013-BACKUP' }
    );
    assert.equal(restoreRes.success, true);
    assert.equal(restoreRes.reasonCode, 'RECOVERY_COMPLETED_AND_RELOCKED');
    assert.ok((restoreRes.preservedQueuedEventsCount || 0) >= 1);
    assert.equal(m2AuthoritativeModuleRegistryService.getArchitectureLockState(), 'NORMAL_LOCKED');
    assert.equal(
      m2AuthoritativeModuleRegistryService.getImmutableArchitectureConfiguration().architectureVersion,
      '1.0.0-UMR-LOCKED'
    );
    console.log('✓ [9] Passed\n');

    // -----------------------------------------------------------------------
    // 10. Continuous Integrity Monitor, Lock Activation & Persistent Snapshot
    // -----------------------------------------------------------------------
    console.log('Running [10]: Integrity Monitor, Lock Seal Verification & Persistent Vault Snapshot...');
    const actRes = m2AuthoritativeModuleRegistryService.activateImmutableArchitectureLock({
      actor: 'Owner Super Admin',
      role: 'SUPER_ADMIN',
      sourceModule: 'MOD-M2-CONSOLE',
    });
    assert.equal(actRes.success, true);
    assert.equal(actRes.integrity?.overallHealthy, true);
    assert.ok(actRes.manifest?.manifestId.startsWith('UMR-SEAL-'));
    assert.equal(m2AuthoritativeModuleRegistryService.verifySignedLockManifest().valid, true);

    dbStore.savePersistedArchitectureLockSnapshot({
      lockState: m2AuthoritativeModuleRegistryService.getArchitectureLockState(),
      architectureVersion: actRes.manifest!.architectureVersion,
      schemaVersion: actRes.manifest!.schemaVersion,
      configHashSha256: actRes.manifest!.configurationHashSha256,
      signedManifest: actRes.manifest!,
      migrationHistory: m2AuthoritativeModuleRegistryService.getMigrationHistory(),
      integrityHistory: m2AuthoritativeModuleRegistryService.getIntegrityHistory(5),
      lockAuditLogs: m2AuthoritativeModuleRegistryService.getArchitectureLockAuditLogs(10),
      updatedAt: new Date().toISOString(),
    });
    const reloadedStore = new M2MasterPersistentStore(tempVaultDir);
    const reloadedSnap = reloadedStore.getPersistedArchitectureLockSnapshot();
    assert.ok(reloadedSnap);
    assert.equal(reloadedSnap.lockState, 'NORMAL_LOCKED');
    assert.equal(reloadedSnap.signedManifest?.manifestId, actRes.manifest!.manifestId);
    console.log('✓ [10] Passed\n');

    // -----------------------------------------------------------------------
    // 11. Express HTTP /api/m2-master/registry/* Route Verification
    // -----------------------------------------------------------------------
    console.log('Running [11]: Express Registry Lock API Routes & Auth Enforcement...');
    const unauthStatus = await fetch(`${baseUrl}/api/m2-master/registry/lock-status`);
    assert.equal(unauthStatus.status, 401);

    const noCsrfEnter = await fetch(`${baseUrl}/api/m2-master/registry/maintenance/enter`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-m2-vault-session': sessionToken,
      },
      body: JSON.stringify({
        reason: 'Missing CSRF check',
        changeDescription: 'Test',
        impactAssessment: 'None',
        confirmUnlock: true,
      }),
    });
    assert.equal(noCsrfEnter.status, 403);

    const authHeaders = {
      'Content-Type': 'application/json',
      'x-m2-vault-session': sessionToken,
      'x-m2-csrf-token': csrfToken,
    };

    const statusRes = await fetch(`${baseUrl}/api/m2-master/registry/lock-status`, {
      headers: { 'x-m2-vault-session': sessionToken },
    });
    assert.equal(statusRes.status, 200);
    const statusJson = (await statusRes.json()) as any;
    assert.equal(statusJson.success, true);
    assert.equal(statusJson.manifestVerified, true);
    assert.equal(statusJson.part1Counts.totalExternal, 0);

    const integRes = await fetch(`${baseUrl}/api/m2-master/registry/integrity`, {
      headers: { 'x-m2-vault-session': sessionToken },
    });
    assert.equal(integRes.status, 200);
    const integJson = (await integRes.json()) as any;
    assert.equal(integJson.integrity.overallHealthy, true);

    const httpEnter = await fetch(`${baseUrl}/api/m2-master/registry/maintenance/enter`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        reason: 'HTTP maintenance window check',
        changeDescription: 'Verify API lock toggle',
        impactAssessment: 'Zero downtime',
        confirmUnlock: true,
      }),
    });
    assert.equal(httpEnter.status, 200);
    assert.equal(m2AuthoritativeModuleRegistryService.getArchitectureLockState(), 'AUTHORIZED_MAINTENANCE');

    const httpRelock = await fetch(`${baseUrl}/api/m2-master/registry/maintenance/relock`, {
      method: 'POST',
      headers: authHeaders,
    });
    assert.equal(httpRelock.status, 200);
    assert.equal(m2AuthoritativeModuleRegistryService.getArchitectureLockState(), 'NORMAL_LOCKED');
    console.log('✓ [11] Passed\n');

    console.log('ALL 11 M2-UMR-ARCHITECTURE-IMMUTABLE-LOCK-001 TESTS PASSED PERFECTLY!');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    m2AuthoritativeModuleRegistryService.resetUnifiedApplicationsToDefault();
    if (prevDataDir === undefined) delete process.env.M2_MASTER_DATA_DIR;
    else process.env.M2_MASTER_DATA_DIR = prevDataDir;
    fs.rmSync(tempVaultDir, { recursive: true, force: true });
  }
}

runTests()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Verification failed:', err);
    process.exit(1);
  });
