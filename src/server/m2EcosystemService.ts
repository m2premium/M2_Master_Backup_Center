// src/server/m2EcosystemService.ts
// M2 Master Ecosystem (CMD M2-ECOSYSTEM-TRANSFORMATION-029)
// Centralized Parent-Child Registry, Automated Child-to-Parent Reporting,
// Complaints/Incidents/Support Ticket Engine, Two-Stage Domain Readiness, and Audit Ledger.
//
// Security guarantees:
// - Service keys stored strictly as SHA-256 hashes (compared with crypto.timingSafeEqual).
// - HMAC signing secrets stored encrypted at rest via AES-256-GCM (never logged or returned after issuance).
// - Replay protection (±5 min timestamp skew) + (appId, reportId) idempotent deduplication.
// - Strict payload validation rejecting password/token/privateKey/PII fields.
// - Zero invented URLs, zero fake ACTIVE statuses, zero unverified backup claims.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  M2_DECOMMISSIONED_INTERNAL_MODULES,
  M2_ECOSYSTEM_CHILD_APPS,
  M2_ECOSYSTEM_IDENTITY,
  M2_GLOBAL_APP_STANDARDS,
} from '../data/parentChildAppRegistryData.js';
import type {
  M2ChildBackupStatus,
  M2ChildDeploymentStatus,
  M2ChildEnvironment,
  M2ChildHealthReport,
  M2ChildHealthStatus,
  M2ChildLifecycleStatus,
  M2ChildUpdateStatus,
  M2DnsVerificationStatus,
  M2DomainMigrationStatus,
  M2DomainStage,
  M2EcosystemAuditEntry,
  M2EcosystemChildAppEntry,
  M2EcosystemSummaryMetrics,
  M2EcosystemTicket,
  M2SslStatus,
  M2TicketCategory,
  M2TicketSeverity,
  M2TicketStatus,
} from '../types/m2EcosystemTypes.js';

const PROHIBITED_PAYLOAD_KEYS = new Set([
  'password',
  'passwd',
  'pwd',
  'privatekey',
  'private_key',
  'secret',
  'clientsecret',
  'client_secret',
  'accesstoken',
  'access_token',
  'refreshtoken',
  'refresh_token',
  'apikey',
  'api_key',
  'servicekey',
  'service_key',
  'authorization',
  'ssn',
  'creditcard',
  'credit_card',
  'cardnumber',
  'card_number',
  'cvv',
  'pin',
  'mnemonic',
  'seedphrase',
  'seed_phrase',
]);

const VALID_LIFECYCLE_STATUSES: readonly M2ChildLifecycleStatus[] = [
  'PLANNED',
  'REGISTERED',
  'CONNECTING',
  'ACTIVE',
  'WARNING',
  'DEGRADED',
  'OFFLINE',
  'MAINTENANCE',
  'SUSPENDED',
  'DECOMMISSIONED',
];

const VALID_TICKET_STATUSES: readonly M2TicketStatus[] = [
  'RECEIVED',
  'ACKNOWLEDGED',
  'UNDER_REVIEW',
  'IN_PROGRESS',
  'WAITING_FOR_CHILD',
  'RESOLVED',
  'CLOSED',
  'REJECTED',
];

const VALID_TICKET_SEVERITIES: readonly M2TicketSeverity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const VALID_TICKET_CATEGORIES: readonly M2TicketCategory[] = [
  'BUG_REPORT',
  'COMPLAINT',
  'DEPLOYMENT_FAILURE',
  'HEALTH_INCIDENT',
  'SECURITY_CONCERN',
  'BACKUP_ALERT',
  'UPDATE_ISSUE',
  'INTEGRATION_SUPPORT',
  'FEATURE_REQUEST',
];

interface StoredChildCredentials {
  serviceKeyHashHex: string;
  serviceKeyMask: string;
  hmacSecretEncrypted: string;
  provisionedAt: string;
  provisionedBy: string;
}

interface PersistedEcosystemState {
  schemaVersion: number;
  apps: M2EcosystemChildAppEntry[];
  credentials: Record<string, StoredChildCredentials>;
  reports: M2ChildHealthReport[];
  tickets: M2EcosystemTicket[];
  auditLogs: M2EcosystemAuditEntry[];
  updatedAt: string;
}

const DEFAULT_MAX_TIMESTAMP_SKEW_MS = 5 * 60 * 1000;
const MAX_REPORTS_RETAINED = 1000;
const MAX_AUDIT_RETAINED = 1000;

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length || a.length === 0) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
  } catch {
    return false;
  }
}

function findProhibitedKey(obj: unknown, depth = 0): string | null {
  if (depth > 6 || !obj || typeof obj !== 'object') return null;
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const hit = findProhibitedKey(item, depth + 1);
      if (hit) return hit;
    }
    return null;
  }
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const normalized = k.toLowerCase().replace(/[^a-z_]/g, '');
    if (PROHIBITED_PAYLOAD_KEYS.has(normalized) || PROHIBITED_PAYLOAD_KEYS.has(k.toLowerCase())) {
      return k;
    }
    const nested = findProhibitedKey(v, depth + 1);
    if (nested) return nested;
  }
  return null;
}

function isValidHttpsDomainOrUrl(value: string): { ok: boolean; normalized?: string; error?: string } {
  const trimmed = value.trim();
  if (!trimmed) return { ok: false, error: 'Value cannot be empty.' };
  const candidate = trimmed.startsWith('http://') || trimmed.startsWith('https://')
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:') {
      return { ok: false, error: 'Only HTTPS URLs/domains are permitted.' };
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return { ok: false, error: 'Private, loopback, or link-local hosts are rejected.' };
    }
    if (!host.includes('.')) {
      return { ok: false, error: 'Domain must be a valid fully qualified hostname.' };
    }
    return { ok: true, normalized: trimmed.startsWith('https://') ? parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname) : host };
  } catch {
    return { ok: false, error: 'Invalid URL or domain format.' };
  }
}

export class M2EcosystemService {
  private apps: M2EcosystemChildAppEntry[] = [];
  private credentials = new Map<string, StoredChildCredentials>();
  private reports: M2ChildHealthReport[] = [];
  private reportDedupKeys = new Set<string>();
  private tickets: M2EcosystemTicket[] = [];
  private auditLogs: M2EcosystemAuditEntry[] = [];
  private stateFilePath: string | null;
  private encryptionKey: Buffer;

