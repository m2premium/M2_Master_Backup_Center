// src/components/m2module/M2IndividualChildAppDashboard.tsx
// Individual Child App Dashboard displaying all 19 required identity, status,
// heartbeat, API connection, geolocation, network, and capability fields plus
// location history and append-only registration/audit history.

import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Clock,
  Globe,
  History,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import type {
  AppRegistrationAuditRecord,
  ChildAppMonitoringCardData,
} from '../../types/m2UniversalChildTrackingTypes';
import { useFatherTrackerAccess } from './M2FatherTrackerAccessGate';

interface M2IndividualChildAppDashboardProps {
  appId: string;
  initialCard?: ChildAppMonitoringCardData | null;
  onBack: () => void;
}

interface DashboardResponse {
  success: boolean;
  card?: ChildAppMonitoringCardData;
  locationState?: string;
  fields?: Record<string, unknown>;
  locationHistory?: Array<{
    latitude: number;
    longitude: number;
    accuracyMeters: number;
    recordedAt: string;
    city?: string | null;
    country?: string | null;
  }>;
  auditHistory?: AppRegistrationAuditRecord[];
  activityHistory?: Array<{
    id: string;
    timestamp: string;
    method: string;
    endpoint: string;
    statusCode: number;
    outcome: string;
    summary: string;
  }>;
  error?: string;
}

const LOCATION_STATE_STYLES: Record<string, string> = {
  LOCATION_AVAILABLE: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  LOCATION_PERMISSION_DENIED: 'border-red-500/40 bg-red-500/10 text-red-300',
  LOCATION_UNAVAILABLE: 'border-slate-600 bg-slate-800/80 text-slate-300',
  LOCATION_STALE: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  APP_OFFLINE: 'border-slate-600 bg-slate-800/80 text-slate-300',
  LOCATION_NOT_CONFIGURED: 'border-slate-700 bg-slate-900 text-slate-400',
};

function fmtDate(val: unknown): string {
  if (typeof val !== 'string' || !val) return '—';
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? val : d.toLocaleString();
}

