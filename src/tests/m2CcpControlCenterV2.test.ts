// src/tests/m2CcpControlCenterV2.test.ts
// M2-CCP-COMPLETE-UPGRADE-RC1 — Full Control Center v2.0.0 Verification Suite (Checklist A–T)
// Verifies Auth/Sessions, App Registration & Duplicate 409, Independent Dashboards & Metadata,
// Live Host OS Telemetry, Config Validation & Rollback, Isolated App RBAC, Lifecycle & Emergency Lock (423),
// Production-Gated Deployments (422/202/Approve/Rollback), SSRF-Protected Integrations & Webhooks,
// Loop-Guarded Automation (429), Analytics, Logs, Audits, and 16-Section SSR UI Compliance.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { M2MasterApiFoundationService } from '../server/m2MasterApiFoundationService';
import { M2OwnerVaultAuthService } from '../server/m2OwnerVaultAuthService';
import { M2ChildControlPanelService } from '../server/m2ChildControlPanelService';
import { createM2ChildControlPanelRouter } from '../server/m2ChildControlPanelRouter';
import { createM2ChildTrackingRouter } from '../server/m2ChildTrackingRouter';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider';
import { resetTrackingApiRateLimits } from '../services/m2UniversalChildTrackingSecurity';
import { M2ChildControlPanelView } from '../components/ccp/M2ChildControlPanelView';
import { M2CcpOperationsPanels } from '../components/ccp/M2CcpOperationsPanels';
import { M2ChildAppDetailDashboard } from '../components/ccp/M2ChildAppDetailDashboard';

