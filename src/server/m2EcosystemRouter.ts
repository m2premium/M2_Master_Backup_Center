// src/server/m2EcosystemRouter.ts
// M2 Master Ecosystem Express Router (/api/m2-ecosystem/*)
// Enforces clear RBAC separation between Parent Admins, Read-Only Monitors, and Child Service Identities.

import express, { NextFunction, Request, Response } from 'express';
import { checkTrackingApiRateLimit } from '../services/m2UniversalChildTrackingSecurity.js';
import { M2EcosystemService, m2EcosystemService } from './m2EcosystemService.js';

export interface M2EcosystemRouterDeps {
  requireOwnerAuth: (req: Request, res: Response, next: NextFunction) => void;
  ownerEmail: string;
  service?: M2EcosystemService;
}

export function createM2EcosystemRouter(deps: M2EcosystemRouterDeps): express.Router {
  const router = express.Router();
  const service = deps.service || m2EcosystemService;
  const { requireOwnerAuth, ownerEmail } = deps;

  // Guard helper: explicitly denies Child Service credentials on Parent Admin routes
  const denyChildOnParentRoute = (req: Request, res: Response, next: NextFunction) => {
    const hasChildHeader = Boolean(req.headers['x-m2-service-key'] || req.headers['x-m2-signature']);
    const hasOwnerSession = Boolean(
      req.headers['x-m2-vault-session'] ||
      (typeof req.headers.cookie === 'string' && req.headers.cookie.includes('m2_vault_session='))
    );
    if (hasChildHeader && !hasOwnerSession) {
      return res.status(403).json({
        success: false,
        reasonCode: 'CHILD_CANNOT_ACCESS_PARENT_ADMIN',
        error: 'Child application service identities cannot invoke Parent Master admin endpoints.',
      });
    }
    return requireOwnerAuth(req, res, next);
  };

  // Safe rate limiting headers & protection
  router.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const appIdHeader = typeof req.headers['x-m2-app-id'] === 'string' ? req.headers['x-m2-app-id'].trim() : '';
    const isChildPost = req.method === 'POST' && (req.path === '/reports' || req.path === '/tickets');
    const rateKey = `eco:${appIdHeader || req.ip || 'global'}`;
    const rl = checkTrackingApiRateLimit(rateKey, isChildPost ? 60 : 180);
    res.setHeader('X-RateLimit-Limit', String(rl.limit));
    res.setHeader('X-RateLimit-Remaining', String(rl.remaining));
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSeconds));
      return res.status(429).json({
        success: false,
        reasonCode: 'RATE_LIMIT_EXCEEDED',
        error: `Rate limit exceeded. Retry in ${rl.retryAfterSeconds}s.`,
        retryAfterSeconds: rl.retryAfterSeconds,
      });
    }
    next();
  });

  // 1. Public safe overview & standards discovery (zero secrets)
  router.get('/overview', (_req, res) => {
    res.json({ success: true, ...service.getOverview() });
  });

  router.get('/standards', (_req, res) => {
    res.json({ success: true, ...service.getStandards() });
  });

  // 2. Authoritative 15-App Parent-Child Registry (filterable)
  router.get('/registry', (req, res) => {
    const result = service.listApps({
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      group: typeof req.query.group === 'string' ? req.query.group : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
    });
    res.json({ success: true, ...result });
  });

  router.get('/registry/:appId', (req, res) => {
    const details = service.getAppDetails(req.params.appId);
    if (!details) {
      return res.status(404).json({ success: false, error: 'Child application not found in registry.' });
    }
    res.json({ success: true, ...details });
  });

  // 3. Parent Admin Only: Provision per-app service key & HMAC signing secret
  router.post('/registry/:appId/provision-service-key', denyChildOnParentRoute, (req, res) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const result = service.provisionServiceCredentials(req.params.appId, actor);
    res.status(result.statusCode).json(result);
  });

  // 4. Parent Admin Only: Stage A / Stage B Domain Management
  router.patch('/registry/:appId/domain', denyChildOnParentRoute, (req, res) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const result = service.updateDomainConfig(req.params.appId, req.body || {}, actor);
    res.status(result.statusCode).json(result);
  });

  // 5. Parent Admin Only: Controlled Lifecycle Transition
  router.patch('/registry/:appId/lifecycle', denyChildOnParentRoute, (req, res) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = req.body || {};
    const status = String(body.lifecycleStatus || '').toUpperCase();
    const result = service.updateLifecycleStatus(
      req.params.appId,
      status as any,
      actor,
      typeof body.reason === 'string' ? body.reason : undefined
    );
    res.status(result.statusCode).json(result);
  });

  // 6. Authenticated Child-to-Parent Automated Reporting Endpoint
  router.post('/reports', (req, res) => {
    const appId = typeof req.headers['x-m2-app-id'] === 'string' ? req.headers['x-m2-app-id'] : '';
    const serviceKey = typeof req.headers['x-m2-service-key'] === 'string' ? req.headers['x-m2-service-key'] : '';
    const signature = typeof req.headers['x-m2-signature'] === 'string' ? req.headers['x-m2-signature'] : '';
    const timestamp = typeof req.headers['x-m2-timestamp'] === 'string' ? req.headers['x-m2-timestamp'] : '';
    const reportId = typeof req.headers['x-m2-report-id'] === 'string' ? req.headers['x-m2-report-id'] : '';
    const rawBody = JSON.stringify(req.body || {});

    const auth = service.verifyChildRequestAuth({
      appId,
      serviceKey,
      signature,
      timestamp,
      reportId,
      rawBody,
      requireReplayHeaders: true,
    });
    if (!auth.authenticated || !auth.app || !auth.authMethod) {
      return res.status(auth.statusCode).json({
        success: false,
        reasonCode: auth.reasonCode,
        error: auth.error,
      });
    }

    const result = service.ingestChildReport({
      app: auth.app,
      reportId,
      timestamp,
      authMethod: auth.authMethod,
      body: (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>,
    });
    res.status(result.statusCode).json(result);
  });

  router.get('/reports', (req, res) => {
    const reports = service.listReports({
      appId: typeof req.query.appId === 'string' ? req.query.appId : undefined,
      severity: typeof req.query.severity === 'string' ? req.query.severity : undefined,
      limit: req.query.limit ? Number(req.query.limit) : undefined,
    });
    res.json({ success: true, count: reports.length, reports });
  });

  // 7. Complaint, Incident & Support Ticket System
  router.get('/tickets', (req, res) => {
    const childAppIdHeader = typeof req.headers['x-m2-app-id'] === 'string' ? req.headers['x-m2-app-id'].trim() : '';
    const hasChildAuth = Boolean(req.headers['x-m2-service-key'] || req.headers['x-m2-signature']);
    let forcedAppId: string | undefined = typeof req.query.appId === 'string' ? req.query.appId : undefined;

    if (hasChildAuth) {
      const auth = service.verifyChildRequestAuth({
        appId: childAppIdHeader,
        serviceKey: typeof req.headers['x-m2-service-key'] === 'string' ? req.headers['x-m2-service-key'] : '',
        signature: typeof req.headers['x-m2-signature'] === 'string' ? req.headers['x-m2-signature'] : '',
        timestamp: typeof req.headers['x-m2-timestamp'] === 'string' ? req.headers['x-m2-timestamp'] : '',
        rawBody: '',
      });
      if (!auth.authenticated || !auth.app) {
        return res.status(auth.statusCode).json({
          success: false,
          reasonCode: auth.reasonCode,
          error: auth.error,
        });
      }
      // Strict cross-app isolation for child callers
      forcedAppId = auth.app.appId;
    }

    const tickets = service.listTickets({
      appId: forcedAppId,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      severity: typeof req.query.severity === 'string' ? req.query.severity : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      fromDate: typeof req.query.fromDate === 'string' ? req.query.fromDate : undefined,
      toDate: typeof req.query.toDate === 'string' ? req.query.toDate : undefined,
    });
    res.json({ success: true, count: tickets.length, tickets });
  });

  router.post('/tickets', (req, res) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const hasChildAuth = Boolean(req.headers['x-m2-service-key'] || req.headers['x-m2-signature']);

    if (hasChildAuth) {
      const appIdHeader = typeof req.headers['x-m2-app-id'] === 'string' ? req.headers['x-m2-app-id'].trim() : '';
      const auth = service.verifyChildRequestAuth({
        appId: appIdHeader,
        serviceKey: typeof req.headers['x-m2-service-key'] === 'string' ? req.headers['x-m2-service-key'] : '',
        signature: typeof req.headers['x-m2-signature'] === 'string' ? req.headers['x-m2-signature'] : '',
        timestamp: typeof req.headers['x-m2-timestamp'] === 'string' ? req.headers['x-m2-timestamp'] : '',
        rawBody: JSON.stringify(body),
      });
      if (!auth.authenticated || !auth.app) {
        return res.status(auth.statusCode).json({
          success: false,
          reasonCode: auth.reasonCode,
          error: auth.error,
        });
      }
      const result = service.createTicket({
        appId: auth.app.appId,
        title: String(body.title || ''),
        description: String(body.description || ''),
        category: body.category,
        severity: body.severity,
        submittedBy: auth.app.appId,
        originType: 'CHILD_APP_REPORT',
        actorRole: 'CHILD_SERVICE',
        correlationReportId: typeof body.correlationReportId === 'string' ? body.correlationReportId : null,
      });
      return res.status(result.statusCode).json(result);
    }

    // Parent Admin / Operator submission
    return requireOwnerAuth(req, res, () => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const result = service.createTicket({
        appId: String(body.appId || ''),
        title: String(body.title || ''),
        description: String(body.description || ''),
        category: body.category,
        severity: body.severity,
        submittedBy: actor,
        originType: 'PARENT_ADMIN',
        actorRole: 'PARENT_SUPER_ADMIN',
        correlationReportId: typeof body.correlationReportId === 'string' ? body.correlationReportId : null,
      });
      return res.status(result.statusCode).json(result);
    });
  });

  // Parent Admin Only: Update ticket status, assign, respond
  router.patch('/tickets/:ticketRef', denyChildOnParentRoute, (req, res) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const result = service.updateTicketByParent(
      req.params.ticketRef,
      {
        status: typeof body.status === 'string' ? (body.status.toUpperCase() as any) : undefined,
        parentResponse: typeof body.parentResponse === 'string' ? body.parentResponse : undefined,
        assignedTo: typeof body.assignedTo === 'string' || body.assignedTo === null ? body.assignedTo : undefined,
        severity: typeof body.severity === 'string' ? (body.severity.toUpperCase() as any) : undefined,
      },
      actor
    );
    res.status(result.statusCode).json(result);
  });

  // Authenticated Child Service Only: Add follow-up note to its own ticket
  router.post('/tickets/:ticketRef/child-note', (req, res) => {
    const appIdHeader = typeof req.headers['x-m2-app-id'] === 'string' ? req.headers['x-m2-app-id'].trim() : '';
    const auth = service.verifyChildRequestAuth({
      appId: appIdHeader,
      serviceKey: typeof req.headers['x-m2-service-key'] === 'string' ? req.headers['x-m2-service-key'] : '',
      signature: typeof req.headers['x-m2-signature'] === 'string' ? req.headers['x-m2-signature'] : '',
      timestamp: typeof req.headers['x-m2-timestamp'] === 'string' ? req.headers['x-m2-timestamp'] : '',
      rawBody: JSON.stringify(req.body || {}),
    });
    if (!auth.authenticated || !auth.app) {
      return res.status(auth.statusCode).json({
        success: false,
        reasonCode: auth.reasonCode,
        error: auth.error,
      });
    }
    const result = service.addChildTicketNote(
      req.params.ticketRef,
      auth.app.appId,
      String(req.body?.note || '')
    );
    res.status(result.statusCode).json(result);
  });

  return router;
}
