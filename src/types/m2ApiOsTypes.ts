// src/types/m2ApiOsTypes.ts
/**
 * M2 UNIVERSAL API OPERATING SYSTEM (API-OS) — CORE CONTRACTS & TYPES
 * Centralized, capability-driven, secure API control layer for M2 AI Master.
 * 
 * ARCHITECTURE PIPELINE:
 * M2 MODULE 
 * → api.m2master.com (Gateway) 
 * → M2 UNIFIED BACKEND & GATEWAY 
 * → M2 UNIVERSAL API OPERATING SYSTEM 
 * → PROVIDER / ADAPTER 
 * → EXTERNAL OR INTERNAL API 
 * → NORMALIZED RESPONSE 
 * → M2 MODULE
 */

export type M2ApiOsLifecycleState = 'DEVELOPMENT_ALPHA' | 'BETA' | 'ACTIVE_LTS' | 'DEPRECATED' | 'RETIRED';

/**
 * The 14 Canonical Lifecycle Phases of API-OS
 */
export type M2LifecyclePhase =
  | 'DISCOVER'
  | 'VERIFY'
  | 'REGISTER'
  | 'CLASSIFY'
  | 'SECURE'
  | 'AUTHORIZE'
  | 'CONNECT'
  | 'NORMALIZE'
  | 'CACHE'
  | 'SERVE'
  | 'MONITOR'
  | 'FALLBACK'
  | 'AUDIT'
  | 'UPDATE';

/**
 * Standard Stable M2 Capability Keys
 * M2 Modules request capabilities, never raw provider endpoints.
 */
export type M2StandardCapabilityKey =
  | 'satellite.position'
  | 'cyber.threats'
  | 'cyber.attacks'
  | 'malware.intelligence'
  | 'market.data'
  | 'news.data'
  | 'weather.data'
  | 'ai.analysis'
  | string; // Extensible capability key

export type M2ProtocolType = 'REST' | 'GRAPHQL' | 'WEBSOCKET' | 'HTTP_RPC' | 'INTERNAL_ADAPTER';

export type M2AuthMethodType =
  | 'API_KEY'
  | 'BEARER_TOKEN'
  | 'OAUTH2'
  | 'MUTUAL_TLS'
  | 'ZERO_TRUST_INTERNAL'
  | 'NONE';

export type M2ProviderActivationStatus =
  | 'SLOT_RESERVED_INACTIVE'
  | 'STUB_SIMULATION'
  | 'ACTIVE_STANDBY'
  | 'ACTIVE_PRIMARY'
  | 'QUARANTINED'
  | 'SUSPENDED';

export type M2CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

/**
 * Module Capability Request Contract
 * Modules ONLY specify capability, action, parameters, and their module ID.
 * They are forbidden from supplying external provider URLs or provider credentials.
 */
export interface M2CapabilityRequest {
  requestId: string;
  capability: M2StandardCapabilityKey;
  action: string;
  parameters: Record<string, any>;
  callerModuleId: string;
  callerRole?: string;
  callerPermissions?: string[];
  options?: {
    timeoutMs?: number;
    maxRetries?: number;
    bypassCache?: boolean;
    cacheTtlSeconds?: number;
    allowFallback?: boolean;
    preferredSlotId?: string;
    idempotencyKey?: string;
  };
  timestamp?: string;
}

/**
 * Normalized Response returned to M2 Modules
 */
export interface M2CapabilityResponse<T = any> {
  requestId: string;
  capability: M2StandardCapabilityKey;
  action: string;
  status: 'SUCCESS' | 'CACHED' | 'FALLBACK_SUCCESS' | 'CIRCUIT_OPEN' | 'RATE_LIMITED' | 'FAILED';
  httpStatus: number;
  data: T;
  latencyMs: number;
  providerSlotId: string;
  providerName: string;
  protocol: M2ProtocolType;
  wasFallback: boolean;
  fallbackChainUsed?: string[];
  cached: boolean;
  version: string;
  timestamp: string;
  error?: {
    code: string;
    message: string;
    isTransient: boolean;
    quarantineRecommended?: boolean;
  };
}

/**
 * Canonical Capability Specification in Capability Registry
 */