export const M2IndividualChildAppDashboard: React.FC<M2IndividualChildAppDashboardProps> = ({
  appId,
  initialCard,
  onBack,
}) => {
  const { getAuthHeaders, handleUnauthorized } = useFatherTrackerAccess();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'OVERVIEW' | 'LOCATION' | 'AUDIT'>('OVERVIEW');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/m2-child-tracking/apps/${encodeURIComponent(appId)}/dashboard`,
        {
          headers: { ...getAuthHeaders() },
          cache: 'no-store',
        }
      );
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const json = (await res.json()) as DashboardResponse;
      if (!res.ok || !json.success) {
        setError(json.error || 'Failed to load individual application dashboard.');
        return;
      }
      setData(json);
    } catch {
      setError('Unable to reach Father Tracking backend.');
    } finally {
      setLoading(false);
    }
  }, [appId, getAuthHeaders, handleUnauthorized]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const card = data?.card || initialCard || null;
  const f = data?.fields || {};
  const locationState = data?.locationState || 'LOCATION_UNAVAILABLE';
  const badgeClass =
    LOCATION_STATE_STYLES[locationState] || 'border-slate-700 bg-slate-800 text-slate-300';

  const moduleCaps = Array.isArray(f.moduleCapabilitySummary)
    ? (f.moduleCapabilitySummary as string[])
    : card?.identity.modulesMetadata || card?.globalComm?.capabilities || [];

  const fieldRows: Array<{ label: string; value: string }> = [
    { label: 'App Name', value: String(f.appName || card?.identity.appName || '—') },
    { label: 'M2 App ID', value: String(f.m2AppId || card?.identity.appRegistrationId || appId) },
    {
      label: 'Registration ID',
      value: String(f.registrationId || card?.identity.registrationId || '—'),
    },
    {
      label: 'Organization',
      value: String(f.organization || card?.identity.organization || 'Not specified'),
    },
    { label: 'Owner', value: String(f.owner || card?.identity.owner || 'Not specified') },
    { label: 'App Version', value: String(f.appVersion || card?.identity.appVersion || '—') },
    { label: 'Platform', value: String(f.platform || card?.identity.platform || '—') },
    {
      label: 'Environment',
      value: String(f.environment || card?.identity.environment || 'production'),
    },
    {
      label: 'Registration Date',
      value: fmtDate(f.registrationDate || card?.identity.registeredAt),
    },
    {
      label: 'Last Seen',
      value: fmtDate(f.lastSeen || card?.heartbeat.lastHeartbeatAt || card?.heartbeat.lastOnlineAt),
    },
    { label: 'Current Status', value: String(f.currentStatus || card?.identity.status || '—') },
    {
      label: 'Heartbeat Status',
      value: String(f.heartbeatStatus || card?.heartbeat.heartbeatHealth || 'UNKNOWN'),
    },
    {
      label: 'API Connection Status',
      value: String(f.apiConnectionStatus || card?.identity.connectionStatus || '—'),
    },
    {
      label: 'Satellite Permission Status',
      value: String(f.satellitePermissionStatus || card?.location.osLocationPermission || '—'),
    },
    {
      label: 'Latest Available Location',
      value: String(
        f.latestAvailableLocation ||
          (card?.location.latitude !== null && card?.location.longitude !== null
            ? `${card?.location.latitude?.toFixed(5)}, ${card?.location.longitude?.toFixed(5)}`
            : 'Unavailable')
      ),
    },
    {
      label: 'Location Accuracy',
      value:
        typeof f.locationAccuracyMeters === 'number'
          ? `±${Math.round(f.locationAccuracyMeters)} m`
          : card?.location.accuracyMeters !== null && card?.location.accuracyMeters !== undefined
          ? `±${Math.round(card.location.accuracyMeters)} m`
          : '—',
    },
    {
      label: 'Last Location Update',
      value: fmtDate(f.lastLocationUpdate || card?.location.capturedAt),
    },
    {
      label: 'Network / Connectivity Status',
      value: String(
        f.networkConnectivityStatus ||
          card?.identity.networkStatus ||
          card?.heartbeat.monitorState ||
          '—'
      ),
    },
    {
      label: 'Module & Capability Summary',
      value: moduleCaps.length > 0 ? moduleCaps.join(', ') : 'None declared',
    },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950 p-4 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>
          <div>
            <h3 className="text-base font-bold text-white">
              {String(f.appName || card?.identity.appName || appId)}
            </h3>
            <p className="font-mono text-[11px] text-slate-400">
              {appId} • {String(f.registrationId || card?.identity.registrationId || 'Pending ID')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${badgeClass}`}
          >
            <MapPin className="h-3 w-3" />
            {locationState}
          </span>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 border-b border-slate-800 pb-2">
        {(
          [
            { id: 'OVERVIEW', label: 'Identity & Telemetry (19 Fields)', icon: ShieldCheck },
            { id: 'LOCATION', label: 'Location History', icon: MapPin },
            { id: 'AUDIT', label: 'Audit & Activity History', icon: History },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = activeSubTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveSubTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                active
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {activeSubTab === 'OVERVIEW' && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {fieldRows.map((row) => (
            <div
              key={row.label}
              className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2.5"
            >
              <div className="text-[11px] font-medium text-slate-400">{row.label}</div>
              <div className="mt-1 break-words text-xs font-semibold text-white">{row.value}</div>
            </div>
          ))}
        </div>
      )}

      {activeSubTab === 'LOCATION' && (
        <div className="space-y-3">
          {card?.satellite?.status === 'CONFIGURED' && (
            <div className="flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-300">
              <Globe className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
              <div>
                <span className="font-semibold text-white">Static site reference coordinates:</span>{' '}
                <span className="font-mono">{card.satellite.coordinateLabel}</span>
                <span className="ml-2 text-slate-400">
                  (Stored separately from live consent-gated GPS telemetry.)
                </span>
              </div>
            </div>
          )}
          {!data?.locationHistory || data.locationHistory.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-center text-xs text-slate-400">
              No permitted live GPS history recorded for this application.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-slate-400">
                  <tr>
                    <th className="px-3 py-2 font-medium">Timestamp</th>
                    <th className="px-3 py-2 font-medium">Coordinates</th>
                    <th className="px-3 py-2 font-medium">Accuracy</th>
                    <th className="px-3 py-2 font-medium">Region</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-slate-950">
                  {data.locationHistory.map((pt, idx) => (
                    <tr key={`${pt.recordedAt}-${idx}`}>
                      <td className="px-3 py-2 font-mono text-[11px] text-slate-300">
                        {fmtDate(pt.recordedAt)}
                      </td>
                      <td className="px-3 py-2 font-mono text-[11px] text-emerald-300">
                        {pt.latitude.toFixed(5)}, {pt.longitude.toFixed(5)}
                      </td>
                      <td className="px-3 py-2 text-slate-300">±{Math.round(pt.accuracyMeters)} m</td>
                      <td className="px-3 py-2 text-slate-400">
                        {[pt.city, pt.country].filter(Boolean).join(', ') || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'AUDIT' && (
        <div className="space-y-4">
          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Clock className="h-3.5 w-3.5 text-emerald-400" />
              <span>Registration & Lifecycle Audit Trail</span>
            </h4>
            {!data?.auditHistory || data.auditHistory.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-xs text-slate-400">
                No registration audit events recorded yet.
              </div>
            ) : (
              <div className="space-y-2">
                {data.auditHistory.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-white">{ev.status}</span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {fmtDate(ev.timestamp)}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-300">{ev.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Activity className="h-3.5 w-3.5 text-sky-400" />
              <span>Recent API & Heartbeat Activity</span>
            </h4>
            {!data?.activityHistory || data.activityHistory.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-xs text-slate-400">
                No API or heartbeat activity logged yet.
              </div>
            ) : (
              <div className="space-y-2">
                {data.activityHistory.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Wifi className="h-3.5 w-3.5 text-slate-400" />
                        <span className="font-mono text-[11px] text-sky-300">
                          {ev.method} {ev.statusCode}
                        </span>
                        <span className="truncate text-slate-200">{ev.summary}</span>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400">
                      {fmtDate(ev.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
