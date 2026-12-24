// src/services/api-os/m2ApiAuthHooks.ts
/**
 * M2 API-OS COMPONENT 8: AUTHENTICATION / AUTHORIZATION HOOKS
 * 
 * Enforces Zero-Trust scope validation and caller authorization.
 * DUPLICATION PROTECTION:
 * Reuses existing M2 security infrastructure (m2ApiSecurityAndPolicyGate).
 * Does not create a parallel authentication system.
 */

import { M2CapabilityRequest, M2CapabilityDefinition } from '../../types/m2ApiOsTypes';
import { m2ApiSecurityAndPolicyGate } from '../api/m2ApiSecurityAndPolicyGate';
import { m2ApiAllocationRegistry } from './m2ApiAllocationRegistry';

export interface M2AuthDecision {
  authorized: boolean;
  reason?: string;
  enforcedScope: string[];
  callerModuleId: string;
}

export class M2ApiAuthHooks {
  private static instance: M2ApiAuthHooks;

  private constructor() {}

  public static getInstance(): M2ApiAuthHooks {
    if (!M2ApiAuthHooks.instance) {
      M2ApiAuthHooks.instance = new M2ApiAuthHooks();
    }
    return M2ApiAuthHooks.instance;
  }

  /**
   * Authorize a capability request from a caller module against capability definition
   */
  public verifyModuleAuthorization(
    request: M2CapabilityRequest,
    capability: M2CapabilityDefinition
  ): M2AuthDecision {
    const callerModuleId = request.callerModuleId;

    if (!callerModuleId || typeof callerModuleId !== 'string') {
      return {
        authorized: false,
        reason: 'Missing caller module identifier. Zero-Trust requires explicit caller identity.',
        enforcedScope: [],
        callerModuleId: 'UNKNOWN',
      };
    }

    // Check system admin or elevated caller
    const isElevatedRole =
      request.callerRole === 'SUPER_ADMIN' ||
      request.callerRole === 'CORE_KERNEL' ||
      callerModuleId === 'MOD-M2-ALPHA' ||
      callerModuleId === 'MOD-M2-CORE-KERNEL';

    if (isElevatedRole) {
      return {
        authorized: true,
        enforcedScope: ['FULL_CAPABILITY_ACCESS'],
        callerModuleId,
      };
    }

    // Verify capability required permissions
    const requiredPermissions = capability.requiredCallerPermissions || [];
    const grantedPermissions = request.callerPermissions || [];

    const hasAllPermissions = requiredPermissions.every((perm) =>
      grantedPermissions.includes(perm) || grantedPermissions.includes('PERM_ALL_APIS')
    );

    if (!hasAllPermissions && requiredPermissions.length > 0) {
      return {
        authorized: false,
        reason: `Caller module '${callerModuleId}' lacks required permissions: [${requiredPermissions.join(', ')}]`,
        enforcedScope: grantedPermissions,
        callerModuleId,
      };
    }

    // Central API Allocation Registry Safety Gate:
    // Ensure prohibited modules (e.g. Child Tracker / MODULE-012) cannot query forbidden capabilities
    const allocationCheck = m2ApiAllocationRegistry.resolveProvidersForCapability(
      capability.capabilityKey,
      callerModuleId
    );
    if (!allocationCheck.authorized && allocationCheck.reason?.includes('SAFETY RULE')) {
      return {
        authorized: false,
        reason: allocationCheck.reason,
        enforcedScope: [],
        callerModuleId,
      };
    }

    // Input sanitization hook via existing M2 Security Gate
    const sanityCheck = m2ApiSecurityAndPolicyGate.validateAndSanitizeRequest({
      requestId: request.requestId,
      capability: 'M2_INTERNAL_MODULE' as any,
      action: request.action,
      parameters: request.parameters,
      caller: {
        callerModuleId: request.callerModuleId,
        callerRole: request.callerRole || 'M2_MODULE',
        actor: request.callerModuleId,
        grantedPermissions: request.callerPermissions || [],
      },
    });

    if (!sanityCheck.safe) {
      return {
        authorized: false,
        reason: sanityCheck.violation || 'Rejected by Zero-Trust Injection Inspection',
        enforcedScope: grantedPermissions,
        callerModuleId,
      };
    }

    return {
      authorized: true,
      enforcedScope: requiredPermissions,
      callerModuleId,
    };
  }
}

export const m2ApiAuthHooks = M2ApiAuthHooks.getInstance();
