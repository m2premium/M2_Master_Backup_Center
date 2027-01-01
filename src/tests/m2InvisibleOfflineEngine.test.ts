import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  offlineSyncService,
  redactSensitiveOfflineData,
} from '../services/m2OfflineSyncService';
import { M2OfflineSyncReconciler } from '../server/m2OfflineSyncReconciler';

console.log('================================================================');
console.log('M2 INVISIBLE OFFLINE-FIRST ENGINE — VERIFICATION SUITE');
console.log('================================================================');

let passed = 0;
async function check(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed++;
  console.log(`PASS [${passed}]: ${name}`);
}

async function run() {
  // 1. Zero UI Exposure check — no new offline pages, tabs, menus, or visible controls added
  await check('Zero new offline UI added & existing PWA app-shell fallback configured', () => {
    const viteCfg = fs.readFileSync(path.resolve(process.cwd(), 'vite.config.ts'), 'utf8');
    assert.ok(viteCfg.includes("navigateFallback: '/index.html'"));
    assert.ok(viteCfg.includes('navigateFallbackDenylist'));
    assert.ok(viteCfg.includes('enabled: false'));

    const mainSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/main.tsx'), 'utf8');
    assert.ok(mainSrc.includes('m2OfflineSyncService.initInvisibleEngine()'));
    assert.ok(!mainSrc.includes('OfflineEngineUI'));
    assert.ok(!mainSrc.includes('OfflineBanner'));
  });

  // 2. Secret redaction in client offline storage & exports
  await check('Sensitive credentials, tokens, and authSession are redacted and never exported', () => {
    const redacted = redactSensitiveOfflineData({
      title: 'Saved note',
      password: 'super-secret-password',
      apiKey: 'sk-live-123456',
      authHeader: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.abc.def',
      nested: {
        refreshToken: 'rtk_secret',
        safeField: 'kept',
      },
    });
    assert.equal(redacted.title, 'Saved note');
    assert.equal(redacted.password, '[REDACTED]');
    assert.equal(redacted.apiKey, '[REDACTED]');
    assert.equal(redacted.authHeader, '[REDACTED]');
    assert.equal(redacted.nested.refreshToken, '[REDACTED]');
    assert.equal(redacted.nested.safeField, 'kept');

    const archive = JSON.parse(offlineSyncService.exportOfflineArchive());
    assert.equal('authSession' in (archive.storageSnapshot || {}), false);
  });

  // 3. Offline draft preservation & TTL cache with tenant isolation
  await check('Draft preservation & TTL cache remain strictly isolated per tenant', () => {
    offlineSyncService.saveDraft('doc-1', { text: 'Tenant A draft', accessToken: 'tok_a' }, 'tenant-a');
    offlineSyncService.saveDraft('doc-1', { text: 'Tenant B draft' }, 'tenant-b');

    const draftA = offlineSyncService.getDraft<any>('doc-1', 'tenant-a');
    const draftB = offlineSyncService.getDraft<any>('doc-1', 'tenant-b');
    assert.equal(draftA.text, 'Tenant A draft');
    assert.equal(draftA.accessToken, '[REDACTED]');
    assert.equal(draftB.text, 'Tenant B draft');

    offlineSyncService.clearDraft('doc-1', 'tenant-a');
    assert.equal(offlineSyncService.getDraft('doc-1', 'tenant-a'), null);
    assert.equal(offlineSyncService.getDraft<any>('doc-1', 'tenant-b').text, 'Tenant B draft');
    offlineSyncService.clearDraft('doc-1', 'tenant-b');

    offlineSyncService.putCache('kpi', { count: 1 }, 60_000, 'tenant-a');
    assert.deepEqual(offlineSyncService.getCache('kpi', 'tenant-a'), { count: 1 });
    assert.equal(offlineSyncService.getCache('kpi', 'tenant-b'), null);
    offlineSyncService.invalidateCache('kpi', 'tenant-a');
  });

  // 4. Client duplicate prevention when offline
  await check('Duplicate offline mutations are deduplicated via deterministic idempotencyKey', () => {
    offlineSyncService.setSimulateOffline(true);
    offlineSyncService.clearPendingQueue();

    const first = offlineSyncService.queueMutation('application', 'UPDATE_TITLE', { id: 'APP-001', title: 'Draft' }, { tenantId: 't1', entityKey: 'APP-001', baseVersion: 1 });
    const dup = offlineSyncService.queueMutation('application', 'UPDATE_TITLE', { id: 'APP-001', title: 'Draft' }, { tenantId: 't1', entityKey: 'APP-001', baseVersion: 1 });

    assert.equal(first.id, dup.id);
    assert.equal(first.idempotencyKey, dup.idempotencyKey);
    assert.equal(offlineSyncService.getState().pendingMutations.length, 1);

    offlineSyncService.clearPendingQueue();
    offlineSyncService.setSimulateOffline(false);
  });

  // 5. Server reconciler: durable idempotency across restart, tenant isolation & conflict safety
  await check('Server reconciler persists idempotency & versions across restarts and blocks cross-tenant writes', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-offline-sync-'));
    const runtimePath = path.join(tmpDir, 'runtime.json');

    try {
      const r1 = new M2OfflineSyncReconciler({ persistToDisk: true, filePath: runtimePath });
      const batch1 = r1.reconcileBatch({
        deviceId: 'DEV-TEST-1',
        tenantId: 'tenant-alpha',
        mutations: [
          {
            id: 'MUT-1',
            entity: 'application',
            actionType: 'SAVE_CONFIG',
            entityKey: 'APP-001',
            baseVersion: 0,
            idempotencyKey: 'IDEMP-TEST-1',
            tenantId: 'tenant-alpha',
            payload: { title: 'V1', secret: 'never-store' },
          },
          {
            id: 'MUT-CROSS',
            entity: 'application',
            actionType: 'SAVE_CONFIG',
            tenantId: 'tenant-evil',
            payload: { title: 'Spoofed' },
          },
          {
            id: 'MUT-BAD-ENT',
            entity: 'unauthorized_root_table',
            actionType: 'DROP',
            tenantId: 'tenant-alpha',
            payload: {},
          },
        ],
      });

      assert.deepEqual(batch1.acknowledgedIds, ['MUT-1']);
      assert.equal(batch1.duplicateIds.length, 0);
      assert.equal(batch1.rejectedIds.length, 2);
      assert.equal(batch1.entityVersions['tenant-alpha::application::APP-001'], 1);

      // Ensure runtime file contains zero plaintext secrets
      const diskText = fs.readFileSync(runtimePath, 'utf8');
      assert.equal(diskText.includes('never-store'), false);

      // Simulate server restart by instantiating fresh reconciler from same file
      const r2 = new M2OfflineSyncReconciler({ persistToDisk: true, filePath: runtimePath });
      const batch2 = r2.reconcileBatch({
        deviceId: 'DEV-TEST-1',
        tenantId: 'tenant-alpha',
        mutations: [
          {
            id: 'MUT-1',
            entity: 'application',
            actionType: 'SAVE_CONFIG',
            entityKey: 'APP-001',
            baseVersion: 0,
            idempotencyKey: 'IDEMP-TEST-1',
            tenantId: 'tenant-alpha',
            payload: { title: 'V1' },
          },
          {
            id: 'MUT-STALE',
            entity: 'application',
            actionType: 'SAVE_CONFIG',
            entityKey: 'APP-001',
            baseVersion: 0,
            idempotencyKey: 'IDEMP-TEST-STALE',
            tenantId: 'tenant-alpha',
            payload: { title: 'Stale write' },
          },
        ],
      });

      assert.deepEqual(batch2.duplicateIds, ['MUT-1']);
      assert.deepEqual(batch2.acknowledgedIds, ['MUT-STALE']);
      assert.equal(batch2.conflicts.length, 1);
      assert.equal(batch2.conflicts[0].resolution, 'REMOTE_KEPT');
      assert.equal(batch2.entityVersions['tenant-alpha::application::APP-001'], 1);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  // 6. Client strictly waits for server acknowledgement & preserves unconfirmed items
  await check('Client removes only server-acknowledged/duplicate items and quarantines rejected items', async () => {
    const originalFetch = globalThis.fetch;
    try {
      offlineSyncService.setSimulateOffline(true);
      offlineSyncService.clearPendingQueue();

      const mAck = offlineSyncService.queueMutation('application', 'ACT_ACK', { id: '1' }, { idempotencyKey: 'K1' });
      const mDup = offlineSyncService.queueMutation('application', 'ACT_DUP', { id: '2' }, { idempotencyKey: 'K2' });
      const mKeep = offlineSyncService.queueMutation('application', 'ACT_KEEP', { id: '3' }, { idempotencyKey: 'K3' });
      const mRej = offlineSyncService.queueMutation('application', 'ACT_REJ', { id: '4' }, { idempotencyKey: 'K4' });

      globalThis.fetch = (async () =>
        new Response(
          JSON.stringify({
            success: true,
            checkpointId: 'CHK-MOCK',
            acknowledgedIds: [mAck.id],
            duplicateIds: [mDup.id],
            rejectedIds: [{ id: mRej.id, reason: 'Denied by policy' }],
            conflicts: [],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )) as typeof fetch;

      offlineSyncService.setSimulateOffline(false);
      const res = await offlineSyncService.syncPendingMutationsToServer();
      assert.equal(res.success, true);
      assert.equal(res.syncedCount, 2);

      const remainingIds = offlineSyncService.getState().pendingMutations.map((m) => m.id);
      assert.deepEqual(remainingIds, [mKeep.id]);
      assert.ok(offlineSyncService.getQuarantinedMutations().some((q) => q.id === mRej.id));

      offlineSyncService.clearPendingQueue();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  // 7. Battery-friendly engine lifecycle check — no blind 15s polling loop
  await check('Background engine uses event-driven lifecycle listeners instead of blind polling', () => {
    const svcSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/services/m2OfflineSyncService.ts'), 'utf8');
    assert.equal(svcSrc.includes('setInterval('), false);
    assert.ok(svcSrc.includes("addEventListener('online'"));
    assert.ok(svcSrc.includes("addEventListener('visibilitychange'"));
    assert.ok(svcSrc.includes("addEventListener('pagehide'"));
    assert.ok(svcSrc.includes('saveData'));
  });

  offlineSyncService.destroy();
  console.log(`ALL ${passed} INVISIBLE OFFLINE-FIRST ENGINE TESTS PASSED.`);
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
