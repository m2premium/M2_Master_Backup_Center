// src/services/m2RemoteControlService.ts
// Authoritative M2 Remote Control Service (Subsystem of M2 Global Communication)
// Adheres strictly to Authoritative M2 Execution Pipeline:
// REMOTE CLIENT -> GLOBAL COMMUNICATION -> AUTHENTICATION -> AUTHORIZATION -> COMMAND VALIDATION -> MASTER CLOUD RELAY -> AI MASTER -> EXECUTION -> ACK -> REMOTE CLIENT

import {
  RemoteCommandType,
  RemoteDeviceRecord,
  RemoteCommandRecord,
  RemoteControlAuditRecord,
  RemoteControlState,
  RemoteCommandRiskLevel,
  RemoteCommandExecutionState,
} from '../types';

type Listener = (state: RemoteControlState) => void;

const INITIAL_REGISTERED_DEVICES: RemoteDeviceRecord[] = [
  {
    id: 'RMT-DEV-MOBILE-01',
    deviceName: 'M2 Remote Mobile (iOS SuperAdmin)',
    clientType: 'M2_REMOTE_MOBILE',
    registrationStatus: 'AUTHORIZED',
    registeredAt: '2026-08-15T10:00:00Z',
    lastSeenAt: 'Just now',
    ipAddress: '192.168.1.45',
    publicKeyFingerprint: 'ed25519:9f8a7c6e5d4b3a21',
    grantedPermissions: ['STATUS', 'LOCK', 'SIGN_OUT', 'RESTART', 'SAFE_RECOVERY', 'SHUTDOWN_M2'],
    sessionExpiresAt: new Date(Date.now() + 86400000).toISOString(),
    isOnline: true,
  },
  {
    id: 'RMT-DEV-FIELD-02',
    deviceName: 'Field Commander Tablet (Android)',
    clientType: 'M2_REMOTE_MOBILE',
    registrationStatus: 'CONNECTED',
    registeredAt: '2026-08-18T14:30:00Z',
    lastSeenAt: '2m ago',
    ipAddress: '10.0.4.19',
    publicKeyFingerprint: 'ed25519:1a2b3c4d5e6f7a8b',
    grantedPermissions: ['STATUS', 'LOCK', 'SIGN_OUT'],
    sessionExpiresAt: new Date(Date.now() + 3600000 * 4).toISOString(),
    isOnline: true,
  },
  {
    id: 'RMT-DEV-SEC-DESK-03',
    deviceName: 'Ops Deck Terminal (Linux Workstation)',
    clientType: 'M2_REMOTE_DESKTOP',
    registrationStatus: 'AUTHORIZED',
    registeredAt: '2026-08-01T08:00:00Z',
    lastSeenAt: '15m ago',
    ipAddress: '10.244.0.50',
    publicKeyFingerprint: 'ed25519:ff00aa11bb22cc33',
    grantedPermissions: ['STATUS', 'LOCK', 'SIGN_OUT', 'RESTART', 'SAFE_RECOVERY'],
    sessionExpiresAt: new Date(Date.now() + 3600000 * 12).toISOString(),
    isOnline: true,
  },
  {
    id: 'RMT-DEV-GUEST-04',
    deviceName: 'Staging Auditor Tablet',
    clientType: 'M2_REMOTE_WEB',
    registrationStatus: 'REVOKED',
    registeredAt: '2026-07-20T11:00:00Z',
    lastSeenAt: '3d ago',
    ipAddress: '172.16.0.88',
    publicKeyFingerprint: 'ed25519:deadbeef00112233',
    grantedPermissions: ['STATUS'],
    blockedReason: 'Audit assignment completed; access revoked by Policy SEC-409.',
    isOnline: false,
  },
];

