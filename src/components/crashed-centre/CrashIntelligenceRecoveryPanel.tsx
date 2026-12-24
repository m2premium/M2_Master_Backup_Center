// src/components/crashed-centre/CrashIntelligenceRecoveryPanel.tsx
// M2-CRASH-ALPHA-INTELLIGENT-RECOVERY-001
// Sections A-O Universal Failure Detection, Cross-Module Impact, Alpha 14-Point Plan,
// Checkpoint/Rollback, 10-Point Verification & Failure Prevention UI inside M2 Crash Center.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Database,
  FileText,
  Filter,
  History,
  KeyRound,
  Layers,
  Lock,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type {
  CrashAlphaDashboardOverview,
  CrashIncidentRecord,
  MonitoringScopeDomain,
} from '../../types/m2CrashedCentreTypes';

type SectionGroup = 'ALL_AO' | 'A_G_MONITOR' | 'H_I_ALPHA' | 'J_K_RECOVERY' | 'L_N_ANALYTICS' | 'O_AUDIT';

interface OwnerTokens {
  sessionToken?: string;
  csrfToken: string;
}

const SECTION_LABELS: Array<{ code: string; title: string }> = [
  { code: 'A', title: 'Global System Health' },
  { code: 'B', title: 'Live Incident Monitor' },
  { code: 'C', title: 'Module Crash Monitor' },
  { code: 'D', title: 'Function & Service Monitor' },
  { code: 'E', title: 'API & Database Diagnostics' },
  { code: 'F', title: 'Background Worker Monitor' },
  { code: 'G', title: 'Dependency Failure Monitor' },
  { code: 'H', title: 'Alpha AI Diagnosis Center' },
  { code: 'I', title: 'Intelligent Repair Plans' },
  { code: 'J', title: 'Recovery Execution Center' },
  { code: 'K', title: 'Recovery Verification' },
  { code: 'L', title: 'Incident History' },
  { code: 'M', title: 'Failure Pattern Analytics' },
  { code: 'N', title: 'Prevention Recommendations' },
  { code: 'O', title: 'Recovery Audit Logs' },
];

