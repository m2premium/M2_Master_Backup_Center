// src/server/m2ChildTrackingRouter.ts
// M2-CMD-FATHER-TRACKING-002 (v2.0.0) — Central Universal Parent/Father Tracking API Router
// Real documented Express endpoints under /api/m2-child-tracking/*.
// Implements rate limiting, payload validation, Bearer token & per-device verification,
// parent/guardian authority checks, and strict cross-family/cross-child isolation.

import crypto from 'node:crypto';
import express, { Request, Response, NextFunction } from 'express';
import {
  ManualWorkspaceSyncInput,
  m2UniversalChildTrackingApiProvider,
} from '../services/m2UniversalChildTrackingApiProvider';
import { INITIAL_DEV_PROJECTS } from '../data/parentChildAppRegistryData';
import { m2UniversalChildTrackingEngine } from '../services/m2UniversalChildTrackingEngine';
import { m2UniversalChildTrackingConnector } from '../services/m2UniversalChildTrackingConnector';
import {
  checkTrackingApiRateLimit,
  hashCredentialSync,
  validateLocationPayload,
  verifyChildAppAuthorization,
} from '../services/m2UniversalChildTrackingSecurity';
import {
  generateChildTrackingAppBundle,
  getChildTrackingAppGeneratorTemplates,
} from '../services/m2ChildTrackingAppGenerator';
import {
  buildM2UctcPortableZip,
  getM2UctcManifestMetadata,
} from '../services/m2UctcPackageExporter';
import { getMasterApiSigningSecret } from './m2MasterApiConfig';
import {
  M2MasterApiFoundationService,
  m2MasterApiFoundationService,
} from './m2MasterApiFoundationService';
import { M2MasterPersistentStore } from './m2MasterPersistentStore';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import {
  M2FatherTrackerAccessService,
  defaultFatherTrackerAccessService,
} from './m2FatherTrackerAccessService';
import { m2TrackingEcosystemEventBus } from '../services/m2TrackingEcosystemSync';

export interface M2ChildTrackingRouterDeps {
  requireOwnerAuth: (req: Request, res: Response, next: NextFunction) => void;
  ownerEmail: string;
  accessService?: M2FatherTrackerAccessService;
  strictAccess?: boolean;
  strictIdentity?: boolean;
}

const serverStartMs = Date.now();

function extractBearerToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (typeof req.body?.accessToken === 'string') {
    return req.body.accessToken.trim();
  }
  if (typeof req.query?.accessToken === 'string') {
    return req.query.accessToken.trim();
  }
  return undefined;
}

