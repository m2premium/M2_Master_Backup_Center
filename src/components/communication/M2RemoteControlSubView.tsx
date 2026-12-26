// src/components/communication/M2RemoteControlSubView.tsx
// Authoritative M2 Remote Control Sub-View inside Module 007 Global Communication Center
// Implements 7-step zero-trust remote control pipeline:
// Remote Client -> Global Communication -> Auth -> Authz -> Validation -> Master Cloud Relay -> AI Master -> Execute -> Ack

import React, { useState, useEffect } from 'react';
import {
  Radio,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Unlock,
  Power,
  RotateCcw,
  LogOut,
  RefreshCw,
  Activity,
  Smartphone,
  Server,
  Terminal,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Send,
  Layers,
  Sparkles,
  Key,
  Database,
  ExternalLink,
  ChevronRight,
  Sliders,
  Play,
} from 'lucide-react';
import {
  RemoteCommandType,
  RemoteDeviceRecord,
  RemoteCommandRecord,
  RemoteControlAuditRecord,
  RemoteControlState,
} from '../../types';
import { m2RemoteControlService } from '../../services/m2RemoteControlService';

interface M2RemoteControlSubViewProps {
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigateToTab?: (tab: string) => void;
}

export const M2RemoteControlSubView: React.FC<M2RemoteControlSubViewProps> = ({
  onShowToast,
  onNavigateToTab,
}) => {
  const [rcState, setRcState] = useState<RemoteControlState>(m2RemoteControlService.getState());
  const [selectedDevice, setSelectedDevice] = useState<string>('RMT-DEV-MOBILE-01');
  const [executingCommand, setExecutingCommand] = useState<RemoteCommandType | null>(null);
  const [commandLogFilter, setCommandLogFilter] = useState<'ALL' | 'COMPLETED' | 'REJECTED'>('ALL');
  
  // Custom device registration modal
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [newDeviceName, setNewDeviceName] = useState('');
  const [newClientType, setNewClientType] = useState<RemoteDeviceRecord['clientType']>('M2_REMOTE_MOBILE');
  const [newDevicePermissions, setNewDevicePermissions] = useState<RemoteCommandType[]>([
    'STATUS',
    'LOCK',
    'SIGN_OUT',
  ]);

  // Selected command for inspector drawer
  const [inspectedCommand, setInspectedCommand] = useState<RemoteCommandRecord | null>(null);

  useEffect(() => {
    const unsub = m2RemoteControlService.subscribe((s) => setRcState(s));
    return unsub;
  }, []);

  const handleSendCommand = async (cmd: RemoteCommandType) => {
    setExecutingCommand(cmd);
    try {
      const res = await m2RemoteControlService.executeRemoteCommand(cmd, selectedDevice);
      if (res.success) {
        onShowToast(`Remote Command [${cmd}] successfully executed: ${res.message}`, 'success');
      } else {
        onShowToast(`Remote Command [${cmd}] rejected: ${res.message}`, 'error');
      }
    } catch (e: any) {
      onShowToast(`Execution error: ${e.message}`, 'error');
    } finally {
      setExecutingCommand(null);
    }
  };

  const handleRegisterDevice = () => {
    if (!newDeviceName.trim()) {
      onShowToast('Please provide a descriptive name for the remote client device.', 'error');
      return;
    }
    const dev = m2RemoteControlService.registerRemoteDevice(
      newDeviceName.trim(),
      newClientType,
      newDevicePermissions
    );
    onShowToast(`Remote client device [${dev.deviceName}] registered with ID ${dev.id}`, 'success');
    setSelectedDevice(dev.id);
    setShowRegisterModal(false);
    setNewDeviceName('');
  };

  const selectedDeviceRecord = rcState.registeredDevices.find((d) => d.id === selectedDevice);

  const filteredHistory = rcState.commandHistory.filter((c) => {
    if (commandLogFilter === 'COMPLETED') return c.executionState === 'COMPLETED';
    if (commandLogFilter === 'REJECTED') return c.executionState === 'REJECTED' || c.executionState === 'FAILED';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Header Card: Remote Control Telemetry & State */}
      <div className="bg-gradient-to-br from-indigo-950/80 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Radio className="w-64 h-64 text-indigo-400" />
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                MODULE 007 INTERNAL CAPABILITY
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" /> ZERO-TRUST SECURED
              </span>
              {rcState.m2MasterStatus === 'LOCKED' && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                  <Lock className="h-3 w-3" /> M2 LOCKED
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Radio className="h-5 w-5 text-indigo-400 animate-pulse" />
              <span>M2 Remote Control Capability</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Provides remote client command orchestration over authenticated M2 Master Cloud Relay.
              Commands pass 7-step cryptographic validation before reaching M2 AI Master.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {rcState.m2MasterStatus === 'LOCKED' && (
              <button
                onClick={() => {
                  m2RemoteControlService.unlockM2Instance();
                  onShowToast('M2 Master Ecosystem Solutions unlocked by SuperAdmin override', 'success');
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md"
              >
                <Unlock className="h-3.5 w-3.5" />
                <span>UNLOCK M2</span>
              </button>
            )}

            <button
              onClick={() => {
                if (rcState.selfHealingIsolated) {
                  m2RemoteControlService.restoreRemoteSubsystem();
                  onShowToast('Remote Control capability restored to active cluster', 'success');
                } else {
                  m2RemoteControlService.isolateRemoteSubsystem('Manual operator isolation test');
                  onShowToast('Remote Control capability safely ISOLATED', 'info');
                }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                rcState.selfHealingIsolated
                  ? 'bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border-emerald-500/40'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
              <span>{rcState.selfHealingIsolated ? 'RESTORE CLOUD RELAY' : 'TEST ISOLATION'}</span>
            </button>

            <button
              onClick={() => setShowRegisterModal(true)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-indigo-600/30"
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>REGISTER REMOTE CLIENT</span>
            </button>
          </div>
        </div>

        {/* 4 Telemetry Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800/80">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
              M2 Master Target
            </span>
            <span className="text-sm font-mono font-bold text-indigo-300 mt-0.5 block truncate">
              {rcState.m2InstanceId}
            </span>
            <span className="text-[10px] text-emerald-400 font-mono mt-0.5 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>{rcState.m2MasterStatus}</span>
            </span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
              Cloud Relay State
            </span>
            <span
              className={`text-sm font-mono font-bold mt-0.5 block ${
                rcState.relayStatus === 'CONNECTED'
                  ? 'text-emerald-400'
                  : rcState.relayStatus === 'ISOLATED'
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              {rcState.relayStatus}
            </span>
            <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
              Replay Cache: {rcState.processedCommandIds.length} nonces
            </span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
              Authorized Clients
            </span>
            <span className="text-sm font-mono font-bold text-white mt-0.5 block">
              {rcState.registeredDevices.filter((d) => d.registrationStatus !== 'REVOKED').length} Active
            </span>
            <span className="text-[10px] text-indigo-400 font-mono mt-0.5 block">
              {rcState.activeConnectionsCount} connected now
            </span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
              Total Remote Commands
            </span>
            <span className="text-sm font-mono font-bold text-cyan-300 mt-0.5 block">
              {rcState.commandHistory.length} Recorded
            </span>
            <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
              100% Zero-Trust Audited
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Command Dispatcher & Active Client Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Command Pad & Pipeline Simulation */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: Client Selector & Interactive Command Pad */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-indigo-400" />
                  <span>Remote Command Dispatcher</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Select an authenticated remote client device and dispatch approved M2 control commands.
                </p>
              </div>

              {/* Device Selector */}
              <div className="flex items-center gap-2">
                <label className="text-[11px] font-mono text-slate-400">CLIENT:</label>
                <select
                  value={selectedDevice}
                  onChange={(e) => setSelectedDevice(e.target.value)}
                  className="bg-slate-950 border border-slate-700 text-xs font-mono text-indigo-300 rounded-xl px-3 py-1.5 focus:outline-none focus:border-indigo-500"
                >
                  {rcState.registeredDevices.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.deviceName} ({d.registrationStatus})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Selected Device Banner */}
            {selectedDeviceRecord && (
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`h-2.5 w-2.5 rounded-full ${
                      selectedDeviceRecord.isOnline ? 'bg-emerald-400' : 'bg-slate-600'
                    }`}
                  />
                  <div>
                    <span className="text-white font-bold">{selectedDeviceRecord.deviceName}</span>
                    <span className="text-slate-500 text-[11px] ml-2">[{selectedDeviceRecord.id}]</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span>IP: {selectedDeviceRecord.ipAddress}</span>
                  <span>Type: {selectedDeviceRecord.clientType}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      selectedDeviceRecord.registrationStatus === 'AUTHORIZED' ||
                      selectedDeviceRecord.registrationStatus === 'CONNECTED'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : selectedDeviceRecord.registrationStatus === 'REVOKED'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {selectedDeviceRecord.registrationStatus}
                  </span>
                </div>
              </div>
            )}

            {/* 6 Core Supported Commands (Mandated Spec) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
              {/* CMD 1: STATUS */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/40 transition-all flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">
                      LOW RISK
                    </span>
                    <Activity className="h-4 w-4 text-indigo-400" />
                  </div>
                  <h4 className="text-sm font-bold text-white mt-2">STATUS</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                    Query full health, app cluster metrics, load, and online subsystems from M2 AI Master.
                  </p>
                </div>
                <button
                  disabled={executingCommand !== null}
                  onClick={() => handleSendCommand('STATUS')}
                  className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {executingCommand === 'STATUS' ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  <span>DISPATCH STATUS</span>
                </button>
              </div>

              {/* CMD 2: LOCK */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                      CONTROLLED
                    </span>
                    <Lock className="h-4 w-4 text-amber-400" />
                  </div>
                  <h4 className="text-sm font-bold text-white mt-2">LOCK</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                    Secure all active M2 interactive consoles immediately while preserving operational pipelines.
                  </p>
                </div>
                <button
                  disabled={executingCommand !== null}
                  onClick={() => handleSendCommand('LOCK')}
                  className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {executingCommand === 'LOCK' ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                  <span>DISPATCH LOCK</span>
                </button>
              </div>

              {/* CMD 3: SIGN OUT */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                      CONTROLLED
                    </span>
                    <LogOut className="h-4 w-4 text-amber-400" />
                  </div>
                  <h4 className="text-sm font-bold text-white mt-2">SIGN OUT</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                    Terminate active terminal sessions remotely and purge transient token caches.
                  </p>
                </div>
                <button
                  disabled={executingCommand !== null}
                  onClick={() => handleSendCommand('SIGN_OUT')}
                  className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {executingCommand === 'SIGN_OUT' ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <LogOut className="h-3.5 w-3.5" />
                  )}
                  <span>DISPATCH SIGN OUT</span>
                </button>
              </div>

              {/* CMD 4: RESTART */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-orange-500/40 transition-all flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 font-bold">
                      ELEVATED
                    </span>
                    <RotateCcw className="h-4 w-4 text-orange-400" />
                  </div>
                  <h4 className="text-sm font-bold text-white mt-2">RESTART</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                    Non-destructive graceful recycle of M2 services. Active tasks drain safely before reboot.
                  </p>
                </div>
                <button
                  disabled={executingCommand !== null}
                  onClick={() => handleSendCommand('RESTART')}
                  className="w-full py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {executingCommand === 'RESTART' ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RotateCcw className="h-3.5 w-3.5" />
                  )}
                  <span>DISPATCH RESTART</span>
                </button>
              </div>

              {/* CMD 5: SAFE RECOVERY */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                      ELEVATED
                    </span>
                    <Shield className="h-4 w-4 text-emerald-400" />
                  </div>
                  <h4 className="text-sm font-bold text-white mt-2">SAFE RECOVERY</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                    Reverts to verified .m2recovery snapshot while keeping cluster state intact.
                  </p>
                </div>
                <button
                  disabled={executingCommand !== null}
                  onClick={() => handleSendCommand('SAFE_RECOVERY')}
                  className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {executingCommand === 'SAFE_RECOVERY' ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Shield className="h-3.5 w-3.5" />
                  )}
                  <span>TRIGGER RECOVERY</span>
                </button>
              </div>

              {/* CMD 6: SHUTDOWN M2 */}
              <div className="p-4 rounded-xl bg-slate-950 border border-rose-500/30 hover:border-rose-500/60 transition-all flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">
                      HIGHEST RISK
                    </span>
                    <Power className="h-4 w-4 text-rose-400" />
                  </div>
                  <h4 className="text-sm font-bold text-white mt-2">SHUTDOWN M2</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                    Graceful controlled shutdown of M2 AI Master services only. Hardware and host remain intact.
                  </p>
                </div>
                <button
                  disabled={executingCommand !== null}
                  onClick={() => handleSendCommand('SHUTDOWN_M2')}
                  className="w-full py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {executingCommand === 'SHUTDOWN_M2' ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Power className="h-3.5 w-3.5" />
                  )}
                  <span>SHUTDOWN M2 CORE</span>
                </button>
              </div>
            </div>
          </div>

          {/* Section 2: Authoritative Command Execution Log */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-cyan-400" />
                  <span>Remote Command History Ledger</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Real-time log of received remote instructions, execution signatures, and delivery acknowledgements.
                </p>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                {(['ALL', 'COMPLETED', 'REJECTED'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setCommandLogFilter(filter)}
                    className={`px-3 py-1 rounded-lg font-mono font-bold transition-all ${
                      commandLogFilter === filter
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {/* List */}
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1 font-mono text-xs">
              {filteredHistory.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  No remote commands matched filter criteria.
                </div>
              ) : (
                filteredHistory.map((cmd) => (
                  <div
                    key={cmd.commandId}
                    onClick={() => setInspectedCommand(cmd)}
                    className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/90 hover:border-indigo-500/50 cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{cmd.commandType}</span>
                        <span className="text-[10px] text-slate-500">[{cmd.commandId}]</span>
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                            cmd.executionState === 'COMPLETED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : cmd.executionState === 'REJECTED'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {cmd.executionState}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 font-bold">
                          {cmd.riskLevel}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400 font-sans line-clamp-1">
                        {cmd.executionResultSummary || 'In execution pipeline...'}
                      </div>

                      <div className="text-[10px] text-slate-500 flex items-center gap-3">
                        <span>Source: {cmd.sourceDeviceName}</span>
                        <span>Nonce: {cmd.nonce}</span>
                        {cmd.executionDurationMs && <span>{cmd.executionDurationMs}ms</span>}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-slate-400 block">
                        {new Date(cmd.timestamp).toLocaleTimeString()}
                      </span>
                      <span className="text-[10px] text-indigo-400 mt-1 block font-bold">
                        DETAILS →
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Registered Devices & Pipeline Verification Matrix */}
        <div className="space-y-6">
          {/* Registered Remote Devices Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-indigo-400" />
                <span>Authorized Remote Clients</span>
              </h3>
              <span className="text-[10px] font-mono bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded">
                {rcState.registeredDevices.length} REG
              </span>
            </div>

            <div className="space-y-2.5">
              {rcState.registeredDevices.map((dev) => (
                <div
                  key={dev.id}
                  className={`p-3 rounded-xl border transition-all text-xs ${
                    selectedDevice === dev.id
                      ? 'bg-slate-950 border-indigo-500/60 shadow-md shadow-indigo-950/40'
                      : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          dev.isOnline ? 'bg-emerald-400' : 'bg-slate-600'
                        }`}
                      />
                      {dev.deviceName}
                    </span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold ${
                        dev.registrationStatus === 'AUTHORIZED' || dev.registrationStatus === 'CONNECTED'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : dev.registrationStatus === 'REVOKED'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {dev.registrationStatus}
                    </span>
                  </div>

                  <div className="text-[10px] font-mono text-slate-500 mt-1.5 flex items-center justify-between">
                    <span>{dev.id}</span>
                    <span>{dev.clientType}</span>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-2">
                    {dev.grantedPermissions.map((perm) => (
                      <span
                        key={perm}
                        className="text-[8px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-300"
                      >
                        {perm}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-800/80 text-[10px]">
                    <button
                      onClick={() => setSelectedDevice(dev.id)}
                      className="text-indigo-400 hover:text-indigo-300 font-bold"
                    >
                      SELECT FOR DISPATCH
                    </button>
                    {dev.registrationStatus !== 'REVOKED' ? (
                      <button
                        onClick={() => {
                          m2RemoteControlService.updateDeviceStatus(dev.id, 'REVOKED', 'Revoked by operator');
                          onShowToast(`Client [${dev.deviceName}] revoked.`, 'info');
                        }}
                        className="text-rose-400 hover:text-rose-300"
                      >
                        REVOKE
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          m2RemoteControlService.updateDeviceStatus(dev.id, 'AUTHORIZED');
                          onShowToast(`Client [${dev.deviceName}] restored.`, 'success');
                        }}
                        className="text-emerald-400 hover:text-emerald-300"
                      >
                        RESTORE
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 7-Step Authoritative Pipeline Architecture Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Authoritative Security Pipeline</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every command follows this strict execution flow with zero-trust cryptographic signature validation:
            </p>

            <div className="space-y-2 text-[11px] font-mono">
              {[
                { step: '1', title: 'Remote Client Dispatch', desc: 'Ed25519 payload signed with client private key' },
                { step: '2', title: 'Global Communication Subsystem', desc: 'Ingress routing & packet normalization' },
                { step: '3', title: 'Authentication Gate', desc: 'Verify device registration & session token' },
                { step: '4', title: 'Authorization Gate', desc: 'Least-privilege permission matrix evaluation' },
                { step: '5', title: 'Command Validation Engine', desc: 'Replay prevention & schema bounds check' },
                { step: '6', title: 'M2 Master Cloud Relay', desc: 'Safe bridge to M2 AI Master with Self-Healing' },
                { step: '7', title: 'Execution & Signed Ack', desc: 'Controlled execution with immutable audit record' },
              ].map((s) => (
                <div key={s.step} className="p-2 rounded-lg bg-slate-950 border border-slate-800/80 flex items-start gap-2">
                  <span className="h-4 w-4 rounded-full bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-[9px] shrink-0 mt-0.5">
                    {s.step}
                  </span>
                  <div>
                    <div className="text-slate-200 font-bold text-[10px]">{s.title}</div>
                    <div className="text-slate-500 text-[9px] font-sans">{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: REGISTER REMOTE CLIENT */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-indigo-400" />
              <span>Register New M2 Remote Client</span>
            </h3>

            <p className="text-xs text-slate-400 leading-relaxed">
              Enroll a mobile, desktop, or edge client into M2 Identity Registry with explicit least-privilege permissions.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-mono font-bold text-slate-300 mb-1">CLIENT / DEVICE NAME</label>
                <input
                  type="text"
                  value={newDeviceName}
                  onChange={(e) => setNewDeviceName(e.target.value)}
                  placeholder="e.g. Field Commander Android Tablet"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block font-mono font-bold text-slate-300 mb-1">CLIENT RUNTIME TYPE</label>
                <select
                  value={newClientType}
                  onChange={(e) => setNewClientType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white font-mono"
                >
                  <option value="M2_REMOTE_MOBILE">M2_REMOTE_MOBILE (iOS / Android)</option>
                  <option value="M2_REMOTE_DESKTOP">M2_REMOTE_DESKTOP (macOS / Linux / Windows)</option>
                  <option value="M2_REMOTE_WEB">M2_REMOTE_WEB (Browser PWA)</option>
                  <option value="EXTERNAL_AUTHORIZED_AGENT">EXTERNAL_AUTHORIZED_AGENT (Edge Node)</option>
                </select>
              </div>

              <div>
                <label className="block font-mono font-bold text-slate-300 mb-1">GRANTED PERMISSIONS</label>
                <div className="grid grid-cols-2 gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  {(['STATUS', 'LOCK', 'SIGN_OUT', 'RESTART', 'SAFE_RECOVERY', 'SHUTDOWN_M2'] as RemoteCommandType[]).map(
                    (perm) => (
                      <label key={perm} className="flex items-center gap-2 cursor-pointer text-slate-300">
                        <input
                          type="checkbox"
                          checked={newDevicePermissions.includes(perm)}
                          onChange={(e) => {
                            if (e.target.checked) setNewDevicePermissions([...newDevicePermissions, perm]);
                            else setNewDevicePermissions(newDevicePermissions.filter((p) => p !== perm));
                          }}
                          className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0"
                        />
                        <span className="text-[10px] font-mono">{perm}</span>
                      </label>
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setShowRegisterModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
              >
                CANCEL
              </button>
              <button
                onClick={handleRegisterDevice}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30"
              >
                SAVE & ENROLL CLIENT
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: INSPECT COMMAND DETAILS */}
      {inspectedCommand && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono font-bold text-indigo-400">
                  {inspectedCommand.commandId}
                </span>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">
                  {inspectedCommand.commandType}
                </span>
              </div>
              <button
                onClick={() => setInspectedCommand(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px]">
                <div>
                  <span className="text-slate-500 block">SOURCE DEVICE:</span>
                  <span className="text-white font-bold">{inspectedCommand.sourceDeviceName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">TARGET INSTANCE:</span>
                  <span className="text-indigo-300 font-bold">{inspectedCommand.targetM2Instance}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">AUTH STATUS:</span>
                  <span className="text-emerald-400">{inspectedCommand.authState}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">VALIDATION:</span>
                  <span className="text-emerald-400">{inspectedCommand.validationState}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">EXECUTION STATE:</span>
                  <span className="text-cyan-300 font-bold">{inspectedCommand.executionState}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">ACKNOWLEDGEMENT:</span>
                  <span className="text-emerald-400 font-bold">{inspectedCommand.acknowledgementState}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 font-mono block mb-1">EXECUTION RESULT SUMMARY:</span>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-sans text-xs">
                  {inspectedCommand.executionResultSummary || 'No execution summary available.'}
                </div>
              </div>

              <div className="font-mono text-[10px] text-slate-500 space-y-1">
                <div>Signature: {inspectedCommand.signature}</div>
                <div>Nonce: {inspectedCommand.nonce}</div>
                <div>Timestamp: {inspectedCommand.timestamp}</div>
                <div>Expiration: {inspectedCommand.expiration}</div>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-800">
              <button
                onClick={() => setInspectedCommand(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
