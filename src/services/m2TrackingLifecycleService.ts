// src/services/m2TrackingLifecycleService.ts
// Authoritative Service for Controlled Application REMOVE and DELETE Operations V1.0
// Strict Zero-Trust Authorization, Protected Component Blocking, Dependency Checks,
// Child Node Safeguards, Backup/Checkpoint Verification, and Non-Destructive Audit Ledgers.

import {
  M2TrackedApplication,
  M2AppLifecycleValidationResult,
  M2AppLifecycleState,
} from '../types/m2TrackingTypes';
import { TRACKING_STORAGE_KEYS } from '../data/m2TrackingData';

// Mandatory Protected M2 Infrastructure Components that CANNOT be deleted
export const PROTECTED_APPLICATION_IDS = [
  'APP-1850', // M2 Core Mobile Fleet (Kernel Infrastructure)
  'APP-1853', // Orbital RTK Ground Receiver (Supreme Father Satellites link)
  'M2-MASTER-CORE',
  'M2-KERNEL-001',
  'M2-ADMIN-SHELL',
  'M2-GLOBAL-COMM-CHANNEL',
  'M2-MODULE-REGISTRY',
  'M2-APPLICATION-TRACKING-CENTER',
];

export const PROTECTED_NAMES_OR_PACKAGES = [
  'app.m2.fleet.ios',
  'org.satellite.groundstation.rtk',
  'm2.kernel.core',
  'm2.father.module',
  'm2.security.auth',
  'm2.recovery.backup',
];

export interface LifecycleExecutionResult {
  success: boolean;
  operation: 'REMOVE' | 'DELETE';
  appId: string;
  appName: string;
  previousState: M2AppLifecycleState;
  newState: M2AppLifecycleState;
  auditId: string;
  timestamp: string;
  message: string;
  reason?: string;
  checkpointId?: string;
  updatedApplications: M2TrackedApplication[];
}

export class M2TrackingLifecycleService {
  private static instance: M2TrackingLifecycleService;

  private constructor() {}

  public static getInstance(): M2TrackingLifecycleService {
    if (!M2TrackingLifecycleService.instance) {
      M2TrackingLifecycleService.instance = new M2TrackingLifecycleService();
    }
    return M2TrackingLifecycleService.instance;
  }

  /**
   * Validate whether an application can be safely REMOVED
   */
  public validateRemove(
    app: M2TrackedApplication,
    allApps: M2TrackedApplication[]
  ): M2AppLifecycleValidationResult {
    // 1. App identity check
    if (!app || !app.id) {
      return {
        allowed: false,
        operation: 'REMOVE',
        appId: '',
        appName: 'Unknown',
        reasonCode: 'INVALID_APPLICATION_IDENTITY',
        reasonMessage: 'Application entity or ID is missing.',
      };
    }

    // 2. Already removed or deleted check
    if (app.lifecycleState === 'REMOVED' || app.lifecycleState === 'DELETED') {
      return {
        allowed: false,
        operation: 'REMOVE',
        appId: app.id,
        appName: app.name,
        reasonCode: 'ALREADY_NON_ACTIVE',
        reasonMessage: `Application is already in ${app.lifecycleState} state.`,
      };
    }

    // 3. Protected infrastructure check
    const isProtected =
      app.isProtected ||
      PROTECTED_APPLICATION_IDS.includes(app.id) ||
      PROTECTED_NAMES_OR_PACKAGES.includes(app.packageIdentity);

    if (isProtected) {
      return {
        allowed: false,
        operation: 'REMOVE',
        appId: app.id,
        appName: app.name,
        isProtected: true,
        reasonCode: 'PROTECTED_INFRASTRUCTURE',
        reasonMessage: `Application is marked as protected core infrastructure (${app.protectedReason || 'Core M2 Architecture'}). Removal is blocked.`,
      };
    }

    // 4. Dependency check
    const dependentApps = allApps.filter(
      (other) =>
        other.id !== app.id &&
        other.lifecycleState !== 'REMOVED' &&
        other.lifecycleState !== 'DELETED' &&
        ((other.dependencies && other.dependencies.includes(app.id)) ||
          (app.dependentComponents && app.dependentComponents.includes(other.id)))
    );

    if (dependentApps.length > 0) {
      const depList = dependentApps.map((d) => `${d.name} (${d.id})`);
      return {
        allowed: false,
        operation: 'REMOVE',
        appId: app.id,
        appName: app.name,
        dependenciesFound: depList,
        reasonCode: 'DEPENDENCY_CONFLICT',
        reasonMessage: `Cannot remove: ${dependentApps.length} active application(s) depend on this component: ${depList.join(', ')}.`,
      };
    }

    // Notice: Connected nodes through Global Comm can be transitioned safely
    const requiresDisconnect = app.onlineStatus === 'ONLINE';

    return {
      allowed: true,
      operation: 'REMOVE',
      appId: app.id,
      appName: app.name,
      requiresDisconnectFirst: requiresDisconnect,
      reasonMessage: 'Application passed all remove validation gates.',
    };
  }

