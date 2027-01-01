// src/types/offlineSync.ts
// Global Offline-First Synchronization & Conflict Engine Types

export type OfflineSyncStatus = 'ONLINE' | 'OFFLINE' | 'SYNCING' | 'SYNCED' | 'ERROR';

export type OfflineSyncEntity =
  | 'M2_NOTE'
  | 'M2_MEDIA'
  | 'application'
  | 'workspace'
  | 'cve_snapshot'
  | 'navigation'
  | 'settings'
  | 'audit_log'
  | 'database_config'
  | 'custom'
  | string;

export interface OfflineMutation<T = any> {
  id: string;
  actionType: string;
  entity: OfflineSyncEntity;
  payload: T;
  timestamp: string;
  clientDeviceId: string;
  retryCount: number;
  status: 'PENDING' | 'IN_FLIGHT' | 'COMMITTED' | 'FAILED';
  error?: string;
  conflictResolution?: 'LAST_WRITE_WINS' | 'LOCAL_KEPT' | 'REMOTE_KEPT' | 'MANUAL_MERGE';
  idempotencyKey?: string;
  tenantId?: string;
  entityKey?: string;
  baseVersion?: number;
  checksum?: string;
  lastAttemptAt?: string;
  nextRetryAt?: number;
  quarantinedReason?: string;
}

export interface SyncConflictRecord {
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

export interface SyncCheckpointRecord {
  checkpointId: string;
  timestamp: string;
  stateHashSha256: string;
  mutationsCount: number;
  status: 'CERTIFIED' | 'PENDING_VERIFY';
  serverVerified: boolean;
}

export interface OfflineSyncLedgerEntry {
  id: string;
  timestamp: string;
  type: 'AUTO' | 'MANUAL' | 'INITIAL_SEED' | 'CHECKPOINT' | 'CONFLICT_RESOLVED';
  status: 'SUCCESS' | 'PARTIAL' | 'FAILED';
  itemCount: number;
  details: string;
}

export interface OfflineSyncState {
  isOnline: boolean;
  isSimulatedOffline: boolean;
  syncStatus: OfflineSyncStatus;
  pendingMutations: OfflineMutation[];
  lastSyncTime: string | null;
  serverEndpoint: string;
  localCacheReady: boolean;
  syncLedger: OfflineSyncLedgerEntry[];
  conflictLedger: SyncConflictRecord[];
  syncCheckpoints: SyncCheckpointRecord[];
  nextRetryDelayMs: number;
  consecutiveFailures: number;
  dataIntegrityStateHash: string;
}
