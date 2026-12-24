// src/components/ccp/M2CcpOperationsPanels.tsx
// M2-CCP-COMPLETE-UPGRADE-RC1 — Control Center Panels (Sections 4–15)
// Strictly consumes live /api/m2-ccp/* endpoints + authoritative M2 Update/Backup authorities.
// Zero raw secrets, zero invented telemetry, zero window.alert/confirm/open.

import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Archive,
  CheckCircle2,
  Download,
  FileText,
  KeyRound,
  Lock,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Terminal,
  Upload,
  Users,
  Webhook,
  Zap,
} from 'lucide-react';
import { m2CentralUpdateEngine } from '../../services/m2CentralUpdateEngine';
import { backupVaultEngine } from '../../utils/m2BackupVaultEngine';
import {
  CcpAccessUserRecord,
  CcpApiIntegrationRecord,
  CcpAppDashboardData,
  CcpAutomationRuleRecord,
  CcpAutomationRunRecord,
  CcpChildSummaryItem,
  CcpHostTelemetrySnapshot,
  CcpNavSectionId,
  CcpSecurityAuditRecord,
  CcpStructuredLogRecord,
  CcpWebhookRecord,
  OwnerVaultTokens,
} from './ccpTypes';

interface M2CcpOperationsPanelsProps {
  activeNav: CcpNavSectionId;
  apps: CcpChildSummaryItem[];
  hostTelemetry: CcpHostTelemetrySnapshot | null;
  tokens: OwnerVaultTokens | null;
  onRequireUnlock: () => void;
  onRefreshFleet: () => Promise<void>;
  onOpenAppDashboard: (app: { appRegistrationId: string; packageIdentity: string }) => void;
}

function formatTs(ts: string | null | undefined, fallback = 'None yet'): string {
  if (!ts) return fallback;
  const parsed = Date.parse(ts);
  if (Number.isNaN(parsed)) return ts;
  return new Date(parsed).toLocaleString();
}