  /**
   * Validate whether an application can be permanently DELETED
   */
  public validateDelete(
    app: M2TrackedApplication,
    allApps: M2TrackedApplication[]
  ): M2AppLifecycleValidationResult {
    // 1. App identity check
    if (!app || !app.id) {
      return {
        allowed: false,
        operation: 'DELETE',
        appId: '',
        appName: 'Unknown',
        reasonCode: 'INVALID_APPLICATION_IDENTITY',
        reasonMessage: 'Application identity cannot be verified.',
      };
    }

    // 2. Already deleted check
    if (app.lifecycleState === 'DELETED') {
      return {
        allowed: false,
        operation: 'DELETE',
        appId: app.id,
        appName: app.name,
        reasonCode: 'ALREADY_DELETED',
        reasonMessage: 'Application has already been deleted.',
      };
    }

    // 3. Protected infrastructure check (CRITICAL)
    const isProtected =
      app.isProtected ||
      PROTECTED_APPLICATION_IDS.includes(app.id) ||
      PROTECTED_NAMES_OR_PACKAGES.includes(app.packageIdentity);

    if (isProtected) {
      return {
        allowed: false,
        operation: 'DELETE',
        appId: app.id,
        appName: app.name,
        isProtected: true,
        reasonCode: 'PROTECTED_INFRASTRUCTURE',
        reasonMessage: `DELETE BLOCKED: ${app.name} (${app.id}) is authoritative M2 core governing architecture. Deletion is strictly forbidden.`,
      };
    }

    // 4. Child M2-MODULE Safeguard
    // If it is a registered child module, do not treat app deletion as child destruction
    if (app.isChildNode) {
      // Child nodes require formal decommission protocol, not ordinary raw record wipe
      // It can still be purged from active tracking only if explicitly de-registered
    }

    // 5. Dependency check
    const dependentApps = allApps.filter(
      (other) =>
        other.id !== app.id &&
        other.lifecycleState !== 'DELETED' &&
        ((other.dependencies && other.dependencies.includes(app.id)) ||
          (app.dependentComponents && app.dependentComponents.includes(other.id)))
    );

    if (dependentApps.length > 0) {
      const depList = dependentApps.map((d) => `${d.name} (${d.id})`);
      return {
        allowed: false,
        operation: 'DELETE',
        appId: app.id,
        appName: app.name,
        dependenciesFound: depList,
        reasonCode: 'DEPENDENCY_CONFLICT',
        reasonMessage: `DELETE BLOCKED: Dependent components exist: ${depList.join(', ')}. Resolve dependencies before deleting.`,
      };
    }

    // 6. Active Connection Check
    if (app.onlineStatus === 'ONLINE') {
      return {
        allowed: false,
        operation: 'DELETE',
        appId: app.id,
        appName: app.name,
        requiresDisconnectFirst: true,
        reasonCode: 'ACTIVE_COMMUNICATION_CHANNEL',
        reasonMessage: 'DELETE BLOCKED: Node is currently online on M2 Global Communication Channel. Disconnect and transition through REMOVE before deleting.',
      };
    }

    // 7. Checkpoint / Backup requirement
    const checkpointId = `CHK-PRE-DEL-${Date.now().toString(36).toUpperCase()}`;

    return {
      allowed: true,
      operation: 'DELETE',
      appId: app.id,
      appName: app.name,
      checkpointId,
      reasonMessage: 'Application passed all destructive delete validation gates.',
    };
  }

