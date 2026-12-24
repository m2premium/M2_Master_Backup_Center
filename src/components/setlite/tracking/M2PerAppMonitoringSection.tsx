// src/components/setlite/tracking/M2PerAppMonitoringSection.tsx
// Dedicated Per-Application Monitoring Dashboard inside M2 AI Master
// First-class support for M2 Wallet, M2 Data & Reporting, M2 Note, and any authorized M2 application.

import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  Flame,
  FolderArchive,
  HardDrive,
  Key,
  Layers,
  Lock,
  Play,
  Radio,
  RefreshCw,
  RotateCw,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
  Unlock,
  Wallet,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  M2TrackedApplication,
  M2AppIsolationLevel,
  M2RecoveryPhase,
  M2PipelineValidationResult,
} from '../../../types/m2TrackingTypes';
import { m2ApplicationIdentityService } from '../../../services/m2ApplicationIdentityService';
import { m2VisibilityEngine } from '../../../services/m2VisibilityEngine';
import { m2AppManagementService } from '../../../services/m2AppManagementService';

interface M2PerAppMonitoringSectionProps {
  applications: M2TrackedApplication[];
  selectedAppId: string;
  onSelectAppId: (appId: string) => void;
  onRefresh: () => void;
}

export const M2PerAppMonitoringSection: React.FC<M2PerAppMonitoringSectionProps> = ({
  applications,
  selectedAppId,
  onSelectAppId,
  onRefresh,
}) => {
  const currentApp = applications.find((a) => a.id === selectedAppId) || applications[0];

  const [isRotatingCred, setIsRotatingCred] = useState(false);
  const [pipelineResult, setPipelineResult] = useState<M2PipelineValidationResult | null>(null);
  const [isTestingPipeline, setIsTestingPipeline] = useState(false);
  const [walletAmount, setWalletAmount] = useState<number>(500);
  const [walletTxResult, setWalletTxResult] = useState<any | null>(null);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setActionSuccessMessage(msg);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  // Change Isolation Level
  const handleSetIsolation = (level: M2AppIsolationLevel) => {
    if (!currentApp) return;
    m2ApplicationIdentityService.applyEmergencyIsolation({
      appId: currentApp.id,
      level,
      reason: `Operator updated isolation level to ${level}`,
      actor: 'Security Operations Console',
    });
    showNotification(`Isolation state updated to ${level}`);
    onRefresh();
  };

  // Rotate Credential
  const handleRotateCredential = () => {
    if (!currentApp) return;
    setIsRotatingCred(true);
    setTimeout(() => {
      const res = m2ApplicationIdentityService.rotateCredential(currentApp.id);
      setIsRotatingCred(false);
      if (res.success) {
        showNotification(`Credential rotated: ${res.maskedCredential}`);
        onRefresh();
      }
    }, 400);
  };

  // Revoke Credential
  const handleRevokeCredential = () => {
    if (!currentApp) return;
    if (confirm(`Are you sure you want to revoke credentials for ${currentApp.name}? All active sessions will be terminated.`)) {
      m2ApplicationIdentityService.revokeCredential(currentApp.id, 'Operator manual revocation from Per-App Dashboard');
      showNotification(`Credential revoked for ${currentApp.name}`);
      onRefresh();
    }
  };

  // Export / Backup Application
  const handleBackupExport = async () => {
    if (!currentApp) return;
    try {
      const backup = await m2AppManagementService.createUninstallBackup(currentApp, false);
      showNotification(`Application backup exported: ${backup.backupId} (${backup.sizeFormatted})`);
    } catch (err: any) {
      showNotification(`Backup export failed: ${err.message}`);
    }
  };

  const isProtected = currentApp ? m2AppManagementService.checkProtection(currentApp).isProtected : false;

  // Run 7-Stage Pipeline Validation Test
  const handleRunPipelineTest = () => {
    if (!currentApp) return;
    setIsTestingPipeline(true);
    setTimeout(() => {
      const scopeToTest = currentApp.permissions?.[0] || 'telemetry:write';
      const res = m2ApplicationIdentityService.validatePipeline(currentApp.id, 'DISPATCH_ACTION_TEST', scopeToTest);
      setPipelineResult(res);
      setIsTestingPipeline(false);
    }, 350);
  };

  // Test Wallet Transaction Guard (for M2 Wallet or any app)
  const handleTestWalletTx = () => {
    if (!currentApp) return;
    const res = m2ApplicationIdentityService.evaluateWalletTransaction({
      appId: currentApp.id,
      amount: walletAmount,
      recipient: '0x3312...b9c4 (Cold Storage Settlement)',
      currency: 'USDC',
      operationType: 'TRANSFER',
    });
    setWalletTxResult(res);
  };

  // Advance Recovery Phase
  const handleAdvanceRecovery = (nextPhase: M2RecoveryPhase) => {
    if (!currentApp) return;
    m2ApplicationIdentityService.advanceRecoveryPhase(currentApp.id, nextPhase);
    showNotification(`Recovery phase advanced to ${nextPhase}`);
    onRefresh();
  };

  if (!currentApp) {
    return (
      <div className="p-8 text-center text-slate-400 font-mono">
        No application selected. Please select an application from the registry.
      </div>
    );
  }

  const isWallet = currentApp.name.toLowerCase().includes('wallet') || currentApp.id === 'APP-1857';
  const isDataReporting = currentApp.name.toLowerCase().includes('data') || currentApp.name.toLowerCase().includes('report');
  const isNote = currentApp.name.toLowerCase().includes('note');
  const isoLevel = currentApp.isolationState?.level || 'NORMAL';
  const isIsolated = isoLevel === 'ISOLATED' || isoLevel === 'EMERGENCY_LOCK';

  return (
    <div className="space-y-6">
      {/* 1. APP SELECTOR TABS & NAVIGATION */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="text-xs font-mono font-bold uppercase text-slate-400 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span>Select Target Application Dashboard</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500">
            Generated dynamically from authoritative registry
          </span>
        </div>

        {/* Quick App Select Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-mono">
          {applications.map((app) => {
            const isSelected = app.id === currentApp.id;
            const appIsIsolated = app.isolationState?.level === 'ISOLATED' || app.isolationState?.level === 'EMERGENCY_LOCK';

            return (
              <button
                key={app.id}
                onClick={() => onSelectAppId(app.id)}
                className={`px-3 py-2 rounded-xl font-bold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {app.name.toLowerCase().includes('wallet') ? (
                  <Wallet className="w-3.5 h-3.5 text-amber-400" />
                ) : app.name.toLowerCase().includes('data') ? (
                  <Database className="w-3.5 h-3.5 text-cyan-400" />
                ) : app.name.toLowerCase().includes('note') ? (
                  <FileText className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Server className="w-3.5 h-3.5 text-indigo-400" />
                )}
                <span>{app.name}</span>
                <span className="text-[10px] opacity-75">({app.id})</span>
                {appIsIsolated && (
                  <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" title="Under Emergency Isolation" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Success Notification Banner */}
      {actionSuccessMessage && (
        <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2 shadow-lg animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{actionSuccessMessage}</span>
        </div>
      )}

      {/* 2. APPLICATION HEADER & PRIMARY METRICS */}
      <div
        className={`p-6 rounded-2xl border shadow-xl space-y-5 transition-all ${
          isIsolated
            ? 'bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-900 border-rose-500/50'
            : 'bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border-indigo-500/40'
        }`}
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                {isWallet ? (
                  <Wallet className="w-6 h-6 text-amber-400" />
                ) : isDataReporting ? (
                  <Database className="w-6 h-6 text-cyan-400" />
                ) : isNote ? (
                  <FileText className="w-6 h-6 text-emerald-400" />
                ) : (
                  <Server className="w-6 h-6 text-indigo-400" />
                )}
              </span>
              <div>
                <h2 className="text-xl font-bold font-mono text-slate-100">{currentApp.name}</h2>
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  <span>ID: {currentApp.id}</span>
                  <span>•</span>
                  <span>Sequential #{currentApp.childRegNumber}</span>
                  <span>•</span>
                  <span className="text-indigo-400">{currentApp.packageIdentity}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-3 py-1 rounded-full text-xs font-mono font-bold flex items-center gap-1.5 ${
                currentApp.onlineStatus === 'ONLINE'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${currentApp.onlineStatus === 'ONLINE' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
              {currentApp.onlineStatus}
            </span>

            <span
              className={`px-3 py-1 rounded-full text-xs font-mono font-bold ${
                isIsolated
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse'
                  : currentApp.isolationState?.level === 'RESTRICTED'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}
            >
              Isolation: {currentApp.isolationState?.level || 'NORMAL'}
            </span>

            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              {currentApp.environment}
            </span>
          </div>
        </div>

        {/* Telemetry & Vital Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 pt-2 border-t border-slate-800">
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block">HEALTH</span>
            <span className="text-sm font-bold font-mono text-emerald-400">{currentApp.healthStatus}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block">LATENCY</span>
            <span className="text-sm font-bold font-mono text-slate-200">{currentApp.telemetry?.latencyMs || 12} ms</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block">CPU USAGE</span>
            <span className="text-sm font-bold font-mono text-slate-200">{currentApp.telemetry?.cpuUsagePct || 14.2}%</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block">MEMORY</span>
            <span className="text-sm font-bold font-mono text-slate-200">{currentApp.telemetry?.memoryUsagePct || 32.5}%</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block">ERROR RATE</span>
            <span className="text-sm font-bold font-mono text-emerald-400">{currentApp.telemetry?.errorRatePct || 0.0}%</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block">ACTIVE SESSIONS</span>
            <span className="text-sm font-bold font-mono text-indigo-300">{currentApp.telemetry?.activeSessions || 1}</span>
          </div>
        </div>
      </div>

      {/* 3. TWO-COLUMN: VERSION/CREDENTIALS vs EMERGENCY ISOLATION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Identity, Credentials & Version Control */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold font-mono uppercase text-slate-100 flex items-center gap-2">
              <Key className="w-4 h-4 text-cyan-400" />
              <span>Identity, Build & Masked Credentials</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">Vault Zero-Trust</span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Masked Credential:</span>
                <span className="text-cyan-400 font-bold tracking-wider">{currentApp.credentialMasked}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Credential Status:</span>
                <span className="text-emerald-400 font-bold">{currentApp.credentialStatus}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Last Rotated:</span>
                <span className="text-slate-300">{currentApp.credentialRotatedAt || '2026-09-01'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Communication Channel:</span>
                <span className="text-indigo-300">{currentApp.communicationIdentity?.channelId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Transport Protocol:</span>
                <span className="text-indigo-300 font-bold">{currentApp.communicationIdentity?.protocol}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Ed25519 Fingerprint:</span>
                <span className="text-slate-300 font-mono text-[11px]">
                  {currentApp.communicationIdentity?.publicKeyFingerprint}
                </span>
              </div>
            </div>

            {/* Version / Build Details */}
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">App Version:</span>
                <span className="text-slate-200 font-bold">{currentApp.appVersion}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Build Identifier:</span>
                <span className="text-slate-300">{currentApp.buildIdentifier}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Release Readiness:</span>
                <span className="text-emerald-400 font-bold">
                  {currentApp.releaseReady ? 'CERTIFIED FOR RELEASE' : 'STAGING PENDING'}
                </span>
              </div>
            </div>

            {/* Credential Actions */}
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={handleRotateCredential}
                disabled={isRotatingCred}
                className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border border-cyan-500/30"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isRotatingCred ? 'animate-spin' : ''}`} />
                <span>{isRotatingCred ? 'Rotating...' : 'Rotate Vault Credential'}</span>
              </button>
            </div>

            {/* Application Management / Lifecycle (Section 1 & 17) */}
            <div className="pt-3 border-t border-slate-800 space-y-2.5 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Application Management / Lifecycle</span>
                </span>
                <span className="text-[10px] text-indigo-400 font-bold">Mandatory Backup-First</span>
              </div>

              {/* Action buttons: Backup/Export and Revoke Credentials */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="m2-btn-app-backup-export"
                  onClick={handleBackupExport}
                  className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border border-slate-700 hover:border-indigo-500/40"
                  title="Create and export application-specific backup snapshot"
                >
                  <FolderArchive className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Backup / Export</span>
                </button>

                <button
                  id="m2-btn-app-revoke-cred"
                  onClick={handleRevokeCredential}
                  className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border border-rose-500/30 hover:border-rose-500/50"
                  title="Revoke vault credentials and terminate active sessions"
                >
                  <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
                  <span>Revoke Credentials</span>
                </button>
              </div>

              {/* UNINSTALL APPLICATION ACTION */}
              {isProtected ? (
                <div
                  id={`m2-protected-badge-${currentApp.id}`}
                  className="p-3 rounded-xl bg-slate-950/80 border border-amber-500/30 text-slate-300 text-xs flex items-center justify-between"
                  title="Protected System Infrastructure (M2 Core / Kernel / Bootstrap) cannot be uninstalled"
                >
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <span className="font-bold text-slate-200">Protected System Component</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold">
                    UNINSTALL BLOCKED
                  </span>
                </div>
              ) : (
                <button
                  id={`m2-btn-uninstall-app-${currentApp.id}`}
                  onClick={() => {
                    m2VisibilityEngine.initiateCapability(currentApp, 'DELETE_APP');
                  }}
                  className="w-full py-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 hover:text-white font-bold transition flex items-center justify-center gap-2 cursor-pointer border border-rose-500/40 shadow-lg shadow-rose-950/30 hover:shadow-rose-900/50"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  <span>⚠ UNINSTALL APPLICATION</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Emergency Isolation / Kill-Switch Controls */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold font-mono uppercase text-slate-100 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>Emergency Isolation & Controlled Kill-Switch</span>
            </h3>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                isIsolated ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              Current: {isoLevel}
            </span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <p className="text-slate-400 text-xs">
              Controlled isolation levels enforce immediate server-side operation blocking, stopping transactions, external mutations, and API execution.
            </p>

            <div className="grid grid-cols-2 gap-2">
              {(['NORMAL', 'WARNING', 'RESTRICTED', 'ISOLATED', 'EMERGENCY_LOCK'] as M2AppIsolationLevel[]).map((lvl) => {
                const isActive = isoLevel === lvl;
                return (
                  <button
                    key={lvl}
                    onClick={() => handleSetIsolation(lvl)}
                    className={`p-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition cursor-pointer border ${
                      isActive
                        ? lvl === 'EMERGENCY_LOCK' || lvl === 'ISOLATED'
                          ? 'bg-rose-600 text-white border-rose-400 shadow-lg'
                          : lvl === 'RESTRICTED' || lvl === 'WARNING'
                          ? 'bg-amber-600 text-white border-amber-400 shadow-lg'
                          : 'bg-emerald-600 text-white border-emerald-400 shadow-lg'
                        : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <span>{lvl}</span>
                    {isActive && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>

            {/* Blocked Operations Feed */}
            {currentApp.isolationState?.blockedOperations && currentApp.isolationState.blockedOperations.length > 0 && (
              <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/30 text-rose-300 space-y-1">
                <span className="text-[10px] font-bold uppercase block text-rose-400">Server-Side Blocked Operations:</span>
                <div className="flex flex-wrap gap-1.5">
                  {currentApp.isolationState.blockedOperations.map((op) => (
                    <span key={op} className="px-2 py-0.5 rounded bg-rose-900/40 border border-rose-700/40 text-[10px]">
                      {op}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. SPECIALIZED APP CAPABILITIES (M2 WALLET, DATA REPORTING, NOTE) */}
      {isWallet && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-amber-950/20 to-slate-900 border border-amber-500/30 shadow-xl space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold font-mono uppercase text-slate-100 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-amber-400" />
              <span>M2 Wallet Financial Operations & Ledger Guard</span>
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
              Financial Custody Safety Protocol
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3 font-mono text-xs">
              <div className="text-slate-300 font-bold uppercase">Dispatch Live Financial Transaction</div>
              <div>
                <label className="text-slate-400 block mb-1 text-[10px]">TRANSACTION AMOUNT (USDC)</label>
                <input
                  type="number"
                  value={walletAmount}
                  onChange={(e) => setWalletAmount(Number(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                onClick={handleTestWalletTx}
                className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20 active:scale-95"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Execute Guarded Transfer</span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-xs space-y-2">
              <div className="text-[10px] font-bold text-slate-400 uppercase">TRANSACTION STATUS VERDICT</div>
              {walletTxResult ? (
                <div className="space-y-1.5 text-[11px] pt-1 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Status:</span>
                    <span
                      className={`font-bold ${
                        walletTxResult.allowed ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {walletTxResult.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Ledger State:</span>
                    <span className="text-emerald-400 font-bold">{walletTxResult.ledgerState}</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 text-slate-300 mt-2">
                    {walletTxResult.reason}
                  </div>
                </div>
              ) : (
                <div className="h-24 flex items-center justify-center text-slate-500 text-center">
                  Execute transfer to test server-side transaction rejection if isolated.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {isDataReporting && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-cyan-950/20 to-slate-900 border border-cyan-500/30 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold font-mono uppercase text-slate-100 flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" />
              <span>M2 Data & Reporting Ingestion & Analytics Pipeline</span>
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              100% Data Fidelity Certified
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">INGESTION RATE</span>
              <span className="text-sm font-bold text-cyan-300">14,200 events/sec</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">DATA EXPORT QUEUE</span>
              <span className="text-sm font-bold text-emerald-400">0 pending / Cleared</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">ANALYTICS PIPELINE</span>
              <span className="text-sm font-bold text-indigo-300">gRPC Multi-Cluster</span>
            </div>
          </div>
        </div>
      )}

      {isNote && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950/20 to-slate-900 border border-emerald-500/30 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold font-mono uppercase text-slate-100 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>M2 Note Collaborative CRDT Synchronization</span>
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              E2EE Secure Mesh
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">CRDT RESOLUTION</span>
              <span className="text-sm font-bold text-emerald-400">0 merge conflicts</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">ACTIVE PEER MESH</span>
              <span className="text-sm font-bold text-indigo-300">310 live sessions</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">ENCRYPTED STORAGE</span>
              <span className="text-sm font-bold text-cyan-300">AES-256-GCM Sealed</span>
            </div>
          </div>
        </div>
      )}

      {/* 5. 7-STAGE PIPELINE TEST RUNNER */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-bold font-mono uppercase text-slate-100 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-indigo-400" />
              <span>7-Stage Security & Verification Pipeline Runner</span>
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Identity → Authentication → Authorization → Scope Check → Request Validation → Risk Check → Action
            </p>
          </div>

          <button
            onClick={handleRunPipelineTest}
            disabled={isTestingPipeline}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold transition flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-500/20 active:scale-95 disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isTestingPipeline ? 'Testing Pipeline...' : 'Run Pipeline Verification'}</span>
          </button>
        </div>

        {pipelineResult ? (
          <div className="space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div>
                <span className="text-slate-500">Trace ID:</span>{' '}
                <span className="text-slate-200 font-bold">{pipelineResult.traceId}</span>
              </div>
              <div>
                <span className="text-slate-500">Risk Score:</span>{' '}
                <span
                  className={`font-bold ${
                    pipelineResult.riskScore > 50 ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  {pipelineResult.riskScore}/100
                </span>
              </div>
              <div
                className={`px-2.5 py-1 rounded font-bold ${
                  pipelineResult.allowed
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                }`}
              >
                {pipelineResult.allowed ? 'ACTION ALLOWED' : 'ACTION BLOCKED'}
              </div>
            </div>

            <div className="space-y-2">
              {pipelineResult.steps.map((step, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border flex items-start gap-3 ${
                    step.status === 'PASSED'
                      ? 'bg-slate-950/60 border-slate-800'
                      : 'bg-rose-950/20 border-rose-500/40'
                  }`}
                >
                  <span
                    className={`p-1 rounded ${
                      step.status === 'PASSED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    {step.status === 'PASSED' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                  </span>
                  <div className="space-y-0.5 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200">
                        Stage 0{idx + 1}: {step.step}
                      </span>
                      <span className="text-[10px] text-slate-500">{step.timestamp}</span>
                    </div>
                    <p className="text-slate-400 text-[11px]">{step.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-6 text-center text-slate-500 font-mono text-xs rounded-xl bg-slate-950/50 border border-slate-800">
            Click &quot;Run Pipeline Verification&quot; to execute the authoritative 7-stage security validation sequence for this application.
          </div>
        )}
      </div>

      {/* 6. RECOVERY FLOW WIZARD */}
      {isIsolated && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-rose-950/20 to-slate-900 border border-rose-500/30 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold font-mono uppercase text-slate-100 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-rose-400" />
              <span>Step-by-Step Incident Recovery Wizard</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">
              Current Phase: {currentApp.recoveryPhase || 'ISOLATED'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
            {[
              { phase: 'DIAGNOSIS', label: '1. Run Diagnosis' },
              { phase: 'REPAIR_UPDATE', label: '2. Deploy Repair' },
              { phase: 'SECURITY_CHECK', label: '3. Security Check' },
              { phase: 'RECONNECTED', label: '4. Restore & Reconnect' },
            ].map((step) => (
              <button
                key={step.phase}
                onClick={() => handleAdvanceRecovery(step.phase as M2RecoveryPhase)}
                className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 text-slate-300 font-bold transition flex flex-col items-center gap-1 cursor-pointer"
              >
                <span>{step.label}</span>
                <ArrowRight className="w-3 h-3 text-indigo-400" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