export function createM2ChildTrackingRouter(deps: M2ChildTrackingRouterDeps): express.Router {
  const router = express.Router();
  const { requireOwnerAuth, ownerEmail } = deps;
  const accessService = deps.accessService || defaultFatherTrackerAccessService;
  const strictAccess = Boolean(deps.strictAccess);
  const strictIdentity = Boolean(deps.strictIdentity);

  const getAccessClientKey = (req: Request): string => {
    const fwd = req.headers['x-forwarded-for'];
    const ip =
      typeof fwd === 'string' && fwd.trim()
        ? fwd.split(',')[0].trim()
        : req.ip || 'unknown';
    return `tracker-access:${ip}`;
  };

  const extractTrackerSessionToken = (req: Request): string | null => {
    const explicit = req.headers['x-m2-tracker-session'];
    if (typeof explicit === 'string' && explicit.trim().startsWith('m2ft_')) {
      return explicit.trim();
    }
    const auth = req.headers.authorization;
    if (typeof auth === 'string' && auth.startsWith('Bearer m2ft_')) {
      return auth.slice(7).trim();
    }
    return null;
  };

  const requireTrackerAccess = (req: Request, res: Response, next: NextFunction) => {
    if (!strictAccess && !accessService.isConfigured()) {
      return next();
    }
    const sessionToken = extractTrackerSessionToken(req);
    const verified = accessService.verifySession(sessionToken, true);
    if (!verified) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(401).json({
        success: false,
        reasonCode: accessService.isConfigured()
          ? 'TRACKER_LOCKED'
          : 'TRACKER_SETUP_REQUIRED',
        error: accessService.isConfigured()
          ? 'Father Tracking Module is locked. Unlock with the module access password.'
          : 'Father Tracking Module access password has not been configured yet.',
      });
    }
    next();
  };

  // =========================================================================
  // FATHER TRACKING MODULE PROTECTED ACCESS ROUTES (/access/*)
  // Zero password exposure. Salted scrypt verification, lockout, 5-min idle TTL.
  // =========================================================================
  router.get('/access/status', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractTrackerSessionToken(req);
    res.json({
      success: true,
      ...accessService.getStatus(getAccessClientKey(req), token),
    });
  });

  router.post('/access/setup', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const result = accessService.claimInitialPassword(
      req.body?.password,
      getAccessClientKey(req)
    );
    res.status(result.statusCode).json(result);
  });

  router.post('/access/unlock', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const result = accessService.unlock(
      req.body?.password,
      getAccessClientKey(req)
    );
    res.status(result.statusCode).json(result);
  });

  router.get('/access/session', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractTrackerSessionToken(req);
    const verified = accessService.verifySession(token, true);
    if (!verified) {
      return res.status(401).json({
        success: false,
        authenticated: false,
        error: 'Session locked or expired due to inactivity.',
      });
    }
    res.json({
      success: true,
      authenticated: true,
      expiresAt: new Date(verified.expiresAt).toISOString(),
      inactivityTimeoutSeconds: Math.round(verified.inactivityTimeoutMs / 1000),
    });
  });

  router.post('/access/lock', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractTrackerSessionToken(req);
    accessService.lock(token);
    res.json({
      success: true,
      authenticated: false,
      message: 'Father Tracking Module locked. Background tracking services remain active.',
    });
  });

  // Phase 7: Sliding-window rate limiter middleware
  router.use((req: Request, res: Response, next: NextFunction) => {
    const cfg = m2UniversalChildTrackingApiProvider.getApiConfig();
    const rateKey =
      (req.headers['x-m2-rate-key'] as string) ||
      (req.body && typeof req.body.appRegistrationId === 'string' && req.body.appRegistrationId) ||
      req.ip ||
      'global';

    const rl = checkTrackingApiRateLimit(rateKey, cfg.rateLimitPerMinute ?? 120);
    res.setHeader('X-RateLimit-Limit', String(rl.limit));
    res.setHeader('X-RateLimit-Remaining', String(rl.remaining));

    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSeconds));
      m2UniversalChildTrackingApiProvider.raiseSecurityAlert({
        severity: 'WARNING',
        category: 'RATE_LIMIT',
        targetId: String(rateKey),
        message: `Rate limit exceeded on ${req.method} ${req.path} for ${rateKey}.`,
      });
      m2UniversalChildTrackingApiProvider.internalCommitMutation();
      return res.status(429).json({
        success: false,
        reasonCode: 'RATE_LIMIT_EXCEEDED',
        error: `Rate limit exceeded (${rl.limit} req/min). Retry in ${rl.retryAfterSeconds}s.`,
        retryAfterSeconds: rl.retryAfterSeconds,
      });
    }
    next();
  });

  // 1. GET /health — API Health Status & Metrics
  router.get('/health', (_req, res) => {
    const cfg = m2UniversalChildTrackingApiProvider.getPublicDiscoveryConfig();
    const metrics = m2UniversalChildTrackingApiProvider.getFatherDashboardMetrics();
    const statusCode = metrics.apiHealthStatus === 'LOCKED' ? 503 : 200;
    res.status(statusCode).json({
      success: metrics.apiHealthStatus !== 'LOCKED',
      healthStatus: metrics.apiHealthStatus,
      operationalStatus: cfg.operationalStatus,
      protocolVersion: cfg.protocolVersion,
      tlsEnforced: cfg.requireHttpsTls,
      uptimeSeconds: Math.floor((Date.now() - serverStartMs) / 1000),
      metrics,
    });
  });

  // 2. GET /docs — Real Documented API Endpoint Manifest
  router.get('/docs', (_req, res) => {
    const cfg = m2UniversalChildTrackingApiProvider.getPublicDiscoveryConfig();
    res.json({
      success: true,
      protocolVersion: cfg.protocolVersion,
      baseEndpoint: cfg.activeEndpoint,
      endpoints: m2UniversalChildTrackingApiProvider.getApiDocumentationSpec(),
    });
  });

  // 3. GET /overview — Full Father Tracking Authority Overview & 10 Live KPIs
  router.get('/overview', (_req, res) => {
    const snap = m2UniversalChildTrackingApiProvider.getSnapshot();
    const health = m2UniversalChildTrackingEngine.getConnectionHealthSummary();
    const metrics = m2UniversalChildTrackingApiProvider.getFatherDashboardMetrics();
    res.json({
      success: true,
      protocolVersion: snap.config.protocolVersion,
      operationalStatus: snap.config.operationalStatus,
      config: m2UniversalChildTrackingApiProvider.getPublicDiscoveryConfig(),
      metrics,
      registeredApps: snap.registeredApps,
      guardians: snap.guardians,
      devices: snap.devices,
      enrollments: snap.enrollments,
      securityAlerts: snap.securityAlerts || [],
      activityLogs: snap.activityLogs.slice(0, 50),
      auditLogs: snap.auditLogs.slice(0, 50),
      healthSummary: health,
      unifiedCounts: m2AuthoritativeModuleRegistryService.getApplicationCounts('PART_2'),
      syncHealth: m2AuthoritativeModuleRegistryService.getSyncHealthStatus(),
    });
  });

  // 4. GET /config — Public Endpoint Discovery (Zero Secrets)
  router.get('/config', (req, res) => {
    const cfg = m2UniversalChildTrackingApiProvider.getPublicDiscoveryConfig();
    const host = req.get('host');
    const resolvedActive =
      host &&
      (cfg.activeEndpoint.startsWith('/') ||
        cfg.activeEndpoint.includes('m2-master.internal'))
        ? `${req.protocol}://${host}/api/m2-child-tracking`
        : cfg.activeEndpoint;
    res.json({
      success: true,
      config: {
        ...cfg,
        activeEndpoint: resolvedActive,
      },
    });
  });

  // 5. PUT /config — Father-Protected Central Configuration Mutation
  router.put('/config', requireOwnerAuth, requireTrackerAccess, (req, res) => {
    const result = m2UniversalChildTrackingApiProvider.updateApiConfig(
      req.body || {},
      ownerEmail,
      'OWNER_ADMIN'
    );
    if (!result.success) {
      return res.status(400).json(result);
    }
    res.json(result);
  });

  // 6. POST /test — API Connection & Credential Diagnostics
  router.post('/test', async (req, res) => {
    const token = extractBearerToken(req);
    const result = await m2UniversalChildTrackingApiProvider.testApiConnection({
      endpoint: req.body?.endpoint,
      appRegistrationId: req.body?.appRegistrationId,
      accessToken: token,
    });
    res.status(result.success ? 200 : 401).json(result);
  });

  // 7. POST /apps/register — Register Child App (returns unique App ID & scoped ephemeral credentials)
  router.post('/apps/register', (req, res) => {
    const {
      appName,
      packageIdentity,
      appVersion,
      platform,
      classification,
      familyScopeId,
      trackingEnabled,
      autoVerifyIdentity,
      appUrl,
      description,
    } = req.body || {};
    if (!appName || typeof appName !== 'string' || !packageIdentity || typeof packageIdentity !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'appName and packageIdentity strings are required.',
      });
    }
    const result = m2UniversalChildTrackingApiProvider.registerChildApp({
      appName,
      packageIdentity,
      appVersion,
      appUrl,
      description,
      platform,
      classification,
      familyScopeId,
      trackingEnabled,
      autoVerifyIdentity,
    });
    res.status(201).json({
      success: true,
      app: result.app,
      ephemeralCredentials: {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      },
    });
  });

  // =========================================================================
  // DUAL APP REGISTRATION SYSTEM (MANUAL + JSON IMPORT) — /registration/*
  // Uses true Node CSPRNG (crypto.randomBytes), SHA-256 digest & timingSafeEqual
  // =========================================================================
  const generateNodeOneTimeToken = () => `m2ot_${crypto.randomBytes(24).toString('hex')}`;
  const hashNodeSha256Hex = (token: string) =>
    crypto.createHash('sha256').update(token, 'utf8').digest('hex');
  const timingSafeHexEqual = (expectedHex: string, actualHex: string) => {
    if (!expectedHex || !actualHex || expectedHex.length !== actualHex.length) return false;
    const bufA = Buffer.from(expectedHex, 'utf8');
    const bufB = Buffer.from(actualHex, 'utf8');
    return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
  };
  const resolveRequestApiBaseEndpoint = (req: Request): string => {
    const cfg = m2UniversalChildTrackingApiProvider.getPublicDiscoveryConfig();
    const host = req.get('host');
    if (
      host &&
      (cfg.activeEndpoint.startsWith('/') || cfg.activeEndpoint.includes('m2-master.internal'))
    ) {
      return `${req.protocol}://${host}/api/m2-child-tracking`;
    }
    return cfg.activeEndpoint.replace(/\/+$/, '');
  };

  // POST /registration/challenge — Issue single-use CSPRNG challenge for trusted-source manifest verification
  router.post('/registration/challenge', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const packageHint =
      typeof req.body?.packageId === 'string' ? req.body.packageId : undefined;
    const challenge = accessService.issueRegistrationChallenge(packageHint);
    res.status(201).json({
      success: true,
      challenge: {
        challengeId: challenge.challengeId,
        nonce: challenge.nonce,
        expiresAt: new Date(challenge.expiresAt).toISOString(),
      },
    });
  });

  // Helper: verifies either an unlocked Tracker Admin Session OR a signed trusted-source registration challenge
  const verifyAdminOrChallengeSource = (
    req: Request,
    rawPayloadString: string
  ): {
    authorized: boolean;
    statusCode?: number;
    error?: string;
    reasonCode?: string;
    method?: 'CHALLENGE_HMAC' | 'ADMIN_SESSION';
  } => {
    const challengeId = req.headers['x-m2-challenge-id'];
    const challengeNonce = req.headers['x-m2-challenge-nonce'];
    const signatureHex = req.headers['x-m2-manifest-signature'];

    if (
      typeof challengeId === 'string' &&
      typeof challengeNonce === 'string' &&
      typeof signatureHex === 'string'
    ) {
      const check = accessService.verifyAndConsumeChallenge({
        challengeId,
        nonce: challengeNonce,
        signatureHex,
        rawPayloadString,
      });
      if (!check.valid) {
        return {
          authorized: false,
          statusCode: 403,
          reasonCode: 'UNTRUSTED_MANIFEST_SOURCE',
          error: check.reason || 'Manifest source authentication failed.',
        };
      }
      return { authorized: true, method: 'CHALLENGE_HMAC' };
    }

    if (!strictAccess && !accessService.isConfigured()) {
      return { authorized: true, method: 'ADMIN_SESSION' };
    }

    const sessionToken = extractTrackerSessionToken(req);
    const verified = accessService.verifySession(sessionToken, true);
    if (!verified) {
      return {
        authorized: false,
        statusCode: 401,
        reasonCode: accessService.isConfigured() ? 'TRACKER_LOCKED' : 'TRACKER_SETUP_REQUIRED',
        error: 'Unlock the Father Tracking Module or provide a valid signed registration challenge.',
      };
    }
    return { authorized: true, method: 'ADMIN_SESSION' };
  };

  // POST /registration/validate — Validate & preview single or bulk JSON without writing
  router.post('/registration/validate', requireTrackerAccess, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const rawPayload =
      typeof req.body?.rawJson === 'string'
        ? req.body.rawJson
        : req.body?.payload !== undefined
        ? req.body.payload
        : req.body;
    const report = m2UniversalChildTrackingApiProvider.validateAndPreviewJsonImport(rawPayload, {
      strictOwnerOrgValidation: strictIdentity,
      trustedSourceVerified: true,
    });
    res.status(report.syntaxValid ? 200 : 400).json({
      success: report.syntaxValid,
      report,
    });
  });

  // POST /registration/manual — Single app registration through Central Registration Engine
  router.post('/registration/manual', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const rawStr = JSON.stringify(req.body || {});
    const authCheck = verifyAdminOrChallengeSource(req, rawStr);
    if (!authCheck.authorized) {
      return res.status(authCheck.statusCode || 401).json({
        success: false,
        reasonCode: authCheck.reasonCode,
        error: authCheck.error,
      });
    }
    const apiBaseEndpoint = resolveRequestApiBaseEndpoint(req);
    const result = m2UniversalChildTrackingApiProvider.registerAppCentral(
      req.body || {},
      'MANUAL',
      {
        actor: ownerEmail || 'Owner Super Admin',
        apiBaseEndpoint,
        generateOneTimeToken: generateNodeOneTimeToken,
        hashTokenSha256: hashNodeSha256Hex,
        strictOwnerOrgValidation: strictIdentity,
        trustedSourceVerified: true,
        trustedSourceMethod: authCheck.method,
      }
    );
    if (!result.success) {
      return res.status(result.isDuplicate ? 409 : 400).json(result);
    }
    res.status(201).json(result);
  });

  // POST /registration/import — Single or bulk JSON import through Central Registration Engine
  router.post('/registration/import', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const apiBaseEndpoint = resolveRequestApiBaseEndpoint(req);
    const rawPayload =
      typeof req.body?.rawJson === 'string'
        ? req.body.rawJson
        : req.body?.payload !== undefined
        ? req.body.payload
        : req.body;
    const rawStr =
      typeof rawPayload === 'string' ? rawPayload : JSON.stringify(rawPayload ?? {});
    const authCheck = verifyAdminOrChallengeSource(req, rawStr);
    if (!authCheck.authorized) {
      return res.status(authCheck.statusCode || 401).json({
        success: false,
        reasonCode: authCheck.reasonCode,
        error: authCheck.error,
      });
    }
    const fileName =
      typeof req.body?.fileName === 'string' ? req.body.fileName.slice(0, 120) : undefined;

    const result = m2UniversalChildTrackingApiProvider.registerAppsBulkCentral(rawPayload, {
      actor: ownerEmail || 'Owner Super Admin',
      fileName,
      apiBaseEndpoint,
      generateOneTimeToken: generateNodeOneTimeToken,
      hashTokenSha256: hashNodeSha256Hex,
      strictOwnerOrgValidation: strictIdentity,
      trustedSourceVerified: true,
      trustedSourceMethod: authCheck.method,
    });
    if (result.syntaxError) {
      return res.status(400).json({
        success: false,
        error: result.syntaxError,
        batch: result.batch,
        connectors: [],
      });
    }
    res.status(result.success ? 201 : 409).json(result);
  });

  // POST /registration/:appId/recover — Safe update/recovery preserving original M2 App ID
  router.post('/registration/:appId/recover', requireTrackerAccess, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const result = m2UniversalChildTrackingApiProvider.recoverOrUpdateExistingRegistration(
      req.params.appId,
      req.body || {},
      ownerEmail || 'Owner Super Admin'
    );
    res.status(result.statusCode).json(result);
  });

  // POST /registration/pair — Authenticated Child App one-time token pairing exchange
  router.post('/registration/pair', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const { appId, packageId, oneTimeAccessToken, deviceId } = req.body || {};
    const pairResult = m2UniversalChildTrackingApiProvider.pairChildAppWithConnectorToken({
      appId,
      packageId,
      oneTimeAccessToken,
      deviceId,
      hashTokenSha256: hashNodeSha256Hex,
      verifyHashEqual: timingSafeHexEqual,
    });
    res.status(pairResult.statusCode).json(pairResult);
  });

  // POST /registration/:appId/connector/rotate — Rotate connector one-time pairing token
  router.post('/registration/:appId/connector/rotate', requireOwnerAuth, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const apiBaseEndpoint = resolveRequestApiBaseEndpoint(req);
    const result = m2UniversalChildTrackingApiProvider.rotateConnectorToken(req.params.appId, {
      actor: ownerEmail || 'Owner Super Admin',
      apiBaseEndpoint,
      generateOneTimeToken: generateNodeOneTimeToken,
      hashTokenSha256: hashNodeSha256Hex,
    });
    if (!result.success) {
      return res.status(404).json(result);
    }
    res.json(result);
  });

  // POST /registration/:appId/connector/revoke — Revoke connector token & credentials immediately
  router.post('/registration/:appId/connector/revoke', requireOwnerAuth, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const reason =
      typeof req.body?.reason === 'string' && req.body.reason.trim()
        ? req.body.reason.trim().slice(0, 240)
        : 'Revoked by administrator';
    const result = m2UniversalChildTrackingApiProvider.revokeConnectorToken(
      req.params.appId,
      ownerEmail || 'Owner Super Admin',
      reason
    );
    if (!result.success) {
      return res.status(404).json(result);
    }
    res.json(result);
  });

  // GET /registration/history — Sanitized registration audit trail & bulk import batch summaries
  router.get('/registration/history', requireTrackerAccess, (req, res) => {
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50));
    res.json({
      success: true,
      history: m2UniversalChildTrackingApiProvider.getRegistrationHistory(limit),
      batches: m2UniversalChildTrackingApiProvider.getImportBatches(25),
    });
  });

  // GET /maps/markers — Real, valid, consent-permitted geolocation markers (protected admin view)
  router.get('/maps/markers', requireTrackerAccess, (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      success: true,
      ...m2UniversalChildTrackingApiProvider.getMapMarkersData(),
    });
  });

  // =========================================================================
  // UNIFIED TRACKING ECOSYSTEM SYNC (/ecosystem/state & /ecosystem/events SSE)
  // Single authoritative state across Dashboard, Control Panel, Child Tracker,
  // Global Communication, and Satellite — ZERO secrets exposed.
  // =========================================================================
  router.get('/ecosystem/state', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const persistence = accessService.getPersistenceStats();
    const googleMapsConfigured = Boolean(process.env.VITE_GOOGLE_MAPS_API_KEY?.trim());
    const snapshot = m2UniversalChildTrackingApiProvider.getEcosystemSnapshot({
      googleMapsConfigured,
      durablePersistenceEnabled: persistence.durablePersistenceEnabled,
    });
    res.json({
      success: true,
      snapshot,
      persistence,
    });
  });

  router.get('/ecosystem/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-store, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    if (typeof (res as any).flushHeaders === 'function') {
      (res as any).flushHeaders();
    }

    const sendEvent = (eventName: string, payload: unknown) => {
      try {
        res.write(`event: ${eventName}\n`);
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      } catch {
        // Ignore broken pipe writes
      }
    };

    const persistence = accessService.getPersistenceStats();
    const initialSnap = m2UniversalChildTrackingApiProvider.getEcosystemSnapshot({
      googleMapsConfigured: Boolean(process.env.VITE_GOOGLE_MAPS_API_KEY?.trim()),
      durablePersistenceEnabled: persistence.durablePersistenceEnabled,
    });
    sendEvent('connected', {
      revision: initialSnap.revision,
      generatedAt: initialSnap.generatedAt,
      statusHeadline: initialSnap.statusHeadline,
    });

    const unsubscribe = m2TrackingEcosystemEventBus.subscribe((evt) => {
      sendEvent('ecosystem_event', evt);
    });

    const keepaliveTimer = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(keepaliveTimer);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(keepaliveTimer);
      unsubscribe();
    });
  });

  // Helper: Enforces tenant/app isolation whenever a Child App Bearer token or explicit app scope header is presented
  const enforceChildAppScopeIfTokenPresent = (
    req: Request,
    targetAppId: string
  ): { allowed: boolean; status?: number; reasonCode?: string; error?: string } => {
    const token = extractBearerToken(req);
    const claimedAppId =
      (req.headers['x-m2-child-app-id'] as string | undefined) ||
      (typeof req.query?.appRegistrationId === 'string' ? req.query.appRegistrationId : undefined);

    if (claimedAppId && claimedAppId !== targetAppId) {
      return {
        allowed: false,
        status: 403,
        reasonCode: 'CROSS_APP_ACCESS_DENIED',
        error: `Tenant isolation violation: App ${claimedAppId} cannot access telemetry for ${targetAppId}.`,
      };
    }

    if (token) {
      const snap = m2UniversalChildTrackingApiProvider.getSnapshot();
      const tokenHash = hashCredentialSync(token);
      const tokenOwner = snap.registeredApps.find((a) => a.credential.accessTokenHash === tokenHash);
      if (tokenOwner && tokenOwner.appRegistrationId !== targetAppId) {
        return {
          allowed: false,
          status: 403,
          reasonCode: 'CROSS_APP_ACCESS_DENIED',
          error: `Cross-app token rejected: Credentials for ${tokenOwner.appRegistrationId} cannot access ${targetAppId}.`,
        };
      }
      const targetApp = snap.registeredApps.find((a) => a.appRegistrationId === targetAppId);
      if (!targetApp) {
        return { allowed: false, status: 404, reasonCode: 'NOT_FOUND', error: 'Child App registration not found.' };
      }
      const auth = verifyChildAppAuthorization(targetApp, token, Date.now(), {
        requireTrackingEnabled: false,
        allowDisconnected: true,
      });
      if (!auth.authorized) {
        return {
          allowed: false,
          status: 401,
          reasonCode: auth.reasonCode,
          error: auth.reasonMessage,
        };
      }
    }

    return { allowed: true };
  };

  // 7b. GET /apps — List All Registered Child App Monitoring Cards + Dashboard Summary (Zero Secrets)
  router.get('/apps', (req, res) => {
    const token = extractBearerToken(req);
    let scopedAppId: string | undefined =
      (req.headers['x-m2-child-app-id'] as string | undefined) ||
      (typeof req.query?.appRegistrationId === 'string' ? req.query.appRegistrationId : undefined);

    if (token) {
      const snap = m2UniversalChildTrackingApiProvider.getSnapshot();
      const tokenHash = hashCredentialSync(token);
      const ownerApp = snap.registeredApps.find((a) => a.credential.accessTokenHash === tokenHash);
      if (!ownerApp) {
        return res.status(401).json({
          success: false,
          reasonCode: 'INVALID_ACCESS_TOKEN',
          error: 'Presented Bearer token is invalid or unrecognized.',
        });
      }
      if (scopedAppId && scopedAppId !== ownerApp.appRegistrationId) {
        return res.status(403).json({
          success: false,
          reasonCode: 'CROSS_APP_ACCESS_DENIED',
          error: 'Cross-app listing rejected by tenant isolation.',
        });
      }
      scopedAppId = ownerApp.appRegistrationId;
    }

    const result = m2UniversalChildTrackingApiProvider.listChildAppsMonitoringCards({
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      platform: typeof req.query.platform === 'string' ? req.query.platform : undefined,
      environment: typeof req.query.environment === 'string' ? req.query.environment : undefined,
      registeredFrom:
        typeof req.query.registeredFrom === 'string' ? req.query.registeredFrom : undefined,
      registeredTo: typeof req.query.registeredTo === 'string' ? req.query.registeredTo : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      sort: (req.query.sort as any) || undefined,
      appRegistrationIdScope: scopedAppId,
    });
    res.json({
      success: true,
      summary: result.summary,
      unifiedCounts: m2AuthoritativeModuleRegistryService.getApplicationCounts('PART_2'),
      syncHealth: m2AuthoritativeModuleRegistryService.getSyncHealthStatus(),
      apps: result.apps,
    });
  });

  // GET /apps/:appId/dashboard — Complete Individual Child App Dashboard (19 required fields + histories)
  router.get('/apps/:appId/dashboard', requireTrackerAccess, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const result = m2UniversalChildTrackingApiProvider.getIndividualAppDashboard(req.params.appId);
    res.status(result.statusCode).json(result);
  });

  // 8. GET /apps/:appId — View Child App Details + Monitoring Card
  router.get('/apps/:appId', (req, res) => {
    const scopeCheck = enforceChildAppScopeIfTokenPresent(req, req.params.appId);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({
        success: false,
        reasonCode: scopeCheck.reasonCode,
        error: scopeCheck.error,
      });
    }
    const details = m2UniversalChildTrackingApiProvider.getChildAppDetails(req.params.appId);
    if (!details) {
      return res.status(404).json({ success: false, error: 'Child App registration not found.' });
    }
    const card = m2UniversalChildTrackingApiProvider.buildChildAppMonitoringCard(details.app);
    res.json({ success: true, details, card });
  });

  // 8b. PUT /apps/:appId — Update Child App Registration In Place
  router.put('/apps/:appId', (req, res) => {
    const result = m2UniversalChildTrackingApiProvider.updateChildAppRegistration(
      req.params.appId,
      req.body || {}
    );
    if (!result.success) {
      return res.status(result.error?.includes('not found') ? 404 : 400).json(result);
    }
    res.json(result);
  });

  // 8b-1. GET /apps/:appId/heartbeat — Real Heartbeat & Online Health Telemetry
  router.get('/apps/:appId/heartbeat', (req, res) => {
    const scopeCheck = enforceChildAppScopeIfTokenPresent(req, req.params.appId);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({
        success: false,
        reasonCode: scopeCheck.reasonCode,
        error: scopeCheck.error,
      });
    }
    const result = m2UniversalChildTrackingApiProvider.getChildAppHeartbeatStatus(req.params.appId);
    if (!result.success) {
      return res.status(404).json(result);
    }
    res.json(result);
  });

  // 8b-2. POST /apps/:appId/heartbeat — Record Verified Child App Heartbeat Check-In
  router.post('/apps/:appId/heartbeat', (req, res) => {
    const token = extractBearerToken(req);
    const scopeCheck = enforceChildAppScopeIfTokenPresent(req, req.params.appId);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({
        success: false,
        reasonCode: scopeCheck.reasonCode,
        error: scopeCheck.error,
      });
    }
    const body = req.body || {};
    const result = m2UniversalChildTrackingApiProvider.recordChildAppHeartbeat(req.params.appId, {
      latencyMs: typeof body.latencyMs === 'number' ? body.latencyMs : undefined,
      deviceId: typeof body.deviceId === 'string' ? body.deviceId : undefined,
      batteryPct: typeof body.batteryPct === 'number' ? body.batteryPct : undefined,
      networkType: typeof body.networkType === 'string' ? body.networkType : undefined,
      recordedAt: typeof body.recordedAt === 'string' ? body.recordedAt : undefined,
      accessToken: token,
      requireToken: Boolean(body.requireToken),
    });
    res.status(result.statusCode).json(result);
  });

  // 8b-3. GET /apps/:appId/location — Authorized Satellite Location & Privacy Classification
  router.get('/apps/:appId/location', (req, res) => {
    const scopeCheck = enforceChildAppScopeIfTokenPresent(req, req.params.appId);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({
        success: false,
        reasonCode: scopeCheck.reasonCode,
        error: scopeCheck.error,
      });
    }
    const token = extractBearerToken(req);
    const result = m2UniversalChildTrackingApiProvider.getChildAppLocationTelemetry(req.params.appId, {
      actorRole: token ? 'CHILD_APP' : 'OWNER_ADMIN',
      requesterAppId:
        (req.headers['x-m2-child-app-id'] as string | undefined) ||
        (typeof req.query?.appRegistrationId === 'string' ? req.query.appRegistrationId : req.params.appId),
      accessToken: token,
    });
    if (!result.allowed) {
      return res.status(result.statusCode).json({
        success: false,
        reasonCode: result.reasonCode,
        error: result.error,
      });
    }
    res.json({
      success: true,
      locationStatus: result.location?.locationStatus,
      location: result.location,
      history: result.history || [],
    });
  });

  // 8c. POST /apps/:appId/connect — Connect Child App to M2 Tracking API
  router.post('/apps/:appId/connect', (req, res) => {
    const result = m2UniversalChildTrackingApiProvider.connectChildApp(req.params.appId);
    if (!result.success) {
      return res.status(result.error?.includes('registered') ? 404 : 401).json(result);
    }
    res.json(result);
  });

  // 8d. POST /apps/:appId/disconnect — Disconnect Child App from M2 Tracking API
  router.post('/apps/:appId/disconnect', (req, res) => {
    const result = m2UniversalChildTrackingApiProvider.disconnectChildApp(
      req.params.appId,
      req.body?.reason,
      ownerEmail
    );
    if (!result.success) {
      return res.status(404).json(result);
    }
    res.json(result);
  });

  // 8d-1. POST /apps/:appId/reconnect — Reconnect Child App with Real Handshake (Tracking Remains INACTIVE)
  router.post('/apps/:appId/reconnect', (req, res) => {
    const body = req.body || {};
    const result = m2UniversalChildTrackingApiProvider.reconnectChildAppWithHandshake(
      req.params.appId,
      {
        endpointUrl: body.endpointUrl,
        apiIdentifier: body.apiIdentifier,
        apiVersion: body.apiVersion,
        actorEmail: ownerEmail,
      }
    );
    res.status(result.statusCode).json(result);
  });

  // 8d-2. DELETE /apps/:appId/connection — Super Admin Permanent Connection Deletion
  router.delete('/apps/:appId/connection', requireOwnerAuth, (req, res) => {
    const result = m2UniversalChildTrackingApiProvider.deleteChildAppConnectionPermanently(
      req.params.appId,
      ownerEmail,
      req.body?.reason
    );
    if (!result.success) {
      return res.status(result.statusCode).json(result);
    }
    const { summary } = m2UniversalChildTrackingApiProvider.listChildAppsMonitoringCards();
    res.json({
      ...result,
      summary,
      message: `Permanently deleted connection for "${result.appName}" (${result.deletedAppId}).`,
    });
  });

  // 8e. POST /apps/:appId/stop-tracking — Stop Active Satellite Tracking Cleanly
  router.post('/apps/:appId/stop-tracking', (req, res) => {
    const result = m2UniversalChildTrackingApiProvider.stopChildAppTracking(
      req.params.appId,
      ownerEmail,
      req.body?.reason
    );
    if (!result.success) {
      return res.status(404).json(result);
    }
    res.json(result);
  });

  // 8f. GET /apps/:appId/eligibility — Evaluate 6-Gate Satellite Tracking Readiness
  router.get('/apps/:appId/eligibility', (req, res) => {
    const eligibility = m2UniversalChildTrackingApiProvider.evaluateSatelliteTrackingEligibility(
      req.params.appId
    );
    if (!eligibility.app) {
      return res.status(404).json({ success: false, error: 'Child App registration not found.' });
    }
    res.json({ success: true, ...eligibility });
  });

  // 8g. POST /apps/:appId/authorize-tracking — Grant Explicit Guardian Consent + Location Permission
  router.post('/apps/:appId/authorize-tracking', (req, res) => {
    const result = m2UniversalChildTrackingApiProvider.activateAuthorizedTrackingForApp(
      req.params.appId,
      req.body || {}
    );
    if (!result.success) {
      return res.status(400).json(result);
    }
    const eligibility = m2UniversalChildTrackingApiProvider.evaluateSatelliteTrackingEligibility(
      req.params.appId
    );
    res.json({ success: true, eligibility });
  });

  // 9. POST /apps/:appId/approve — Father-Protected App Approval
  router.post('/apps/:appId/approve', requireOwnerAuth, (req, res) => {
    const result = m2UniversalChildTrackingApiProvider.approveChildApp(
      req.params.appId,
      ownerEmail,
      req.body?.reason
    );
    if (!result.success) {
      return res.status(result.error?.includes('not found') ? 404 : 400).json(result);
    }
    res.json(result);
  });

  // 10. POST /apps/:appId/suspend — Father-Protected App Suspension
  router.post('/apps/:appId/suspend', requireOwnerAuth, (req, res) => {
    const result = m2UniversalChildTrackingApiProvider.suspendChildApp(
      req.params.appId,
      ownerEmail,
      req.body?.reason
    );
    if (!result.success) {
      return res.status(result.error?.includes('not found') ? 404 : 400).json(result);
    }
    res.json(result);
  });

  // 11. POST /apps/:appId/revoke — Father-Protected Immediate Credential Revocation
  router.post('/apps/:appId/revoke', requireOwnerAuth, (req, res) => {
    const result = m2UniversalChildTrackingApiProvider.revokeChildAppCredentials(
      req.params.appId,
      ownerEmail,
      req.body?.reason
    );
    if (!result.success) {
      return res.status(404).json(result);
    }
    res.json(result);
  });

  // 12. POST /apps/:appId/rotate — Rotate App Credentials
  router.post('/apps/:appId/rotate', (req, res) => {
    const refreshToken = req.body?.refreshToken;
    if (!refreshToken) {
      return requireOwnerAuth(req, res, () => {
        const adminRes = m2UniversalChildTrackingApiProvider.rotateAppCredentials(req.params.appId, {
          actorRole: 'OWNER_ADMIN',
          actorEmail: ownerEmail,
        });
        return res.status(adminRes.success ? 200 : 401).json(adminRes);
      });
    }
    const result = m2UniversalChildTrackingApiProvider.rotateAppCredentials(req.params.appId, {
      presentedRefreshToken: refreshToken,
      actorRole: 'CHILD_APP',
      actorEmail: req.params.appId,
    });
    if (!result.success) {
      return res.status(401).json(result);
    }
    res.json(result);
  });

  // 13. POST /tokens/refresh — Dedicated Token Refresh Endpoint
  router.post('/tokens/refresh', (req, res) => {
    const { appRegistrationId, refreshToken } = req.body || {};
    if (!appRegistrationId || !refreshToken) {
      return res.status(400).json({
        success: false,
        error: 'appRegistrationId and refreshToken are required.',
      });
    }
    const result = m2UniversalChildTrackingApiProvider.rotateAppCredentials(appRegistrationId, {
      presentedRefreshToken: refreshToken,
      actorRole: 'CHILD_APP',
      actorEmail: appRegistrationId,
    });
    if (!result.success) {
      return res.status(401).json(result);
    }
    res.json(result);
  });

  // 14. POST /auth/authenticate — Child App Bearer Verification
  router.post('/auth/authenticate', (req, res) => {
    const token = extractBearerToken(req);
    const appRegistrationId = req.body?.appRegistrationId;
    if (!appRegistrationId || typeof appRegistrationId !== 'string') {
      return res.status(400).json({ success: false, error: 'appRegistrationId is required.' });
    }
    const snap = m2UniversalChildTrackingApiProvider.getSnapshot();
    const app = snap.registeredApps.find((a) => a.appRegistrationId === appRegistrationId);
    const check = verifyChildAppAuthorization(app, token, Date.now(), {
      requireTrackingEnabled: false,
    });
    if (!check.authorized || !app) {
      m2UniversalChildTrackingApiProvider.raiseSecurityAlert({
        severity: 'CRITICAL',
        category: 'UNAUTHORIZED_ACCESS',
        targetId: appRegistrationId,
        familyScopeId: app?.familyScopeId,
        message: `Authentication failed for ${appRegistrationId}: ${check.reasonCode}`,
      });
      m2UniversalChildTrackingApiProvider.internalCommitMutation();
      return res.status(401).json({
        success: false,
        authenticated: false,
        reasonCode: check.reasonCode,
        error: check.reasonMessage,
      });
    }
    res.json({
      success: true,
      authenticated: true,
      appRegistrationId: app.appRegistrationId,
      authStatus: app.authStatus,
      expiresAt: app.credential.accessTokenExpiresAt,
    });
  });

  // 15. POST /guardians/authorize — Guardian MFA, Ownership, Consent & Expiry Authorization
  router.post('/guardians/authorize', (req, res) => {
    const body = req.body || {};
    const result = m2UniversalChildTrackingApiProvider.authorizeGuardianForChild({
      guardianId: body.guardianId,
      fullName: body.fullName,
      email: body.email,
      role: body.role,
      familyScopeId: body.familyScopeId,
      childId: body.childId,
      appRegistrationId: body.appRegistrationId,
      deviceId: body.deviceId,
      mfaVerified: Boolean(body.mfaVerified),
      consentGranted: Boolean(body.consentGranted),
      expiresInHours:
        typeof body.expiresInHours === 'number' ? body.expiresInHours : undefined,
    });
    if (!result.success) {
      const status = result.error?.includes('Cross-family') ? 403 : 400;
      return res.status(status).json(result);
    }
    res.json(result);
  });

  // 16. POST /guardians/revoke — Immediate Guardian Permission Revocation
  router.post('/guardians/revoke', (req, res) => {
    const { guardianId, childId, deviceId, reason } = req.body || {};
    if (!guardianId) {
      return res.status(400).json({ success: false, error: 'guardianId is required.' });
    }
    const result = m2UniversalChildTrackingApiProvider.revokeGuardianChildAuthorization({
      guardianId,
      childId,
      deviceId,
      actorEmail: guardianId,
      reason,
    });
    if (!result.success) {
      return res.status(404).json(result);
    }
    res.json(result);
  });

  // 17. POST /devices/enroll — Enroll & Pair Authorized Device under App & Guardian
  router.post('/devices/enroll', (req, res) => {
    const accessToken = extractBearerToken(req);
    const body = req.body || {};
    if (!body.appRegistrationId || !body.guardianId || !body.childId || !body.deviceName) {
      return res.status(400).json({
        success: false,
        error: 'appRegistrationId, guardianId, childId, and deviceName are required.',
      });
    }
    const result = m2UniversalChildTrackingApiProvider.enrollAuthorizedDevice({
      appRegistrationId: body.appRegistrationId,
      accessToken: accessToken || '',
      guardianId: body.guardianId,
      childId: body.childId,
      childDisplayName: body.childDisplayName || body.childId,
      deviceName: body.deviceName,
      platform: body.platform,
      osVersion: body.osVersion,
      permissions: body.permissions,
    });
    if (!result.success) {
      const status = result.reasonCode?.includes('CROSS') ? 403 : 401;
      return res.status(status).json(result);
    }
    res.status(201).json(result);
  });

  // 18. GET /devices/:deviceId/status — Device Status & Health (Family/Token Isolated)
  router.get('/devices/:deviceId/status', (req, res) => {
    const accessToken = extractBearerToken(req);
    const actorRole =
      (req.query.actorRole as 'PARENT' | 'GUARDIAN' | 'OWNER_ADMIN' | 'CHILD_APP') ||
      (accessToken ? 'CHILD_APP' : 'PARENT');

    const runQuery = () => {
      const result = m2UniversalChildTrackingEngine.getDeviceStatusForAuthorizedActor({
        deviceId: req.params.deviceId,
        actorRole,
        guardianId: req.query.guardianId as string | undefined,
        appRegistrationId: req.query.appRegistrationId as string | undefined,
        accessToken,
      });
      if (!result.allowed) {
        const status =
          result.reasonCode === 'DEVICE_NOT_FOUND'
            ? 404
            : result.reasonCode?.includes('CROSS') || result.reasonCode?.includes('REVOKED') || result.reasonCode?.includes('EXPIRED')
            ? 403
            : 401;
        return res.status(status).json(result);
      }
      res.json({ success: true, ...result });
    };

    if (actorRole === 'OWNER_ADMIN') {
      return requireOwnerAuth(req, res, runQuery);
    }
    runQuery();
  });

  // 19. PUT /devices/:deviceId/status — Update Device Online/Offline/Standby State
  router.put('/devices/:deviceId/status', (req, res) => {
    const accessToken = extractBearerToken(req) || '';
    const { appRegistrationId, onlineStatus } = req.body || {};
    if (!appRegistrationId || !onlineStatus) {
      return res.status(400).json({ success: false, error: 'appRegistrationId and onlineStatus are required.' });
    }
    const result = m2UniversalChildTrackingEngine.setDeviceOnlineStatus(
      req.params.deviceId,
      appRegistrationId,
      accessToken,
      onlineStatus
    );
    if (!result.success) {
      return res.status(401).json(result);
    }
    res.json(result);
  });

  // 20. PUT /permissions — Update Guardian Tracking Permissions
  router.put('/permissions', (req, res) => {
    const { deviceId, guardianId, ...patch } = req.body || {};
    if (!deviceId || !guardianId) {
      return res.status(400).json({ success: false, error: 'deviceId and guardianId are required.' });
    }
    const result = m2UniversalChildTrackingEngine.updateDevicePermissionsByGuardian(
      deviceId,
      guardianId,
      patch
    );
    if (!result.success) {
      const status = result.error?.includes('Cross-') ? 403 : 400;
      return res.status(status).json(result);
    }
    res.json(result);
  });

  // 21. POST /enrollment/run-seven-steps — Complete 7-Step Enrollment Pipeline
  router.post('/enrollment/run-seven-steps', (req, res) => {
    const result = m2UniversalChildTrackingApiProvider.runCompleteSevenStepEnrollment(req.body || {});
    if (!result.success) {
      return res.status(400).json(result);
    }
    res.status(201).json(result);
  });

  // 22. POST /tracking/location — Authorized Location Ingestion (Schema + Token + Consent + Family Isolation)
  router.post('/tracking/location', (req, res) => {
    const schemaCheck = validateLocationPayload(req.body);
    if (!schemaCheck.valid) {
      return res.status(400).json({
        success: false,
        reasonCode: 'INVALID_LOCATION_PAYLOAD',
        error: schemaCheck.error,
      });
    }
    const accessToken = extractBearerToken(req) || '';
    const result = m2UniversalChildTrackingEngine.recordGpsLocationUpdate({
      ...(req.body || {}),
      accessToken,
    });
    if (!result.success) {
      const status =
        result.reasonCode?.includes('CROSS') ||
        result.reasonCode?.includes('PERMISSION') ||
        result.reasonCode?.includes('EXPIRED')
          ? 403
          : 401;
      return res.status(status).json(result);
    }
    res.json(result);
  });

  // 23. GET /tracking/history/:deviceId — Authorized Location History Retrieval
  router.get('/tracking/history/:deviceId', (req, res) => {
    const accessToken = extractBearerToken(req);
    const actorRole =
      (req.query.actorRole as 'PARENT' | 'GUARDIAN' | 'OWNER_ADMIN' | 'CHILD_APP') ||
      (accessToken ? 'CHILD_APP' : 'PARENT');

    const runHistory = () => {
      const result = m2UniversalChildTrackingEngine.getTrackingHistoryForAuthorizedActor({
        deviceId: req.params.deviceId,
        actorRole,
        guardianId: req.query.guardianId as string | undefined,
        appRegistrationId: req.query.appRegistrationId as string | undefined,
        accessToken,
      });
      if (!result.allowed) {
        const status =
          result.reasonCode === 'DEVICE_NOT_FOUND'
            ? 404
            : result.reasonCode?.includes('CROSS') ||
              result.reasonCode?.includes('EXPIRED') ||
              result.reasonCode?.includes('REVOKED') ||
              result.reasonCode?.includes('GUARDIAN')
            ? 403
            : 401;
        return res.status(status).json(result);
      }
      res.json({ success: true, ...result });
    };

    if (actorRole === 'OWNER_ADMIN') {
      return requireOwnerAuth(req, res, runHistory);
    }
    runHistory();
  });

  // 24. POST /alerts/:alertId/resolve — Father-Protected Security Alert Resolution
  router.post('/alerts/:alertId/resolve', requireOwnerAuth, (req, res) => {
    const resolved = m2UniversalChildTrackingApiProvider.resolveSecurityAlert(
      req.params.alertId,
      ownerEmail
    );
    if (!resolved) {
      return res.status(404).json({ success: false, error: 'Security alert not found.' });
    }
    res.json({ success: true });
  });

  // 25. POST /retention/purge — Father-Protected Data Retention Policy Sweep
  router.post('/retention/purge', requireOwnerAuth, (req, res) => {
    const result = m2UniversalChildTrackingApiProvider.applyRetentionAndDeletionPolicy({
      maxAgeDays: req.body?.maxAgeDays,
      deleteDeviceId: req.body?.deleteDeviceId,
      actorEmail: ownerEmail,
    });
    res.json({ success: true, ...result });
  });

  // 26. POST /future-app/prepare — Future Child App Connector Auto-Generation
  router.post('/future-app/prepare', (req, res) => {
    const prepared = m2UniversalChildTrackingConnector.prepareFutureChildAppIntegration(req.body || {});
    res.json({ success: true, integration: prepared });
  });

  // 27. GET /generator/templates — Supported platforms, presets, and feature flags for Child App Generator
  router.get('/generator/templates', (_req, res) => {
    const templates = getChildTrackingAppGeneratorTemplates();
    const cfg = m2UniversalChildTrackingApiProvider.getApiConfig();
    res.json({
      success: true,
      defaultEndpoint: cfg.activeEndpoint,
      templates,
    });
  });

  // 28. POST /generator/generate — Generate & Register Full API Child Tracking App Bundle (Zero Secrets)
  router.post('/generator/generate', (req, res) => {
    const body = req.body || {};
    const cfg = m2UniversalChildTrackingApiProvider.getApiConfig();

    // If caller left customApiEndpoint blank and default is internal placeholder, resolve live host URL
    let resolvedEndpoint =
      typeof body.customApiEndpoint === 'string' && body.customApiEndpoint.trim()
        ? body.customApiEndpoint.trim()
        : cfg.activeEndpoint;

    if (
      resolvedEndpoint.includes('m2-master.internal') ||
      resolvedEndpoint.startsWith('/')
    ) {
      const host = req.get('host');
      if (host) {
        resolvedEndpoint = `${req.protocol}://${host}/api/m2-child-tracking`;
      }
    }

    const result = generateChildTrackingAppBundle({
      appName: body.appName,
      appVersion: body.appVersion,
      packageIdentity: body.packageIdentity,
      platform: body.platform,
      familyScopeId: body.familyScopeId,
      customApiEndpoint: resolvedEndpoint,
      classification: body.classification,
      features: body.features,
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(201).json(result);
  });

  // 29. POST /api/generate — Obtain Official Public Tracking API Configuration (Zero Secrets)
  router.post('/api/generate', (req, res) => {
    const host = req.get('host');
    const origin = host ? `${req.protocol}://${host}` : undefined;
    const descriptor = m2UniversalChildTrackingApiProvider.generateTrackingApiDescriptor(
      req.body?.appRegistrationId,
      origin
    );
    res.json({ success: true, api: descriptor });
  });

  // 30. POST /connection/validate — Real Connection Contract & Authorization Handshake Validation
  router.post('/connection/validate', (req, res) => {
    const body = req.body || {};
    const accessToken = extractBearerToken(req);
    const result = m2UniversalChildTrackingApiProvider.validateExternalConnectionHandshake({
      endpointUrl: body.endpointUrl || body.baseUrl,
      apiIdentifier: body.apiIdentifier,
      apiVersion: body.apiVersion,
      appRegistrationId: body.appRegistrationId,
      accessToken,
      requireAuthToken: Boolean(body.requireAuthToken),
    });
    res.status(result.httpStatus).json(result);
  });

  // 31. GET /connector/manifest — M2-UCTC v1.0.0 Package Manifest, Compatibility & File Inventory
  router.get('/connector/manifest', (_req, res) => {
    try {
      const meta = getM2UctcManifestMetadata();
      res.json({
        success: true,
        ...meta,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err instanceof Error ? err.message : 'Unable to read connector manifest.',
      });
    }
  });

  // 32. GET /connector/export-zip — Download M2-Universal-Child-Tracking-Connector-v1.0.0.zip
  router.get('/connector/export-zip', async (_req, res) => {
    try {
      const built = await buildM2UctcPortableZip();
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${built.zipFilename}"`);
      res.setHeader('X-M2-UCTC-Version', built.packageVersion);
      res.setHeader('X-M2-Contract-Version', built.contractVersion);
      res.status(200).send(built.zipBuffer);
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err instanceof Error ? err.message : 'Failed to package M2-UCTC ZIP.',
      });
    }
  });

  // 33. POST /workspace/sync — Sync Manual Development Workspace Applications into Child Tracking Module
  router.post('/workspace/sync', (req, res) => {
    const rawProjects = req.body?.projects;
    const usingExplicitList = Array.isArray(rawProjects);
    const sourceList = usingExplicitList ? rawProjects : INITIAL_DEV_PROJECTS;

    const sanitized: ManualWorkspaceSyncInput[] = [];
    for (const raw of sourceList) {
      if (!raw || typeof raw !== 'object') continue;
      const item = raw as Record<string, unknown>;
      const id = typeof item.id === 'string' ? item.id.trim() : '';
      const name = typeof item.name === 'string' ? item.name.trim() : '';
      if (!id || !name || id.includes('..') || id.includes('/')) continue;
      sanitized.push({
        id,
        name: name.slice(0, 120),
        version:
          typeof item.version === 'string' && item.version.trim()
            ? item.version.trim().slice(0, 32)
            : '1.0.0',
        type: typeof item.type === 'string' ? item.type.trim().slice(0, 48) : 'Web App',
        targetPlatform:
          typeof item.targetPlatform === 'string' ? item.targetPlatform.trim() : 'Web',
        status:
          typeof item.status === 'string' &&
          ['ACTIVE', 'PAUSED', 'WARNING', 'ERROR', 'ARCHIVED', 'UNINSTALLED'].includes(item.status)
            ? (item.status as ManualWorkspaceSyncInput['status'])
            : 'ACTIVE',
        buildStatus:
          typeof item.buildStatus === 'string' &&
          ['READY', 'RUNNING', 'FAILED'].includes(item.buildStatus)
            ? (item.buildStatus as ManualWorkspaceSyncInput['buildStatus'])
            : 'READY',
        environment:
          typeof item.environment === 'string' &&
          ['Dev', 'Test', 'Staging', 'Prod'].includes(item.environment)
            ? (item.environment as ManualWorkspaceSyncInput['environment'])
            : 'Dev',
        tags: Array.isArray(item.tags)
          ? item.tags.filter((t): t is string => typeof t === 'string').slice(0, 12)
          : [],
        description: typeof item.description === 'string' ? item.description.slice(0, 400) : '',
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : undefined,
        lastModified: typeof item.lastModified === 'string' ? item.lastModified : undefined,
        isFrozen: Boolean(item.isFrozen),
      });
    }

    if (sanitized.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'At least one valid workspace application record (id, name) is required.',
      });
    }

    const syncRes = m2UniversalChildTrackingApiProvider.syncManualWorkspaceProjects(sanitized, {
      actor: ownerEmail,
      silent: false,
      syncStatusFromWorkspace: usingExplicitList,
    });
    const { summary } = m2UniversalChildTrackingApiProvider.listChildAppsMonitoringCards();
    res.status(200).json({
      success: true,
      ...syncRes,
      summary,
    });
  });

  return router;
}