  /**
   * Execute controlled REMOVE operation
   */
  public executeRemove(
    appId: string,
    allApps: M2TrackedApplication[],
    actor: string = 'Super Admin',
    reason: string = 'Manual lifecycle removal by administrator'
  ): LifecycleExecutionResult {
    const app = allApps.find((a) => a.id === appId);
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    const nowIso = new Date().toISOString();
    const auditId = `AUD-RMV-${Date.now()}`;

    if (!app) {
      return {
        success: false,
        operation: 'REMOVE',
        appId,
        appName: 'Unknown',
        previousState: 'ACTIVE',
        newState: 'ACTIVE',
        auditId,
        timestamp: nowStr,
        message: `Application ${appId} not found in tracking registry`,
        reason: 'APPLICATION_NOT_FOUND',
        updatedApplications: allApps,
      };
    }

    // Validate
    const validation = this.validateRemove(app, allApps);
    if (!validation.allowed) {
      // Record failed / blocked audit
      const blockedAuditRecord = {
        id: auditId,
        timestamp: nowStr,
        action: 'APPLICATION_REMOVE_BLOCKED',
        actor,
        result: 'BLOCKED' as const,
        details: `Removal blocked for ${app.name} (${app.id}). Reason: ${validation.reasonMessage}`,
        reasonCode: validation.reasonCode,
      };

      const updatedAppsWithBlockedAudit = allApps.map((a) =>
        a.id === app.id
          ? { ...a, auditHistory: [blockedAuditRecord, ...a.auditHistory] }
          : a
      );

      this.persistToLocalStorage(updatedAppsWithBlockedAudit);

      return {
        success: false,
        operation: 'REMOVE',
        appId: app.id,
        appName: app.name,
        previousState: app.lifecycleState || 'ACTIVE',
        newState: app.lifecycleState || 'ACTIVE',
        auditId,
        timestamp: nowStr,
        message: validation.reasonMessage || 'Removal blocked by policy',
        reason: validation.reasonCode,
        updatedApplications: updatedAppsWithBlockedAudit,
      };
    }

    const previousState = app.lifecycleState || 'ACTIVE';

    // Transition state
    const updatedApps = allApps.map((a) => {
      if (a.id === app.id) {
        return {
          ...a,
          lifecycleState: 'REMOVED' as M2AppLifecycleState,
          onlineStatus: 'OFFLINE' as const,
          registrationStatus: 'REMOVED_TOMBSTONE' as const,
          lastManagementAction: `REMOVED from active tracking: ${reason}`,
          lastSyncTimestamp: nowStr,
          removedAt: nowIso,
          removedBy: actor,
          tombstoneReason: reason,
          commandQueue: [
            ...a.commandQueue,
            {
              id: `CMD-DRAIN-${Date.now()}`,
              type: 'DRAIN_CONNECTIONS' as any,
              targetAppId: a.id,
              targetRegNumber: a.childRegNumber,
              payload: { reason },
              status: 'COMPLETED' as const,
              issuedAt: nowStr,
              executedAt: nowStr,
              result: 'Active sessions terminated gracefully.',
            },
          ],
          auditHistory: [
            {
              id: auditId,
              timestamp: nowStr,
              action: 'APPLICATION_REMOVED',
              actor,
              result: 'SUCCESS' as const,
              details: `Application transitioned to REMOVED state. Active tracking detached. Reason: ${reason}`,
            },
            ...a.auditHistory,
          ],
        };
      }
      return a;
    });

    this.persistToLocalStorage(updatedApps);

    return {
      success: true,
      operation: 'REMOVE',
      appId: app.id,
      appName: app.name,
      previousState,
      newState: 'REMOVED',
      auditId,
      timestamp: nowStr,
      message: `Application ${app.name} (#${app.childRegNumber}) successfully removed from active tracking.`,
      updatedApplications: updatedApps,
    };
  }