export interface M2CapabilityDefinition {
  capabilityKey: M2StandardCapabilityKey;
  displayName: string;
  category: 'TELEMETRY' | 'SECURITY' | 'MARKET' | 'INTELLIGENCE' | 'ENVIRONMENT' | 'COGNITION' | 'CORE';
  description: string;
  defaultVersion: string;
  primaryProviderSlotId: string;
  fallbackProviderSlotIds: string[];
  requiredCallerPermissions: string[];
  defaultTimeoutMs: number;
  defaultCacheTtlSeconds: number;
  rateLimitPerMinute: number;
  schemaInput: Record<string, any>;
  schemaOutput: Record<string, any>;
  isActive: boolean;
  registeredAt: string;
}

/**
 * Provider Slot Definition in Provider Registry
 */
export interface M2ProviderSlot {
  slotId: string;
  providerName: string;
  supportedCapabilities: M2StandardCapabilityKey[];
  protocol: M2ProtocolType;
  authMethod: M2AuthMethodType;
  activationStatus: M2ProviderActivationStatus;
  isExternal: boolean;
  externalConnected: boolean; // Must remain FALSE for external providers in Alpha
  baseUrlTemplate?: string;
  secretVaultKeyRef?: string; // Reference key for M2SecretVault
  circuitBreaker: {
    state: M2CircuitState;
    consecutiveFailures: number;
    failureThreshold: number;
    successThreshold: number;
    lastFailureTime?: number;
    cooldownMs: number;
  };
  rateLimit: {
    maxPerMinute: number;
    burstCapacity: number;
    currentTokens: number;
    lastRefillTimestamp: number;
  };
  telemetry: {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    avgLatencyMs: number;
    uptimePct: number;
    lastHeartbeat?: string;
  };
  metadata: Record<string, any>;
}

/**
 * Provider Adapter Execution Context
 */
export interface M2AdapterExecutionContext {
  slot: M2ProviderSlot;
  capability: M2StandardCapabilityKey;
  action: string;
  parameters: Record<string, any>;
  resolvedSecret?: string | null;
  timeoutMs: number;
}

/**
 * Raw Response from Provider Adapter
 */
export interface M2RawAdapterResponse {
  httpStatus: number;
  rawPayload: any;
  latencyMs: number;
  headers?: Record<string, string>;
}

/**
 * Provider Adapter Interface
 */
export interface IM2ProviderAdapter {
  protocol: M2ProtocolType;
  execute(context: M2AdapterExecutionContext): Promise<M2RawAdapterResponse>;
  probeHealth(slot: M2ProviderSlot): Promise<{
    healthy: boolean;
    latencyMs: number;
    statusDetails: string;
  }>;
}

/**
 * Cache Entry Structure
 */
export interface M2ApiCacheEntry {
  cacheKey: string;
  capability: M2StandardCapabilityKey;
  action: string;
  data: any;
  createdAt: number;
  expiresAt: number;
  accessCount: number;
}

/**
 * Audit Record for API-OS
 */
export interface M2ApiOsAuditRecord {
  auditId: string;
  requestId: string;
  timestamp: string;
  callerModuleId: string;
  callerRole: string;
  capability: M2StandardCapabilityKey;
  action: string;
  providerSlotId: string;
  decision: 'AUTHORIZED' | 'DENIED' | 'RATE_LIMITED' | 'CIRCUIT_BLOCKED';
  status: 'SUCCESS' | 'FAILED' | 'CACHED';
  latencyMs: number;
  wasFallback: boolean;
  circuitState: M2CircuitState;
  auditHash: string;
  errorReason?: string;
}

/**
 * Full System Status & Metrics of API-OS
 */
export interface M2ApiOsSystemMetrics {
  kernelVersion: string;
  gatewayFqdn: string;
  lifecycleState: M2ApiOsLifecycleState;
  totalCapabilities: number;
  activeCapabilities: number;
  totalProviderSlots: number;
  externalProvidersConnectedCount: number; // MUST be 0 in foundation phase
  totalDispatches: number;
  cacheHitRatio: number;
  activeCircuitBreakers: number;
  avgLatencyMs: number;
  selfHealingIntegrationsActive: boolean;
  crashedCentreConnected: boolean;
  secretVaultConnected: boolean;
}
