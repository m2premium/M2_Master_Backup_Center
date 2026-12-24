// src/types/m2UniversalApiEngineTypes.ts
/**
 * M2 UNIVERSAL API INTEGRATION ENGINE TYPES
 * Centralized, secure, extensible Universal API Integration Infrastructure
 * Supports: REST, GraphQL, WebSocket, Standard HTTP, and custom protocol adapters.
 */

export type ApiProtocol = 'REST' | 'GRAPHQL' | 'WEBSOCKET' | 'HTTP_RPC' | 'ADAPTER';

export type ApiAuthMethod =
  | 'API_KEY'
  | 'BEARER_TOKEN'
  | 'OAUTH2'
  | 'BASIC_AUTH'
  | 'MTLS'
  | 'NONE'
  | 'CUSTOM';

export type ApiCapabilityCategory =
  | 'AI_MODEL'
  | 'SEARCH_ENGINE'
  | 'KNOWLEDGE_RESEARCH'
  | 'MAPS_LOCATION'
  | 'WEATHER'
  | 'FINANCE_DATA'
  | 'CLOUD_SERVICES'
  | 'STORAGE'
  | 'COMMUNICATION'
  | 'DEVELOPER_BUILD'
  | 'DEVICE_SERVICES'
  | 'M2_INTERNAL_MODULE'
  | 'CUSTOM_EXTERNAL';

export type ApiHealthStatus =
  | 'HEALTHY'
  | 'DEGRADED'
  | 'UNAVAILABLE'
  | 'MAINTENANCE'
  | 'UNKNOWN';

export type CircuitBreakerState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface ApiEndpointDefinition {
  endpointId: string;
  name: string;
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'QUERY' | 'MUTATION' | 'STREAM';
  description: string;
  requiredPermissions: string[];
  parametersSchema?: Record<string, any>;
  responseSchema?: Record<string, any>;
  cacheTtlSeconds?: number;
  timeoutMs?: number;
  isOfflineEligible?: boolean;
}

export interface ApiRateLimitQuota {
  requestsPerMinute: number;
  requestsPerDay: number;
  currentMinuteUsage: number;
  currentDayUsage: number;
  quotaResetTimestamp: number;
  costPerCallEstimateUsd?: number;
}

export interface ApiRegistryEntry {
  providerId: string;
  providerName: string;
  apiName: string;
  version: string;
  protocol: ApiProtocol;
  capabilities: ApiCapabilityCategory[];
  baseUrl: string;
  endpoints: ApiEndpointDefinition[];
  authMethod: ApiAuthMethod;
  secretVaultProviderKey?: string; // Links to M2SecretVault entry
  requiredGlobalPermissions: string[];
  rateLimits: ApiRateLimitQuota;
  healthStatus: ApiHealthStatus;
  availabilityScore: number; // 0.0 to 1.0
  averageLatencyMs: number;
  compatibilityVersion: string;
  isEnabled: boolean;
  isSystemProtected: boolean;
  metadata: Record<string, any>;
  lastHealthCheckTimestamp?: string;
  errorCount: number;
  successCount: number;
}

export interface ApiCallerIdentity {
  callerModuleId: string;
  callerRole: string;
  actor: string;
  grantedPermissions: string[];
  tier?: number;
  sessionToken?: string;
}

export interface ApiRequestOptions {
  timeoutMs?: number;
  maxRetries?: number;
  allowFallback?: boolean;
  priority?: 'HIGH' | 'NORMAL' | 'LOW';
  bypassCache?: boolean;
  offlineQueueIfOffline?: boolean;
  preferredProviderId?: string;
  headers?: Record<string, string>;
  idempotencyKey?: string;
}

export interface ApiRequestPayload {
  requestId: string;
  capability: ApiCapabilityCategory;
  action: string;
  endpointId?: string;
  parameters?: Record<string, any>;
  body?: any;
  headers?: Record<string, string>;
  caller: ApiCallerIdentity;
  options?: ApiRequestOptions;
}

export interface ApiResponseValidationResult {
  isValid: boolean;
  containsMaliciousPayload: boolean;
  schemaValid: boolean;
  sanitizedData?: any;
  error?: string;
  rawWarnings?: string[];
}

export interface ApiResponseEnvelope<T = any> {
  requestId: string;
  providerId: string;
  providerName: string;
  protocol: ApiProtocol;
  endpoint: string;
  status: 'SUCCESS' | 'FAILED' | 'CACHED' | 'QUEUED_OFFLINE' | 'CIRCUIT_OPEN' | 'RATE_LIMITED';
  httpStatus?: number;
  data: T;
  latencyMs: number;
  timestamp: string;
  wasFallback: boolean;
  fallbackChain?: string[];
  validation: ApiResponseValidationResult;
  normalizedResult: any;
  error?: {
    code: string;
    message: string;
    details?: any;
    isTransient: boolean;
  };
}

export interface ApiAuditRecord {
  auditId: string;
  requestId: string;
  timestamp: string;
  callerModuleId: string;
  callerRole: string;
  providerId: string;
  apiName: string;
  capability: ApiCapabilityCategory;
  action: string;
  endpoint: string;
  status: 'SUCCESS' | 'FAILED' | 'CACHED' | 'QUEUED_OFFLINE' | 'DENIED' | 'RATE_LIMITED';
  permissionDecision: 'GRANTED' | 'DENIED';
  latencyMs: number;
  errorType?: string;
  retryCount: number;
  fallbackTriggered: boolean;
  circuitBreakerState: CircuitBreakerState;
  auditHash: string; // HMAC/SHA256 integrity hash
}

export interface CircuitBreakerRecord {
  providerId: string;
  state: CircuitBreakerState;
  failureCount: number;
  successCount: number;
  lastFailureTimestamp?: number;
  nextAttemptAllowedTimestamp?: number;
  consecutiveFailures: number;
  openedAt?: string;
}

export interface OfflineApiQueueItem {
  queueId: string;
  request: ApiRequestPayload;
  queuedAt: string;
  idempotencyKey: string;
  attempts: number;
  maxAttempts: number;
  status: 'PENDING' | 'REPLAYING' | 'SUCCEEDED' | 'FAILED' | 'INVALIDATED';
  requiresRevalidation: boolean;
  lastError?: string;
}

export interface ApiAdapterPlugin {
  protocol: ApiProtocol;
  execute(
    entry: ApiRegistryEntry,
    endpoint: ApiEndpointDefinition,
    payload: ApiRequestPayload,
    resolvedSecret?: string | null
  ): Promise<{
    httpStatus: number;
    rawResponse: any;
    latencyMs: number;
  }>;
}

export interface UniversalApiEngineMetrics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  cachedRequests: number;
  offlineQueuedRequests: number;
  averageLatencyMs: number;
  activeCircuitBreakers: number;
  totalRegisteredApis: number;
  activeApis: number;
  degradedApis: number;
  offlineQueueSize: number;
}
