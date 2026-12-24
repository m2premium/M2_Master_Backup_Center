// src/components/ecosystem/M2EcosystemRegistryPanel.tsx
// M2 Master Ecosystem — Unified Parent-Child Fleet Registry (15 Roadmap Apps),
// Complaints/Incidents/Support Tickets Queue, Stage A/B Domain Manager & Global Standards.
// Strictly displays real registry/backend state: never marks PLANNED apps ACTIVE or invents URLs.

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Globe,
  Layers,
  Lock,
  MessageSquarePlus,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Ticket,
  X,
} from 'lucide-react';
import type {
  M2EcosystemChildAppEntry,
  M2EcosystemSummaryMetrics,
  M2EcosystemTicket,
  M2GlobalAppStandard,
  M2TicketCategory,
  M2TicketSeverity,
  M2TicketStatus,
} from '../../types/m2EcosystemTypes';
import {
  M2_ECOSYSTEM_CHILD_APPS,
  M2_ECOSYSTEM_IDENTITY,
  M2_GLOBAL_APP_STANDARDS,
} from '../../data/parentChildAppRegistryData';

export type EcosystemPanelMode = 'FLEET' | 'TICKETS' | 'DOMAINS' | 'STANDARDS';

interface M2EcosystemRegistryPanelProps {
  mode: EcosystemPanelMode;
  onModeChange?: (mode: EcosystemPanelMode) => void;
}

const LIFECYCLE_BADGE: Record<string, string> = {
  ACTIVE: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  REGISTERED: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
  CONNECTING: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  PLANNED: 'bg-slate-700/40 text-slate-300 border-slate-600/60',
  WARNING: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  DEGRADED: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
  OFFLINE: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  MAINTENANCE: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40',
  SUSPENDED: 'bg-rose-900/40 text-rose-200 border-rose-700/60',
  DECOMMISSIONED: 'bg-zinc-800 text-zinc-400 border-zinc-700',
};

const SEVERITY_BADGE: Record<M2TicketSeverity, string> = {
  LOW: 'bg-slate-700/40 text-slate-200 border-slate-600/50',
  MEDIUM: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  HIGH: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  CRITICAL: 'bg-rose-500/20 text-rose-300 border-rose-500/50',
};

const TICKET_STATUSES: M2TicketStatus[] = [
  'RECEIVED',
  'ACKNOWLEDGED',
  'UNDER_REVIEW',
  'IN_PROGRESS',
  'WAITING_FOR_CHILD',
  'RESOLVED',
  'CLOSED',
  'REJECTED',
];

const TICKET_CATEGORIES: M2TicketCategory[] = [
  'BUG_REPORT',
  'COMPLAINT',
  'DEPLOYMENT_FAILURE',
  'HEALTH_INCIDENT',
  'SECURITY_CONCERN',
  'BACKUP_ALERT',
  'UPDATE_ISSUE',
  'INTEGRATION_SUPPORT',
  'FEATURE_REQUEST',
];

function buildFallbackSummary(apps: M2EcosystemChildAppEntry[]): M2EcosystemSummaryMetrics {
  return {
    totalRegisteredApps: apps.length,
    existingRoadmapCount: apps.filter((a) => a.group === 'EXISTING_ROADMAP').length,
    independentRebuildCount: apps.filter((a) => a.group === 'INDEPENDENT_REBUILD').length,
    plannedApps: apps.filter((a) => a.lifecycleStatus === 'PLANNED').length,
    registeredApps: apps.filter((a) => a.lifecycleStatus === 'REGISTERED').length,
    connectingApps: apps.filter((a) => a.lifecycleStatus === 'CONNECTING').length,
    activeApps: apps.filter((a) => a.lifecycleStatus === 'ACTIVE').length,
    warningApps: apps.filter((a) => a.lifecycleStatus === 'WARNING').length,
    degradedApps: apps.filter((a) => a.lifecycleStatus === 'DEGRADED').length,
    offlineApps: apps.filter((a) => a.lifecycleStatus === 'OFFLINE').length,
    maintenanceApps: apps.filter((a) => a.lifecycleStatus === 'MAINTENANCE').length,
    suspendedApps: apps.filter((a) => a.lifecycleStatus === 'SUSPENDED').length,
    decommissionedApps: apps.filter((a) => a.lifecycleStatus === 'DECOMMISSIONED').length,
    connectedIntegrations: apps.filter((a) => a.integrationStatus === 'CONNECTED').length,
    deploymentFailures: apps.filter((a) => a.deploymentStatus === 'FAILED').length,
    pendingComplaints: 0,
    criticalIncidents: 0,
    updateAlerts: 0,
    backupAlerts: 0,
    stageAComplete: apps.filter((a) => Boolean(a.domain.freeDomain)).length,
    stageBReadyOrActive: apps.filter((a) => a.domain.stage === 'STAGE_B_ACTIVE').length,
    totalReportsReceived: 0,
    totalTickets: 0,
  };
}

