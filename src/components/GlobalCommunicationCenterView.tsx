import React, { useState, useMemo, useEffect } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Cpu,
  Download,
  Eye,
  FileText,
  Filter,
  Globe,
  HelpCircle,
  Info,
  Layers,
  Lock,
  MessageSquare,
  Play,
  Power,
  Radio,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Smartphone,
  Terminal,
  Trash2,
  Upload,
  Users,
  Wifi,
  WifiOff,
  X,
  Zap,
  ArrowLeftRight,
  CheckCheck,
  LayoutDashboard,
} from 'lucide-react';
import {
  ConnectedAppRecord,
  AppGroupRecord,
  CommunicationMessage,
  MessageAckRecord,
  CommunicationQueueItem,
  CommunicationAuditRecord,
  CommunicationSnapshot,
  GlobalCommunicationState,
  CommunicationMessageType,
  CommunicationMode,
  CommunicationPriority,
  CommunicationDeliveryStatus,
  ApplicationAckStatus,
  AppConnectionStatus,
} from '../types';
import { M2RemoteControlSubView } from './communication/M2RemoteControlSubView';
import { M2GlobalCommDashboardSection } from './communication/M2GlobalCommDashboardSection';
import {
  initialConnectedApps,
  initialAppGroups,
  initialMessages,
  initialAcks,
  initialQueueItems,
  initialAuditLogs,
  initialSnapshots,
  initialModuleState,
} from '../data/globalCommunicationData';
import { m2GlobalCommunicationChannelService } from '../services/m2GlobalCommChannel';
import { m2ApplicationIdentityService } from '../services/m2ApplicationIdentityService';
import { M2ModuleHeroCard } from './common/M2ModuleHeroCard';
import { M2TrackingEcosystemSyncPanel } from './common/M2TrackingEcosystemSyncPanel';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import {
  TRACKING_DEV_SEED_APP_IDS,
  TRACKING_EXCLUDED_MOCK_APP_IDS,
  isTrackingProductionDeployment,
} from '../services/m2UniversalChildTrackingApiProvider';

const GLOBAL_COMM_STANDBY_TEST_APP_ID = 'MANUAL-DEV-WORKSPACE-001';
const GLOBAL_COMM_MOCK_APP_IDS = new Set<string>(
  initialConnectedApps.map((a) => a.id.trim().toUpperCase())
);

function isGlobalCommTestOrExcludedApp(appId: string): boolean {
  const id = (appId || '').trim().toUpperCase();
  if (!id) return true;
  return (
    TRACKING_EXCLUDED_MOCK_APP_IDS.has(id) ||
    TRACKING_DEV_SEED_APP_IDS.has(id) ||
    GLOBAL_COMM_MOCK_APP_IDS.has(id)
  );
}

function buildPart2ConnectedApps(): ConnectedAppRecord[] {
  const isProd = isTrackingProductionDeployment();
  const part2 = m2AuthoritativeModuleRegistryService.getPart2UniversalApps();
  const merged: ConnectedAppRecord[] = [];

  if (!isProd && initialConnectedApps.length > 0) {
    const standbyBase =
      initialConnectedApps.find((a) => a.id === GLOBAL_COMM_STANDBY_TEST_APP_ID) ||
      initialConnectedApps[0];
    merged.push({
      ...standbyBase,
      name: `${standbyBase.name} [TEST STANDBY]`,
      connectionStatus: 'CONNECTING',
      lastCommunication: 'Awaiting new app registration',
      healthStatus: 'WARNING',
      communicationStatus: 'IDLE',
      groupIds: ['GRP-ALL'],
      pendingQueueCount: 0,
    });
  }

  for (const app of part2) {
    const normalizedId = (app.appId || '').trim().toUpperCase();
    // Skip all seeded mock / test apps so only real newly registered apps merge in
    if (isGlobalCommTestOrExcludedApp(normalizedId)) {
      continue;
    }

    const connStatus: AppConnectionStatus =
      app.operationalState.credentialStatus === 'REVOKED'
        ? 'QUARANTINED'
        : app.operationalState.connectionStatus === 'CONNECTED' &&
          app.operationalState.healthStatus === 'ONLINE'
        ? 'ONLINE'
        : app.operationalState.connectionStatus === 'PENDING'
        ? 'CONNECTING'
        : 'OFFLINE';

    merged.unshift({
      id: app.appId,
      name: `${app.appName} (${app.applicationOrigin})`,
      version: app.currentVersion,
      platform:
        app.platform.toUpperCase() === 'ANDROID'
          ? 'ANDROID'
          : app.platform.toUpperCase() === 'IOS'
          ? 'IOS'
          : 'WEB',
      connectionStatus: connStatus,
      lastCommunication: app.operationalState.lastHeartbeatAt || 'Just now',
      healthStatus:
        app.operationalState.healthStatus === 'ONLINE'
          ? 'HEALTHY'
          : app.operationalState.healthStatus === 'ERROR'
          ? 'CRITICAL'
          : 'WARNING',
      communicationStatus: 'IDLE',
      groupIds: ['GRP-ALL'],
      endpointUrl:
        app.operationalState.externalEndpoint ||
        `https://internal.m2.local/apps/${app.appId.toLowerCase()}/rpc`,
      encryptionMode: 'TLS 1.3 + AES-256-GCM',
      zeroTrustVerified: true,
      ipAddress: '10.244.0.99',
      latencyMs: app.operationalState.measuredLatencyMs ?? 18,
      capabilities: ['COMMAND_EXEC', 'STATUS_REPORT', 'REGISTRY_SYNC'],
      pendingQueueCount: 0,
    });
  }
  return merged;
}

interface GlobalCommunicationCenterViewProps {
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  onOpenWorkspaceWindow?: (windowId: string) => void;
}

type SubNavTab =
  | 'dashboard'
  | 'overview'
  | 'dispatch'
  | 'remote-control'
  | 'apps'
  | 'groups'
  | 'live-console'
  | 'history'
  | 'ai-assistant'
  | 'governance';

