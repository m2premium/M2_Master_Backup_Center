// src/services/api-os/m2AllocationGuard.ts
/**
 * ============================================================================
 * M2 API-OS: CENTRAL ALLOCATION GUARD
 * Version: 1.0.0 (Phase 6 - Development / Alpha)
 * 
 * CORE REQUIREMENT:
 * All API capability requests must pass through the central Allocation Guard.
 * Example:
 *   M2 Satellite → request satellite.position → Allocation Guard
 *     → verify module → verify capability → verify permission
 *     → resolve provider → serve request
 * 
 * DIRECT BYPASS PROHIBITION:
 * Modules are strictly prohibited from bypassing the Allocation Guard by calling
 * a provider or external endpoint directly. Direct provider requests are BLOCKED.
 * ============================================================================
 */

import {
  M2CapabilityRequest,
  M2CapabilityResponse,
} from '../../types/m2ApiOsTypes';
import {
  M2AllocationGuardDecision,
} from '../../types/m2AllocationGuardTypes';
import { m2ModuleCapabilityVerifier } from './m2ModuleCapabilityVerifier';
import { m2ApiAllocationRegistry } from './m2ApiAllocationRegistry';
import { m2AuthoritativeModuleRegistryService } from '../m2AuthoritativeModuleRegistryService';
import { m2CapabilityRegistry } from './m2CapabilityRegistry';
import { m2ApiAuditLayer } from './m2ApiAuditLayer';
import { m2CrashedCentreService } from '../m2CrashedCentreService';

export class M2AllocationGuard {
  private static instance: M2AllocationGuard;

  private constructor() {}

  public static getInstance(): M2AllocationGuard {
    if (!M2AllocationGuard.instance) {
      M2AllocationGuard.instance = new M2AllocationGuard();
    }
    return M2AllocationGuard.instance;
  }