export const M2EcosystemRegistryPanel: React.FC<M2EcosystemRegistryPanelProps> = ({ mode }) => {
  const [apps, setApps] = useState<M2EcosystemChildAppEntry[]>(M2_ECOSYSTEM_CHILD_APPS);
  const [summary, setSummary] = useState<M2EcosystemSummaryMetrics>(() =>
    buildFallbackSummary(M2_ECOSYSTEM_CHILD_APPS)
  );
  const [tickets, setTickets] = useState<M2EcosystemTicket[]>([]);
  const [standards, setStandards] = useState<M2GlobalAppStandard[]>(M2_GLOBAL_APP_STANDARDS);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'ALL' | 'EXISTING_ROADMAP' | 'INDEPENDENT_REBUILD'>('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [ticketAppFilter, setTicketAppFilter] = useState('ALL');

  // Detail Drawer
  const [selectedApp, setSelectedApp] = useState<M2EcosystemChildAppEntry | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<M2EcosystemTicket | null>(null);

  // Ticket creation form
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [tktAppId, setTktAppId] = useState(M2_ECOSYSTEM_CHILD_APPS[0]?.appId || '');
  const [tktTitle, setTktTitle] = useState('');
  const [tktDesc, setTktDesc] = useState('');
  const [tktCategory, setTktCategory] = useState<M2TicketCategory>('COMPLAINT');
  const [tktSeverity, setTktSeverity] = useState<M2TicketSeverity>('MEDIUM');
  const [tktResponseDraft, setTktResponseDraft] = useState('');
  const [tktStatusDraft, setTktStatusDraft] = useState<M2TicketStatus>('ACKNOWLEDGED');

  // Domain editor
  const [domainAppId, setDomainAppId] = useState<string>(M2_ECOSYSTEM_CHILD_APPS[0]?.appId || '');
  const [freeDomainInput, setFreeDomainInput] = useState('');
  const [customDomainInput, setCustomDomainInput] = useState('');
  const [domainNotesInput, setDomainNotesInput] = useState('');

  // Optional Owner Vault auth token (in-memory only via sessionStorage bridge used by existing dashboard)
  const getAuthHeaders = (): Record<string, string> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    try {
      const raw = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('m2_owner_vault_tokens') : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.sessionToken) headers['x-m2-vault-session'] = parsed.sessionToken;
        if (parsed?.csrfToken) headers['x-m2-csrf-token'] = parsed.csrfToken;
      }
    } catch {
      // ignore storage errors
    }
    return headers;
  };

  const flash = useCallback((ok: boolean, text: string) => {
    setNotice({ ok, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [regRes, tktRes, stdRes] = await Promise.all([
        fetch('/api/m2-ecosystem/registry'),
        fetch('/api/m2-ecosystem/tickets'),
        fetch('/api/m2-ecosystem/standards'),
      ]);
      if (regRes.ok) {
        const regJson = await regRes.json();
        if (Array.isArray(regJson.apps)) setApps(regJson.apps);
        if (regJson.summary) setSummary(regJson.summary);
      }
      if (tktRes.ok) {
        const tktJson = await tktRes.json();
        if (Array.isArray(tktJson.tickets)) setTickets(tktJson.tickets);
      }
      if (stdRes.ok) {
        const stdJson = await stdRes.json();
        if (Array.isArray(stdJson.standards)) setStandards(stdJson.standards);
      }
    } catch {
      // Keep authoritative seed visible cleanly when offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const categories = useMemo(
    () => Array.from(new Set(apps.map((a) => a.category))).sort(),
    [apps]
  );

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return apps.filter((a) => {
      if (groupFilter !== 'ALL' && a.group !== groupFilter) return false;
      if (statusFilter !== 'ALL' && a.lifecycleStatus !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && a.category !== categoryFilter) return false;
      if (
        q &&
        !a.name.toLowerCase().includes(q) &&
        !a.appId.toLowerCase().includes(q) &&
        !a.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [apps, groupFilter, statusFilter, categoryFilter, searchQuery]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      if (ticketAppFilter !== 'ALL' && t.appId !== ticketAppFilter) return false;
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (severityFilter !== 'ALL' && t.severity !== severityFilter) return false;
      if (
        q &&
        !t.ticketRef.toLowerCase().includes(q) &&
        !t.title.toLowerCase().includes(q) &&
        !t.appName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [tickets, ticketAppFilter, statusFilter, severityFilter, searchQuery]);

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tktTitle.trim().length < 3 || tktDesc.trim().length < 5) {
      flash(false, 'Enter a concise title and description before submitting.');
      return;
    }
    try {
      const res = await fetch('/api/m2-ecosystem/tickets', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          appId: tktAppId,
          title: tktTitle.trim(),
          description: tktDesc.trim(),
          category: tktCategory,
          severity: tktSeverity,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        flash(false, json.error || 'Owner admin unlock required to submit parent tickets.');
        return;
      }
      flash(true, `Ticket ${json.ticket?.ticketRef} recorded in Parent Control Panel.`);
      setTktTitle('');
      setTktDesc('');
      setShowNewTicket(false);
      await loadData();
    } catch {
      flash(false, 'Network error submitting ticket.');
    }
  };

  const handleUpdateTicket = async (ticketRef: string) => {
    try {
      const res = await fetch(`/api/m2-ecosystem/tickets/${encodeURIComponent(ticketRef)}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          status: tktStatusDraft,
          parentResponse: tktResponseDraft.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        flash(false, json.error || 'Owner admin authentication required to update tickets.');
        return;
      }
      flash(true, `Ticket ${ticketRef} updated to ${tktStatusDraft}.`);
      setSelectedTicket(json.ticket || null);
      setTktResponseDraft('');
      await loadData();
    } catch {
      flash(false, 'Network error updating ticket.');
    }
  };

  const handleSaveDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/m2-ecosystem/registry/${encodeURIComponent(domainAppId)}/domain`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          freeDomain: freeDomainInput.trim() || null,
          customDomain: customDomainInput.trim() || null,
          stage: customDomainInput.trim() ? 'STAGE_B_PLANNING' : freeDomainInput.trim() ? 'STAGE_A_ACTIVE' : 'STAGE_A_PENDING',
          notes: domainNotesInput.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        flash(false, json.error || 'Owner admin authentication required to update domains.');
        return;
      }
      flash(true, `Domain configuration saved for ${domainAppId}.`);
      await loadData();
    } catch {
      flash(false, 'Network error saving domain configuration.');
    }
  };

  const domainApp = apps.find((a) => a.appId === domainAppId) || apps[0];

  useEffect(() => {
    if (domainApp) {
      setFreeDomainInput(domainApp.domain.freeDomain || '');
      setCustomDomainInput(domainApp.domain.customDomain || '');
      setDomainNotesInput(domainApp.domain.notes || '');
    }
  }, [domainAppId, domainApp]);

  return (
    <div className="space-y-4 text-slate-100">
      {/* Identity & Truthful Telemetry Notice */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl border border-emerald-500/25 bg-slate-900/80 px-4 py-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold tracking-wide text-emerald-300 flex items-center gap-2">
            <Layers className="w-4 h-4" />
            {M2_ECOSYSTEM_IDENTITY.displayNameUpper} — Authoritative Child Fleet Registry
          </h2>
          <p className="text-[11px] text-slate-400">
            15 planned independent child applications (7 roadmap + 8 rebuilds). Planned apps are never labeled ACTIVE; URLs and backups are shown only when verified.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {notice && (
        <div
          className={`rounded-lg border px-3 py-2 text-xs flex items-center justify-between gap-2 ${
            notice.ok
              ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-200'
              : 'border-rose-500/40 bg-rose-950/50 text-rose-200'
          }`}
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} className="cursor-pointer opacity-75 hover:opacity-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Honest Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {[
          { label: 'Total Registry', value: summary.totalRegisteredApps, tone: 'text-cyan-300' },
          { label: 'Active (Verified)', value: summary.activeApps, tone: 'text-emerald-300' },
          { label: 'Planned Apps', value: summary.plannedApps, tone: 'text-slate-200' },
          { label: 'Offline / Degraded', value: summary.offlineApps + summary.degradedApps, tone: 'text-amber-300' },
          { label: 'Open Tickets', value: summary.pendingComplaints, tone: 'text-sky-300' },
          { label: 'Critical Incidents', value: summary.criticalIncidents, tone: 'text-rose-300' },
        ].map((card) => (
          <div key={card.label} className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">{card.label}</div>
            <div className={`text-xl font-black font-mono mt-0.5 ${card.tone}`}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* MODE: FLEET */}
      {mode === 'FLEET' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search app name, ID, or category..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950/70 pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/60"
              />
            </div>
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value as any)}
              className="rounded-lg border border-slate-700 bg-slate-950/70 px-2.5 py-1.5 text-xs text-slate-200"
            >
              <option value="ALL">All Groups (15)</option>
              <option value="EXISTING_ROADMAP">Existing Roadmap (7)</option>
              <option value="INDEPENDENT_REBUILD">Independent Rebuilds (8)</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950/70 px-2.5 py-1.5 text-xs text-slate-200"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950/70 px-2.5 py-1.5 text-xs text-slate-200"
            >
              <option value="ALL">All Lifecycle States</option>
              <option value="PLANNED">PLANNED</option>
              <option value="REGISTERED">REGISTERED</option>
              <option value="CONNECTING">CONNECTING</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="WARNING">WARNING</option>
              <option value="DEGRADED">DEGRADED</option>
              <option value="OFFLINE">OFFLINE</option>
              <option value="MAINTENANCE">MAINTENANCE</option>
              <option value="SUSPENDED">SUSPENDED</option>
              <option value="DECOMMISSIONED">DECOMMISSIONED</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {filteredApps.map((app) => (
              <button
                key={app.appId}
                type="button"
                onClick={() => setSelectedApp(app)}
                className="text-left rounded-xl border border-slate-800 bg-slate-900/70 hover:border-emerald-500/40 p-3.5 transition-colors cursor-pointer space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-100 truncate">{app.name}</div>
                    <div className="text-[10px] font-mono text-slate-400">{app.appId} • {app.category}</div>
                  </div>
                  <span className={`shrink-0 rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${LIFECYCLE_BADGE[app.lifecycleStatus] || LIFECYCLE_BADGE.PLANNED}`}>
                    {app.lifecycleStatus}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2">{app.description}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-800/80">
                  <span>Health: <strong className="text-slate-200">{app.healthStatus}</strong></span>
                  <span>Deploy: <strong className="text-slate-200">{app.deploymentStatus}</strong></span>
                  <span>Backup: <strong className="text-slate-200">{app.backupStatus}</strong></span>
                  <span className="ml-auto inline-flex items-center gap-0.5 text-emerald-400">
                    Details <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            ))}
          </div>
          {filteredApps.length === 0 && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-center text-xs text-slate-400">
              No child applications match the current filters.
            </div>
          )}
        </div>
      )}

      {/* MODE: TICKETS */}
      {mode === 'TICKETS' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2 items-center justify-between">
            <div className="flex flex-wrap gap-2 items-center flex-1 min-w-[200px]">
              <select
                value={ticketAppFilter}
                onChange={(e) => setTicketAppFilter(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950/70 px-2.5 py-1.5 text-xs text-slate-200"
              >
                <option value="ALL">All Applications</option>
                {apps.map((a) => (
                  <option key={a.appId} value={a.appId}>{a.name}</option>
                ))}
              </select>
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950/70 px-2.5 py-1.5 text-xs text-slate-200"
              >
                <option value="ALL">All Severities</option>
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950/70 px-2.5 py-1.5 text-xs text-slate-200"
              >
                <option value="ALL">All Ticket States</option>
                {TICKET_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setShowNewTicket((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              Log Complaint / Incident
            </button>
          </div>

          {showNewTicket && (
            <form onSubmit={handleSubmitTicket} className="rounded-xl border border-emerald-500/30 bg-slate-900/80 p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <select
                  value={tktAppId}
                  onChange={(e) => setTktAppId(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
                >
                  {apps.map((a) => (
                    <option key={a.appId} value={a.appId}>{a.name} ({a.appId})</option>
                  ))}
                </select>
                <select
                  value={tktCategory}
                  onChange={(e) => setTktCategory(e.target.value as M2TicketCategory)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
                >
                  {TICKET_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={tktSeverity}
                  onChange={(e) => setTktSeverity(e.target.value as M2TicketSeverity)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="CRITICAL">CRITICAL</option>
                </select>
              </div>
              <input
                value={tktTitle}
                onChange={(e) => setTktTitle(e.target.value)}
                placeholder="Incident or complaint title"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                required
              />
              <textarea
                value={tktDesc}
                onChange={(e) => setTktDesc(e.target.value)}
                placeholder="Describe impact, observed behavior, and steps (do not paste passwords or secrets)..."
                rows={3}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewTicket(false)}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          )}

          {filteredTickets.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-center space-y-1">
              <Ticket className="w-6 h-6 text-slate-500 mx-auto" />
              <div className="text-xs font-semibold text-slate-300">No complaints or incidents recorded yet</div>
              <p className="text-[11px] text-slate-500">
                Authenticated child applications submit reports via POST /api/m2-ecosystem/tickets.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredTickets.map((t) => (
                <button
                  key={t.ticketRef}
                  type="button"
                  onClick={() => {
                    setSelectedTicket(t);
                    setTktStatusDraft(t.status);
                  }}
                  className="w-full text-left rounded-xl border border-slate-800 bg-slate-900/70 hover:border-cyan-500/40 p-3 flex flex-wrap items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-100 flex items-center gap-2">
                      <span className="font-mono text-cyan-300">{t.ticketRef}</span>
                      <span className="truncate">{t.title}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {t.appName} • {t.category} • {t.status} • {new Date(t.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <span className={`rounded border px-2 py-0.5 text-[10px] font-bold ${SEVERITY_BADGE[t.severity]}`}>
                    {t.severity}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODE: DOMAINS (Stage A / Stage B) */}
      {mode === 'DOMAINS' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <form onSubmit={handleSaveDomain} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-cyan-300">
              <Globe className="w-4 h-4" />
              Stage A (Free Published URL) & Stage B (Custom Domain)
            </div>
            <p className="text-[11px] text-slate-400">
              Only enter verified HTTPS domains. Unverified domains and assumed DNS ownership are never auto-filled.
            </p>
            <select
              value={domainAppId}
              onChange={(e) => setDomainAppId(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            >
              {apps.map((a) => (
                <option key={a.appId} value={a.appId}>{a.name} — {a.domain.stage}</option>
              ))}
            </select>
            <div>
              <label className="text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                Stage A: Verified Free / Published URL (HTTPS)
              </label>
              <input
                value={freeDomainInput}
                onChange={(e) => setFreeDomainInput(e.target.value)}
                placeholder="https://... (leave blank until published & verified)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                Stage B: Future Custom M2 Domain (HTTPS)
              </label>
              <input
                value={customDomainInput}
                onChange={(e) => setCustomDomainInput(e.target.value)}
                placeholder="Leave blank until custom domain DNS is purchased & verified"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                DNS / SSL / Migration Notes
              </label>
              <textarea
                value={domainNotesInput}
                onChange={(e) => setDomainNotesInput(e.target.value)}
                rows={2}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Save Domain Configuration
            </button>
          </form>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2.5">
            <div className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-400" />
              Fleet Domain Readiness Matrix
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/80">
              {apps.map((a) => (
                <div key={a.appId} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-200 truncate">{a.name}</div>
                    <div className="text-[10px] font-mono text-slate-400 truncate">
                      A: {a.domain.freeDomain || 'Unassigned'} | B: {a.domain.customDomain || 'Unassigned'}
                    </div>
                  </div>
                  <span className="shrink-0 rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[10px] font-mono text-slate-300">
                    {a.domain.dnsVerificationStatus}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODE: STANDARDS */}
      {mode === 'STANDARDS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {standards.map((std) => (
            <div key={std.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono text-emerald-300">{std.id} • {std.domain}</span>
                {std.mandatory && (
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase text-cyan-300">
                    <ShieldCheck className="w-3 h-3" /> Required
                  </span>
                )}
              </div>
              <div className="text-xs font-bold text-slate-100">{std.title}</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{std.requirement}</p>
            </div>
          ))}
        </div>
      )}

      {/* Child App Detail Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-emerald-500/30 bg-slate-950 p-5 space-y-3 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-white">{selectedApp.name}</h3>
                <p className="text-[11px] font-mono text-slate-400">{selectedApp.appId} • {selectedApp.group}</p>
              </div>
              <button type="button" onClick={() => setSelectedApp(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300">{selectedApp.description}</p>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="rounded-lg bg-slate-900 border border-slate-800 p-2">Lifecycle: <strong className="text-emerald-300">{selectedApp.lifecycleStatus}</strong></div>
              <div className="rounded-lg bg-slate-900 border border-slate-800 p-2">Health: <strong className="text-slate-100">{selectedApp.healthStatus}</strong></div>
              <div className="rounded-lg bg-slate-900 border border-slate-800 p-2">Environment: <strong className="text-slate-100">{selectedApp.environment}</strong></div>
              <div className="rounded-lg bg-slate-900 border border-slate-800 p-2">Integration: <strong className="text-slate-100">{selectedApp.integrationStatus}</strong></div>
              <div className="rounded-lg bg-slate-900 border border-slate-800 p-2">URL: <strong className="text-slate-100">{selectedApp.applicationUrl || 'Unverified'}</strong></div>
              <div className="rounded-lg bg-slate-900 border border-slate-800 p-2">Backup: <strong className="text-slate-100">{selectedApp.backupStatus}</strong></div>
              <div className="rounded-lg bg-slate-900 border border-slate-800 p-2 col-span-2">Endpoint: <strong className="text-cyan-300">{selectedApp.trackingEndpoint}</strong></div>
            </div>
            {selectedApp.replacesLegacyModuleId && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-950/30 px-3 py-2 text-[11px] text-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Planned standalone rebuild replacing permanently removed internal module {selectedApp.replacesLegacyModuleId}.
              </div>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-2xl border border-cyan-500/30 bg-slate-950 p-5 space-y-3 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono text-cyan-300">{selectedTicket.ticketRef}</div>
                <h3 className="text-sm font-bold text-white">{selectedTicket.title}</h3>
              </div>
              <button type="button" onClick={() => setSelectedTicket(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300">{selectedTicket.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={tktStatusDraft}
                onChange={(e) => setTktStatusDraft(e.target.value as M2TicketStatus)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100"
              >
                {TICKET_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => void handleUpdateTicket(selectedTicket.ticketRef)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Save Status & Response
              </button>
            </div>
            <textarea
              value={tktResponseDraft}
              onChange={(e) => setTktResponseDraft(e.target.value)}
              placeholder="Write official Parent Admin response (recorded in audit history)..."
              rows={2}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100"
            />
            <div className="border-t border-slate-800 pt-2.5 space-y-1.5">
              <div className="text-[10px] font-mono uppercase text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Audit History ({selectedTicket.auditHistory.length})
              </div>
              {selectedTicket.auditHistory.map((h) => (
                <div key={h.id} className="rounded bg-slate-900/70 border border-slate-800 px-2.5 py-1.5 text-[11px]">
                  <span className="font-mono text-emerald-300">{h.action}</span> • <span className="text-slate-400">{h.actor}</span>
                  <div className="text-slate-300 mt-0.5">{h.message}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
