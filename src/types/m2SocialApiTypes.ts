// src/types/m2SocialApiTypes.ts
// Authoritative Type Definitions for M2 Social API Integration Gateway (V1.0.0)
// Specification 29-42: Official API adapters, dynamic capability discovery, OAuth, rate limiting, and dashboard

export type SocialProviderId =
  | 'meta'
  | 'instagram'
  | 'x'
  | 'tiktok'
  | 'linkedin'
  | 'youtube'
  | 'telegram'
  | 'custom';

export type ApiExecutionPriority =
  | 'OFFICIAL_API'
  | 'M2_BROWSER'
  | 'OFFICIAL_EXTERNAL_APP'
  | 'EXTERNAL_BROWSER';

export type CapabilityStatus =
  | 'AVAILABLE'             // ✓ Available
  | 'REQUIRES_PERMISSION'   // ○ Requires permission
  | 'REQUIRES_APPROVAL'     // △ Requires approval
  | 'UNSUPPORTED';          // ✕ Unsupported

export type SocialCapabilityKey =
  | 'login'
  | 'profile'
  | 'readPosts'
  | 'createPost'
  | 'uploadMedia'
  | 'comments'
  | 'likes'
  | 'messages'
  | 'notifications'
  | 'analytics';

export interface ProviderCapabilityDetail {
  key: SocialCapabilityKey;
  label: string;
  status: CapabilityStatus;
  requiredScopes: string[];
  notes?: string;
}

export interface RateLimitInfo {
  limitPerWindow: number;
  windowSeconds: number;
  requestsUsed: number;
  requestsRemaining: number;
  resetAt: number; // timestamp
}

export interface OAuthConfig {
  clientId: string;
  clientSecretEncrypted?: string; // stored encrypted in M2 Vault
  authorizationUrl: string;
  tokenUrl: string;
  redirectUri: string;
  scopes: string[];
  grantedScopes: string[];
  environment: 'SANDBOX' | 'PRODUCTION';
  stateToken?: string;
  lastConnectedAt?: number;
}

export interface SocialProviderAdapter {
  providerId: SocialProviderId;
  name: string;
  brandColor: string;
  iconName: string;
  apiVersion: string;
  apiBaseUrl: string;
  documentationUrl: string;
  developerTier: 'FREE' | 'BASIC' | 'PRO' | 'ENTERPRISE';
  approvalRequired: boolean;
  productionStatus: 'ACTIVE' | 'SANDBOX' | 'DEGRADED' | 'DISCONNECTED';
  oauth: OAuthConfig;
  capabilities: Record<SocialCapabilityKey, ProviderCapabilityDetail>;
  rateLimits: RateLimitInfo;
  currentIntegrationStatus: 'CONNECTED' | 'DISCONNECTED' | 'REAUTH_NEEDED' | 'RATE_LIMITED';
  adapterVersion: string;
}

export interface ApiExecutionRequest {
  id: string;
  providerId: SocialProviderId;
  capability: SocialCapabilityKey;
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  payload?: any;
  requestedAt: number;
  preferredPriority?: ApiExecutionPriority;
}

export interface ApiExecutionResult {
  requestId: string;
  success: boolean;
  executedVia: ApiExecutionPriority;
  statusCode: number;
  data?: any;
  error?: string;
  rateLimitSnapshot?: RateLimitInfo;
  timestamp: number;
}
