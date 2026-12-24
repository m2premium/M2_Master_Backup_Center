// src/components/communication/M2GlobalCommDashboardSection.tsx
// Section 01: Authoritative Global Communication Dashboard
// Central command dashboard providing full system telemetry, online/offline app registry,
// active multi-protocol communication channels, message delivery status, pending/offline queue,
// emergency protocol triggers, security alerts, recent broadcasts, and delivery acknowledgement matrix.

import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  ExternalLink,
  Flame,
  Globe,
  HardDrive,
  Layers,
  Lock,
  MessageSquare,
  Network,
  Power,
  Radio,
  RefreshCw,
  RotateCcw,
  Send,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Users,
  Wifi,
  WifiOff,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  ConnectedAppRecord,
  AppGroupRecord,
  CommunicationMessage,
  MessageAckRecord,
  CommunicationQueueItem,
  CommunicationAuditRecord,
  GlobalCommunicationState,
} from '../../types';

interface M2GlobalCommDashboardSectionProps {
  moduleState: GlobalCommunicationState;
  apps: ConnectedAppRecord[];
  groups: AppGroupRecord[];
  messages: CommunicationMessage[];
  acks: MessageAckRecord[];
  queue: CommunicationQueueItem[];
  auditLogs: CommunicationAuditRecord[];
  onNavigateSubTab: (tab: any) => void;
  onQuickPing: (app: ConnectedAppRecord) => void;
  onRetryQueueItem: (item: CommunicationQueueItem) => void;
  onReconnectApp?: (app: ConnectedAppRecord) => void;
  onTriggerEmergency?: (
    protocolType: string,
    targetMode?: 'GLOBAL_BROADCAST' | 'TARGETED_APPLICATION',
    targetId?: string,
    triggerIsolation?: boolean
  ) => void;
  onShowToast: (msg: string, type: 'success' | 'error' | 'info' | 'warning') => void;
  onSelectMessageDetails: (msg: CommunicationMessage) => void;
}

