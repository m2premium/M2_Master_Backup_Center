// src/components/setlite/tracking/M2EmergencyIsolationSection.tsx
// Emergency Isolation & Kill-Switch Center with Incident Detection & Financial Transaction Guard

import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Database,
  Flame,
  Key,
  Lock,
  Play,
  RefreshCw,
  Search,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Unlock,
  Wallet,
  Zap,
} from 'lucide-react';
import {
  M2TrackedApplication,
  M2AppIsolationLevel,
  M2SecurityIncident,
  M2IncidentSeverity,
} from '../../../types/m2TrackingTypes';
import { m2ApplicationIdentityService } from '../../../services/m2ApplicationIdentityService';

interface M2EmergencyIsolationSectionProps {
  applications: M2TrackedApplication[];
  incidents: M2SecurityIncident[];
  onRefresh: () => void;
  onSelectAppForMonitoring: (app: M2TrackedApplication) => void;
}

export const M2EmergencyIsolationSection: React.FC<M2EmergencyIsolationSectionProps> = ({
  applications,
  incidents,
  onRefresh,
  onSelectAppForMonitoring,
}) => {
  const [selectedAppId, setSelectedAppId] = useState<string>(applications[0]?.id || '');
  const [targetIsolationLevel, setTargetIsolationLevel] = useState<M2AppIsolationLevel>('ISOLATED');
  const [isolationReason, setIsolationReason] = useState<string>('Suspicious telemetry deviation & credential anomaly detected.');
  const [incidentTypeToSimulate, setIncidentTypeToSimulate] = useState<M2SecurityIncident['type']>('SUSPICIOUS_TRANSACTION');
  const [incidentSeverityToSimulate, setIncidentSeverityToSimulate] = useState<M2IncidentSeverity>('CRITICAL');

  const [walletTestAmount, setWalletTestAmount] = useState<number>(1000);
  const [walletTxVerdict, setWalletTxVerdict] = useState<any | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const currentApp = applications.find((a) => a.id === selectedAppId) || applications[0];

  const showNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 4000);
  };

  const handleApplyIsolation = () => {
    if (!currentApp) return;

    m2ApplicationIdentityService.applyEmergencyIsolation({
      appId: currentApp.id,
      level: targetIsolationLevel,
      reason: isolationReason,
      actor: 'Chief Information Security Officer (CISO)',
      blockedOperations: [
        'TRANSACTION_CREATE',
        'FINANCIAL_SETTLEMENT',
        'API_MUTATION',
        'DATA_SYNC',
        'SESSION_ISSUANCE',
      ],
    });

    showNotice(`Isolation level ${targetIsolationLevel} enforced for ${currentApp.name}`);
    onRefresh();
  };

  const handleSimulateIncident = () => {
    if (!currentApp) return;

    const newInc = m2ApplicationIdentityService.recordIncident({
      appId: currentApp.id,
      appName: currentApp.name,
      type: incidentTypeToSimulate,
      severity: incidentSeverityToSimulate,
      description: `Simulated ${incidentTypeToSimulate}: Automated risk threshold triggered by operator security drill.`,
      actor: 'Security Chaos Test Agent',
    });

    showNotice(`Incident recorded: ${newInc.id} (${newInc.severity})`);
    onRefresh();
  };

  const handleTestGuardedTransaction = () => {
    if (!currentApp) return;

    const res = m2ApplicationIdentityService.evaluateWalletTransaction({
      appId: currentApp.id,
      amount: walletTestAmount,
      recipient: '0x1290...c43a (Settlement Gateway)',
      currency: 'USDC',
      operationType: 'TRANSFER',
    });
    setWalletTxVerdict(res);
  };

  const handleResolveIncident = (incId: string) => {
    m2ApplicationIdentityService.resolveIncident(incId, 'Operator mitigated risk, verified node integrity, and closed incident.');
    showNotice(`Incident ${incId} resolved.`);
    onRefresh();
  };

  return (
    <div className="space-y-6 font-mono">
      {/* 1. TOP BANNER */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-900 border border-rose-500/40 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <ShieldAlert className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-100">
                Incident Detection & Emergency Isolation (Kill Switch)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Detect → Analyze → Authorize → Broadcast Isolation → Stop Protected Operations → Preserve Ledger → Recovery
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">
              Kill-Switch Ready
            </span>
          </div>
        </div>

        {/* 4 Isolation Levels Visual Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-slate-800">
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-slate-500 text-[10px] block font-bold">LEVEL 01: WARNING</span>
            <span className="text-amber-400 font-bold">Telemetry Alerting</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Surveillance elevated</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-slate-500 text-[10px] block font-bold">LEVEL 02: RESTRICTED</span>
            <span className="text-orange-400 font-bold">Escrow Hold</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Dual-authorization required</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-slate-500 text-[10px] block font-bold">LEVEL 03: ISOLATED</span>
            <span className="text-rose-400 font-bold">Mutations Blocked</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Transactions rejected</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-slate-500 text-[10px] block font-bold">LEVEL 04: EMERGENCY LOCK</span>
            <span className="text-rose-500 font-bold">Zero-Trust Sever</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Hardware-enforced freeze</span>
          </div>
        </div>
      </div>

      {actionNotice && (
        <div className="p-3 rounded-xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-indigo-400" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* 2. ISOLATION DISPATCH & FINANCIAL GUARD DEMONSTRATOR */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Dispatch Emergency Isolation */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4 text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold uppercase text-slate-100 flex items-center gap-2">
              <Lock className="w-4 h-4 text-rose-400" />
              <span>Enforce Application Isolation</span>
            </h3>
            <span className="text-[10px] text-slate-500">Zero-Bypass Architecture</span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-slate-400 block mb-1">SELECT APPLICATION</label>
              <select
                value={selectedAppId}
                onChange={(e) => setSelectedAppId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-rose-500"
              >
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.name} (#{app.childRegNumber}) • Current: {app.isolationState?.level || 'NORMAL'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">TARGET ISOLATION LEVEL</label>
              <select
                value={targetIsolationLevel}
                onChange={(e) => setTargetIsolationLevel(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-rose-500"
              >
                <option value="NORMAL">NORMAL (All operations allowed)</option>
                <option value="WARNING">WARNING (Elevated telemetry)</option>
                <option value="RESTRICTED">RESTRICTED (Transactions held in escrow)</option>
                <option value="ISOLATED">ISOLATED (Mutations strictly blocked)</option>
                <option value="EMERGENCY_LOCK">EMERGENCY_LOCK (Total Kill Switch)</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">ISOLATION JUSTIFICATION / REASON</label>
              <input
                type="text"
                value={isolationReason}
                onChange={(e) => setIsolationReason(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-rose-500"
              />
            </div>

            <button
              onClick={handleApplyIsolation}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-rose-500/20 active:scale-95"
            >
              <Lock className="w-4 h-4" />
              <span>Apply Isolation Command ({targetIsolationLevel})</span>
            </button>
          </div>
        </div>

        {/* Right: Live Financial Transaction Guard Test */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4 text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold uppercase text-slate-100 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-amber-400" />
              <span>Financial Ledger Transaction Guard Test</span>
            </h3>
            <span className="text-[10px] text-amber-400">Preserve Ledger Integrity</span>
          </div>

          <div className="space-y-3">
            <p className="text-slate-400 text-xs">
              Test sending a transaction to {currentApp?.name || 'the application'}. If isolated, transactions are strictly rejected and ledger state remains consistent.
            </p>

            <div className="flex items-center gap-3">
              <div className="flex-1">
                <label className="text-slate-400 block mb-1">AMOUNT (USDC)</label>
                <input
                  type="number"
                  value={walletTestAmount}
                  onChange={(e) => setWalletTestAmount(Number(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex-1">
                <label className="text-slate-400 block mb-1">CURRENT ISOLATION</label>
                <div
                  className={`px-3 py-2 rounded-lg font-bold border ${
                    currentApp?.isolationState?.level === 'ISOLATED' ||
                    currentApp?.isolationState?.level === 'EMERGENCY_LOCK'
                      ? 'bg-rose-950/40 border-rose-500/40 text-rose-400'
                      : 'bg-slate-950 border-slate-800 text-emerald-400'
                  }`}
                >
                  {currentApp?.isolationState?.level || 'NORMAL'}
                </div>
              </div>
            </div>

            <button
              onClick={handleTestGuardedTransaction}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold transition flex items-center justify-center gap-2 cursor-pointer border border-amber-500/30"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Test Financial Guard Interceptor</span>
            </button>

            {walletTxVerdict && (
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Guard Status:</span>
                  <span
                    className={`font-bold ${
                      walletTxVerdict.allowed ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {walletTxVerdict.status}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Ledger State:</span>
                  <span className="text-emerald-400 font-bold">{walletTxVerdict.ledgerState}</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800 text-slate-300 mt-1">
                  {walletTxVerdict.reason}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. INCIDENT SIMULATOR & AUDIT LOG */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4 text-xs">
        <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold uppercase text-slate-100 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span>Simulate Security Anomaly Drill</span>
          </h3>
          <span className="text-[10px] text-slate-500">Automated Threat Mitigation Testing</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-slate-400 block mb-1">INCIDENT CLASSIFICATION</label>
            <select
              value={incidentTypeToSimulate}
              onChange={(e) => setIncidentTypeToSimulate(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-cyan-500"
            >
              <option value="REPEATED_AUTH_FAILURES">Repeated Authentication Failures</option>
              <option value="INVALID_CREDENTIALS">Invalid Credentials Presented</option>
              <option value="CREDENTIAL_COMPROMISE">Credential Compromise Indicators</option>
              <option value="ABNORMAL_COMMUNICATION">Abnormal Communication Patterns</option>
              <option value="SUSPICIOUS_TRANSACTION">Suspicious Transaction Activity</option>
              <option value="UNAUTHORIZED_REQUEST">Unauthorized Request / Scope Breach</option>
              <option value="INTEGRITY_FAILURE">Application Integrity Failure</option>
              <option value="REPEATED_API_FAILURES">Repeated API Failures</option>
              <option value="UNEXPECTED_BEHAVIOR">Unexpected Application Behavior</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">SEVERITY LEVEL</label>
            <select
              value={incidentSeverityToSimulate}
              onChange={(e) => setIncidentSeverityToSimulate(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-cyan-500"
            >
              <option value="NORMAL">NORMAL</option>
              <option value="WARNING">WARNING</option>
              <option value="CRITICAL">CRITICAL</option>
              <option value="EMERGENCY">EMERGENCY</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleSimulateIncident}
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/20 active:scale-95"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Simulate Incident</span>
            </button>
          </div>
        </div>

        {/* Live Incidents Feed */}
        <div className="space-y-2 pt-3 border-t border-slate-800">
          <div className="text-slate-400 font-bold uppercase text-[11px]">Active Security Incident Feed ({incidents.length})</div>
          <div className="divide-y divide-slate-800/60">
            {incidents.map((inc) => (
              <div key={inc.id} className="py-2.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        inc.severity === 'EMERGENCY'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : inc.severity === 'CRITICAL'
                          ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}
                    >
                      {inc.severity}
                    </span>
                    <span className="font-bold text-slate-200">{inc.appName}</span>
                    <span className="text-slate-500 text-[10px]">({inc.id})</span>
                    <span className="text-slate-500 text-[10px]">• {inc.timestamp}</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">{inc.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  {inc.status !== 'RESOLVED' ? (
                    <button
                      onClick={() => handleResolveIncident(inc.id)}
                      className="px-2.5 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 font-bold text-[11px] transition cursor-pointer"
                    >
                      Resolve Incident
                    </button>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-500 text-[10px] font-bold">
                      RESOLVED
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
