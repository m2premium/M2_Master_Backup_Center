// src/tests/m2UnifiedEcosystemSync.test.ts
// End-to-end verification of the M2 Unified Tracking Ecosystem Integration:
// 1. Zero-Report Initial State (separating legacy seeded records without deleting them)
// 2. Real-time synchronized updates across all 5 modules (Dashboard, Control Panel, Child Tracker, Global Comm, Satellite)
// 3. Idempotent event bus (duplicate eventId protection & monotonic revision)
// 4. Pairing, heartbeat, deployment recovery, disconnect, reconnect, GPS permission states
// 5. Durable storage for hashed sessions & consumed challenges across simulated server restart
// 6. HTTP /ecosystem/state returns zero secrets & accurate persistence stats

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import {
  isAppVisibleInTrackingEnvironment,
  m2UniversalChildTrackingApiProvider,
  TRACKING_DEV_SEED_APP_IDS,
  TRACKING_EXCLUDED_MOCK_APP_IDS,
} from '../services/m2UniversalChildTrackingApiProvider';
import {
  buildUnifiedEcosystemSnapshot,
  m2TrackingEcosystemEventBus,
} from '../services/m2TrackingEcosystemSync';
import { M2FatherTrackerAccessService } from '../server/m2FatherTrackerAccessService';
import { createM2ChildTrackingRouter } from '../server/m2ChildTrackingRouter';

const REQUIRED_OWNER = 'M2master';
const REQUIRED_ORG = 'M2 Master Software and Digital Solutions';