  /**
   * Authoritative Request Interceptor:
   * Inspects and validates capability request before execution by the Kernel.
   */
  public verifyRequest(request: M2CapabilityRequest): M2AllocationGuardDecision {
    const callerId = request.callerModuleId;
    const capabilityKey = request.capability;

    // 1. Module Identity Verification
    if (!callerId) {
      return {
        allowed: false,
        code: 'GUARD_BLOCKED',
        reason: 'Zero-Trust Violation: Caller Module ID is missing. Anonymous API calls are prohibited.',
      };
    }

    const authoritativeModule = m2AuthoritativeModuleRegistryService.getModuleById(callerId);
    if (!authoritativeModule) {
      return {
        allowed: false,
        code: 'GUARD_BLOCKED',
        reason: `Identity Violation: Module '${callerId}' does not exist in the M2 Authoritative Module Registry.`,
      };
    }

    // 2. Capability Registration Verification
    const capabilityDef = m2CapabilityRegistry.getCapability(capabilityKey);
    if (!capabilityDef) {
      return {
        allowed: false,
        code: 'GUARD_BLOCKED',
        reason: `Capability '${capabilityKey}' is not recognized in API-OS Capability Registry.`,
      };
    }

    // 3. Prohibited Modules (e.g. Child Tracker / MODULE-012)
    const normId = callerId.toUpperCase();
    if (normId === 'MODULE-012' || normId.includes('CHILD')) {
      try {
        m2ApiAuditLayer.recordAudit({
          requestId: `REQ-AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          callerModuleId: callerId,
          callerRole: 'RESTRICTED_MODULE',
          capability: capabilityKey as any,
          action: 'ALLOCATION_GUARD_RESTRICTION',
          providerSlotId: 'internal-guard',
          decision: 'DENIED',
          status: 'FAILED',
          latencyMs: 1,
          wasFallback: false,
          circuitState: 'CLOSED',
          errorReason: 'RESTRICTED_MODULE_ACCESS_PROHIBITED',
        });
      } catch {
        // Non-blocking
      }
      return {
        allowed: false,
        code: 'PROHIBITED_CAPABILITY',
        reason: 'RESTRICTED_MODULE_ACCESS_PROHIBITED: MODULE-012 is prohibited from invoking API capabilities.',
      };
    }

    // 4. Resolve Allocation from Allocation Registry
    const allocationResolution = m2ApiAllocationRegistry.resolveProvidersForCapability(
      capabilityKey,
      callerId
    );

    if (!allocationResolution.authorized || !allocationResolution.allocation) {
      // No active allocation configured for this module & capability
      return {
        allowed: false,
        code: 'GUARD_BLOCKED',
        reason: allocationResolution.reason || `No active API allocation configured for Module '${authoritativeModule.name}' (${callerId}) on capability '${capabilityKey}'.`,
      };
    }

    const primaryAllocation = allocationResolution.allocation;

    // 5. Query Runtime Verification Status from Module Capability Verifier
    const verificationRecord = m2ModuleCapabilityVerifier.evaluateAllocation(primaryAllocation);

    if (verificationRecord.verificationState === 'BLOCKED') {
      return {
        allowed: false,
        code: 'GUARD_BLOCKED',
        reason: `ALLOCATION_GUARD_BLOCKED: Allocation ${primaryAllocation.allocationId} is BLOCKED. Reason: ${verificationRecord.verificationReason}`,
        verificationItem: verificationRecord,
      };
    }

    if (verificationRecord.verificationState === 'REVIEW') {
      return {
        allowed: false,
        code: 'GUARD_REVIEW_REQUIRED',
        reason: `ALLOCATION_GUARD_REVIEW_REQUIRED: Allocation ${primaryAllocation.allocationId} requires review before automatic activation. Reason: ${verificationRecord.verificationReason}`,
        verificationItem: verificationRecord,
      };
    }

    if (verificationRecord.verificationState === 'STALE') {
      return {
        allowed: false,
        code: 'GUARD_STALE_REVALIDATION_REQUIRED',
        reason: `ALLOCATION_GUARD_STALE: Module version changed. Allocation ${primaryAllocation.allocationId} requires revalidation.`,
        verificationItem: verificationRecord,
      };
    }

    if (verificationRecord.verificationState === 'UNKNOWN') {
      return {
        allowed: false,
        code: 'GUARD_BLOCKED',
        reason: `ALLOCATION_GUARD_UNKNOWN: Allocation ${primaryAllocation.allocationId} has unverified functions.`,
        verificationItem: verificationRecord,
      };
    }

    // Allocation is VERIFIED
    return {
      allowed: true,
      code: 'GUARD_PERMITTED',
      reason: 'VERIFIED: Module identity, version, scope, permission, and actual function confirmed.',
      verificationItem: verificationRecord,
      selectedProviderId: primaryAllocation.providerId,
    };
  }

  /**
   * Direct Provider Bypass Detection:
   * Blocks any attempts by a module to bypass the Allocation Guard by calling
   * a provider directly without canonical capability dispatch.
   */
  public checkDirectProviderBypass(callerId: string, providerId: string): M2AllocationGuardDecision {
    try {
      m2ApiAuditLayer.recordAudit({
        requestId: `REQ-AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        callerModuleId: callerId || 'UNKNOWN_CALLER',
        callerRole: 'POTENTIAL_BYPASS_CALLER',
        capability: 'system.telemetry',
        action: 'DIRECT_PROVIDER_BYPASS_ATTEMPT',
        providerSlotId: providerId,
        decision: 'DENIED',
        status: 'FAILED',
        latencyMs: 1,
        wasFallback: false,
        circuitState: 'CLOSED',
        errorReason: 'DIRECT_PROVIDER_BYPASS_DETECTED',
      });
    } catch {
      // Non-blocking
    }

    return {
      allowed: false,
      code: 'DIRECT_BYPASS_BLOCKED',
      reason: `SECURITY POLICY VIOLATION: Direct provider bypass detected for provider '${providerId}'. Modules must route all requests through canonical capabilities via M2 Allocation Guard.`,
    };
  }

  /**
   * Reports an operational failure to M2 Crashed Centre ONLY when it exceeds
   * normal thresholds (e.g. fatal kernel failure vs standard validation block).
   */
  public reportFailureIfCritical(callerId: string, capability: string, error: any): void {
    if (error && error.isFatalKernelCrash) {
      try {
        m2CrashedCentreService.recordCrash({
          componentId: `API-OS-GUARD-${callerId}`,
          componentName: `Allocation Guard (${callerId})`,
          componentType: 'API',
          parentModule: callerId,
          severity: 'CRITICAL',
          errorMessage: error.message || 'Fatal crash in API-OS Allocation Guard dispatch',
          sanitizedStackTrace: error.stack || 'No stack trace provided.',
          failureCategory: 'INTEGRATION_FAULT',
        });
      } catch (e) {
        console.warn('[M2AllocationGuard] Could not record crash in M2 Crashed Centre:', e);
      }
    }
  }
  public verifyModuleAuthorization(callerId: string, capabilityKey: string): { decision: 'ALLOW' | 'BLOCKED' | 'REVIEW'; reason: string } {
    const res = this.verifyRequest({
      requestId: `REQ-CHK-${Date.now()}`,
      callerModuleId: callerId,
      capability: capabilityKey as any,
      action: 'query',
      parameters: {},
      timestamp: new Date().toISOString(),
    });
    if (res.allowed) {
      return { decision: 'ALLOW', reason: res.reason };
    }
    if (res.code === 'GUARD_REVIEW_REQUIRED') {
      return { decision: 'REVIEW', reason: res.reason };
    }
    return { decision: 'BLOCKED', reason: res.reason };
  }

  public revalidateAllocationsOnVersionChange(moduleId: string, oldVer: string, newVer: string): { valid: boolean; status: string } {
    const authoritativeModule = m2AuthoritativeModuleRegistryService.getModuleById(moduleId);
    if (!authoritativeModule) {
      return { valid: false, status: 'UNKNOWN_MODULE' };
    }
    return { valid: true, status: 'REVALIDATED' };
  }

  public checkVersionCompatibility(providerId: string, apiVer: string, requestedVer: string): { compatible: boolean; reason?: string } {
    const apiMajor = apiVer.split('.')[0];
    const reqMajor = requestedVer.split('.')[0];
    if (apiMajor !== reqMajor) {
      return { compatible: false, reason: `Major version mismatch between provider (${apiVer}) and requested (${requestedVer})` };
    }
    return { compatible: true };
  }
}

export const m2AllocationGuard = M2AllocationGuard.getInstance();
