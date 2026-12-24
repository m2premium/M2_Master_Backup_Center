// src/types/m2AllocationGuardTypes.ts
/**
 * ============================================================================
 * M2 API-OS: RUNTIME MODULE CAPABILITY VERIFICATION & ALLOCATION GUARD TYPES
 * Phase 6 Authoritative Contract
 * 
 * Enforces the Core Rule:
 * REGISTRY PRESENCE ALONE IS NOT SUFFICIENT FOR API ALLOCATION.
 * An API capability may be activated only after the consuming module and its
 * actual supported functionality have been verified across the 3 Required Layers:
 *   1. CAPABILITY/DOMAIN MATCH
 *   2. MODULE SCOPE/PERMISSION MATCH
 *   3. ACTUAL FUNCTION MATCH
 * ============================================================================
 */

import { M2AllocationStatus } from './m2ApiAllocationTypes';

export type M2VerificationState =
  | 'VERIFIED'
  | 'BLOCKED'
  | 'REVIEW'
  | 'UNKNOWN'
  | 'STALE';

export type M2AllocationDecision = 'PASS' | 'BLOCK' | 'REVIEW';

export interface M2LayerMatchResult {
  passed: boolean;
  reason: string;
  details?: Record<string, any>;
}

export interface M2ThreeLayerVerification {
  layer1CapabilityDomainMatch: M2LayerMatchResult;
  layer2ModuleScopePermissionMatch: M2LayerMatchResult;
  layer3ActualFunctionMatch: M2LayerMatchResult;
  allPassed: boolean;
}

export interface M2ModuleVerificationProfile {
  moduleId: string;
  moduleName: string;
  moduleVersion: string;
  status: string;
  functionalDomain: string;
  registeredSections: string[];
  registeredFunctions: string[];
  declaredCapabilities: string[];
  actualAvailableFunctions: string[];
  requiredPermissions: string[];
  apiCapabilityDependencies: string[];
  healthStatus: {
    operationalStatus: string;
    healthPercent: number;
    lastChecked: string;
  };
  verificationState: M2VerificationState;
  lastDiscoveredAt: string;
}

export interface M2AllocationVerificationItem {
  allocationId: string;
  moduleId: string;
  moduleName: string;
  moduleVersion: string;
  functionName: string;
  capabilityId: string;
  providerId: string;
  providerName: string;
  apiId: string;
  apiEndpoint: string;
  allocationStatus: M2AllocationStatus;
  verificationState: M2VerificationState;
  decision: M2AllocationDecision;
  layers: M2ThreeLayerVerification;
  permissionStatus: 'VALID' | 'MISSING_PERMISSIONS' | 'PROHIBITED';
  healthStatus: 'HEALTHY' | 'DEGRADED' | 'UNAVAILABLE';
  verificationTimestamp: string;
  verificationReason: string;
  requiredAction: string;
  isActivated: boolean;
}

export interface M2RuntimeVerificationReport {
  timestamp: string;
  totalModulesInspected: number;
  totalFunctionsDiscovered: number;
  totalCapabilitiesInspected: number;
  totalAllocationsInspected: number;
  counts: {
    VERIFIED: number;
    BLOCKED: number;
    REVIEW: number;
    UNKNOWN: number;
    STALE: number;
  };
  providerHealth: Record<string, 'HEALTHY' | 'DEGRADED' | 'STANDBY' | 'CIRCUIT_OPEN'>;
  permissionResults: {
    validCount: number;
    prohibitedCount: number;
  };
  securityResults: {
    zeroTrustPassed: boolean;
    directBypassBlocked: boolean;
    responsibleUseEnforced: boolean;
  };
  failedTests: number;
  warnings: number;
  repairsRequired: string[];
  finalReadiness: string;
  isReadyForControlledAllocation: boolean;
  items: M2AllocationVerificationItem[];
}

export interface M2AllocationGuardDecision {
  allowed: boolean;
  code:
    | 'GUARD_PERMITTED'
    | 'GUARD_BLOCKED'
    | 'GUARD_REVIEW_REQUIRED'
    | 'GUARD_STALE_REVALIDATION_REQUIRED'
    | 'DIRECT_BYPASS_BLOCKED'
    | 'PROHIBITED_CAPABILITY';
  reason: string;
  verificationItem?: M2AllocationVerificationItem;
  selectedProviderId?: string;
}

export interface M2ModuleUpdateEvent {
  moduleId: string;
  previousVersion: string;
  newVersion: string;
  detectedAt: string;
  revalidatedAllocationsCount: number;
  staleAllocations: string[];
}