async function runTests() {
  let passed = 0;
  const check = (name: string, fn: () => void) => {
    fn();
    passed += 1;
    console.log(`PASS [${passed}]: ${name}`);
  };
  const checkAsync = async (name: string, fn: () => Promise<void>) => {
    await fn();
    passed += 1;
    console.log(`PASS [${passed}]: ${name}`);
  };

  // Snapshot initial merged card count so tests leave legacy records completely untouched
  const initialLegacyCount = m2UniversalChildTrackingApiProvider.listChildAppsMonitoringCards({}).apps.length;
  let registeredAppId: string | undefined;

  try {
    // 1. Zero-Report Initial State
    check('Zero-report initial state separates legacy records and shows 0 confirmed apps', () => {
      const snap = m2UniversalChildTrackingApiProvider.getEcosystemSnapshot({
        googleMapsConfigured: false,
        durablePersistenceEnabled: true,
      });
      assert.equal(snap.registeredApps, 0);
      assert.equal(snap.onlineApps, 0);
      assert.equal(snap.offlineApps, 0);
      assert.equal(snap.healthyApps, 0);
      assert.equal(snap.availableGpsLocations, 0);
      assert.equal(snap.pendingPairings, 0);
      assert.equal(snap.liveChildAppVerified, false);
      assert.equal(snap.statusHeadline, 'AWAITING FIRST CHILD APP REGISTRATION');
      assert.equal(snap.legacyReferenceRecordsCount, initialLegacyCount);
      assert.equal(snap.googleMapsConfigured, false);
      assert.equal(snap.modules.length, 5);
      const ids = snap.modules.map((m) => m.moduleId).sort();
      assert.deepEqual(ids, [
        'CHILD_TRACKER',
        'CONTROL_PANEL',
        'DASHBOARD',
        'GLOBAL_COMMUNICATION',
        'SATELLITE',
      ]);
      assert.equal(
        snap.modules.find((m) => m.moduleId === 'SATELLITE')?.statusSummary,
        'Map not configured • 0 live GPS'
      );
      // Dev mode must expose ONLY the 1 canonical test seed app (M2-CA-1001)
      const visibleIds = m2UniversalChildTrackingApiProvider
        .listChildAppsMonitoringCards({})
        .apps.map((a) => a.identity.appRegistrationId)
        .sort();
      assert.deepEqual(visibleIds, ['M2-CA-1001']);
      // Production/deployed mode must hide ALL seeded/mock apps while keeping real ones
      for (const mockId of [...TRACKING_EXCLUDED_MOCK_APP_IDS, ...TRACKING_DEV_SEED_APP_IDS]) {
        assert.equal(isAppVisibleInTrackingEnvironment(mockId, true), false);
      }
      assert.equal(isAppVisibleInTrackingEnvironment('M2-CA-REAL-0001', true), true);
    });

    // 2. Idempotent event bus deduplication
    check('Event bus enforces idempotent duplicate-event protection & monotonic revision', () => {
      const fixedId = `M2-EVT-DEDUP-${Date.now()}`;
      const revBefore = m2TrackingEcosystemEventBus.getRevision();
      const first = m2TrackingEcosystemEventBus.publish({
        eventId: fixedId,
        type: 'APP_UPDATED',
        sourceModule: 'DASHBOARD',
        summary: 'Idempotency probe',
      });
      assert.equal(first.accepted, true);
      assert.equal(first.duplicate, false);
      assert.equal(first.revision, revBefore + 1);

      const second = m2TrackingEcosystemEventBus.publish({
        eventId: fixedId,
        type: 'APP_UPDATED',
        sourceModule: 'DASHBOARD',
        summary: 'Idempotency duplicate probe',
      });
      assert.equal(second.accepted, false);
      assert.equal(second.duplicate, true);
      assert.equal(second.revision, first.revision);
    });

    // 3. First valid Child App registration updates all 5 modules synchronously
    let oneTimeToken = '';
    const pkgId = `com.m2master.sync.testapp.${Date.now()}`;
    check('Valid trusted Child App registration updates all 5 modules and emits APP_REGISTERED', () => {
      const revBefore = m2TrackingEcosystemEventBus.getRevision();
      const regRes = m2UniversalChildTrackingApiProvider.registerAppCentral(
        {
          appName: 'M2 Unified Sync Probe App',
          packageId: pkgId,
          platform: 'Android',
          category: 'Education',
          environment: 'production',
          owner: REQUIRED_OWNER,
          organizationName: REQUIRED_ORG,
          heartbeatIntervalSeconds: 30,
          globalCommProtocol: 'HTTPS_REST',
          globalCommCapabilities: ['heartbeat', 'telemetry'],
          productUrl: null,
        },
        'JSON_IMPORT',
        {
          actor: 'test-runner',
          apiBaseEndpoint: 'https://m2-master.example/api/m2-child-tracking',
          strictOwnerOrgValidation: true,
          trustedSourceVerified: true,
          trustedSourceMethod: 'CHALLENGE_HMAC',
        }
      );

      assert.equal(regRes.success, true);
      assert.ok(regRes.app?.appRegistrationId);
      assert.ok(regRes.connector?.oneTimeAccessToken);
      registeredAppId = regRes.app!.appRegistrationId;
      oneTimeToken = regRes.connector!.oneTimeAccessToken;

      assert.ok(m2TrackingEcosystemEventBus.getRevision() > revBefore);
      assert.equal(m2TrackingEcosystemEventBus.getLastEvent()?.type, 'APP_REGISTERED');

      const snap = m2UniversalChildTrackingApiProvider.getEcosystemSnapshot({
        googleMapsConfigured: false,
        durablePersistenceEnabled: true,
      });
      assert.equal(snap.registeredApps, 1);
      assert.equal(snap.pendingPairings, 1);
      assert.equal(snap.awaitingDeploymentApps, 1);
      assert.equal(snap.availableGpsLocations, 0);
      assert.equal(snap.liveChildAppVerified, false);
      assert.equal(snap.statusHeadline, 'LIVE TELEMETRY PENDING');
      assert.ok(snap.modules.every((m) => m.synchronized && m.revision === snap.revision));
    });

    // 4. Pairing & Heartbeat lifecycle
    check('Pairing consumes one-time token, clears pending pairing, and updates ecosystem state', () => {
      assert.ok(registeredAppId);
      const pairRes = m2UniversalChildTrackingApiProvider.pairChildAppWithConnectorToken({
        appId: registeredAppId!,
        packageId: pkgId,
        oneTimeAccessToken: oneTimeToken,
        deviceId: 'DEV-SYNC-TEST-01',
      });
      assert.equal(pairRes.success, true);
      assert.equal(m2TrackingEcosystemEventBus.getLastEvent()?.type, 'APP_PAIRING_COMPLETED');

      const hbRes = m2UniversalChildTrackingApiProvider.recordChildAppHeartbeat(registeredAppId!, {
        latencyMs: 14,
        networkType: '5G',
      });
      assert.equal(hbRes.success, true);
      assert.equal(m2TrackingEcosystemEventBus.getLastEvent()?.type, 'HEARTBEAT_CONFIRMED');

      const snap = m2UniversalChildTrackingApiProvider.getEcosystemSnapshot({
        googleMapsConfigured: false,
      });
      assert.equal(snap.registeredApps, 1);
      assert.equal(snap.onlineApps, 1);
      assert.equal(snap.healthyApps, 1);
      assert.equal(snap.pendingPairings, 0);
      // Still no GPS fix yet, so liveChildAppVerified MUST stay false
      assert.equal(snap.availableGpsLocations, 0);
      assert.equal(snap.liveChildAppVerified, false);
    });

    // 5. Deployment recovery preserves ID and emits DEPLOYMENT_UPDATED
    check('Deployment configuration recovery clears awaitingDeployment without duplicating app', () => {
      assert.ok(registeredAppId);
      const recRes = m2UniversalChildTrackingApiProvider.recoverOrUpdateExistingRegistration(
        registeredAppId!,
        {
          productionUrl: 'https://child-sync.example.com',
          apiEndpoint: 'https://child-sync.example.com/api',
        },
        'test-runner'
      );
      assert.equal(recRes.success, true);
      assert.equal(m2TrackingEcosystemEventBus.getLastEvent()?.type, 'DEPLOYMENT_UPDATED');

      const snap = m2UniversalChildTrackingApiProvider.getEcosystemSnapshot({
        googleMapsConfigured: false,
      });
      assert.equal(snap.registeredApps, 1);
      assert.equal(snap.awaitingDeploymentApps, 0);
    });

    // 6. Disconnect & Reconnect lifecycle
    check('Disconnect & reconnect emit CONNECTION_LOST and CONNECTION_RESTORED and sync counts', () => {
      assert.ok(registeredAppId);
      const disc = m2UniversalChildTrackingApiProvider.disconnectChildApp(
        registeredAppId!,
        'Test network drop',
        'test-runner'
      );
      assert.equal(disc.success, true);
      assert.equal(m2TrackingEcosystemEventBus.getLastEvent()?.type, 'CONNECTION_LOST');

      let snap = m2UniversalChildTrackingApiProvider.getEcosystemSnapshot({
        googleMapsConfigured: false,
      });
      assert.equal(snap.onlineApps, 0);
      assert.equal(snap.offlineApps, 1);

      const rec = m2UniversalChildTrackingApiProvider.reconnectChildAppWithHandshake(
        registeredAppId!,
        {
          endpointUrl: 'https://child-sync.example.com/api',
          apiIdentifier: `M2-API-${registeredAppId!}`,
          apiVersion: '2.0.0-M2FT',
          actorEmail: 'test-runner',
        }
      );
      assert.equal(rec.success, true);
      assert.equal(m2TrackingEcosystemEventBus.getLastEvent()?.type, 'CONNECTION_RESTORED');

      snap = m2UniversalChildTrackingApiProvider.getEcosystemSnapshot({
        googleMapsConfigured: false,
      });
      assert.equal(snap.onlineApps, 1);
      assert.equal(snap.offlineApps, 0);
    });

    // 7. Permission denied hides coordinates & blocks liveChildAppVerified
    check('GPS permission denied suppresses coordinates and keeps liveChildAppVerified false', () => {
      const snap = buildUnifiedEcosystemSnapshot({
        allCards: [
          {
            identity: {
              appRegistrationId: 'M2-CA-SYNTH-DENIED',
              appName: 'Denied App',
              packageIdentity: 'com.m2.denied',
              platform: 'Android',
              status: 'ACTIVE',
              connectionStatus: 'CONNECTED',
              trustedSourceVerified: true,
              trustedSourceMethod: 'CHALLENGE_HMAC',
            },
            heartbeat: {
              monitorState: 'ONLINE',
              heartbeatHealth: 'HEALTHY',
              lastHeartbeatAt: new Date().toISOString(),
              lastOnlineAt: new Date().toISOString(),
            },
            apiConnector: { status: 'PAIRED', pairedAt: new Date().toISOString() },
            apiInfo: { registeredEndpoint: 'https://example.com/api' },
            location: {
              locationStatus: 'PERMISSION REVOKED',
              osLocationPermission: 'denied',
              latitude: 12.0,
              longitude: 8.5,
              accuracyMeters: 5,
              capturedAt: new Date().toISOString(),
            },
            satellite: { status: 'CONFIGURED' },
          },
        ],
        googleMapsConfigured: true,
        durablePersistenceEnabled: true,
      });
      assert.equal(snap.permissionDeniedApps, 1);
      assert.equal(snap.availableGpsLocations, 0);
      assert.equal(snap.liveChildAppVerified, false);
      assert.equal(snap.apps[0].latitude, null);
      assert.equal(snap.apps[0].longitude, null);
    });

    // 8. Durable persistence across simulated server restart (TEMP files only!)
    check('Hashed sessions and consumed challenges survive simulated server restart with zero plaintext tokens on disk', () => {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-sync-test-'));
      const credFile = path.join(tmpDir, 'access.json');
      const runtimeFile = path.join(tmpDir, 'runtime.json');
      const testPass = `Tmp-${crypto.randomBytes(8).toString('hex')}`;
      try {
        const svcA = new M2FatherTrackerAccessService({
          credentialFilePath: credFile,
          runtimeFilePath: runtimeFile,
          persistToDisk: true,
        });
        const setup = svcA.claimInitialPassword(testPass, 'test-ip');
        assert.equal(setup.success, true);

        const unlock = svcA.unlock(testPass, 'test-ip');
        assert.equal(unlock.success, true);
        assert.ok(unlock.sessionToken);
        const rawSessionToken = unlock.sessionToken!;

        const payload = JSON.stringify({ test: 'manifest' });
        const digestHex = crypto.createHash('sha256').update(payload, 'utf8').digest('hex');
        const ch = svcA.issueRegistrationChallenge('com.m2.restart.test');
        const sig = svcA.computeChallengeSignature(ch.challengeId, ch.nonce, digestHex);
        const consumeFirst = svcA.verifyAndConsumeChallenge({
          challengeId: ch.challengeId,
          nonce: ch.nonce,
          signatureHex: sig,
          rawPayloadString: payload,
        });
        assert.equal(consumeFirst.valid, true);

        // Verify raw token is NOT stored in plaintext on disk
        const runtimeRaw = fs.readFileSync(runtimeFile, 'utf8');
        assert.equal(runtimeRaw.includes(rawSessionToken), false);
        assert.ok(runtimeRaw.includes('tokenHash'));

        // Simulate server restart by constructing brand-new instance from same temp files
        const svcB = new M2FatherTrackerAccessService({
          credentialFilePath: credFile,
          runtimeFilePath: runtimeFile,
          persistToDisk: true,
        });
        const stats = svcB.getPersistenceStats();
        assert.equal(stats.durablePersistenceEnabled, true);
        assert.ok(stats.activeSessionsCount >= 1);

        const verified = svcB.verifySession(rawSessionToken, true);
        assert.ok(verified, 'Session must remain valid after simulated restart');

        const replayCheck = svcB.verifyAndConsumeChallenge({
          challengeId: ch.challengeId,
          nonce: ch.nonce,
          signatureHex: sig,
          rawPayloadString: payload,
        });
        assert.equal(replayCheck.valid, false, 'Consumed challenge must block replay after restart');
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    });

    // 9. HTTP /ecosystem/state exposes zero secrets
    await checkAsync('HTTP GET /ecosystem/state returns unified state with zero secrets', async () => {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-http-sync-'));
      const svc = new M2FatherTrackerAccessService({
        credentialFilePath: path.join(tmpDir, 'access.json'),
        runtimeFilePath: path.join(tmpDir, 'runtime.json'),
        persistToDisk: false,
      });
      const app = express();
      app.use(express.json());
      app.use(
        '/api/m2-child-tracking',
        createM2ChildTrackingRouter({
          requireOwnerAuth: (_req, _res, next) => next(),
          ownerEmail: 'test-owner@example.com',
          accessService: svc,
        })
      );
      const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
        const s = app.listen(0, '127.0.0.1', () => resolve(s));
      });
      try {
        const addr = server.address() as { port: number };
        const res = await fetch(`http://127.0.0.1:${addr.port}/api/m2-child-tracking/ecosystem/state`);
        assert.equal(res.status, 200);
        const rawText = await res.text();
        assert.equal(rawText.includes('passwordHash'), false);
        assert.equal(rawText.includes('oneTimeAccessToken'), false);
        assert.equal(rawText.includes('tokenHash'), false);
        const json = JSON.parse(rawText);
        assert.equal(json.success, true);
        assert.equal(json.snapshot.authorityModule, 'DASHBOARD');
        assert.equal(json.snapshot.modules.length, 5);
        assert.equal(json.persistence.durablePersistenceEnabled, false);
      } finally {
        await new Promise<void>((resolve) => server.close(() => resolve()));
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    });
  } finally {
    // Clean up only the synthetic test registration we created in-memory
    if (registeredAppId) {
      m2UniversalChildTrackingApiProvider.deleteChildAppConnectionPermanently(
        registeredAppId,
        'test-runner',
        'Cleanup synthetic sync test app'
      );
    }
  }

  console.log(`\nALL ${passed} UNIFIED ECOSYSTEM SYNC TESTS PASSED.`);
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