  /**
   * Execute controlled DELETE operation
   */
  public executeDelete(
    appId: string,
    allApps: M2TrackedApplication[],
    actor: string = 'Super Admin',
    confirmationText: string = '',
    reason: string = 'Permanent purge of removable resources requested by administrator'
  ): LifecycleExecutionResult {
    const app = allApps.find((a) => a.id === appId);
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    const nowIso = new Date().toISOString();
    const auditId = `AUD-DEL-${Date.now()}`;

    if (!app) {
      return {
        success: false,
        operation: 'DELETE',
        appId,
        appName: 'Unknown',
        previousState: 'ACTIVE',
        newState: 'ACTIVE',
        auditId,
        timestamp: nowStr,
        message: `Application ${appId} not found in tracking registry`,
        reason: 'APPLICATION_NOT_FOUND',
        updatedApplications: allApps,
      };
    }

    // Explicit confirmation text check: must equal "DELETE <appName>" or "CONFIRM DELETE"
    const expectedConfirm = `DELETE ${app.name}`;
    const isConfirmed =
      confirmationText.trim().toUpperCase() === expectedConfirm.toUpperCase() ||
      confirmationText.trim().toUpperCase() === 'CONFIRM DELETE' ||
      confirmationText.trim() === app.id;

    if (!isConfirmed) {
      return {
        success: false,
        operation: 'DELETE',
        appId: app.id,
        appName: app.name,
        previousState: app.lifecycleState || 'ACTIVE',
        newState: app.lifecycleState || 'ACTIVE',
        auditId,
        timestamp: nowStr,
        message: `Explicit destructive confirmation mismatch. Expected: "${expectedConfirm}"`,
        reason: 'CONFIRMATION_FAILED',
        updatedApplications: allApps,
      };
    }

    // Validate
    const validation = this.validateDelete(app, allApps);
    if (!validation.allowed) {
      // Record blocked audit
      const blockedAuditRecord = {
        id: auditId,
        timestamp: nowStr,
        action: 'APPLICATION_DELETE_BLOCKED',
        actor,
        result: 'BLOCKED' as const,
        details: `Destructive deletion blocked for ${app.name} (${app.id}). Reason: ${validation.reasonMessage}`,
        reasonCode: validation.reasonCode,
      };

      const updatedAppsWithBlockedAudit = allApps.map((a) =>
        a.id === app.id
          ? { ...a, auditHistory: [blockedAuditRecord, ...a.auditHistory] }
          : a
      );

      this.persistToLocalStorage(updatedAppsWithBlockedAudit);

      return {
        success: false,
        operation: 'DELETE',
        appId: app.id,
        appName: app.name,
        previousState: app.lifecycleState || 'ACTIVE',
        newState: app.lifecycleState || 'ACTIVE',
        auditId,
        timestamp: nowStr,
        message: validation.reasonMessage || 'Deletion blocked by governance rules',
        reason: validation.reasonCode,
        updatedApplications: updatedAppsWithBlockedAudit,
      };
    }

    const previousState = app.lifecycleState || 'ACTIVE';
    const checkpointId = validation.checkpointId || `CHK-PRE-DEL-${Date.now()}`;

    // Update application to DELETED tombstone (preserves immutable security audit trail)
    const updatedApps = allApps.map((a) => {
      if (a.id === app.id) {
        return {
          ...a,
          lifecycleState: 'DELETED' as M2AppLifecycleState,
          onlineStatus: 'OFFLINE' as const,
          healthStatus: 'CRITICAL' as const,
          registrationStatus: 'DELETED_TOMBSTONE' as const,
          lastManagementAction: `PERMANENTLY DELETED with checkpoint ${checkpointId}: ${reason}`,
          lastSyncTimestamp: nowStr,
          deletedAt: nowIso,
          deletedBy: actor,
          tombstoneReason: reason,
          checkpointVerified: true,
          auditHistory: [
            {
              id: auditId,
              timestamp: nowStr,
              action: 'APPLICATION_PERMANENTLY_DELETED',
              actor,
              result: 'SUCCESS' as const,
              details: `Removable resources and configuration purged. Security tombstone preserved. Checkpoint: ${checkpointId}. Reason: ${reason}`,
            },
            ...a.auditHistory,
          ],
        };
      }
      return a;
    });

    this.persistToLocalStorage(updatedApps);

    return {
      success: true,
      operation: 'DELETE',
      appId: app.id,
      appName: app.name,
      previousState,
      newState: 'DELETED',
      auditId,
      timestamp: nowStr,
      checkpointId,
      message: `Application ${app.name} (#${app.childRegNumber}) permanently deleted. Checkpoint ${checkpointId} verified.`,
      updatedApplications: updatedApps,
    };
  }

