// src/server/m2MasterApiRouter.ts
// CMD-M2-MASTER-API-001 — Authoritative Backend API Router (/api/m2-master/*)
// Provides permanent authenticated backend endpoints for M2 Schools and future M2 Child Apps,
// enforcing Super Admin M2-API Generator controls, strict CORS, HTTPS readiness, rate limiting,
// replay-attack protection, scope & cross-app isolation, credential rotation & revocation,
// and redacted security telemetry without logging or returning raw permanent secrets.

import express, { Request, Response, NextFunction } from 'express';
import {
  checkTrackingApiRateLimit,
} from '../services/m2UniversalChildTrackingSecurity.js';
import {
  inspectM2MasterEnvironment,
  isOriginAllowedByCors,
} from './m2MasterApiConfig.js';
import {
  M2MasterApiFoundationService,
  m2MasterApiFoundationService,
} from './m2MasterApiFoundationService.js';
import { ALLOWED_MASTER_SCOPES } from './m2MasterPersistentStore.js';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService.js';
import {
  AGEE_WORKER_SERVICE_ACCOUNT,
  CriticalProtectedOperation,
  M2AutonomousGovernanceEngine,
  m2AutonomousGovernanceEngine,
} from './m2AutonomousGovernanceEngine.js';
import {
  M2CrashAlphaRecoveryEngine,
  m2CrashAlphaRecoveryEngine,
} from './m2CrashAlphaRecoveryEngine.js';

export interface M2MasterApiRouterDeps {
  requireOwnerAuth: (req: Request, res: Response, next: NextFunction) => void;
  ownerEmail: string;
  startTimeMs: number;
  service?: M2MasterApiFoundationService;
  ageeEngine?: M2AutonomousGovernanceEngine;
  crashAlphaEngine?: M2CrashAlphaRecoveryEngine;
}

function extractBearerToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    return token.length > 0 ? token : undefined;
  }
  return undefined;
}

function extractReplayHeaders(req: Request): {
  timestamp?: string | number;
  nonce?: string;
} {
  const rawTs = req.headers['x-m2-timestamp'];
  const rawNonce = req.headers['x-m2-nonce'];
  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;

  const timestamp =
    typeof rawTs === 'string' && rawTs.trim()
      ? rawTs.trim()
      : typeof body.timestamp === 'string' || typeof body.timestamp === 'number'
      ? body.timestamp
      : undefined;

  const nonce =
    typeof rawNonce === 'string' && rawNonce.trim()
      ? rawNonce.trim()
      : typeof body.nonce === 'string'
      ? body.nonce.trim()
      : undefined;

  return { timestamp, nonce };
}

function hasOwnerSessionCredential(req: Request): boolean {
  if (typeof req.headers['x-m2-vault-session'] === 'string' && req.headers['x-m2-vault-session'].trim()) {
    return true;
  }
  const cookieHeader = req.headers.cookie;
  if (typeof cookieHeader === 'string' && /(?:^|;\s*)m2_vault_session=/.test(cookieHeader)) {
    return true;
  }
  return false;
}

