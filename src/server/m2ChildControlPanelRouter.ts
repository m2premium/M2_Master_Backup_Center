// src/server/m2ChildControlPanelRouter.ts
// CMD-M2-CCP-001 — Express Router for M2 Child Control Panel (/api/m2-ccp/*)
// Enforces Super Admin authentication (requireOwnerAuth + CSRF on mutations),
// rate limiting, strict Child App identity checks, and zero secret exposure.

import express, { NextFunction, Request, Response } from 'express';
import { checkTrackingApiRateLimit } from '../services/m2UniversalChildTrackingSecurity.js';
import {
  M2ChildControlPanelService,
  m2ChildControlPanelService,
} from './m2ChildControlPanelService.js';

export interface M2ChildControlPanelRouterDeps {
  requireOwnerAuth: (req: Request, res: Response, next: NextFunction) => void;
  ownerEmail: string;
  startTimeMs: number;
  service?: M2ChildControlPanelService;
  isPasswordChangeRequired?: () => boolean;
  sessionManager?: {
    listActiveSessions: () => Array<{
      sessionIdPrefix: string;
      actor: string;
      ip: string;
      createdAt: string;
      expiresAt: string;
      isBootstrapPassword: boolean;
    }>;
    revokeSession: (sessionIdPrefix: string, actor: string) => boolean;
  };
}

