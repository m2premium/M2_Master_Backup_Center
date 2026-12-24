// src/types/m2MultiAppInfrastructureTypes.ts
// Authoritative TypeScript interfaces for M2 Unified Backend & Multi-App Infrastructure
// Ecosystem Domain: m2master.com

export type M2SubdomainId =
  | 'ai'
  | 'wallet'
  | 'data'
  | 'api'
  | 'docs'
  | 'developer';

export type M2ServiceOperationalStatus =
  | 'HEALTHY_ACTIVE'
  | 'DEGRADED_FAILSAFE'
  | 'ISOLATED_QUARANTINE'
  | 'EMERGENCY_LOCKED'
  | 'MAINTENANCE_MODE'
  | 'COLD_STANDBY';

export type M2IsolationLevel =
  | 'NORMAL_OPERATION'
  | 'WARNING'
  | 'RESTRICTED'
  | 'ISOLATED'
  | 'EMERGENCY_LOCK';

export interface M2SubdomainNode {
  id: M2SubdomainId;
  fqdn: string; // e.g. 'ai.m2master.com'
  name: string;
  applicationId: string;
  role: string;
  description: string;
  status: M2ServiceOperationalStatus;
  isolationLevel: M2IsolationLevel;
  healthPct: number;
  uptimePct: number;
  activeSessions: number;
  latencyMs: number;
  errorRatePct: number;
  port: number;
  tlsStatus: 'TLS_1_3_VALID' | 'CERT_EXPIRED' | 'SELF_SIGNED' | 'PROVISIONING';
  certExpiryDate: string;
  rateLimitConfig: {
    maxRequestsPerMin: number;
    burstCapacity: number;
    currentTokens: number;
  };
  databaseBoundary: {
    schemaId: string;
    connectionPoolId: string;
    isolationType: 'SEPARATE_SCHEMA_ZERO_SHARED_ACCESS' | 'DEDICATED_DATABASE_CLUSTER';
    isEncryptedAtRest: boolean;
    encryptionAlgorithm: string;
    recordsCount: number;
  };
  credentialBoundary: {
    keyId: string;
    keyAlgorithm: 'ED25519' | 'AES-256-GCM' | 'HMAC-SHA256';
    lastRotatedAt: string;
    rotationIntervalDays: number;
    isRevoked: boolean;
    leastPrivilegeScope: string[];
  };
}

export interface M2GatewayRouteRule {
  pathPattern: string;
  targetSubdomain: M2SubdomainId;
  targetInternalUrl: string;
  authRequired: boolean;
  requiredScope: string;
  rateLimitTier: 'PUBLIC' | 'STANDARD' | 'FINANCIAL_RESTRICTED' | 'ADMIN_CORE';
  corsPolicy: 'STRICT_SAME_ORIGIN_ECOSYSTEM' | 'OPEN_PUBLIC_RESOLVER';
  circuitBreakerThreshold: number;
  circuitBreakerState: 'CLOSED' | 'HALF_OPEN' | 'OPEN';
}

export interface M2WalletTransactionRequest {
  transactionId: string;
  sourceAccount: string;
  targetAccount: string;
  amount: number;
  currency: 'M2_CREDITS' | 'USDC' | 'EURC' | 'SATS';
  memo?: string;
  signature: string;
}

export interface M2WalletTransactionResponse {
  success: boolean;
  transactionId: string;
  status: 'COMMITTED' | 'REJECTED_BLOCKED' | 'HELD_PENDING_CLEARANCE' | 'FAILED';
  rejectionReason?: string;
  ledgerHash?: string;
  blockHeight?: number;
  isolationLevelEnforced: M2IsolationLevel;
  timestamp: string;
}

export interface M2ServiceBackupRecord {
  backupId: string;
  subdomain: M2SubdomainId;
  timestamp: string;
  sizeBytes: number;
  checksumSha256: string;
  schemaVersion: string;
  pipelineState: 'BACKUP_CREATED' | 'CHECKSUM_VERIFIED' | 'RECOVER_TESTED' | 'VALIDATED';
  isEncrypted: boolean;
}

export interface M2ObservabilityLogEvent {
  eventId: string;
  timestamp: string;
  applicationId: string;
  subdomain: M2SubdomainId;
  eventType: 'GATEWAY_ROUTING' | 'SERVICE_INVOCATION' | 'TRANSACTION_GUARD' | 'CREDENTIAL_ROTATION' | 'ISOLATION_TRIGGER' | 'CIRCUIT_BREAKER';
  severity: 'INFO' | 'NOTICE' | 'WARNING' | 'ERROR' | 'CRITICAL';
  clientIpSanitized: string;
  actionSummary: string;
  durationMs: number;
  statusCode: number;
}

export interface M2VerificationCheckItem {
  id: string;
  code: string;
  name: string;
  category:
    | 'GATEWAY_ROUTING'
    | 'SERVICE_ISOLATION'
    | 'DATABASE_ISOLATION'
    | 'CREDENTIAL_ISOLATION'
    | 'WALLET_GUARD'
    | 'EMERGENCY_DISCONNECT'
    | 'COMMUNICATION'
    | 'PORTABILITY';
  description: string;
  status: 'PENDING' | 'RUNNING' | 'PASSED' | 'FAILED';
  verificationDetails?: string;
  latencyMs?: number;
}
