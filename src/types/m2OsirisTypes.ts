// src/types/m2OsirisTypes.ts
/**
 * M2 UNIVERSAL API OPERATING SYSTEM — OSIRIS PROVIDER #1 INTEGRATION TYPES
 * 
 * ARCHITECTURAL DIRECTIVE:
 * OSIRIS is registered as Provider #1 only within the centralized multi-provider registry.
 * OSIRIS is NOT hard-coded as the sole provider, nor is it the core API architecture.
 * M2 modules request canonical capabilities, never vendor-specific URLs or schemas.
 */

import { M2StandardCapabilityKey } from './m2ApiOsTypes';
import { M2ProviderConnectionType, M2ProviderAuthType } from './m2MultiProviderTypes';

export type OsirisEndpointSecurityClass = 
  | 'PASSIVE_PUBLIC'       // Keyless or public intelligence feed
  | 'AUTHENTICATED_READ'   // Requires standard API key / bearer token
  | 'SENSITIVE_OSINT'      // Requires elevated role & permission (read-only)
  | 'RESTRICTED_RECON';    // Active scanner / sweep — DISABLED by default per Authorized-Use Rule

export type OsirisDomainCategory =
  | 'Aviation/Space'
  | 'Earth/Environment'
  | 'Geopolitical'
  | 'Media/Markets'
  | 'Surveillance/Infrastructure'
  | 'Cyber Threat Intelligence'
  | 'OSINT'
  | 'AI';

export interface OsirisEndpointSpec {
  endpointId: string;
  path: string;
  method: 'GET' | 'POST';
  domain: OsirisDomainCategory;
  capabilityKey: M2StandardCapabilityKey;
  displayName: string;
  description: string;
  securityClass: OsirisEndpointSecurityClass;
  authRequired: M2ProviderAuthType;
  supportsKeyless: boolean;
  isVerified: boolean;
  isActive: boolean;
  rateLimitPerMinute: number;
  cacheTtlSeconds: number;
  authorizedUseNotice?: string;
  sampleInput?: Record<string, any>;
  sampleOutput?: Record<string, any>;
}

export interface OsirisDiscoverySurface {
  providerName: 'OSIRIS';
  providerId: 'osiris-provider-01';
  baseUrl: 'https://www.osirisai.live';
  documentationUrl: 'https://www.osirisai.live/docs';
  discoveredVersion: string;
  discoveryTimestamp: string;
  connectionType: M2ProviderConnectionType;
  authType: M2ProviderAuthType;
  totalEndpointsDiscovered: number;
  verifiedEndpointsCount: number;
  activeEndpointsCount: number;
  quarantinedEndpointsCount: number;
  endpoints: OsirisEndpointSpec[];
}

export interface OsirisModuleAccessRule {
  moduleId: string;
  moduleName: string;
  permittedDomains: OsirisDomainCategory[];
  permittedCapabilities: M2StandardCapabilityKey[];
  prohibitedCapabilities: M2StandardCapabilityKey[];
  safetyRestrictions: string[];
}

export interface OsirisVerificationTestResult {
  testId: string;
  name: string;
  category: string;
  passed: boolean;
  details: string;
  latencyMs: number;
}

export interface OsirisTestSuiteReport {
  suiteName: string;
  providerId: string;
  providerName: string;
  executedAt: string;
  totalTests: number;
  passedCount: number;
  failedCount: number;
  complianceRate: number;
  verdict: 'VERIFIED_COMPLIANT' | 'DEGRADED' | 'NON_COMPLIANT';
  results: OsirisVerificationTestResult[];
}
