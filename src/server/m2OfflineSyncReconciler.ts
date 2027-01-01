// src/server/m2OfflineSyncReconciler.ts
// Authoritative Server-Side Offline Mutation Reconciler
// - Durable idempotency ledger & entity version tracking (survives server restarts)
// - Tenant isolation & input validation (never trusts cross-tenant overrides)
// - Sensitive key redaction before audit logging or persistence
// - Deterministic duplicate prevention & safe conflict detection

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const RUNTIME_FILE = path.resolve(process.cwd(), 'data', 'm2-offline-sync-runtime.json');
const MAX_PROCESSED_KEYS = 2000;
const MAX_CHECKPOINTS = 100;
const DEFAULT_TENANT_ID = 'default';

const ALLOWED_ENTITIES = new Set([
  'M2_NOTE',
  'M2_MEDIA',
  'application',
  'workspace',
  'cve_snapshot',
  'navigation',
  'settings',
  'audit_log',
  'database_config',
  'custom',
]);

const SENSITIVE_KEY_PATTERN =
  /^(password|passwd|pwd|secret|clientSecret|apiKey|api_key|accessToken|access_token|refreshToken|refresh_token|idToken|id_token|pairingToken|pairing_token|authToken|auth_token|authorization|privateKey|private_key|seedPhrase|mnemonic|pin|passcode|sessionToken|session_token|bearer|credential|credentials|tokenHash|authSession|cookie)$/i;

interface StoredEntityState {
  version: number;
  updatedAt: string;
  lastDeviceId: string;
  payloadHash: string;
}

interface OfflineSyncRuntimeState {
  schemaVersion: number;
  processedKeys: string[];
  entityStates: Record<string, StoredEntityState>;
  checkpoints: Array<{
    checkpointId: string;
    timestamp: string;
    stateHash: string;
    processedCount: number;
    deviceId: string;
  }>;
}

export interface IncomingOfflineMutation {
  id?: string;
  actionType?: string;
  entity?: string;
  payload?: any;
  timestamp?: string;
  clientDeviceId?: string;
  idempotencyKey?: string;
  tenantId?: string;
  entityKey?: string;
  baseVersion?: number;
}

export interface ReconcileBatchInput {
  deviceId: string;
  tenantId?: string;
  mutations: IncomingOfflineMutation[];
  clientTimestamp?: string;
  persistToDisk?: boolean;
}

export interface ReconcileConflictRecord {
  id: string;
  entity: string;
  actionType: string;
  localPayload: any;
  remotePayload: any;
  detectedAt: string;
  resolution: 'LAST_WRITE_WINS' | 'LOCAL_KEPT' | 'REMOTE_KEPT' | 'MANUAL_MERGE';
  resolvedAt: string;
  resolvedBy: string;
  notes: string;
}

export interface ReconcileBatchResult {
  success: boolean;
  checkpointId: string;
  stateHash: string;
  syncedAt: string;
  processedCount: number;
  acknowledgedIds: string[];
  duplicateIds: string[];
  rejectedIds: Array<{ id: string; reason: string }>;
  conflicts: ReconcileConflictRecord[];
  entityVersions: Record<string, number>;
  auditEvents: Array<{
    entity: string;
    actionType: string;
    mutationId: string;
    outcome: 'SUCCESS' | 'DUPLICATE' | 'REJECTED';
    details: string;
  }>;
}

export function redactSensitiveFields<T>(value: T, depth: number = 0): T {
  if (depth > 8 || value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveFields(item, depth + 1)) as unknown as T;
  }
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      out[key] = '[REDACTED]';
    } else if (typeof val === 'string' && /^Bearer\s+[A-Za-z0-9\-._~+/]+=*$/i.test(val.trim())) {
      out[key] = '[REDACTED]';
    } else {
      out[key] = redactSensitiveFields(val, depth + 1);
    }
  }
  return out as T;
}

function stableHash(value: unknown): string {
  const text = typeof value === 'string' ? value : JSON.stringify(value ?? null);
  return crypto.createHash('sha256').update(text).digest('hex').slice(0, 16);
}

export class M2OfflineSyncReconciler {
  private processedKeys: string[] = [];
  private processedKeySet: Set<string> = new Set();
  private entityStates: Record<string, StoredEntityState> = {};
  private checkpoints: OfflineSyncRuntimeState['checkpoints'] = [];
  private persistToDisk: boolean;
  private filePath: string;

