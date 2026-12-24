// src/types/m2UniversalModuleIntegrationTypes.ts
/**
 * ============================================================================
 * M2 UNIVERSAL API OPERATING SYSTEM (API-OS)
 * PHASE 8: UNIVERSAL MULTI-PROVIDER MODULE INTEGRATION & ACTIVATION TYPES
 * 
 * CORE DIRECTIVES:
 * 1. Provider-Agnostic: OSIRIS is only one registered provider.
 * 2. Modules request M2 capabilities only (e.g. apiOS.request("weather.current")).
 * 3. 10-Factor Provider Selection with Autonomous Fallback.
 * 4. Multi-Module Capabilities independently authorized and verified.
 * 5. Strict Zero-Trust Allocation Guard gating with Contract Normalization.
 * ============================================================================
 */

export type M2IntegrationStatus =
  | 'ACTIVE'
  | 'FAILED'
  | 'DEGRADED'
  | 'BLOCKED'
  | 'FALLBACK_ACTIVE'
  | 'INTEGRATION_FAILED'
  | 'READY_FOR_INTEGRATION';

export type M2IntegrationHealth = 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';

export interface M2FallbackProviderInfo {
  providerId: string;
  providerName: string;
  priority: number;
  healthStatus: string;
  availability: number;
}

export interface M2IntegrationTelemetry {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  fallbackCount: number;
  lastRequestTime: string | null;
  averageLatencyMs: number;
  successRate: number;
}

export interface IntegratedModuleCapability {
  integrationId: string;
  moduleId: string;
  moduleName: string;
  moduleVersion: string;
  functionName: string;
  requestedCapability: string;
  capabilityDisplayName: string;
  assignedProviderId: string;
  assignedProviderName: string;
  fallbackProviders: M2FallbackProviderInfo[];
  status: M2IntegrationStatus;
  lastRequestTime: string;
  successRate: number;
  latencyMs: number;
  health: M2IntegrationHealth;
  allocationId: string;
  verificationDetails: {
    layersPassed: boolean;
    domainMatch: boolean;
    permissionMatch: boolean;
    actualFunctionConfirmed: boolean;
    contractValidated: boolean;
    verificationTimestamp: string;
  };
  telemetry: M2IntegrationTelemetry;
  testHistory: Array<{
    testId: string;
    timestamp: string;
    passed: boolean;
    latencyMs: number;
    resolvedProviderId: string;
    wasFallback: boolean;
    normalizedContractMatch: boolean;
    message: string;
  }>;
}

export interface M2ProviderResolutionMatrixEntry {
  capability: string;
  displayName: string;
  compatibleProviders: Array<{
    providerId: string;
    providerName: string;
    providerType: string;
    priority: number;
    health: string;
    availability: number;
    isOsiris: boolean;
  }>;
  assignedProvider: {
    providerId: string;
    providerName: string;
    priority: number;
    health: string;
    availability: number;
  };
  fallbackChain: Array<{
    providerId: string;
    providerName: string;
    priority: number;
    health: string;
  }>;
  selectionFactors: {
    capabilityCompatibility: boolean;
    moduleAuthorization: boolean;
    securityPolicy: boolean;
    providerHealth: string;
    availability: number;
    priority: number;
    rateLimitState: string;
    versionCompatibility: string;
    fallbackPolicy: string;
    reliabilityScore: number;
  };
  resolutionReason: string;
}

export interface M2FallbackTestResult {
  testId: string;
  integrationId: string;
  moduleId: string;
  capability: string;
  primaryProviderId: string;
  primaryProviderName: string;
  fallbackProviderId: string;
  fallbackProviderName: string;
  passed: boolean;
  latencyMs: number;
  contractPreserved: boolean;
  details: string;
  timestamp: string;
}

export interface M2IntegrationAuditRecord {
  id: string;
  timestamp: string;
  integrationId: string;
  moduleId: string;
  capability: string;
  providerId: string;
  action: string;
  decision: 'PERMITTED' | 'BLOCKED' | 'FALLBACK' | 'FAILED' | 'REVALIDATED';
  status: 'SUCCESS' | 'FAILED' | 'ACTIVE' | 'FALLBACK_TRIGGERED';
  latencyMs: number;
  details: string;
}

export interface M2UniversalIntegrationSummaryReport {
  timestamp: string;
  totalIntegrations: number;
  activeIntegrationsCount: number;
  failedIntegrationsCount: number;
  degradedIntegrationsCount: number;
  blockedIntegrationsCount: number;
  fallbackActiveCount: number;
  providerNeutralityScorePct: number;
  averageLatencyMs: number;
  overallSuccessRatePct: number;
  zeroTrustComplianceVerified: boolean;
  auditRecordCount: number;
  status: 'OPERATIONAL' | 'DEGRADED' | 'FAILED';
}