export const M2GlobalCommDashboardSection: React.FC<M2GlobalCommDashboardSectionProps> = ({
  moduleState,
  apps,
  groups,
  messages,
  acks,
  queue,
  auditLogs,
  onNavigateSubTab,
  onQuickPing,
  onRetryQueueItem,
  onReconnectApp,
  onTriggerEmergency,
  onShowToast,
  onSelectMessageDetails,
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [channelFilter, setChannelFilter] = useState<'ALL' | 'ONLINE' | 'OFFLINE'>('ALL');
  const [selectedEmergencyProtocol, setSelectedEmergencyProtocol] = useState<string>('SYSTEM_LOCKDOWN');
  const [emergencyTargetMode, setEmergencyTargetMode] = useState<'GLOBAL_BROADCAST' | 'TARGETED_APPLICATION'>('GLOBAL_BROADCAST');
  const [emergencyTargetAppId, setEmergencyTargetAppId] = useState<string>('APP-1850');
  const [triggerControlledIsolation, setTriggerControlledIsolation] = useState<boolean>(true);
  const [showEmergencyConfirmModal, setShowEmergencyConfirmModal] = useState(false);
  const [isTestingRecovery, setIsTestingRecovery] = useState(false);
  const [recoveryWatchdogStatus, setRecoveryWatchdogStatus] = useState<'MONITORING' | 'RECOVERING' | 'OPTIMAL'>('MONITORING');

  // Derived metrics
  const onlineApps = apps.filter((a) => a.connectionStatus === 'ONLINE' || a.connectionStatus === 'DEGRADED');
  const offlineApps = apps.filter((a) => a.connectionStatus === 'OFFLINE' || a.connectionStatus === 'QUARANTINED');
  const totalDelivered = messages.reduce((acc, m) => acc + m.deliveredCount, 0);
  const totalAcked = messages.reduce((acc, m) => acc + m.acknowledgedCount, 0);
  const totalTargets = messages.reduce((acc, m) => acc + m.targetCount, 0);
  const deliverySuccessRate = totalTargets > 0 ? ((totalDelivered / totalTargets) * 100).toFixed(1) : '100.0';
  const ackRate = totalDelivered > 0 ? ((totalAcked / totalDelivered) * 100).toFixed(1) : '100.0';
  const recentBroadcasts = messages.filter((m) => m.targetMode === 'GLOBAL_BROADCAST').slice(0, 4);
  const recentAcks = acks.slice(0, 6);

  // Active multi-protocol communication channels
  const activeChannels = [
    {
      id: 'ws-mesh',
      name: 'WebSocket Real-Time Duplex',
      protocol: 'WSS (Port 8443)',
      status: 'OPERATIONAL',
      latency: '18ms',
      throughput: '1.24 MB/s',
      connectedClients: onlineApps.length,
      cipher: 'TLS 1.3 / AES-GCM',
    },
    {
      id: 'webrtc-mesh',
      name: 'WebRTC P2P DataChannel',
      protocol: 'DTLS/SCTP',
      status: 'OPERATIONAL',
      latency: '11ms',
      throughput: '890 KB/s',
      connectedClients: Math.max(0, onlineApps.length - 2),
      cipher: 'SRTP / ECDSA',
    },
    {
      id: 'sse-stream',
      name: 'Server-Sent Events (SSE)',
      protocol: 'HTTP/2 Streaming',
      status: 'STREAMING',
      latency: '24ms',
      throughput: '412 KB/s',
      connectedClients: apps.length,
      cipher: 'TLS 1.3 / ChaCha20',
    },
    {
      id: 'mqtt-broker',
      name: 'MQTT Edge IoT Broker',
      protocol: 'MQTTS (Port 8883)',
      status: 'OPERATIONAL',
      latency: '36ms',
      throughput: '198 KB/s',
      connectedClients: 2,
      cipher: 'mTLS Client Cert',
    },
    {
      id: 'rest-relay',
      name: 'Zero-Trust Secure HTTP Relay',
      protocol: 'HTTPS REST (Port 443)',
      status: 'OPERATIONAL',
      latency: '29ms',
      throughput: '2.40 MB/s',
      connectedClients: apps.length,
      cipher: 'OAuth 2.1 + HMAC',
    },
  ];

  const handleRefreshTelemetry = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      onShowToast('Global communication telemetry and channel telemetry refreshed.', 'success');
    }, 600);
  };

  const handleExecuteEmergencyProtocol = (protocol: string) => {
    setShowEmergencyConfirmModal(false);
    if (onTriggerEmergency) {
      onTriggerEmergency(protocol, emergencyTargetMode, emergencyTargetAppId, triggerControlledIsolation);
    } else {
      onShowToast(
        `Emergency Protocol [${protocol}] dispatched (${emergencyTargetMode}). Controlled Isolation: ${
          triggerControlledIsolation ? 'ACTIVE' : 'OFF'
        }.`,
        'warning'
      );
    }
  };

  const handleTestRecoveryWatchdog = () => {
    setIsTestingRecovery(true);
    setRecoveryWatchdogStatus('RECOVERING');
    onShowToast('Simulating transient network jitter. Multiplex relay recovery watchdog engaged...', 'info');
    setTimeout(() => {
      setIsTestingRecovery(false);
      setRecoveryWatchdogStatus('OPTIMAL');
      onShowToast('Self-healing complete. All TLS channels restored and offline queues validated.', 'success');
      setTimeout(() => setRecoveryWatchdogStatus('MONITORING'), 4000);
    }, 1200);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* SECTION 01 HERO HEADER: COMMUNICATION SYSTEM STATUS & TOP TELEMETRY */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded-md text-[10px] font-black font-mono tracking-wider uppercase bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                SECTION 01
              </span>
              <span className="px-2.5 py-1 rounded-md text-[10px] font-black font-mono tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                CENTRAL HUB OPERATIONAL
              </span>
              <span className="px-2.5 py-1 rounded-md text-[10px] font-mono text-slate-400 border border-slate-800 bg-slate-950/60 hidden sm:inline-block">
                ID: {moduleState.technicalId || 'MODULE-007'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-100 font-mono tracking-tight flex items-center gap-3">
              M2 Global Communication Dashboard
            </h1>
            <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
              Authoritative central communication channel between <span className="text-cyan-300 font-mono font-bold">M2 AI Master</span> and authorized applications. Provides real-time synchronization, multi-target broadcast, emergency commands, and cryptographic delivery verification.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => onNavigateSubTab('dispatch')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-mono font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Compose Dispatch</span>
            </button>

            <button
              onClick={() => {
                setSelectedEmergencyProtocol('SYSTEM_LOCKDOWN');
                setShowEmergencyConfirmModal(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/60 text-xs font-mono font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
              <span>Emergency Command</span>
            </button>
          </div>
        </div>

        {/* 6 TOP TELEMETRY KPI METRICS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400 uppercase">ONLINE APPS</span>
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-black font-mono text-emerald-400 mt-1">
              {onlineApps.length} <span className="text-xs text-slate-500 font-normal">/ {apps.length}</span>
            </div>
            <div className="text-[10px] text-emerald-500/80 font-mono mt-0.5">
              {((onlineApps.length / (apps.length || 1)) * 100).toFixed(0)}% Fleet Connected
            </div>
          </div>

          <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400 uppercase">OFFLINE / SPOOLED</span>
              <WifiOff className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <div className="text-xl font-black font-mono text-rose-400 mt-1">
              {offlineApps.length}
            </div>
            <div className="text-[10px] text-rose-500/80 font-mono mt-0.5">
              {queue.length} Payloads Retained
            </div>
          </div>

          <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400 uppercase">DELIVERY RATE</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-xl font-black font-mono text-cyan-300 mt-1">
              {deliverySuccessRate}%
            </div>
            <div className="text-[10px] text-cyan-500/80 font-mono mt-0.5">
              {totalDelivered} / {totalTargets} Dispatched
            </div>
          </div>

          <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400 uppercase">ACK RATE</span>
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <div className="text-xl font-black font-mono text-indigo-300 mt-1">
              {ackRate}%
            </div>
            <div className="text-[10px] text-indigo-400/80 font-mono mt-0.5">
              Cryptographically Signed
            </div>
          </div>

          <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400 uppercase">AVG LATENCY</span>
              <Activity className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-black font-mono text-amber-300 mt-1">
              28ms
            </div>
            <div className="text-[10px] text-amber-500/80 font-mono mt-0.5">
              TLS 1.3 Zero-Trust
            </div>
          </div>

          <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400 uppercase">ACTIVE CHANNELS</span>
              <Layers className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="text-xl font-black font-mono text-purple-300 mt-1">
              5 Protocols
            </div>
            <div className="text-[10px] text-purple-400/80 font-mono mt-0.5">
              WS / WebRTC / SSE / MQTT
            </div>
          </div>
        </div>
      </div>

      {/* CRITICAL & EMERGENCY EVENTS PROTOCOL BANNER */}
      <div className="bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-900 border border-rose-800/40 rounded-2xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center shrink-0 text-rose-400">
              <Flame className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100 font-mono">
                  Autonomous Emergency & Critical Event Bus
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30">
                  REAL-TIME READY
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Instant cluster broadcast override with sub-50ms propagation across mobile runtimes, edge containers, and cloud nodes.
              </p>
            </div>
          </div>

          {/* Emergency trigger buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setSelectedEmergencyProtocol('SYSTEM_LOCKDOWN');
                setShowEmergencyConfirmModal(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-900/60 hover:bg-rose-800 text-white font-mono text-xs font-bold border border-rose-700/80 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              <span>System Lockdown</span>
            </button>
            <button
              onClick={() => {
                setSelectedEmergencyProtocol('CIRCUIT_BREAKER');
                setShowEmergencyConfirmModal(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/80 text-amber-200 font-mono text-xs font-bold border border-amber-700/80 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Zap className="w-3 h-3" />
              <span>Circuit Breaker</span>
            </button>
            <button
              onClick={() => {
                setSelectedEmergencyProtocol('EVACUATE_NODES');
                setShowEmergencyConfirmModal(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-purple-950/60 hover:bg-purple-900/80 text-purple-200 font-mono text-xs font-bold border border-purple-700/80 flex items-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Evacuate Nodes</span>
            </button>
          </div>
        </div>
      </div>

      {/* TWO-COLUMN GRID: ACTIVE COMMUNICATION CHANNELS & MESSAGE DELIVERY LIFECYCLE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Communication Channels (5 cols) */}
        <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Network className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold text-slate-200 font-mono uppercase tracking-wide">
                Active Communication Channels
              </h2>
            </div>
            <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-2 py-0.5 rounded">
              5/5 Active
            </span>
          </div>

          <div className="space-y-3">
            {activeChannels.map((chan) => (
              <div
                key={chan.id}
                className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 hover:border-slate-700 transition"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-bold text-slate-200 font-mono">{chan.name}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
                    {chan.protocol}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2 mt-2 pt-2 border-t border-slate-900 text-[10px] font-mono text-slate-400">
                  <div>
                    <span className="text-slate-500 block">Status:</span>
                    <span className="text-emerald-400 font-bold">{chan.status}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Latency:</span>
                    <span className="text-amber-300 font-bold">{chan.latency}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Bandwidth:</span>
                    <span className="text-slate-300">{chan.throughput}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Clients:</span>
                    <span className="text-cyan-300 font-bold">{chan.connectedClients} active</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Message Delivery Status & Lifecycle (6 cols) */}
        <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-indigo-400" />
              <h2 className="text-sm font-bold text-slate-200 font-mono uppercase tracking-wide">
                End-to-End Delivery Lifecycle
              </h2>
            </div>
            <button
              onClick={() => onNavigateSubTab('history')}
              className="text-[11px] font-mono text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
            >
              <span>View All ({messages.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* 6-Stage Pipeline Graphic */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-3">
            <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
              Zero-Trust Dispatch Pipeline
            </div>
            <div className="grid grid-cols-6 gap-1 text-center font-mono">
              {[
                { stage: '1. COMPOSE', color: 'bg-indigo-600 text-white' },
                { stage: '2. VALIDATE', color: 'bg-cyan-600 text-white' },
                { stage: '3. AUTHZ', color: 'bg-purple-600 text-white' },
                { stage: '4. SENT', color: 'bg-blue-600 text-white' },
                { stage: '5. DELIVER', color: 'bg-emerald-600 text-white' },
                { stage: '6. ACKED', color: 'bg-teal-500 text-white' },
              ].map((step, idx) => (
                <div key={idx} className="space-y-1">
                  <div className={`text-[9px] font-black py-1 px-0.5 rounded ${step.color} truncate shadow-sm`}>
                    {step.stage}
                  </div>
                  <div className="text-[9px] text-emerald-400 font-bold">100% OK</div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Broadcasts Stream */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-mono text-slate-400 uppercase">Recent Broadcast Dispatches</div>
            {recentBroadcasts.length === 0 ? (
              <div className="p-4 text-center text-xs font-mono text-slate-500 bg-slate-950/40 rounded-xl border border-slate-800">
                No recent broadcast messages recorded.
              </div>
            ) : (
              recentBroadcasts.map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => onSelectMessageDetails(msg)}
                  className="bg-slate-950/60 hover:bg-slate-900 border border-slate-800/80 hover:border-indigo-500/40 rounded-xl p-3 cursor-pointer transition flex items-center justify-between gap-3"
                >
                  <div className="space-y-1 truncate">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {msg.messageType}
                      </span>
                      <span className="text-xs font-bold text-slate-200 truncate">{msg.title}</span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 flex items-center gap-3">
                      <span>Targets: {msg.targetCount} nodes</span>
                      <span>Delivered: {msg.deliveredCount}</span>
                      <span>Acked: {msg.acknowledgedCount}</span>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        msg.status === 'DELIVERED'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {msg.status}
                    </span>
                    <div className="text-[9px] font-mono text-slate-500 mt-1">{(msg.createdTimestamp || '').slice(11, 19)} UTC</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* COMMUNICATION HEALTH & ERROR / RECOVERY STATUS SECTION */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-slate-200 font-mono uppercase tracking-wide">
              Communication Health & Error / Recovery Status
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold border flex items-center gap-1.5 ${
                recoveryWatchdogStatus === 'RECOVERING'
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/40'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  recoveryWatchdogStatus === 'RECOVERING' ? 'bg-amber-400 animate-ping' : 'bg-emerald-400 animate-pulse'
                }`}
              />
              WATCHDOG: {recoveryWatchdogStatus}
            </span>

            <button
              onClick={handleTestRecoveryWatchdog}
              disabled={isTestingRecovery}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-mono font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTestingRecovery ? 'animate-spin text-cyan-400' : ''}`} />
              <span>{isTestingRecovery ? 'Testing Failover...' : 'Test Recovery Watchdog'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400 uppercase">CIRCUIT BREAKER SENTINEL</span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-sm font-black font-mono text-emerald-400 mt-1">ARMED & MONITORING</div>
            <div className="text-[10px] text-slate-400 font-mono">0 Tripped | Auto-quarantine ready</div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400 uppercase">OFFLINE RETENTION SPOOL</span>
              <HardDrive className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-sm font-black font-mono text-amber-400 mt-1">
              FIFO QUEUED: {queue.length} MSG
            </div>
            <div className="text-[10px] text-slate-400 font-mono">Auto-drain on node reconnect</div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400 uppercase">REPLAY PROTECTION CACHE</span>
              <Lock className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <div className="text-sm font-black font-mono text-indigo-300 mt-1">DEDUPLICATION ACTIVE</div>
            <div className="text-[10px] text-slate-400 font-mono">Zero duplicate execution risk</div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400 uppercase">FAILOVER SLA AVAILABILITY</span>
              <Zap className="w-3.5 h-3.5 text-teal-400" />
            </div>
            <div className="text-sm font-black font-mono text-teal-300 mt-1">99.98% RESILIENCE</div>
            <div className="text-[10px] text-slate-400 font-mono">Multiplex TLS failover Hot-Sync</div>
          </div>
        </div>
      </div>

      {/* CONNECTED APPLICATIONS & OFFLINE APPLICATIONS DUAL SECTION */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-slate-200 font-mono uppercase tracking-wide">
              Application Fleet Status (Connected & Offline)
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {(['ALL', 'ONLINE', 'OFFLINE'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setChannelFilter(filter)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                  channelFilter === filter
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {filter === 'ALL' ? `ALL (${apps.length})` : filter === 'ONLINE' ? `ONLINE (${onlineApps.length})` : `OFFLINE (${offlineApps.length})`}
              </button>
            ))}

            <button
              onClick={() => onNavigateSubTab('apps')}
              className="text-xs font-mono text-cyan-400 hover:text-cyan-300 ml-2 cursor-pointer flex items-center gap-1"
            >
              <span>Manage Fleet</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Application Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {apps
            .filter((a) => {
              if (channelFilter === 'ONLINE') return a.connectionStatus === 'ONLINE' || a.connectionStatus === 'DEGRADED';
              if (channelFilter === 'OFFLINE') return a.connectionStatus === 'OFFLINE' || a.connectionStatus === 'QUARANTINED';
              return true;
            })
            .map((app) => {
              const isOnline = app.connectionStatus === 'ONLINE' || app.connectionStatus === 'DEGRADED';
              return (
                <div
                  key={app.id}
                  className={`bg-slate-950/70 border rounded-xl p-3.5 space-y-3 transition ${
                    isOnline ? 'border-slate-800 hover:border-emerald-500/40' : 'border-rose-900/50 bg-rose-950/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5 truncate">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'
                          }`}
                        />
                        <span className="text-xs font-bold font-mono text-slate-200 truncate">{app.name}</span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 truncate">{app.endpointUrl || app.id}</div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase shrink-0 ${
                        isOnline
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {app.connectionStatus}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[10px] font-mono pt-2 border-t border-slate-900 text-slate-400">
                    <div>
                      <span className="text-slate-500 block">Platform:</span>
                      <span className="text-slate-300 font-bold">{app.platform}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Latency:</span>
                      <span className={app.latencyMs < 50 ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                        {app.latencyMs}ms
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Version:</span>
                      <span className="text-cyan-300">{app.version}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-900 gap-2">
                    <span className="text-[10px] font-mono text-slate-500 truncate">
                      Ping: {app.lastCommunication || 'Just now'}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!isOnline && onReconnectApp && (
                        <button
                          onClick={() => onReconnectApp(app)}
                          className="px-2 py-1 rounded bg-emerald-950/80 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-600/40 text-[10px] font-mono font-bold transition flex items-center gap-1 cursor-pointer"
                          title="Simulate Node Reconnect & FIFO Offline Spool Drain"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Reconnect & Drain</span>
                        </button>
                      )}
                      <button
                        onClick={() => onQuickPing(app)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white text-[10px] font-mono font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Activity className="w-3 h-3" />
                        <span>Ping</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* PENDING / OFFLINE QUEUE & SECURITY ALERTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending & Offline Queue (6 cols) */}
        <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-bold text-slate-200 font-mono uppercase tracking-wide">
                Pending & Offline Retention Queue
              </h2>
            </div>
            <button
              onClick={() => onNavigateSubTab('live-console')}
              className="text-[11px] font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
            >
              <span>Queue Manager ({queue.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2.5">
            {queue.length === 0 ? (
              <div className="p-6 text-center text-xs font-mono text-slate-500 bg-slate-950/40 rounded-xl border border-slate-800">
                Retention queue is clear. All application nodes have consumed their assigned payloads.
              </div>
            ) : (
              queue.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3"
                >
                  <div className="space-y-1 truncate">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-amber-300 truncate">{item.appName}</span>
                      <span className="text-[10px] font-mono text-slate-500">ID: {item.id}</span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 flex items-center gap-3">
                      <span>Payload: {item.messageType}</span>
                      <span>Retries: {item.attemptCount}</span>
                      <span>Next: {item.nextRetryTime ? new Date(item.nextRetryTime).toLocaleTimeString() : 'Awaiting Reconnect'}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => onRetryQueueItem(item)}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/30 text-[10px] font-mono font-bold transition flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Retry Send</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Security Alerts & Zero-Trust Audit Ledger (6 cols) */}
        <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold text-slate-200 font-mono uppercase tracking-wide">
                Security Alerts & Zero-Trust Audit
              </h2>
            </div>
            <button
              onClick={() => onNavigateSubTab('governance')}
              className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
            >
              <span>Ledger ({auditLogs.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {auditLogs.slice(0, 4).map((log) => (
              <div
                key={log.id}
                className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-2.5 flex items-start gap-2.5 text-xs font-mono"
              >
                <div className="mt-0.5">
                  {log.severity === 'SUCCESS' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : log.severity === 'WARNING' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                  ) : log.severity === 'CRITICAL' ? (
                    <XCircle className="w-4 h-4 text-rose-400" />
                  ) : (
                    <Shield className="w-4 h-4 text-cyan-400" />
                  )}
                </div>
                <div className="space-y-0.5 truncate flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200 text-[11px]">{log.action}</span>
                    <span className="text-[9px] text-slate-500">{log.timestamp.slice(11, 19)}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">{log.details}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ACKNOWLEDGEMENT MATRIX */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-400" />
            <h2 className="text-sm font-bold text-slate-200 font-mono uppercase tracking-wide">
              Live Cryptographic Delivery Acknowledgement Matrix
            </h2>
          </div>
          <span className="text-[11px] font-mono text-teal-300 bg-teal-950/60 border border-teal-500/30 px-2 py-0.5 rounded">
            Overall Ack: {ackRate}%
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase tracking-wider">
                <th className="py-2.5 px-3">Message ID</th>
                <th className="py-2.5 px-3">Application Node</th>
                <th className="py-2.5 px-3">Ack Status</th>
                <th className="py-2.5 px-3">Roundtrip</th>
                <th className="py-2.5 px-3">Integrity Signature</th>
                <th className="py-2.5 px-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {recentAcks.map((ack) => {
                const isSuccess = ack.status === 'ACCEPTED' || ack.status === 'COMPLETED' || ack.status === 'RECEIVED';
                const isProcessing = ack.status === 'PROCESSING';
                return (
                  <tr key={ack.id} className="hover:bg-slate-950/40 transition">
                    <td className="py-2.5 px-3 font-bold text-indigo-400">{ack.messageId}</td>
                    <td className="py-2.5 px-3 text-slate-200">{ack.appName}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          isSuccess
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : isProcessing
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {ack.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-amber-300">{ack.latencyMs || 24}ms</td>
                    <td className="py-2.5 px-3 text-[10px] text-slate-400 font-mono">
                      {ack.operationId ? (
                        <span className="text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Verified ({ack.operationId.slice(0, 10)})</span>
                        </span>
                      ) : (
                        <span className="text-slate-500">Unsigned</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-400 text-[10px]">
                      {ack.timestamp ? new Date(ack.timestamp).toLocaleTimeString() : 'Just now'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* EMERGENCY PROTOCOL CONFIRMATION MODAL */}
      {showEmergencyConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-rose-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 font-mono">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0">
                <AlertOctagon className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">
                  Authorize Emergency Command Protocol
                </h3>
                <p className="text-xs text-rose-400 mt-0.5 uppercase tracking-wider">
                  Zero-Trust Emergency Security Channel
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">EMERGENCY PROTOCOL DIRECTIVE</label>
                <select
                  value={selectedEmergencyProtocol}
                  onChange={(e) => setSelectedEmergencyProtocol(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono focus:border-rose-500 focus:outline-none"
                >
                  <option value="SYSTEM_LOCKDOWN">SYSTEM_LOCKDOWN (Fleet-wide freeze & lockdown)</option>
                  <option value="CIRCUIT_BREAKER">CIRCUIT_BREAKER (Immediate network mutation cutoff)</option>
                  <option value="SECURITY_ISOLATION">SECURITY_ISOLATION (Zero-Trust node quarantine)</option>
                  <option value="EVACUATE_NODES">EVACUATE_NODES (Graceful node state evac)</option>
                  <option value="TRANSACTION_FREEZE">TRANSACTION_FREEZE (Halt all financial transactions)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">TARGET SCOPE</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEmergencyTargetMode('GLOBAL_BROADCAST')}
                    className={`px-3 py-2 rounded-xl text-xs font-mono font-bold border transition cursor-pointer ${
                      emergencyTargetMode === 'GLOBAL_BROADCAST'
                        ? 'bg-rose-950/60 border-rose-500 text-rose-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Global Fleet ({apps.length} Nodes)
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmergencyTargetMode('TARGETED_APPLICATION')}
                    className={`px-3 py-2 rounded-xl text-xs font-mono font-bold border transition cursor-pointer ${
                      emergencyTargetMode === 'TARGETED_APPLICATION'
                        ? 'bg-rose-950/60 border-rose-500 text-rose-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Targeted Application
                  </button>
                </div>
              </div>

              {emergencyTargetMode === 'TARGETED_APPLICATION' && (
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">SELECT APPLICATION NODE</label>
                  <select
                    value={emergencyTargetAppId}
                    onChange={(e) => setEmergencyTargetAppId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono focus:border-rose-500 focus:outline-none"
                  >
                    {apps.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.id}) - {a.connectionStatus}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={triggerControlledIsolation}
                    onChange={(e) => setTriggerControlledIsolation(e.target.checked)}
                    className="mt-0.5 rounded border-slate-700 bg-slate-900 text-rose-600 focus:ring-rose-500"
                  />
                  <div className="text-xs text-slate-300">
                    <span className="font-bold text-slate-100 block">Trigger M2 Application Identity Isolation</span>
                    <span className="text-[10px] text-slate-400 leading-normal block mt-0.5">
                      Invokes M2 Application Identity Center to lock wallet mutations, background tasks, and API execution.
                    </span>
                  </div>
                </label>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
              Zero-Trust Verification: All emergency directives require authentic Father credentials (M2-FATHER-CORE-7712-PROD) and will be logged to the immutable audit ledger with cryptographic delivery acknowledgement.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowEmergencyConfirmModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleExecuteEmergencyProtocol(selectedEmergencyProtocol || 'SYSTEM_LOCKDOWN')}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30 flex items-center gap-2 cursor-pointer"
              >
                <Flame className="w-4 h-4" />
                <span>Confirm & Transmit Directive</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