  constructor(options?: { persistToDisk?: boolean; filePath?: string }) {
    this.persistToDisk = options?.persistToDisk ?? true;
    this.filePath = options?.filePath || RUNTIME_FILE;
    if (this.persistToDisk) {
      this.loadFromDisk();
    }
  }

  private loadFromDisk(): void {
    try {
      if (!fs.existsSync(this.filePath)) return;
      const raw = fs.readFileSync(this.filePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<OfflineSyncRuntimeState>;
      if (Array.isArray(parsed.processedKeys)) {
        this.processedKeys = parsed.processedKeys.slice(-MAX_PROCESSED_KEYS);
        this.processedKeySet = new Set(this.processedKeys);
      }
      if (parsed.entityStates && typeof parsed.entityStates === 'object') {
        this.entityStates = parsed.entityStates;
      }
      if (Array.isArray(parsed.checkpoints)) {
        this.checkpoints = parsed.checkpoints.slice(0, MAX_CHECKPOINTS);
      }
    } catch {
      // Safe recovery on corrupt runtime file
      this.processedKeys = [];
      this.processedKeySet = new Set();
      this.entityStates = {};
      this.checkpoints = [];
    }
  }

  private saveToDisk(): void {
    if (!this.persistToDisk) return;
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const state: OfflineSyncRuntimeState = {
        schemaVersion: 1,
        processedKeys: this.processedKeys.slice(-MAX_PROCESSED_KEYS),
        entityStates: this.entityStates,
        checkpoints: this.checkpoints.slice(0, MAX_CHECKPOINTS),
      };
      const tmp = `${this.filePath}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(state, null, 2), { mode: 0o600 });
      fs.renameSync(tmp, this.filePath);
    } catch {
      // Never crash sync route on transient disk issues
    }
  }

  private markProcessed(key: string): void {
    if (this.processedKeySet.has(key)) return;
    this.processedKeySet.add(key);
    this.processedKeys.push(key);
    if (this.processedKeys.length > MAX_PROCESSED_KEYS) {
      const evicted = this.processedKeys.shift();
      if (evicted) this.processedKeySet.delete(evicted);
    }
  }

  public reconcileBatch(input: ReconcileBatchInput): ReconcileBatchResult {
    const syncedAt = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const requestTenant = (input.tenantId || DEFAULT_TENANT_ID).trim() || DEFAULT_TENANT_ID;
    const deviceId = String(input.deviceId || 'unknown-device').trim().slice(0, 80);
    const mutations = Array.isArray(input.mutations) ? input.mutations : [];

    const acknowledgedIds: string[] = [];
    const duplicateIds: string[] = [];
    const rejectedIds: Array<{ id: string; reason: string }> = [];
    const conflicts: ReconcileConflictRecord[] = [];
    const entityVersions: Record<string, number> = {};
    const auditEvents: ReconcileBatchResult['auditEvents'] = [];

    for (const raw of mutations) {
      const id = String(raw?.id || '').trim();
      const entity = String(raw?.entity || '').trim();
      const actionType = String(raw?.actionType || '').trim();
      const mutTenant = (raw?.tenantId || requestTenant).trim() || DEFAULT_TENANT_ID;

      if (!id || !actionType || !entity) {
        rejectedIds.push({ id: id || 'unknown', reason: 'Missing required mutation fields (id, entity, actionType)' });
        auditEvents.push({
          entity: entity || 'UNKNOWN',
          actionType: actionType || 'UNKNOWN',
          mutationId: id || 'unknown',
          outcome: 'REJECTED',
          details: `Rejected malformed offline mutation from device ${deviceId}.`,
        });
        continue;
      }

      if (!ALLOWED_ENTITIES.has(entity)) {
        rejectedIds.push({ id, reason: `Entity '${entity}' is not permitted for background sync` });
        auditEvents.push({
          entity,
          actionType,
          mutationId: id,
          outcome: 'REJECTED',
          details: `Rejected disallowed entity '${entity}' from device ${deviceId}.`,
        });
        continue;
      }

      // Enforce strict tenant isolation: reject cross-tenant mutation spoofing
      if (mutTenant !== requestTenant) {
        rejectedIds.push({ id, reason: 'Tenant isolation violation: mutation tenant mismatch' });
        auditEvents.push({
          entity,
          actionType,
          mutationId: id,
          outcome: 'REJECTED',
          details: `Blocked cross-tenant mutation (${id}) from device ${deviceId}.`,
        });
        continue;
      }

      const safePayload = redactSensitiveFields(raw.payload);
      const idempotencyKey =
        (raw.idempotencyKey && String(raw.idempotencyKey).trim()) ||
        `SRV-${stableHash(`${requestTenant}|${entity}|${actionType}|${id}`)}`;
      const scopedKey = `${requestTenant}::${idempotencyKey}`;

      // Duplicate prevention
      if (this.processedKeySet.has(scopedKey)) {
        duplicateIds.push(id);
        auditEvents.push({
          entity,
          actionType,
          mutationId: id,
          outcome: 'DUPLICATE',
          details: `Skipped duplicate offline mutation (${id}) from device ${deviceId}.`,
        });
        continue;
      }

      // Version conflict detection when entityKey is provided
      const entityKey = raw.entityKey ? String(raw.entityKey).trim().slice(0, 120) : '';
      const payloadHash = stableHash(safePayload);

      if (entityKey) {
        const versionKey = `${requestTenant}::${entity}::${entityKey}`;
        const existing = this.entityStates[versionKey];
        const baseVer = typeof raw.baseVersion === 'number' ? raw.baseVersion : undefined;

        if (existing && typeof baseVer === 'number' && baseVer < existing.version) {
          // Stale write detected: preserve current authoritative version safely & record conflict
          conflicts.push({
            id: `CONF-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
            entity,
            actionType,
            localPayload: safePayload,
            remotePayload: {
              version: existing.version,
              updatedAt: existing.updatedAt,
              lastDeviceId: existing.lastDeviceId,
            },
            detectedAt: syncedAt,
            resolution: 'REMOTE_KEPT',
            resolvedAt: syncedAt,
            resolvedBy: 'M2_OFFLINE_RECONCILER',
            notes: `Stale baseVersion ${baseVer} < server version ${existing.version}. Preserved authoritative record.`,
          });
          entityVersions[versionKey] = existing.version;
          this.markProcessed(scopedKey);
          acknowledgedIds.push(id);
          auditEvents.push({
            entity,
            actionType,
            mutationId: id,
            outcome: 'SUCCESS',
            details: `Reconciled stale mutation (${id}) safely via REMOTE_KEPT conflict policy.`,
          });
          continue;
        }

        const nextVersion = existing ? existing.version + 1 : 1;
        this.entityStates[versionKey] = {
          version: nextVersion,
          updatedAt: syncedAt,
          lastDeviceId: deviceId,
          payloadHash,
        };
        entityVersions[versionKey] = nextVersion;
      }

      this.markProcessed(scopedKey);
      acknowledgedIds.push(id);
      auditEvents.push({
        entity,
        actionType,
        mutationId: id,
        outcome: 'SUCCESS',
        details: `Reconciled offline mutation (${id}) from device ${deviceId} for action ${actionType}.`,
      });
    }

    const checkpointId = `CHK-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const stateHash = `sha256-${stableHash({
      checkpointId,
      acknowledgedIds,
      duplicateIds,
      entityVersions,
    })}`;

    this.checkpoints.unshift({
      checkpointId,
      timestamp: syncedAt,
      stateHash,
      processedCount: acknowledgedIds.length,
      deviceId,
    });
    if (this.checkpoints.length > MAX_CHECKPOINTS) {
      this.checkpoints.length = MAX_CHECKPOINTS;
    }

    this.saveToDisk();

    return {
      success: true,
      checkpointId,
      stateHash,
      syncedAt,
      processedCount: acknowledgedIds.length,
      acknowledgedIds,
      duplicateIds,
      rejectedIds,
      conflicts,
      entityVersions,
      auditEvents,
    };
  }

  public getStats() {
    return {
      processedKeysCount: this.processedKeys.length,
      trackedEntitiesCount: Object.keys(this.entityStates).length,
      checkpointsCount: this.checkpoints.length,
      lastCheckpoint: this.checkpoints[0] || null,
    };
  }
}

export const m2OfflineSyncReconciler = new M2OfflineSyncReconciler();