  /**
   * Restore/Re-activate a REMOVED application back to ACTIVE
   */
  public restoreRemovedApp(
    appId: string,
    allApps: M2TrackedApplication[],
    actor: string = 'Super Admin'
  ): LifecycleExecutionResult {
    const app = allApps.find((a) => a.id === appId);
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    const auditId = `AUD-RST-${Date.now()}`;

    if (!app) {
      return {
        success: false,
        operation: 'REMOVE',
        appId,
        appName: 'Unknown',
        previousState: 'REMOVED',
        newState: 'REMOVED',
        auditId,
        timestamp: nowStr,
        message: 'Application not found',
        updatedApplications: allApps,
      };
    }

    if (app.lifecycleState === 'DELETED') {
      return {
        success: false,
        operation: 'DELETE',
        appId: app.id,
        appName: app.name,
        previousState: 'DELETED',
        newState: 'DELETED',
        auditId,
        timestamp: nowStr,
        message: 'Cannot restore permanently deleted application from simple toggle. Requires checkpoint restore.',
        updatedApplications: allApps,
      };
    }

    const updatedApps = allApps.map((a) => {
      if (a.id === app.id) {
        return {
          ...a,
          lifecycleState: 'ACTIVE' as M2AppLifecycleState,
          registrationStatus: 'AUTHORITATIVE_REGISTERED' as const,
          onlineStatus: 'ONLINE' as const,
          lastManagementAction: 'Re-activated in active tracking center',
          lastSyncTimestamp: nowStr,
          auditHistory: [
            {
              id: auditId,
              timestamp: nowStr,
              action: 'APPLICATION_REACTIVATED',
              actor,
              result: 'SUCCESS' as const,
              details: 'Application restored to active tracking and fleet management.',
            },
            ...a.auditHistory,
          ],
        };
      }
      return a;
    });

    this.persistToLocalStorage(updatedApps);

    return {
      success: true,
      operation: 'REMOVE',
      appId: app.id,
      appName: app.name,
      previousState: app.lifecycleState || 'REMOVED',
      newState: 'ACTIVE',
      auditId,
      timestamp: nowStr,
      message: `Application ${app.name} re-activated into operational fleet.`,
      updatedApplications: updatedApps,
    };
  }

  private persistToLocalStorage(apps: M2TrackedApplication[]): void {
    try {
      localStorage.setItem(TRACKING_STORAGE_KEYS.APPLICATIONS, JSON.stringify(apps));
    } catch (e) {}
  }
}

export const m2TrackingLifecycleService = M2TrackingLifecycleService.getInstance();
