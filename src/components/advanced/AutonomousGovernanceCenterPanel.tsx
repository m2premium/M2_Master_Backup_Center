// src/components/advanced/AutonomousGovernanceCenterPanel.tsx
// M2-AGEE-BACKGROUND-INTEGRATION-001
// Dedicated AUTONOMOUS GOVERNANCE CENTER inside Existing Advanced System Settings.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  History,
  KeyRound,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Settings2,
  Shield,
  ShieldAlert,
  Wrench,
  XCircle,
} from 'lucide-react';
import type {
  AgeeDashboardOverview,
  AgeeScheduleConfig,
} from '../../types/m2SystemExplorerTypes';

type CenterSubView = 'workers' | 'approvals' | 'repairs' | 'jobs' | 'audit' | 'schedule';

interface OwnerSessionTokens {
  sessionToken?: string;
  csrfToken: string;
}

export const AutonomousGovernanceCenterPanel: React.FC = () => {
  const [subView, setSubView] = useState<CenterSubView>('workers');
  const [overview, setOverview] = useState<AgeeDashboardOverview | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [requiresUnlock, setRequiresUnlock] = useState<boolean>(false);
  const [unlockPassword, setUnlockPassword] = useState<string>('');
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const ownerTokensRef = useRef<OwnerSessionTokens | null>(null);

  const [scheduleDraft, setScheduleDraft] = useState<Partial<AgeeScheduleConfig>>({});

  const buildHeaders = useCallback((isMutating: boolean): Record<string, string> => {
    const headers: Record<string, string> = {};
    if (ownerTokensRef.current?.sessionToken) {
      headers['x-m2-vault-session'] = ownerTokensRef.current.sessionToken;
    }
    if (isMutating) {
      headers['Content-Type'] = 'application/json';
      if (ownerTokensRef.current?.csrfToken) {
        headers['x-m2-csrf-token'] = ownerTokensRef.current.csrfToken;
      }
    }
    return headers;
  }, []);

  const fetchOverview = useCallback(async () => {
    try {
      const res = await fetch('/api/m2-master/agee/overview', {
        credentials: 'include',
        headers: buildHeaders(false),
      });
      if (res.status === 401 || res.status === 403) {
        setRequiresUnlock(true);
        setLoading(false);
        return;
      }
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.overview) {
        setErrorBanner(data?.error || 'Unable to load M2-AGEE overview from backend.');
        setLoading(false);
        return;
      }
      setOverview(data.overview as AgeeDashboardOverview);
      setScheduleDraft(data.overview.scheduleConfig || {});
      setRequiresUnlock(false);
      setErrorBanner(null);
    } catch {
      setErrorBanner('Backend API unreachable while fetching M2-AGEE engine state.');
    } finally {
      setLoading(false);
    }
  }, [buildHeaders]);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      try {
        const sessRes = await fetch('/api/repository/github/owner/session', {
          credentials: 'include',
          headers: buildHeaders(false),
        });
        const sessData = await sessRes.json().catch(() => ({}));
        if (!active) return;
        if (sessRes.ok && sessData?.success && sessData?.isUnlocked && sessData?.csrfToken) {
          ownerTokensRef.current = {
            ...(ownerTokensRef.current?.sessionToken
              ? { sessionToken: ownerTokensRef.current.sessionToken }
              : {}),
            csrfToken: sessData.csrfToken,
          };
          setRequiresUnlock(false);
          await fetchOverview();
          return;
        }
      } catch {
        // Fall through to overview probe / unlock gate
      }
      if (active) {
        await fetchOverview();
      }
    };
    void bootstrap();
    return () => {
      active = false;
    };
  }, [buildHeaders, fetchOverview]);

  // Read-only UI polling only (authoritative schedule lives on backend server)
  useEffect(() => {
    if (requiresUnlock) return;
    const poll = setInterval(() => {
      void fetchOverview();
    }, 10000);
    return () => clearInterval(poll);
  }, [requiresUnlock, fetchOverview]);

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError(null);
    setBusyAction('unlock');
    try {
      const res = await fetch('/api/repository/github/owner/unlock', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: unlockPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.csrfToken) {
        setUnlockError(data?.error || 'Super Admin vault authentication failed.');
        return;
      }
      ownerTokensRef.current = {
        sessionToken: data.sessionToken,
        csrfToken: data.csrfToken,
      };
      setUnlockPassword('');
      setRequiresUnlock(false);
      await fetchOverview();
    } catch {
      setUnlockError('Network error while unlocking Super Admin session.');
    } finally {
      setBusyAction(null);
    }
  };

  const callMutatingEndpoint = async (
    actionKey: string,
    url: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) => {
    setBusyAction(actionKey);
    setErrorBanner(null);
    setStatusMessage(null);
    try {
      const res = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        headers: buildHeaders(true),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setRequiresUnlock(true);
        return;
      }
      if (!res.ok || data?.success === false) {
        setErrorBanner(data?.error || `Operation ${actionKey} was denied by backend policy.`);
        return;
      }
      if (data?.overview) {
        setOverview(data.overview as AgeeDashboardOverview);
        setScheduleDraft(data.overview.scheduleConfig || {});
      } else {
        await fetchOverview();
      }
      setStatusMessage(successMsg);
    } catch {
      setErrorBanner(`Request failed for ${actionKey}.`);
    } finally {
      setBusyAction(null);
    }
  };

  if (loading) {
    return (
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-slate-300 flex items-center gap-2">
        <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
        <span>Loading Autonomous Governance Center telemetry...</span>
      </div>
    );
  }

  if (requiresUnlock) {
    return (
      <div className="max-w-lg mx-auto my-6 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-cyan-400">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">
              Super Admin Session Required — Autonomous Governance Center
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              M2-AGEE continues running persistently on the backend. Authenticate your Super Admin Vault session to inspect worker telemetry, approve Level 2 changes, or adjust monitoring schedules.
            </p>
          </div>
        </div>

        {unlockError && (
          <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-800/80 text-xs text-rose-200">
            {unlockError}
          </div>
        )}

        <form onSubmit={handleUnlockSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="agee-vault-password"
              className="block text-[11px] font-mono uppercase text-slate-400 mb-1"
            >
              Super Admin Vault Password
            </label>
            <input
              id="agee-vault-password"
              type="password"
              value={unlockPassword}
              onChange={(e) => setUnlockPassword(e.target.value)}
              placeholder="Enter Super Admin password"
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none"
              required
            />
          </div>
          <button
            type="submit"
            disabled={busyAction === 'unlock'}
            className="w-full py-2 px-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {busyAction === 'unlock' ? 'Verifying Session...' : 'Unlock Autonomous Governance Center'}
          </button>
        </form>
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="p-6 bg-slate-900 border border-rose-800/70 rounded-xl text-xs text-rose-200 space-y-3">
        <p>{errorBanner || 'M2-AGEE backend state is currently unavailable.'}</p>
        <button
          type="button"
          onClick={() => void fetchOverview()}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 font-mono cursor-pointer"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const isNonCriticalPaused = overview.engineStatus === 'PAUSED_NON_CRITICAL';

  return (
    <div id="autonomous-governance-center" className="space-y-4">
      {/* Header Control Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Shield className="w-4 h-4 text-cyan-400 shrink-0" />
            <h2 className="text-sm font-bold text-white tracking-tight">
              AUTONOMOUS GOVERNANCE CENTER — {overview.engineName}
            </h2>
          </div>
          <p className="text-xs font-mono text-slate-400 tabular-nums">
            Status: <span className="text-cyan-300 font-semibold">{overview.engineStatus}</span>
            {' · '}
            Critical Security: <span className="text-emerald-400 font-semibold">ENFORCING (NON-PAUSEABLE)</span>
            {' · '}
            Lock: <span className="text-amber-300 font-semibold">{overview.architectureLockStatus}</span>
            {' · '}
            Sync Health: <span className="text-slate-200 font-semibold">{overview.synchronizationHealth}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="btn-agee-run-check"
            disabled={Boolean(busyAction)}
            onClick={() =>
              void callMutatingEndpoint(
                'run-check',
                '/api/m2-master/agee/run-check',
                { jobType: 'FULL_INTEGRITY_INSPECTION' },
                'Manual full integrity inspection executed by backend worker.'
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{busyAction === 'run-check' ? 'Running...' : 'Run Integrity Check'}</span>
          </button>

          {isNonCriticalPaused ? (
            <button
              type="button"
              id="btn-agee-resume"
              disabled={Boolean(busyAction)}
              onClick={() =>
                void callMutatingEndpoint(
                  'resume',
                  '/api/m2-master/agee/resume',
                  {},
                  'Resumed non-critical scheduled inspections.'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Resume Non-Critical</span>
            </button>
          ) : (
            <button
              type="button"
              id="btn-agee-pause"
              disabled={Boolean(busyAction)}
              onClick={() =>
                void callMutatingEndpoint(
                  'pause',
                  '/api/m2-master/agee/pause',
                  {},
                  'Paused non-critical inspections. Critical security remains active.'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 text-xs font-semibold cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause Non-Critical</span>
            </button>
          )}

          <button
            type="button"
            id="btn-agee-refresh"
            disabled={Boolean(busyAction)}
            onClick={() => void fetchOverview()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-mono cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {errorBanner && (
        <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800 text-xs text-rose-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorBanner}</span>
        </div>
      )}

      {statusMessage && (
        <div className="p-3 rounded-lg bg-emerald-950/50 border border-emerald-800 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Primary KPI Strip (Tabular Numerals) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] font-mono text-slate-400">Components Inspected</div>
          <div className="text-lg font-bold font-mono text-white tabular-nums mt-0.5">
            {overview.componentsInspected}
          </div>
          <div className="text-[11px] font-mono text-slate-400 tabular-nums">
            Compliant {overview.compliantComponents} · Non-Compliant {overview.nonCompliantComponents}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] font-mono text-slate-400">Critical Violations</div>
          <div className="text-lg font-bold font-mono text-rose-300 tabular-nums mt-0.5">
            {overview.criticalViolations}
          </div>
          <div className="text-[11px] font-mono text-slate-400 tabular-nums">
            Registry Valid: {overview.registryIntegrityValid ? 'YES' : 'NO'}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] font-mono text-slate-400">Pending Approvals (L2)</div>
          <div className="text-lg font-bold font-mono text-amber-300 tabular-nums mt-0.5">
            {overview.pendingApprovalsCount}
          </div>
          <div className="text-[11px] font-mono text-slate-400">Requires Super Admin</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] font-mono text-slate-400">Safe Auto Repairs (L1)</div>
          <div className="text-lg font-bold font-mono text-emerald-300 tabular-nums mt-0.5">
            {overview.automaticRepairsCount}
          </div>
          <div className="text-[11px] font-mono text-slate-400 tabular-nums">
            Restarts: {overview.recoveryRestartCount}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] font-mono text-slate-400">Dead-Letter / Failed Jobs</div>
          <div className="text-lg font-bold font-mono text-slate-100 tabular-nums mt-0.5">
            {overview.deadLetterJobsCount} / {overview.failedJobsCount}
          </div>
          <div className="text-[11px] font-mono text-slate-400 tabular-nums">
            Queue Depth: {overview.resourceUsage.queueDepth}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] font-mono text-slate-400">Worker Resource Usage</div>
          <div className="text-lg font-bold font-mono text-cyan-300 tabular-nums mt-0.5">
            {overview.resourceUsage.heapUsedMb} MB
          </div>
          <div className="text-[11px] font-mono text-slate-400 tabular-nums">
            RSS {overview.resourceUsage.rssMb} MB · Sweep {overview.resourceUsage.lastSweepDurationMs}ms
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar border-b border-slate-800">
        {[
          { id: 'workers' as const, label: 'Workers & Policies', icon: Cpu },
          { id: 'approvals' as const, label: `Pending Approvals (${overview.pendingApprovalsCount})`, icon: ShieldAlert },
          { id: 'repairs' as const, label: `Repairs & Alerts (${overview.recentRepairs.length})`, icon: Wrench },
          { id: 'jobs' as const, label: `Jobs & Dead-Letter (${overview.deadLetterJobsCount})`, icon: RotateCcw },
          { id: 'audit' as const, label: `Audit & Recovery Log (${overview.recentExecutions.length})`, icon: History },
          { id: 'schedule' as const, label: 'Schedule & Limits', icon: Settings2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubView(tab.id)}
              className={`px-3 py-2 text-xs font-mono whitespace-nowrap flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-cyan-400 text-cyan-300 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-view 1: Workers & Active Policies */}
      {subView === 'workers' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Persistent Backend Worker Pool
              </h3>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                Part 1: {overview.derivedCounters.part1InternalAppsCount} · Part 2: {overview.derivedCounters.part2TotalAppsCount} · Last Inspection: {overview.lastSuccessfulIntegrityInspection ? new Date(overview.lastSuccessfulIntegrityInspection).toLocaleTimeString() : 'Pending'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                    <th className="py-2 pr-3">Worker</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Processed</th>
                    <th className="py-2 pr-3">Restarts</th>
                    <th className="py-2 pr-3">Heartbeat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {overview.workers.map((w) => (
                    <tr key={w.workerId} className="text-slate-200">
                      <td className="py-2 pr-3">
                        <div className="font-semibold text-slate-100">{w.displayName}</div>
                        <div className="text-[11px] text-slate-400">
                          {w.workerId} · {w.serviceAccountId}
                        </div>
                      </td>
                      <td className="py-2 pr-3">
                        <span
                          className={
                            w.status === 'ACTIVE'
                              ? 'text-emerald-400 font-semibold'
                              : w.status === 'PAUSED'
                              ? 'text-amber-300 font-semibold'
                              : 'text-rose-400 font-semibold'
                          }
                        >
                          {w.status}
                        </span>
                        {w.criticalSecurityProtected && (
                          <div className="text-[10px] text-cyan-400">Non-Pauseable</div>
                        )}
                      </td>
                      <td className="py-2 pr-3 tabular-nums">{w.processedCount}</td>
                      <td className="py-2 pr-3 tabular-nums">{w.restartedCount}</td>
                      <td className="py-2 pr-3 tabular-nums text-slate-400">
                        {w.heartbeatAt ? new Date(w.heartbeatAt).toLocaleTimeString() : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Active Enforcement Policies
            </h3>
            <div className="divide-y divide-slate-800/70">
              {overview.activePolicies.map((pol) => (
                <div key={pol.policyId} className="py-2.5 space-y-0.5">
                  <div className="text-xs font-medium text-slate-100">{pol.name}</div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {pol.policyId} ·{' '}
                    <span className={pol.criticalNonPauseable ? 'text-cyan-300' : 'text-emerald-300'}>
                      {pol.enforcementMode}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sub-view 2: Level 2 Super Admin Approvals */}
      {subView === 'approvals' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Level 2 — Administrator Approval Queue (Structural, Ownership, Dependencies, Contracts)
          </h3>
          {overview.pendingApprovals.length === 0 ? (
            <p className="text-xs text-slate-400 font-mono py-4">
              No Level 2 governance proposals queued. All inspected components satisfy structural ownership and contracts.
            </p>
          ) : (
            <div className="divide-y divide-slate-800">
              {overview.pendingApprovals.map((prop) => (
                <div key={prop.proposalId} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-white">
                      {prop.componentId} — {prop.changeCategory}
                    </div>
                    <div className="text-xs text-slate-300">{prop.proposedChange}</div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {prop.proposalId} · Status: {prop.status} · Detected by {prop.detectedByWorkerId}
                    </div>
                  </div>
                  {prop.status === 'PENDING' ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={Boolean(busyAction)}
                        onClick={() =>
                          void callMutatingEndpoint(
                            `approve-${prop.proposalId}`,
                            `/api/m2-master/agee/approvals/${encodeURIComponent(prop.proposalId)}/approve`,
                            { notes: 'Approved via Autonomous Governance Center' },
                            `Approved and applied Level 2 proposal ${prop.proposalId}.`
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busyAction)}
                        onClick={() =>
                          void callMutatingEndpoint(
                            `reject-${prop.proposalId}`,
                            `/api/m2-master/agee/approvals/${encodeURIComponent(prop.proposalId)}/reject`,
                            { notes: 'Rejected via Autonomous Governance Center' },
                            `Rejected Level 2 proposal ${prop.proposalId}.`
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-rose-300 text-xs font-semibold cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-mono text-slate-400 shrink-0">
                      {prop.status} {prop.reviewedBy ? `by ${prop.reviewedBy}` : ''}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sub-view 3: Repairs & Critical Alerts */}
      {subView === 'repairs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Autonomous Repairs Ledger (Level 1 Auto & Level 2 Approved)
            </h3>
            {overview.recentRepairs.length === 0 ? (
              <p className="text-xs text-slate-400 font-mono py-3">No repairs executed yet.</p>
            ) : (
              <div className="divide-y divide-slate-800/80 max-h-96 overflow-y-auto">
                {overview.recentRepairs.map((rep) => (
                  <div key={rep.repairId} className="py-2.5 space-y-0.5">
                    <div className="text-xs font-medium text-slate-100">{rep.summary}</div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {rep.repairLevel} · {rep.executionId} · Worker: {rep.workerId} · {new Date(rep.executedAt).toLocaleTimeString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-300">
              Level 3 Critical Protection Alerts & Blocks
            </h3>
            {overview.recentAlerts.length === 0 ? (
              <p className="text-xs text-slate-400 font-mono py-3">
                Zero Level 3 boundary violations detected.
              </p>
            ) : (
              <div className="divide-y divide-slate-800/80 max-h-96 overflow-y-auto">
                {overview.recentAlerts.map((al) => (
                  <div key={al.alertId} className="py-2.5 space-y-0.5">
                    <div className="text-xs font-semibold text-rose-300 flex items-center gap-1.5">
                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{al.operation} — {al.targetComponentId}</span>
                    </div>
                    <div className="text-xs text-slate-300">{al.message}</div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {al.reasonCode} · Actor: {al.actorId} · {new Date(al.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub-view 4: Jobs & Dead-Letter Queue */}
      {subView === 'jobs' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-300">
              Dead-Letter Queue ({overview.deadLetterJobs.length})
            </h3>
            {overview.deadLetterJobs.length === 0 ? (
              <p className="text-xs text-slate-400 font-mono">Dead-letter queue is empty.</p>
            ) : (
              <div className="divide-y divide-slate-800">
                {overview.deadLetterJobs.map((dlq) => (
                  <div key={dlq.jobId} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-white">
                        {dlq.jobType} ({dlq.jobId})
                      </div>
                      <div className="text-[11px] font-mono text-rose-300">
                        Attempts: {dlq.attempts}/{dlq.maxAttempts} · Error: {dlq.lastError || 'Unknown'}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={Boolean(busyAction)}
                      onClick={() =>
                        void callMutatingEndpoint(
                          `retry-${dlq.jobId}`,
                          `/api/m2-master/agee/jobs/${encodeURIComponent(dlq.jobId)}/retry`,
                          {},
                          `Re-queued dead-letter job ${dlq.jobId}.`
                        )
                      }
                      className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      Retry Job
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Recent Durable Background Jobs
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                    <th className="py-2 pr-3">Job Type</th>
                    <th className="py-2 pr-3">Trigger</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Duration</th>
                    <th className="py-2 pr-3">Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {overview.activeJobs.slice(0, 20).map((job) => (
                    <tr key={job.jobId} className="text-slate-200">
                      <td className="py-2 pr-3">{job.jobType}</td>
                      <td className="py-2 pr-3 text-slate-400">{job.triggerSource}</td>
                      <td className="py-2 pr-3">{job.status}</td>
                      <td className="py-2 pr-3 tabular-nums">
                        {job.durationMs !== null ? `${job.durationMs}ms` : '—'}
                      </td>
                      <td className="py-2 pr-3 text-slate-400 max-w-md truncate">
                        {job.resultSummary || job.lastError || 'Queued'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Sub-view 5: Execution Audit & Recovery History */}
      {subView === 'audit' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Append-Protected Execution & Recovery Audit Ledger (Secrets Redacted)
          </h3>
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                  <th className="py-2 pr-3">Timestamp</th>
                  <th className="py-2 pr-3">Execution ID</th>
                  <th className="py-2 pr-3">Worker</th>
                  <th className="py-2 pr-3">Action</th>
                  <th className="py-2 pr-3">Target</th>
                  <th className="py-2 pr-3">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {overview.recentExecutions.map((log) => (
                  <tr key={log.auditId} className="text-slate-200">
                    <td className="py-2 pr-3 tabular-nums text-slate-400">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="py-2 pr-3 text-slate-400">{log.executionId}</td>
                    <td className="py-2 pr-3">{log.workerId}</td>
                    <td className="py-2 pr-3">{log.actionType}</td>
                    <td className="py-2 pr-3 text-slate-300">{log.targetComponent}</td>
                    <td className="py-2 pr-3">
                      <span
                        className={
                          log.result === 'SUCCESS'
                            ? 'text-emerald-400'
                            : log.result === 'RECOVERED'
                            ? 'text-amber-300'
                            : log.result === 'DENIED' || log.result === 'FAILED'
                            ? 'text-rose-400'
                            : 'text-slate-300'
                        }
                      >
                        {log.result}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-view 6: Schedule & Resource Configuration */}
      {subView === 'schedule' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4 max-w-2xl">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Monitoring Frequency & Resource Budget Configuration
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            <label className="space-y-1">
              <span className="text-slate-400 block">Lightweight Health Interval (ms)</span>
              <input
                type="number"
                min={5000}
                value={scheduleDraft.lightweightHealthIntervalMs ?? 15000}
                onChange={(e) =>
                  setScheduleDraft((p) => ({ ...p, lightweightHealthIntervalMs: Number(e.target.value) }))
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 block">Dependency Reconcile Interval (ms)</span>
              <input
                type="number"
                min={5000}
                value={scheduleDraft.dependencyReconcileIntervalMs ?? 30000}
                onChange={(e) =>
                  setScheduleDraft((p) => ({ ...p, dependencyReconcileIntervalMs: Number(e.target.value) }))
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 block">Full Integrity Interval (ms)</span>
              <input
                type="number"
                min={5000}
                value={scheduleDraft.fullIntegrityIntervalMs ?? 60000}
                onChange={(e) =>
                  setScheduleDraft((p) => ({ ...p, fullIntegrityIntervalMs: Number(e.target.value) }))
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 block">Max Sweep Budget (ms)</span>
              <input
                type="number"
                min={100}
                value={scheduleDraft.maxSweepDurationBudgetMs ?? 1500}
                onChange={(e) =>
                  setScheduleDraft((p) => ({ ...p, maxSweepDurationBudgetMs: Number(e.target.value) }))
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100"
              />
            </label>
          </div>
          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={() =>
              void callMutatingEndpoint(
                'save-config',
                '/api/m2-master/agee/config',
                scheduleDraft as Record<string, unknown>,
                'Updated persistent M2-AGEE schedule and resource budgets.'
              )
            }
            className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
          >
            Save Schedule Configuration
          </button>
        </div>
      )}
    </div>
  );
};
