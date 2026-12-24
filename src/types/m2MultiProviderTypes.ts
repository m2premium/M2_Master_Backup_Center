// src/types/m2MultiProviderTypes.ts
/**
 * M2 UNIVERSAL API OPERATING SYSTEM (API-OS)
 * MULTI-PROVIDER ARCHITECTURE TYPES & CONTRACTS
 * 
 * CORE ARCHITECTURAL DIRECTIVE:
 * OSIRIS MUST NOT be hard-coded as the only provider.
 * OSIRIS is Provider #1 only.
 * 
 * Enables unlimited, extensible, swappable third-party, satellite, cybersecurity,
 * intelligence, weather, market, news, geolocation, AI, device, and custom API providers.
 */

export type M2ProviderConnectionType =
  | 'REST'
  | 'GRAPHQL'
  | 'WEBSOCKET'
  | 'SSE'
  | 'JSON'
  | 'GRPC'
  | 'CUSTOM'
  | string;

export type M2ProviderAuthType =
  | 'API_KEY'
  | 'BEARER_TOKEN'
  | 'OAUTH2'
  | 'HMAC'
  | 'MUTUAL_TLS'
  | 'ZERO_TRUST'
  | 'NONE'
  | string;

export type M2ProviderHealthStatus = 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY' | 'UNKNOWN';

export type M2ProviderActivationStatus =
  | 'ACTIVE'
  | 'DISABLED'
  | 'DORMANT'
  | 'RETIRED'
  | 'DRAFT';

export type M2ProviderVerificationStatus =
  | 'VERIFIED'
  | 'UNVERIFIED'
  | 'FAILED'
  | 'PENDING';

export type M2ProviderConfigurationStatus =
  | 'CONFIGURED'
  | 'INCOMPLETE'
  | 'PENDING';

export interface M2ProviderRateLimitPolicy {
  maxPerMinute: number;
  burstCapacity: number;
  currentTokens?: number;
  lastRefillTimestamp?: number;
}

export interface M2ProviderCachePolicy {
  ttlSeconds: number;
  allowStale?: boolean;
}

export interface M2ProviderMetadata {
  created: string;
  updated: string;
  author?: string;
  isSystemProvider?: boolean;
  isOsirisProvider?: boolean;
  notes?: string;
  [key: string]: any;
}

/**
 * Universal Multi-Provider Registry Entry
 * Provider-agnostic representation for all current and future API providers.
 */
export interface M2MultiProviderEntry {
  providerId: string;
  providerName: string;
  providerType: string; // Arbitrary extensible category (e.g., 'Intelligence/OSINT', 'Cybersecurity', 'Weather', etc.)
  baseUrl: string;
  documentationUrl?: string;
  apiVersion: string;
  connectionType: M2ProviderConnectionType;
  authenticationType: M2ProviderAuthType;
  credentialReference?: string; // Reference key in M2SecretVault
  adapterType: string;
  capabilities: string[]; // Capabilities this provider can fulfill (e.g. ['weather.current', 'weather.data'])
  permissions: string[]; // Permissions required to invoke this provider
  healthStatus: M2ProviderHealthStatus;
  availability: number; // 0 to 100 percentage
  priority: number; // Lower number = higher priority (1 = Primary, 2 = Secondary, 3 = Fallback)
  fallbackPriority: number; // Fallback execution order (1 = first fallback, 2 = second fallback)
  rateLimitPolicy: M2ProviderRateLimitPolicy;
  cachePolicy: M2ProviderCachePolicy;
  configurationStatus: M2ProviderConfigurationStatus;
  verificationStatus: M2ProviderVerificationStatus;
  activationStatus: M2ProviderActivationStatus;
  metadata: M2ProviderMetadata;
}

/**
 * Provider Onboarding Input (Flow Stage 1)
 */
export interface M2ProviderAddFlowInput {
  providerName: string;
  apiAddress: string;
  documentationUrl?: string;
  providerType?: string;
  connectionType?: M2ProviderConnectionType;
  authenticationType?: M2ProviderAuthType;
  apiVersion?: string;
  capabilities?: string[];
  permissions?: string[];
  priority?: number;
  fallbackPriority?: number;
  credentialValue?: string;
}

/**
 * Auto-Discovery Result (Flow Stage 2)
 */
export interface M2ProviderAutoDiscoveryResult {
  detectedApiType: M2ProviderConnectionType;
  detectedAuthentication: M2ProviderAuthType;
  detectedApiVersion: string;
  detectedCapabilities: string[];
  suggestedProviderType: string;
  suggestedAdapterType: string;
  suggestedRateLimit: M2ProviderRateLimitPolicy;
  confidenceScore: number;
  discoveryLogs: string[];
}

/**
 * Provider Selection Result
 */
export interface M2MultiProviderSelectionResult {
  selectedProvider: M2MultiProviderEntry;
  fallbackChain: M2MultiProviderEntry[];
  selectionReason: string;
  timestamp: string;
}