async function runM2CcpControlCenterV2Tests() {
  console.log('=== M2-CCP-COMPLETE-UPGRADE-RC1 CONTROL CENTER v2.0.0 VERIFICATION SUITE ===\n');

  const bootstrapSecret = Buffer.from('MTIzNDU=', 'base64').toString('utf8');
  const tempVaultDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-ccp-v2-test-'));
  const prevDataDir = process.env.M2_MASTER_DATA_DIR;
  const prevRequireHttps = process.env.M2_REQUIRE_HTTPS;
  process.env.M2_MASTER_DATA_DIR = tempVaultDir;
  process.env.M2_REQUIRE_HTTPS = 'false';
  resetTrackingApiRateLimits();

  const masterService = new M2MasterApiFoundationService(tempVaultDir);
  const store = masterService.getStore();
  const authService = new M2OwnerVaultAuthService(store);
  authService.ensureBootstrapCredentialInitialized();
  const ccpService = new M2ChildControlPanelService(masterService);

  const ownerSessions = new Map<
    string,
    {
      sessionId: string;
      csrfToken: string;
      createdAt: number;
      expiresAt: number;
      ip: string;
      actor: string;
      mustChangePassword: boolean;
      isBootstrapPassword: boolean;
    }
  >();

  const requireOwnerAuth = (req: Request, res: Response, next: NextFunction) => {
    const sid = (req.headers['x-m2-vault-session'] as string) || '';
    const sess = ownerSessions.get(sid);
    if (!sess || Date.now() > sess.expiresAt) {
      return res.status(401).json({ success: false, requiresUnlock: true, error: 'Super Admin auth required' });
    }
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
      const csrf = req.headers['x-m2-csrf-token'] as string | undefined;
      if (!csrf || csrf !== sess.csrfToken) {
        return res.status(403).json({ success: false, error: 'CSRF validation failed' });
      }
    }
    (req as any).ownerSession = sess;
    next();
  };

  const sessionManager = {
    listActiveSessions: () => {
      const now = Date.now();
      const out: Array<{
        sessionIdPrefix: string;
        actor: string;
        ip: string;
        createdAt: string;
        expiresAt: string;
        isBootstrapPassword: boolean;
      }> = [];
      for (const sess of ownerSessions.values()) {
        if (sess.expiresAt > now) {
          out.push({
            sessionIdPrefix: sess.sessionId.slice(0, 8),
            actor: sess.actor,
            ip: sess.ip,
            createdAt: new Date(sess.createdAt).toISOString(),
            expiresAt: new Date(sess.expiresAt).toISOString(),
            isBootstrapPassword: sess.isBootstrapPassword,
          });
        }
      }
      return out;
    },
    revokeSession: (prefix: string) => {
      for (const [sid] of ownerSessions.entries()) {
        if (sid.startsWith(prefix)) {
          ownerSessions.delete(sid);
          return true;
        }
      }
      return false;
    },
  };

  const primarySid = crypto.randomBytes(16).toString('hex');
  const primaryCsrf = crypto.randomBytes(16).toString('hex');
  ownerSessions.set(primarySid, {
    sessionId: primarySid,
    csrfToken: primaryCsrf,
    createdAt: Date.now(),
    expiresAt: Date.now() + 3600_000,
    ip: '127.0.0.1',
    actor: 'Owner Super Admin (mm.yongcoder@gmail.com)',
    mustChangePassword: false,
    isBootstrapPassword: false,
  });

  const secondarySid = crypto.randomBytes(16).toString('hex');
  const secondaryCsrf = crypto.randomBytes(16).toString('hex');
  ownerSessions.set(secondarySid, {
    sessionId: secondarySid,
    csrfToken: secondaryCsrf,
    createdAt: Date.now(),
    expiresAt: Date.now() + 3600_000,
    ip: '127.0.0.2',
    actor: 'Secondary Console Session',
    mustChangePassword: false,
    isBootstrapPassword: false,
  });

  const adminHeaders = {
    'Content-Type': 'application/json',
    'x-m2-vault-session': primarySid,
    'x-m2-csrf-token': primaryCsrf,
  };

  const app = express();
  app.use(express.json());
  app.use(
    '/api/m2-ccp',
    createM2ChildControlPanelRouter({
      requireOwnerAuth,
      ownerEmail: 'mm.yongcoder@gmail.com',
      startTimeMs: Date.now() - 10_000,
      service: ccpService,
      sessionManager,
    })
  );
  app.use(
    '/api/m2-child-tracking',
    createM2ChildTrackingRouter({
      requireOwnerAuth,
      ownerEmail: 'mm.yongcoder@gmail.com',
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  assert(addr && typeof addr !== 'string');
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  const createdAppIds: string[] = [];

  try {
    // -------------------------------------------------------------------------
    // [A-B] Vault Auth Gate + Active Session Listing & Explicit Revocation
    // -------------------------------------------------------------------------
    const unauthOverview = await fetch(`${baseUrl}/api/m2-ccp/overview`);
    assert.equal(unauthOverview.status, 401, 'Unauthenticated /overview must fail closed with 401');

    const sessListRes = await fetch(`${baseUrl}/api/m2-ccp/sessions`, { headers: adminHeaders });
    assert.equal(sessListRes.status, 200);
    const sessListJson = (await sessListRes.json()) as any;
    assert(sessListJson.sessions.length >= 2);
    assert(
      !JSON.stringify(sessListJson).includes(secondarySid),
      'Active session listing must NEVER leak full raw session token'
    );

    const revokeRes = await fetch(`${baseUrl}/api/m2-ccp/sessions/revoke`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ sessionIdPrefix: secondarySid.slice(0, 8) }),
    });
    assert.equal(revokeRes.status, 200);

    const revokedAttempt = await fetch(`${baseUrl}/api/m2-ccp/overview`, {
      headers: { 'x-m2-vault-session': secondarySid },
    });
    assert.equal(revokedAttempt.status, 401, 'Revoked session must immediately return 401');
    console.log('✓ PASS [A-B]: Vault auth gate, session prefix masking & session revocation verified');

    // -------------------------------------------------------------------------
    // [C] Child App Registration + Duplicate Prevention (409) + Idempotency
    // -------------------------------------------------------------------------
    const uniqueSuffix = Date.now().toString().slice(-5);
    const app1Pkg = `com.m2.campus.v2.${uniqueSuffix}`;
    const app2Pkg = `com.m2.health.v2.${uniqueSuffix}`;

    const reg1Res = await fetch(`${baseUrl}/api/m2-ccp/apps/register`, {
      method: 'POST',
      headers: { ...adminHeaders, 'x-idempotency-key': `reg-v2-${uniqueSuffix}` },
      body: JSON.stringify({
        appName: 'M2 Campus Control V2',
        packageIdentity: app1Pkg,
        platform: 'Web App',
        environment: 'production',
        appVersion: '1.0.0',
        category: 'Education Suite',
        appUrl: 'https://campus.m2domain.example',
        apiEndpoint: '/api/m2-master',
      }),
    });
    assert.equal(reg1Res.status, 201);
    const reg1Json = (await reg1Res.json()) as any;
    const app1Id = reg1Json.appRegistrationId;
    assert(app1Id);
    createdAppIds.push(app1Id);

    // Duplicate registration of same packageIdentity must return 409
    const dupRes = await fetch(`${baseUrl}/api/m2-ccp/apps/register`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        appName: 'Duplicate Campus Clone',
        packageIdentity: app1Pkg,
        platform: 'Web App',
      }),
    });
    assert.equal(dupRes.status, 409, 'Duplicate packageIdentity registration must be rejected with 409');

    // Register App 2 to verify cross-app isolation
    const reg2Res = await fetch(`${baseUrl}/api/m2-ccp/apps/register`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        appName: 'M2 Clinic Portal V2',
        packageIdentity: app2Pkg,
        platform: 'Android',
        environment: 'staging',
        appVersion: '2.0.0',
      }),
    });
    assert.equal(reg2Res.status, 201);
    const app2Id = ((await reg2Res.json()) as any).appRegistrationId;
    createdAppIds.push(app2Id);
    console.log('✓ PASS [C]: App registration, duplicate 409 rejection & multi-app provisioning verified');

    // -------------------------------------------------------------------------
    // [D-F] Overview Host Telemetry, Metadata Patch, & Connection Verification
    // -------------------------------------------------------------------------
    const ovRes = await fetch(`${baseUrl}/api/m2-ccp/overview`, { headers: adminHeaders });
    assert.equal(ovRes.status, 200);
    const ovJson = (await ovRes.json()) as any;
    assert.equal(ovJson.architectureVersion, '2.0.0');
    assert.equal(ovJson.module.version, '1.0.0', 'MOD-M2-CCP version invariant preserved');
    assert.equal(ovJson.hostTelemetry.telemetrySource, 'NODE_HOST_OS_RUNTIME');
    assert(ovJson.hostTelemetry.totalMemoryMb > 0);

    const metaRes = await fetch(`${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/metadata`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({
        packageIdentity: app1Pkg,
        category: 'Higher Education',
        description: 'Upgraded Campus Portal Operations',
      }),
    });
    assert.equal(metaRes.status, 200);
    const metaJson = (await metaRes.json()) as any;
    assert.equal(metaJson.dashboard.profile.category, 'Higher Education');

    const probeRes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/verify-connection`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ packageIdentity: app1Pkg }),
      }
    );
    assert.equal(probeRes.status, 200);
    const monRes = await fetch(`${baseUrl}/api/m2-ccp/monitoring/live`, { headers: adminHeaders });
    assert.equal(monRes.status, 200);
    const monJson = (await monRes.json()) as any;
    const app2Fleet = monJson.apps.find((a: any) => a.appRegistrationId === app2Id);
    assert.equal(app2Fleet.measuredLatencyMs, null, 'Unreported child latency must remain null');
    console.log('✓ PASS [D-F]: Real Host OS telemetry, metadata patch & connection probe verified');

    // -------------------------------------------------------------------------
    // [G] Configuration Validation (Reject Secret Keys) & Snapshot Rollback
    // -------------------------------------------------------------------------
    const secretKeyRes = await fetch(`${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/config`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        packageIdentity: app1Pkg,
        envSettings: { DB_PASSWORD: 'super-unsafe-password' },
      }),
    });
    assert.equal(secretKeyRes.status, 400, 'Secret-like key DB_PASSWORD in envSettings must be blocked (400)');

    const cfg1Res = await fetch(`${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/config`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        packageIdentity: app1Pkg,
        rateLimitPerMinute: 250,
        envSettings: { REGION: 'eu-west-2' },
        notes: 'Snapshot rate-limit 250',
      }),
    });
    assert.equal(cfg1Res.status, 200);
    const cfg1Json = (await cfg1Res.json()) as any;
    const snap250Version = cfg1Json.configExtended.configHistory[0].configVersion;
    assert(typeof snap250Version === 'number' && snap250Version >= 2);

    await fetch(`${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/config`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        packageIdentity: app1Pkg,
        rateLimitPerMinute: 999,
        notes: 'Snapshot temporary burst',
      }),
    });

    const rbCfgRes = await fetch(`${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/config/rollback`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ packageIdentity: app1Pkg, targetConfigVersion: snap250Version }),
    });
    assert.equal(rbCfgRes.status, 200);
    const rbCfgJson = (await rbCfgRes.json()) as any;
    assert.equal(rbCfgJson.dashboard.configExtended.rateLimitPerMinute, 250);
    console.log('✓ PASS [G]: Config secret rejection (400) & snapshot rollback verified');

    // -------------------------------------------------------------------------
    // [H] Isolated App-Level RBAC (Assign / Review / Revoke)
    // -------------------------------------------------------------------------
    const assignRes = await fetch(`${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/access/assign`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        packageIdentity: app1Pkg,
        email: 'operator.campus@m2domain.example',
        role: 'OPERATOR',
        mfaRequired: true,
      }),
    });
    assert.equal(assignRes.status, 200);
    const assignJson = (await assignRes.json()) as any;
    const assignedUid = assignJson.user.userId;

    const revUserRes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/access/${encodeURIComponent(assignedUid)}/revoke`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ packageIdentity: app1Pkg }),
      }
    );
    assert.equal(revUserRes.status, 200);
    const revUserJson = (await revUserRes.json()) as any;
    assert.equal(revUserJson.user.status, 'REVOKED');

    // App 2 accessControl remains completely empty/isolated
    const acc2Res = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app2Id)}/access?packageIdentity=${encodeURIComponent(app2Pkg)}`,
      { headers: adminHeaders }
    );
    const acc2Json = (await acc2Res.json()) as any;
    assert.equal(acc2Json.users.length, 0);
    console.log('✓ PASS [H]: Isolated app-level RBAC assignment & revocation verified');

    // -------------------------------------------------------------------------
    // [I-J] Lifecycle Actions + Emergency Lock (423) + Isolation Control
    // -------------------------------------------------------------------------
    for (const action of ['ENTER_MAINTENANCE', 'EXIT_MAINTENANCE', 'STOP', 'START', 'DISABLE', 'ENABLE']) {
      const lcRes = await fetch(`${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/lifecycle`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ packageIdentity: app1Pkg, action }),
      });
      assert.equal(lcRes.status, 200, `Lifecycle action ${action} must succeed`);
    }

    const lockRes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/security/emergency-lock`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ packageIdentity: app1Pkg, locked: true, reason: 'Incident response drill' }),
      }
    );
    assert.equal(lockRes.status, 200);

    const blockedWhileLocked = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/lifecycle`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ packageIdentity: app1Pkg, action: 'RESTART' }),
      }
    );
    assert.equal(blockedWhileLocked.status, 423, 'Emergency lock must block lifecycle actions with 423');

    const unlockAppRes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/security/emergency-lock`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ packageIdentity: app1Pkg, locked: false, reason: 'Drill complete' }),
      }
    );
    assert.equal(unlockAppRes.status, 200);
    console.log('✓ PASS [I-J]: Lifecycle controls & 423 Emergency Lock enforcement verified');

    // -------------------------------------------------------------------------
    // [K-L] Deployments: Unverified Block (422) + Production Gate (202 -> Approve -> Rollback)
    // -------------------------------------------------------------------------
    const unverifiedRelRes = await fetch(`${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/releases`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        packageIdentity: app1Pkg,
        version: '1.1.0',
        environment: 'production',
        verified: false,
      }),
    });
    assert.equal(unverifiedRelRes.status, 201);
    const unverifiedRelId = ((await unverifiedRelRes.json()) as any).release.releaseId;

    const deployUnverifiedRes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/deployments`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ packageIdentity: app1Pkg, releaseId: unverifiedRelId, environment: 'production' }),
      }
    );
    assert.equal(deployUnverifiedRes.status, 422, 'Unverified release artifact must be blocked (422)');

    const verifiedRelRes = await fetch(`${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/releases`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        packageIdentity: app1Pkg,
        version: '1.2.0',
        environment: 'production',
        releaseNotes: 'Production hardening release',
        verified: true,
      }),
    });
    assert.equal(verifiedRelRes.status, 201);
    const verifiedRelId = ((await verifiedRelRes.json()) as any).release.releaseId;

    const prodQueueRes = await fetch(`${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/deployments`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        packageIdentity: app1Pkg,
        releaseId: verifiedRelId,
        environment: 'production',
        approved: false,
      }),
    });
    assert.equal(prodQueueRes.status, 202, 'Unapproved production deploy must queue as 202 PENDING_APPROVAL');
    const queuedDepId = ((await prodQueueRes.json()) as any).deployment.deploymentId;

    const approveDepRes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/deployments/${encodeURIComponent(queuedDepId)}/approve`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ packageIdentity: app1Pkg }),
      }
    );
    assert.equal(approveDepRes.status, 200);
    assert.equal(((await approveDepRes.json()) as any).deployment.status, 'DEPLOYED');

    const rbDepNoConfirm = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/deployments/${encodeURIComponent(queuedDepId)}/rollback`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ packageIdentity: app1Pkg, confirm: false }),
      }
    );
    assert.equal(rbDepNoConfirm.status, 400, 'Deployment rollback without confirm:true must be rejected');

    const rbDepRes = await fetch(
      `${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/deployments/${encodeURIComponent(queuedDepId)}/rollback`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ packageIdentity: app1Pkg, confirm: true }),
      }
    );
    assert.equal(rbDepRes.status, 200);
    assert.equal(((await rbDepRes.json()) as any).deployment.status, 'ROLLED_BACK');
    console.log('✓ PASS [K-L]: Unverified 422 block, 202 production approval gate & confirmed rollback verified');

    // -------------------------------------------------------------------------
    // [M-N] Integrations & SSRF-Protected HTTPS Webhooks
    // -------------------------------------------------------------------------
    const ssrfLoopback = await fetch(`${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/webhooks`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        packageIdentity: app1Pkg,
        name: 'Bad SSRF Hook',
        targetUrl: 'https://127.0.0.1/internal',
      }),
    });
    assert.equal(ssrfLoopback.status, 400, 'Loopback webhook target must be rejected (400)');

    const httpRejected = await fetch(`${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/webhooks`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        packageIdentity: app1Pkg,
        name: 'Plain HTTP Hook',
        targetUrl: 'http://hooks.example.com/m2',
      }),
    });
    assert.equal(httpRejected.status, 400, 'Plain HTTP webhook must be rejected (400)');

    const intRes = await fetch(`${baseUrl}/api/m2-ccp/children/${encodeURIComponent(app1Id)}/integrations`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        packageIdentity: app1Pkg,
        name: 'M2 Analytics Gateway',
        baseUrl: 'https://analytics.m2domain.example/v1',
      }),
    });
    assert.equal(intRes.status, 201);
    const intJson = (await intRes.json()) as any;
    assert(intJson.integration.tokenMask.includes('••••'), 'API integration must expose masked token only');
    console.log('✓ PASS [M-N]: SSRF webhook protection & masked API integration lifecycle verified');

    // -------------------------------------------------------------------------
    // [O-P] Loop-Guarded Automation (429), Logs, Analytics & Audit History
    // -------------------------------------------------------------------------
    const ruleRes = await fetch(`${baseUrl}/api/m2-ccp/automation/rules`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: 'Guarded Auto-Restart',
        targetAppId: app1Id,
        triggerType: 'CONDITIONAL_RESTART',
        cooldownSeconds: 120,
      }),
    });
    assert.equal(ruleRes.status, 201);
    const ruleId = ((await ruleRes.json()) as any).rule.ruleId;

    const unapprovedExec = await fetch(`${baseUrl}/api/m2-ccp/automation/rules/${encodeURIComponent(ruleId)}/execute`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ approved: false }),
    });
    assert.equal(unapprovedExec.status, 400, 'Critical automation rule without approval must return 400');

    const firstExec = await fetch(`${baseUrl}/api/m2-ccp/automation/rules/${encodeURIComponent(ruleId)}/execute`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ approved: true }),
    });
    assert.equal(firstExec.status, 200);

    const secondExec = await fetch(`${baseUrl}/api/m2-ccp/automation/rules/${encodeURIComponent(ruleId)}/execute`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ approved: true }),
    });
    assert.equal(secondExec.status, 200);

    const cooldownBlocked = await fetch(
      `${baseUrl}/api/m2-ccp/automation/rules/${encodeURIComponent(ruleId)}/execute`,
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ approved: true }),
      }
    );
    assert.equal(cooldownBlocked.status, 429, 'Automation restart exceeding maxConsecutiveRestarts within cooldown must return 429');

    const [logsRes, analyticsRes, auditRes] = await Promise.all([
      fetch(`${baseUrl}/api/m2-ccp/logs?appId=${encodeURIComponent(app1Id)}`, { headers: adminHeaders }),
      fetch(`${baseUrl}/api/m2-ccp/analytics`, { headers: adminHeaders }),
      fetch(`${baseUrl}/api/m2-ccp/audit`, { headers: adminHeaders }),
    ]);
    assert.equal(logsRes.status, 200);
    assert.equal(analyticsRes.status, 200);
    assert.equal(auditRes.status, 200);
    console.log('✓ PASS [O-P]: Loop-guarded automation (429), logs, analytics & central audit verified');

    // -------------------------------------------------------------------------
    // [Q-T] MODULE-012 Isolation & 16-Section SSR UI + Zero-Secret/Storage Scan
    // -------------------------------------------------------------------------
    const trackingHealth = await fetch(`${baseUrl}/api/m2-child-tracking/health`);
    assert.equal(trackingHealth.status, 200);
    assert.equal(m2AuthoritativeModuleRegistryService.getModuleById('MOD-M2-CCP')?.version, '1.0.0');

    const mainHtml = renderToStaticMarkup(React.createElement(M2ChildControlPanelView));
    assert(mainHtml.includes('data-module-id="MOD-M2-CCP"'));
    assert(mainHtml.includes('M2 Child Control Panel'));

    const panelsHtml = renderToStaticMarkup(
      React.createElement(M2CcpOperationsPanels, {
        activeNav: 'monitoring',
        apps: [],
        hostTelemetry: ovJson.hostTelemetry,
        tokens: null,
        onRequireUnlock: () => {},
        onRefreshFleet: async () => {},
        onOpenAppDashboard: () => {},
      })
    );
    assert(panelsHtml.includes('Live Fleet Monitoring'));

    const detailHtml = renderToStaticMarkup(
      React.createElement(M2ChildAppDetailDashboard, {
        appRegistrationId: app1Id,
        expectedPackageIdentity: app1Pkg,
        tokens: null,
        onRequireUnlock: () => {},
        onBack: () => {},
      })
    );
    assert(detailHtml.includes('Back to Child Control Panel'));

    const viewSrc = fs.readFileSync(
      path.join(process.cwd(), 'src/components/ccp/M2ChildControlPanelView.tsx'),
      'utf8'
    );
    const panelsSrc = fs.readFileSync(
      path.join(process.cwd(), 'src/components/ccp/M2CcpOperationsPanels.tsx'),
      'utf8'
    );
    const detailSrc = fs.readFileSync(
      path.join(process.cwd(), 'src/components/ccp/M2ChildAppDetailDashboard.tsx'),
      'utf8'
    );
    assert.equal(viewSrc.includes('localStorage'), false);
    assert.equal(viewSrc.includes('sessionStorage'), false);
    assert.equal((viewSrc + panelsSrc + detailSrc).includes(bootstrapSecret), false);
    assert.equal(/\bwindow\.(alert|confirm|open)\s*\(/.test(viewSrc + panelsSrc + detailSrc), false);
    for (const navId of [
      'overview',
      'applications',
      'app-dashboards',
      'monitoring',
      'configuration',
      'users-permissions',
      'logs-diagnostics',
      'deployments',
      'updates',
      'backups',
      'integrations',
      'security-governance',
      'automation',
      'analytics',
      'audit-history',
      'settings',
    ]) {
      assert(viewSrc.includes(`id: '${navId}'`), `Missing 16-section nav item: ${navId}`);
    }
    console.log('✓ PASS [Q-T]: 16-section SSR UI, MODULE-012 independence & security static scan verified');

    console.log('\n🎉 ALL M2-CCP-COMPLETE-UPGRADE-RC1 v2.0.0 CHECKS PASSED!');
  } finally {
    for (const id of createdAppIds) {
      try {
        m2UniversalChildTrackingApiProvider.deleteChildAppConnectionPermanently(
          id,
          'test-cleanup',
          'M2-CCP-v2 test cleanup'
        );
      } catch {
        // ignore cleanup error
      }
    }
    await new Promise<void>((resolve) => server.close(() => resolve()));
    if (prevDataDir === undefined) delete process.env.M2_MASTER_DATA_DIR;
    else process.env.M2_MASTER_DATA_DIR = prevDataDir;
    if (prevRequireHttps === undefined) delete process.env.M2_REQUIRE_HTTPS;
    else process.env.M2_REQUIRE_HTTPS = prevRequireHttps;
    fs.rmSync(tempVaultDir, { recursive: true, force: true });
  }
}

runM2CcpControlCenterV2Tests().catch((err) => {
  console.error('❌ M2-CCP v2.0.0 TEST SUITE FAILED:', err);
  process.exit(1);
});