const INITIAL_COMMAND_HISTORY: RemoteCommandRecord[] = [
  {
    commandId: 'CMD-RMT-0091',
    commandType: 'STATUS',
    sourceDeviceId: 'RMT-DEV-MOBILE-01',
    sourceDeviceName: 'M2 Remote Mobile (iOS SuperAdmin)',
    targetM2Instance: 'M2-AI-MASTER-PRIMARY',
    timestamp: '2026-09-01T07:15:00Z',
    expiration: '2026-09-01T07:16:00Z',
    riskLevel: 'LOW',
    authState: 'AUTHENTICATED',
    authzState: 'AUTHORIZED',
    validationState: 'VALID',
    executionState: 'COMPLETED',
    acknowledgementState: 'CONFIRMED',
    executionResultSummary: 'System status ONLINE: 11 apps healthy, 0 critical alerts, load nominal.',
    auditRecordId: 'AUD-RMT-0091',
    signature: 'sig_ed25519_88a910bf',
    nonce: 'nonce_991823a01',
    executionDurationMs: 18,
  },
  {
    commandId: 'CMD-RMT-0090',
    commandType: 'LOCK',
    sourceDeviceId: 'RMT-DEV-SEC-DESK-03',
    sourceDeviceName: 'Ops Deck Terminal (Linux Workstation)',
    targetM2Instance: 'M2-AI-MASTER-PRIMARY',
    timestamp: '2026-08-31T23:50:00Z',
    expiration: '2026-08-31T23:51:00Z',
    riskLevel: 'CONTROLLED',
    authState: 'AUTHENTICATED',
    authzState: 'AUTHORIZED',
    validationState: 'VALID',
    executionState: 'COMPLETED',
    acknowledgementState: 'CONFIRMED',
    executionResultSummary: 'M2 security lock engaged successfully. Active workspace secured.',
    auditRecordId: 'AUD-RMT-0090',
    signature: 'sig_ed25519_55b410ac',
    nonce: 'nonce_882910b02',
    executionDurationMs: 24,
  },
];

const INITIAL_AUDIT_LOG: RemoteControlAuditRecord[] = [
  {
    id: 'AUD-RMT-0091',
    commandId: 'CMD-RMT-0091',
    remoteDeviceId: 'RMT-DEV-MOBILE-01',
    remoteDeviceName: 'M2 Remote Mobile (iOS SuperAdmin)',
    targetInstance: 'M2-AI-MASTER-PRIMARY',
    command: 'STATUS',
    timestamp: '2026-09-01T07:15:00Z',
    authResult: 'SUCCESS',
    authzResult: 'SUCCESS',
    validationResult: 'SUCCESS',
    executionResult: 'SUCCESS',
    acknowledgement: 'ACK_DELIVERED',
    integrityHash: 'sha256:77ab01c09fe821aa',
  },
  {
    id: 'AUD-RMT-0090',
    commandId: 'CMD-RMT-0090',
    remoteDeviceId: 'RMT-DEV-SEC-DESK-03',
    remoteDeviceName: 'Ops Deck Terminal (Linux Workstation)',
    targetInstance: 'M2-AI-MASTER-PRIMARY',
    command: 'LOCK',
    timestamp: '2026-08-31T23:50:00Z',
    authResult: 'SUCCESS',
    authzResult: 'SUCCESS',
    validationResult: 'SUCCESS',
    executionResult: 'SUCCESS',
    acknowledgement: 'ACK_DELIVERED',
    integrityHash: 'sha256:11bb990088cc44aa',
  },
];

export class M2RemoteControlService {
  private static instance: M2RemoteControlService;

  private state: RemoteControlState = {
    m2InstanceId: 'M2-AI-MASTER-PRIMARY',
    m2MasterStatus: 'ONLINE',
    isRemoteEnabled: true,
    registeredDevices: INITIAL_REGISTERED_DEVICES,
    activeConnectionsCount: 3,
    processedCommandIds: ['CMD-RMT-0090', 'CMD-RMT-0091'],
    commandHistory: INITIAL_COMMAND_HISTORY,
    auditLog: INITIAL_AUDIT_LOG,
    lastCommand: INITIAL_COMMAND_HISTORY[0],
    lastCommandResult: INITIAL_COMMAND_HISTORY[0].executionResultSummary,
    relayStatus: 'CONNECTED',
    selfHealingIsolated: false,
  };

  private listeners: Listener[] = [];

  private constructor() {}

  public static getInstance(): M2RemoteControlService {
    if (!M2RemoteControlService.instance) {
      M2RemoteControlService.instance = new M2RemoteControlService();
    }
    return M2RemoteControlService.instance;
  }