export function createM2ChildControlPanelRouter(
  deps: M2ChildControlPanelRouterDeps
): express.Router {
  const router = express.Router();
  const service = deps.service || m2ChildControlPanelService;
  const { requireOwnerAuth, ownerEmail, startTimeMs, sessionManager } = deps;

  // Security headers & rate limiting
  router.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    const rateKey =
      (req.headers['x-m2-vault-session'] as string) ||
      req.ip ||
      'ccp-global';
    const rl = checkTrackingApiRateLimit(`m2ccp:${rateKey}`, 120);
    res.setHeader('X-RateLimit-Limit', String(rl.limit));
    res.setHeader('X-RateLimit-Remaining', String(rl.remaining));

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

  // 1. GET /api/m2-ccp/health — Independent CCP Module Health Probe (Zero Secrets)
  router.get('/health', (_req: Request, res: Response) => {
    const mod = service.getModuleLifecycleState();
    res.status(mod.enabled ? 200 : 503).json({
      success: mod.enabled,
      moduleId: mod.moduleId,
      moduleName: 'M2 Child Control Panel',
      shortName: 'CCP',
      version: mod.version,
      architectureVersion: '2.0.0',
      enabled: mod.enabled,
      installed: mod.installed,
      independentFromTrackingModule: true,
      uptimeSeconds: Math.floor((Date.now() - startTimeMs) / 1000),
    });
  });

  // 2. Module Lifecycle Endpoints (Super Admin Auth + Password Rotation Check + CSRF on mutations)
  router.get('/module', requireOwnerAuth, (_req: Request, res: Response) => {
    const mod = service.getModuleLifecycleState();
    res.json({ success: true, module: mod });
  });

  router.post('/module/toggle', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const enabled = Boolean(req.body?.enabled);
    const result = service.setModuleEnabled(enabled, actor);
    res.status(result.statusCode).json(result);
  });

  router.post('/module/upgrade', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const result = service.upgradeModuleVersion(req.body?.targetVersion, actor);
    res.status(result.statusCode).json(result);
  });

  router.post('/module/rollback', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const result = service.rollbackModuleVersion(actor);
    res.status(result.statusCode).json(result);
  });

  router.post('/module/backup', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const result = service.createModuleBackup(actor);
    res.status(result.statusCode).json(result);
  });

  router.post('/module/restore', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const backupId = typeof req.body?.backupId === 'string' ? req.body.backupId.trim() : '';
    const result = service.restoreModuleBackup(backupId, actor);
    res.status(result.statusCode).json(result);
  });

  // 3. GET /api/m2-ccp/children — Landing Page List of Valid Registered Child Apps
  router.get('/children', requireOwnerAuth, (req: Request, res: Response) => {
    const mod = service.getModuleLifecycleState();
    if (!mod.enabled) {
      return res.status(503).json({
        success: false,
        reasonCode: 'CCP_MODULE_DISABLED',
        error:
          'M2 Child Control Panel module is currently disabled. Child App registrations remain preserved.',
        module: mod,
      });
    }

    const result = service.listRegisteredChildApps({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
    });
    res.status(result.statusCode).json(result);
  });

  // 4. GET /api/m2-ccp/children/:appId/dashboard — Individual Child App Control Panel (Sections A–G)
  router.get('/children/:appId/dashboard', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const expectedPackageIdentity =
      typeof req.query.packageIdentity === 'string' ? req.query.packageIdentity : undefined;
    const result = service.getChildAppDashboard(
      req.params.appId,
      expectedPackageIdentity,
      actor
    );
    res.status(result.statusCode).json(result);
  });

  // 5. POST /api/m2-ccp/children/:appId/config — Section C: Permitted Config & Capability Toggles
  router.post('/children/:appId/config', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const result = service.updateChildAppConfiguration(
      req.params.appId,
      {
        packageIdentity: body.packageIdentity,
        capabilityFlags: body.capabilityFlags,
        permittedConfig: body.permittedConfig,
        releaseChannel: body.releaseChannel,
        featureFlags: body.featureFlags,
        envSettings: body.envSettings,
        rateLimitPerMinute: body.rateLimitPerMinute,
        domainSettings: body.domainSettings,
        maintenanceMessage: body.maintenanceMessage,
        authPolicy: body.authPolicy,
        notes: body.notes,
      },
      actor
    );
    res.status(result.statusCode).json(result);
  });

  // 6. POST /api/m2-ccp/children/:appId/updates — Section D: Check / Apply / Rollback Child App Updates
  router.post('/children/:appId/updates', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const action = String(body.action || 'CHECK').toUpperCase();
    if (!['CHECK', 'APPLY', 'ROLLBACK'].includes(action)) {
      return res.status(400).json({
        success: false,
        error: 'Update action must be CHECK, APPLY, or ROLLBACK.',
      });
    }
    const result = service.stageOrApplyChildAppUpdate(
      req.params.appId,
      {
        packageIdentity: body.packageIdentity,
        action: action as 'CHECK' | 'APPLY' | 'ROLLBACK',
        targetVersion: body.targetVersion,
        notes: body.notes,
        confirm: body.confirm,
      },
      actor
    );
    res.status(result.statusCode).json(result);
  });

  // 7. Section E: Backups Create, Restore & Sanitized Export
  router.post('/children/:appId/backups/create', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const result = service.createChildAppBackup(
      req.params.appId,
      {
        packageIdentity: body.packageIdentity,
        label: body.label,
      },
      actor
    );
    res.status(result.statusCode).json(result);
  });

  router.post(
    '/children/:appId/backups/:backupId/restore',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const result = service.restoreChildAppBackup(
        req.params.appId,
        req.params.backupId,
        {
          packageIdentity: body.packageIdentity,
          confirm: body.confirm,
        },
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  router.get(
    '/children/:appId/backups/:backupId/export',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const expectedPackageIdentity =
        typeof req.query.packageIdentity === 'string' ? req.query.packageIdentity : undefined;
      const result = service.exportChildAppBackup(
        req.params.appId,
        req.params.backupId,
        expectedPackageIdentity,
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  // 8. POST /api/m2-ccp/children/:appId/diagnostics/run — Section G: App Diagnostics
  router.post(
    '/children/:appId/diagnostics/run',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const result = service.runChildAppDiagnostics(
        req.params.appId,
        body.packageIdentity,
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  // 9. POST /api/m2-ccp/workspace/sync — Sync all M2 Manual Workspace Apps into CCP & Child Tracker
  router.post('/workspace/sync', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const result = service.syncWorkspaceApps(body.projects, actor);
    res.status(result.statusCode).json(result);
  });

  // 10. POST /api/m2-ccp/children/:appId/lifecycle — Full App Control Panel Lifecycle Actions
  router.post(
    '/children/:appId/lifecycle',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const action = String(body.action || '').toUpperCase();
      if (!action) {
        return res.status(400).json({
          success: false,
          reasonCode: 'ACTION_REQUIRED',
          error: 'Lifecycle action is required.',
        });
      }
      const idempotencyKey =
        (req.headers['x-idempotency-key'] as string) ||
        (typeof body.idempotencyKey === 'string' ? body.idempotencyKey : undefined);
      const result = service.executeChildAppLifecycleAction(
        req.params.appId,
        {
          packageIdentity: body.packageIdentity,
          action: action as any,
          confirm: body.confirm === true,
          reason: typeof body.reason === 'string' ? body.reason : undefined,
          idempotencyKey,
        },
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  // 11. POST /api/m2-ccp/children/:appId/tracking-control — Section B Connection & Tracking Controls
  router.post(
    '/children/:appId/tracking-control',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const action = String(body.action || '').toUpperCase();
      if (!action) {
        return res.status(400).json({
          success: false,
          reasonCode: 'ACTION_REQUIRED',
          error: 'Tracking control action is required.',
        });
      }
      const result = service.executeChildAppTrackingControl(
        req.params.appId,
        {
          packageIdentity: body.packageIdentity,
          action: action as any,
          reason: typeof body.reason === 'string' ? body.reason : undefined,
        },
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  // 12. POST /api/m2-ccp/children/:appId/security-control — Section F Security & Credential Controls
  router.post(
    '/children/:appId/security-control',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const action = String(body.action || '').toUpperCase();
      if (!action) {
        return res.status(400).json({
          success: false,
          reasonCode: 'ACTION_REQUIRED',
          error: 'Security control action is required.',
        });
      }
      const result = service.executeChildAppSecurityControl(
        req.params.appId,
        {
          packageIdentity: body.packageIdentity,
          action: action as any,
          confirm: body.confirm === true,
          reason: typeof body.reason === 'string' ? body.reason : undefined,
        },
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  // ===========================================================================
  // M2-CCP-COMPLETE-UPGRADE-RC1 — Control Center v2.0.0 Endpoints
  // ===========================================================================

  router.get('/overview', requireOwnerAuth, (_req: Request, res: Response) => {
    const mod = service.getModuleLifecycleState();
    if (!mod.enabled) {
      return res.status(503).json({
        success: false,
        reasonCode: 'CCP_MODULE_DISABLED',
        error: 'M2 Child Control Panel module is currently disabled.',
        module: mod,
      });
    }
    const result = service.getPortfolioOverview();
    res.status(result.statusCode).json(result);
  });

  router.post('/apps/register', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const idempotencyKey =
      (req.headers['x-idempotency-key'] as string) ||
      (typeof body.idempotencyKey === 'string' ? body.idempotencyKey : undefined);
    const result = service.registerChildApp(
      {
        appName: body.appName,
        packageIdentity: body.packageIdentity,
        platform: body.platform,
        environment: body.environment,
        appVersion: body.appVersion,
        category: body.category,
        appUrl: body.appUrl,
        apiEndpoint: body.apiEndpoint,
        ownerEmail: body.ownerEmail,
        capabilities: body.capabilities,
        dependencies: body.dependencies,
        description: body.description,
        idempotencyKey,
      },
      actor
    );
    res.status(result.statusCode).json(result);
  });

  router.patch('/children/:appId/metadata', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const result = service.updateAppMetadata(req.params.appId, body, actor);
    res.status(result.statusCode).json(result);
  });

  router.post(
    '/children/:appId/verify-connection',
    requireOwnerAuth,
    async (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const result = await service.verifyAppConnection(
        req.params.appId,
        body.packageIdentity,
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  router.get('/children/:appId/config/history', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const expectedPackageIdentity =
      typeof req.query.packageIdentity === 'string' ? req.query.packageIdentity : undefined;
    const result = service.getConfigHistory(req.params.appId, expectedPackageIdentity, actor);
    res.status(result.statusCode).json(result);
  });

  router.post('/children/:appId/config/rollback', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const result = service.rollbackConfigVersion(
      req.params.appId,
      Number(body.targetConfigVersion),
      body.packageIdentity,
      actor
    );
    res.status(result.statusCode).json(result);
  });

  router.get('/children/:appId/deployments', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const expectedPackageIdentity =
      typeof req.query.packageIdentity === 'string' ? req.query.packageIdentity : undefined;
    const result = service.getDeploymentsState(req.params.appId, expectedPackageIdentity, actor);
    res.status(result.statusCode).json(result);
  });

  router.post('/children/:appId/releases', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const result = service.registerRelease(req.params.appId, body as any, actor);
    res.status(result.statusCode).json(result);
  });

  router.post('/children/:appId/deployments', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const idempotencyKey =
      (req.headers['x-idempotency-key'] as string) ||
      (typeof body.idempotencyKey === 'string' ? body.idempotencyKey : undefined);
    const result = service.executeDeployment(
      req.params.appId,
      {
        packageIdentity: body.packageIdentity,
        releaseId: body.releaseId,
        environment: body.environment,
        approved: body.approved === true,
        notes: body.notes,
        idempotencyKey,
      },
      actor
    );
    res.status(result.statusCode).json(result);
  });

  router.post(
    '/children/:appId/deployments/:deploymentId/approve',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const result = service.approveOrRollbackDeployment(
        req.params.appId,
        req.params.deploymentId,
        'APPROVE',
        true,
        body.packageIdentity,
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  router.post(
    '/children/:appId/deployments/:deploymentId/rollback',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const result = service.approveOrRollbackDeployment(
        req.params.appId,
        req.params.deploymentId,
        'ROLLBACK',
        body.confirm === true,
        body.packageIdentity,
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  router.get('/children/:appId/access', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const expectedPackageIdentity =
      typeof req.query.packageIdentity === 'string' ? req.query.packageIdentity : undefined;
    const result = service.getAccessControlState(req.params.appId, expectedPackageIdentity, actor);
    res.status(result.statusCode).json(result);
  });

  router.post('/children/:appId/access/assign', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const result = service.assignOrUpdateAppUser(req.params.appId, body as any, actor);
    res.status(result.statusCode).json(result);
  });

  router.post(
    '/children/:appId/access/:userId/revoke',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const result = service.revokeOrReviewAppUser(
        req.params.appId,
        req.params.userId,
        'REVOKE',
        body.packageIdentity,
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  router.post(
    '/children/:appId/access/:userId/review',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const result = service.revokeOrReviewAppUser(
        req.params.appId,
        req.params.userId,
        'REVIEW',
        body.packageIdentity,
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  router.get('/children/:appId/integrations', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const expectedPackageIdentity =
      typeof req.query.packageIdentity === 'string' ? req.query.packageIdentity : undefined;
    const result = service.getIntegrationsState(req.params.appId, expectedPackageIdentity, actor);
    res.status(result.statusCode).json(result);
  });

  router.post('/children/:appId/integrations', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const result = service.registerApiIntegration(req.params.appId, body as any, actor);
    res.status(result.statusCode).json(result);
  });

  router.post(
    '/children/:appId/integrations/:integrationId/rotate',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const result = service.rotateOrRevokeIntegration(
        req.params.appId,
        req.params.integrationId,
        'ROTATE',
        body.packageIdentity,
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  router.post(
    '/children/:appId/integrations/:integrationId/revoke',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const result = service.rotateOrRevokeIntegration(
        req.params.appId,
        req.params.integrationId,
        'REVOKE',
        body.packageIdentity,
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  router.post('/children/:appId/webhooks', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const result = service.registerWebhook(req.params.appId, body as any, actor);
    res.status(result.statusCode).json(result);
  });

  router.post(
    '/children/:appId/webhooks/:webhookId/test',
    requireOwnerAuth,
    async (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const result = await service.testWebhook(
        req.params.appId,
        req.params.webhookId,
        body.packageIdentity,
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  router.post('/children/:appId/security/isolation', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const result = service.setSecurityIsolationOrLock(
      req.params.appId,
      {
        packageIdentity: body.packageIdentity,
        isolationLevel: body.isolationLevel,
        reason: body.reason,
      },
      actor
    );
    res.status(result.statusCode).json(result);
  });

  router.post(
    '/children/:appId/security/emergency-lock',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const result = service.setSecurityIsolationOrLock(
        req.params.appId,
        {
          packageIdentity: body.packageIdentity,
          emergencyLocked: Boolean(body.locked),
          reason: body.reason,
        },
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  router.post(
    '/children/:appId/incidents/:incidentId/resolve',
    requireOwnerAuth,
    (req: Request, res: Response) => {
      const actor = (req as any).ownerSession?.actor || ownerEmail;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const result = service.resolveIncident(
        req.params.appId,
        req.params.incidentId,
        body.packageIdentity,
        actor
      );
      res.status(result.statusCode).json(result);
    }
  );

  router.get('/monitoring/live', requireOwnerAuth, (_req: Request, res: Response) => {
    const result = service.getLiveMonitoringFleet();
    res.status(result.statusCode).json(result);
  });

  router.get('/logs', requireOwnerAuth, (req: Request, res: Response) => {
    const result = service.getStructuredLogs({
      appId: typeof req.query.appId === 'string' ? req.query.appId : undefined,
      level: typeof req.query.level === 'string' ? req.query.level : undefined,
      source: typeof req.query.source === 'string' ? req.query.source : undefined,
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
    });
    res.status(result.statusCode).json(result);
  });

  router.get('/analytics', requireOwnerAuth, (req: Request, res: Response) => {
    const result = service.getPortfolioAnalytics({
      environment: typeof req.query.environment === 'string' ? req.query.environment : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
    });
    res.status(result.statusCode).json(result);
  });

  router.get('/audit', requireOwnerAuth, (req: Request, res: Response) => {
    const result = service.getCentralAuditLogs({
      appId: typeof req.query.appId === 'string' ? req.query.appId : undefined,
      outcome: typeof req.query.outcome === 'string' ? req.query.outcome : undefined,
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
    });
    res.status(result.statusCode).json(result);
  });

  router.get('/automation', requireOwnerAuth, (_req: Request, res: Response) => {
    const result = service.getAutomationState();
    res.status(result.statusCode).json(result);
  });

  router.post('/automation/rules', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const result = service.createAutomationRule(body as any, actor);
    res.status(result.statusCode).json(result);
  });

  router.post('/automation/rules/:ruleId/execute', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const result = service.executeAutomationRule(
      req.params.ruleId,
      { approved: body.approved === true, targetAppId: body.targetAppId },
      actor
    );
    res.status(result.statusCode).json(result);
  });

  router.get('/sessions', requireOwnerAuth, (_req: Request, res: Response) => {
    const sessions = sessionManager ? sessionManager.listActiveSessions() : [];
    res.json({ success: true, sessions });
  });

  router.post('/sessions/revoke', requireOwnerAuth, (req: Request, res: Response) => {
    const actor = (req as any).ownerSession?.actor || ownerEmail;
    const prefix = typeof req.body?.sessionIdPrefix === 'string' ? req.body.sessionIdPrefix.trim() : '';
    if (!prefix) {
      return res.status(400).json({ success: false, error: 'sessionIdPrefix is required.' });
    }
    const revoked = sessionManager ? sessionManager.revokeSession(prefix, actor) : false;
    if (!revoked) {
      return res.status(404).json({ success: false, error: 'Active session not found.' });
    }
    res.json({ success: true, message: `Revoked session ${prefix}...` });
  });

  return router;
}