export function createM2MasterApiRouter(deps: M2MasterApiRouterDeps): express.Router {
  const router = express.Router();
  const service = deps.service || m2MasterApiFoundationService;
  const ageeEngine = deps.ageeEngine || m2AutonomousGovernanceEngine;
  const crashAlphaEngine = deps.crashAlphaEngine || m2CrashAlphaRecoveryEngine;
  const { requireOwnerAuth, ownerEmail, startTimeMs } = deps;

  // 1. Strict CORS Allowlist + Security Headers + Optional HTTPS Enforcement
  router.use((req: Request, res: Response, next: NextFunction) => {
    const env = inspectM2MasterEnvironment();
    res.setHeader('Vary', 'Origin');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    const forwardedProto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
    const isHttps = req.secure || forwardedProto === 'https';
    if (isHttps) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    const origin = typeof req.headers.origin === 'string' ? req.headers.origin : undefined;
    if (origin) {
      const allowed = isOriginAllowedByCors(
        origin,
        req.get('host'),
        env.allowedCorsOrigins,
        env.nodeEnv
      );
      if (!allowed) {
        service.getStore().appendAudit({
          eventType: 'CORS_ORIGIN_REJECTED',
          actor: origin,
          outcome: 'DENIED',
          details: `Blocked disallowed CORS origin on ${req.method} ${req.path}.`,
        });
        return res.status(403).json({
          success: false,
          reasonCode: 'CORS_ORIGIN_DENIED',
          error: 'Origin is not permitted by M2 Master CORS allowlist.',
        });
      }
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type,Authorization,X-M2-Timestamp,X-M2-Nonce,X-M2-Vault-Session,X-M2-Csrf-Token,X-M2-Child-App-Id'
      );
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Max-Age', '600');
    }

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }

    // Enforce HTTPS when M2_REQUIRE_HTTPS=true (allow internal VPC/loopback /health probe without x-forwarded-proto)
    const isInternalHealthProbe =
      req.path === '/health' && forwardedProto !== 'http' && !origin;
    if (env.requireHttps && !isHttps && !isInternalHealthProbe) {
      return res.status(426).json({
        success: false,
        reasonCode: 'HTTPS_REQUIRED',
        error: 'HTTPS/TLS is required to call authoritative M2 Master API endpoints.',
      });
    }

    next();
  });

  // 2. Sliding-Window Rate Limiting
  router.use((req: Request, res: Response, next: NextFunction) => {
    const env = inspectM2MasterEnvironment();
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const rateSubject =
      (typeof req.headers['x-m2-rate-key'] === 'string' && req.headers['x-m2-rate-key'].trim()) ||
      (typeof req.headers['x-m2-child-app-id'] === 'string' &&
        req.headers['x-m2-child-app-id'].trim()) ||
      (typeof body.clientId === 'string' && body.clientId.trim()) ||
      (typeof body.appRegistrationId === 'string' && body.appRegistrationId.trim()) ||
      req.ip ||
      'anonymous';

    const rl = checkTrackingApiRateLimit(`m2master:${rateSubject}`, env.rateLimitPerMinute);
    res.setHeader('X-RateLimit-Limit', String(rl.limit));
    res.setHeader('X-RateLimit-Remaining', String(rl.remaining));

    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSeconds));
      service.getStore().appendAudit({
        eventType: 'RATE_LIMIT_EXCEEDED',
        actor: String(rateSubject),
        outcome: 'DENIED',
        details: `Rate limit exceeded on ${req.method} ${req.path} (${rl.limit}/min).`,
      });
      return res.status(429).json({
        success: false,
        reasonCode: 'RATE_LIMIT_EXCEEDED',
        error: `Rate limit exceeded (${rl.limit} req/min). Retry in ${rl.retryAfterSeconds}s.`,
        retryAfterSeconds: rl.retryAfterSeconds,
      });
    }

    next();
  });

  // ---------------------------------------------------------------------------
  // 1. GET /api/m2-master/health — Authoritative Health & Connectivity Probe
  // ---------------------------------------------------------------------------
  router.get('/health', (_req: Request, res: Response) => {
    const report = service.getMasterHealthAndReadiness(startTimeMs);
    res.status(report.success ? 200 : 503).json(report);
  });

  // ---------------------------------------------------------------------------
  // 2. GET /api/m2-master/docs — Endpoint Contract Manifest (Zero Secrets)
  // ---------------------------------------------------------------------------
  router.get('/docs', (_req: Request, res: Response) => {
    res.json({
      success: true,
      service: 'M2 Master Ecosystem Solutions Authoritative Backend API Foundation',
      version: 'v1.0.0',
      basePath: '/api/m2-master',
      requiredSecurityHeaders: {
        childAuth: 'Authorization: Bearer <accessToken>',
        replayProtection: ['X-M2-Timestamp (ISO-8601 or Unix)', 'X-M2-Nonce (12-128 chars)'],
        superAdminAuth: ['X-M2-Vault-Session', 'X-M2-Csrf-Token (state-mutating routes)'],
      },
      permissionScopes: ALLOWED_MASTER_SCOPES,
      endpoints: [
        { method: 'GET', path: '/api/m2-master/health', auth: 'Public / ALB Probe' },
        { method: 'GET', path: '/api/m2-master/docs', auth: 'Public (Zero Secrets)' },
        { method: 'GET', path: '/api/m2-master/readiness', auth: 'Super Admin Session' },
        { method: 'POST', path: '/api/m2-master/generator/issue', auth: 'Super Admin Session + CSRF' },
        { method: 'GET', path: '/api/m2-master/generator/codes', auth: 'Super Admin Session' },
        {
          method: 'POST',
          path: '/api/m2-master/children/register',
          auth: 'Super Admin Session + CSRF OR valid registrationCode',
        },
        {
          method: 'POST',
          path: '/api/m2-master/children/authenticate',
          auth: 'Client Credentials + Replay Protection OR Bearer + Replay Protection',
        },
        {
          method: 'POST',
          path: '/api/m2-master/children/heartbeat',
          auth: 'Bearer (tracking:heartbeat) + Replay Protection',
        },
        {
          method: 'POST',
          path: '/api/m2-master/children/telemetry',
          auth: 'Bearer (tracking:telemetry[, tracking:location:ingest]) + Replay Protection',
        },
        {
          method: 'GET',
          path: '/api/m2-master/children/status',
          auth: 'Super Admin Session OR Bearer (tracking:status:read, self-scoped)',
        },
        {
          method: 'POST',
          path: '/api/m2-master/children/rotate',
          auth: 'Super Admin Session + CSRF OR refreshToken + Replay Protection',
        },
        {
          method: 'POST',
          path: '/api/m2-master/children/revoke',
          auth: 'Super Admin Session + CSRF',
        },
        { method: 'GET', path: '/api/m2-master/governance/overview', auth: 'Super Admin Session' },
        { method: 'GET', path: '/api/m2-master/governance/components', auth: 'Super Admin Session' },
        { method: 'POST', path: '/api/m2-master/governance/components/register', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/governance/components/:id/lifecycle', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/governance/exceptions', auth: 'Super Admin Session + CSRF' },
        { method: 'GET', path: '/api/m2-master/governance/audit', auth: 'Super Admin Session' },
        { method: 'GET', path: '/api/m2-master/agee/overview', auth: 'Super Admin Session' },
        { method: 'GET', path: '/api/m2-master/agee/jobs', auth: 'Super Admin Session' },
        { method: 'GET', path: '/api/m2-master/agee/audit', auth: 'Super Admin Session' },
        { method: 'POST', path: '/api/m2-master/agee/run-check', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/agee/pause', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/agee/resume', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/agee/config', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/agee/approvals/:proposalId/approve', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/agee/approvals/:proposalId/reject', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/agee/jobs/:jobId/retry', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/agee/enforce-guard', auth: 'Super Admin Session + CSRF' },
        { method: 'GET', path: '/api/m2-master/crash-recovery/overview', auth: 'Super Admin Session' },
        { method: 'GET', path: '/api/m2-master/crash-recovery/incidents', auth: 'Super Admin Session' },
        { method: 'POST', path: '/api/m2-master/crash-recovery/scan', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/crash-recovery/ingest', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/crash-recovery/incidents/:incidentId/analyze', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/crash-recovery/incidents/:incidentId/checkpoint', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/crash-recovery/incidents/:incidentId/approve', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/crash-recovery/incidents/:incidentId/recover', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/crash-recovery/incidents/:incidentId/rollback', auth: 'Super Admin Session + CSRF' },
        { method: 'POST', path: '/api/m2-master/crash-recovery/prevention/:recId/review', auth: 'Super Admin Session + CSRF' },
        { method: 'GET', path: '/api/m2-master/crash-recovery/alpha/intelligence', auth: 'Super Admin Session' },
        { method: 'POST', path: '/api/m2-master/crash-recovery/alpha/learn/:incidentId', auth: 'Super Admin Session + CSRF' },
      ],
    });
  });

  // ---------------------------------------------------------------------------
  // 3. GET /api/m2-master/readiness — Super Admin Backend Hosting & Security Audit
  // ---------------------------------------------------------------------------
  router.get('/readiness', requireOwnerAuth, (_req: Request, res: Response) => {
    const report = service.getMasterHealthAndReadiness(startTimeMs);
    const auditLogs = service.getStore().getAuditLogs(25);
    const activeCodes = service.listGeneratorCodes();
    res.json({
      ...report,
      generatorCodesSummary: {
        totalIssued: activeCodes.length,
        activeUnconsumed: activeCodes.filter(
          (c) => !c.revoked && !c.consumedAt && Date.parse(c.expiresAt) > Date.now()
        ).length,
      },
      recentSecurityAudit: auditLogs,
    });
  });

  // ---------------------------------------------------------------------------
  // 4. M2-API GENERATOR (Super Admin Controlled Only)
  // ---------------------------------------------------------------------------
  router.post('/generator/issue', requireOwnerAuth, (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const result = service.issueGeneratorRegistrationCode({
      appName: body.appName,
      packageIdentity: body.packageIdentity,
      platform: body.platform,
      environment: body.environment,
      familyScopeId: body.familyScopeId,
      scopes: body.scopes,
      credentialTtlDays:
        typeof body.credentialTtlDays === 'number' ? body.credentialTtlDays : undefined,
      codeExpiresInHours:
        typeof body.codeExpiresInHours === 'number' ? body.codeExpiresInHours : undefined,
      actorEmail: actor,
    });
    res.status(result.statusCode).json(result);
  });

  router.get('/generator/codes', requireOwnerAuth, (_req: Request, res: Response) => {
    const codes = service.listGeneratorCodes();
    res.json({
      success: true,
      codes,
      total: codes.length,
    });
  });

  // ---------------------------------------------------------------------------
  // 5. POST /api/m2-master/children/register
  // ---------------------------------------------------------------------------
  router.post('/children/register', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;

    if (hasOwnerSessionCredential(req)) {
      return requireOwnerAuth(req, res, () => {
        const actor = (req as any).ownerSession?.actor || ownerEmail;
        const result = service.registerChildApplication({
          appName: body.appName,
          packageIdentity: body.packageIdentity,
          appVersion: body.appVersion,
          appUrl: body.appUrl,
          description: body.description,
          platform: body.platform,
          environment: body.environment,
          familyScopeId: body.familyScopeId,
          scopes: body.scopes,
          credentialTtlDays:
            typeof body.credentialTtlDays === 'number' ? body.credentialTtlDays : undefined,
          trackingEnabled: body.trackingEnabled,
          authorizedBySuperAdmin: true,
          actorEmail: actor,
        });
        return res.status(result.statusCode).json(result);
      });
    }

    const result = service.registerChildApplication({
      appName: body.appName,
      packageIdentity: body.packageIdentity,
      appVersion: body.appVersion,
      appUrl: body.appUrl,
      description: body.description,
      platform: body.platform,
      environment: body.environment,
      familyScopeId: body.familyScopeId,
      scopes: body.scopes,
      credentialTtlDays:
        typeof body.credentialTtlDays === 'number' ? body.credentialTtlDays : undefined,
      registrationCode: typeof body.registrationCode === 'string' ? body.registrationCode : undefined,
      trackingEnabled: body.trackingEnabled,
      authorizedBySuperAdmin: false,
    });
    return res.status(result.statusCode).json(result);
  });

  // ---------------------------------------------------------------------------
  // 6. POST /api/m2-master/children/authenticate
  // ---------------------------------------------------------------------------
  router.post('/children/authenticate', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const { timestamp, nonce } = extractReplayHeaders(req);
    const bearer = extractBearerToken(req);

    const result = service.authenticateChildApplication({
      appRegistrationId:
        typeof body.appRegistrationId === 'string' ? body.appRegistrationId : undefined,
      clientId: typeof body.clientId === 'string' ? body.clientId : undefined,
      clientSecret: typeof body.clientSecret === 'string' ? body.clientSecret : undefined,
      accessToken: bearer || (typeof body.accessToken === 'string' ? body.accessToken : undefined),
      timestamp,
      nonce,
    });
    res.status(result.statusCode).json(result);
  });

  // ---------------------------------------------------------------------------
  // 7. POST /api/m2-master/children/heartbeat
  // ---------------------------------------------------------------------------
  router.post('/children/heartbeat', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const { timestamp, nonce } = extractReplayHeaders(req);
    const bearer = extractBearerToken(req);
    const targetAppId =
      (typeof body.appRegistrationId === 'string' && body.appRegistrationId.trim()) ||
      (typeof req.headers['x-m2-child-app-id'] === 'string'
        ? req.headers['x-m2-child-app-id'].trim()
        : undefined);

    const result = service.recordChildHeartbeat(bearer, {
      appRegistrationId: targetAppId,
      latencyMs: typeof body.latencyMs === 'number' ? body.latencyMs : undefined,
      deviceId: typeof body.deviceId === 'string' ? body.deviceId : undefined,
      batteryPct: typeof body.batteryPct === 'number' ? body.batteryPct : undefined,
      networkType: typeof body.networkType === 'string' ? body.networkType : undefined,
      timestamp,
      nonce,
    });
    res.status(result.statusCode).json(result);
  });

  // ---------------------------------------------------------------------------
  // 8. POST /api/m2-master/children/telemetry
  // ---------------------------------------------------------------------------
  router.post('/children/telemetry', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const { timestamp, nonce } = extractReplayHeaders(req);
    const bearer = extractBearerToken(req);
    const targetAppId =
      (typeof body.appRegistrationId === 'string' && body.appRegistrationId.trim()) ||
      (typeof req.headers['x-m2-child-app-id'] === 'string'
        ? req.headers['x-m2-child-app-id'].trim()
        : undefined);

    const result = service.recordChildTelemetry(bearer, {
      appRegistrationId: targetAppId,
      deviceId: typeof body.deviceId === 'string' ? body.deviceId : undefined,
      telemetryType: typeof body.telemetryType === 'string' ? body.telemetryType : undefined,
      metrics: body.metrics && typeof body.metrics === 'object' ? body.metrics : undefined,
      location: body.location && typeof body.location === 'object' ? body.location : undefined,
      timestamp,
      nonce,
    });
    res.status(result.statusCode).json(result);
  });

  // ---------------------------------------------------------------------------
  // 9. GET /api/m2-master/children/status
  // ---------------------------------------------------------------------------
  router.get('/children/status', (req: Request, res: Response) => {
    const requestedAppId =
      typeof req.query.appRegistrationId === 'string'
        ? req.query.appRegistrationId
        : typeof req.headers['x-m2-child-app-id'] === 'string'
        ? req.headers['x-m2-child-app-id']
        : undefined;

    if (hasOwnerSessionCredential(req)) {
      return requireOwnerAuth(req, res, () => {
        const result = service.getAuthorizedChildrenStatus({
          isSuperAdmin: true,
          requestedAppId,
        });
        return res.status(result.statusCode).json(result);
      });
    }

    const bearer = extractBearerToken(req);
    const result = service.getAuthorizedChildrenStatus({
      isSuperAdmin: false,
      bearerToken: bearer,
      requestedAppId,
    });
    return res.status(result.statusCode).json(result);
  });

  // ---------------------------------------------------------------------------
  // 10. POST /api/m2-master/children/rotate
  // ---------------------------------------------------------------------------
  router.post('/children/rotate', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const appRegistrationId =
      typeof body.appRegistrationId === 'string' ? body.appRegistrationId : '';

    if (hasOwnerSessionCredential(req)) {
      return requireOwnerAuth(req, res, () => {
        const actor = (req as any).ownerSession?.actor || ownerEmail;
        const result = service.rotateChildCredentials({
          appRegistrationId,
          isSuperAdmin: true,
          actorEmail: actor,
        });
        return res.status(result.statusCode).json(result);
      });
    }

    if (!appRegistrationId.trim()) {
      return res.status(400).json({
        success: false,
        reasonCode: 'APP_REGISTRATION_ID_REQUIRED',
        error: 'appRegistrationId is required.',
      });
    }

    const { timestamp, nonce } = extractReplayHeaders(req);
    const replay = service.verifyReplayProtection({
      scopeKey: `rot:${appRegistrationId.trim()}`,
      timestamp,
      nonce,
    });
    if (!replay.valid) {
      return res.status(replay.statusCode).json({
        success: false,
        reasonCode: replay.reasonCode,
        error: replay.error,
      });
    }

    const result = service.rotateChildCredentials({
      appRegistrationId,
      isSuperAdmin: false,
      refreshToken: typeof body.refreshToken === 'string' ? body.refreshToken : undefined,
    });
    return res.status(result.statusCode).json(result);
  });

  // ---------------------------------------------------------------------------
  // 11. POST /api/m2-master/children/revoke (Super Admin Only)
  // ---------------------------------------------------------------------------
  router.post('/children/revoke', requireOwnerAuth, (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const result = service.revokeChildCredentials({
      appRegistrationId:
        typeof body.appRegistrationId === 'string' ? body.appRegistrationId : '',
      actorEmail: actor,
      reason: typeof body.reason === 'string' ? body.reason : undefined,
    });
    res.status(result.statusCode).json(result);
  });

  // ---------------------------------------------------------------------------
  // 12. UMR ARCHITECTURE IMMUTABLE LOCK ROUTES (Super Admin Controlled)
  // ---------------------------------------------------------------------------
  router.get('/registry/lock-status', requireOwnerAuth, (_req: Request, res: Response) => {
    const authority = m2AuthoritativeModuleRegistryService.getRegistryAuthorityStatus();
    const config = m2AuthoritativeModuleRegistryService.getImmutableArchitectureConfiguration();
    const manifest = m2AuthoritativeModuleRegistryService.getSignedLockManifest();
    const manifestVerify = m2AuthoritativeModuleRegistryService.verifySignedLockManifest();
    const part1Counts = m2AuthoritativeModuleRegistryService.getApplicationCounts('PART_1');
    const part2Counts = m2AuthoritativeModuleRegistryService.getApplicationCounts('PART_2');
    res.json({
      success: true,
      authority,
      architectureVersion: config.architectureVersion,
      schemaVersion: config.schemaVersion,
      configHashSha256: config.configurationHashSha256,
      manifest,
      manifestVerified: manifestVerify.valid,
      part1Counts,
      part2Counts,
    });
  });

  router.get('/registry/integrity', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const check = m2AuthoritativeModuleRegistryService.runRegistryIntegrityCheck(actor);
    res.status(check.overallHealthy ? 200 : 409).json({
      success: check.overallHealthy,
      integrity: check,
      recentHistory: m2AuthoritativeModuleRegistryService.getIntegrityHistory(10),
    });
  });

  router.post('/registry/maintenance/enter', requireOwnerAuth, (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const result = m2AuthoritativeModuleRegistryService.enterMaintenanceMode(
      {
        reason: typeof body.reason === 'string' ? body.reason : '',
        changeDescription: typeof body.changeDescription === 'string' ? body.changeDescription : '',
        impactAssessment: typeof body.impactAssessment === 'string' ? body.impactAssessment : '',
        confirmUnlock: body.confirmUnlock === true,
      },
      {
        actor,
        role: 'SUPER_ADMIN',
        sourceModule: 'MOD-M2-API-ROUTER',
      }
    );
    res.status(result.status).json(result);
  });

  router.post('/registry/maintenance/relock', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const result = m2AuthoritativeModuleRegistryService.exitMaintenanceAndRelock({
      actor,
      role: 'SUPER_ADMIN',
      sourceModule: 'MOD-M2-API-ROUTER',
    });
    res.status(result.status).json(result);
  });

  router.post('/registry/recover', requireOwnerAuth, (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const checkpointId = typeof body.checkpointId === 'string' ? body.checkpointId.trim() : '';
    const result = m2AuthoritativeModuleRegistryService.restoreFromRecoveryCheckpoint(
      checkpointId,
      {
        actor,
        role: 'SUPER_ADMIN',
        sourceModule: 'MOD-M2-API-ROUTER',
      }
    );
    res.status(result.status).json(result);
  });

  // ---------------------------------------------------------------------------
  // 13. UNIVERSAL SYSTEM GOVERNANCE ROUTES (Super Admin + CSRF Controlled)
  // ---------------------------------------------------------------------------
  router.get('/governance/overview', requireOwnerAuth, (_req: Request, res: Response) => {
    const store = service.getStore();
    const contracts = store.listGovernanceContracts();
    const exceptions = store.listGovernanceExceptions();
    const audit = store.listGovernanceAudit(50);
    const states = store.listGovernanceComponentStates();
    const authority = m2AuthoritativeModuleRegistryService.getRegistryAuthorityStatus();
    const config = m2AuthoritativeModuleRegistryService.getImmutableArchitectureConfiguration();
    const modules = m2AuthoritativeModuleRegistryService.getAllModulesRaw();
    const activeExceptions = exceptions.filter((e) => e.status === 'ACTIVE');

    res.json({
      success: true,
      architectureVersion: config.architectureVersion,
      lockState: authority.lockState,
      authoritativeModulesCount: modules.length,
      persistedContractsCount: contracts.length,
      componentLifecycleOverridesCount: Object.keys(states).length,
      activeExceptionsCount: activeExceptions.length,
      recentGovernanceAudit: audit.slice(0, 20),
    });
  });

  router.get('/governance/components', requireOwnerAuth, (req: Request, res: Response) => {
    const store = service.getStore();
    const page = Math.max(1, Number(req.query.page || 1) || 1);
    const pageSize = Math.max(1, Math.min(200, Number(req.query.pageSize || 24) || 24));
    const statusFilter = typeof req.query.status === 'string' ? req.query.status.trim().toUpperCase() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

    const states = store.listGovernanceComponentStates();
    const contracts = store.listGovernanceContracts();
    const modules = m2AuthoritativeModuleRegistryService.getAllModulesRaw().map((mod) => {
      const override = states[mod.id] || {};
      return {
        id: mod.id,
        displayName: mod.name,
        componentType: 'MODULE',
        ownerOrParent: mod.registry?.author || 'M2 Architecture Core',
        owningServiceId: mod.id,
        architectureLayer: mod.registry?.classification === 'SYSTEM' ? 'LAYER_1_SYSTEM' : 'LAYER_3_APPLICATIONS',
        governanceStatus: override.governanceStatus || (mod.status === 'ACTIVE' ? 'INTEGRATED' : 'DISABLED'),
        version: mod.version,
        dependencies: mod.integration?.dependencies || [],
      };
    });

    const dynamicItems: Array<Record<string, any>> = contracts.map((c) => {
      const override = states[c.id] || {};
      return {
        ...c,
        governanceStatus: override.governanceStatus || c.governanceStatus || 'INTEGRATED',
      };
    });

    let combined: Array<Record<string, any>> = [...modules, ...dynamicItems];
    if (statusFilter && statusFilter !== 'ALL') {
      combined = combined.filter((item) => String(item.governanceStatus).toUpperCase() === statusFilter);
    }
    if (search) {
      combined = combined.filter(
        (item) =>
          String(item.id).toLowerCase().includes(search) ||
          String(item.displayName).toLowerCase().includes(search) ||
          String(item.ownerOrParent || '').toLowerCase().includes(search)
      );
    }

    const total = combined.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;

    res.json({
      success: true,
      page: safePage,
      pageSize,
      total,
      totalPages,
      items: combined.slice(start, start + pageSize),
    });
  });

  router.post('/governance/components/register', requireOwnerAuth, (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const store = service.getStore();

    const id = typeof body.id === 'string' ? body.id.trim() : '';
    const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';
    const componentType = typeof body.componentType === 'string' ? body.componentType.trim() : '';
    const ownerOrParent = typeof body.ownerOrParent === 'string' ? body.ownerOrParent.trim() : '';
    const owningServiceId = typeof body.owningServiceId === 'string' ? body.owningServiceId.trim() : '';
    const purpose = typeof body.purpose === 'string' ? body.purpose.trim() : '';
    const permissionRequirements = Array.isArray(body.permissionRequirements)
      ? body.permissionRequirements.filter((p) => typeof p === 'string' && p.trim().length > 0)
      : [];
    const hasApiContract =
      body.apiContract &&
      typeof body.apiContract === 'object' &&
      (typeof body.apiContract.protocol === 'string' || Array.isArray(body.apiContract.endpoints));

    const missingFields: string[] = [];
    if (!id) missingFields.push('id');
    if (!displayName) missingFields.push('displayName');
    if (!componentType) missingFields.push('componentType');
    if (!ownerOrParent) missingFields.push('ownerOrParent');
    if (!owningServiceId) missingFields.push('owningServiceId');
    if (!purpose) missingFields.push('purpose');
    if (permissionRequirements.length === 0) missingFields.push('permissionRequirements');
    if (!hasApiContract) missingFields.push('apiContract');

    if (missingFields.length > 0) {
      store.appendGovernanceAudit({
        auditId: `GOVAUD-${Date.now().toString(36).toUpperCase()}`,
        timestamp: new Date().toISOString(),
        actorId: actor,
        actorRole: 'SUPER_ADMIN',
        action: 'ONBOARDING_REJECTED',
        targetComponentId: id || 'UNKNOWN',
        outcome: 'DENIED',
        details: `Mandatory 12-stage onboarding contract rejected due to missing: ${missingFields.join(', ')}`,
      });
      return res.status(400).json({
        success: false,
        reasonCode: 'GOVERNANCE_CONTRACT_REJECTED',
        missingFields,
        error: `Component onboarding rejected: missing mandatory governance fields (${missingFields.join(', ')}).`,
      });
    }

    const contractRecord = {
      id,
      displayName,
      componentType,
      ownerOrParent,
      owningServiceId,
      owningModuleId: typeof body.owningModuleId === 'string' ? body.owningModuleId.trim() : ownerOrParent,
      architectureLayer: typeof body.architectureLayer === 'string' ? body.architectureLayer.trim() : 'LAYER_3_APPLICATIONS',
      registryReference: typeof body.registryReference === 'string' ? body.registryReference.trim() : 'REG-001',
      purpose,
      version: typeof body.version === 'string' && body.version.trim() ? body.version.trim() : '1.0.0',
      dependencies: Array.isArray(body.dependencies) ? body.dependencies : [],
      operationalCapabilities: Array.isArray(body.operationalCapabilities) ? body.operationalCapabilities : [],
      apiContract: body.apiContract,
      permissionRequirements,
      applicablePolicies: Array.isArray(body.applicablePolicies) && body.applicablePolicies.length > 0
        ? body.applicablePolicies
        : ['GVR-REAL-MODULE-RULE-001', 'GVR-RBAC-ZERO-TRUST-001'],
      governanceStatus: 'INTEGRATED',
      isRegistered: true,
      registeredAt: new Date().toISOString(),
      registeredBy: actor,
    };

    store.upsertGovernanceContract(id, contractRecord);
    store.upsertGovernanceComponentState(id, {
      componentId: id,
      governanceStatus: 'INTEGRATED',
      updatedAt: contractRecord.registeredAt,
      updatedBy: actor,
      reason: 'Mandatory 12-stage governance contract approved and activated.',
    });
    store.appendGovernanceAudit({
      auditId: `GOVAUD-${Date.now().toString(36).toUpperCase()}`,
      timestamp: contractRecord.registeredAt,
      actorId: actor,
      actorRole: 'SUPER_ADMIN',
      action: 'COMPONENT_REGISTERED',
      targetComponentId: id,
      outcome: 'SUCCESS',
      details: `Registered & integrated ${id} (${displayName}) under service owner ${owningServiceId}.`,
    });

    return res.status(201).json({
      success: true,
      contract: contractRecord,
    });
  });

  router.post('/governance/components/:id/lifecycle', requireOwnerAuth, (req: Request, res: Response) => {
    const targetId = String(req.params.id || '').trim();
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const store = service.getStore();

    const allowedStatuses = [
      'REGISTERED',
      'PENDING_INTEGRATION',
      'INTEGRATED',
      'NON_COMPLIANT',
      'DEGRADED',
      'DISABLED',
      'MAINTENANCE',
      'RETIRED',
    ];
    const nextStatus = typeof body.status === 'string' ? body.status.trim().toUpperCase() : '';
    const reason = typeof body.reason === 'string' ? body.reason.trim() : '';

    if (!targetId || !allowedStatuses.includes(nextStatus)) {
      return res.status(400).json({
        success: false,
        reasonCode: 'INVALID_LIFECYCLE_STATUS',
        error: `Invalid component ID or lifecycle status. Allowed: ${allowedStatuses.join(', ')}`,
      });
    }

    const updatedAt = new Date().toISOString();
    const stateRecord = {
      componentId: targetId,
      governanceStatus: nextStatus,
      updatedAt,
      updatedBy: actor,
      reason: reason || `Lifecycle transitioned to ${nextStatus}`,
    };
    store.upsertGovernanceComponentState(targetId, stateRecord);
    store.appendGovernanceAudit({
      auditId: `GOVAUD-${Date.now().toString(36).toUpperCase()}`,
      timestamp: updatedAt,
      actorId: actor,
      actorRole: 'SUPER_ADMIN',
      action: 'LIFECYCLE_UPDATED',
      targetComponentId: targetId,
      outcome: 'SUCCESS',
      details: `Lifecycle transitioned to ${nextStatus}. Reason: ${stateRecord.reason}`,
    });

    return res.json({
      success: true,
      state: stateRecord,
    });
  });

  router.post('/governance/exceptions', requireOwnerAuth, (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const store = service.getStore();

    const targetComponentId = typeof body.targetComponentId === 'string' ? body.targetComponentId.trim() : '';
    const policyCode = typeof body.policyCode === 'string' ? body.policyCode.trim() : '';
    const scope = typeof body.scope === 'string' ? body.scope.trim() : '';
    const rationale = typeof body.rationale === 'string' ? body.rationale.trim() : '';
    const expiresAt = typeof body.expiresAt === 'string' && body.expiresAt.trim() ? body.expiresAt.trim() : null;

    if (!targetComponentId || !policyCode || !scope || !rationale) {
      return res.status(400).json({
        success: false,
        reasonCode: 'INVALID_EXCEPTION_REQUEST',
        error: 'targetComponentId, policyCode, scope, and rationale are required to grant a documented exception.',
      });
    }

    const existing = store.listGovernanceExceptions().filter(
      (e) => e.targetComponentId === targetComponentId && e.policyCode === policyCode
    );
    const createdAt = new Date().toISOString();
    const exceptionRecord = {
      exceptionId: `GOVEXC-${Date.now().toString(36).toUpperCase()}`,
      version: existing.length + 1,
      targetComponentId,
      policyCode,
      scope,
      rationale,
      approvedBy: actor,
      actorRole: 'SUPER_ADMIN',
      createdAt,
      expiresAt,
      status: 'ACTIVE',
    };

    store.saveGovernanceException(exceptionRecord);
    store.appendGovernanceAudit({
      auditId: `GOVAUD-${Date.now().toString(36).toUpperCase()}`,
      timestamp: createdAt,
      actorId: actor,
      actorRole: 'SUPER_ADMIN',
      action: 'EXCEPTION_GRANTED',
      targetComponentId,
      outcome: 'SUCCESS',
      details: `Granted versioned policy exception v${exceptionRecord.version} for ${policyCode} (${scope}): ${rationale}`,
    });

    return res.status(201).json({
      success: true,
      exception: exceptionRecord,
    });
  });

  router.get('/governance/audit', requireOwnerAuth, (req: Request, res: Response) => {
    const limit = Math.max(1, Math.min(250, Number(req.query.limit || 50) || 50));
    const entries = service.getStore().listGovernanceAudit(limit);
    res.json({
      success: true,
      total: entries.length,
      entries,
    });
  });

  // =========================================================================
  // M2-AGEE-BACKGROUND-INTEGRATION-001 — Autonomous Governance Engine Routes
  // =========================================================================

  const resolveAdminRole = (req: Request): string => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const explicitRole =
      (typeof req.headers['x-m2-actor-role'] === 'string' && req.headers['x-m2-actor-role'].trim()) ||
      (typeof body.actorRole === 'string' && body.actorRole.trim());
    return explicitRole ? explicitRole.toUpperCase() : 'SUPER_ADMIN';
  };

  router.get('/agee/overview', requireOwnerAuth, (_req: Request, res: Response) => {
    const overview = ageeEngine.getDashboardOverview();
    res.json({
      success: true,
      overview,
    });
  });

  router.get('/agee/jobs', requireOwnerAuth, (_req: Request, res: Response) => {
    const state = ageeEngine.getStore().getAgeeState();
    res.json({
      success: true,
      activeJobs: state.jobs,
      deadLetterQueue: state.deadLetterQueue,
    });
  });

  router.get('/agee/audit', requireOwnerAuth, (req: Request, res: Response) => {
    const limit = Math.max(1, Math.min(500, Number(req.query.limit || 100) || 100));
    const entries = ageeEngine.getAuditLedger(limit);
    res.json({
      success: true,
      total: entries.length,
      entries,
    });
  });

  router.delete('/agee/audit', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const guard = ageeEngine.enforceCriticalOperationGuard('DELETE_AUDIT_LEDGER', 'AGEE_AUDIT_LEDGER', {
      actorId: actor,
      role: resolveAdminRole(req),
    });
    return res.status(guard.statusCode).json({
      success: false,
      ...guard,
    });
  });

  router.post('/agee/run-check', requireOwnerAuth, async (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const requestedType = typeof body.jobType === 'string' ? body.jobType.trim() : 'FULL_INTEGRITY_INSPECTION';
    const allowedJobTypes = new Set([
      'LIGHTWEIGHT_HEALTH_CHECK',
      'DEPENDENCY_RECONCILIATION',
      'FULL_INTEGRITY_INSPECTION',
      'BACKUP_AND_LOCK_VERIFICATION',
      'EVENT_REACTIVE_CHECK',
      'SAFE_AUTO_REPAIR',
    ]);
    const jobType = (allowedJobTypes.has(requestedType)
      ? requestedType
      : 'FULL_INTEGRITY_INSPECTION') as any;

    const targetComponentId =
      typeof body.targetComponentId === 'string' && body.targetComponentId.trim()
        ? body.targetComponentId.trim()
        : undefined;

    const enqueueRes = ageeEngine.enqueueJob({
      jobType,
      triggerSource: 'MANUAL',
      priority: 'CRITICAL_SECURITY',
      idempotencyKey: `manual:${jobType}:${targetComponentId || 'SYSTEM'}:${Date.now()}`,
      targetComponentId,
      payload: { requestedBy: actor },
    });

    await ageeEngine.processDueJobs(2);
    return res.json({
      success: true,
      enqueueResult: enqueueRes,
      overview: ageeEngine.getDashboardOverview(),
    });
  });

  router.post('/agee/pause', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const role = resolveAdminRole(req);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;

    if (body.includeCriticalSecurity === true) {
      const guard = ageeEngine.enforceCriticalOperationGuard('PAUSE_CRITICAL_SECURITY', 'AGEE-WRK-POLICY-02', {
        actorId: actor,
        role,
      });
      return res.status(guard.statusCode).json({ success: false, ...guard });
    }

    try {
      const result = ageeEngine.pauseNonCriticalInspections({ actorId: actor, role });
      return res.json({
        ...result,
        overview: ageeEngine.getDashboardOverview(),
      });
    } catch (err: any) {
      return res.status(403).json({
        success: false,
        reasonCode: 'RBAC_DENIED',
        error: err?.message || 'Only SUPER_ADMIN or ARCHITECT may pause non-critical inspections.',
      });
    }
  });

  router.post('/agee/resume', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const role = resolveAdminRole(req);
    try {
      const result = ageeEngine.resumeNonCriticalInspections({ actorId: actor, role });
      return res.json({
        ...result,
        overview: ageeEngine.getDashboardOverview(),
      });
    } catch (err: any) {
      return res.status(403).json({
        success: false,
        reasonCode: 'RBAC_DENIED',
        error: err?.message || 'Only SUPER_ADMIN or ARCHITECT may resume inspections.',
      });
    }
  });

  router.post('/agee/config', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const role = resolveAdminRole(req);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    try {
      const config = ageeEngine.updateScheduleConfig(body as any, { actorId: actor, role });
      return res.json({
        success: true,
        scheduleConfig: config,
        overview: ageeEngine.getDashboardOverview(),
      });
    } catch (err: any) {
      return res.status(403).json({
        success: false,
        reasonCode: 'RBAC_DENIED',
        error: err?.message || 'Forbidden configuration change.',
      });
    }
  });

  router.post('/agee/approvals/:proposalId/approve', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const role = resolveAdminRole(req);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const notes = typeof body.notes === 'string' ? body.notes : undefined;

    const result = ageeEngine.approveProposal(
      String(req.params.proposalId || ''),
      { actorId: actor, role },
      notes
    );
    return res.status(result.statusCode).json({
      ...result,
      overview: result.success ? ageeEngine.getDashboardOverview() : undefined,
    });
  });

  router.post('/agee/approvals/:proposalId/reject', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const role = resolveAdminRole(req);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const notes = typeof body.notes === 'string' ? body.notes : undefined;

    const result = ageeEngine.rejectProposal(
      String(req.params.proposalId || ''),
      { actorId: actor, role },
      notes
    );
    return res.status(result.statusCode).json({
      ...result,
      overview: result.success ? ageeEngine.getDashboardOverview() : undefined,
    });
  });

  router.post('/agee/jobs/:jobId/retry', requireOwnerAuth, async (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const role = resolveAdminRole(req);
    const result = ageeEngine.retryDeadLetterJob(String(req.params.jobId || ''), {
      actorId: actor,
      role,
    });
    if (result.success) {
      await ageeEngine.processDueJobs(2);
    }
    return res.status(result.statusCode).json({
      ...result,
      overview: result.success ? ageeEngine.getDashboardOverview() : undefined,
    });
  });

  router.post('/agee/enforce-guard', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const role = resolveAdminRole(req);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const op = String(body.operation || '').trim().toUpperCase() as CriticalProtectedOperation;
    const targetComponentId = typeof body.targetComponentId === 'string' ? body.targetComponentId.trim() : 'SYSTEM';

    if ((AGEE_WORKER_SERVICE_ACCOUNT.forbiddenOperations as readonly string[]).includes(op)) {
      const guard = ageeEngine.enforceCriticalOperationGuard(op, targetComponentId, {
        actorId: actor,
        role,
      });
      return res.status(guard.statusCode).json({
        success: false,
        ...guard,
      });
    }

    return res.status(400).json({
      success: false,
      reasonCode: 'UNKNOWN_CRITICAL_OPERATION',
      error: `Unrecognized protected operation "${op}".`,
    });
  });

  // =========================================================================
  // M2-CRASH-ALPHA-INTELLIGENT-RECOVERY-001 — Crash Center & Alpha Recovery
  // =========================================================================

  router.get('/crash-recovery/overview', requireOwnerAuth, (_req: Request, res: Response) => {
    res.json({
      success: true,
      overview: crashAlphaEngine.getDashboardOverview(),
    });
  });

  router.get('/crash-recovery/incidents', requireOwnerAuth, (req: Request, res: Response) => {
    const items = crashAlphaEngine.queryIncidents({
      module: typeof req.query.module === 'string' ? req.query.module : undefined,
      component: typeof req.query.component === 'string' ? req.query.component : undefined,
      severity: typeof req.query.severity === 'string' ? req.query.severity : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      domain: typeof req.query.domain === 'string' ? req.query.domain : undefined,
      from: typeof req.query.from === 'string' ? req.query.from : undefined,
      to: typeof req.query.to === 'string' ? req.query.to : undefined,
    });
    res.json({
      success: true,
      total: items.length,
      incidents: items,
    });
  });

  router.post('/crash-recovery/scan', requireOwnerAuth, (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const sweep = crashAlphaEngine.runUniversalMonitoringSweep({
      source: 'MANUAL_ADMIN_SCAN',
      unregisteredProbes: Array.isArray(body.unregisteredProbes) ? (body.unregisteredProbes as any) : undefined,
    });
    const prevention = crashAlphaEngine.runPreventiveAnalysis();
    res.json({
      success: true,
      sweep,
      prevention,
      overview: crashAlphaEngine.getDashboardOverview(),
    });
  });

  router.post('/crash-recovery/ingest', requireOwnerAuth, (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    try {
      const result = crashAlphaEngine.ingestSignal({
        componentId: typeof body.componentId === 'string' ? body.componentId : '',
        componentName: typeof body.componentName === 'string' ? body.componentName : undefined,
        moduleName: typeof body.moduleName === 'string' ? body.moduleName : undefined,
        functionOrServiceName:
          typeof body.functionOrServiceName === 'string' ? body.functionOrServiceName : undefined,
        domain: typeof body.domain === 'string' ? (body.domain as any) : undefined,
        signalCategory: typeof body.signalCategory === 'string' ? body.signalCategory : undefined,
        failureType: typeof body.failureType === 'string' ? (body.failureType as any) : undefined,
        httpStatus: typeof body.httpStatus === 'number' ? body.httpStatus : undefined,
        expectedAuthRejection: body.expectedAuthRejection === true,
        transientCount: typeof body.transientCount === 'number' ? body.transientCount : undefined,
        persistent: body.persistent === true,
        severityHint: typeof body.severityHint === 'string' ? (body.severityHint as any) : undefined,
        errorMessage: typeof body.errorMessage === 'string' ? body.errorMessage : '',
        stackTrace: typeof body.stackTrace === 'string' ? body.stackTrace : null,
        redactedLogs: Array.isArray(body.redactedLogs) ? body.redactedLogs : undefined,
        executionHistory: Array.isArray(body.executionHistory) ? body.executionHistory : undefined,
        recentConfigChanges: Array.isArray(body.recentConfigChanges) ? body.recentConfigChanges : undefined,
        relatedDependencies: Array.isArray(body.relatedDependencies) ? body.relatedDependencies : undefined,
        latencyMs: typeof body.latencyMs === 'number' ? body.latencyMs : undefined,
        heapPct: typeof body.heapPct === 'number' ? body.heapPct : undefined,
        cpuPct: typeof body.cpuPct === 'number' ? body.cpuPct : undefined,
        registered: typeof body.registered === 'boolean' ? body.registered : undefined,
      });
      res.status(result.incidentCreated ? 201 : 200).json({
        success: true,
        result,
        overview: crashAlphaEngine.getDashboardOverview(),
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        reasonCode: 'INVALID_SIGNAL_PAYLOAD',
        error: err?.message || 'Unable to ingest failure signal.',
      });
    }
  });

  router.post('/crash-recovery/incidents/:incidentId/analyze', requireOwnerAuth, (req: Request, res: Response) => {
    const actorId = (req as any).ownerSession?.actor || 'MOD-M2-ALPHA';
    const result = crashAlphaEngine.analyzeIncidentWithAlpha(String(req.params.incidentId || ''), {
      actorId: String(actorId),
      role: 'ALPHA_AI',
    });
    res.status(result.statusCode).json({
      ...result,
      overview: result.success ? crashAlphaEngine.getDashboardOverview() : undefined,
    });
  });

  router.post('/crash-recovery/incidents/:incidentId/checkpoint', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const role = resolveAdminRole(req);
    const result = crashAlphaEngine.createPreRecoveryCheckpoint(String(req.params.incidentId || ''), {
      actorId: actor,
      role,
    });
    res.status(result.statusCode).json({
      ...result,
      overview: result.success ? crashAlphaEngine.getDashboardOverview() : undefined,
    });
  });

  router.post('/crash-recovery/incidents/:incidentId/approve', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const role = resolveAdminRole(req);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const result = crashAlphaEngine.approveIncidentRecovery(
      String(req.params.incidentId || ''),
      { actorId: actor, role },
      typeof body.notes === 'string' ? body.notes : undefined
    );
    res.status(result.statusCode).json({
      ...result,
      overview: result.success ? crashAlphaEngine.getDashboardOverview() : undefined,
    });
  });

  router.post('/crash-recovery/incidents/:incidentId/recover', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const role = resolveAdminRole(req);
    const result = crashAlphaEngine.executeRecovery(String(req.params.incidentId || ''), {
      actorId: actor,
      role,
    });
    res.status(result.statusCode).json({
      ...result,
      overview: crashAlphaEngine.getDashboardOverview(),
    });
  });

  router.post('/crash-recovery/incidents/:incidentId/rollback', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const role = resolveAdminRole(req);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const result = crashAlphaEngine.rollbackRecovery(
      String(req.params.incidentId || ''),
      { actorId: actor, role },
      typeof body.reason === 'string' ? body.reason : undefined
    );
    res.status(result.statusCode).json({
      ...result,
      overview: result.success ? crashAlphaEngine.getDashboardOverview() : undefined,
    });
  });

  router.post('/crash-recovery/prevention/:recId/review', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const role = resolveAdminRole(req);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const decision = String(body.decision || '').toUpperCase() === 'REJECT' ? 'REJECT' : 'APPROVE';
    const result = crashAlphaEngine.reviewPreventionRecommendation(
      String(req.params.recId || ''),
      decision,
      { actorId: actor, role },
      typeof body.notes === 'string' ? body.notes : undefined
    );
    res.status(result.statusCode).json({
      ...result,
      overview: result.success ? crashAlphaEngine.getDashboardOverview() : undefined,
    });
  });

  router.get('/crash-recovery/alpha/intelligence', requireOwnerAuth, (req: Request, res: Response) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const overview = crashAlphaEngine.getDashboardOverview();
    res.json({
      success: true,
      incidentsForAnalysis: overview.incidents,
      knowledgeMatches: crashAlphaEngine.querySimilarKnowledge(q),
      patterns: overview.patterns,
      preventionRecommendations: overview.preventionRecommendations,
    });
  });

  router.post('/crash-recovery/alpha/learn/:incidentId', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || 'MOD-M2-ALPHA';
    const result = crashAlphaEngine.learnFromVerifiedIncident(String(req.params.incidentId || ''), {
      actorId: String(actor),
      role: resolveAdminRole(req),
    });
    res.status(result.statusCode).json({
      ...result,
      overview: result.success ? crashAlphaEngine.getDashboardOverview() : undefined,
    });
  });

  return router;
}
