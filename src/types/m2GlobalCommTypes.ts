// src/types/m2GlobalCommTypes.ts
// Authoritative Type Definitions for M2 Global Communication Channel Foundation V1.0

export type M2SenderType = 'FATHER' | 'CHILD' | 'CLOUD_RELAY' | 'SYSTEM_BUS';

export type M2MessageType =
  | 'COMMAND'
  | 'ACKNOWLEDGEMENT'
  | 'HEARTBEAT'
  | 'REGISTRATION_REQUEST'
  | 'REGISTRATION_RESPONSE'
  | 'STATUS_REPORT'
  | 'SECURITY_CHALLENGE'
  | 'ERROR_NOTIFICATION';

export type M2GlobalCommCommandType =
  | 'UPDATE'
  | 'UPGRADE'
  | 'STATUS_REQUEST'
  | 'HEARTBEAT'
  | 'MAINTENANCE_MODE'
  | 'RESUME'
  | 'FREEZE'
  | 'CLEAR_CACHE'
  | 'SYNC_TELEMETRY'
  | 'REPLACE_PAYLOAD'
  | 'RENAME_METADATA'
  | 'EMERGENCY_LOCK'
  | 'CIRCUIT_BREAKER'
  | 'SECURITY_ISOLATION'
  | 'EVACUATE_NODES'
  | 'TRANSACTION_FREEZE'
  | 'PING_TEST';

export type ChildRegistrationLifecycle =
  | 'UNREGISTERED'
  | 'REGISTRATION_PENDING'
  | 'AUTHENTICATED'
  | 'AUTHORIZED'
  | 'CONNECTED'
  | 'ACTIVE'
  | 'REJECTED'
  | 'SUSPENDED'
  | 'REVOKED'
  | 'OFFLINE';

export type ChildAuthenticationState =
  | 'UNAUTHENTICATED'
  | 'CHALLENGE_ISSUED'
  | 'AUTHENTICATED'
  | 'TOKEN_EXPIRED'
  | 'INVALID_CREDENTIALS';

export type ChildAuthorizationState =
  | 'UNAUTHORIZED'
  | 'PENDING_APPROVAL'
  | 'AUTHORIZED'
  | 'PARTIALLY_SCOPED'
  | 'RESTRICTED'
  | 'REVOKED';

export type ChildConnectionState =
  | 'DISCONNECTED'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'RECONNECTING'
  | 'DRAINING'
  | 'OFFLINE';

export type M2CommandAckStatus =
  | 'RECEIVED'
  | 'VALIDATING'
  | 'AUTHORIZED'
  | 'EXECUTING'
  | 'SUCCESS'
  | 'FAILED'
  | 'REJECTED'
  | 'ACKNOWLEDGED';

export interface FatherNodeIdentity {
  nodeId: 'M2-FATHER-CORE-7712-PROD';
  nodeType: 'FATHER';
  authorityLevel: 'SUPREME_AUTHORITATIVE';
  publicKeyFingerprint: string;
  cloudProjectId: 'm2-master-cloud';
  cloudProjectNumber: 150903679645;
  status: 'ACTIVE';
  startedAt: string;
  supportedProtocols: string[];
}

export interface ChildNodeIdentity {
  nodeId: string;
  childRegNumber: number;
  nodeType: 'CHILD';
  packageIdentity: string;
  appName: string;
  moduleVersion: string;
  childTrackerVersion: string;
  registrationState: ChildRegistrationLifecycle;
  authenticationState: ChildAuthenticationState;
  authorizationState: ChildAuthorizationState;
  connectionState: ChildConnectionState;
  assignedScopes: string[];
  securityFingerprint: string;
  lastHeartbeat: string;
  lastHeartbeatTimestamp: number;
  createdAt: string;
  updatedAt: string;
}

export interface M2GlobalCommAuthContext {
  tokenHash: string;
  signature: string;
  algorithm: 'HMAC-SHA256' | 'RSA-PSS-4096';
  issuedAt: string;
  expiresAt: string;
  permissionScope: string[];
  fatherIdentityVerified: boolean;
}

export interface M2GlobalCommSignature {
  digest: string;
  signedBy: string;
  keyId: string;
  timestamp: string;
}

export interface M2GlobalCommEnvelope<T = any> {
  messageId: string;
  correlationId: string;
  senderId: string;
  senderType: M2SenderType;
  receiverId: string;
  messageType: M2MessageType;
  commandType?: M2GlobalCommCommandType;
  protocolVersion: string;
  timestamp: string;
  nonce: string;
  ttlSeconds: number;
  payload: T;
  authContext: M2GlobalCommAuthContext;
  signatureMetadata: M2GlobalCommSignature;
}

export interface M2GlobalCommAcknowledgement {
  ackId: string;
  commandId: string;
  messageId: string;
  correlationId: string;
  senderId: string;
  childNodeId: string;
  childRegNumber: number;
  status: M2CommandAckStatus;
  timestamp: string;
  protocolVersion: string;
  executionDurationMs: number;
  resultingState?: any;
  errorCode?: string;
  errorMessage?: string;
}

export interface M2CommandValidationResult {
  isValid: boolean;
  step:
    | 'IDENTITY_CHECK'
    | 'AUTHENTICATION_CHECK'
    | 'AUTHORIZATION_CHECK'
    | 'SCHEMA_CHECK'
    | 'TIMESTAMP_FRESHNESS'
    | 'REPLAY_CHECK'
    | 'COMMAND_POLICY_CHECK'
    | 'TARGET_NODE_CHECK'
    | 'PASSED';
  errorCode?: string;
  details: string;
  validatedAt: string;
}

export interface M2CloudRelayConfig {
  projectId: 'm2-master-cloud';
  projectNumber: 150903679645;
  cloudRegion: 'europe-west2' | 'us-central1';
  relayEngine: 'AUTHORITATIVE_M2_RELAY';
  bufferState: 'ACTIVE' | 'DRAINING' | 'PAUSED';
  maxQueueDepth: number;
  retryLimit: number;
  ackTimeoutSeconds: number;
}

export interface M2CommAuditLog {
  id: string;
  timestamp: string;
  event:
    | 'REGISTRATION'
    | 'AUTHENTICATION'
    | 'AUTHORIZATION'
    | 'CONNECTION'
    | 'COMMAND_DISPATCHED'
    | 'COMMAND_RECEIVED'
    | 'COMMAND_VALIDATED'
    | 'COMMAND_REJECTED'
    | 'COMMAND_EXECUTED'
    | 'COMMAND_FAILED'
    | 'ACKNOWLEDGEMENT_RECEIVED'
    | 'HEARTBEAT_INGESTED'
    | 'REPLAY_ATTEMPT_BLOCKED'
    | 'DISCONNECT'
    | 'RECONNECT';
  actorId: string;
  targetId: string;
  outcome: 'SUCCESS' | 'WARNING' | 'REJECTED' | 'FAILED';
  summary: string;
  details?: Record<string, any>;
}

export interface M2CommTestScenario {
  id: number;
  name: string;
  category: 'SECURITY' | 'IDENTITY' | 'COMMAND' | 'RELIABILITY' | 'LIFECYCLE';
  description: string;
  expectedOutcome: 'SUCCESS' | 'REJECTED' | 'ACKNOWLEDGED' | 'TIMEOUT_HANDLED';
  status: 'PENDING' | 'RUNNING' | 'PASS' | 'FAIL';
  executionTimeMs?: number;
  details?: string;
}