  constructor(options?: { stateFilePath?: string | null; encryptionSecret?: string }) {
    const secretSource =
      options?.encryptionSecret ||
      process.env.M2_ECOSYSTEM_SECRET ||
      process.env.M2_VAULT_MASTER_KEY ||
      crypto.randomBytes(32).toString('hex');
    this.encryptionKey = crypto.createHash('sha256').update(secretSource, 'utf8').digest();

    if (options && 'stateFilePath' in options) {
      this.stateFilePath = options.stateFilePath ?? null;
    } else {
      const dataDir = path.resolve(process.cwd(), 'data');
      this.stateFilePath = path.join(dataDir, 'm2_ecosystem_state.json');
    }

    this.loadOrSeed();
  }

  private encryptSecret(plaintext: string): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.encryptionKey, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('hex')}.${tag.toString('hex')}.${encrypted.toString('hex')}`;
  }

  private decryptSecret(encoded: string): string | null {
    try {
      const [ivHex, tagHex, dataHex] = encoded.split('.');
      if (!ivHex || !tagHex || !dataHex) return null;
      const decipher = crypto.createDecipheriv(
        'aes-256-gcm',
        this.encryptionKey,
        Buffer.from(ivHex, 'hex')
      );
      decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
      const decrypted = Buffer.concat([
        decipher.update(Buffer.from(dataHex, 'hex')),
        decipher.final(),
      ]);
      return decrypted.toString('utf8');
    } catch {
      return null;
    }
  }

  private cloneSeedApps(): M2EcosystemChildAppEntry[] {
    return M2_ECOSYSTEM_CHILD_APPS.map((a) => ({
      ...a,
      domain: { ...a.domain },
    }));
  }

  private loadOrSeed(): void {
    const seedApps = this.cloneSeedApps();
    if (this.stateFilePath && fs.existsSync(this.stateFilePath)) {
      try {
        const raw = fs.readFileSync(this.stateFilePath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<PersistedEcosystemState>;
        const persistedById = new Map<string, M2EcosystemChildAppEntry>();
        if (Array.isArray(parsed.apps)) {
          for (const entry of parsed.apps) {
            if (entry && typeof entry.appId === 'string') {
              persistedById.set(entry.appId, entry);
            }
          }
        }
        // Always ensure all 15 authoritative roadmap apps exist without inventing extra fake active entries
        this.apps = seedApps.map((seed) => {
          const existing = persistedById.get(seed.appId);
          if (!existing) return seed;
          return {
            ...seed,
            ...existing,
            domain: { ...seed.domain, ...(existing.domain || {}) },
          };
        });
        this.credentials = new Map(Object.entries(parsed.credentials || {}));
        this.reports = Array.isArray(parsed.reports) ? parsed.reports : [];
        this.reportDedupKeys = new Set(this.reports.map((r) => r.dedupKey));
        this.tickets = Array.isArray(parsed.tickets) ? parsed.tickets : [];
        this.auditLogs = Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [];
        this.recomputeTicketCounts();
        return;
      } catch {
        // Fall through to clean authoritative seed if file is unreadable
      }
    }
    this.apps = seedApps;
    this.credentials = new Map();
    this.reports = [];
    this.reportDedupKeys = new Set();
    this.tickets = [];
    this.auditLogs = [];
    this.appendAudit({
      actor: 'SYSTEM',
      actorRole: 'SYSTEM',
      action: 'ECOSYSTEM_REGISTRY_INITIALIZED',
      outcome: 'SUCCESS',
      details: `Initialized M2 Master Ecosystem Solutions registry with ${this.apps.length} planned independent child applications.`,
    });
  }

  private persist(): void {
    if (!this.stateFilePath) return;
    try {
      const dir = path.dirname(this.stateFilePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const payload: PersistedEcosystemState = {
        schemaVersion: 1,
        apps: this.apps,
        credentials: Object.fromEntries(this.credentials.entries()),
        reports: this.reports.slice(0, MAX_REPORTS_RETAINED),
        tickets: this.tickets,
        auditLogs: this.auditLogs.slice(0, MAX_AUDIT_RETAINED),
        updatedAt: new Date().toISOString(),
      };
      const tmpPath = `${this.stateFilePath}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), { encoding: 'utf8', mode: 0o600 });
      fs.renameSync(tmpPath, this.stateFilePath);
    } catch {
      // Non-fatal in read-only sandboxes; in-memory state stays authoritative
    }
  }

  private recomputeTicketCounts(): void {
    const openCounts = new Map<string, number>();
    const hasCritical = new Set<string>();
    for (const t of this.tickets) {
      if (t.status !== 'RESOLVED' && t.status !== 'CLOSED' && t.status !== 'REJECTED') {
        openCounts.set(t.appId, (openCounts.get(t.appId) || 0) + 1);
        if (t.severity === 'CRITICAL') hasCritical.add(t.appId);
      }
    }
    for (const app of this.apps) {
      const count = openCounts.get(app.appId) || 0;
      app.openTicketsCount = count;
      if (hasCritical.has(app.appId)) {
        app.supportStatus = 'ESCALATED';
      } else if (count > 0) {
        app.supportStatus = 'ACTIVE_TICKET';
      } else {
        app.supportStatus = 'OPEN_READY';
      }
    }
  }

  public appendAudit(entry: {
    actor: string;
    actorRole: M2EcosystemAuditEntry['actorRole'];
    action: string;
    targetAppId?: string;
    outcome: M2EcosystemAuditEntry['outcome'];
    details: string;
  }): M2EcosystemAuditEntry {
    const item: M2EcosystemAuditEntry = {
      id: `ECO-AUD-${crypto.randomBytes(6).toString('hex').toUpperCase()}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    this.auditLogs.unshift(item);
    if (this.auditLogs.length > MAX_AUDIT_RETAINED) {
      this.auditLogs = this.auditLogs.slice(0, MAX_AUDIT_RETAINED);
    }
    return item;
  }

  public getAppById(appId: string): M2EcosystemChildAppEntry | undefined {
    return this.apps.find((a) => a.appId === appId);
  }

  public computeSummary(): M2EcosystemSummaryMetrics {
    const s: M2EcosystemSummaryMetrics = {
      totalRegisteredApps: this.apps.length,
      existingRoadmapCount: 0,
      independentRebuildCount: 0,
      plannedApps: 0,
      registeredApps: 0,
      connectingApps: 0,
      activeApps: 0,
      warningApps: 0,
      degradedApps: 0,
      offlineApps: 0,
      maintenanceApps: 0,
      suspendedApps: 0,
      decommissionedApps: 0,
      connectedIntegrations: 0,
      deploymentFailures: 0,
      pendingComplaints: 0,
      criticalIncidents: 0,
      updateAlerts: 0,
      backupAlerts: 0,
      stageAComplete: 0,
      stageBReadyOrActive: 0,
      totalReportsReceived: this.reports.length,
      totalTickets: this.tickets.length,
    };

    for (const app of this.apps) {
      if (app.group === 'EXISTING_ROADMAP') s.existingRoadmapCount++;
      else s.independentRebuildCount++;

      switch (app.lifecycleStatus) {
        case 'PLANNED': s.plannedApps++; break;
        case 'REGISTERED': s.registeredApps++; break;
        case 'CONNECTING': s.connectingApps++; break;
        case 'ACTIVE': s.activeApps++; break;
        case 'WARNING': s.warningApps++; break;
        case 'DEGRADED': s.degradedApps++; break;
        case 'OFFLINE': s.offlineApps++; break;
        case 'MAINTENANCE': s.maintenanceApps++; break;
        case 'SUSPENDED': s.suspendedApps++; break;
        case 'DECOMMISSIONED': s.decommissionedApps++; break;
      }

      if (app.integrationStatus === 'CONNECTED') s.connectedIntegrations++;
      if (app.deploymentStatus === 'FAILED') s.deploymentFailures++;
      if (app.updateStatus === 'UPDATE_AVAILABLE' || app.updateStatus === 'UPDATE_PENDING_APPROVAL' || app.updateStatus === 'FAILED') {
        s.updateAlerts++;
      }
      if (app.backupStatus === 'OVERDUE' || app.backupStatus === 'FAILED') {
        s.backupAlerts++;
      }
      if (app.domain.freeDomain && app.domain.stage !== 'STAGE_A_PENDING') {
        s.stageAComplete++;
      }
      if (app.domain.stage === 'STAGE_B_ACTIVE' || app.domain.migrationReadiness === 'READY' || app.domain.migrationReadiness === 'COMPLETE') {
        s.stageBReadyOrActive++;
      }
    }

    for (const t of this.tickets) {
      const isOpen = t.status !== 'RESOLVED' && t.status !== 'CLOSED' && t.status !== 'REJECTED';
      if (isOpen) {
        s.pendingComplaints++;
        if (t.severity === 'CRITICAL') s.criticalIncidents++;
      }
    }

    return s;
  }

  public listApps(filters?: {
    status?: string;
    category?: string;
    group?: string;
    search?: string;
  }): { apps: M2EcosystemChildAppEntry[]; summary: M2EcosystemSummaryMetrics } {
    let list = [...this.apps];
    if (filters?.status && filters.status !== 'ALL') {
      const st = filters.status.toUpperCase();
      list = list.filter((a) => a.lifecycleStatus === st || a.healthStatus === st);
    }
    if (filters?.category && filters.category !== 'ALL') {
      const cat = filters.category.toLowerCase();
      list = list.filter((a) => a.category.toLowerCase() === cat);
    }
    if (filters?.group && filters.group !== 'ALL') {
      const grp = filters.group.toUpperCase();
      list = list.filter((a) => a.group === grp);
    }
    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.appId.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q)
      );
    }
    return {
      apps: list.map((a) => ({ ...a, domain: { ...a.domain } })),
      summary: this.computeSummary(),
    };
  }

  public getAppDetails(appId: string) {
    const app = this.getAppById(appId);
    if (!app) return null;
    return {
      app: { ...app, domain: { ...app.domain } },
      recentReports: this.reports.filter((r) => r.appId === appId).slice(0, 25),
      tickets: this.tickets.filter((t) => t.appId === appId).slice(0, 50),
      auditLogs: this.auditLogs.filter((l) => l.targetAppId === appId).slice(0, 40),
    };
  }

  public provisionServiceCredentials(
    appId: string,
    actor: string
  ): {
    success: boolean;
    statusCode: number;
    error?: string;
    appId?: string;
    serviceKey?: string;
    hmacSigningSecret?: string;
    serviceKeyMask?: string;
    warning?: string;
  } {
    const app = this.getAppById(appId);
    if (!app) {
      return { success: false, statusCode: 404, error: `Unknown child application ID: ${appId}` };
    }
    const rawServiceKey = `m2_sk_${app.slug.replace(/[^a-z0-9]/g, '')}_${crypto.randomBytes(24).toString('base64url')}`;
    const rawHmacSecret = `m2_hs_${crypto.randomBytes(32).toString('base64url')}`;
    const mask = `${rawServiceKey.slice(0, 12)}...${rawServiceKey.slice(-4)}`;

    this.credentials.set(appId, {
      serviceKeyHashHex: sha256Hex(rawServiceKey),
      serviceKeyMask: mask,
      hmacSecretEncrypted: this.encryptSecret(rawHmacSecret),
      provisionedAt: new Date().toISOString(),
      provisionedBy: actor,
    });

    app.hasServiceKey = true;
    app.serviceKeyMask = mask;
    if (app.integrationStatus === 'NOT_CONNECTED' || app.integrationStatus === 'REVOKED') {
      app.integrationStatus = 'KEY_PROVISIONED';
    }
    if (app.lifecycleStatus === 'PLANNED') {
      app.lifecycleStatus = 'REGISTERED';
    }
    app.lastActivityAt = new Date().toISOString();

    this.appendAudit({
      actor,
      actorRole: 'PARENT_SUPER_ADMIN',
      action: 'CHILD_SERVICE_KEY_PROVISIONED',
      targetAppId: appId,
      outcome: 'SUCCESS',
      details: `Provisioned scoped service key (${mask}) and HMAC signing secret for ${app.name}.`,
    });
    this.persist();

    return {
      success: true,
      statusCode: 201,
      appId,
      serviceKey: rawServiceKey,
      hmacSigningSecret: rawHmacSecret,
      serviceKeyMask: mask,
      warning: 'Store these credentials securely in the child application server environment. They will not be displayed again.',
    };
  }

  public verifyChildRequestAuth(params: {
    appId?: string;
    serviceKey?: string;
    signature?: string;
    timestamp?: string;
    reportId?: string;
    rawBody: string;
    requireReplayHeaders?: boolean;
  }): {
    authenticated: boolean;
    statusCode: number;
    reasonCode?: string;
    error?: string;
    authMethod?: 'SERVICE_KEY' | 'HMAC_SHA256';
    app?: M2EcosystemChildAppEntry;
  } {
    const appId = (params.appId || '').trim();
    if (!appId) {
      return {
        authenticated: false,
        statusCode: 401,
        reasonCode: 'MISSING_APP_ID',
        error: 'x-m2-app-id header is required.',
      };
    }

    const app = this.getAppById(appId);
    if (!app) {
      return {
        authenticated: false,
        statusCode: 404,
        reasonCode: 'UNKNOWN_CHILD_APP',
        error: 'Child application ID is not registered.',
      };
    }

    const creds = this.credentials.get(appId);
    if (!creds) {
      return {
        authenticated: false,
        statusCode: 401,
        reasonCode: 'CREDENTIALS_NOT_PROVISIONED',
        error: 'No active service credentials provisioned for this child application.',
      };
    }

    if (params.requireReplayHeaders) {
      const tsStr = (params.timestamp || '').trim();
      const tsMs = /^\d+$/.test(tsStr) ? Number(tsStr) : Date.parse(tsStr);
      if (!Number.isFinite(tsMs)) {
        return {
          authenticated: false,
          statusCode: 400,
          reasonCode: 'INVALID_TIMESTAMP',
          error: 'Valid x-m2-timestamp header (ISO-8601 or epoch ms) is required.',
        };
      }
      if (Math.abs(Date.now() - tsMs) > DEFAULT_MAX_TIMESTAMP_SKEW_MS) {
        return {
          authenticated: false,
          statusCode: 401,
          reasonCode: 'TIMESTAMP_OUT_OF_WINDOW',
          error: 'Request timestamp exceeds the allowed ±5 minute replay window.',
        };
      }
      if (!params.reportId || params.reportId.trim().length < 4 || params.reportId.trim().length > 128) {
        return {
          authenticated: false,
          statusCode: 400,
          reasonCode: 'INVALID_REPORT_ID',
          error: 'Valid x-m2-report-id header (4–128 chars) is required for deduplication.',
        };
      }
    }

    // Method 1: Per-app HMAC-SHA256 signature over `${timestamp}.${reportId}.${rawBody}`
    if (params.signature && params.signature.trim()) {
      const secret = this.decryptSecret(creds.hmacSecretEncrypted);
      if (!secret) {
        return {
          authenticated: false,
          statusCode: 500,
          reasonCode: 'CREDENTIAL_STORE_ERROR',
          error: 'Unable to verify HMAC signing secret.',
        };
      }
      const sigClean = params.signature.trim().replace(/^sha256=/i, '');
      const canonical = `${params.timestamp || ''}.${params.reportId || ''}.${params.rawBody}`;
      const expectedHex = crypto
        .createHmac('sha256', secret)
        .update(canonical, 'utf8')
        .digest('hex');
      if (!safeEqualHex(sigClean, expectedHex)) {
        this.appendAudit({
          actor: appId,
          actorRole: 'CHILD_SERVICE',
          action: 'CHILD_AUTH_FAILED',
          targetAppId: appId,
          outcome: 'DENIED',
          details: 'Invalid HMAC-SHA256 signature presented.',
        });
        this.persist();
        return {
          authenticated: false,
          statusCode: 401,
          reasonCode: 'INVALID_SIGNATURE',
          error: 'HMAC-SHA256 signature verification failed.',
        };
      }
      return { authenticated: true, statusCode: 200, authMethod: 'HMAC_SHA256', app };
    }

    // Method 2: Per-app Service Key (SHA-256 timing-safe comparison)
    if (params.serviceKey && params.serviceKey.trim()) {
      const presentedHash = sha256Hex(params.serviceKey.trim());
      if (!safeEqualHex(presentedHash, creds.serviceKeyHashHex)) {
        this.appendAudit({
          actor: appId,
          actorRole: 'CHILD_SERVICE',
          action: 'CHILD_AUTH_FAILED',
          targetAppId: appId,
          outcome: 'DENIED',
          details: 'Invalid service key presented.',
        });
        this.persist();
        return {
          authenticated: false,
          statusCode: 401,
          reasonCode: 'INVALID_SERVICE_KEY',
          error: 'Child service key verification failed.',
        };
      }
      return { authenticated: true, statusCode: 200, authMethod: 'SERVICE_KEY', app };
    }

    return {
      authenticated: false,
      statusCode: 401,
      reasonCode: 'MISSING_CHILD_AUTH',
      error: 'Provide x-m2-signature (HMAC-SHA256) or x-m2-service-key.',
    };
  }

  public ingestChildReport(input: {
    app: M2EcosystemChildAppEntry;
    reportId: string;
    timestamp: string;
    authMethod: 'SERVICE_KEY' | 'HMAC_SHA256';
    body: Record<string, unknown>;
  }): {
    success: boolean;
    statusCode: number;
    duplicate?: boolean;
    accepted?: boolean;
    error?: string;
    reasonCode?: string;
    report?: M2ChildHealthReport;
    dedupKey?: string;
    retryPolicy?: { maxRetries: number; backoffSeconds: number; preserveReportId: boolean };
  } {
    const prohibited = findProhibitedKey(input.body);
    if (prohibited) {
      this.appendAudit({
        actor: input.app.appId,
        actorRole: 'CHILD_SERVICE',
        action: 'CHILD_REPORT_REJECTED_SENSITIVE_FIELD',
        targetAppId: input.app.appId,
        outcome: 'DENIED',
        details: `Rejected telemetry report containing prohibited sensitive key "${prohibited}".`,
      });
      this.persist();
      return {
        success: false,
        statusCode: 400,
        reasonCode: 'PROHIBITED_SENSITIVE_FIELD',
        error: `Report payload rejected: sensitive field "${prohibited}" is not permitted in telemetry.`,
      };
    }

    const dedupKey = `${input.app.appId}::${input.reportId.trim()}`;
    if (this.reportDedupKeys.has(dedupKey)) {
      this.appendAudit({
        actor: input.app.appId,
        actorRole: 'CHILD_SERVICE',
        action: 'CHILD_REPORT_DUPLICATE_IGNORED',
        targetAppId: input.app.appId,
        outcome: 'DUPLICATE',
        details: `Idempotent duplicate report ignored (reportId=${input.reportId.trim()}).`,
      });
      this.persist();
      return {
        success: true,
        statusCode: 200,
        duplicate: true,
        accepted: true,
        dedupKey,
        retryPolicy: { maxRetries: 5, backoffSeconds: 30, preserveReportId: true },
      };
    }

    const validHealth: M2ChildHealthStatus[] = ['HEALTHY', 'WARNING', 'DEGRADED', 'OFFLINE', 'CRITICAL'];
    const validDeploys: M2ChildDeploymentStatus[] = ['NOT_DEPLOYED', 'DEPLOYING', 'DEPLOYED', 'FAILED', 'ROLLED_BACK'];
    const validEnvs: M2ChildEnvironment[] = ['DEVELOPMENT', 'STAGING', 'PRODUCTION'];
    const validUpdates: M2ChildUpdateStatus[] = ['NOT_APPLICABLE', 'UP_TO_DATE', 'UPDATE_AVAILABLE', 'UPDATE_PENDING_APPROVAL', 'FAILED'];
    const validBackups: M2ChildBackupStatus[] = ['NOT_CONFIGURED', 'PENDING_VERIFICATION', 'VERIFIED', 'OVERDUE', 'FAILED'];

    const healthStatus = String(input.body.healthStatus || '').toUpperCase() as M2ChildHealthStatus;
    const deploymentStatus = String(input.body.deploymentStatus || '').toUpperCase() as M2ChildDeploymentStatus;
    const environment = String(input.body.environment || 'PRODUCTION').toUpperCase() as M2ChildEnvironment;
    const version = typeof input.body.version === 'string' ? input.body.version.trim().slice(0, 40) : '';
    const summary = typeof input.body.summary === 'string' ? input.body.summary.trim().slice(0, 500) : 'Status report received';
    const severityRaw = String(input.body.severity || 'LOW').toUpperCase() as M2TicketSeverity;
    const severity: M2TicketSeverity = VALID_TICKET_SEVERITIES.includes(severityRaw) ? severityRaw : 'LOW';

    if (!validHealth.includes(healthStatus)) {
      return {
        success: false,
        statusCode: 400,
        reasonCode: 'INVALID_HEALTH_STATUS',
        error: `healthStatus must be one of: ${validHealth.join(', ')}.`,
      };
    }
    if (!validDeploys.includes(deploymentStatus)) {
      return {
        success: false,
        statusCode: 400,
        reasonCode: 'INVALID_DEPLOYMENT_STATUS',
        error: `deploymentStatus must be one of: ${validDeploys.join(', ')}.`,
      };
    }
    if (!version) {
      return {
        success: false,
        statusCode: 400,
        reasonCode: 'VERSION_REQUIRED',
        error: 'Non-empty version string is required.',
      };
    }

    const updateStatusRaw = input.body.updateStatus ? (String(input.body.updateStatus).toUpperCase() as M2ChildUpdateStatus) : undefined;
    const updateStatus = updateStatusRaw && validUpdates.includes(updateStatusRaw) ? updateStatusRaw : undefined;

    const backupStatusRaw = input.body.backupStatus ? (String(input.body.backupStatus).toUpperCase() as M2ChildBackupStatus) : undefined;
    const backupProofRef = typeof input.body.backupVerifiedProofRef === 'string' ? input.body.backupVerifiedProofRef.trim().slice(0, 128) : null;
    // Truthfulness guard: NEVER mark backup VERIFIED without an actual proof reference string
    let backupStatus: M2ChildBackupStatus | undefined = undefined;
    if (backupStatusRaw && validBackups.includes(backupStatusRaw)) {
      backupStatus = backupStatusRaw === 'VERIFIED' && !backupProofRef ? 'PENDING_VERIFICATION' : backupStatusRaw;
    }

    const nowIso = new Date().toISOString();
    const report: M2ChildHealthReport = {
      reportId: input.reportId.trim(),
      dedupKey,
      appId: input.app.appId,
      appName: input.app.name,
      timestamp: input.timestamp,
      receivedAt: nowIso,
      environment: validEnvs.includes(environment) ? environment : 'DEVELOPMENT',
      version,
      deploymentStatus,
      healthStatus,
      updateStatus,
      availableUpdateVersion: typeof input.body.availableUpdateVersion === 'string' ? input.body.availableUpdateVersion.trim().slice(0, 40) : null,
      backupStatus,
      backupVerifiedProofRef: backupProofRef,
      performance:
        input.body.performance && typeof input.body.performance === 'object'
          ? {
              uptimeSeconds: typeof (input.body.performance as any).uptimeSeconds === 'number' ? Math.max(0, (input.body.performance as any).uptimeSeconds) : undefined,
              responseTimeMs: typeof (input.body.performance as any).responseTimeMs === 'number' ? Math.max(0, (input.body.performance as any).responseTimeMs) : undefined,
              errorRatePct: typeof (input.body.performance as any).errorRatePct === 'number' ? Math.max(0, Math.min(100, (input.body.performance as any).errorRatePct)) : undefined,
            }
          : undefined,
      securitySummary:
        input.body.securitySummary && typeof input.body.securitySummary === 'object'
          ? {
              tlsEnabled: typeof (input.body.securitySummary as any).tlsEnabled === 'boolean' ? (input.body.securitySummary as any).tlsEnabled : undefined,
              authHealthy: typeof (input.body.securitySummary as any).authHealthy === 'boolean' ? (input.body.securitySummary as any).authHealthy : undefined,
              openAlertsCount: typeof (input.body.securitySummary as any).openAlertsCount === 'number' ? Math.max(0, (input.body.securitySummary as any).openAlertsCount) : undefined,
            }
          : undefined,
      summary,
      severity,
      authMethod: input.authMethod,
      signatureVerified: input.authMethod === 'HMAC_SHA256',
    };

    this.reports.unshift(report);
    this.reportDedupKeys.add(dedupKey);
    if (this.reports.length > MAX_REPORTS_RETAINED) {
      const removed = this.reports.pop();
      if (removed) this.reportDedupKeys.delete(removed.dedupKey);
    }

    // Update authoritative child app state strictly from verified report
    input.app.version = version;
    input.app.environment = report.environment;
    input.app.deploymentStatus = deploymentStatus;
    input.app.healthStatus = healthStatus;
    input.app.lastHealthCheckAt = nowIso;
    input.app.lastSuccessfulReportAt = nowIso;
    input.app.lastActivityAt = nowIso;
    input.app.integrationStatus = 'CONNECTED';
    if (updateStatus) {
      input.app.updateStatus = updateStatus;
      input.app.availableUpdateVersion = report.availableUpdateVersion || null;
    }
    if (backupStatus) {
      input.app.backupStatus = backupStatus;
      if (backupStatus === 'VERIFIED' && backupProofRef) {
        input.app.lastVerifiedBackupAt = nowIso;
      }
    }

    // Derive honest lifecycle status from live report
    if (input.app.lifecycleStatus !== 'SUSPENDED' && input.app.lifecycleStatus !== 'DECOMMISSIONED' && input.app.lifecycleStatus !== 'MAINTENANCE') {
      if (healthStatus === 'HEALTHY') input.app.lifecycleStatus = 'ACTIVE';
      else if (healthStatus === 'WARNING') input.app.lifecycleStatus = 'WARNING';
      else if (healthStatus === 'DEGRADED' || healthStatus === 'CRITICAL') input.app.lifecycleStatus = 'DEGRADED';
      else if (healthStatus === 'OFFLINE') input.app.lifecycleStatus = 'OFFLINE';
    }

    this.appendAudit({
      actor: input.app.appId,
      actorRole: 'CHILD_SERVICE',
      action: 'CHILD_HEALTH_REPORT_RECEIVED',
      targetAppId: input.app.appId,
      outcome: 'SUCCESS',
      details: `Accepted ${input.authMethod} report ${report.reportId} (${healthStatus}, v${version}, deploy=${deploymentStatus}).`,
    });
    this.persist();

    return {
      success: true,
      statusCode: 201,
      duplicate: false,
      accepted: true,
      report,
      dedupKey,
      retryPolicy: { maxRetries: 5, backoffSeconds: 30, preserveReportId: true },
    };
  }

  public listReports(filters?: { appId?: string; severity?: string; limit?: number }): M2ChildHealthReport[] {
    let list = [...this.reports];
    if (filters?.appId) list = list.filter((r) => r.appId === filters.appId);
    if (filters?.severity && filters.severity !== 'ALL') {
      const sev = filters.severity.toUpperCase();
      list = list.filter((r) => r.severity === sev);
    }
    const max = Math.max(1, Math.min(200, filters?.limit || 50));
    return list.slice(0, max);
  }

  public updateDomainConfig(
    appId: string,
    patch: {
      stage?: M2DomainStage;
      freeDomain?: string | null;
      customDomain?: string | null;
      canonicalDomain?: string | null;
      sslStatus?: M2SslStatus;
      dnsVerificationStatus?: M2DnsVerificationStatus;
      migrationReadiness?: M2DomainMigrationStatus;
      redirectPolicy?: 'NONE' | 'FREE_TO_CUSTOM_301';
      notes?: string;
    },
    actor: string
  ): { success: boolean; statusCode: number; error?: string; app?: M2EcosystemChildAppEntry } {
    const app = this.getAppById(appId);
    if (!app) {
      return { success: false, statusCode: 404, error: `Unknown child application ID: ${appId}` };
    }

    if (typeof patch.freeDomain === 'string' && patch.freeDomain.trim()) {
      const check = isValidHttpsDomainOrUrl(patch.freeDomain);
      if (!check.ok) return { success: false, statusCode: 400, error: `Stage A free domain invalid: ${check.error}` };
      app.domain.freeDomain = check.normalized!;
      if (!app.applicationUrl) {
        app.applicationUrl = check.normalized!.startsWith('https://') ? check.normalized! : `https://${check.normalized!}`;
      }
    } else if (patch.freeDomain === null) {
      app.domain.freeDomain = null;
    }

    if (typeof patch.customDomain === 'string' && patch.customDomain.trim()) {
      const check = isValidHttpsDomainOrUrl(patch.customDomain);
      if (!check.ok) return { success: false, statusCode: 400, error: `Stage B custom domain invalid: ${check.error}` };
      app.domain.customDomain = check.normalized!;
    } else if (patch.customDomain === null) {
      app.domain.customDomain = null;
    }

    if (typeof patch.canonicalDomain === 'string' && patch.canonicalDomain.trim()) {
      const check = isValidHttpsDomainOrUrl(patch.canonicalDomain);
      if (!check.ok) return { success: false, statusCode: 400, error: `Canonical domain invalid: ${check.error}` };
      app.domain.canonicalDomain = check.normalized!;
    } else if (patch.canonicalDomain === null) {
      app.domain.canonicalDomain = null;
    }

    if (patch.stage) app.domain.stage = patch.stage;
    if (patch.sslStatus) app.domain.sslStatus = patch.sslStatus;
    if (patch.dnsVerificationStatus) app.domain.dnsVerificationStatus = patch.dnsVerificationStatus;
    if (patch.migrationReadiness) app.domain.migrationReadiness = patch.migrationReadiness;
    if (patch.redirectPolicy) app.domain.redirectPolicy = patch.redirectPolicy;
    if (typeof patch.notes === 'string') app.domain.notes = patch.notes.trim().slice(0, 600);
    app.domain.lastVerifiedAt = new Date().toISOString();
    app.lastActivityAt = app.domain.lastVerifiedAt;

    this.appendAudit({
      actor,
      actorRole: 'PARENT_SUPER_ADMIN',
      action: 'CHILD_DOMAIN_UPDATED',
      targetAppId: appId,
      outcome: 'SUCCESS',
      details: `Updated domain config for ${app.name} (stage=${app.domain.stage}, dns=${app.domain.dnsVerificationStatus}, ssl=${app.domain.sslStatus}).`,
    });
    this.persist();
    return { success: true, statusCode: 200, app: { ...app, domain: { ...app.domain } } };
  }

  public updateLifecycleStatus(
    appId: string,
    targetStatus: M2ChildLifecycleStatus,
    actor: string,
    reason?: string
  ): { success: boolean; statusCode: number; error?: string; app?: M2EcosystemChildAppEntry } {
    const app = this.getAppById(appId);
    if (!app) {
      return { success: false, statusCode: 404, error: `Unknown child application ID: ${appId}` };
    }
    if (!VALID_LIFECYCLE_STATUSES.includes(targetStatus)) {
      return { success: false, statusCode: 400, error: `Invalid lifecycle status: ${targetStatus}` };
    }
    // Truthfulness guardrail: prevent marking an unconnected planned app as ACTIVE without a real report
    if (targetStatus === 'ACTIVE' && !app.lastSuccessfulReportAt) {
      return {
        success: false,
        statusCode: 409,
        error: 'Cannot mark a child application ACTIVE before receiving at least one verified authenticated health report.',
      };
    }
    const previous = app.lifecycleStatus;
    app.lifecycleStatus = targetStatus;
    app.lastActivityAt = new Date().toISOString();
    this.appendAudit({
      actor,
      actorRole: 'PARENT_SUPER_ADMIN',
      action: 'CHILD_LIFECYCLE_CHANGED',
      targetAppId: appId,
      outcome: 'SUCCESS',
      details: `Transitioned ${app.name} from ${previous} to ${targetStatus}.${reason ? ` Reason: ${reason}` : ''}`,
    });
    this.persist();
    return { success: true, statusCode: 200, app: { ...app, domain: { ...app.domain } } };
  }

  public createTicket(input: {
    appId: string;
    title: string;
    description: string;
    category?: string;
    severity?: string;
    submittedBy: string;
    originType: M2EcosystemTicket['originType'];
    actorRole: 'PARENT_SUPER_ADMIN' | 'ECOSYSTEM_OPERATOR' | 'CHILD_SERVICE' | 'SYSTEM';
    correlationReportId?: string | null;
  }): {
    success: boolean;
    statusCode: number;
    error?: string;
    ticket?: M2EcosystemTicket;
    acknowledgement?: { ticketRef: string; status: M2TicketStatus; receivedAt: string; message: string };
  } {
    const app = this.getAppById(input.appId);
    if (!app) {
      return { success: false, statusCode: 404, error: `Unknown child application ID: ${input.appId}` };
    }
    const title = (input.title || '').trim();
    const description = (input.description || '').trim();
    if (title.length < 3 || description.length < 5) {
      return {
        success: false,
        statusCode: 400,
        error: 'Ticket title (min 3 chars) and description (min 5 chars) are required.',
      };
    }
    const catRaw = String(input.category || 'COMPLAINT').toUpperCase() as M2TicketCategory;
    const category: M2TicketCategory = VALID_TICKET_CATEGORIES.includes(catRaw) ? catRaw : 'COMPLAINT';
    const sevRaw = String(input.severity || 'MEDIUM').toUpperCase() as M2TicketSeverity;
    const severity: M2TicketSeverity = VALID_TICKET_SEVERITIES.includes(sevRaw) ? sevRaw : 'MEDIUM';

    const now = new Date();
    const nowIso = now.toISOString();
    const datePart = nowIso.slice(0, 10).replace(/-/g, '');
    const ticketRef = `M2-TKT-${datePart}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const ticket: M2EcosystemTicket = {
      ticketRef,
      appId: app.appId,
      appName: app.name,
      title: title.slice(0, 160),
      description: description.slice(0, 2000),
      category,
      severity,
      status: 'RECEIVED',
      submittedBy: input.submittedBy,
      originType: input.originType,
      assignedTo: null,
      environment: app.environment,
      appVersion: app.version,
      correlationReportId: input.correlationReportId || null,
      parentResponse: null,
      acknowledgedAt: null,
      resolvedAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
      auditHistory: [
        {
          id: `TKT-AUD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          timestamp: nowIso,
          actor: input.submittedBy,
          actorRole: input.actorRole,
          action: 'TICKET_CREATED',
          toStatus: 'RECEIVED',
          message: `Submitted ${severity} ${category} ticket for ${app.name}.`,
        },
      ],
    };

    this.tickets.unshift(ticket);
    this.recomputeTicketCounts();
    app.lastActivityAt = nowIso;
    this.appendAudit({
      actor: input.submittedBy,
      actorRole: input.actorRole,
      action: 'TICKET_SUBMITTED',
      targetAppId: app.appId,
      outcome: 'SUCCESS',
      details: `Created ticket ${ticketRef} (${severity}/${category}): ${ticket.title}`,
    });
    this.persist();

    return {
      success: true,
      statusCode: 201,
      ticket,
      acknowledgement: {
        ticketRef,
        status: 'RECEIVED',
        receivedAt: nowIso,
        message: `Ticket ${ticketRef} received and queued in the M2 Master Ecosystem Solutions Parent Control Panel.`,
      },
    };
  }

  public listTickets(filters?: {
    appId?: string;
    status?: string;
    severity?: string;
    category?: string;
    search?: string;
    fromDate?: string;
    toDate?: string;
  }): M2EcosystemTicket[] {
    let list = [...this.tickets];
    if (filters?.appId && filters.appId !== 'ALL') {
      list = list.filter((t) => t.appId === filters.appId);
    }
    if (filters?.status && filters.status !== 'ALL') {
      list = list.filter((t) => t.status === filters.status.toUpperCase());
    }
    if (filters?.severity && filters.severity !== 'ALL') {
      list = list.filter((t) => t.severity === filters.severity.toUpperCase());
    }
    if (filters?.category && filters.category !== 'ALL') {
      list = list.filter((t) => t.category === filters.category.toUpperCase());
    }
    if (filters?.fromDate) {
      const fromMs = Date.parse(filters.fromDate);
      if (Number.isFinite(fromMs)) list = list.filter((t) => Date.parse(t.createdAt) >= fromMs);
    }
    if (filters?.toDate) {
      const toMs = Date.parse(filters.toDate);
      if (Number.isFinite(toMs)) list = list.filter((t) => Date.parse(t.createdAt) <= toMs + 86400000);
    }
    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.ticketRef.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.appName.toLowerCase().includes(q)
      );
    }
    return list;
  }

  public updateTicketByParent(
    ticketRef: string,
    patch: {
      status?: M2TicketStatus;
      parentResponse?: string;
      assignedTo?: string | null;
      severity?: M2TicketSeverity;
    },
    actor: string
  ): { success: boolean; statusCode: number; error?: string; ticket?: M2EcosystemTicket } {
    const ticket = this.tickets.find((t) => t.ticketRef === ticketRef);
    if (!ticket) {
      return { success: false, statusCode: 404, error: `Ticket not found: ${ticketRef}` };
    }
    const nowIso = new Date().toISOString();
    const prevStatus = ticket.status;

    if (patch.status) {
      if (!VALID_TICKET_STATUSES.includes(patch.status)) {
        return { success: false, statusCode: 400, error: `Invalid ticket status: ${patch.status}` };
      }
      ticket.status = patch.status;
      if (patch.status === 'ACKNOWLEDGED' && !ticket.acknowledgedAt) {
        ticket.acknowledgedAt = nowIso;
      }
      if ((patch.status === 'RESOLVED' || patch.status === 'CLOSED') && !ticket.resolvedAt) {
        ticket.resolvedAt = nowIso;
      }
    }
    if (patch.severity && VALID_TICKET_SEVERITIES.includes(patch.severity)) {
      ticket.severity = patch.severity;
    }
    if (typeof patch.assignedTo === 'string' || patch.assignedTo === null) {
      ticket.assignedTo = patch.assignedTo;
    }
    if (typeof patch.parentResponse === 'string' && patch.parentResponse.trim()) {
      ticket.parentResponse = patch.parentResponse.trim().slice(0, 2000);
      if (!ticket.acknowledgedAt) ticket.acknowledgedAt = nowIso;
    }
    ticket.updatedAt = nowIso;

    ticket.auditHistory.push({
      id: `TKT-AUD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      timestamp: nowIso,
      actor,
      actorRole: 'PARENT_SUPER_ADMIN',
      action: patch.status && patch.status !== prevStatus ? 'STATUS_UPDATED' : 'ADMIN_RESPONSE',
      fromStatus: prevStatus,
      toStatus: ticket.status,
      message: patch.parentResponse?.trim() || `Status updated from ${prevStatus} to ${ticket.status}.`,
    });

    this.recomputeTicketCounts();
    this.appendAudit({
      actor,
      actorRole: 'PARENT_SUPER_ADMIN',
      action: 'TICKET_UPDATED',
      targetAppId: ticket.appId,
      outcome: 'SUCCESS',
      details: `Updated ticket ${ticketRef} (${prevStatus} -> ${ticket.status}).`,
    });
    this.persist();

    return { success: true, statusCode: 200, ticket };
  }

  public addChildTicketNote(
    ticketRef: string,
    appId: string,
    note: string
  ): { success: boolean; statusCode: number; error?: string; ticket?: M2EcosystemTicket } {
    const ticket = this.tickets.find((t) => t.ticketRef === ticketRef);
    if (!ticket) {
      return { success: false, statusCode: 404, error: `Ticket not found: ${ticketRef}` };
    }
    if (ticket.appId !== appId) {
      return {
        success: false,
        statusCode: 403,
        error: 'Child application cannot post follow-up notes to another application ticket.',
      };
    }
    const clean = (note || '').trim();
    if (clean.length < 3) {
      return { success: false, statusCode: 400, error: 'Follow-up note must be at least 3 characters.' };
    }
    const nowIso = new Date().toISOString();
    ticket.updatedAt = nowIso;
    ticket.auditHistory.push({
      id: `TKT-AUD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      timestamp: nowIso,
      actor: appId,
      actorRole: 'CHILD_SERVICE',
      action: 'CHILD_FOLLOW_UP',
      fromStatus: ticket.status,
      toStatus: ticket.status,
      message: clean.slice(0, 1500),
    });
    this.persist();
    return { success: true, statusCode: 200, ticket };
  }

  public getOverview() {
    return {
      identity: M2_ECOSYSTEM_IDENTITY,
      summary: this.computeSummary(),
      decommissionedInternalModules: M2_DECOMMISSIONED_INTERNAL_MODULES,
      standards: M2_GLOBAL_APP_STANDARDS,
      recentReports: this.reports.slice(0, 10),
      recentTickets: this.tickets.slice(0, 10),
      recentAudits: this.auditLogs.slice(0, 20),
    };
  }

  public getStandards() {
    return {
      identity: M2_ECOSYSTEM_IDENTITY,
      standards: M2_GLOBAL_APP_STANDARDS,
      reportingContract: {
        endpoint: '/api/m2-ecosystem/reports',
        method: 'POST',
        requiredHeaders: ['x-m2-app-id', 'x-m2-timestamp', 'x-m2-report-id', 'x-m2-signature OR x-m2-service-key'],
        signatureAlgorithm: 'HMAC-SHA256 over `${timestamp}.${reportId}.${rawBody}`',
        maxTimestampSkewSeconds: 300,
        rateLimitPerMinute: 60,
        deduplication: 'Idempotent by (appId, reportId)',
        offlineRetryPolicy: 'Queue unsent reports locally and retry with exponential backoff preserving the original reportId',
      },
      ticketContract: {
        endpoint: '/api/m2-ecosystem/tickets',
        method: 'POST',
        severities: VALID_TICKET_SEVERITIES,
        statuses: VALID_TICKET_STATUSES,
        categories: VALID_TICKET_CATEGORIES,
      },
    };
  }
}

export const m2EcosystemService = new M2EcosystemService();