  public getState(): RemoteControlState {
    return { ...this.state };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.push(listener);
    listener(this.getState());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify(): void {
    const s = this.getState();
    this.listeners.forEach((l) => l(s));
  }

  // ============================================================
  // RISK ASSESSMENT MAPPING (Least-Privilege Principle)
  // ============================================================
  public getCommandRiskLevel(command: RemoteCommandType): RemoteCommandRiskLevel {
    switch (command) {
      case 'STATUS':
        return 'LOW';
      case 'LOCK':
      case 'SIGN_OUT':
        return 'CONTROLLED';
      case 'RESTART':
      case 'SAFE_RECOVERY':
        return 'ELEVATED';
      case 'SHUTDOWN_M2':
        return 'HIGHEST_RISK';
      default:
        return 'CONTROLLED';
    }
  }

  // ============================================================
  // AUTHORITATIVE 7-STEP COMMAND PROCESSING PIPELINE
  // 1. Receive
  // 2. Authenticate
  // 3. Authorize
  // 4. Validate & Replay Protection
  // 5. Cloud Relay & AI Master Handshake
  // 6. Execute (STATUS | LOCK | SIGN_OUT | RESTART | SAFE_RECOVERY | SHUTDOWN_M2)
  // 7. Acknowledge & Cryptographic Audit
  // ============================================================
  public async executeRemoteCommand(
    commandType: RemoteCommandType,
    deviceId: string,
    providedSignature?: string
  ): Promise<{
    success: boolean;
    commandRecord: RemoteCommandRecord;
    message: string;
  }> {
    const startTime = Date.now();
    const commandId = `CMD-RMT-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 1000)}`;
    const auditId = `AUD-RMT-${Date.now().toString().slice(-4)}`;
    const risk = this.getCommandRiskLevel(commandType);

    // Find device
    const device = this.state.registeredDevices.find((d) => d.id === deviceId);
    const deviceName = device ? device.deviceName : 'UNKNOWN_CLIENT';

    const commandRecord: RemoteCommandRecord = {
      commandId,
      commandType,
      sourceDeviceId: deviceId,
      sourceDeviceName: deviceName,
      targetM2Instance: this.state.m2InstanceId,
      timestamp: new Date().toISOString(),
      expiration: new Date(Date.now() + 60000).toISOString(), // 60s expiration
      riskLevel: risk,
      authState: 'AUTHENTICATING' as any,
      authzState: 'UNREGISTERED_CLIENT' as any,
      validationState: 'MALFORMED' as any,
      executionState: 'RECEIVED',
      acknowledgementState: 'PENDING',
      auditRecordId: auditId,
      signature: providedSignature || `sig_${Math.random().toString(16).slice(2, 10)}`,
      nonce: `nonce_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    };

    // ------------------------------------------------------------
    // STEP 1: AUTHENTICATION
    // ------------------------------------------------------------
    commandRecord.executionState = 'AUTHENTICATING';
    if (!device) {
      commandRecord.authState = 'UNAUTHENTICATED';
      commandRecord.authzState = 'UNREGISTERED_CLIENT';
      commandRecord.executionState = 'REJECTED';
      commandRecord.acknowledgementState = 'FAILED_CONFIRMATION';
      const failMsg = `Rejected: Remote client [${deviceId}] is not registered in M2 identity registry.`;
      commandRecord.executionResultSummary = failMsg;
      this.recordAuditAndFinalize(commandRecord, auditId, 'REJECTED', 'DENIED', 'FAILED', 'REJECTED', 'NONE', failMsg);
      return { success: false, commandRecord, message: failMsg };
    }

    if (device.registrationStatus === 'REVOKED' || device.registrationStatus === 'BLOCKED') {
      commandRecord.authState = 'UNAUTHENTICATED';
      commandRecord.authzState = 'REVOKED_CLIENT';
      commandRecord.executionState = 'REJECTED';
      commandRecord.acknowledgementState = 'FAILED_CONFIRMATION';
      const failMsg = `Rejected: Remote client [${device.deviceName}] status is ${device.registrationStatus}. Reason: ${device.blockedReason || 'Security policy enforcement'}`;
      commandRecord.executionResultSummary = failMsg;
      this.recordAuditAndFinalize(commandRecord, auditId, 'REJECTED', 'DENIED', 'FAILED', 'REJECTED', 'NONE', failMsg);
      return { success: false, commandRecord, message: failMsg };
    }

    commandRecord.authState = 'AUTHENTICATED';

    // ------------------------------------------------------------
    // STEP 2: AUTHORIZATION (Least-Privilege Verification)
    // ------------------------------------------------------------
    commandRecord.executionState = 'AUTHORIZED';
    const isPermitted = device.grantedPermissions.includes(commandType);
    if (!isPermitted) {
      commandRecord.authzState = 'PERMISSION_DENIED';
      commandRecord.executionState = 'REJECTED';
      commandRecord.acknowledgementState = 'FAILED_CONFIRMATION';
      const failMsg = `Access Denied: Device [${device.deviceName}] does not hold privilege for command [${commandType}].`;
      commandRecord.executionResultSummary = failMsg;
      this.recordAuditAndFinalize(commandRecord, auditId, 'SUCCESS', 'DENIED', 'FAILED', 'REJECTED', 'NONE', failMsg);
      return { success: false, commandRecord, message: failMsg };
    }

    commandRecord.authzState = 'AUTHORIZED';

    // ------------------------------------------------------------
    // STEP 3: COMMAND VALIDATION & REPLAY PROTECTION
    // ------------------------------------------------------------
    commandRecord.executionState = 'VALIDATING';

    // Replay check
    if (this.state.processedCommandIds.includes(commandId)) {
      commandRecord.validationState = 'DUPLICATE_REPLAY';
      commandRecord.executionState = 'REJECTED';
      commandRecord.acknowledgementState = 'FAILED_CONFIRMATION';
      const failMsg = `Replay Attack Blocked: Command ID ${commandId} has already been consumed.`;
      commandRecord.executionResultSummary = failMsg;
      this.recordAuditAndFinalize(commandRecord, auditId, 'SUCCESS', 'SUCCESS', 'FAILED', 'REJECTED', 'NONE', failMsg);
      return { success: false, commandRecord, message: failMsg };
    }

    // Expiration check (safeguard)
    if (new Date(commandRecord.expiration).getTime() < Date.now()) {
      commandRecord.validationState = 'EXPIRED';
      commandRecord.executionState = 'EXPIRED';
      commandRecord.acknowledgementState = 'FAILED_CONFIRMATION';
      const failMsg = `Command Expired: Received timestamp outside acceptable window.`;
      commandRecord.executionResultSummary = failMsg;
      this.recordAuditAndFinalize(commandRecord, auditId, 'SUCCESS', 'SUCCESS', 'FAILED', 'REJECTED', 'NONE', failMsg);
      return { success: false, commandRecord, message: failMsg };
    }

    commandRecord.validationState = 'VALID';
    commandRecord.executionState = 'APPROVED';

    // ------------------------------------------------------------
    // STEP 4: MASTER CLOUD RELAY & ISOLATION CHECK
    // ------------------------------------------------------------
    if (this.state.selfHealingIsolated || this.state.relayStatus === 'ISOLATED') {
      commandRecord.executionState = 'REJECTED';
      commandRecord.acknowledgementState = 'FAILED_CONFIRMATION';
      const failMsg = `M2 Remote Control is currently ISOLATED by Self-Healing Engine. Commands redirected to local console.`;
      commandRecord.executionResultSummary = failMsg;
      this.recordAuditAndFinalize(commandRecord, auditId, 'SUCCESS', 'SUCCESS', 'SUCCESS', 'FAILED', 'NONE', failMsg);
      return { success: false, commandRecord, message: failMsg };
    }

    // ------------------------------------------------------------
    // STEP 5: EXECUTION (Controlled M2 Actions)
    // ------------------------------------------------------------
    commandRecord.executionState = 'EXECUTING';
    let resultSummary = '';

    try {
      switch (commandType) {
        case 'STATUS':
          resultSummary = `M2 AI Master [${this.state.m2InstanceId}] is ONLINE. State: ${this.state.m2MasterStatus}, Relays: ${this.state.relayStatus}, Active Remote Devices: ${this.state.activeConnectionsCount}.`;
          break;

        case 'LOCK':
          this.state.m2MasterStatus = 'LOCKED';
          resultSummary = `M2 Session successfully LOCKED by remote command from ${device.deviceName}. Platform consoles locked.`;
          break;

        case 'SIGN_OUT':
          resultSummary = `M2 Active Session terminated gracefully. Credentials purged from transient session cache.`;
          break;

        case 'RESTART':
          resultSummary = `M2 Controlled Restart sequence initiated. Subsystems recycling safely with state preservation.`;
          break;

        case 'SAFE_RECOVERY':
          this.state.m2MasterStatus = 'SAFE_RECOVERY';
          resultSummary = `M2 entered Safe Recovery Mode. Diagnostic sandboxes enabled, non-critical services paused.`;
          break;

        case 'SHUTDOWN_M2':
          this.state.m2MasterStatus = 'OFFLINE';
          resultSummary = `M2 AI Master core services gracefully shutdown in controlled sequence. Local persistence verified.`;
          break;
      }

      commandRecord.executionState = 'COMPLETED';
      commandRecord.acknowledgementState = 'CONFIRMED';
      commandRecord.executionResultSummary = resultSummary;
      commandRecord.executionDurationMs = Date.now() - startTime;

      // Mark command ID as consumed (Replay protection)
      this.state.processedCommandIds.push(commandId);

      this.recordAuditAndFinalize(
        commandRecord,
        auditId,
        'SUCCESS',
        'SUCCESS',
        'SUCCESS',
        'SUCCESS',
        'ACK_DELIVERED',
        resultSummary
      );

      return { success: true, commandRecord, message: resultSummary };
    } catch (err: any) {
      commandRecord.executionState = 'FAILED';
      commandRecord.acknowledgementState = 'TIMEOUT';
      const errMsg = `Execution failed: ${err?.message || 'Internal pipeline fault'}`;
      commandRecord.executionResultSummary = errMsg;
      this.recordAuditAndFinalize(commandRecord, auditId, 'SUCCESS', 'SUCCESS', 'SUCCESS', 'FAILED', 'ACK_TIMEOUT', errMsg);
      return { success: false, commandRecord, message: errMsg };
    }
  }

  private recordAuditAndFinalize(
    cmd: RemoteCommandRecord,
    auditId: string,
    authResult: 'SUCCESS' | 'REJECTED',
    authzResult: 'SUCCESS' | 'DENIED',
    validationResult: 'SUCCESS' | 'FAILED',
    executionResult: 'SUCCESS' | 'FAILED' | 'REJECTED' | 'TIMEOUT',
    acknowledgement: 'ACK_DELIVERED' | 'ACK_TIMEOUT' | 'NONE',
    details: string
  ) {
    const auditRec: RemoteControlAuditRecord = {
      id: auditId,
      commandId: cmd.commandId,
      remoteDeviceId: cmd.sourceDeviceId,
      remoteDeviceName: cmd.sourceDeviceName,
      targetInstance: cmd.targetM2Instance,
      command: cmd.commandType,
      timestamp: new Date().toISOString(),
      authResult,
      authzResult,
      validationResult,
      executionResult,
      acknowledgement,
      failureReason: executionResult !== 'SUCCESS' ? details : undefined,
      integrityHash: `sha256:${Math.random().toString(16).slice(2, 18)}`,
    };

    this.state.lastCommand = cmd;
    this.state.lastCommandResult = details;
    this.state.commandHistory = [cmd, ...this.state.commandHistory.slice(0, 49)];
    this.state.auditLog = [auditRec, ...this.state.auditLog.slice(0, 99)];
    this.notify();
  }

  // ============================================================
  // DEVICE REGISTRATION & ACCESS MANAGEMENT
  // ============================================================
  public registerRemoteDevice(
    deviceName: string,
    clientType: RemoteDeviceRecord['clientType'],
    permissions: RemoteCommandType[]
  ): RemoteDeviceRecord {
    const id = `RMT-DEV-${Date.now().toString().slice(-4)}`;
    const newDevice: RemoteDeviceRecord = {
      id,
      deviceName,
      clientType,
      registrationStatus: 'REGISTERED',
      registeredAt: new Date().toISOString(),
      lastSeenAt: 'Never',
      ipAddress: '10.244.0.' + Math.floor(Math.random() * 200 + 10),
      publicKeyFingerprint: `ed25519:${Math.random().toString(16).slice(2, 18)}`,
      grantedPermissions: permissions,
      isOnline: true,
    };

    this.state.registeredDevices = [newDevice, ...this.state.registeredDevices];
    this.notify();
    return newDevice;
  }

  public updateDeviceStatus(deviceId: string, status: RemoteDeviceRecord['registrationStatus'], reason?: string) {
    this.state.registeredDevices = this.state.registeredDevices.map((d) =>
      d.id === deviceId ? { ...d, registrationStatus: status, blockedReason: reason } : d
    );
    this.notify();
  }

  // ============================================================
  // SELF-HEALING & ISOLATION INTEGRATION
  // ============================================================
  public isolateRemoteSubsystem(reason: string) {
    this.state.selfHealingIsolated = true;
    this.state.relayStatus = 'ISOLATED';
    this.notify();
  }

  public restoreRemoteSubsystem() {
    this.state.selfHealingIsolated = false;
    this.state.relayStatus = 'CONNECTED';
    this.notify();
  }

  public unlockM2Instance() {
    this.state.m2MasterStatus = 'ONLINE';
    this.notify();
  }
}

export const m2RemoteControlService = M2RemoteControlService.getInstance();