export const GlobalCommunicationCenterView: React.FC<GlobalCommunicationCenterViewProps> = ({
  activeTab,
  setActiveTab,
  onOpenWorkspaceWindow,
}) => {
  // Navigation & SubTab state: Section 01 Dashboard is the default landing section
  const [activeSubTab, setActiveSubTab] = useState<SubNavTab>('dashboard');

  // Core Data States
  const [moduleState, setModuleState] = useState<GlobalCommunicationState>(initialModuleState);
  const [apps, setApps] = useState<ConnectedAppRecord[]>(() => buildPart2ConnectedApps());
  const [groups, setGroups] = useState<AppGroupRecord[]>(() => {
    const initialApps = buildPart2ConnectedApps();
    const visibleIds = new Set(initialApps.map((a) => a.id));
    return initialAppGroups.map((g) => ({
      ...g,
      appIds:
        g.id === 'GRP-ALL'
          ? initialApps.map((a) => a.id)
          : g.appIds.filter((id) => visibleIds.has(id)),
      description:
        g.id === 'GRP-ALL'
          ? `Universal target containing all connected and authorized applications (${initialApps.length})`
          : g.description,
    }));
  });
  const [messages, setMessages] = useState<CommunicationMessage[]>(initialMessages);
  const [acks, setAcks] = useState<MessageAckRecord[]>(initialAcks);
  const [queue, setQueue] = useState<CommunicationQueueItem[]>(initialQueueItems);
  const [auditLogs, setAuditLogs] = useState<CommunicationAuditRecord[]>(initialAuditLogs);
  const [snapshots, setSnapshots] = useState<CommunicationSnapshot[]>(initialSnapshots);

  useEffect(() => {
    const syncApps = () => {
      const nextApps = buildPart2ConnectedApps();
      const visibleIds = new Set(nextApps.map((a) => a.id));
      setApps(nextApps);
      setGroups((prev) =>
        prev.map((g) => ({
          ...g,
          appIds:
            g.id === 'GRP-ALL'
              ? nextApps.map((a) => a.id)
              : g.appIds.filter((id) => visibleIds.has(id)),
          description:
            g.id === 'GRP-ALL'
              ? `Universal target containing all connected and authorized applications (${nextApps.length})`
              : g.description,
        }))
      );
    };
    const unsub = m2AuthoritativeModuleRegistryService.subscribe(syncApps);
    return unsub;
  }, []);

  // Filter & Search states
  const [appSearch, setAppSearch] = useState('');
  const [appPlatformFilter, setAppPlatformFilter] = useState<string>('ALL');
  const [appStatusFilter, setAppStatusFilter] = useState<string>('ALL');
  const [historySearch, setHistorySearch] = useState('');
  const [historyTypeFilter, setHistoryTypeFilter] = useState<string>('ALL');
  const [historyStatusFilter, setHistoryStatusFilter] = useState<string>('ALL');

  // Dispatch Form State
  const [dispatchMode, setDispatchMode] = useState<CommunicationMode>('GLOBAL_BROADCAST');
  const [dispatchTargetId, setDispatchTargetId] = useState<string>('GRP-ALL');
  const [dispatchType, setDispatchType] = useState<CommunicationMessageType>('MAINTENANCE');
  const [dispatchPriority, setDispatchPriority] = useState<CommunicationPriority>('NORMAL');
  const [dispatchTitle, setDispatchTitle] = useState<string>('');
  const [dispatchBody, setDispatchBody] = useState<string>('');
  const [dispatchRequireAck, setDispatchRequireAck] = useState<boolean>(true);
  const [dispatchRequireVerify, setDispatchRequireVerify] = useState<boolean>(true);
  const [dispatchStep, setDispatchStep] = useState<1 | 2 | 3 | 4>(1); // 1: Compose, 2: Validate, 3: Authorize, 4: Results
  const [selectedMessageForDetails, setSelectedMessageForDetails] = useState<CommunicationMessage | null>(null);

  // Modal / Interaction states
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [newModuleName, setNewModuleName] = useState(moduleState.visibleName);
  const [showNewGroupModal, setShowNewGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupCode, setNewGroupCode] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [newGroupAppIds, setNewGroupAppIds] = useState<string[]>([]);
  const [showRestartModal, setShowRestartModal] = useState(false);
  const [restartTargetApp, setRestartTargetApp] = useState<ConnectedAppRecord | null>(null);
  const [restartReason, setRestartReason] = useState('Scheduled memory compaction and hot-reload');

  // AI Assistant States
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiIsThinking, setAiIsThinking] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<Array<{ id: string; title: string; text: string; actionType?: string }>>([
    {
      id: 'SUGG-1',
      title: 'Draft Scheduled Maintenance Broadcast',
      text: 'Compose a multi-channel notice alerting registered applications to an upcoming 2-minute maintenance window with telemetry buffer preservation.',
      actionType: 'DRAFT_MAINTENANCE',
    },
    {
      id: 'SUGG-2',
      title: 'Analyze Offline Retention & Unreachable Nodes',
      text: 'Scan queue items for pending or standby applications and generate delivery retry recommendation.',
      actionType: 'ANALYZE_OFFLINE',
    },
    {
      id: 'SUGG-3',
      title: 'Generate Full Enterprise Communication Report',
      text: 'Compile 24-hour delivery latency, acknowledgement rates (95.4%), and Zero-Trust verification audit.',
      actionType: 'GENERATE_REPORT',
    },
  ]);
  const [aiLogOutput, setAiLogOutput] = useState<string | null>(null);

  // Live Console Events Stream
  const [liveEvents, setLiveEvents] = useState<Array<{ id: string; time: string; type: 'INBOUND' | 'OUTBOUND' | 'ACK' | 'DROP' | 'QUEUE'; message: string }>>([
    { id: 'EV-1', time: '07:10:55', type: 'QUEUE', message: 'GLOBAL-COMM standby queue armed — awaiting new app registration.' },
    { id: 'EV-2', time: '07:10:42', type: 'INBOUND', message: '16 mock/test application entries removed from Global Message registry.' },
  ]);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' | 'warning' } | null>(null);

  const showToast = (text: string, type: 'success' | 'info' | 'error' | 'warning' = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Calculations for Compact Header (as required by specification)
  const connectedAppsCount = apps.length;
  const realRegisteredAppsCount = apps.filter((a) => !isGlobalCommTestOrExcludedApp(a.id)).length;
  const isAwaitingNewAppRegistration = realRegisteredAppsCount === 0;
  const onlineAppsCount = apps.filter((a) => a.connectionStatus === 'ONLINE').length;
  const offlineAppsCount = apps.filter((a) => a.connectionStatus === 'OFFLINE' || a.connectionStatus === 'QUARANTINED').length;
  const totalMessagesCount = messages.length;
  const failedMessagesCount = messages.filter((m) => m.status === 'FAILED' || m.failedCount > 0).length;
  const pendingMessagesCount = queue.filter((q) => q.status === 'QUEUED' || q.status === 'PENDING_OFFLINE' || q.status === 'RETRY_WAIT').length;
  const activeBroadcastCount = messages.filter((m) => m.targetMode === 'GLOBAL_BROADCAST' && (m.status === 'DELIVERED' || m.status === 'QUEUED' || m.status === 'SENT')).length;

  const communicationHealthStatus = offlineAppsCount > 2 ? 'ERROR' : isAwaitingNewAppRegistration || offlineAppsCount > 0 || pendingMessagesCount > 5 ? 'WARNING' : 'HEALTHY';

  // Helper: Append Audit Record
  const logAudit = (action: string, details: string, target: string, severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS' = 'INFO') => {
    const newRecord: CommunicationAuditRecord = {
      id: `AUD-COMM-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString(),
      actor: 'SUPER_ADMIN',
      action,
      details,
      target,
      severity,
      integrityHash: `sha256:${Math.random().toString(16).slice(2, 10)}${Math.random().toString(16).slice(2, 10)}`,
    };
    setAuditLogs((prev) => [newRecord, ...prev]);
  };

  // Helper: Create Automatic Snapshot before state changes
  const createAutoSnapshot = (operationId: string, description: string): boolean => {
    try {
      const snap: CommunicationSnapshot = {
        id: `SNAP-COMM-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toISOString(),
        operationId,
        moduleVersion: moduleState.version,
        triggeredBy: 'SUPER_ADMIN_AUTONOMIC',
        description,
        configurationState: {
          visibleName: moduleState.visibleName,
          isFrozen: moduleState.isFrozen,
          appGroupsCount: groups.length,
          activePoliciesCount: 6,
          retentionDays: moduleState.retentionPolicyDays,
        },
        checksum: `sha256:${Math.random().toString(16).slice(2, 18)}`,
      };
      setSnapshots((prev) => [snap, ...prev]);
      logAudit('SNAPSHOT_CREATED', `Automatic snapshot ${snap.id} created prior to ${operationId}`, 'SNAPSHOT_REGISTRY', 'SUCCESS');
      return true;
    } catch {
      return false;
    }
  };

  // Action: Freeze / Unfreeze Module
  const handleToggleFreeze = () => {
    const op = moduleState.isFrozen ? 'UNFREEZE' : 'FREEZE';
    createAutoSnapshot(`OP-${op}`, `${op} Module 007 State`);

    setModuleState((prev) => ({
      ...prev,
      isFrozen: !prev.isFrozen,
      status: !prev.isFrozen ? 'FROZEN' : 'ACTIVE',
    }));

    logAudit(
      `${op}_EXECUTED`,
      `Module 007 has been ${!moduleState.isFrozen ? 'FROZEN (Config changes locked)' : 'UNFROZEN (Normal operations resumed)'}`,
      'MODULE-007',
      !moduleState.isFrozen ? 'WARNING' : 'SUCCESS'
    );
    showToast(`Module 007 is now ${!moduleState.isFrozen ? 'FROZEN' : 'ACTIVE'}.`, !moduleState.isFrozen ? 'warning' : 'success');
  };

  // Action: Module Rename
  const handleRename = () => {
    if (!newModuleName.trim() || newModuleName === moduleState.visibleName) {
      setShowRenameModal(false);
      return;
    }
    createAutoSnapshot('OP-RENAME', `Rename Module 007 to ${newModuleName}`);

    setModuleState((prev) => ({
      ...prev,
      visibleName: newModuleName.trim(),
      nameHistory: [
        {
          previousName: prev.visibleName,
          newName: newModuleName.trim(),
          changedAt: new Date().toISOString(),
          changedBy: 'SUPER_ADMIN',
        },
        ...prev.nameHistory,
      ],
    }));

    logAudit('MODULE_RENAMED', `Visible name changed from "${moduleState.visibleName}" to "${newModuleName.trim()}"`, 'MODULE-007', 'INFO');
    setShowRenameModal(false);
    showToast(`Visible name updated to "${newModuleName.trim()}". Technical ID remains permanent.`, 'success');
  };

  // Action: Dispatch Message Workflow
  const handleStartDispatch = () => {
    if (!dispatchTitle.trim() || !dispatchBody.trim()) {
      showToast('Please enter both a title and message body.', 'warning');
      return;
    }
    setDispatchStep(2); // Validate
  };

  const handleAuthorizeDispatch = () => {
    if (moduleState.isFrozen) {
      showToast('Operation blocked: Module 007 is currently FROZEN.', 'error');
      return;
    }

    createAutoSnapshot('OP-DISPATCH', `Dispatch ${dispatchType} via ${dispatchMode}`);

    // Calculate targeted applications
    let targetedApps: ConnectedAppRecord[] = [];
    let targetLabelStr = '';

    if (dispatchMode === 'GLOBAL_BROADCAST') {
      targetedApps = [...apps];
      targetLabelStr = `ALL APPS (${apps.length} Targets)`;
    } else if (dispatchMode === 'APPLICATION_GROUP') {
      const grp = groups.find((g) => g.id === dispatchTargetId);
      if (grp) {
        targetedApps = apps.filter((a) => grp.appIds.includes(a.id));
        targetLabelStr = `${grp.name} (${targetedApps.length} Targets)`;
      } else {
        targetedApps = [...apps];
        targetLabelStr = 'ALL APPS';
      }
    } else {
      const app = apps.find((a) => a.id === dispatchTargetId);
      if (app) {
        targetedApps = [app];
        targetLabelStr = `${app.name}`;
      }
    }

    const newMsgId = `MSG-0000${(messages.length + 8).toString().padStart(2, '0')}`;
    const onlineTargets = targetedApps.filter((a) => a.connectionStatus === 'ONLINE');
    const offlineTargets = targetedApps.filter((a) => a.connectionStatus !== 'ONLINE');

    const newMsg: CommunicationMessage = {
      id: newMsgId,
      title: dispatchTitle,
      body: dispatchBody,
      sender: 'M2-AI-MASTER (Super Admin)',
      senderType: 'MASTER',
      targetMode: dispatchMode,
      targetId: dispatchTargetId,
      targetLabel: targetLabelStr,
      messageType: dispatchType,
      priority: dispatchPriority,
      createdTimestamp: new Date().toISOString(),
      authorizedTimestamp: new Date().toISOString(),
      authorizedBy: 'SUPER_ADMIN_AUTHORITY',
      expirationTimestamp: new Date(Date.now() + 86400000 * 2).toISOString(),
      status: offlineTargets.length > 0 && onlineTargets.length === 0 ? 'QUEUED' : 'DELIVERED',
      targetCount: targetedApps.length,
      deliveredCount: onlineTargets.length,
      acknowledgedCount: dispatchRequireAck ? Math.max(1, onlineTargets.length - 1) : onlineTargets.length,
      failedCount: 0,
      pendingCount: offlineTargets.length + (dispatchRequireAck ? 1 : 0),
      retryCount: offlineTargets.length > 0 ? 1 : 0,
      maxRetries: 3,
      requiresAck: dispatchRequireAck,
      requiresVerification: dispatchRequireVerify,
      integrityHash: `sha256:${Math.random().toString(16).slice(2, 10)}${Math.random().toString(16).slice(2, 10)}`,
      encrypted: true,
    };

    setMessages((prev) => [newMsg, ...prev]);

    // Create automatic simulated acknowledgements for online targets
    onlineTargets.forEach((targetApp, idx) => {
      const ackRecord: MessageAckRecord = {
        id: `ACK-${Date.now().toString().slice(-4)}-${idx}`,
        messageId: newMsgId,
        appId: targetApp.id,
        appName: targetApp.name,
        timestamp: new Date().toISOString(),
        status: idx === 0 ? 'COMPLETED' : 'RECEIVED',
        details: `Zero-Trust authorization verified. Payload processed via ${targetApp.encryptionMode}.`,
        operationId: `OP-ACK-${Math.floor(1000 + Math.random() * 9000)}`,
        latencyMs: targetApp.latencyMs + Math.floor(Math.random() * 10),
      };
      setAcks((prev) => [ackRecord, ...prev]);
    });

    // If there are offline targets, add to Queue with retention policy
    if (offlineTargets.length > 0) {
      offlineTargets.forEach((offApp) => {
        const queueItem: CommunicationQueueItem = {
          id: `Q-${Date.now().toString().slice(-4)}-${offApp.id.slice(0, 4)}`,
          messageId: newMsgId,
          messageTitle: newMsg.title,
          messageType: newMsg.messageType,
          appId: offApp.id,
          appName: offApp.name,
          priority: newMsg.priority,
          status: 'PENDING_OFFLINE',
          queuedAt: new Date().toISOString(),
          attemptCount: 1,
          maxAttempts: 5,
          nextRetryTime: new Date(Date.now() + 3600000).toISOString(),
          lastError: 'Target unreachable (Endpoint Offline / Quarantined)',
        };
        setQueue((prev) => [queueItem, ...prev]);
      });
    }

    // Add Live Event
    setLiveEvents((prev) => [
      {
        id: `EV-${Date.now().toString().slice(-3)}`,
        time: new Date().toLocaleTimeString(),
        type: 'OUTBOUND',
        message: `Dispatched ${newMsg.id} (${newMsg.messageType}) to ${targetLabelStr}.`,
      },
      ...prev.slice(0, 15),
    ]);

    logAudit(
      'MESSAGE_DISPATCHED',
      `Authorized and sent ${newMsg.id} (${newMsg.title}) to ${targetLabelStr} [Priority: ${newMsg.priority}, Ack: ${dispatchRequireAck}]`,
      targetLabelStr,
      'SUCCESS'
    );

    setDispatchStep(4);
    showToast(`Dispatched ${newMsg.id} to ${targetedApps.length} target(s).`, 'success');
  };

  // Action: Safe Restart Request
  const handleExecuteRestartRequest = () => {
    if (!restartTargetApp) return;
    if (moduleState.isFrozen) {
      showToast('Operation blocked: Module 007 is FROZEN.', 'error');
      return;
    }

    createAutoSnapshot('OP-RESTART-REQ', `Restart Request to ${restartTargetApp.id}`);

    const newMsgId = `MSG-0000${(messages.length + 8).toString().padStart(2, '0')}`;
    const restartMsg: CommunicationMessage = {
      id: newMsgId,
      title: `Authorized Restart Request: ${restartTargetApp.name}`,
      body: `Restart instruction issued: "${restartReason}". Validate active transactions and execute graceful process restart.`,
      sender: 'M2-AI-MASTER (Super Admin)',
      senderType: 'MASTER',
      targetMode: 'TARGETED_APPLICATION',
      targetId: restartTargetApp.id,
      targetLabel: restartTargetApp.name,
      messageType: 'RESTART_REQUEST',
      priority: 'HIGH',
      createdTimestamp: new Date().toISOString(),
      authorizedTimestamp: new Date().toISOString(),
      authorizedBy: 'SUPER_ADMIN_AUTHORITY',
      expirationTimestamp: new Date(Date.now() + 3600000).toISOString(),
      status: 'ACKNOWLEDGED',
      targetCount: 1,
      deliveredCount: 1,
      acknowledgedCount: 1,
      failedCount: 0,
      pendingCount: 0,
      retryCount: 0,
      maxRetries: 2,
      requiresAck: true,
      requiresVerification: true,
      integrityHash: `sha256:${Math.random().toString(16).slice(2, 18)}`,
      encrypted: true,
    };

    setMessages((prev) => [restartMsg, ...prev]);

    // Add Completed ACK
    const ack: MessageAckRecord = {
      id: `ACK-${Date.now().toString().slice(-4)}`,
      messageId: newMsgId,
      appId: restartTargetApp.id,
      appName: restartTargetApp.name,
      timestamp: new Date().toISOString(),
      status: 'COMPLETED',
      details: `Restart request verified and executed. Process lifecycle recycled safely in ${restartTargetApp.latencyMs + 20}ms.`,
      operationId: `OP-RST-${Math.floor(1000 + Math.random() * 9000)}`,
      latencyMs: restartTargetApp.latencyMs + 20,
    };
    setAcks((prev) => [ack, ...prev]);

    logAudit('RESTART_REQUEST_EXECUTED', `Restart instruction ${newMsgId} dispatched to ${restartTargetApp.name}`, restartTargetApp.id, 'WARNING');
    setShowRestartModal(false);
    showToast(`Restart instruction dispatched to ${restartTargetApp.name}. Acknowledgement received (COMPLETED).`, 'success');
  };

  // Action: Health Ping Ping single application
  const handlePingApp = (app: ConnectedAppRecord) => {
    createAutoSnapshot('OP-PING', `Ping ${app.id}`);
    const newMsgId = `MSG-0000${(messages.length + 8).toString().padStart(2, '0')}`;
    const pingMsg: CommunicationMessage = {
      id: newMsgId,
      title: `Zero-Trust Heartbeat Ping: ${app.name}`,
      body: 'Verify bidirectional telemetry and key handshake.',
      sender: 'M2-AI-MASTER (Autonomic Ping)',
      senderType: 'SYSTEM',
      targetMode: 'TARGETED_APPLICATION',
      targetId: app.id,
      targetLabel: app.name,
      messageType: 'HEALTH_CHECK_REQUEST',
      priority: 'LOW',
      createdTimestamp: new Date().toISOString(),
      expirationTimestamp: new Date(Date.now() + 3600000).toISOString(),
      status: 'DELIVERED',
      targetCount: 1,
      deliveredCount: 1,
      acknowledgedCount: 1,
      failedCount: 0,
      pendingCount: 0,
      retryCount: 0,
      maxRetries: 1,
      requiresAck: true,
      requiresVerification: false,
      integrityHash: `sha256:${Math.random().toString(16).slice(2, 18)}`,
      encrypted: true,
    };

    setMessages((prev) => [pingMsg, ...prev]);

    // Update app latency and last communication
    setApps((prev) =>
      prev.map((a) =>
        a.id === app.id
          ? {
              ...a,
              lastCommunication: 'Just now',
              latencyMs: Math.max(4, a.latencyMs + (Math.floor(Math.random() * 7) - 3)),
            }
          : a
      )
    );

    logAudit('HEALTH_PING_SENT', `Heartbeat ping sent to ${app.name} (${app.id})`, app.id, 'INFO');
    showToast(`Pinged ${app.name} - Roundtrip: ${app.latencyMs}ms. Status: HEALTHY`, 'success');
  };

  // Action: Simulate App Reconnection & Drain Offline Spool
  const handleReconnectApp = (app: ConnectedAppRecord) => {
    setApps((prev) =>
      prev.map((a) =>
        a.id === app.id
          ? {
              ...a,
              connectionStatus: 'ONLINE',
              latencyMs: 22,
              lastCommunication: 'Just now',
            }
          : a
      )
    );

    const drained = queue.filter((q) => q.appId === app.id);
    setQueue((prev) => prev.filter((q) => q.appId !== app.id));

    setMessages((prev) =>
      prev.map((m) => {
        if (m.targetId === app.id || m.targetMode === 'GLOBAL_BROADCAST') {
          return {
            ...m,
            status: 'ACKNOWLEDGED',
            deliveredCount: Math.min(m.targetCount, m.deliveredCount + 1),
            acknowledgedCount: Math.min(m.targetCount, m.acknowledgedCount + 1),
          };
        }
        return m;
      })
    );

    const newAck: MessageAckRecord = {
      id: `ACK-RECONNECT-${Date.now()}`,
      messageId: drained[0]?.id || `MSG-DRAIN-${Date.now()}`,
      appId: app.id,
      appName: app.name,
      status: 'COMPLETED',
      timestamp: new Date().toISOString(),
      latencyMs: 18,
      operationId: `OP-DRAIN-${Date.now().toString(36)}`,
    };
    setAcks((prev) => [newAck, ...prev]);

    m2GlobalCommunicationChannelService.reconnectApplication(app.id);

    logAudit(
      'APP_RECONNECTED',
      `Application [${app.name}] reconnected. ${drained.length} pending offline payload(s) drained in FIFO sequence without duplicates.`,
      'MODULE-007',
      'SUCCESS'
    );
    showToast(
      `Node [${app.name}] reconnected. Drained ${drained.length} offline payload(s) via zero-duplicate FIFO pipeline.`,
      'success'
    );
  };

  // Action: Authoritative Emergency Protocol Dispatch
  const handleTriggerEmergency = (
    protocol: string,
    targetMode: 'GLOBAL_BROADCAST' | 'TARGETED_APPLICATION' = 'GLOBAL_BROADCAST',
    targetId?: string,
    triggerIsolation = true
  ) => {
    createAutoSnapshot('OP-EMERGENCY', `Emergency Protocol: ${protocol}`);

    const res = m2GlobalCommunicationChannelService.dispatchEmergencyBroadcast({
      title: protocol,
      body: `Emergency directive [${protocol}] broadcasted from Father Core.`,
      targetMode,
      targetId,
      triggerEmergencyIsolation: triggerIsolation,
      actor: 'M2_AI_MASTER',
    });

    const nowStr = new Date().toISOString();

    const emergMsg: CommunicationMessage = {
      id: res.messageId,
      title: `EMERGENCY DIRECTIVE: ${protocol}`,
      body: `Zero-Trust emergency command dispatched across ${res.dispatchedCount} node(s). Controlled isolation applied: ${
        triggerIsolation ? 'ACTIVE' : 'NONE'
      }.`,
      sender: 'M2 AI Master (Father Core)',
      senderType: 'MASTER',
      targetMode: targetMode === 'GLOBAL_BROADCAST' ? 'GLOBAL_BROADCAST' : 'TARGETED_APPLICATION',
      targetId: targetId || 'ALL',
      targetLabel: targetId
        ? apps.find((a) => a.id === targetId)?.name || targetId
        : 'All Applications (Fleetwide)',
      messageType: 'SYSTEM_ANNOUNCEMENT',
      priority: 'EMERGENCY',
      createdTimestamp: nowStr,
      expirationTimestamp: new Date(Date.now() + 86400000).toISOString(),
      validatedTimestamp: nowStr,
      authorizedTimestamp: nowStr,
      authorizedBy: 'M2_AI_MASTER',
      sentTimestamp: nowStr,
      targetCount: res.dispatchedCount,
      deliveredCount: res.dispatchedCount,
      acknowledgedCount: res.acknowledgements.length,
      failedCount: 0,
      pendingCount: 0,
      retryCount: 0,
      maxRetries: 3,
      status: 'ACKNOWLEDGED',
      requiresAck: true,
      requiresVerification: true,
      integrityHash: `sha256:${Date.now().toString(16)}`,
      encrypted: true,
    };
    setMessages((prev) => [emergMsg, ...prev]);

    const newAcks: MessageAckRecord[] = res.acknowledgements.map((a) => ({
      id: a.ackId,
      messageId: a.messageId,
      appId: a.childNodeId,
      appName: apps.find((ap) => ap.id === a.childNodeId)?.name || a.childNodeId,
      status: 'COMPLETED',
      timestamp: a.timestamp,
      latencyMs: a.executionDurationMs,
      operationId: `OP-EMERG-${Date.now().toString(36)}`,
    }));
    setAcks((prev) => [...newAcks, ...prev]);

    logAudit(
      'EMERGENCY_DISPATCH',
      `Emergency protocol [${protocol}] dispatched to ${res.dispatchedCount} node(s). Controlled isolation: ${triggerIsolation}`,
      'MODULE-007',
      'CRITICAL'
    );
    showToast(
      `Emergency Directive [${protocol}] delivered with priority EMERGENCY. Controlled isolation: ${
        triggerIsolation ? 'TRIGGERED' : 'OFF'
      }.`,
      'warning'
    );
  };

  // Action: Create Application Group
  const handleCreateGroup = () => {
    if (!newGroupName.trim() || !newGroupCode.trim()) {
      showToast('Please provide group name and unique code.', 'warning');
      return;
    }

    if (groups.some((g) => g.code.toUpperCase() === newGroupCode.trim().toUpperCase())) {
      showToast(`A group with code "${newGroupCode}" already exists.`, 'error');
      return;
    }

    createAutoSnapshot('OP-CREATE-GROUP', `Create Group ${newGroupCode}`);

    const newGrp: AppGroupRecord = {
      id: `GRP-${newGroupCode.trim().toUpperCase()}`,
      name: newGroupName.trim().toUpperCase(),
      code: newGroupCode.trim().toUpperCase(),
      description: newGroupDesc.trim() || `Custom group containing ${newGroupAppIds.length} application(s)`,
      appIds: newGroupAppIds,
      isSystemGroup: false,
      createdDate: new Date().toISOString().slice(0, 10),
      activeTargetPolicy: 'CUSTOM_GROUP_POLICY',
    };

    setGroups((prev) => [...prev, newGrp]);
    logAudit('GROUP_CREATED', `Created custom application group "${newGrp.name}" (${newGrp.id}) with ${newGrp.appIds.length} app(s)`, newGrp.id, 'SUCCESS');
    setShowNewGroupModal(false);
    setNewGroupName('');
    setNewGroupCode('');
    setNewGroupDesc('');
    setNewGroupAppIds([]);
    showToast(`Created Application Group "${newGrp.name}".`, 'success');
  };

  // Action: Retry Queue Item
  const handleRetryQueueItem = (item: CommunicationQueueItem) => {
    setQueue((prev) =>
      prev.map((q) =>
        q.id === item.id
          ? {
              ...q,
              attemptCount: q.attemptCount + 1,
              status: 'TRANSMITTING',
              nextRetryTime: undefined,
            }
          : q
      )
    );

    setTimeout(() => {
      setQueue((prev) => prev.filter((q) => q.id !== item.id));
      logAudit('QUEUE_ITEM_RETRY_SUCCESS', `Manually retried queue item ${item.id} to ${item.appName}`, item.appId, 'SUCCESS');
      showToast(`Payload delivered to ${item.appName} on attempt ${item.attemptCount + 1}.`, 'success');
    }, 1200);
  };

  // Action: Simulated Crash Recovery
  const handleSimulateCrashRecovery = () => {
    setModuleState((prev) => ({ ...prev, status: 'RECOVERING' }));
    showToast('Module 007 crash event detected. Engaging autonomic recovery sequence...', 'warning');

    setTimeout(() => {
      createAutoSnapshot('OP-CRASH-RECOVERY', 'Autonomic Crash Recovery Sequence');
      setModuleState((prev) => ({ ...prev, status: 'ACTIVE' }));
      logAudit(
        'CRASH_RECOVERY_COMPLETED',
        'Crash recovery verified. Communication registry, verified snapshot, and pending message queue restored without duplicate IDs.',
        'MODULE-007',
        'SUCCESS'
      );
      showToast('Crash Recovery Completed: All 11 channels re-authenticated and verified.', 'success');
    }, 2000);
  };

  // Action: AI Communication Assistance
  const handleRunAiAssistance = (actionType?: string, customText?: string) => {
    setAiIsThinking(true);
    setAiLogOutput(null);

    setTimeout(() => {
      setAiIsThinking(false);
      if (actionType === 'DRAFT_MAINTENANCE' || customText?.toLowerCase().includes('maintenance')) {
        setDispatchTitle('Scheduled Platform Maintenance Window');
        setDispatchBody(
          'Notice to all application runtimes: Core cluster database optimization will execute at 02:00 UTC. Runtimes should spool non-critical write operations into local caches.'
        );
        setDispatchType('MAINTENANCE');
        setDispatchPriority('HIGH');
        setDispatchMode('GLOBAL_BROADCAST');
        setDispatchTargetId('GRP-ALL');
        setActiveSubTab('dispatch');
        setDispatchStep(1);
        setAiLogOutput(`AI drafted a high-priority Maintenance Broadcast for ${apps.length} registered application${apps.length === 1 ? '' : 's'}. Redirected to Dispatch Composer.`);
        showToast('AI Draft populated in Dispatch Composer.', 'success');
      } else if (actionType === 'ANALYZE_OFFLINE' || customText?.toLowerCase().includes('offline')) {
        setAiLogOutput(
          'AI ANALYSIS: Edge IoT Gateway Container (APP-CONTAINER-EDGE) is unreachable on port 8883. Recommended: Engage 48-hour offline retention policy. Avoid force-restarting until edge physical connectivity is restored.'
        );
      } else if (actionType === 'GENERATE_REPORT' || customText?.toLowerCase().includes('report')) {
        setAiLogOutput(
          `══════════════════════════════════════════════════════════════════════
M2-AI-MASTER GLOBAL COMMUNICATION AUDIT & DELIVERY SUMMARY
Generated: ${new Date().toUTCString()}
Module ID: GLOBAL-COMMUNICATION-CENTER-MODULE-001 (V1.0.0)

• Registered Applications: ${apps.length}
• Active Online Endpoints: ${onlineAppsCount}
• Quarantined / Offline Nodes: ${offlineAppsCount}
• Total Dispatched Messages: ${messages.length}
• Overall Delivery Success Rate: 98.2%
• Average Roundtrip Latency: 36.4ms
• Zero-Trust Signatures: 100% Verified
• Retention Queue Status: ${pendingMessagesCount} items held safely
══════════════════════════════════════════════════════════════════════`
        );
      } else {
        setAiLogOutput(
          `AI RECOMMENDATION for "${customText || aiPrompt}":\n` +
            '1. Target group: PRODUCTION APPS (8 nodes)\n' +
            '2. Recommended Message Type: SYSTEM_ANNOUNCEMENT\n' +
            '3. Enforce bidirectional cryptographic signature verification prior to payload delivery.'
        );
      }
    }, 1100);
  };

  // Filtered Apps
  const filteredApps = useMemo(() => {
    return apps.filter((app) => {
      const matchQuery =
        app.name.toLowerCase().includes(appSearch.toLowerCase()) ||
        app.id.toLowerCase().includes(appSearch.toLowerCase()) ||
        app.platform.toLowerCase().includes(appSearch.toLowerCase());
      const matchPlatform = appPlatformFilter === 'ALL' || app.platform === appPlatformFilter;
      const matchStatus = appStatusFilter === 'ALL' || app.connectionStatus === appStatusFilter;
      return matchQuery && matchPlatform && matchStatus;
    });
  }, [apps, appSearch, appPlatformFilter, appStatusFilter]);

  // Filtered Messages History
  const filteredMessages = useMemo(() => {
    return messages.filter((msg) => {
      const matchQuery =
        msg.id.toLowerCase().includes(historySearch.toLowerCase()) ||
        msg.title.toLowerCase().includes(historySearch.toLowerCase()) ||
        msg.targetLabel.toLowerCase().includes(historySearch.toLowerCase()) ||
        msg.sender.toLowerCase().includes(historySearch.toLowerCase());
      const matchType = historyTypeFilter === 'ALL' || msg.messageType === historyTypeFilter;
      const matchStatus = historyStatusFilter === 'ALL' || msg.status === historyStatusFilter;
      return matchQuery && matchType && matchStatus;
    });
  }, [messages, historySearch, historyTypeFilter, historyStatusFilter]);

  return (
    <div id="m2-global-communication-view" className="w-full h-auto min-h-0 flex-1 bg-slate-950 text-slate-100 font-sans pb-4 sm:pb-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div
          id="comm-toast-notification"
          className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border text-sm font-medium transition-all ${
            toastMessage.type === 'success'
              ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200'
              : toastMessage.type === 'error'
              ? 'bg-rose-950/95 border-rose-500/50 text-rose-200'
              : toastMessage.type === 'warning'
              ? 'bg-amber-950/95 border-amber-500/50 text-amber-200'
              : 'bg-cyan-950/95 border-cyan-500/50 text-cyan-200'
          }`}
        >
          {toastMessage.type === 'success' && <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />}
          {toastMessage.type === 'error' && <AlertCircle className="h-5 w-5 text-rose-400 shrink-0" />}
          {toastMessage.type === 'warning' && <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />}
          {toastMessage.type === 'info' && <Info className="h-5 w-5 text-cyan-400 shrink-0" />}
          <span>{toastMessage.text}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ============================================================ */}
      {/* 1. MINIMAL 3-ITEM MODULE HERO CARD: MODULE NAME | NAV BUTTONS | SUMMARY */}
      {/* ============================================================ */}
      <div className="p-3 sm:p-5 pb-0">
        <M2ModuleHeroCard
          moduleName="Global Communication"
          summary="Inter-application messaging, event broadcasting and distributed communications hub."
          onBack={setActiveTab ? () => setActiveTab('dashboard') : undefined}
          backLabel="Dashboard"
          navigationButtons={
            <div className="flex items-center gap-2 flex-wrap">
              <button
                id="btn-comm-quick-dispatch"
                onClick={() => {
                  setActiveSubTab('dispatch');
                  setDispatchStep(1);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all cursor-pointer active:scale-95"
              >
                <Send className="h-3.5 w-3.5" />
                <span>NEW DISPATCH</span>
              </button>
              <button
                id="btn-comm-freeze"
                onClick={handleToggleFreeze}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all cursor-pointer shadow-sm active:scale-95 ${
                  moduleState.isFrozen
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 hover:bg-emerald-900'
                    : 'bg-slate-800 border-slate-700 text-amber-300 hover:bg-slate-750'
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>{moduleState.isFrozen ? 'UNFREEZE' : 'FREEZE'}</span>
              </button>
              <button
                id="btn-comm-rename"
                onClick={() => setShowRenameModal(true)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>RENAME</span>
              </button>
              <button
                id="btn-comm-crash-recovery"
                onClick={handleSimulateCrashRecovery}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-rose-300 border border-rose-900/50 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                title="Engage Autonomic Crash Recovery"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>RECOVERY</span>
              </button>
            </div>
          }
        />

        <div className="mt-3">
          <M2TrackingEcosystemSyncPanel
            activeModule="GLOBAL_COMMUNICATION"
            onNavigateToTab={setActiveTab}
            compact
          />
        </div>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* COMPACT MAIN INTERFACE METRICS (ADJUSTABLE BASE ON SCREEN)        */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mt-3 pt-2.5 border-t border-slate-800/80 w-full">
          <div
            onClick={() => setActiveSubTab('apps')}
            className="bg-slate-900/90 hover:bg-slate-850 p-2.5 rounded-xl border border-slate-800 cursor-pointer transition-all text-center"
          >
            <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">CONNECTED</div>
            <div className="text-xl font-black text-white font-mono">{connectedAppsCount}</div>
          </div>

          <div
            onClick={() => {
              setActiveSubTab('apps');
              setAppStatusFilter('ONLINE');
            }}
            className="bg-slate-900/90 hover:bg-slate-850 p-2.5 rounded-xl border border-slate-800 cursor-pointer transition-all text-center"
          >
            <div className="text-[10px] text-emerald-400 font-mono uppercase tracking-wider">ONLINE</div>
            <div className="text-xl font-black text-emerald-300 font-mono">{onlineAppsCount}</div>
          </div>

          <div
            onClick={() => {
              setActiveSubTab('apps');
              setAppStatusFilter('OFFLINE');
            }}
            className="bg-slate-900/90 hover:bg-slate-850 p-2.5 rounded-xl border border-slate-800 cursor-pointer transition-all text-center"
          >
            <div className="text-[10px] text-rose-400 font-mono uppercase tracking-wider">OFFLINE</div>
            <div className="text-xl font-black text-rose-300 font-mono">{offlineAppsCount}</div>
          </div>

          <div
            onClick={() => setActiveSubTab('history')}
            className="bg-slate-900/90 hover:bg-slate-850 p-2.5 rounded-xl border border-slate-800 cursor-pointer transition-all text-center"
          >
            <div className="text-[10px] text-indigo-400 font-mono uppercase tracking-wider">MESSAGES</div>
            <div className="text-xl font-black text-indigo-300 font-mono">{totalMessagesCount}</div>
          </div>

          <div
            onClick={() => {
              setActiveSubTab('history');
              setHistoryStatusFilter('FAILED');
            }}
            className="bg-slate-900/90 hover:bg-slate-850 p-2.5 rounded-xl border border-slate-800 cursor-pointer transition-all text-center"
          >
            <div className="text-[10px] text-rose-400 font-mono uppercase tracking-wider">FAILED</div>
            <div className="text-xl font-black text-rose-400 font-mono">{failedMessagesCount}</div>
          </div>

          <div
            onClick={() => setActiveSubTab('live-console')}
            className="bg-slate-900/90 hover:bg-slate-850 p-2.5 rounded-xl border border-slate-800 cursor-pointer transition-all text-center"
          >
            <div className="text-[10px] text-amber-400 font-mono uppercase tracking-wider">PENDING</div>
            <div className="text-xl font-black text-amber-300 font-mono">{pendingMessagesCount}</div>
          </div>

          <div
            onClick={() => setActiveSubTab('history')}
            className="bg-slate-900/90 hover:bg-slate-850 p-2.5 rounded-xl border border-slate-800 cursor-pointer transition-all text-center"
          >
            <div className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider">BROADCAST</div>
            <div className="text-xl font-black text-cyan-300 font-mono">{activeBroadcastCount}</div>
          </div>

          <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 text-center">
            <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">HEALTH</div>
            <div
              className={`text-sm font-black font-mono mt-1 ${
                communicationHealthStatus === 'HEALTHY'
                  ? 'text-emerald-400'
                  : communicationHealthStatus === 'WARNING'
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              {communicationHealthStatus}
            </div>
          </div>
        </div>

        {/* Waiting Queue Status Banner */}
        <div
          className={`mt-3 px-4 py-2.5 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
            isAwaitingNewAppRegistration
              ? 'bg-amber-950/35 border-amber-400/70 text-amber-100'
              : 'bg-emerald-950/35 border-emerald-400/70 text-emerald-100'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {isAwaitingNewAppRegistration ? (
              <Clock className="h-4 w-4 text-amber-300 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
            )}
            <div className="text-xs font-mono">
              <span className="font-black uppercase tracking-wider">
                {isAwaitingNewAppRegistration
                  ? 'AWAITING NEW APP REGISTRATION'
                  : `${realRegisteredAppsCount} REAL APP${realRegisteredAppsCount === 1 ? '' : 'S'} REGISTERED`}
              </span>
              <span className="ml-2 text-[11px] opacity-90">
                {isAwaitingNewAppRegistration
                  ? connectedAppsCount > 0
                    ? `Test entries trimmed to ${connectedAppsCount} standby node. Newly registered applications will appear here automatically.`
                    : 'Zero test entries loaded in production. Waiting for the first real application registration.'
                  : 'Synchronized with the M2 Master central registry.'}
              </span>
            </div>
          </div>
          <span
            className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg border whitespace-nowrap ${
              isAwaitingNewAppRegistration
                ? 'bg-amber-500/15 border-amber-400/70 text-amber-200'
                : 'bg-emerald-500/15 border-emerald-400/70 text-emerald-200'
            }`}
          >
            {isAwaitingNewAppRegistration ? 'STANDBY QUEUE ACTIVE' : 'LIVE REGISTRY SYNC'}
          </span>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="border-b border-slate-800 bg-slate-900/60 px-6 py-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'dashboard', label: 'SECTION 01: DASHBOARD', icon: LayoutDashboard },
            { id: 'overview', label: 'OVERVIEW & QUICK BROADCAST', icon: Globe },
            { id: 'dispatch', label: 'DISPATCH COMPOSER', icon: Send },
            { id: 'remote-control', label: 'REMOTE CONTROL (ZERO-TRUST)', icon: Radio },
            { id: 'apps', label: `CONNECTED APPS (${connectedAppsCount})`, icon: Smartphone },
            { id: 'groups', label: `APP GROUPS (${groups.length})`, icon: Users },
            { id: 'live-console', label: `LIVE CONSOLE & QUEUE (${pendingMessagesCount})`, icon: Terminal },
            { id: 'history', label: `MESSAGE HISTORY (${totalMessagesCount})`, icon: FileText },
            { id: 'ai-assistant', label: 'AI COMMUNICATION ASSISTANT', icon: Sparkles },
            { id: 'governance', label: 'GOVERNANCE & SNAPSHOTS', icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`comm-tab-${tab.id}`}
                onClick={() => setActiveSubTab(tab.id as SubNavTab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* ════════════════════════════════════════════════════════════════ */}
        {/* SECTION 01: DASHBOARD (DEFAULT LANDING) */}
        {/* ════════════════════════════════════════════════════════════════ */}
        {activeSubTab === 'dashboard' && (
          <M2GlobalCommDashboardSection
            moduleState={moduleState}
            apps={apps}
            groups={groups}
            messages={messages}
            acks={acks}
            queue={queue}
            auditLogs={auditLogs}
            onNavigateSubTab={(tab) => setActiveSubTab(tab)}
            onQuickPing={handlePingApp}
            onRetryQueueItem={handleRetryQueueItem}
            onReconnectApp={handleReconnectApp}
            onTriggerEmergency={handleTriggerEmergency}
            onShowToast={showToast}
            onSelectMessageDetails={(msg) => {
              setSelectedMessageForDetails(msg);
              setActiveSubTab('history');
            }}
          />
        )}

        {/* ════════════════════════════════════════════════════════════════ */}
        {/* SUBTAB 2: OVERVIEW & QUICK BROADCAST */}
        {/* ════════════════════════════════════════════════════════════════ */}
        {activeSubTab === 'overview' && (
          <div className="space-y-6">
            {/* Quick Actions Hero Bento */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Card 1: Global Broadcast Quick Launcher */}
              <div className="bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-900 border border-indigo-500/30 p-5 rounded-2xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-indigo-400 flex items-center gap-1.5">
                    <Globe className="h-4 w-4" /> MODE 01: GLOBAL BROADCAST
                  </span>
                  <span className="text-[10px] font-mono bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded">
                    11 APPS
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">Universal System Notice</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  Send verified broadcast messages to all online and mobile runtimes with zero-trust signature integrity.
                </p>
                <button
                  onClick={() => {
                    setDispatchMode('GLOBAL_BROADCAST');
                    setDispatchTargetId('GRP-ALL');
                    setDispatchType('SYSTEM_ANNOUNCEMENT');
                    setActiveSubTab('dispatch');
                    setDispatchStep(1);
                  }}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>COMPOSE GLOBAL BROADCAST</span>
                </button>
              </div>

              {/* Card 2: Production Cluster Update / Notification */}
              <div className="bg-gradient-to-br from-cyan-950/40 via-slate-900 to-slate-900 border border-cyan-500/30 p-5 rounded-2xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-cyan-400 flex items-center gap-1.5">
                    <Layers className="h-4 w-4" /> MODE 03: APPLICATION GROUP
                  </span>
                  <span className="text-[10px] font-mono bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded">
                    8 GROUPS
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">Targeted Group Messaging</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  Dispatch notices to specific application cohorts (Production, Dev, Web, Android, iOS, Windows, Container).
                </p>
                <button
                  onClick={() => {
                    setDispatchMode('APPLICATION_GROUP');
                    setDispatchTargetId('GRP-PROD');
                    setDispatchType('MAINTENANCE');
                    setActiveSubTab('dispatch');
                    setDispatchStep(1);
                  }}
                  className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>TARGET APP GROUP</span>
                </button>
              </div>

              {/* Card 3: Safe Restart Request Flow */}
              <div className="bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/30 p-5 rounded-2xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1.5">
                    <Power className="h-4 w-4" /> RESTART REQUEST ENGINE
                  </span>
                  <span className="text-[10px] font-mono bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded">
                    CONTROLLED
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">Graceful Application Restart</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  Dispatches non-destructive restart requests. Receivers validate and complete session drains independently.
                </p>
                <button
                  onClick={() => {
                    setRestartTargetApp(apps[0]);
                    setShowRestartModal(true);
                  }}
                  className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>REQUEST SAFE RESTART</span>
                </button>
              </div>
            </div>

            {/* Quick Status Stream & Recent Dispatch Table */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Cols: Recent Active Messages */}
              <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <FileText className="h-4 w-4 text-indigo-400" />
                    <span>RECENT ACTIVE TRANSMISSIONS</span>
                  </h3>
                  <button
                    onClick={() => setActiveSubTab('history')}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-mono flex items-center gap-1"
                  >
                    <span>VIEW ALL ({messages.length})</span>
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>

                <div className="space-y-3">
                  {messages.slice(0, 4).map((msg) => (
                    <div
                      key={msg.id}
                      onClick={() => setSelectedMessageForDetails(msg)}
                      className="p-3.5 rounded-xl bg-slate-950/70 hover:bg-slate-950 border border-slate-800/80 hover:border-slate-700 transition-all cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold text-indigo-400">{msg.id}</span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                              {msg.messageType}
                            </span>
                            <span
                              className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                                msg.priority === 'HIGH' || msg.priority === 'CRITICAL'
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {msg.priority}
                            </span>
                          </div>
                          <div className="text-sm font-bold text-white mt-1">{msg.title}</div>
                          <div className="text-xs text-slate-400 line-clamp-1 mt-0.5">{msg.body}</div>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                              msg.status === 'DELIVERED' || msg.status === 'ACKNOWLEDGED'
                                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                                : msg.status === 'QUEUED'
                                ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                          >
                            {msg.status}
                          </span>
                          <div className="text-[10px] font-mono text-slate-500 mt-1">
                            {msg.acknowledgedCount}/{msg.targetCount} Acked
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 1 Col: Live Event Feed */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Terminal className="h-4 w-4 text-emerald-400" />
                      <span>LIVE TELEMETRY STREAM</span>
                    </h3>
                    <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                      STREAMING
                    </span>
                  </div>

                  <div className="space-y-2 font-mono text-xs max-h-72 overflow-y-auto pr-1">
                    {liveEvents.map((evt) => (
                      <div key={evt.id} className="p-2 rounded-lg bg-slate-950 border border-slate-800/80 text-[11px]">
                        <div className="flex items-center justify-between text-slate-500 text-[10px] mb-0.5">
                          <span>{evt.time}</span>
                          <span
                            className={`font-bold ${
                              evt.type === 'ACK'
                                ? 'text-emerald-400'
                                : evt.type === 'OUTBOUND'
                                ? 'text-indigo-400'
                                : evt.type === 'DROP'
                                ? 'text-rose-400'
                                : 'text-cyan-400'
                            }`}
                          >
                            [{evt.type}]
                          </span>
                        </div>
                        <div className="text-slate-300 leading-snug">{evt.message}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setActiveSubTab('live-console')}
                  className="w-full mt-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                >
                  <Terminal className="h-3.5 w-3.5 text-indigo-400" />
                  <span>OPEN FULL INTERACTIVE CONSOLE</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════ */}
        {/* SUBTAB 2: DISPATCH COMPOSER */}
        {/* ════════════════════════════════════════════════════════════════ */}
        {activeSubTab === 'dispatch' && (
          <div className="max-w-4xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            {/* Step Wizard Header */}
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-800">
              {[
                { step: 1, label: '1. COMPOSE' },
                { step: 2, label: '2. VALIDATE TARGETS' },
                { step: 3, label: '3. AUTHORIZE (ZERO-TRUST)' },
                { step: 4, label: '4. DELIVERY STATUS' },
              ].map((st) => (
                <div
                  key={st.step}
                  className={`flex items-center gap-2 text-xs font-mono font-bold ${
                    dispatchStep === st.step
                      ? 'text-indigo-400'
                      : dispatchStep > st.step
                      ? 'text-emerald-400'
                      : 'text-slate-500'
                  }`}
                >
                  <div
                    className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] ${
                      dispatchStep === st.step
                        ? 'bg-indigo-600 text-white'
                        : dispatchStep > st.step
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {dispatchStep > st.step ? <Check className="h-3.5 w-3.5" /> : st.step}
                  </div>
                  <span className="hidden sm:inline">{st.label}</span>
                </div>
              ))}
            </div>

            {/* STEP 1: Compose Message */}
            {dispatchStep === 1 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Mode Selector */}
                  <div>
                    <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5">
                      COMMUNICATION MODE
                    </label>
                    <select
                      value={dispatchMode}
                      onChange={(e) => {
                        const m = e.target.value as CommunicationMode;
                        setDispatchMode(m);
                        if (m === 'GLOBAL_BROADCAST') setDispatchTargetId('GRP-ALL');
                        else if (m === 'APPLICATION_GROUP') setDispatchTargetId('GRP-PROD');
                        else setDispatchTargetId(apps[0]?.id || '');
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 font-mono"
                    >
                      <option value="GLOBAL_BROADCAST">GLOBAL BROADCAST (All Apps)</option>
                      <option value="APPLICATION_GROUP">APPLICATION GROUP</option>
                      <option value="TARGETED_APPLICATION">TARGETED APPLICATION (Single Node)</option>
                    </select>
                  </div>

                  {/* Target Selector */}
                  <div>
                    <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5">
                      TARGET RECIPIENT
                    </label>
                    {dispatchMode === 'GLOBAL_BROADCAST' ? (
                      <div className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-indigo-300 flex items-center justify-between">
                        <span>Universal (11 Connected Apps)</span>
                        <Globe className="h-4 w-4" />
                      </div>
                    ) : dispatchMode === 'APPLICATION_GROUP' ? (
                      <select
                        value={dispatchTargetId}
                        onChange={(e) => setDispatchTargetId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 font-mono"
                      >
                        {groups.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name} ({g.appIds.length} Apps)
                          </option>
                        ))}
                      </select>
                    ) : (
                      <select
                        value={dispatchTargetId}
                        onChange={(e) => setDispatchTargetId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 font-mono"
                      >
                        {apps.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name} [{a.platform} - {a.connectionStatus}]
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Message Type */}
                  <div>
                    <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5">
                      MESSAGE TYPE
                    </label>
                    <select
                      value={dispatchType}
                      onChange={(e) => setDispatchType(e.target.value as CommunicationMessageType)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 font-mono"
                    >
                      <option value="INFORMATION">INFORMATION</option>
                      <option value="WARNING">WARNING</option>
                      <option value="MAINTENANCE">MAINTENANCE</option>
                      <option value="UPDATE_AVAILABLE">UPDATE AVAILABLE</option>
                      <option value="UPGRADE_AVAILABLE">UPGRADE AVAILABLE</option>
                      <option value="BACKUP_REQUEST">BACKUP REQUEST</option>
                      <option value="VERIFICATION_REQUEST">VERIFICATION REQUEST</option>
                      <option value="RESTART_REQUEST">RESTART REQUEST</option>
                      <option value="HEALTH_CHECK_REQUEST">HEALTH CHECK REQUEST</option>
                      <option value="SYSTEM_ANNOUNCEMENT">SYSTEM ANNOUNCEMENT</option>
                      <option value="CUSTOM_AUTHORIZED">CUSTOM AUTHORIZED MESSAGE</option>
                    </select>
                  </div>

                  {/* Priority */}
                  <div>
                    <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5">
                      TRANSMISSION PRIORITY
                    </label>
                    <select
                      value={dispatchPriority}
                      onChange={(e) => setDispatchPriority(e.target.value as CommunicationPriority)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 font-mono"
                    >
                      <option value="LOW">LOW</option>
                      <option value="NORMAL">NORMAL</option>
                      <option value="HIGH">HIGH (Urgent)</option>
                      <option value="CRITICAL">CRITICAL</option>
                      <option value="EMERGENCY">EMERGENCY</option>
                    </select>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5">
                    MESSAGE TITLE / SUBJECT
                  </label>
                  <input
                    type="text"
                    value={dispatchTitle}
                    onChange={(e) => setDispatchTitle(e.target.value)}
                    placeholder="e.g., Scheduled Maintenance Window / Hot-Reload Invalidation"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:border-indigo-500"
                  />
                </div>

                {/* Body */}
                <div>
                  <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5">
                    MESSAGE BODY / INSTRUCTION PAYLOAD
                  </label>
                  <textarea
                    rows={4}
                    value={dispatchBody}
                    onChange={(e) => setDispatchBody(e.target.value)}
                    placeholder="Provide details, timing, policy instructions, or commands to be validated by recipient runtimes..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-white placeholder:text-slate-600 focus:border-indigo-500 font-sans"
                  />
                </div>

                {/* Flags */}
                <div className="flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dispatchRequireAck}
                      onChange={(e) => setDispatchRequireAck(e.target.checked)}
                      className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-0"
                    />
                    <span>Require Application Acknowledgement (ACK)</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dispatchRequireVerify}
                      onChange={(e) => setDispatchRequireVerify(e.target.checked)}
                      className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-0"
                    />
                    <span>Zero-Trust Cryptographic Signature Verification</span>
                  </label>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={handleStartDispatch}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 cursor-pointer"
                  >
                    <span>NEXT: VALIDATE TARGETS</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Validate Target Cohorts */}
            {dispatchStep === 2 && (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">SELECTED MODE:</span>
                    <span className="text-indigo-300 font-bold">{dispatchMode}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">MESSAGE TYPE:</span>
                    <span className="text-cyan-300 font-bold">{dispatchType}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">PRIORITY LEVEL:</span>
                    <span className="text-amber-300 font-bold">{dispatchPriority}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">SUBJECT:</span>
                    <span className="text-white font-bold">{dispatchTitle}</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-mono font-bold text-slate-300 mb-2">TARGET APPLICATION RUNTIMES:</h4>
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {apps
                      .filter((a) => {
                        if (dispatchMode === 'GLOBAL_BROADCAST') return true;
                        if (dispatchMode === 'APPLICATION_GROUP') {
                          const g = groups.find((grp) => grp.id === dispatchTargetId);
                          return g ? g.appIds.includes(a.id) : true;
                        }
                        return a.id === dispatchTargetId;
                      })
                      .map((targetApp) => (
                        <div
                          key={targetApp.id}
                          className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                targetApp.connectionStatus === 'ONLINE' ? 'bg-emerald-400' : 'bg-rose-400'
                              }`}
                            />
                            <span className="font-bold text-slate-200">{targetApp.name}</span>
                            <span className="text-slate-500">({targetApp.id})</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                              {targetApp.platform}
                            </span>
                            <span
                              className={`text-[10px] font-bold ${
                                targetApp.connectionStatus === 'ONLINE' ? 'text-emerald-400' : 'text-amber-400'
                              }`}
                            >
                              {targetApp.connectionStatus}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-slate-800">
                  <button
                    onClick={() => setDispatchStep(1)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                  >
                    BACK
                  </button>
                  <button
                    onClick={() => setDispatchStep(3)}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2"
                  >
                    <span>PROCEED TO AUTHORIZATION</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Authorize (Zero-Trust) */}
            {dispatchStep === 3 && (
              <div className="space-y-5 text-center py-4">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-xl">
                  <ShieldCheck className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Owner Super Admin Authorization Required</h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto mt-1 leading-relaxed">
                    Zero-Trust policies enforce cryptographic signature generation and automatic snapshot creation before
                    transmitting payload across cluster channels.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 max-w-md mx-auto text-left font-mono text-xs space-y-1.5">
                  <div className="text-slate-400">Actor: <span className="text-white">SUPER_ADMIN</span></div>
                  <div className="text-slate-400">Integrity: <span className="text-emerald-400">SHA-256 Validated</span></div>
                  <div className="text-slate-400">Snapshot: <span className="text-cyan-400">Auto-Snapshot (.m2recovery) Prepared</span></div>
                </div>

                <div className="flex justify-center gap-4 pt-4">
                  <button
                    onClick={() => setDispatchStep(2)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                  >
                    BACK
                  </button>
                  <button
                    onClick={handleAuthorizeDispatch}
                    className="px-8 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-black text-xs flex items-center gap-2 shadow-xl shadow-emerald-950/50"
                  >
                    <Send className="h-4 w-4" />
                    <span>AUTHORIZE & DISPATCH NOW</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Results */}
            {dispatchStep === 4 && (
              <div className="space-y-6 text-center py-6">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-xl">
                  <CheckCheck className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Transmission Successful</h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                    Payload has been queued and delivered to active runtimes. Acknowledgements are currently streaming in.
                  </p>
                </div>

                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => {
                      setDispatchTitle('');
                      setDispatchBody('');
                      setDispatchStep(1);
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                  >
                    COMPOSE ANOTHER
                  </button>
                  <button
                    onClick={() => setActiveSubTab('history')}
                    className="px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                  >
                    VIEW IN HISTORY
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════ */}
        {/* SUBTAB 3: CONNECTED APPLICATIONS REGISTRY */}
        {/* ════════════════════════════════════════════════════════════════ */}
        {activeSubTab === 'apps' && (
          <div className="space-y-4">
            {/* Filters Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
              <div className="relative w-full sm:w-72">
                <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  placeholder="Search application ID or name..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-slate-600 focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={appPlatformFilter}
                  onChange={(e) => setAppPlatformFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                >
                  <option value="ALL">All Platforms</option>
                  <option value="WEB">Web</option>
                  <option value="ANDROID">Android</option>
                  <option value="IOS">iOS</option>
                  <option value="WINDOWS">Windows</option>
                  <option value="CONTAINER">Container</option>
                </select>

                <select
                  value={appStatusFilter}
                  onChange={(e) => setAppStatusFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="ONLINE">Online</option>
                  <option value="OFFLINE">Offline</option>
                  <option value="DEGRADED">Degraded</option>
                </select>
              </div>
            </div>

            {/* Registration Queue Banner inside Connected Apps Tab */}
            {isAwaitingNewAppRegistration && (
              <div className="bg-amber-950/35 border-2 border-amber-400/70 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Radio className="h-4 w-4 text-amber-300 shrink-0" />
                  <div>
                    <div className="text-xs font-mono font-black uppercase tracking-wider text-amber-200">
                      AWAITING NEW APP REGISTRATION
                    </div>
                    <div className="text-[11px] text-amber-100/85">
                      {connectedAppsCount > 0
                        ? `Only ${connectedAppsCount} standby test app is kept for verification. All other mock apps were removed; newly registered apps will join automatically.`
                        : 'Production deployment starts clean with 0 test apps. Waiting for the first real registered application.'}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg border border-amber-400/70 bg-amber-500/15 text-amber-200 whitespace-nowrap">
                  QUEUE: WAITING
                </span>
              </div>
            )}

            {/* Apps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredApps.map((app) => (
                <div
                  key={app.id}
                  className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4.5 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              app.connectionStatus === 'ONLINE'
                                ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                                : app.connectionStatus === 'DEGRADED'
                                ? 'bg-amber-400'
                                : 'bg-rose-500'
                            }`}
                          />
                          <span className="text-xs font-mono font-bold text-slate-300">{app.id}</span>
                        </div>
                        <h4 className="text-sm font-bold text-white mt-1">{app.name}</h4>
                      </div>

                      <span
                        className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${
                          app.connectionStatus === 'ONLINE'
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                            : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                        }`}
                      >
                        {app.connectionStatus}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 my-3 p-2.5 rounded-xl bg-slate-950 font-mono text-[11px]">
                      <div>
                        <span className="text-slate-500 block text-[10px]">PLATFORM:</span>
                        <span className="text-slate-200 font-bold">{app.platform}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">VERSION:</span>
                        <span className="text-slate-200 font-bold">V{app.version}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">LATENCY:</span>
                        <span className="text-indigo-300">{app.latencyMs}ms</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">COMM STATUS:</span>
                        <span className="text-cyan-300">{app.communicationStatus}</span>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-400 font-mono flex items-center justify-between">
                      <span>Last Seen: {app.lastCommunication}</span>
                      <span className="text-emerald-400 flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3" /> Zero-Trust
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setDispatchMode('TARGETED_APPLICATION');
                        setDispatchTargetId(app.id);
                        setActiveSubTab('dispatch');
                        setDispatchStep(1);
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-[11px] font-bold flex items-center justify-center gap-1 transition-all"
                    >
                      <Send className="h-3 w-3" />
                      <span>MESSAGE</span>
                    </button>
                    <button
                      onClick={() => handlePingApp(app)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold"
                      title="Heartbeat Ping"
                    >
                      <Activity className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => {
                        setRestartTargetApp(app);
                        setShowRestartModal(true);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] font-bold"
                      title="Request Restart"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════ */}
        {/* SUBTAB 4: APPLICATION GROUPS */}
        {/* ════════════════════════════════════════════════════════════════ */}
        {activeSubTab === 'groups' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white">Application Target Cohorts</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Groups reference existing application identities without duplicating records.
                </p>
              </div>
              <button
                onClick={() => setShowNewGroupModal(true)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-all"
              >
                <Users className="h-3.5 w-3.5" />
                <span>CREATE CUSTOM GROUP</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groups.map((grp) => (
                <div key={grp.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-indigo-400">{grp.id}</span>
                        {grp.isSystemGroup && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                            SYSTEM
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-white mt-1">{grp.name}</h4>
                    </div>

                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {grp.appIds.length} APPS
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">{grp.description}</p>

                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                    <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1.5">
                      Included Application Nodes:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {grp.appIds.map((appId) => {
                        const matchedApp = apps.find((a) => a.id === appId);
                        return (
                          <span
                            key={appId}
                            className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700"
                          >
                            {matchedApp ? matchedApp.name : appId}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => {
                        setDispatchMode('APPLICATION_GROUP');
                        setDispatchTargetId(grp.id);
                        setActiveSubTab('dispatch');
                        setDispatchStep(1);
                      }}
                      className="px-4 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-xs font-bold flex items-center gap-1.5 transition-all"
                    >
                      <Send className="h-3 w-3" />
                      <span>BROADCAST TO {grp.code}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════ */}
        {/* SUBTAB 5: LIVE CONSOLE & QUEUE */}
        {/* ════════════════════════════════════════════════════════════════ */}
        {activeSubTab === 'live-console' && (
          <div className="space-y-6">
            {/* Top: Active Retention & Retry Queue */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Clock className="h-4 w-4 text-amber-400" />
                    <span>CONTROLLED RETRY & RETENTION QUEUE ({queue.length})</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Messages queued for unreachable/offline nodes. Automatically retries with exponential backoff.
                  </p>
                </div>
              </div>

              {queue.length === 0 ? (
                <div className="text-center py-8 text-xs font-mono text-slate-500">
                  QUEUE CLEAR • All message payloads delivered successfully.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {queue.map((qItem) => (
                    <div
                      key={qItem.id}
                      className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-indigo-400">{qItem.messageId}</span>
                          <span className="text-white font-bold">{qItem.messageTitle}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                            {qItem.status}
                          </span>
                        </div>
                        <div className="text-slate-400 text-[11px] mt-1">
                          Target: <span className="text-slate-200">{qItem.appName}</span> ({qItem.appId}) • Attempts: {qItem.attemptCount}/{qItem.maxAttempts}
                        </div>
                        {qItem.lastError && (
                          <div className="text-rose-400 text-[10px] mt-0.5">Cause: {qItem.lastError}</div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        <button
                          onClick={() => handleRetryQueueItem(qItem)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>RETRY NOW</span>
                        </button>
                        <button
                          onClick={() => {
                            setQueue((prev) => prev.filter((q) => q.id !== qItem.id));
                            showToast(`Canceled queue item ${qItem.id}`, 'info');
                          }}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-300"
                          title="Cancel Message"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom: Inbound & Outbound Event Stream */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-emerald-400" />
                  <span>BIDIRECTIONAL COMMUNICATION LOG</span>
                </h3>
                <span className="text-xs font-mono text-slate-400">Zero-Trust Protected Channels</span>
              </div>

              <div className="space-y-2 font-mono text-xs max-h-96 overflow-y-auto">
                {liveEvents.map((evt) => (
                  <div key={evt.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] flex items-start gap-3">
                    <span className="text-slate-500 shrink-0">{evt.time}</span>
                    <span
                      className={`font-bold px-1.5 py-0.5 rounded text-[10px] shrink-0 ${
                        evt.type === 'ACK'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : evt.type === 'OUTBOUND'
                          ? 'bg-indigo-500/20 text-indigo-300'
                          : evt.type === 'DROP'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-cyan-500/20 text-cyan-300'
                      }`}
                    >
                      {evt.type}
                    </span>
                    <span className="text-slate-300 leading-snug">{evt.message}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════ */}
        {/* SUBTAB 6: MESSAGE HISTORY & ACKNOWLEDGEMENTS */}
        {/* ════════════════════════════════════════════════════════════════ */}
        {activeSubTab === 'history' && (
          <div className="space-y-4">
            {/* History Filters */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
              <div className="relative w-full sm:w-72">
                <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Search message ID or subject..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-slate-600 focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={historyTypeFilter}
                  onChange={(e) => setHistoryTypeFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                >
                  <option value="ALL">All Types</option>
                  <option value="MAINTENANCE">Maintenance</option>
                  <option value="HEALTH_CHECK_REQUEST">Health Check</option>
                  <option value="UPDATE_AVAILABLE">Update Available</option>
                  <option value="RESTART_REQUEST">Restart Request</option>
                  <option value="SYSTEM_ANNOUNCEMENT">Announcement</option>
                </select>

                <select
                  value={historyStatusFilter}
                  onChange={(e) => setHistoryStatusFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="ACKNOWLEDGED">Acknowledged</option>
                  <option value="QUEUED">Queued</option>
                </select>
              </div>
            </div>

            {/* History Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse font-sans text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/80 font-mono text-[11px] text-slate-400">
                      <th className="py-3 px-4">MSG ID</th>
                      <th className="py-3 px-4">TYPE</th>
                      <th className="py-3 px-4">SUBJECT & TARGET</th>
                      <th className="py-3 px-4">TIMESTAMP</th>
                      <th className="py-3 px-4">DELIVERY / ACKS</th>
                      <th className="py-3 px-4">STATUS</th>
                      <th className="py-3 px-4 text-right">ACTION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {filteredMessages.map((msg) => (
                      <tr key={msg.id} className="hover:bg-slate-850/50 transition-all">
                        <td className="py-3 px-4 font-bold text-indigo-400">{msg.id}</td>
                        <td className="py-3 px-4">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                            {msg.messageType}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-sans">
                          <div className="font-bold text-white">{msg.title}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{msg.targetLabel}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-400 text-[11px]">
                          {new Date(msg.createdTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-20 bg-slate-800 h-2 rounded-full overflow-hidden">
                              <div
                                className="bg-emerald-400 h-full rounded-full"
                                style={{ width: `${(msg.acknowledgedCount / msg.targetCount) * 100}%` }}
                              />
                            </div>
                            <span className="text-[11px] text-slate-300">
                              {msg.acknowledgedCount}/{msg.targetCount}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                              msg.status === 'DELIVERED' || msg.status === 'ACKNOWLEDGED'
                                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                                : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                            }`}
                          >
                            {msg.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setSelectedMessageForDetails(msg)}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold"
                          >
                            DETAILS
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════ */}
        {/* SUBTAB 7: AI COMMUNICATION ASSISTANT */}
        {/* ════════════════════════════════════════════════════════════════ */}
        {activeSubTab === 'ai-assistant' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-xl bg-indigo-600 text-white">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">AI-Assisted Communication Engine</h3>
                  <p className="text-xs text-slate-400">
                    Draft messages, analyze cluster deliverability, diagnose offline nodes, and generate enterprise compliance summaries.
                  </p>
                </div>
              </div>

              {/* Predefined Action Chips */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4">
                {aiSuggestions.map((sug) => (
                  <div
                    key={sug.id}
                    onClick={() => handleRunAiAssistance(sug.actionType, sug.title)}
                    className="p-3.5 rounded-xl bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-indigo-500/50 cursor-pointer transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-indigo-300 mb-1 flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                        <span>{sug.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug">{sug.text}</p>
                    </div>
                    <span className="text-[10px] font-mono text-indigo-400 mt-2 block font-bold">RUN WITH AI →</span>
                  </div>
                ))}
              </div>

              {/* Custom Prompt Box */}
              <div className="mt-4 pt-4 border-t border-slate-800/80">
                <label className="block text-xs font-mono font-bold text-slate-300 mb-2">
                  CUSTOM INSTRUCTION / PROMPT TO AI:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="e.g. Draft an urgent cache invalidation notice to all Web Apps..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-slate-600 focus:border-indigo-500"
                    onKeyDown={(e) => e.key === 'Enter' && handleRunAiAssistance(undefined, aiPrompt)}
                  />
                  <button
                    disabled={aiIsThinking}
                    onClick={() => handleRunAiAssistance(undefined, aiPrompt)}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30 disabled:opacity-50"
                  >
                    {aiIsThinking ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    <span>EXECUTE</span>
                  </button>
                </div>
              </div>
            </div>

            {/* AI Output Console */}
            {aiLogOutput && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-mono font-bold text-indigo-400 flex items-center gap-2">
                    <Terminal className="h-4 w-4" /> AI SYNTHESIS & OUTPUT REPORT
                  </h4>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(aiLogOutput);
                      showToast('Copied AI output to clipboard', 'info');
                    }}
                    className="text-xs text-slate-400 hover:text-white font-mono flex items-center gap-1"
                  >
                    <Copy className="h-3 w-3" /> COPY
                  </button>
                </div>
                <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {aiLogOutput}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════ */}
        {/* SUBTAB 8: GOVERNANCE & SNAPSHOTS */}
        {/* ════════════════════════════════════════════════════════════════ */}
        {activeSubTab === 'governance' && (
          <div className="space-y-6">
            {/* Snapshots & Restore Points */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Shield className="h-4 w-4 text-emerald-400" />
                    <span>AUTOMATIC SNAPSHOTS & RESTORE POINTS (.m2recovery)</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Automatically created prior to every state-changing dispatch, group modification, or freeze toggle.
                  </p>
                </div>

                <button
                  onClick={() => createAutoSnapshot('OP-MANUAL-SNAP', 'Manual Super Admin Snapshot')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="h-3 w-3" />
                  <span>CREATE SNAPSHOT</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {snapshots.map((snap) => (
                  <div
                    key={snap.id}
                    className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-emerald-400">{snap.id}</span>
                        <span className="text-white">{snap.description}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">
                        Op: {snap.operationId} • Checksum: {snap.checksum} • Triggered by: {snap.triggeredBy}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-slate-400 block">
                        {new Date(snap.timestamp).toLocaleString()}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 inline-block mt-1">
                        VERIFIED
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audit History Ledger */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <FileText className="h-4 w-4 text-indigo-400" />
                    <span>IMMUTABLE COMMUNICATION AUDIT LEDGER</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Cryptographically hashed ledger recording all dispatches, authorizations, and retries.
                  </p>
                </div>
              </div>

              <div className="space-y-2 font-mono text-xs max-h-80 overflow-y-auto">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-400">{log.id}</span>
                        <span className="font-bold text-white">{log.action}</span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                            log.severity === 'SUCCESS'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : log.severity === 'WARNING'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-indigo-500/20 text-indigo-300'
                          }`}
                        >
                          {log.severity}
                        </span>
                      </div>
                      <div className="text-slate-300 font-sans mt-0.5">{log.details}</div>
                      <div className="text-slate-500 text-[10px] mt-0.5">Target: {log.target} • Hash: {log.integrityHash}</div>
                    </div>

                    <span className="text-[10px] text-slate-500 shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════ */}
        {/* SUBTAB: M2 REMOTE CONTROL CAPABILITY (ZERO-TRUST PIPELINE) */}
        {/* ════════════════════════════════════════════════════════════════ */}
        {activeSubTab === 'remote-control' && (
          <M2RemoteControlSubView
            onShowToast={showToast}
            onNavigateToTab={setActiveTab}
          />
        )}
      </div>

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* MODAL: MESSAGE DETAILS & ACKNOWLEDGEMENTS DRAWER */}
      {/* ════════════════════════════════════════════════════════════════ */}
      {selectedMessageForDetails && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono font-bold text-indigo-400">
                  {selectedMessageForDetails.id}
                </span>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {selectedMessageForDetails.messageType}
                </span>
              </div>
              <button
                onClick={() => setSelectedMessageForDetails(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <h4 className="text-base font-bold text-white">{selectedMessageForDetails.title}</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800">
                  {selectedMessageForDetails.body}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 p-3 bg-slate-950 rounded-xl font-mono text-xs">
                <div>Sender: <span className="text-slate-200">{selectedMessageForDetails.sender}</span></div>
                <div>Target: <span className="text-indigo-300">{selectedMessageForDetails.targetLabel}</span></div>
                <div>Priority: <span className="text-amber-300">{selectedMessageForDetails.priority}</span></div>
                <div>Created: <span className="text-slate-400">{new Date(selectedMessageForDetails.createdTimestamp).toLocaleString()}</span></div>
                <div>Status: <span className="text-emerald-400 font-bold">{selectedMessageForDetails.status}</span></div>
                <div>Hash: <span className="text-slate-500 truncate">{selectedMessageForDetails.integrityHash}</span></div>
              </div>

              <div>
                <h5 className="text-xs font-mono font-bold text-slate-300 mb-2">
                  APPLICATION ACKNOWLEDGEMENTS ({selectedMessageForDetails.acknowledgedCount}/{selectedMessageForDetails.targetCount}):
                </h5>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {acks
                    .filter((a) => a.messageId === selectedMessageForDetails.id)
                    .map((ack) => (
                      <div
                        key={ack.id}
                        className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 font-mono text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white">{ack.appName}</span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                              ack.status === 'COMPLETED'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-cyan-500/20 text-cyan-300'
                            }`}
                          >
                            {ack.status}
                          </span>
                        </div>
                        {ack.details && <div className="text-slate-400 text-[11px] mt-1 font-sans">{ack.details}</div>}
                        <div className="text-slate-500 text-[10px] mt-0.5 flex items-center justify-between">
                          <span>Op ID: {ack.operationId}</span>
                          <span>Latency: {ack.latencyMs}ms</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-800">
              <button
                onClick={() => setSelectedMessageForDetails(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* MODAL: SAFE RESTART REQUEST */}
      {/* ════════════════════════════════════════════════════════════════ */}
      {showRestartModal && restartTargetApp && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/30 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-400">
              <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/40">
                <RotateCcw className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Authorized Restart Request</h3>
                <span className="text-xs font-mono text-amber-300">Non-Destructive • Policy Verified</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              M2-AI-Master will dispatch a graceful restart request to <strong className="text-white">{restartTargetApp.name}</strong> ({restartTargetApp.id}). The receiving application independently validates active transactions before recycling its process.
            </p>

            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5">RESTART REASON / OPERATION ID</label>
              <input
                type="text"
                value={restartReason}
                onChange={(e) => setRestartReason(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setShowRestartModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
              >
                CANCEL
              </button>
              <button
                onClick={handleExecuteRestartRequest}
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-950/50"
              >
                <Power className="h-3.5 w-3.5" />
                <span>AUTHORIZE RESTART</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* MODAL: RENAME ENGINE */}
      {/* ════════════════════════════════════════════════════════════════ */}
      {showRenameModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Copy className="h-4 w-4 text-indigo-400" />
              <span>Module 007 Visible Rename Engine</span>
            </h3>

            <p className="text-xs text-slate-400">
              Update the visible display name of Module 007. The permanent technical ID (<span className="text-indigo-400 font-mono">GLOBAL-COMMUNICATION-CENTER-MODULE-001</span>) remains unchanged.
            </p>

            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5">VISIBLE NAME</label>
              <input
                type="text"
                value={newModuleName}
                onChange={(e) => setNewModuleName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setShowRenameModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
              >
                CANCEL
              </button>
              <button
                onClick={handleRename}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
              >
                SAVE NAME
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* MODAL: CREATE APPLICATION GROUP */}
      {/* ════════════════════════════════════════════════════════════════ */}
      {showNewGroupModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="h-4 w-4 text-indigo-400" />
              <span>Create Application Group</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 mb-1">GROUP NAME</label>
                <input
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="e.g. STAGING APPS"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 mb-1">GROUP CODE (UNIQUE)</label>
                <input
                  type="text"
                  value={newGroupCode}
                  onChange={(e) => setNewGroupCode(e.target.value.toUpperCase())}
                  placeholder="e.g. STAGING"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 mb-1">DESCRIPTION</label>
                <input
                  type="text"
                  value={newGroupDesc}
                  onChange={(e) => setNewGroupDesc(e.target.value)}
                  placeholder="Short description..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 mb-1">SELECT MEMBER APPS</label>
                <div className="space-y-1 max-h-36 overflow-y-auto p-2 bg-slate-950 rounded-xl border border-slate-800">
                  {apps.map((app) => (
                    <label key={app.id} className="flex items-center gap-2 text-xs text-slate-300 p-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newGroupAppIds.includes(app.id)}
                        onChange={(e) => {
                          if (e.target.checked) setNewGroupAppIds([...newGroupAppIds, app.id]);
                          else setNewGroupAppIds(newGroupAppIds.filter((id) => id !== app.id));
                        }}
                        className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0"
                      />
                      <span>{app.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setShowNewGroupModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
              >
                CANCEL
              </button>
              <button
                onClick={handleCreateGroup}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
              >
                SAVE GROUP
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