// =============================================================================
// M2-CMD-CHILD-TRACKING-MODULE-001 (v1.0.0)
// Upgraded in-place: HS256 JWT Security Protocol, Encrypted child_tracking,
// Geofencing Zones & Background Monitor Job, Push SOS Notifications, and
// Zero-Duplicate user_tracking_logs Verification (/api/v1/track/*).
// =============================================================================

export interface MasterPushNotificationPayload {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  moduleId: string;
  read: boolean;
  parent_id?: string;
  child_id?: string;
  channel?: 'SOS_PUSH' | 'GEOFENCE_ALERT';
}

export interface TrackingJwtClaims {
  iss: 'M2-AI-MASTER';
  sub: string;
  child_id: string;
  parent_id: string;
  role: 'CHILD_DEVICE' | 'PARENT' | 'OWNER_ADMIN';
  iat: number;
  exp: number;
  jti: string;
}

export interface M2V1TrackRouterDeps {
  requireOwnerAuth: (req: Request, res: Response, next: NextFunction) => void;
  ownerEmail: string;
  service?: M2MasterApiFoundationService;
  pushMasterNotification?: (notification: MasterPushNotificationPayload) => void;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): Buffer {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4;
  const padded = pad ? normalized + '='.repeat(4 - pad) : normalized;
  return Buffer.from(padded, 'base64');
}

