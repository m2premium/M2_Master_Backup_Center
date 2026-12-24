// src/components/setlite/tracking/M2IdentityDashboardSection.tsx
// Section 01: Dashboard (Default Landing Section) for M2 Application Identity & Secure Communication Center

import React, { useState, useMemo } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Database,
  ExternalLink,
  Flame,
  Globe,
  HardDrive,
  Key,
  Layers,
  Lock,
  Play,
  Radio,
  RefreshCw,
  Search,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Unlock,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  M2TrackedApplication,
  M2SecurityIncident,
  M2AppIsolationLevel,
} from '../../../types/m2TrackingTypes';
import { m2ApplicationIdentityService } from '../../../services/m2ApplicationIdentityService';

interface M2IdentityDashboardSectionProps {
  applications: M2TrackedApplication[];
  incidents: M2SecurityIncident[];
  onSelectAppForMonitoring: (app: M2TrackedApplication) => void;
  onNavigateToSection: (sectionId: string) => void;
  onRefreshTelemetry: () => void;
}

export const M2IdentityDashboardSection: React.FC<M2IdentityDashboardSectionProps> = ({
  applications,
  incidents,
  onSelectAppForMonitoring,
  onNavigateToSection,
  onRefreshTelemetry,
}) => {
  const [walletTestAmount, setWalletTestAmount] = useState<number>(250);
  const [walletTxResult, setWalletTxResult] = useState<any | null>(null);
  const [isTestingWallet, setIsTestingWallet] = useState<boolean>(false);
  const [selectedIncidentFilter, setSelectedIncidentFilter] = useState<'ALL' | 'OPEN' | 'EMERGENCY'>('ALL');

  // Aggregated KPIs
  const metrics = useMemo(() => {
    const total = applications.length;
    const online = applications.filter((a) => a.onlineStatus === 'ONLINE').length;
    const offline = applications.filter((a) => a.onlineStatus === 'OFFLINE').length;
    const degraded = applications.filter((a) => a.onlineStatus === 'DEGRADED' || a.onlineStatus === 'STANDBY').length;
    const healthy = applications.filter((a) => a.healthStatus === 'HEALTHY').length;
    const critical = applications.filter((a) => a.healthStatus === 'CRITICAL' || a.healthStatus === 'DEGRADED').length;
    const isolated = applications.filter(
      (a) => a.isolationState && (a.isolationState.level === 'ISOLATED' || a.isolationState.level === 'EMERGENCY_LOCK')
    ).length;
    const restricted = applications.filter(
      (a) => a.isolationState && a.isolationState.level === 'RESTRICTED'
    ).length;
    const credentialActive = applications.filter((a) => a.credentialStatus === 'ACTIVE').length;
    const updatesAvailable = applications.filter(
      (a) => a.updateState === 'UPDATE_AVAILABLE' || a.updateState === 'PATCH_PENDING'
    ).length;
    const openIncidents = incidents.filter((i) => i.status === 'OPEN' || i.status === 'INVESTIGATING').length;
    const emergencyAlerts = incidents.filter(
      (i) => (i.severity === 'EMERGENCY' || i.severity === 'CRITICAL') && i.status !== 'RESOLVED'
    ).length;

    return {
      total,
      online,
      offline,
      degraded,
      healthy,
      critical,
      isolated,
      restricted,
      credentialActive,
      updatesAvailable,
      openIncidents,
      emergencyAlerts,
    };
  }, [applications, incidents]);

  // Filtered incidents
  const filteredIncidents = useMemo(() => {
    if (selectedIncidentFilter === 'OPEN') {
      return incidents.filter((i) => i.status !== 'RESOLVED');
    }
    if (selectedIncidentFilter === 'EMERGENCY') {
      return incidents.filter((i) => i.severity === 'EMERGENCY' || i.severity === 'CRITICAL');
    }
    return incidents;
  }, [incidents, selectedIncidentFilter]);

  // Test Wallet Transaction Guard
  const handleTestWalletGuard = async () => {
    setIsTestingWallet(true);
    const walletApp = applications.find(
      (a) => a.name.toLowerCase().includes('wallet') || a.id === 'APP-1857'
    ) || applications[0];

    try {
      await new Promise((r) => setTimeout(r, 450));
      const result = m2ApplicationIdentityService.evaluateWalletTransaction({
        appId: walletApp ? walletApp.id : 'APP-1857',
        amount: walletTestAmount,
        recipient: '0x8892...f7a1 (Treasury Liquidity Buffer)',
        currency: 'USDC',
        operationType: 'TRANSFER',
      });
      setWalletTxResult(result);
    } finally {
      setIsTestingWallet(false);
    }
  };

  const handleToggleAppIsolation = (app: M2TrackedApplication, targetLevel: M2AppIsolationLevel) => {
    m2ApplicationIdentityService.applyEmergencyIsolation({
      appId: app.id,
      level: targetLevel,
      reason: `Manual toggle via Dashboard Section 01 (${targetLevel})`,
      actor: 'Security Operations Officer',
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. TOP HEADER & TELEMETRY HUB */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-indigo-500/40 shadow-xl space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-bold text-slate-100 tracking-tight font-mono">
                Section 01: Central Identity & Security Dashboard
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Zero-Trust Trust Layer Nominal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={onRefreshTelemetry}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono font-bold transition-all cursor-pointer active:scale-95"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              <span>Refresh Telemetry</span>
            </button>
            <button
              onClick={() => onNavigateToSection('registration')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-mono font-bold transition-all cursor-pointer shadow-lg shadow-indigo-500/20 active:scale-95"
            >
              <Key className="w-3.5 h-3.5" />
              <span>Register & Pair Application</span>
            </button>
          </div>
        </div>

        {/* 6-Column KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Registered Apps */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>REGISTERED APPS</span>
            </div>
            <div className="text-xl font-bold font-mono text-slate-100 mt-1">{metrics.total}</div>
            <div className="text-[10px] text-slate-500 font-mono mt-0.5">Authoritative Registry</div>
          </div>

          {/* Online Fleet */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              <span>ONLINE / FLEET</span>
            </div>
            <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
              {metrics.online} <span className="text-xs text-slate-500 font-normal">/ {metrics.total}</span>
            </div>
            <div className="text-[10px] text-emerald-500/80 font-mono mt-0.5">{metrics.offline} offline nodes</div>
          </div>

          {/* Application Health */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-teal-400" />
              <span>HEALTH STATUS</span>
            </div>
            <div className="text-xl font-bold font-mono text-teal-300 mt-1">
              {metrics.healthy} <span className="text-xs text-slate-500">Nominal</span>
            </div>
            <div className="text-[10px] text-slate-500 font-mono mt-0.5">
              {metrics.critical > 0 ? `${metrics.critical} critical/degraded` : '0 issues detected'}
            </div>
          </div>

          {/* Isolation Status */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>ISOLATION STATUS</span>
            </div>
            <div className="text-xl font-bold font-mono text-amber-300 mt-1">
              {metrics.isolated} <span className="text-xs text-slate-500">Isolated</span>
            </div>
            <div className="text-[10px] text-amber-500/80 font-mono mt-0.5">
              {metrics.restricted} in restricted mode
            </div>
          </div>

          {/* Credentials Status */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <Key className="w-3.5 h-3.5 text-cyan-400" />
              <span>CREDENTIALS</span>
            </div>
            <div className="text-xl font-bold font-mono text-cyan-300 mt-1">
              {metrics.credentialActive} <span className="text-xs text-slate-500">Active</span>
            </div>
            <div className="text-[10px] text-cyan-400/80 font-mono mt-0.5">Masked Vault Anchored</div>
          </div>

          {/* Critical Alerts / Incidents */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              <span>INCIDENTS / ALERTS</span>
            </div>
            <div className="text-xl font-bold font-mono text-rose-400 mt-1">
              {metrics.openIncidents}
            </div>
            <div className="text-[10px] text-rose-500/80 font-mono mt-0.5">
              {metrics.emergencyAlerts} emergency severity
            </div>
          </div>
        </div>
      </div>

      {/* 2. CRITICAL INCIDENTS & EMERGENCY ALERTS MONITOR */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <ShieldAlert className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold font-mono uppercase text-slate-100">
              Security Incidents & Telemetric Alert Stream
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
              {filteredIncidents.length} Records
            </span>
          </div>

          <div className="flex items-center gap-2">
            {(['ALL', 'OPEN', 'EMERGENCY'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setSelectedIncidentFilter(filter)}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                  selectedIncidentFilter === filter
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {filteredIncidents.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-slate-950/60 border border-slate-800/80">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <div className="text-sm font-mono font-bold text-slate-300">All Security Parameters Nominal</div>
            <div className="text-xs text-slate-500 font-mono mt-1">
              Zero uncontained critical incidents across the authorized M2 application fleet.
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {filteredIncidents.slice(0, 4).map((incident) => {
              const targetApp = applications.find((a) => a.id === incident.appId);
              return (
                <div key={incident.id} className="py-3 flex items-start justify-between gap-4 flex-wrap">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          incident.severity === 'EMERGENCY'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse'
                            : incident.severity === 'CRITICAL'
                            ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {incident.severity}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-200">{incident.appName}</span>
                      <span className="text-[11px] font-mono text-slate-400">({incident.appId})</span>
                      <span className="text-[10px] font-mono text-slate-500">• {incident.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-300 font-mono">{incident.description}</p>
                    {incident.mitigationApplied && (
                      <div className="text-[11px] text-emerald-400 font-mono flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Mitigation: {incident.mitigationApplied}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {targetApp && (
                      <button
                        onClick={() => onSelectAppForMonitoring(targetApp)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold transition cursor-pointer flex items-center gap-1.5"
                      >
                        <Terminal className="w-3 h-3 text-cyan-400" />
                        <span>Inspect Node</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. AUTHORIZED M2 APPLICATIONS FLEET (WITH DEDICATED APP DASHBOARD SHORTCUTS) */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-bold font-mono uppercase text-slate-100 flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-400" />
              <span>Authorized Application Registry & Fleet Status</span>
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Unique Application IDs • Masked Vault Credentials • Per-App Dedicated Monitoring
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigateToSection('applications')}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>View Full Inventory ({applications.length})</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 3-Column Highlight Cards for M2 Apps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {applications.slice(0, 6).map((app) => {
            const isIsolated = app.isolationState?.level === 'ISOLATED' || app.isolationState?.level === 'EMERGENCY_LOCK';
            const isRestricted = app.isolationState?.level === 'RESTRICTED';

            return (
              <div
                key={app.id}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                  isIsolated
                    ? 'bg-rose-950/20 border-rose-500/50'
                    : isRestricted
                    ? 'bg-amber-950/20 border-amber-500/50'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                      ID: {app.id} • #{app.childRegNumber}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        app.onlineStatus === 'ONLINE'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      }`}
                    >
                      {app.onlineStatus}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold font-mono text-slate-100">{app.name}</h4>
                    <p className="text-[11px] text-slate-400 font-mono truncate">{app.packageIdentity}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-2 border-t border-slate-800/80">
                    <div>
                      <span className="text-slate-500 block text-[10px]">VERSION</span>
                      <span className="text-slate-300 font-bold">{app.appVersion}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">CREDENTIAL</span>
                      <span className="text-cyan-400 font-bold">{app.credentialMasked}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">ISOLATION</span>
                      <span
                        className={`font-bold ${
                          isIsolated ? 'text-rose-400' : isRestricted ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        {app.isolationState?.level || 'NORMAL'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">HEARTBEAT</span>
                      <span className="text-slate-400">{app.lastHeartbeat || 'Just now'}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onSelectAppForMonitoring(app)}
                    className="flex-1 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-xs font-mono font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Activity className="w-3 h-3" />
                    <span>Dedicated Dashboard</span>
                  </button>

                  <button
                    onClick={() => handleToggleAppIsolation(app, isIsolated ? 'NORMAL' : 'ISOLATED')}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono font-bold transition flex items-center gap-1 cursor-pointer ${
                      isIsolated
                        ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30'
                        : 'bg-rose-600/20 border-rose-500/40 text-rose-300 hover:bg-rose-600/30'
                    }`}
                    title={isIsolated ? 'Restore to Normal Operation' : 'Trigger Emergency Isolation Kill-Switch'}
                  >
                    {isIsolated ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                    <span>{isIsolated ? 'Restore' : 'Kill-Switch'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. FINANCIAL ISOLATION & SERVER-SIDE TRANSACTION BLOCKING DEMO */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 border border-indigo-500/30 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                <Database className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-bold font-mono uppercase text-slate-100">
                Financial Applications Isolation & Transaction Guard (e.g. M2 Wallet)
              </h3>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Enforced server-side: rejects new transaction requests while isolated, protects in-flight ledger states.
            </p>
          </div>

          <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
            Strict Ledger Safety Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
            <div className="text-xs font-mono font-bold text-slate-300 uppercase">
              Simulate Financial Transaction Dispatch
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <label className="text-[10px] font-mono text-slate-400 block mb-1">AMOUNT (USDC)</label>
                <input
                  type="number"
                  value={walletTestAmount}
                  onChange={(e) => setWalletTestAmount(Number(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex-1">
                <label className="text-[10px] font-mono text-slate-400 block mb-1">TARGET APPLICATION</label>
                <div className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-indigo-400 font-bold">
                  M2 Wallet (APP-1857)
                </div>
              </div>
            </div>

            <button
              onClick={handleTestWalletGuard}
              disabled={isTestingWallet}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-mono font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-500/20 active:scale-95 disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{isTestingWallet ? 'Evaluating Security Pipeline...' : 'Dispatch Guarded Transaction'}</span>
            </button>
          </div>

          {/* Test Output Console */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-xs space-y-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase flex items-center justify-between">
              <span>LEDGER GUARD EXECUTION REPORT</span>
              {walletTxResult && (
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    walletTxResult.allowed
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-rose-500/20 text-rose-400'
                  }`}
                >
                  {walletTxResult.status}
                </span>
              )}
            </div>

            {walletTxResult ? (
              <div className="space-y-1.5 text-[11px] pt-1 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Transaction ID:</span>
                  <span className="text-slate-300 font-bold">{walletTxResult.transactionId}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Ledger State:</span>
                  <span className="text-emerald-400 font-bold">{walletTxResult.ledgerState}</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800 text-slate-300 mt-2">
                  <span className="text-slate-500 block text-[10px]">VERDICT:</span>
                  {walletTxResult.reason}
                </div>
              </div>
            ) : (
              <div className="h-24 flex items-center justify-center text-slate-500 text-center">
                Click &quot;Dispatch Guarded Transaction&quot; to test real-time validation against the active isolation policy.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