export const M2CcpOperationsPanels: React.FC<M2CcpOperationsPanelsProps> = ({
  activeNav,
  apps,
  hostTelemetry,
  tokens,
  onRequireUnlock,
  onRefreshFleet,
  onOpenAppDashboard,
}) => {
  const [selectedAppId, setSelectedAppId] = useState<string>(apps[0]?.appRegistrationId || '');
  const [appDashboard, setAppDashboard] = useState<CcpAppDashboardData | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Panel 4: Live Monitoring state
  const [liveAlerts, setLiveAlerts] = useState<any[]>([]);
  const [liveHost, setLiveHost] = useState<CcpHostTelemetrySnapshot | null>(hostTelemetry);
  const [probeResult, setProbeResult] = useState<string | null>(null);

  // Panel 5: Configuration Center
  const [rateLimit, setRateLimit] = useState<number>(120);
  const [domainSettings, setDomainSettings] = useState<string>('');
  const [maintenanceMessage, setMaintenanceMessage] = useState<string>('');
  const [authPolicy, setAuthPolicy] = useState<'ZERO_TRUST_JWT' | 'MUTUAL_TLS' | 'API_KEY_SIGNED'>('ZERO_TRUST_JWT');
  const [envKey, setEnvKey] = useState<string>('');
  const [envVal, setEnvVal] = useState<string>('');
  const [flagName, setFlagName] = useState<string>('');

  // Panel 6: Users & Permissions
  const [newUserEmail, setNewUserEmail] = useState<string>('');
  const [newUserRole, setNewUserRole] = useState<'APP_ADMIN' | 'OPERATOR' | 'VIEWER' | 'AUDITOR'>('OPERATOR');
  const [newUserMfa, setNewUserMfa] = useState<boolean>(false);

  // Panel 7: Logs & Diagnostics
  const [logs, setLogs] = useState<CcpStructuredLogRecord[]>([]);
  const [logLevelFilter, setLogLevelFilter] = useState<string>('ALL');
  const [logQuery, setLogQuery] = useState<string>('');

  // Panel 8: Deployments
  const [relVersion, setRelVersion] = useState<string>('');
  const [relEnv, setRelEnv] = useState<'development' | 'staging' | 'production'>('staging');
  const [relNotes, setRelNotes] = useState<string>('');

  // Panel 9 & 10: Central Update Engine + Backup Vault integration
  const [centralUpdateConfig, setCentralUpdateConfig] = useState(() => m2CentralUpdateEngine.getConfig());
  const [centralUpdateHistory, setCentralUpdateHistory] = useState(() => m2CentralUpdateEngine.getHistory());
  const [vaultReport, setVaultReport] = useState<string | null>(null);
  const [backupLabel, setBackupLabel] = useState<string>('');

  // Panel 11: Integrations & Webhooks
  const [intName, setIntName] = useState<string>('');
  const [intUrl, setIntUrl] = useState<string>('');
  const [whName, setWhName] = useState<string>('');
  const [whUrl, setWhUrl] = useState<string>('');

  // Panel 12: Security Governance
  const [lockReason, setLockReason] = useState<string>('');

  // Panel 13: Automation
  const [rules, setRules] = useState<CcpAutomationRuleRecord[]>([]);
  const [runs, setRuns] = useState<CcpAutomationRunRecord[]>([]);
  const [newRuleName, setNewRuleName] = useState<string>('');
  const [newRuleTrigger, setNewRuleTrigger] =
    useState<CcpAutomationRuleRecord['triggerType']>('SCHEDULED_HEALTH');
  const [newRuleCooldown, setNewRuleCooldown] = useState<number>(60);

  // Panel 14: Analytics
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [analyticsEnv, setAnalyticsEnv] = useState<string>('ALL');

  // Panel 15: Central Audit
  const [auditLogs, setAuditLogs] = useState<CcpSecurityAuditRecord[]>([]);
  const [auditQuery, setAuditQuery] = useState<string>('');
  const [auditOutcome, setAuditOutcome] = useState<string>('ALL');

  useEffect(() => {
    if (!selectedAppId && apps.length > 0) {
      setSelectedAppId(apps[0].appRegistrationId);
    } else if (selectedAppId && apps.length > 0 && !apps.some((a) => a.appRegistrationId === selectedAppId)) {
      setSelectedAppId(apps[0].appRegistrationId);
    }
  }, [apps, selectedAppId]);

  const buildHeaders = useCallback(
    (json = false): Record<string, string> => {
      const h: Record<string, string> = {};
      if (json) h['Content-Type'] = 'application/json';
      if (tokens?.sessionToken) h['x-m2-vault-session'] = tokens.sessionToken;
      if (tokens?.csrfToken) h['x-m2-csrf-token'] = tokens.csrfToken;
      return h;
    },
    [tokens]
  );

  const flash = useCallback((ok: boolean, text: string) => {
    setNotice({ ok, text });
    setTimeout(() => setNotice((prev) => (prev?.text === text ? null : prev)), 5000);
  }, []);

  const selectedApp = apps.find((a) => a.appRegistrationId === selectedAppId) || apps[0];

  const loadAppDashboard = useCallback(async () => {
    if (!selectedApp) {
      setAppDashboard(null);
      return;
    }
    try {
      const res = await fetch(
        `/api/m2-ccp/children/${encodeURIComponent(selectedApp.appRegistrationId)}/dashboard?packageIdentity=${encodeURIComponent(selectedApp.packageIdentity)}`,
        { credentials: 'include', headers: buildHeaders(false) }
      );
      if (res.status === 401) {
        onRequireUnlock();
        return;
      }
      const data = await res.json();
      if (data?.success && data.dashboard) {
        const d: CcpAppDashboardData = data.dashboard;
        setAppDashboard(d);
        setRateLimit(d.configExtended?.rateLimitPerMinute ?? 120);
        setDomainSettings(d.configExtended?.domainSettings || d.overview.packageIdentity);
        setMaintenanceMessage(d.configExtended?.maintenanceMessage || '');
        setAuthPolicy(d.configExtended?.authPolicy || 'ZERO_TRUST_JWT');
      }
    } catch {
      // ignore transient error
    }
  }, [selectedApp, buildHeaders, onRequireUnlock]);

  useEffect(() => {
    if (
      ['configuration', 'users-permissions', 'deployments', 'updates', 'backups', 'integrations', 'security-governance'].includes(
        activeNav
      )
    ) {
      loadAppDashboard();
    }
  }, [activeNav, loadAppDashboard]);

  const loadSectionData = useCallback(async () => {
    if (activeNav === 'monitoring') {
      const res = await fetch('/api/m2-ccp/monitoring/live', {
        credentials: 'include',
        headers: buildHeaders(false),
      });
      if (res.status === 401) return onRequireUnlock();
      const data = await res.json();
      if (data?.success) {
        setLiveHost(data.hostTelemetry || null);
        setLiveAlerts(data.activeAlerts || []);
      }
    } else if (activeNav === 'logs-diagnostics') {
      const qs = new URLSearchParams();
      if (selectedAppId) qs.set('appId', selectedAppId);
      if (logLevelFilter !== 'ALL') qs.set('level', logLevelFilter);
      if (logQuery.trim()) qs.set('q', logQuery.trim());
      const res = await fetch(`/api/m2-ccp/logs?${qs.toString()}`, {
        credentials: 'include',
        headers: buildHeaders(false),
      });
      if (res.status === 401) return onRequireUnlock();
      const data = await res.json();
      if (data?.success) setLogs(data.logs || []);
    } else if (activeNav === 'automation') {
      const res = await fetch('/api/m2-ccp/automation', {
        credentials: 'include',
        headers: buildHeaders(false),
      });
      if (res.status === 401) return onRequireUnlock();
      const data = await res.json();
      if (data?.success) {
        setRules(data.rules || []);
        setRuns(data.runs || []);
      }
    } else if (activeNav === 'analytics') {
      const qs = new URLSearchParams();
      if (analyticsEnv !== 'ALL') qs.set('environment', analyticsEnv);
      const res = await fetch(`/api/m2-ccp/analytics?${qs.toString()}`, {
        credentials: 'include',
        headers: buildHeaders(false),
      });
      if (res.status === 401) return onRequireUnlock();
      const data = await res.json();
      if (data?.success) setAnalyticsData(data);
    } else if (activeNav === 'audit-history') {
      const qs = new URLSearchParams();
      if (auditOutcome !== 'ALL') qs.set('outcome', auditOutcome);
      if (auditQuery.trim()) qs.set('q', auditQuery.trim());
      const res = await fetch(`/api/m2-ccp/audit?${qs.toString()}`, {
        credentials: 'include',
        headers: buildHeaders(false),
      });
      if (res.status === 401) return onRequireUnlock();
      const data = await res.json();
      if (data?.success) setAuditLogs(data.logs || []);
    } else if (activeNav === 'updates') {
      setCentralUpdateConfig(m2CentralUpdateEngine.getConfig());
      setCentralUpdateHistory(m2CentralUpdateEngine.getHistory());
    }
  }, [
    activeNav,
    selectedAppId,
    logLevelFilter,
    logQuery,
    analyticsEnv,
    auditOutcome,
    auditQuery,
    buildHeaders,
    onRequireUnlock,
  ]);

  useEffect(() => {
    loadSectionData();
  }, [loadSectionData]);

  const appSelectorHeader = (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-500/20 bg-[#110c06]/90 px-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300/70 shrink-0">
          Target Application
        </span>
        <select
          aria-label="Select Target Application"
          value={selectedApp?.appRegistrationId || ''}
          onChange={(e) => setSelectedAppId(e.target.value)}
          className="rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-1.5 text-xs font-mono text-amber-100 focus:outline-none focus:border-amber-400 max-w-full"
        >
          {apps.length === 0 ? (
            <option value="">No applications registered</option>
          ) : (
            apps.map((a) => (
              <option key={a.appRegistrationId} value={a.appRegistrationId}>
                {a.appName} ({a.appRegistrationId} · {a.environment})
              </option>
            ))
          )}
        </select>
      </div>
      {selectedApp && (
        <button
          type="button"
          onClick={() =>
            onOpenAppDashboard({
              appRegistrationId: selectedApp.appRegistrationId,
              packageIdentity: selectedApp.packageIdentity,
            })
          }
          className="text-xs font-mono text-amber-300 hover:text-amber-100 underline cursor-pointer shrink-0"
        >
          Open Isolated App Control Panel →
        </button>
      )}
    </div>
  );

  const postJson = async (url: string, body: Record<string, unknown>, busyKey: string, successText?: string) => {
    setBusy(busyKey);
    try {
      const res = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        headers: buildHeaders(true),
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.status === 401) {
        onRequireUnlock();
        return null;
      }
      if (!res.ok && res.status !== 202) {
        flash(false, data?.error || 'Operation failed.');
        return null;
      }
      flash(true, successText || data?.message || 'Operation completed.');
      await Promise.all([loadAppDashboard(), loadSectionData(), onRefreshFleet()]);
      return data;
    } catch {
      flash(false, 'Network error communicating with CCP API.');
      return null;
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-4">
      {notice && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-2.5 text-xs font-mono ${
            notice.ok
              ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-200'
              : 'border-rose-500/40 bg-rose-950/25 text-rose-200'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* 4. LIVE MONITORING */}
      {activeNav === 'monitoring' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-amber-50">Live Fleet Monitoring &amp; Host Runtime</h2>
              <p className="text-xs text-amber-200/70">
                Real Node host OS runtime metrics and authoritative child application heartbeats. Child CPU/memory stay null until reported by an authenticated agent.
              </p>
            </div>
            <button
              type="button"
              onClick={loadSectionData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/30 bg-[#110c06] text-xs font-mono text-amber-200 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Telemetry</span>
            </button>
          </div>

          {liveHost && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
              <div className="rounded-xl border border-amber-500/20 bg-[#110c06] p-3.5">
                <span className="text-[10px] uppercase text-amber-300/60 block">Node Host Memory Used</span>
                <span className="text-xl font-bold text-amber-50 tabular-nums">{liveHost.memoryUsedPct}%</span>
                <span className="text-[11px] text-amber-200/60 block tabular-nums">
                  {liveHost.freeMemoryMb} / {liveHost.totalMemoryMb} MB free
                </span>
              </div>
              <div className="rounded-xl border border-amber-500/20 bg-[#110c06] p-3.5">
                <span className="text-[10px] uppercase text-amber-300/60 block">CPU Cores / Load (1m)</span>
                <span className="text-xl font-bold text-amber-50 tabular-nums">
                  {liveHost.cpuCount} · {liveHost.loadAvg1m}
                </span>
                <span className="text-[11px] text-amber-200/60 block">{liveHost.arch}</span>
              </div>
              <div className="rounded-xl border border-amber-500/20 bg-[#110c06] p-3.5">
                <span className="text-[10px] uppercase text-amber-300/60 block">M2 Process RSS</span>
                <span className="text-xl font-bold text-emerald-300 tabular-nums">{liveHost.processRssMb} MB</span>
                <span className="text-[11px] text-amber-200/60 block tabular-nums">
                  Uptime {liveHost.processUptimeSeconds}s
                </span>
              </div>
              <div className="rounded-xl border border-amber-500/20 bg-[#110c06] p-3.5">
                <span className="text-[10px] uppercase text-amber-300/60 block">Open Security Alerts</span>
                <span className="text-xl font-bold text-rose-300 tabular-nums">{liveAlerts.length}</span>
                <span className="text-[11px] text-amber-200/60 block">{liveHost.telemetrySource}</span>
              </div>
            </div>
          )}

          {probeResult && (
            <div className="rounded-xl border border-amber-400/35 bg-[#181108] px-4 py-2.5 text-xs font-mono text-amber-100">
              {probeResult}
            </div>
          )}

          <div className="rounded-xl border border-amber-500/20 bg-[#110c06] overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-amber-500/20 text-amber-300/70">
                  <th className="py-2.5 px-3">Application</th>
                  <th className="py-2.5 px-3">Monitor</th>
                  <th className="py-2.5 px-3">Latency</th>
                  <th className="py-2.5 px-3">Last Heartbeat</th>
                  <th className="py-2.5 px-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {apps.map((app) => (
                  <tr key={app.appRegistrationId} className="border-b border-amber-500/10 text-amber-100">
                    <td className="py-2.5 px-3">
                      <span className="font-semibold block">{app.appName}</span>
                      <span className="text-[11px] text-amber-300/60">{app.packageIdentity}</span>
                    </td>
                    <td className="py-2.5 px-3">{app.monitorState}</td>
                    <td className="py-2.5 px-3 tabular-nums">
                      {app.measuredLatencyMs !== null ? `${app.measuredLatencyMs} ms` : 'Not reported'}
                    </td>
                    <td className="py-2.5 px-3">{formatTs(app.lastHeartbeatAt, 'No heartbeat yet')}</td>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        disabled={Boolean(busy)}
                        onClick={async () => {
                          const data = await postJson(
                            `/api/m2-ccp/children/${encodeURIComponent(app.appRegistrationId)}/verify-connection`,
                            { packageIdentity: app.packageIdentity },
                            `probe:${app.appRegistrationId}`
                          );
                          if (data) setProbeResult(`${app.appName}: ${data.message} (${data.latencyMs}ms)`);
                        }}
                        className="px-2.5 py-1 rounded border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer"
                      >
                        Verify Connection
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. CONFIGURATION CENTER */}
      {activeNav === 'configuration' && (
        <div className="space-y-4">
          {appSelectorHeader}
          {appDashboard && (
            <div className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                  <Sliders className="w-4 h-4" />
                  Configuration Control Center — {appDashboard.overview.appName}
                </h2>
                <span className="text-xs font-mono text-amber-200/70">
                  Snapshots: {appDashboard.configExtended?.configHistory.length ?? 0}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
                <label className="space-y-1 block">
                  <span className="text-amber-300/70 block">Rate Limit (req/min)</span>
                  <input
                    type="number"
                    min={5}
                    max={10000}
                    value={rateLimit}
                    onChange={(e) => setRateLimit(Number(e.target.value))}
                    className="w-full rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50 tabular-nums"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-amber-300/70 block">Domain Binding</span>
                  <input
                    type="text"
                    value={domainSettings}
                    onChange={(e) => setDomainSettings(e.target.value)}
                    className="w-full rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-amber-300/70 block">Auth Policy</span>
                  <select
                    value={authPolicy}
                    onChange={(e) => setAuthPolicy(e.target.value as any)}
                    className="w-full rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                  >
                    <option value="ZERO_TRUST_JWT">ZERO_TRUST_JWT</option>
                    <option value="MUTUAL_TLS">MUTUAL_TLS</option>
                    <option value="API_KEY_SIGNED">API_KEY_SIGNED</option>
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="text-amber-300/70 block">Maintenance Banner</span>
                  <input
                    type="text"
                    value={maintenanceMessage}
                    onChange={(e) => setMaintenanceMessage(e.target.value)}
                    className="w-full rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                  />
                </label>
              </div>

              {/* Non-secret Environment Variables & Feature Flags */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs font-mono">
                <div className="rounded-lg border border-amber-500/15 bg-[#0a0704] p-3.5 space-y-2.5">
                  <span className="text-amber-300 font-bold block">Feature Flags</span>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(appDashboard.configExtended?.featureFlags || {}).map(([fk, fv]) => (
                      <button
                        key={fk}
                        type="button"
                        onClick={() =>
                          postJson(
                            `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/config`,
                            {
                              packageIdentity: appDashboard.overview.packageIdentity,
                              featureFlags: { [fk]: !fv },
                              notes: `Toggled feature flag ${fk}=${!fv}`,
                            },
                            `flag:${fk}`,
                            `Flag ${fk} set to ${!fv}.`
                          )
                        }
                        className={`px-2.5 py-1 rounded border cursor-pointer ${
                          fv
                            ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                            : 'border-amber-500/25 bg-[#110c06] text-amber-200/70'
                        }`}
                      >
                        {fk}: {fv ? 'ON' : 'OFF'}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={flagName}
                      onChange={(e) => setFlagName(e.target.value)}
                      placeholder="New flag key"
                      className="flex-1 rounded border border-amber-500/30 bg-[#070503] px-2.5 py-1.5 text-amber-50"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!flagName.trim()) return;
                        postJson(
                          `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/config`,
                          {
                            packageIdentity: appDashboard.overview.packageIdentity,
                            featureFlags: { [flagName.trim()]: true },
                          },
                          'flag:add',
                          `Added feature flag ${flagName.trim()}.`
                        );
                        setFlagName('');
                      }}
                      className="px-3 py-1.5 rounded bg-amber-500 text-[#070503] font-bold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-amber-500/15 bg-[#0a0704] p-3.5 space-y-2.5">
                  <span className="text-amber-300 font-bold block">
                    Environment Settings (Non-Secret Only)
                  </span>
                  <div className="space-y-1 max-h-28 overflow-y-auto">
                    {Object.entries(appDashboard.configExtended?.envSettings || {}).map(([ek, ev]) => (
                      <div key={ek} className="flex justify-between gap-2 text-[11px] border-b border-amber-500/10 py-1">
                        <span className="text-amber-300">{ek}</span>
                        <span className="text-amber-100">{ev}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={envKey}
                      onChange={(e) => setEnvKey(e.target.value)}
                      placeholder="KEY (no secrets)"
                      className="w-1/2 rounded border border-amber-500/30 bg-[#070503] px-2.5 py-1.5 text-amber-50"
                    />
                    <input
                      type="text"
                      value={envVal}
                      onChange={(e) => setEnvVal(e.target.value)}
                      placeholder="Value"
                      className="w-1/2 rounded border border-amber-500/30 bg-[#070503] px-2.5 py-1.5 text-amber-50"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!envKey.trim()) return;
                        postJson(
                          `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/config`,
                          {
                            packageIdentity: appDashboard.overview.packageIdentity,
                            envSettings: { [envKey.trim()]: envVal },
                          },
                          'env:add',
                          `Saved setting ${envKey.trim().toUpperCase()}.`
                        );
                        setEnvKey('');
                        setEnvVal('');
                      }}
                      className="px-3 py-1.5 rounded bg-amber-500 text-[#070503] font-bold cursor-pointer"
                    >
                      Set
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={Boolean(busy)}
                  onClick={() =>
                    postJson(
                      `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/config`,
                      {
                        packageIdentity: appDashboard.overview.packageIdentity,
                        rateLimitPerMinute: rateLimit,
                        domainSettings,
                        maintenanceMessage,
                        authPolicy,
                        notes: 'Updated via Configuration Control Center',
                      },
                      'cfg:save',
                      'Extended configuration snapshot saved.'
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] text-xs font-mono font-bold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Config Snapshot</span>
                </button>
              </div>

              {/* Config History & Rollback */}
              <div className="border-t border-amber-500/15 pt-4 space-y-2 text-xs font-mono">
                <h3 className="text-amber-300/80 uppercase text-[11px] font-bold">
                  Configuration Snapshot History &amp; Rollback
                </h3>
                {(appDashboard.configExtended?.configHistory || []).length === 0 ? (
                  <p className="text-amber-200/60">No config snapshots recorded yet.</p>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {appDashboard.configExtended!.configHistory.map((snap) => (
                      <div
                        key={snap.configVersion}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/15 bg-[#0a0704] px-3 py-2"
                      >
                        <div>
                          <span className="font-bold text-amber-200">v{snap.configVersion}</span>{' '}
                          <span className="text-amber-100/80">{snap.notes}</span>
                          <span className="block text-[10px] text-amber-300/60">
                            {formatTs(snap.timestamp)} · {snap.actor} · sha256:{snap.snapshotSha256.slice(0, 12)}
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={Boolean(busy)}
                          onClick={() =>
                            postJson(
                              `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/config/rollback`,
                              {
                                packageIdentity: appDashboard.overview.packageIdentity,
                                targetConfigVersion: snap.configVersion,
                              },
                              `cfg:rb:${snap.configVersion}`,
                              `Rolled back configuration to snapshot v${snap.configVersion}.`
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Rollback to v{snap.configVersion}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 6. USERS & PERMISSIONS (ISOLATED APP RBAC) */}
      {activeNav === 'users-permissions' && (
        <div className="space-y-4">
          {appSelectorHeader}
          {appDashboard && (
            <div className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-3">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Application Users &amp; Scoped RBAC — {appDashboard.overview.appName}
                  </h2>
                  <p className="text-xs text-amber-200/70">
                    App-level roles (APP_ADMIN, OPERATOR, VIEWER, AUDITOR) are strictly isolated from M2 Master Super Admin authentication.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs font-mono">
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="operator@m2domain.com"
                  className="md:col-span-2 rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                />
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as any)}
                  className="rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                >
                  <option value="APP_ADMIN">APP_ADMIN</option>
                  <option value="OPERATOR">OPERATOR</option>
                  <option value="VIEWER">VIEWER</option>
                  <option value="AUDITOR">AUDITOR</option>
                </select>
                <button
                  type="button"
                  disabled={Boolean(busy)}
                  onClick={async () => {
                    const res = await postJson(
                      `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/access/assign`,
                      {
                        packageIdentity: appDashboard.overview.packageIdentity,
                        email: newUserEmail,
                        role: newUserRole,
                        mfaRequired: newUserMfa,
                      },
                      'rbac:assign',
                      `Assigned ${newUserRole} role cleanly.`
                    );
                    if (res) setNewUserEmail('');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] font-bold px-3 py-2 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Assign Role</span>
                </button>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-mono text-amber-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newUserMfa}
                  onChange={(e) => setNewUserMfa(e.target.checked)}
                  className="accent-amber-400"
                />
                <span>Require MFA for this user</span>
              </label>

              <div className="space-y-2 text-xs font-mono">
                {(appDashboard.accessControl?.users || []).length === 0 ? (
                  <p className="text-amber-200/60">No app-level operators assigned yet.</p>
                ) : (
                  appDashboard.accessControl!.users.map((u: CcpAccessUserRecord) => (
                    <div
                      key={u.userId}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/20 bg-[#0a0704] p-3"
                    >
                      <div>
                        <span className="font-bold text-amber-100">{u.email}</span>{' '}
                        <span className="text-amber-300">[{u.role}]</span>{' '}
                        <span className={u.status === 'ACTIVE' ? 'text-emerald-300' : 'text-rose-300'}>
                          · {u.status}
                        </span>
                        <span className="block text-[11px] text-amber-200/65">
                          Perms: {u.permissions.join(', ')} · MFA: {u.mfaRequired ? 'Required' : 'Optional'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            postJson(
                              `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/access/${encodeURIComponent(u.userId)}/review`,
                              { packageIdentity: appDashboard.overview.packageIdentity },
                              `rbac:rev:${u.userId}`,
                              `Recorded access review for ${u.email}.`
                            )
                          }
                          className="px-2.5 py-1 rounded border border-amber-500/35 text-amber-200 cursor-pointer"
                        >
                          Mark Reviewed
                        </button>
                        {u.status === 'ACTIVE' && (
                          <button
                            type="button"
                            onClick={() =>
                              postJson(
                                `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/access/${encodeURIComponent(u.userId)}/revoke`,
                                { packageIdentity: appDashboard.overview.packageIdentity },
                                `rbac:del:${u.userId}`,
                                `Revoked access for ${u.email}.`
                              )
                            }
                            className="px-2.5 py-1 rounded border border-rose-500/40 bg-rose-950/30 text-rose-200 cursor-pointer"
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 7. LOGS & DIAGNOSTICS */}
      {activeNav === 'logs-diagnostics' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/20 bg-[#110c06] p-4">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-amber-300/60 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={logQuery}
                  onChange={(e) => setLogQuery(e.target.value)}
                  placeholder="Search structured logs across apps..."
                  className="w-full rounded-lg border border-amber-500/30 bg-[#070503] pl-8 pr-3 py-1.5 text-xs font-mono text-amber-50"
                />
              </div>
              <select
                value={logLevelFilter}
                onChange={(e) => setLogLevelFilter(e.target.value)}
                className="rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-1.5 text-xs font-mono text-amber-50"
              >
                <option value="ALL">All Levels</option>
                <option value="ERROR">ERROR</option>
                <option value="WARN">WARN</option>
                <option value="INFO">INFO</option>
              </select>
            </div>
            {selectedApp && (
              <button
                type="button"
                onClick={() =>
                  postJson(
                    `/api/m2-ccp/children/${encodeURIComponent(selectedApp.appRegistrationId)}/diagnostics/run`,
                    { packageIdentity: selectedApp.packageIdentity },
                    'diag:run',
                    `Diagnostics executed for ${selectedApp.appName}.`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-[#070503] text-xs font-mono font-bold cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Run Probe on Selected App</span>
              </button>
            )}
          </div>

          <div className="rounded-xl border border-amber-500/20 bg-[#110c06] p-4 space-y-2 text-xs font-mono max-h-[480px] overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-amber-200/60">No structured log entries match the current filters.</p>
            ) : (
              logs.map((l) => (
                <div key={l.logId} className="rounded-lg border border-amber-500/15 bg-[#0a0704] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-amber-200">
                      [{l.level}] {l.source} · {l.appRegistrationId}
                    </span>
                    <span className="text-amber-300/60">{formatTs(l.timestamp)}</span>
                  </div>
                  <p className="text-amber-100/85 mt-1">{l.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 8. DEPLOYMENT & RELEASES */}
      {activeNav === 'deployments' && (
        <div className="space-y-4">
          {appSelectorHeader}
          {appDashboard && (
            <div className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Deployment &amp; Version Releases — {appDashboard.overview.appName}
                </h2>
                <span className="text-xs font-mono text-amber-100 tabular-nums">
                  Active: v{appDashboard.overview.installedVersion} · Pending Prod Approvals:{' '}
                  {appDashboard.deployments?.pendingApprovalCount ?? 0}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs font-mono">
                <input
                  type="text"
                  value={relVersion}
                  onChange={(e) => setRelVersion(e.target.value)}
                  placeholder="SemVer e.g. 2.2.0"
                  className="rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                />
                <select
                  value={relEnv}
                  onChange={(e) => setRelEnv(e.target.value as any)}
                  className="rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                >
                  <option value="development">development</option>
                  <option value="staging">staging</option>
                  <option value="production">production (approval gated)</option>
                </select>
                <input
                  type="text"
                  value={relNotes}
                  onChange={(e) => setRelNotes(e.target.value)}
                  placeholder="Release notes"
                  className="rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                />
                <button
                  type="button"
                  disabled={Boolean(busy)}
                  onClick={async () => {
                    const res = await postJson(
                      `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/releases`,
                      {
                        packageIdentity: appDashboard.overview.packageIdentity,
                        version: relVersion,
                        environment: relEnv,
                        releaseNotes: relNotes,
                        verified: true,
                      },
                      'rel:create',
                      `Registered verified release v${relVersion}.`
                    );
                    if (res) {
                      setRelVersion('');
                      setRelNotes('');
                    }
                  }}
                  className="rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] font-bold px-3 py-2 cursor-pointer"
                >
                  Register Verified Release
                </button>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <h3 className="text-amber-300/75 uppercase text-[11px] font-bold">
                  Verified Release Artifacts ({appDashboard.deployments?.releases.length ?? 0})
                </h3>
                {(appDashboard.deployments?.releases || []).map((rel) => (
                  <div
                    key={rel.releaseId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/20 bg-[#0a0704] p-3"
                  >
                    <div>
                      <span className="font-bold text-amber-200">
                        {rel.releaseId} · v{rel.version} ({rel.environment})
                      </span>
                      <span className="block text-[11px] text-amber-200/70">
                        {rel.releaseNotes} · sha256:{rel.artifactChecksumSha256.slice(0, 14)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        postJson(
                          `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/deployments`,
                          {
                            packageIdentity: appDashboard.overview.packageIdentity,
                            releaseId: rel.releaseId,
                            environment: rel.environment,
                            approved: false,
                          },
                          `dep:exec:${rel.releaseId}`
                        )
                      }
                      className="px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer"
                    >
                      {rel.environment === 'production' ? 'Queue Prod Deploy' : `Deploy to ${rel.environment}`}
                    </button>
                  </div>
                ))}
              </div>

              <div className="border-t border-amber-500/15 pt-4 space-y-2 text-xs font-mono">
                <h3 className="text-amber-300/75 uppercase text-[11px] font-bold">
                  Deployment Pipeline &amp; Approval Queue ({appDashboard.deployments?.deployments.length ?? 0})
                </h3>
                {(appDashboard.deployments?.deployments || []).map((dep) => (
                  <div
                    key={dep.deploymentId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/20 bg-[#0a0704] p-3"
                  >
                    <div>
                      <span className="font-bold text-amber-100">
                        {dep.deploymentId} · v{dep.version} ({dep.environment}) · {dep.status}
                      </span>
                      <span className="block text-[11px] text-amber-200/70">
                        Health: {dep.postDeployHealth} · {dep.notes}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {dep.status === 'PENDING_APPROVAL' && (
                        <button
                          type="button"
                          onClick={() =>
                            postJson(
                              `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/deployments/${encodeURIComponent(dep.deploymentId)}/approve`,
                              { packageIdentity: appDashboard.overview.packageIdentity },
                              `dep:approve:${dep.deploymentId}`,
                              `Production deployment ${dep.deploymentId} approved & applied.`
                            )
                          }
                          className="px-3 py-1 rounded bg-emerald-500 text-[#070503] font-bold cursor-pointer"
                        >
                          Approve Production Deploy
                        </button>
                      )}
                      {dep.status === 'DEPLOYED' && dep.previousVersion && (
                        <button
                          type="button"
                          onClick={() =>
                            postJson(
                              `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/deployments/${encodeURIComponent(dep.deploymentId)}/rollback`,
                              { packageIdentity: appDashboard.overview.packageIdentity, confirm: true },
                              `dep:rb:${dep.deploymentId}`,
                              `Rolled back ${dep.deploymentId} to v${dep.previousVersion}.`
                            )
                          }
                          className="px-3 py-1 rounded border border-rose-500/40 bg-rose-950/30 text-rose-200 cursor-pointer"
                        >
                          Rollback to v{dep.previousVersion}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 9. UPDATE MANAGEMENT (CONNECTED TO M2CENTRALUPDATEENGINE) */}
      {activeNav === 'updates' && (
        <div className="space-y-4">
          {appSelectorHeader}
          <div className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-4 text-xs font-mono">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300">
                Central Update Engine Authority Integration (m2CentralUpdateEngine)
              </h2>
              <span className="text-emerald-300">
                Zero-Trust Signatures: {centralUpdateConfig.enforceZeroTrustSignatures ? 'ENFORCED' : 'RELAXED'} · Channel: {centralUpdateConfig.channel}
              </span>
            </div>
            <p className="text-amber-200/75">
              Central engine history transactions: {centralUpdateHistory.length}. Per-app staging &amp; upgrades coordinate with authoritative M2 update policies.
            </p>
            {appDashboard && (
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    postJson(
                      `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/updates`,
                      { packageIdentity: appDashboard.overview.packageIdentity, action: 'CHECK' },
                      'upd:chk',
                      'Checked release readiness.'
                    )
                  }
                  className="px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] text-amber-200 cursor-pointer"
                >
                  Check Available Patch
                </button>
                <button
                  type="button"
                  onClick={() =>
                    postJson(
                      `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/updates`,
                      { packageIdentity: appDashboard.overview.packageIdentity, action: 'APPLY', confirm: true },
                      'upd:app',
                      'Applied update cleanly.'
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-amber-500 text-[#070503] font-bold cursor-pointer"
                >
                  Apply Verified Patch (v{appDashboard.updates.availableVersion})
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 10. BACKUP & RECOVERY (CONNECTED TO M2BACKUPVAULTENGINE) */}
      {activeNav === 'backups' && (
        <div className="space-y-4">
          {appSelectorHeader}
          {appDashboard && (
            <div className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-4 text-xs font-mono">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                  <Archive className="w-4 h-4" />
                  Backup &amp; Recovery Authority — {appDashboard.overview.appName}
                </h2>
                <button
                  type="button"
                  onClick={async () => {
                    const pkg = await backupVaultEngine.generateBackupPackage(
                      `CCP-${appDashboard.overview.appName}`,
                      'MODULE',
                      appDashboard.overview.appName,
                      'Local Storage',
                      { appRegistrationId: appDashboard.overview.appRegistrationId },
                      true,
                      true,
                      'MOD-M2-CCP',
                      appDashboard.module.version,
                      'MODULE'
                    );
                    setVaultReport(
                      `Signed .m2recovery archive ${pkg.archive.backupId} (SHA-256: ${pkg.archive.integrityChecksum.slice(0, 16)}...) generated via M2BackupVaultEngine.`
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] text-amber-200 cursor-pointer"
                >
                  Generate Signed .m2recovery Bundle
                </button>
              </div>

              {vaultReport && (
                <div className="rounded-lg border border-emerald-500/35 bg-emerald-950/25 px-3 py-2 text-emerald-200">
                  {vaultReport}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={backupLabel}
                  onChange={(e) => setBackupLabel(e.target.value)}
                  placeholder="Checkpoint label"
                  className="flex-1 rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                />
                <button
                  type="button"
                  onClick={async () => {
                    await postJson(
                      `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/backups/create`,
                      {
                        packageIdentity: appDashboard.overview.packageIdentity,
                        label: backupLabel || undefined,
                      },
                      'bak:create',
                      'Sanitized SHA-256 backup created.'
                    );
                    setBackupLabel('');
                  }}
                  className="px-4 py-2 rounded-lg bg-amber-500 text-[#070503] font-bold cursor-pointer"
                >
                  Create App Backup
                </button>
              </div>

              <div className="space-y-2">
                {appDashboard.backups.backups.map((b) => (
                  <div
                    key={b.backupId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/15 bg-[#0a0704] p-3"
                  >
                    <div>
                      <span className="font-bold text-amber-200">{b.label}</span> · {b.backupId}
                      <span className="block text-[11px] text-amber-200/70">
                        v{b.versionAtBackup} · {formatTs(b.createdAt)} · sha256:{b.integritySha256.slice(0, 14)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        postJson(
                          `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/backups/${encodeURIComponent(b.backupId)}/restore`,
                          { packageIdentity: appDashboard.overview.packageIdentity, confirm: true },
                          `bak:rest:${b.backupId}`,
                          `Restored verified snapshot ${b.backupId}.`
                        )
                      }
                      className="px-3 py-1 rounded border border-amber-500/35 text-amber-200 cursor-pointer"
                    >
                      Verify &amp; Restore
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 11. API & INTEGRATIONS */}
      {activeNav === 'integrations' && (
        <div className="space-y-4">
          {appSelectorHeader}
          {appDashboard && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs font-mono">
              <div className="rounded-xl border border-amber-500/25 bg-[#110c06] p-4 space-y-3">
                <h2 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                  <KeyRound className="w-4 h-4" />
                  API Connections &amp; Masked Tokens
                </h2>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={intName}
                    onChange={(e) => setIntName(e.target.value)}
                    placeholder="Integration name (e.g. M2 Gateway)"
                    className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-1.5 text-amber-50"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={intUrl}
                      onChange={(e) => setIntUrl(e.target.value)}
                      placeholder="https://api.example.com/v1 or /api/m2-master"
                      className="flex-1 rounded border border-amber-500/30 bg-[#070503] px-3 py-1.5 text-amber-50"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await postJson(
                          `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/integrations`,
                          { packageIdentity: appDashboard.overview.packageIdentity, name: intName, baseUrl: intUrl },
                          'int:add',
                          'API integration registered.'
                        );
                        if (res) {
                          setIntName('');
                          setIntUrl('');
                        }
                      }}
                      className="px-3 py-1.5 rounded bg-amber-500 text-[#070503] font-bold cursor-pointer"
                    >
                      Register
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  {(appDashboard.integrations?.apiIntegrations || []).map((i: CcpApiIntegrationRecord) => (
                    <div key={i.integrationId} className="rounded border border-amber-500/15 bg-[#0a0704] p-2.5 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-amber-100">{i.name}</span> · {i.status}
                        <span className="block text-[11px] text-amber-300/70">
                          {i.baseUrl} · Token: {i.tokenMask}
                        </span>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            postJson(
                              `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/integrations/${encodeURIComponent(i.integrationId)}/rotate`,
                              { packageIdentity: appDashboard.overview.packageIdentity },
                              `int:rot:${i.integrationId}`,
                              'Integration token rotated.'
                            )
                          }
                          className="px-2 py-1 rounded border border-amber-500/30 text-amber-200 cursor-pointer"
                        >
                          Rotate
                        </button>
                        {i.status === 'ACTIVE' && (
                          <button
                            type="button"
                            onClick={() =>
                              postJson(
                                `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/integrations/${encodeURIComponent(i.integrationId)}/revoke`,
                                { packageIdentity: appDashboard.overview.packageIdentity },
                                `int:rev:${i.integrationId}`,
                                'Integration revoked.'
                              )
                            }
                            className="px-2 py-1 rounded border border-rose-500/40 text-rose-200 cursor-pointer"
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/25 bg-[#110c06] p-4 space-y-3">
                <h2 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                  <Webhook className="w-4 h-4" />
                  HTTPS Webhooks (SSRF-Protected)
                </h2>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={whName}
                    onChange={(e) => setWhName(e.target.value)}
                    placeholder="Webhook label"
                    className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-1.5 text-amber-50"
                  />
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={whUrl}
                      onChange={(e) => setWhUrl(e.target.value)}
                      placeholder="https://hooks.external.example/m2"
                      className="flex-1 rounded border border-amber-500/30 bg-[#070503] px-3 py-1.5 text-amber-50"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await postJson(
                          `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/webhooks`,
                          { packageIdentity: appDashboard.overview.packageIdentity, name: whName, targetUrl: whUrl },
                          'wh:add',
                          'HTTPS Webhook registered.'
                        );
                        if (res) {
                          setWhName('');
                          setWhUrl('');
                        }
                      }}
                      className="px-3 py-1.5 rounded bg-amber-500 text-[#070503] font-bold cursor-pointer"
                    >
                      Add Webhook
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  {(appDashboard.integrations?.webhooks || []).map((w: CcpWebhookRecord) => (
                    <div key={w.webhookId} className="rounded border border-amber-500/15 bg-[#0a0704] p-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-bold text-amber-100">{w.name}</span> · {w.lastDeliveryStatus}
                        <span className="block text-[11px] text-amber-300/70 truncate">{w.targetUrl}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          postJson(
                            `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/webhooks/${encodeURIComponent(w.webhookId)}/test`,
                            { packageIdentity: appDashboard.overview.packageIdentity },
                            `wh:test:${w.webhookId}`,
                            `Webhook ${w.name} pinged.`
                          )
                        }
                        className="px-2.5 py-1 rounded border border-amber-500/30 text-amber-200 cursor-pointer shrink-0"
                      >
                        Test Ping
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 12. SECURITY & GOVERNANCE */}
      {activeNav === 'security-governance' && (
        <div className="space-y-4">
          {appSelectorHeader}
          {appDashboard && (
            <div className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-4 text-xs font-mono">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  Security Posture, Isolation &amp; Emergency Lock
                </h2>
                <span className={appDashboard.securityGovernance?.emergencyLocked ? 'text-rose-300 font-bold' : 'text-emerald-300'}>
                  Isolation: {appDashboard.securityGovernance?.isolationLevel || 'NORMAL'} · Emergency Lock:{' '}
                  {appDashboard.securityGovernance?.emergencyLocked ? 'LOCKED' : 'CLEAR'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(['NORMAL', 'RESTRICTED', 'ISOLATED'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() =>
                      postJson(
                        `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/security/isolation`,
                        { packageIdentity: appDashboard.overview.packageIdentity, isolationLevel: lvl },
                        `iso:${lvl}`,
                        `Isolation level set to ${lvl}.`
                      )
                    }
                    className={`px-3 py-1.5 rounded-lg border cursor-pointer ${
                      appDashboard.securityGovernance?.isolationLevel === lvl
                        ? 'border-amber-400 bg-amber-500/20 text-amber-100 font-bold'
                        : 'border-amber-500/25 bg-[#0a0704] text-amber-200/75'
                    }`}
                  >
                    Set {lvl}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-2 border-t border-amber-500/15 pt-4">
                <input
                  type="text"
                  value={lockReason}
                  onChange={(e) => setLockReason(e.target.value)}
                  placeholder="Emergency lock / unlock audit reason"
                  className="flex-1 rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                />
                {appDashboard.securityGovernance?.emergencyLocked ? (
                  <button
                    type="button"
                    onClick={() =>
                      postJson(
                        `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/security/emergency-lock`,
                        { packageIdentity: appDashboard.overview.packageIdentity, locked: false, reason: lockReason },
                        'sec:unlock',
                        'Emergency lock released.'
                      )
                    }
                    className="px-4 py-2 rounded-lg bg-emerald-500 text-[#070503] font-bold cursor-pointer"
                  >
                    Release Emergency Lock
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      postJson(
                        `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/security/emergency-lock`,
                        { packageIdentity: appDashboard.overview.packageIdentity, locked: true, reason: lockReason },
                        'sec:lock',
                        'Emergency access lock activated!'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-rose-500/50 bg-rose-950/40 text-rose-200 font-bold cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Activate Emergency Lock</span>
                  </button>
                )}
              </div>

              <div className="space-y-2 border-t border-amber-500/15 pt-4">
                <span className="text-amber-300/70 uppercase text-[11px] font-bold block">
                  Security Incidents ({appDashboard.securityGovernance?.incidents.length ?? 0})
                </span>
                {(appDashboard.securityGovernance?.incidents || []).map((inc) => (
                  <div key={inc.incidentId} className="rounded border border-amber-500/20 bg-[#0a0704] p-3 flex justify-between items-center gap-2">
                    <div>
                      <span className="font-bold text-amber-100">
                        [{inc.severity}] {inc.title} · {inc.status}
                      </span>
                      <span className="block text-[11px] text-amber-200/70">{inc.description}</span>
                    </div>
                    {inc.status === 'OPEN' && (
                      <button
                        type="button"
                        onClick={() =>
                          postJson(
                            `/api/m2-ccp/children/${encodeURIComponent(appDashboard.overview.appRegistrationId)}/incidents/${encodeURIComponent(inc.incidentId)}/resolve`,
                            { packageIdentity: appDashboard.overview.packageIdentity },
                            `inc:res:${inc.incidentId}`,
                            `Resolved incident ${inc.incidentId}.`
                          )
                        }
                        className="px-2.5 py-1 rounded border border-emerald-500/40 text-emerald-200 cursor-pointer"
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 13. AUTOMATION CENTER */}
      {activeNav === 'automation' && (
        <div className="space-y-4 text-xs font-mono">
          <div className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Automation &amp; Maintenance Rules (Loop-Guarded)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                value={newRuleName}
                onChange={(e) => setNewRuleName(e.target.value)}
                placeholder="Rule name"
                className="rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
              />
              <select
                value={newRuleTrigger}
                onChange={(e) => setNewRuleTrigger(e.target.value as any)}
                className="rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
              >
                <option value="SCHEDULED_HEALTH">SCHEDULED_HEALTH</option>
                <option value="BACKUP_BEFORE_UPDATE">BACKUP_BEFORE_UPDATE</option>
                <option value="CONDITIONAL_RESTART">CONDITIONAL_RESTART (Approval Gated)</option>
                <option value="MAINTENANCE_WINDOW">MAINTENANCE_WINDOW</option>
              </select>
              <input
                type="number"
                min={15}
                max={3600}
                value={newRuleCooldown}
                onChange={(e) => setNewRuleCooldown(Number(e.target.value))}
                className="rounded-lg border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
              />
              <button
                type="button"
                onClick={async () => {
                  const res = await postJson(
                    '/api/m2-ccp/automation/rules',
                    {
                      name: newRuleName,
                      triggerType: newRuleTrigger,
                      cooldownSeconds: newRuleCooldown,
                    },
                    'auto:create',
                    'Automation rule created.'
                  );
                  if (res) setNewRuleName('');
                }}
                className="rounded-lg bg-amber-500 text-[#070503] font-bold px-3 py-2 cursor-pointer"
              >
                Add Rule
              </button>
            </div>

            <div className="space-y-2">
              {rules.map((r) => (
                <div key={r.ruleId} className="rounded-lg border border-amber-500/20 bg-[#0a0704] p-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-amber-100">{r.name}</span>{' '}
                    <span className="text-amber-300/75">({r.triggerType})</span>
                    <span className="block text-[11px] text-amber-200/70">
                      Target: {r.targetAppId} · Cooldown: {r.cooldownSeconds}s · Max Restarts Guard: {r.maxConsecutiveRestarts} · Approval Required: {r.requiresApproval ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      postJson(
                        `/api/m2-ccp/automation/rules/${encodeURIComponent(r.ruleId)}/execute`,
                        { approved: true },
                        `auto:run:${r.ruleId}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/45 text-amber-100 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Run Rule</span>
                  </button>
                </div>
              ))}
            </div>

            <div className="border-t border-amber-500/15 pt-3 space-y-1.5">
              <span className="text-amber-300/70 uppercase text-[11px] font-bold block">
                Execution History ({runs.length})
              </span>
              {runs.slice(0, 12).map((run) => (
                <div key={run.runId} className="flex justify-between gap-2 text-[11px] border-b border-amber-500/10 py-1.5">
                  <span className="text-amber-100">
                    [{run.status}] {run.ruleName}: {run.summary}
                  </span>
                  <span className="text-amber-300/60 shrink-0">{formatTs(run.timestamp)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 14. ANALYTICS & REPORTS */}
      {activeNav === 'analytics' && (
        <div className="space-y-4 text-xs font-mono">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/20 bg-[#110c06] p-4">
            <div className="flex items-center gap-2">
              <span className="text-amber-300 font-bold">Portfolio Analytics Filter:</span>
              <select
                value={analyticsEnv}
                onChange={(e) => setAnalyticsEnv(e.target.value)}
                className="rounded border border-amber-500/30 bg-[#070503] px-3 py-1.5 text-amber-50"
              >
                <option value="ALL">All Environments</option>
                <option value="production">production</option>
                <option value="staging">staging</option>
                <option value="development">development</option>
              </select>
            </div>
            {analyticsData && (
              <button
                type="button"
                onClick={() => {
                  const blob = new Blob([JSON.stringify(analyticsData, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `m2-ccp-portfolio-report-${new Date().toISOString().slice(0, 10)}.json`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                  flash(true, 'Exported sanitized CCP portfolio report (JSON).');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-[#070503] font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Report JSON</span>
              </button>
            )}
          </div>

          {analyticsData && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl border border-amber-500/20 bg-[#110c06] p-4">
                <span className="text-amber-300/60 uppercase text-[10px] block">Filtered Apps</span>
                <span className="text-2xl font-bold text-amber-50 tabular-nums">{analyticsData.totalApps}</span>
              </div>
              <div className="rounded-xl border border-amber-500/20 bg-[#110c06] p-4">
                <span className="text-amber-300/60 uppercase text-[10px] block">Deployments Recorded</span>
                <span className="text-2xl font-bold text-amber-50 tabular-nums">{analyticsData.totalDeployments}</span>
              </div>
              <div className="rounded-xl border border-amber-500/20 bg-[#110c06] p-4">
                <span className="text-amber-300/60 uppercase text-[10px] block">Verified App Backups</span>
                <span className="text-2xl font-bold text-emerald-300 tabular-nums">{analyticsData.totalBackups}</span>
              </div>
              <div className="rounded-xl border border-amber-500/20 bg-[#110c06] p-4">
                <span className="text-amber-300/60 uppercase text-[10px] block">API Integrations &amp; Hooks</span>
                <span className="text-2xl font-bold text-amber-300 tabular-nums">{analyticsData.totalIntegrations}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 15. AUDIT & ACTIVITY HISTORY */}
      {activeNav === 'audit-history' && (
        <div className="space-y-4 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-500/20 bg-[#110c06] p-4">
            <input
              type="text"
              value={auditQuery}
              onChange={(e) => setAuditQuery(e.target.value)}
              placeholder="Filter audit trail by actor, action, or app ID..."
              className="flex-1 min-w-[200px] rounded border border-amber-500/30 bg-[#070503] px-3 py-1.5 text-amber-50"
            />
            <select
              value={auditOutcome}
              onChange={(e) => setAuditOutcome(e.target.value)}
              className="rounded border border-amber-500/30 bg-[#070503] px-3 py-1.5 text-amber-50"
            >
              <option value="ALL">All Outcomes</option>
              <option value="SUCCESS">SUCCESS</option>
              <option value="DENIED">DENIED</option>
              <option value="FAILED">FAILED</option>
            </select>
          </div>
          <div className="rounded-xl border border-amber-500/20 bg-[#110c06] p-4 space-y-2 max-h-[500px] overflow-y-auto">
            {auditLogs.map((a) => (
              <div key={a.id} className="rounded border border-amber-500/15 bg-[#0a0704] p-3">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-bold text-amber-200">{a.eventType}</span>
                  <span className={a.outcome === 'SUCCESS' ? 'text-emerald-300' : 'text-rose-300'}>
                    {a.outcome} · {formatTs(a.timestamp)}
                  </span>
                </div>
                <p className="text-amber-100/80 mt-1">{a.details}</p>
                <span className="text-[10px] text-amber-300/60">Actor: {a.actor}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