export function issueChildTrackingJwt(input: {
  sub?: string;
  child_id: string;
  parent_id: string;
  role?: 'CHILD_DEVICE' | 'PARENT' | 'OWNER_ADMIN';
  ttlSeconds?: number;
}): { token: string; expiresAt: string; claims: TrackingJwtClaims } {
  const nowSec = Math.floor(Date.now() / 1000);
  const ttl = Math.max(60, Math.min(86400 * 7, input.ttlSeconds || 3600));
  const claims: TrackingJwtClaims = {
    iss: 'M2-AI-MASTER',
    sub: input.sub || input.child_id,
    child_id: input.child_id.trim(),
    parent_id: input.parent_id.trim(),
    role: input.role || 'CHILD_DEVICE',
    iat: nowSec,
    exp: nowSec + ttl,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const headerB64 = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadB64 = base64UrlEncode(JSON.stringify(claims));
  const signingInput = `${headerB64}.${payloadB64}`;
  const sig = crypto
    .createHmac('sha256', getMasterApiSigningSecret())
    .update(signingInput, 'utf8')
    .digest();
  const token = `${signingInput}.${base64UrlEncode(sig)}`;
  return {
    token,
    expiresAt: new Date(claims.exp * 1000).toISOString(),
    claims,
  };
}

export function verifyChildTrackingJwt(token: string | undefined): {
  valid: boolean;
  claims?: TrackingJwtClaims;
  reasonCode?: string;
  error?: string;
} {
  if (!token || typeof token !== 'string') {
    return {
      valid: false,
      reasonCode: 'JWT_REQUIRED',
      error: 'Authorization: Bearer <JWT> token is required.',
    };
  }
  const parts = token.trim().split('.');
  if (parts.length !== 3) {
    return {
      valid: false,
      reasonCode: 'JWT_MALFORMED',
      error: 'Malformed JWT token structure.',
    };
  }
  const [headerB64, payloadB64, sigB64] = parts;
  try {
    const header = JSON.parse(base64UrlDecode(headerB64).toString('utf8'));
    if (header?.alg !== 'HS256' || header?.typ !== 'JWT') {
      return { valid: false, reasonCode: 'JWT_UNSUPPORTED_ALG', error: 'Unsupported JWT algorithm.' };
    }

    const expectedSig = crypto
      .createHmac('sha256', getMasterApiSigningSecret())
      .update(`${headerB64}.${payloadB64}`, 'utf8')
      .digest();
    const presentedSig = base64UrlDecode(sigB64);
    if (
      presentedSig.length !== expectedSig.length ||
      !crypto.timingSafeEqual(presentedSig, expectedSig)
    ) {
      return {
        valid: false,
        reasonCode: 'JWT_INVALID_SIGNATURE',
        error: 'JWT signature verification failed.',
      };
    }

    const claims = JSON.parse(base64UrlDecode(payloadB64).toString('utf8')) as TrackingJwtClaims;
    const nowSec = Math.floor(Date.now() / 1000);
    if (claims.iss !== 'M2-AI-MASTER' || !claims.child_id || !claims.parent_id) {
      return {
        valid: false,
        reasonCode: 'JWT_INVALID_CLAIMS',
        error: 'JWT missing required child_id or parent_id claims.',
      };
    }
    if (typeof claims.exp !== 'number' || nowSec >= claims.exp) {
      return {
        valid: false,
        reasonCode: 'JWT_EXPIRED',
        error: 'JWT token has expired.',
      };
    }
    return { valid: true, claims };
  } catch {
    return {
      valid: false,
      reasonCode: 'JWT_PARSE_ERROR',
      error: 'Unable to parse or verify JWT token.',
    };
  }
}

export function haversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function validateParentChildLinkage(
  child_id: string,
  parent_id: string,
  store: M2MasterPersistentStore
): { valid: boolean; statusCode: number; reasonCode?: string; error?: string } {
  const cleanChild = typeof child_id === 'string' ? child_id.trim() : '';
  const cleanParent = typeof parent_id === 'string' ? parent_id.trim() : '';

  if (!cleanChild || !cleanParent) {
    return {
      valid: false,
      statusCode: 400,
      reasonCode: 'INVALID_PARENT_CHILD_LINK',
      error: 'Every child_id must be linked to a valid non-empty parent_id.',
    };
  }

  const snap = m2UniversalChildTrackingApiProvider.getSnapshot();
  const guardian = snap.guardians.find((g) => g.guardianId === cleanParent);
  if (guardian) {
    const expired =
      guardian.authorizationExpiresAt && Date.parse(guardian.authorizationExpiresAt) <= Date.now();
    const revokedForChild = Array.isArray(guardian.revokedChildIds) && guardian.revokedChildIds.includes(cleanChild);
    if (!guardian.authenticated || expired || revokedForChild) {
      return {
        valid: false,
        statusCode: 403,
        reasonCode: 'GUARDIAN_INACTIVE',
        error: `Parent/guardian ${cleanParent} authorization is inactive, expired, or revoked for ${cleanChild}.`,
      };
    }
  }

  const device = snap.devices.find((d) => d.childId === cleanChild);
  if (device && device.guardianId && device.guardianId !== cleanParent) {
    return {
      valid: false,
      statusCode: 403,
      reasonCode: 'PARENT_CHILD_MISMATCH',
      error: `Child ${cleanChild} is registered to a different authoritative parent_id.`,
    };
  }

  const existingTracks = store.listRawEncryptedChildTracking(cleanChild);
  if (existingTracks.length > 0 && existingTracks[0].parent_id !== cleanParent) {
    return {
      valid: false,
      statusCode: 403,
      reasonCode: 'PARENT_CHILD_MISMATCH',
      error: `Child ${cleanChild} is linked to a different parent_id in child_tracking.`,
    };
  }

  const existingZones = store.listGeofenceZones(cleanChild);
  if (existingZones.length > 0 && existingZones[0].parent_id !== cleanParent) {
    return {
      valid: false,
      statusCode: 403,
      reasonCode: 'PARENT_CHILD_MISMATCH',
      error: `Child ${cleanChild} has geofence zones owned by a different parent_id.`,
    };
  }

  return { valid: true, statusCode: 200 };
}

export function evaluateGeofenceForChildLocation(input: {
  store: M2MasterPersistentStore;
  child_id: string;
  parent_id: string;
  latitude: number;
  longitude: number;
  track_id: string;
  timestamp: string;
  pushMasterNotification?: (n: MasterPushNotificationPayload) => void;
}): {
  status: 'INSIDE_SAFE_ZONE' | 'OUTSIDE_SAFE_ZONE' | 'NO_ZONE';
  evaluatedZones: number;
  breachedZoneId?: string;
  distanceMeters?: number;
  alertDispatched: boolean;
} {
  const zones = input.store
    .listGeofenceZones(input.child_id, input.parent_id)
    .filter((z) => z.active);

  if (zones.length === 0) {
    input.store.updateChildTrackingGeofenceStatus(input.track_id, 'NO_ZONE');
    return { status: 'NO_ZONE', evaluatedZones: 0, alertDispatched: false };
  }

  let insideAny = false;
  let nearestZone = zones[0];
  let minDistance = Infinity;

  for (const zone of zones) {
    const dist = haversineDistanceMeters(
      input.latitude,
      input.longitude,
      zone.center_latitude,
      zone.center_longitude
    );
    if (dist < minDistance) {
      minDistance = dist;
      nearestZone = zone;
    }
    if (dist <= zone.radius_meters) {
      insideAny = true;
    }
  }

  if (insideAny) {
    input.store.updateChildTrackingGeofenceStatus(input.track_id, 'INSIDE_SAFE_ZONE');
    return {
      status: 'INSIDE_SAFE_ZONE',
      evaluatedZones: zones.length,
      distanceMeters: Math.round(minDistance),
      alertDispatched: false,
    };
  }

  input.store.updateChildTrackingGeofenceStatus(input.track_id, 'OUTSIDE_SAFE_ZONE');
  const distRounded = Math.round(minDistance);
  const dedupeKey = `geofence_breach:${input.child_id}:${nearestZone.zone_id}:${input.track_id}`;
  const logRes = input.store.appendUserTrackingLog({
    dedupe_key: dedupeKey,
    child_id: input.child_id,
    parent_id: input.parent_id,
    event_type: 'GEOFENCE_BREACH',
    zone_id: nearestZone.zone_id,
    severity: 'CRITICAL',
    message: `Geofence breach: Child ${input.child_id} is ${distRounded}m outside safe zone "${nearestZone.name}" (allowed radius ${nearestZone.radius_meters}m).`,
    timestamp: input.timestamp,
  });

  if (logRes.inserted) {
    const notif: MasterPushNotificationPayload = {
      id: `NOTIF-GF-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      title: `Geofence Safe-Zone Alert (${input.child_id})`,
      message: `Parent ${input.parent_id}: Child ${input.child_id} exited safe zone "${nearestZone.name}" (${distRounded}m > ${nearestZone.radius_meters}m).`,
      type: 'warning',
      timestamp: new Date().toISOString(),
      moduleId: 'MODULE-012',
      read: false,
      parent_id: input.parent_id,
      child_id: input.child_id,
      channel: 'GEOFENCE_ALERT',
    };
    if (input.pushMasterNotification) {
      input.pushMasterNotification(notif);
    }
    m2UniversalChildTrackingApiProvider.raiseSecurityAlert({
      severity: 'CRITICAL',
      category: 'UNAUTHORIZED_ACCESS',
      targetId: input.child_id,
      message: notif.message,
    });
    m2UniversalChildTrackingApiProvider.internalCommitMutation();
  }

  return {
    status: 'OUTSIDE_SAFE_ZONE',
    evaluatedZones: zones.length,
    breachedZoneId: nearestZone.zone_id,
    distanceMeters: distRounded,
    alertDispatched: logRes.inserted,
  };
}

let activeGeofenceJobHandle: ReturnType<typeof setInterval> | null = null;
let lastGeofenceCycleAt: string | null = null;
let geofenceCyclesRun = 0;

export function runGeofenceBackgroundCheckCycle(options?: {
  store?: M2MasterPersistentStore;
  pushMasterNotification?: (n: MasterPushNotificationPayload) => void;
}): {
  checkedChildren: number;
  breachesDetected: number;
  alertsDispatched: number;
  checkedAt: string;
} {
  const store = options?.store || m2MasterApiFoundationService.getStore();
  const latestRows = store.getLatestEncryptedChildTracking();
  let breachesDetected = 0;
  let alertsDispatched = 0;

  for (const row of latestRows) {
    const zones = store.listGeofenceZones(row.child_id, row.parent_id).filter((z) => z.active);
    if (zones.length === 0) continue;
    const decrypted = store.decryptChildTrackingRecord(row);
    const evalRes = evaluateGeofenceForChildLocation({
      store,
      child_id: decrypted.child_id,
      parent_id: decrypted.parent_id,
      latitude: decrypted.latitude,
      longitude: decrypted.longitude,
      track_id: decrypted.track_id,
      timestamp: decrypted.timestamp,
      pushMasterNotification: options?.pushMasterNotification,
    });
    if (evalRes.status === 'OUTSIDE_SAFE_ZONE') {
      breachesDetected += 1;
      if (evalRes.alertDispatched) alertsDispatched += 1;
    }
  }

  geofenceCyclesRun += 1;
  lastGeofenceCycleAt = new Date().toISOString();
  return {
    checkedChildren: latestRows.length,
    breachesDetected,
    alertsDispatched,
    checkedAt: lastGeofenceCycleAt,
  };
}

export function startGeofenceAlertBackgroundJob(options?: {
  intervalMs?: number;
  service?: M2MasterApiFoundationService;
  pushMasterNotification?: (n: MasterPushNotificationPayload) => void;
}): { started: boolean; intervalMs: number } {
  const intervalMs = Math.max(5000, options?.intervalMs || 30000);
  if (activeGeofenceJobHandle) {
    return { started: false, intervalMs };
  }
  activeGeofenceJobHandle = setInterval(() => {
    try {
      const store = (options?.service || m2MasterApiFoundationService).getStore();
      runGeofenceBackgroundCheckCycle({
        store,
        pushMasterNotification: options?.pushMasterNotification,
      });
    } catch {
      // Fail-safe background loop: never crash server process
    }
  }, intervalMs);
  if (typeof activeGeofenceJobHandle.unref === 'function') {
    activeGeofenceJobHandle.unref();
  }
  return { started: true, intervalMs };
}

export function stopGeofenceAlertBackgroundJob(): void {
  if (activeGeofenceJobHandle) {
    clearInterval(activeGeofenceJobHandle);
    activeGeofenceJobHandle = null;
  }
}

export function createM2V1TrackRouter(deps: M2V1TrackRouterDeps): express.Router {
  const router = express.Router();
  const foundationService = deps.service || m2MasterApiFoundationService;
  const { requireOwnerAuth, pushMasterNotification } = deps;

  // Rate limiting
  router.use((req: Request, res: Response, next: NextFunction) => {
    const rateKey = (req.headers['x-m2-rate-key'] as string) || req.ip || 'v1-track';
    const rl = checkTrackingApiRateLimit(`v1track:${rateKey}`, 180);
    res.setHeader('X-RateLimit-Limit', String(rl.limit));
    res.setHeader('X-RateLimit-Remaining', String(rl.remaining));
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSeconds));
      return res.status(429).json({
        success: false,
        reasonCode: 'RATE_LIMIT_EXCEEDED',
        error: `Rate limit exceeded. Retry in ${rl.retryAfterSeconds}s.`,
      });
    }
    next();
  });

  // Token issuance helper route: requires existing Super Admin session OR valid Child App token
  router.post('/token', (req: Request, res: Response, next: NextFunction) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const child_id = typeof body.child_id === 'string' ? body.child_id.trim() : '';
    const parent_id = typeof body.parent_id === 'string' ? body.parent_id.trim() : '';
    const requestedRole =
      body.role === 'PARENT' || body.role === 'OWNER_ADMIN' ? body.role : 'CHILD_DEVICE';

    const issueAndRespond = () => {
      const store = foundationService.getStore();
      const link = validateParentChildLinkage(child_id, parent_id, store);
      if (!link.valid) {
        return res.status(link.statusCode).json({
          success: false,
          reasonCode: link.reasonCode,
          error: link.error,
        });
      }
      const issued = issueChildTrackingJwt({
        sub: requestedRole === 'PARENT' ? parent_id : child_id,
        child_id,
        parent_id,
        role: requestedRole,
        ttlSeconds: typeof body.ttlSeconds === 'number' ? body.ttlSeconds : 3600,
      });
      return res.status(201).json({
        success: true,
        tokenType: 'Bearer',
        algorithm: 'HS256',
        jwt: issued.token,
        expiresAt: issued.expiresAt,
        child_id: issued.claims.child_id,
        parent_id: issued.claims.parent_id,
        role: issued.claims.role,
      });
    };

    const appBearer = extractBearerToken(req);
    const appRegId = typeof body.appRegistrationId === 'string' ? body.appRegistrationId.trim() : '';
    if (appBearer && appRegId && requestedRole === 'CHILD_DEVICE') {
      const snap = m2UniversalChildTrackingApiProvider.getSnapshot();
      const app = snap.registeredApps.find((a) => a.appRegistrationId === appRegId);
      const auth = verifyChildAppAuthorization(app, appBearer, Date.now(), {
        requireTrackingEnabled: false,
        allowDisconnected: true,
      });
      if (!auth.authorized) {
        return res.status(401).json({
          success: false,
          reasonCode: auth.reasonCode || 'UNAUTHORIZED',
          error: auth.reasonMessage || 'Child App credentials invalid.',
        });
      }
      return issueAndRespond();
    }

    return requireOwnerAuth(req, res, () => issueAndRespond());
  });

  // Strict JWT Middleware for ALL /api/v1/track/* tracking operations
  const requireTrackingJwt = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    const bearer =
      typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : undefined;
    const verification = verifyChildTrackingJwt(bearer);
    if (!verification.valid || !verification.claims) {
      return res.status(401).json({
        success: false,
        reasonCode: verification.reasonCode || 'UNAUTHORIZED_JWT',
        error: verification.error || 'Valid JWT token required.',
      });
    }
    const store = foundationService.getStore();
    const linkCheck = validateParentChildLinkage(
      verification.claims.child_id,
      verification.claims.parent_id,
      store
    );
    if (!linkCheck.valid) {
      return res.status(linkCheck.statusCode).json({
        success: false,
        reasonCode: linkCheck.reasonCode,
        error: linkCheck.error,
      });
    }
    (req as any).trackingJwt = verification.claims;
    next();
  };

  // 1. POST /api/v1/track/update — Receive encrypted GPS update from child device
  router.post('/update', requireTrackingJwt, (req: Request, res: Response) => {
    const claims = (req as any).trackingJwt as TrackingJwtClaims;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const child_id =
      typeof body.child_id === 'string' && body.child_id.trim()
        ? body.child_id.trim()
        : claims.child_id;
    const parent_id =
      typeof body.parent_id === 'string' && body.parent_id.trim()
        ? body.parent_id.trim()
        : claims.parent_id;

    if (claims.role !== 'OWNER_ADMIN' && (child_id !== claims.child_id || parent_id !== claims.parent_id)) {
      return res.status(403).json({
        success: false,
        reasonCode: 'CROSS_CHILD_ACCESS_DENIED',
        error: 'JWT child_id/parent_id claim does not match target child_id/parent_id.',
      });
    }

    const lat = Number(body.latitude);
    const lng = Number(body.longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      return res.status(400).json({
        success: false,
        reasonCode: 'INVALID_LATITUDE',
        error: 'latitude must be a finite number between -90 and 90.',
      });
    }
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      return res.status(400).json({
        success: false,
        reasonCode: 'INVALID_LONGITUDE',
        error: 'longitude must be a finite number between -180 and 180.',
      });
    }

    const batteryRaw =
      body.battery_level !== undefined ? Number(body.battery_level) : Number(body.batteryPct ?? 100);
    if (!Number.isFinite(batteryRaw) || batteryRaw < 0 || batteryRaw > 100) {
      return res.status(400).json({
        success: false,
        reasonCode: 'INVALID_BATTERY_LEVEL',
        error: 'battery_level must be between 0 and 100.',
      });
    }

    const store = foundationService.getStore();
    const link = validateParentChildLinkage(child_id, parent_id, store);
    if (!link.valid) {
      return res.status(link.statusCode).json({
        success: false,
        reasonCode: link.reasonCode,
        error: link.error,
      });
    }

    const timestamp =
      typeof body.timestamp === 'string' && !Number.isNaN(Date.parse(body.timestamp))
        ? new Date(body.timestamp).toISOString()
        : new Date().toISOString();

    const inserted = store.insertChildTrackingLocation({
      child_id,
      parent_id,
      latitude: lat,
      longitude: lng,
      timestamp,
      battery_level: batteryRaw,
      device_id: typeof body.device_id === 'string' ? body.device_id.trim() : undefined,
      app_registration_id:
        typeof body.appRegistrationId === 'string' ? body.appRegistrationId.trim() : undefined,
    });

    const gfEval = evaluateGeofenceForChildLocation({
      store,
      child_id,
      parent_id,
      latitude: lat,
      longitude: lng,
      track_id: inserted.track_id,
      timestamp,
      pushMasterNotification,
    });

    store.appendUserTrackingLog({
      dedupe_key: `location_update:${inserted.track_id}`,
      child_id,
      parent_id,
      event_type: 'LOCATION_UPDATE',
      zone_id: gfEval.breachedZoneId,
      severity: gfEval.status === 'OUTSIDE_SAFE_ZONE' ? 'WARNING' : 'INFO',
      message: `Encrypted GPS location recorded for child ${child_id} (battery ${inserted.battery_level}%, geofence=${gfEval.status}).`,
      timestamp,
    });

    // Mirror battery & online telemetry cleanly onto any matching enrolled tracking device without duplicating engines
    const mutableSnap = m2UniversalChildTrackingApiProvider.internalGetMutableSnapshot();
    const enrolledDevice = mutableSnap.devices.find(
      (d) => d.childId === child_id || (body.device_id && d.deviceId === body.device_id)
    );
    if (enrolledDevice) {
      enrolledDevice.onlineStatus = 'ONLINE';
      enrolledDevice.lastSeenAt = timestamp;
      enrolledDevice.lastSyncAt = timestamp;
      enrolledDevice.health = {
        ...enrolledDevice.health,
        batteryPct: inserted.battery_level,
        lastHealthCheckAt: timestamp,
      };
      m2UniversalChildTrackingApiProvider.internalCommitMutation();
    }

    res.status(201).json({
      success: true,
      track_id: inserted.track_id,
      child_id: inserted.child_id,
      parent_id: inserted.parent_id,
      timestamp: inserted.timestamp,
      battery_level: inserted.battery_level,
      encryptedAtRest: true,
      encryptionAlgorithm: inserted.encryption_alg,
      geofenceStatus: gfEval.status,
      geofenceAlertDispatched: gfEval.alertDispatched,
    });
  });

  // 2. GET /api/v1/track/history/:child_id — Retrieve decrypted location history for authorized caller
  router.get('/history/:child_id', requireTrackingJwt, (req: Request, res: Response) => {
    const claims = (req as any).trackingJwt as TrackingJwtClaims;
    const child_id = req.params.child_id.trim();
    if (claims.role !== 'OWNER_ADMIN' && claims.child_id !== child_id) {
      return res.status(403).json({
        success: false,
        reasonCode: 'CROSS_CHILD_ACCESS_DENIED',
        error: 'JWT is not authorized to read location history for this child_id.',
      });
    }

    const daysParam = req.query.days ? Number(req.query.days) : 7;
    const days = Number.isFinite(daysParam) ? Math.max(1, Math.min(365, daysParam)) : 7;
    const store = foundationService.getStore();
    const scopedParentId = claims.role === 'OWNER_ADMIN' ? undefined : claims.parent_id;
    const history = store.getDecryptedChildTrackingHistory(child_id, scopedParentId, days);
    const geofence_zones = store.listGeofenceZones(child_id, scopedParentId);

    res.json({
      success: true,
      child_id,
      parent_id: claims.parent_id,
      days,
      count: history.length,
      history,
      geofence_zones,
    });
  });

  // 3. POST /api/v1/track/sos — Instant SOS Push Notification to parent_id
  router.post('/sos', requireTrackingJwt, (req: Request, res: Response) => {
    const claims = (req as any).trackingJwt as TrackingJwtClaims;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const child_id =
      typeof body.child_id === 'string' && body.child_id.trim()
        ? body.child_id.trim()
        : claims.child_id;
    const parent_id =
      typeof body.parent_id === 'string' && body.parent_id.trim()
        ? body.parent_id.trim()
        : claims.parent_id;

    if (claims.role !== 'OWNER_ADMIN' && (child_id !== claims.child_id || parent_id !== claims.parent_id)) {
      return res.status(403).json({
        success: false,
        reasonCode: 'CROSS_CHILD_ACCESS_DENIED',
        error: 'JWT child_id/parent_id mismatch on SOS alert.',
      });
    }

    const store = foundationService.getStore();
    const nowIso = new Date().toISOString();
    let sosTrackId: string | undefined;

    if (typeof body.latitude === 'number' && typeof body.longitude === 'number') {
      if (
        Number.isFinite(body.latitude) &&
        body.latitude >= -90 &&
        body.latitude <= 90 &&
        Number.isFinite(body.longitude) &&
        body.longitude >= -180 &&
        body.longitude <= 180
      ) {
        const rec = store.insertChildTrackingLocation({
          child_id,
          parent_id,
          latitude: body.latitude,
          longitude: body.longitude,
          timestamp: nowIso,
          battery_level: typeof body.battery_level === 'number' ? body.battery_level : 100,
        });
        sosTrackId = rec.track_id;
      }
    }

    const sosNonce =
      typeof body.sosId === 'string' && body.sosId.trim()
        ? body.sosId.trim()
        : `${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const customNote =
      typeof body.message === 'string' && body.message.trim()
        ? body.message.trim().slice(0, 240)
        : 'Immediate emergency SOS triggered from child device.';

    const notif: MasterPushNotificationPayload = {
      id: `SOS-${sosNonce}`,
      title: `URGENT SOS ALERT: Child ${child_id}`,
      message: `Parent ${parent_id}: ${customNote}`,
      type: 'error',
      timestamp: nowIso,
      moduleId: 'MODULE-012',
      read: false,
      parent_id,
      child_id,
      channel: 'SOS_PUSH',
    };

    if (pushMasterNotification) {
      pushMasterNotification(notif);
    }

    m2UniversalChildTrackingApiProvider.raiseSecurityAlert({
      severity: 'CRITICAL',
      category: 'UNAUTHORIZED_ACCESS',
      targetId: child_id,
      message: `SOS Push Notification sent to parent ${parent_id}: ${customNote}`,
    });
    m2UniversalChildTrackingApiProvider.internalCommitMutation();

    const logRes = store.appendUserTrackingLog({
      dedupe_key: `sos_alert:${child_id}:${sosNonce}`,
      child_id,
      parent_id,
      event_type: 'SOS_ALERT',
      severity: 'CRITICAL',
      message: `SOS Push Notification dispatched to parent ${parent_id}. ${customNote}`,
      timestamp: nowIso,
    });

    res.status(201).json({
      success: true,
      alertSent: true,
      notificationId: notif.id,
      child_id,
      parent_id,
      track_id: sosTrackId || null,
      logId: logRes.record.log_id,
      timestamp: nowIso,
    });
  });

  // 4. POST /api/v1/track/geofence — Configure Safe Zone in geofence_zones
  router.post('/geofence', requireTrackingJwt, (req: Request, res: Response) => {
    const claims = (req as any).trackingJwt as TrackingJwtClaims;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const child_id =
      typeof body.child_id === 'string' && body.child_id.trim()
        ? body.child_id.trim()
        : claims.child_id;
    const parent_id =
      typeof body.parent_id === 'string' && body.parent_id.trim()
        ? body.parent_id.trim()
        : claims.parent_id;

    if (claims.role !== 'OWNER_ADMIN' && (child_id !== claims.child_id || parent_id !== claims.parent_id)) {
      return res.status(403).json({
        success: false,
        reasonCode: 'CROSS_CHILD_ACCESS_DENIED',
        error: 'JWT child_id/parent_id mismatch on geofence creation.',
      });
    }

    const lat = Number(body.center_latitude ?? body.latitude);
    const lng = Number(body.center_longitude ?? body.longitude);
    const radius = Number(body.radius_meters ?? 250);
    if (
      !Number.isFinite(lat) ||
      lat < -90 ||
      lat > 90 ||
      !Number.isFinite(lng) ||
      lng < -180 ||
      lng > 180 ||
      !Number.isFinite(radius) ||
      radius < 25
    ) {
      return res.status(400).json({
        success: false,
        reasonCode: 'INVALID_GEOFENCE_PARAMETERS',
        error: 'Valid center_latitude, center_longitude, and radius_meters (>=25) are required.',
      });
    }

    const store = foundationService.getStore();
    const zone = store.upsertGeofenceZone({
      zone_id: typeof body.zone_id === 'string' ? body.zone_id : undefined,
      child_id,
      parent_id,
      name: typeof body.name === 'string' ? body.name : 'Home Safe Zone',
      center_latitude: lat,
      center_longitude: lng,
      radius_meters: radius,
      active: body.active !== false,
    });

    store.appendUserTrackingLog({
      dedupe_key: `geofence_saved:${zone.zone_id}:${zone.updated_at}`,
      child_id,
      parent_id,
      event_type: 'GEOFENCE_ZONE_SAVED',
      zone_id: zone.zone_id,
      severity: 'INFO',
      message: `Safe zone "${zone.name}" (${zone.radius_meters}m) saved for child ${child_id}.`,
    });

    res.status(201).json({ success: true, zone });
  });

  router.get('/geofence/:child_id', requireTrackingJwt, (req: Request, res: Response) => {
    const claims = (req as any).trackingJwt as TrackingJwtClaims;
    const child_id = req.params.child_id.trim();
    if (claims.role !== 'OWNER_ADMIN' && claims.child_id !== child_id) {
      return res.status(403).json({
        success: false,
        reasonCode: 'CROSS_CHILD_ACCESS_DENIED',
        error: 'JWT not authorized for this child_id.',
      });
    }
    const store = foundationService.getStore();
    const zones = store.listGeofenceZones(
      child_id,
      claims.role === 'OWNER_ADMIN' ? undefined : claims.parent_id
    );
    res.json({ success: true, child_id, zones });
  });

  // 5. GET /api/v1/track/logs/:child_id — Read deduplicated user_tracking_logs
  router.get('/logs/:child_id', requireTrackingJwt, (req: Request, res: Response) => {
    const claims = (req as any).trackingJwt as TrackingJwtClaims;
    const child_id = req.params.child_id.trim();
    if (claims.role !== 'OWNER_ADMIN' && claims.child_id !== child_id) {
      return res.status(403).json({
        success: false,
        reasonCode: 'CROSS_CHILD_ACCESS_DENIED',
        error: 'JWT not authorized for this child_id.',
      });
    }
    const store = foundationService.getStore();
    const logs = store.listUserTrackingLogs(
      child_id,
      claims.role === 'OWNER_ADMIN' ? undefined : claims.parent_id
    );
    res.json({ success: true, child_id, count: logs.length, logs });
  });

  // 6. GET /api/v1/track/verify — Read-Only Integrity Verification Report
  router.get('/verify', requireTrackingJwt, (_req: Request, res: Response) => {
    const store = foundationService.getStore();
    const verification = store.runReadOnlyTrackingVerification();
    res.json({
      success: verification.passedAllChecks,
      verification,
      geofenceBackgroundJob: {
        active: Boolean(activeGeofenceJobHandle),
        cyclesRun: geofenceCyclesRun,
        lastCycleAt: lastGeofenceCycleAt,
      },
    });
  });

  return router;
}

