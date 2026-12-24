// src/types/m2ApiAllocationTypes.ts
/**
 * ============================================================================
 * M2 UNIVERSAL API ALLOCATION REGISTRY — CORE TYPE CONTRACTS
 * 
 * Part of the M2 Universal API Operating System (API-OS).
 * Defines the centralized configuration-driven allocation of:
 * Providers → APIs → Endpoints → Capabilities → Modules → Permissions → Status
 * ============================================================================
 */

export type M2AllocationStatus =
  | 'ACTIVE'
  | 'STANDBY'
  | 'INACTIVE'
  | 'QUARANTINED'
  | 'APPROVED'
  | 'READY_FOR_INTEGRATION'
  | 'BLOCKED'
  | 'REVIEW'
  | 'PENDING';

export interface M2ModuleApiAllocation {
  allocationId: string; // e.g. ALC-OSIRIS-SAT-01
  providerId: string; // Validated against Provider Registry (e.g. osiris-provider-01)
  providerName: string;
  apiId: string; // Validated against API Registry (e.g. osiris-planetary-api)
  apiEndpoint: string; // e.g. /api/satellites
  endpointId?: string; // Endpoint reference (e.g. osiris-ep-sat-01)
  capabilityId: string; // Validated against Capability Registry (e.g. satellite.position)
  capabilityName: string;
  moduleId: string; // Validated against Authoritative Module Registry (e.g. MODULE-011)
  moduleName: string; // Exact Authoritative Module Display Name (e.g. Satellite)
  moduleVersion?: string; // Module version (e.g. 1.0.0)
  permissions: string[]; // Required caller permissions (e.g. ['PERM_SATELLITE_TRACK', 'PERM_API_ACCESS'])
  priority: number; // 1 = Primary, 2 = Secondary fallback
  fallbackSlotId?: string; // Fallback slot identifier
  fallbackProviderId?: string; // Fallback provider identifier (e.g. orbital-satellite-03)
  fallbackPolicy?: string; // Multi-provider fallback policy description
  status: M2AllocationStatus;
  version: string; // e.g. 1.0.0
  verificationStatus?: 'VERIFIED' | 'BLOCKED' | 'REVIEW' | 'UNKNOWN' | 'STALE';
  activationStatus?: 'READY_FOR_INTEGRATION' | 'ACTIVATED' | 'INACTIVE';
  isProtected: boolean;
  safetyNotes?: string;
  createdAt: string;
  updatedAt: string;
  auditMetadata: {
    author: string;
    ruleRef: string;
    changeSummary: string;
    checksumSha256?: string;
  };
}

/**
 * Reusable Provider Allocation Update Model
 * Allows administrators to add/update providers with complete endpoint and module allocations.
 */
export interface M2ProviderAllocationUpdateRequest {
  providerName: string;
  providerId?: string;
  apiList: Array<{
    apiId: string;
    apiName: string;
    version?: string;
  }>;
  endpointList: Array<{
    endpointId: string;
    path: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'WS';
    capabilityId: string;
  }>;
  capabilities: string[];
  moduleAllocations: Array<{
    moduleId: string;
    capabilityId: string;
    permissions: string[];
    priority?: number;
    fallbackProviderId?: string;
  }>;
  authentication: {
    type: 'API_KEY' | 'BEARER_TOKEN' | 'ZERO_TRUST' | 'OAUTH2' | 'NONE';
    credentialRef?: string;
  };
  permissions: string[];
  priority: number;
  fallback: {
    fallbackPriority: number;
    fallbackProviderId?: string;
  };
  activation: boolean;
}

/**
 * Snapshot for Rollback and Versioning
 */
export interface M2AllocationRegistrySnapshot {
  snapshotId: string;
  timestamp: string;
  version: string;
  totalAllocations: number;
  allocations: M2ModuleApiAllocation[];
  checksumSha256: string;
  description: string;
  author: string;
}

/**
 * 17-Point Validation Check Item
 */
export interface M2AllocationCheckResult {
  checkNumber: number;
  checkId: string;
  name: string;
  status: 'PASS' | 'WARNING' | 'FAIL';
  details: string;
  target?: string;
  remedy?: string;
}

/**
 * 17-Point Validation Report
 */
export interface M2AllocationValidationReport {
  timestamp: string;
  totalRegisteredModules: number;
  totalRegisteredProviders: number;
  totalRegisteredApis: number;
  totalRegisteredCapabilities: number;
  totalModuleAllocations: number;
  osirisAllocations: number;
  multiProviderCapabilitySupport: number; // Count of capabilities with 2+ providers
  multiModuleCapabilitySupport: number; // Count of capabilities allocated to 2+ modules
  securityPermissionStatus: 'STRICT_ENFORCED' | 'PERMISSIVE' | 'WARNING';
  duplicateCheck: {
    passed: boolean;
    duplicateAllocationIds: string[];
    duplicateTuples: string[];
  };
  orphanCheck: {
    orphanApis: string[];
    orphanCapabilities: string[];
    nonexistentModuleAllocations: string[];
  };
  validationResults: M2AllocationCheckResult[];
  failedChecks: number;
  warnings: number;
  requiredRepairs: string[];
  providerAllocationUpdateReadiness: boolean;
  finalArchitectureStatus: string;
  isReadyForCentralizedIntegration: boolean;
}

export interface M2AllocationAuditRecord {
  id: string;
  timestamp: string;
  action: 'ALLOCATION_CREATED' | 'ALLOCATION_UPDATED' | 'ALLOCATION_DELETED' | 'STATUS_CHANGED' | 'CONFIG_IMPORTED' | 'SNAPSHOT_ROLLBACK' | 'PROVIDER_UPDATE_APPLIED';
  allocationId?: string;
  moduleId?: string;
  capabilityId?: string;
  providerId?: string;
  operator: string;
  details: string;
  previousState?: Partial<M2ModuleApiAllocation>;
  newState?: Partial<M2ModuleApiAllocation>;
}
