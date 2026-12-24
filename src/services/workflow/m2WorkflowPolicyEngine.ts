// src/services/workflow/m2WorkflowPolicyEngine.ts
/**
 * M2 Workflow Authorization & Security Policy Engine
 * Enforces Zero-Trust Permission Check across multi-module workflow steps.
 * 
 * Rules:
 * 1. Never execute an unauthorized or undefined module action.
 * 2. Do not bypass existing module security or module-specific rules.
 * 3. Never allow direct database modification or internal code alterations.
 * 4. Verify requester role, tier, and explicit step permissions.
 */

import {
  WorkflowRequester,
  WorkflowStep,
  WorkflowValidationCheckResult,
} from '../../types/m2WorkflowEngineTypes';
import { m2AuthoritativeModuleRegistryService } from '../m2AuthoritativeModuleRegistryService';

export interface AuthorizationDecision {
  isAuthorized: boolean;
  reason?: string;
  violations: string[];
  securityScore: number;
}

// Banned actions and parameters that violate zero-trust boundaries
const PROHIBITED_ACTION_PATTERNS = [
  'DROP_DATABASE',
  'MODIFY_INTERNAL_CODE',
  'BYPASS_AUTH',
  'DUMP_PASSWORDS',
  'DIRECT_SQL_EXEC',
  'ROOT_SUDO_OVERRIDE',
  'DISABLE_ZERO_TRUST',
  'UNRESTRICTED_EVAL',
];

export class M2WorkflowPolicyEngine {
  /**
   * Authorize an entire workflow before planning and execution
   */
  public authorizeWorkflow(
    requester: WorkflowRequester,
    steps: WorkflowStep[]
  ): AuthorizationDecision {
    const violations: string[] = [];

    // 1. Verify Requester
    if (!requester || !requester.moduleId) {
      violations.push('INVALID_REQUESTER: Requester module identification is missing.');
    }

    const validRoles = ['SUPER_ADMIN', 'ARCHITECT', 'DEVELOPER', 'OPERATOR', 'SYSTEM_CORE'];
    if (!validRoles.includes(requester.role)) {
      violations.push(`UNAUTHORIZED_ROLE: Role '${requester.role}' is not permitted to dispatch workflows.`);
    }

    // 2. Validate all steps
    steps.forEach((step, idx) => {
      const stepDecision = this.authorizeStep(requester, step);
      if (!stepDecision.isAuthorized) {
        stepDecision.violations.forEach((v) => {
          violations.push(`Step #${idx + 1} (${step.name}): ${v}`);
        });
      }
    });

    const isAuthorized = violations.length === 0;
    return {
      isAuthorized,
      reason: isAuthorized ? 'All steps authorized under Zero-Trust policy' : 'Policy violations detected',
      violations,
      securityScore: isAuthorized ? 1.0 : Math.max(0, 1.0 - violations.length * 0.25),
    };
  }

  /**
   * Authorize a specific workflow step
   */
  public authorizeStep(
    requester: WorkflowRequester,
    step: WorkflowStep
  ): AuthorizationDecision {
    const violations: string[] = [];

    // 1. Check prohibited dangerous action keywords
    const upperAction = (step.action || '').toUpperCase();
    for (const pattern of PROHIBITED_ACTION_PATTERNS) {
      if (upperAction.includes(pattern)) {
        violations.push(`PROHIBITED_ACTION: Action '${step.action}' violates platform safety boundaries (${pattern}).`);
      }
    }

    // 2. Check input payload for dangerous script/code injection or SQL drops
    if (step.input) {
      const inputStr = JSON.stringify(step.input).toUpperCase();
      if (inputStr.includes('DROP TABLE') || inputStr.includes('ALTER TABLE') || inputStr.includes('DELETE FROM USERS')) {
        violations.push('PROHIBITED_PAYLOAD: Direct database manipulation attempted via step input.');
      }
    }

    // 3. Resolve Target Module in Authoritative Registry
    const targetMod = m2AuthoritativeModuleRegistryService.getModuleById(step.targetModuleId);
    if (!targetMod) {
      // Check if it's a known internal system engine
      const isKnownSystemTarget = [
        'MOD-BROWSER',
        'MOD-M2-NIE',
        'MOD-CRASHED-CENTRE',
        'MODULE-001',
        'MOD-M2-CYBER',
        'MOD-M2-MEDIA',
        'MOD-OFFLINE-SYNC',
        'MOD-M2-ALPHA',
        'MOD-M2-NOTE',
        'MODULE-012',
        'MOD-DASH',
      ].includes(step.targetModuleId);

      if (!isKnownSystemTarget) {
        violations.push(`UNKNOWN_TARGET_MODULE: Target module '${step.targetModuleId}' is not registered in the authoritative registry.`);
      }
    } else {
      // 4. Check if target module is FROZEN or DEPRECATED
      if (targetMod.status === 'FROZEN') {
        violations.push(`MODULE_FROZEN: Target module '${targetMod.name}' (${targetMod.id}) is frozen and cannot accept workflow actions.`);
      }

      // 5. Check role tier requirement
      const requiredRole = targetMod.permissions?.requiredRole || 'OPERATOR';
      if (requester.role === 'OPERATOR' && requiredRole === 'SUPER_ADMIN') {
        violations.push(`INSUFFICIENT_PRIVILEGES: Requester role '${requester.role}' cannot invoke module '${targetMod.id}' which requires '${requiredRole}'.`);
      }
    }

    // 6. Check required permission
    if (!step.requiredPermission || step.requiredPermission.trim() === '') {
      violations.push(`MISSING_PERMISSION_DECLARATION: Step '${step.name}' does not declare required permission.`);
    }

    const isAuthorized = violations.length === 0;
    return {
      isAuthorized,
      reason: isAuthorized ? 'Step authorized' : violations.join('; '),
      violations,
      securityScore: isAuthorized ? 1.0 : Math.max(0, 1.0 - violations.length * 0.2),
    };
  }

  /**
   * Validate step structural soundness
   */
  public validateStepContract(step: WorkflowStep): WorkflowValidationCheckResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!step.stepId) errors.push('Missing stepId');
    if (!step.name) errors.push('Missing step name');
    if (!step.targetModuleId) errors.push('Missing targetModuleId');
    if (!step.action) errors.push('Missing action');
    if (!step.requiredPermission) errors.push('Missing requiredPermission');
    if (!step.failureBehavior) errors.push('Missing failureBehavior');
    if (typeof step.timeoutMs !== 'number' || step.timeoutMs <= 0) {
      warnings.push('Timeout not set or invalid; defaulting to 15000ms');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
}

export const m2WorkflowPolicyEngine = new M2WorkflowPolicyEngine();