export const CrashIntelligenceRecoveryPanel: React.FC = () => {
  const [sectionGroup, setSectionGroup] = useState<SectionGroup>('ALL_AO');
  const [overview, setOverview] = useState<CrashAlphaDashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [requiresUnlock, setRequiresUnlock] = useState(false);
  const [unlockPassword, setUnlockPassword] = useState('');
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);

  // Filters: module, component, severity, status, date window
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [componentFilter, setComponentFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState<'ALL' | '1H' | '24H' | '7D'>('ALL');

  const ownerTokensRef = useRef<OwnerTokens | null>(null);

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
      const res = await fetch('/api/m2-master/crash-recovery/overview', {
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
        setErrorBanner(data?.error || 'Unable to load Universal Crash & Recovery overview.');
        setLoading(false);
        return;
      }
      const ov = data.overview as CrashAlphaDashboardOverview;
      setOverview(ov);
      if (!selectedIncidentId && ov.incidents.length > 0) {
        setSelectedIncidentId(ov.incidents[0].incidentId);
      }
      setRequiresUnlock(false);
      setErrorBanner(null);
    } catch {
      setErrorBanner('Backend API unavailable while querying M2 Crash Center.');
    } finally {
      setLoading(false);
    }
  }, [buildHeaders, selectedIncidentId]);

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
        // Fallback probe
      }
      if (active) await fetchOverview();
    };
    void bootstrap();
    return () => {
      active = false;
    };
  }, [buildHeaders, fetchOverview]);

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
      setUnlockError('Network error unlocking Super Admin Vault.');
    } finally {
      setBusyAction(null);
    }
  };

  const callEndpoint = async (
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
      if (data?.overview) {
        setOverview(data.overview as CrashAlphaDashboardOverview);
      } else {
        await fetchOverview();
      }
      if (!res.ok || data?.success === false) {
        setErrorBanner(data?.error || `Operation ${actionKey} was blocked.`);
        return;
      }
      setStatusMessage(successMsg);
    } catch {
      setErrorBanner(`Request failed for ${actionKey}.`);
    } finally {
      setBusyAction(null);
    }
  };

  const filteredIncidents = useMemo(() => {
    if (!overview) return [];
    const now = Date.now();
    const cutoff =
      dateFilter === '1H'
        ? now - 3600_000
        : dateFilter === '24H'
        ? now - 86_400_000
        : dateFilter === '7D'
        ? now - 7 * 86_400_000
        : 0;
    return overview.incidents.filter((inc) => {
      if (moduleFilter !== 'ALL' && inc.moduleName !== moduleFilter && !inc.impactedModules.includes(moduleFilter)) {
        return false;
      }
      if (componentFilter.trim() && !inc.componentId.toLowerCase().includes(componentFilter.trim().toLowerCase())) {
        return false;
      }
      if (severityFilter !== 'ALL' && inc.severityLevel !== severityFilter) {
        return false;
      }
      if (statusFilter !== 'ALL' && inc.recoveryStatus !== statusFilter) {
        return false;
      }
      if (cutoff > 0 && Date.parse(inc.detectionTimestamp) < cutoff) {
        return false;
      }
      return true;
    });
  }, [overview, moduleFilter, componentFilter, severityFilter, statusFilter, dateFilter]);

  const activeIncident: CrashIncidentRecord | null = useMemo(() => {
    if (!overview) return null;
    return (
      filteredIncidents.find((i) => i.incidentId === selectedIncidentId) ||
      filteredIncidents[0] ||
      overview.incidents[0] ||
      null
    );
  }, [overview, filteredIncidents, selectedIncidentId]);

  const moduleOptions = useMemo(() => {
    if (!overview) return [];
    return Array.from(new Set(overview.incidents.map((i) => i.moduleName))).sort();
  }, [overview]);

  const showSection = (code: string) => {
    if (sectionGroup === 'ALL_AO') return true;
    if (sectionGroup === 'A_G_MONITOR') return ['A', 'B', 'C', 'D', 'E', 'F', 'G'].includes(code);
    if (sectionGroup === 'H_I_ALPHA') return ['H', 'I'].includes(code);
    if (sectionGroup === 'J_K_RECOVERY') return ['J', 'K'].includes(code);
    if (sectionGroup === 'L_N_ANALYTICS') return ['L', 'M', 'N'].includes(code);
    return code === 'O';
  };

  if (loading) {
    return (
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-slate-300 flex items-center gap-2">
        <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
        <span>Synchronizing Universal Crash Detection & Recovery Center (Sections A-O)...</span>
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
              Super Admin Session Required — Universal A-O Recovery Center
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Persistent crash detection and Alpha intelligence monitoring continue running on the backend. Unlock Super Admin Vault to execute Level B/C approvals, checkpoints, or rollbacks.
            </p>
          </div>
        </div>
        {unlockError && (
          <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-800/80 text-xs text-rose-200">
            {unlockError}
          </div>
        )}
        <form onSubmit={handleUnlockSubmit} className="space-y-3">
          <input
            type="password"
            value={unlockPassword}
            onChange={(e) => setUnlockPassword(e.target.value)}
            placeholder="Enter Super Admin Vault password"
            className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none"
          />
          <button
            type="submit"
            disabled={busyAction === 'unlock' || !unlockPassword}
            className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
          >
            {busyAction === 'unlock' ? 'Verifying...' : 'Unlock Universal Recovery Console'}
          </button>
        </form>
      </div>
    );
  }

  const profilesByDomains = (domains: MonitoringScopeDomain[]) =>
    (overview?.monitoringProfiles || []).filter((p) => domains.includes(p.domain));

  return (
    <div className="space-y-4">
      {/* Header Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">
            M2 Universal Crash Center & Alpha Recovery Operations (Sections A–O)
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            Authority: {overview?.crashAuthorityId || 'MOD-CRASHED-CENTRE'} · Advisor: {overview?.alphaAdvisorId || 'MOD-M2-ALPHA'} · Engine: {overview?.engineStatus || 'RUNNING'} · Heap: {overview?.resourceUsage.heapUsedMb ?? 0}MB
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => void callEndpoint('scan', '/api/m2-master/crash-recovery/scan', {}, 'Completed 18-domain (A–R) sweep & prevention scan.')}
            disabled={busyAction !== null}
            className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busyAction === 'scan' ? 'animate-spin' : ''}`} />
            <span>Run A–R Universal Scan</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 bg-emerald-950/50 border border-emerald-800 rounded-xl text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{statusMessage}</span>
        </div>
      )}
      {errorBanner && (
        <div className="p-3 bg-rose-950/50 border border-rose-800 rounded-xl text-xs text-rose-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Section Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'ALL_AO', label: 'All Sections (A–O)' },
          { id: 'A_G_MONITOR', label: 'A–G Telemetry Monitors' },
          { id: 'H_I_ALPHA', label: 'H–I Alpha Plans' },
          { id: 'J_K_RECOVERY', label: 'J–K Execute & Verify' },
          { id: 'L_N_ANALYTICS', label: 'L–N History & Prevention' },
          { id: 'O_AUDIT', label: 'O Audit Logs' },
        ].map((g) => (
          <button
            key={g.id}
            onClick={() => setSectionGroup(g.id as SectionGroup)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 cursor-pointer transition ${
              sectionGroup === g.id
                ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* A. Global System Health */}
      {showSection('A') && overview && (
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              A. Global System Health & 18-Domain Coverage
            </h3>
            <span className="text-xs font-mono text-slate-400">
              Last Sweep: {overview.lastSweepAt ? new Date(overview.lastSweepAt).toLocaleTimeString() : 'Pending'}
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            {[
              { label: 'Health Score', val: `${overview.globalHealthScore}%`, accent: 'text-emerald-400' },
              { label: 'Monitored (A-R)', val: overview.totalMonitoredComponents, accent: 'text-cyan-300' },
              { label: 'Healthy', val: overview.healthyComponentsCount, accent: 'text-emerald-300' },
              { label: 'Active Incidents', val: overview.activeIncidentsCount, accent: 'text-amber-300' },
              { label: 'Recovered', val: overview.recoveredCount, accent: 'text-indigo-300' },
              { label: 'Noise Filtered', val: overview.ignoredNoiseCount, accent: 'text-slate-300' },
            ].map((m) => (
              <div key={m.label} className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                <div className="text-[11px] text-slate-400">{m.label}</div>
                <div className={`text-lg font-mono tabular-nums font-bold mt-0.5 ${m.accent}`}>{m.val}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* B. Live Incident Monitor + Filter Strip */}
      {showSection('B') && overview && (
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-rose-400" />
              <span>B. Live Incident Monitor ({filteredIncidents.length})</span>
            </h3>
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 text-xs"
              >
                <option value="ALL">All Modules</option>
                {moduleOptions.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <input
                value={componentFilter}
                onChange={(e) => setComponentFilter(e.target.value)}
                placeholder="Component ID..."
                className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 text-xs w-32"
              />
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 text-xs"
              >
                <option value="ALL">All Severities</option>
                <option value="LEVEL_1_LOW">Level 1 Low</option>
                <option value="LEVEL_2_MODERATE">Level 2 Moderate</option>
                <option value="LEVEL_3_HIGH">Level 3 High</option>
                <option value="LEVEL_4_CRITICAL">Level 4 Critical</option>
                <option value="LEVEL_5_SYSTEM_EMERGENCY">Level 5 Emergency</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 text-xs"
              >
                <option value="ALL">All Statuses</option>
                <option value="DETECTED">DETECTED</option>
                <option value="INVESTIGATING">INVESTIGATING</option>
                <option value="REPAIR_PROPOSED">REPAIR_PROPOSED</option>
                <option value="AWAITING_APPROVAL">AWAITING_APPROVAL</option>
                <option value="RECOVERING">RECOVERING</option>
                <option value="RECOVERED">RECOVERED</option>
                <option value="RECOVERY_FAILED">RECOVERY_FAILED</option>
              </select>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as any)}
                className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 text-xs"
              >
                <option value="ALL">Any Time</option>
                <option value="1H">Last 1h</option>
                <option value="24H">Last 24h</option>
                <option value="7D">Last 7d</option>
              </select>
            </div>
          </div>

          {filteredIncidents.length === 0 ? (
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-400 font-mono">
              Zero matching active or historical incidents. Run Universal Scan or ingest a test signal via backend API.
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {filteredIncidents.map((inc) => (
                <button
                  key={inc.incidentId}
                  onClick={() => setSelectedIncidentId(inc.incidentId)}
                  className={`w-full text-left p-3 rounded-lg border transition cursor-pointer ${
                    activeIncident?.incidentId === inc.incidentId
                      ? 'bg-slate-950 border-cyan-500/60'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-white truncate">
                      {inc.componentId} — {inc.failureCategory}
                    </span>
                    <span className="font-mono text-[11px] text-cyan-300 shrink-0">
                      {inc.recoveryStatus}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 mt-1">
                    {inc.incidentId} · {inc.severityLevel} · {inc.permissionLevel} · Hits: {inc.occurrenceCount} · Modules Affected: {inc.impactedModules.length}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* C, D, E, F, G — Domain Monitors */}
      {overview && (showSection('C') || showSection('D') || showSection('E') || showSection('F') || showSection('G')) && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            {
              code: 'C',
              title: 'C. Module Crash Monitor',
              icon: Layers,
              domains: ['A_MODULES_SUBMODULES', 'O_APP_LIFECYCLE'] as MonitoringScopeDomain[],
            },
            {
              code: 'D',
              title: 'D. Function & Service Monitor',
              icon: Wrench,
              domains: ['B_FUNCTIONS_CAPABILITIES', 'C_SECTIONS_SUBSECTIONS', 'D_ARCHITECTURE_LAYERS', 'G_BACKEND_SERVICES'] as MonitoringScopeDomain[],
            },
            {
              code: 'E',
              title: 'E. API & Database Diagnostics',
              icon: Database,
              domains: ['H_APIS_ENDPOINTS', 'I_DATABASE_QUERIES', 'J_AUTH_AUTHZ'] as MonitoringScopeDomain[],
            },
            {
              code: 'F',
              title: 'F. Background Worker Monitor',
              icon: RefreshCw,
              domains: ['F_ENGINES_WORKERS', 'K_EVENT_BUS_COMM', 'L_SYNC_ENGINES', 'M_JOBS_QUEUES', 'Q_RESOURCE_MANAGEMENT'] as MonitoringScopeDomain[],
            },
            {
              code: 'G',
              title: 'G. Dependency Failure Monitor',
              icon: ShieldAlert,
              domains: ['N_EXTERNAL_CONNECTORS', 'E_MODULE000_CHANNEL000', 'P_REGISTRY_CONFIG', 'R_UPDATE_BACKUP_RECOVERY'] as MonitoringScopeDomain[],
            },
          ].map((blk) => {
            const items = profilesByDomains(blk.domains);
            const degraded = items.filter((p) => p.monitoringStatus !== 'MONITORED_HEALTHY');
            const Icon = blk.icon;
            return (
              <section key={blk.code} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{blk.title}</span>
                  </h3>
                  <span className="text-[11px] font-mono tabular-nums text-slate-400">
                    {items.length} tracked · {degraded.length} alert
                  </span>
                </div>
                <div className="space-y-1 max-h-28 overflow-y-auto text-[11px] font-mono text-slate-400">
                  {items.slice(0, 6).map((p) => (
                    <div key={p.componentId} className="flex items-center justify-between gap-2">
                      <span className="truncate text-slate-300">{p.componentId}</span>
                      <span className={p.monitoringStatus === 'MONITORED_HEALTHY' ? 'text-emerald-400' : 'text-amber-300'}>
                        {p.monitoringStatus}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* H & I — Alpha AI Diagnosis Center + Intelligent 14-Point Repair Plan */}
      {(showSection('H') || showSection('I')) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                <BrainCircuit className="w-4 h-4" />
                <span>H. Alpha AI Diagnosis Center</span>
              </h3>
              {activeIncident && (
                <button
                  onClick={() =>
                    void callEndpoint(
                      'alpha-analyze',
                      `/api/m2-master/crash-recovery/incidents/${activeIncident.incidentId}/analyze`,
                      {},
                      `Alpha generated evidence-based root cause analysis for ${activeIncident.incidentId}.`
                    )
                  }
                  disabled={busyAction !== null}
                  className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                >
                  Request Alpha Diagnosis
                </button>
              )}
            </div>
            {activeIncident?.alphaRepairPlan ? (
              <div className="space-y-2 text-xs">
                <div className="font-mono text-[11px] text-slate-400">
                  Plan: {activeIncident.alphaRepairPlan.planId} · Evidence: {activeIncident.alphaRepairPlan.evidenceCompleteness} · Scope: {activeIncident.alphaRepairPlan.isolationScope}
                </div>
                <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
                  <div className="text-slate-200 font-medium">{activeIncident.alphaRepairPlan.incidentSummary}</div>
                  <div className="text-[11px] text-emerald-300">
                    Confirmed: {activeIncident.alphaRepairPlan.confirmedRootCauses[0] || 'None confirmed yet'}
                  </div>
                  {activeIncident.alphaRepairPlan.suspectedRootCauses[0] && (
                    <div className="text-[11px] text-amber-300">
                      Suspected: {activeIncident.alphaRepairPlan.suspectedRootCauses[0]}
                    </div>
                  )}
                  {activeIncident.alphaRepairPlan.missingDiagnosticsRequested.length > 0 && (
                    <div className="text-[11px] text-rose-300">
                      Requested Missing Diagnostics: {activeIncident.alphaRepairPlan.missingDiagnosticsRequested.join(', ')}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">Select an incident and request Alpha AI evidence-based diagnosis.</p>
            )}
          </section>

          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>I. Intelligent Repair Plans (14-Point Structure)</span>
            </h3>
            {activeIncident?.alphaRepairPlan ? (
              <div className="space-y-2 text-xs">
                <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
                  <div className="text-white font-medium">Recommended: {activeIncident.alphaRepairPlan.recommendedRepair}</div>
                  <div className="text-[11px] font-mono text-slate-400">
                    Permission: {activeIncident.alphaRepairPlan.permissionLevel} · Risk Score: {activeIncident.alphaRepairPlan.estimatedRiskScore}/100 · Admin Approval: {activeIncident.alphaRepairPlan.requiresAdminApproval ? 'REQUIRED' : 'AUTO_SAFE'}
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Rollback: {activeIncident.alphaRepairPlan.rollbackStrategy}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Alternatives ({activeIncident.alphaRepairPlan.alternativeRepairMethods.length}):{' '}
                    {activeIncident.alphaRepairPlan.alternativeRepairMethods.map((a) => `${a.title} [Risk ${a.riskScore}]`).join(' · ')}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">No 14-point repair plan generated for current selection yet.</p>
            )}
          </section>
        </div>
      )}

      {/* J & K — Recovery Execution Center & Independent 10-Point Verification */}
      {(showSection('J') || showSection('K')) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              <span>J. Recovery Execution Center (Pre-Recovery Checkpoint & RBAC)</span>
            </h3>
            {activeIncident ? (
              <div className="space-y-3">
                <div className="text-xs font-mono text-slate-300">
                  Target: {activeIncident.incidentId} · Stage: {activeIncident.pipelineStage} · Checkpoint:{' '}
                  {activeIncident.checkpoint ? activeIncident.checkpoint.checkpointId : 'NOT_CAPTURED'} · Approved:{' '}
                  {activeIncident.approvedBy || 'PENDING'}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() =>
                      void callEndpoint(
                        'checkpoint',
                        `/api/m2-master/crash-recovery/incidents/${activeIncident.incidentId}/checkpoint`,
                        {},
                        `Pre-Recovery Checkpoint captured for ${activeIncident.incidentId}.`
                      )
                    }
                    disabled={busyAction !== null}
                    className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs cursor-pointer"
                  >
                    1. Capture Checkpoint
                  </button>
                  <button
                    onClick={() =>
                      void callEndpoint(
                        'approve',
                        `/api/m2-master/crash-recovery/incidents/${activeIncident.incidentId}/approve`,
                        { notes: 'Super Admin authorized from Crash Center UI' },
                        `Super Admin approved recovery for ${activeIncident.incidentId}.`
                      )
                    }
                    disabled={busyAction !== null}
                    className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer"
                  >
                    2. Super Admin Approve
                  </button>
                  <button
                    onClick={() =>
                      void callEndpoint(
                        'recover',
                        `/api/m2-master/crash-recovery/incidents/${activeIncident.incidentId}/recover`,
                        {},
                        `Executed recovery & verification workflow for ${activeIncident.incidentId}.`
                      )
                    }
                    disabled={busyAction !== null}
                    className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                  >
                    3. Execute & Verify Recovery
                  </button>
                  <button
                    onClick={() =>
                      void callEndpoint(
                        'rollback',
                        `/api/m2-master/crash-recovery/incidents/${activeIncident.incidentId}/rollback`,
                        { reason: 'Operator initiated checkpoint rollback' },
                        `Rolled back ${activeIncident.incidentId} to pre-recovery checkpoint.`
                      )
                    }
                    disabled={busyAction !== null || !activeIncident.checkpoint}
                    className="px-3 py-1.5 rounded bg-rose-700 hover:bg-rose-600 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Rollback</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">No incident selected.</p>
            )}
          </section>

          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>K. Recovery Verification (10-Point Runtime Gate)</span>
            </h3>
            {activeIncident?.verificationReport ? (
              <div className="space-y-2 text-xs">
                <div className="font-mono text-[11px] text-slate-300">
                  Verification {activeIncident.verificationReport.verificationId} · Result:{' '}
                  <span className={activeIncident.verificationReport.passed ? 'text-emerald-400' : 'text-rose-400'}>
                    {activeIncident.verificationReport.passed ? 'PASSED' : 'RECOVERY_FAILED'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                  {Object.entries(activeIncident.verificationReport.checks).map(([k, ok]) => (
                    <div key={k} className="px-2 py-1 bg-slate-950 border border-slate-800 rounded flex justify-between">
                      <span className="text-slate-400 truncate">{k}</span>
                      <span className={ok ? 'text-emerald-400' : 'text-rose-400'}>{ok ? 'PASS' : 'FAIL'}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Verification metrics populate after recovery runs. Success is never assumed prior to independent verification.
              </p>
            )}
          </section>
        </div>
      )}

      {/* L, M, N — History, Failure Pattern Analytics & Prevention Recommendations */}
      {overview && (showSection('L') || showSection('M') || showSection('N')) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-cyan-400" />
              <span>L. Incident History & Timeline</span>
            </h3>
            <div className="space-y-1.5 max-h-48 overflow-y-auto text-[11px] font-mono">
              {(activeIncident?.timeline || []).slice(0, 8).map((ev, idx) => (
                <div key={idx} className="p-2 bg-slate-950 border border-slate-800 rounded">
                  <div className="text-cyan-300">{ev.stage} · {ev.actor}</div>
                  <div className="text-slate-300 mt-0.5">{ev.message}</div>
                </div>
              ))}
              {(!activeIncident || activeIncident.timeline.length === 0) && (
                <div className="text-slate-500">No incident timeline events yet.</div>
              )}
            </div>
          </section>

          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              M. Failure Pattern Analytics ({overview.patterns.length})
            </h3>
            <div className="space-y-1.5 max-h-48 overflow-y-auto text-[11px]">
              {overview.patterns.map((pat) => (
                <div key={pat.patternId} className="p-2 bg-slate-950 border border-slate-800 rounded">
                  <div className="font-mono text-amber-300">{pat.patternType} · {pat.targetComponentId}</div>
                  <div className="text-slate-300 mt-0.5">{pat.summary}</div>
                </div>
              ))}
              {overview.patterns.length === 0 && (
                <div className="text-slate-500 font-mono">No recurring crash patterns detected.</div>
              )}
            </div>
          </section>

          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              N. Prevention Recommendations ({overview.preventionRecommendations.length})
            </h3>
            <div className="space-y-1.5 max-h-48 overflow-y-auto text-[11px]">
              {overview.preventionRecommendations.map((rec) => (
                <div key={rec.recommendationId} className="p-2 bg-slate-950 border border-slate-800 rounded space-y-1.5">
                  <div className="font-semibold text-white">{rec.title}</div>
                  <div className="text-slate-400">{rec.recommendedChange}</div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-cyan-300">{rec.status}</span>
                    {rec.status === 'PROPOSED' && (
                      <div className="flex gap-1.5">
                        <button
                          onClick={() =>
                            void callEndpoint(
                              `prev-app-${rec.recommendationId}`,
                              `/api/m2-master/crash-recovery/prevention/${rec.recommendationId}/review`,
                              { decision: 'APPROVE' },
                              `Approved preventive hardening ${rec.recommendationId}.`
                            )
                          }
                          className="px-2 py-0.5 rounded bg-emerald-600 text-white cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() =>
                            void callEndpoint(
                              `prev-rej-${rec.recommendationId}`,
                              `/api/m2-master/crash-recovery/prevention/${rec.recommendationId}/review`,
                              { decision: 'REJECT' },
                              `Rejected recommendation ${rec.recommendationId}.`
                            )
                          }
                          className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {overview.preventionRecommendations.length === 0 && (
                <div className="text-slate-500 font-mono">Zero pending preventive recommendations.</div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* O. Recovery Audit Logs */}
      {showSection('O') && overview && (
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>O. Recovery Audit Logs (Redacted & Append-Protected)</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-500">
              {SECTION_LABELS.length} A–O Sections Active · {overview.auditLedger.length} Audit Entries
            </span>
          </div>
          <div className="space-y-1 max-h-48 overflow-y-auto text-[11px] font-mono">
            {overview.auditLedger.slice(0, 20).map((entry) => (
              <div key={entry.auditId} className="p-2 bg-slate-950 border border-slate-800 rounded flex items-center justify-between gap-3">
                <span className="text-slate-300 truncate">
                  {entry.action} · {entry.componentId} · {entry.actorId} — {entry.details}
                </span>
                <span className={entry.outcome === 'DENIED' || entry.outcome === 'FAILED' ? 'text-rose-400 shrink-0' : 'text-emerald-400 shrink-0'}>
                  {entry.outcome}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
