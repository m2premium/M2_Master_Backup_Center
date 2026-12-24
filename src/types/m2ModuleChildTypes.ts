// src/types/m2ModuleChildTypes.ts
// M2-MODULE Child Tracker & Father-Connection Component Specification V1.0
// Standalone, portable Child component architecture for M2-managed applications

export type M2ChildConnectionState =
  | 'DISCONNECTED'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'PAIRING'
  | 'SYNCHRONIZING'
  | 'DEGRADED'
  | 'OFFLINE_BUFFERING';

export type M2ChildRegistrationState =
  | 'UNREGISTERED'
  | 'PENDING_PAIRING'
  | 'REGISTERED'
  | 'AUTHORITATIVE_VERIFIED';

export type M2ChildCommandType =
  | 'UPDATE'
  | 'UPGRADE'
  | 'STATUS_REQUEST'
  | 'SYNC_TELEMETRY'
  | 'HEARTBEAT_PROBE';

// Prohibited Destructive Commands (to be strictly rejected by Child Module)
export type M2ProhibitedCommandType =
  | 'DELETE'
  | 'REPLACE'
  | 'FREEZE'
  | 'RESTORE'
  | 'BACKUP'
  | 'TERMINATE'
  | 'PURGE'
  | 'OVERWRITE_CORE';

export interface M2ChildTrackerConfig {
  fatherServerUrl: string;
  childRegistrationNumber: number | null; // Pure numbers-only (e.g. 1850, 1857)
  appName: string;
  appPackageIdentity: string;
  appVersion: string;
  childTrackerVersion: string; // e.g. "v1.2.0-ct"
  pairingToken: string;
  hmacSecret?: string;
  environment: 'PRODUCTION' | 'STAGING' | 'DEVELOPMENT' | 'EDGE_NODE';
  telemetryIntervalHours: number; // Default 5 hours
  autoPairInternalM2: boolean;
  geolocationTrackingEnabled: boolean;
  maxOfflineQueueSize: number;
}

export interface M2ChildTelemetryPayload {
  childRegistrationNumber: number;
  timestamp: string;
  reportSequence: number;
  appVersion: string;
  childTrackerVersion: string;
  systemMetrics: {
    cpuLoadPct: number;
    memoryUsagePct: number;
    storageUsagePct: number;
    latencyMs: number;
    activeSessions: number;
    errorRatePct: number;
  };
  locationData: {
    permissionState: 'granted' | 'denied' | 'prompt' | 'unavailable';
    latitude?: number;
    longitude?: number;
    accuracyMeters?: number;
    source: 'GPS_HARDWARE' | 'IP_GEOLOCATION' | 'DEFAULT_FALLBACK';
    city?: string;
    country?: string;
    ipAddress?: string;
  };
  offlineBufferCount: number;
  statusDigest: string;
}

export interface M2ChildCommandEnvelope {
  messageId: string;
  correlationId: string;
  targetChildRegNumber: number;
  commandType: string;
  issuedAt: string;
  senderAuthority: string;
  signature: string;
  payload: {
    targetVersion?: string;
    packageUrl?: string;
    checksumSha256?: string;
    releaseNotes?: string;
    enforceCompatibility?: boolean;
    parameters?: Record<string, any>;
  };
}

export interface M2ChildCommandExecutionResult {
  commandId: string;
  commandType: string;
  status: 'ACCEPTED_EXECUTED' | 'REJECTED_PROHIBITED' | 'REJECTED_UNAUTHORIZED' | 'REJECTED_INTEGRITY_FAILED';
  executedAt: string;
  details: string;
  previousVersion?: string;
  newVersion?: string;
  securityGateLogs: string[];
}

export interface M2ChildAuditLog {
  id: string;
  timestamp: string;
  action: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'SECURITY_REJECTION' | 'ERROR';
  details: string;
  metadata?: Record<string, any>;
}

export interface M2ChildTrackerState {
  config: M2ChildTrackerConfig;
  connectionState: M2ChildConnectionState;
  registrationState: M2ChildRegistrationState;
  lastSuccessfulHeartbeat: string | null;
  lastTelemetryReport: string | null;
  nextScheduledTelemetry: string | null;
  lastSyncTimestamp: string | null;
  offlineQueue: M2ChildTelemetryPayload[];
  auditLogs: M2ChildAuditLog[];
  installedVersion: string;
  isPairingModalOpen: boolean;
  fatherInfo?: {
    nodeId: string;
    version: string;
    latencyMs: number;
  };
}
