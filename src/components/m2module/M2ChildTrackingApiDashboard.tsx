// src/components/m2module/M2ChildTrackingApiDashboard.tsx
// M2-CMD-FATHER-DASHBOARD-UI-RESTORATION-010
// Restored, Compact, Normalized Father Tracking Dashboard v2.0:
// - Secondary dashboard sections (API Config & Export, Advanced Controls, Diagnostics & Security Logs) start collapsed by default
// - Normalized compact Child App monitoring cards in a responsive 1/2/3-col grid (items-start)
// - Independent per-card Details expansion state (expanding one card never opens or stretches others)
// - Full preservation of Father API, registration, heartbeat, satellite location, disconnect, reconnect, delete & vault auth

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Globe,
  Link2,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import {
  ChildAppMonitoringCardData,
  ChildTrackingApiActivityLog,
  ChildTrackingInfrastructureSnapshot,
  ChildTrackingSecurityAuditEntry,
  FatherTrackingMonitoringSummary,
  FatherTrackingSecurityAlert,
  RegisteredChildAppRecord,
} from '../../types/m2UniversalChildTrackingTypes';
import { m2UniversalChildTrackingApiProvider } from '../../services/m2UniversalChildTrackingApiProvider';
import { M2ChildAppMonitoringCard } from './M2ChildAppMonitoringCard';
import { M2DualAppRegistrationConsole } from './M2DualAppRegistrationConsole';
import { M2FatherTrackingGoogleMap } from './M2FatherTrackingGoogleMap';
import { M2IndividualChildAppDashboard } from './M2IndividualChildAppDashboard';
import { useFatherTrackerAccess } from './M2FatherTrackerAccessGate';
import { M2TrackingEcosystemSyncPanel } from '../common/M2TrackingEcosystemSyncPanel';

type StatusFilterKey =
  | 'ALL'
  | 'ONLINE'
  | 'OFFLINE'
  | 'DISCONNECTED'
  | 'AUTHORIZATION_ISSUES'
  | 'REVOKED';

type SortKey = 'heartbeat_desc' | 'heartbeat_asc' | 'name_asc' | 'registered_desc';

const STATUS_FILTER_OPTIONS: { key: StatusFilterKey; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'ONLINE', label: 'Online' },
  { key: 'OFFLINE', label: 'Offline' },
  { key: 'DISCONNECTED', label: 'Disconnected' },
  { key: 'AUTHORIZATION_ISSUES', label: 'Auth Issues' },
  { key: 'REVOKED', label: 'Revoked' },
];

export const M2ChildTrackingApiDashboard: React.FC = () => {
  const [snap, setSnap] = useState<ChildTrackingInfrastructureSnapshot>(() =>
    m2UniversalChildTrackingApiProvider.getSnapshot()
  );

  // Server-backed monitoring cards state
  const [serverCards, setServerCards] = useState<ChildAppMonitoringCardData[] | null>(null);
  const [serverSummary, setServerSummary] = useState<FatherTrackingMonitoringSummary | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Diagnostics & logs (loaded on demand when Diagnostics panel is opened)
  const [diagAlerts, setDiagAlerts] = useState<FatherTrackingSecurityAlert[]>([]);
  const [diagActivityLogs, setDiagActivityLogs] = useState<ChildTrackingApiActivityLog[]>([]);
  const [diagAuditLogs, setDiagAuditLogs] = useState<ChildTrackingSecurityAuditEntry[]>([]);

  const { getAuthHeaders } = useFatherTrackerAccess();

  // Search, filter & sort
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterKey>('ALL');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | 'MANUAL' | 'JSON_IMPORT'>('ALL');
  const [platformFilter, setPlatformFilter] = useState<string>('ALL');
  const [environmentFilter, setEnvironmentFilter] = useState<string>('ALL');
  const [registeredDateFilter, setRegisteredDateFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortKey>('heartbeat_desc');
  const [selectedDashboardAppId, setSelectedDashboardAppId] = useState<string | null>(null);
  const [mapRefreshTick, setMapRefreshTick] = useState(0);

  // ALL SECONDARY DASHBOARD SECTIONS COLLAPSED BY DEFAULT
  const [showApiConfig, setShowApiConfig] = useState(false);
  const [showAdvancedControls, setShowAdvancedControls] = useState(false);
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  // INDEPENDENT PER-CARD EXPANSION STATE (all cards start collapsed)
  const [expandedCardIds, setExpandedCardIds] = useState<Record<string, boolean>>({});

  // Top bar URL export state
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // Per-card busy tracking
  const [busyCard, setBusyCard] = useState<{
    appId: string;
    action: 'disconnect' | 'reconnect' | 'delete';
  } | null>(null);

  // Heartbeat threshold settings
  const [hbIntervalSec, setHbIntervalSec] = useState(
    Math.round((snap.config.heartbeatIntervalMs ?? 30000) / 1000)
  );
  const [offlineThresholdSec, setOfflineThresholdSec] = useState(
    Math.round((snap.config.offlineThresholdMs ?? 90000) / 1000)
  );

  // Register / Edit Child App Modal
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [appName, setAppName] = useState('');
  const [appVersion, setAppVersion] = useState('1.0.0');
  const [appPlatform, setAppPlatform] =
    useState<RegisteredChildAppRecord['platform']>('Android');
  const [appUrl, setAppUrl] = useState('');
  const [appDescription, setAppDescription] = useState('');

  // Permanent Delete Confirmation Modal + Super Admin Vault Unlock if needed
  const [deleteTarget, setDeleteTarget] = useState<ChildAppMonitoringCardData | null>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [vaultPassword, setVaultPassword] = useState('');
  const [needsVaultUnlock, setNeedsVaultUnlock] = useState(false);
  const [ownerAuthTokens, setOwnerAuthTokens] = useState<{
    sessionToken: string;
    csrfToken: string;
  } | null>(() => {
    try {
      if (typeof sessionStorage !== 'undefined') {
        const raw = sessionStorage.getItem('m2_owner_vault_tokens');
        return raw ? JSON.parse(raw) : null;
      }
    } catch {
      // Ignore storage access failures
    }
    return null;
  });

  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const liveOrigin =
    typeof window !== 'undefined' && window.location?.origin ? window.location.origin : undefined;

  const flashNotice = useCallback((ok: boolean, text: string) => {
    setNotice({ ok, text });
    setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 5500);
  }, []);

  const handleOwnerAuthTokensChange = useCallback(
    (tokens: { sessionToken: string; csrfToken: string } | null) => {
      setOwnerAuthTokens(tokens);
      try {
        if (typeof sessionStorage !== 'undefined') {
          if (tokens) {
            sessionStorage.setItem('m2_owner_vault_tokens', JSON.stringify(tokens));
          } else {
            sessionStorage.removeItem('m2_owner_vault_tokens');
          }
        }
      } catch {
        // Ignore storage access failures
      }
    },
    []
  );

  // Subscribe to local provider updates
  useEffect(() => {
    const unsub = m2UniversalChildTrackingApiProvider.subscribe((next) => {
      setSnap(next);
    });
    return unsub;
  }, []);

  // Fetch authoritative monitoring cards & KPIs from Father Tracking API backend
  const refreshDashboard = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/m2-child-tracking/apps', {
        headers: { ...getAuthHeaders() },
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.success && Array.isArray(data.apps)) {
          setServerCards(data.apps);
          setServerSummary(data.summary || null);
          setMapRefreshTick((t) => t + 1);
          return;
        }
      }
    } catch {
      // Fall back cleanly to local provider state if network unavailable
    } finally {
      setIsRefreshing(false);
    }
  }, [getAuthHeaders]);

  const refreshDiagnostics = useCallback(async () => {
    try {
      const res = await fetch('/api/m2-child-tracking/overview');
      if (res.ok) {
        const data = await res.json();
        if (data?.success) {
          setDiagAlerts(Array.isArray(data.securityAlerts) ? data.securityAlerts : []);
          setDiagActivityLogs(Array.isArray(data.activityLogs) ? data.activityLogs : []);
          setDiagAuditLogs(Array.isArray(data.auditLogs) ? data.auditLogs : []);
          return;
        }
      }
    } catch {
      // Fallback to local snapshot
    }
    setDiagAlerts(snap.securityAlerts || []);
    setDiagActivityLogs((snap.activityLogs || []).slice(0, 20));
    setDiagAuditLogs((snap.auditLogs || []).slice(0, 20));
  }, [snap.securityAlerts, snap.activityLogs, snap.auditLogs]);

  useEffect(() => {
    refreshDashboard();
    const interval = setInterval(() => {
      refreshDashboard();
    }, 15000);
    return () => clearInterval(interval);
  }, [refreshDashboard]);

  useEffect(() => {
    if (showDiagnostics) {
      refreshDiagnostics();
    }
  }, [showDiagnostics, refreshDiagnostics]);

  // Compute authoritative card list & KPIs (merging server data or falling back to local provider)
  const localComputed = useMemo(
    () => m2UniversalChildTrackingApiProvider.listChildAppsMonitoringCards(),
    [snap]
  );

  const allCards = useMemo<ChildAppMonitoringCardData[]>(() => {
    if (!serverCards) return localComputed.apps;
    const byId = new Map<string, ChildAppMonitoringCardData>();
    for (const c of serverCards) {
      byId.set(c.identity.appRegistrationId, c);
    }
    return Array.from(byId.values());
  }, [serverCards, localComputed.apps]);

  const summary = useMemo<FatherTrackingMonitoringSummary>(() => {
    if (serverSummary) return serverSummary;
    return localComputed.summary;
  }, [serverSummary, localComputed.summary]);

  // Apply Search, Filter & Sort cleanly on dashboard
  const visibleCards = useMemo(() => {
    let list = [...allCards];
    if (statusFilter !== 'ALL') {
      if (statusFilter === 'AUTHORIZATION_ISSUES') {
        list = list.filter(
          (c) =>
            c.heartbeat.monitorState === 'AUTHORIZATION REQUIRED' ||
            c.heartbeat.monitorState === 'REVOKED' ||
            c.heartbeat.monitorState === 'CONNECTION FAILED' ||
            c.location.locationStatus === 'PERMISSION REVOKED'
        );
      } else {
        list = list.filter((c) => c.heartbeat.monitorState === statusFilter);
      }
    }

    if (sourceFilter !== 'ALL') {
      list = list.filter((c) => (c.identity.registrationSource ?? 'MANUAL') === sourceFilter);
    }

    if (platformFilter !== 'ALL') {
      list = list.filter(
        (c) => c.identity.platform.toLowerCase() === platformFilter.toLowerCase()
      );
    }

    if (environmentFilter !== 'ALL') {
      list = list.filter(
        (c) => (c.identity.environment || 'production').toLowerCase() === environmentFilter.toLowerCase()
      );
    }

    if (registeredDateFilter) {
      const fromMs = Date.parse(registeredDateFilter);
      if (Number.isFinite(fromMs)) {
        list = list.filter((c) => Date.parse(c.identity.registeredAt) >= fromMs);
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (c) =>
          c.identity.appName.toLowerCase().includes(q) ||
          c.identity.appRegistrationId.toLowerCase().includes(q) ||
          c.identity.packageIdentity.toLowerCase().includes(q) ||
          (c.identity.registrationId || '').toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      if (sortBy === 'name_asc') {
        return a.identity.appName.localeCompare(b.identity.appName);
      }
      if (sortBy === 'registered_desc') {
        return Date.parse(b.identity.registeredAt) - Date.parse(a.identity.registeredAt);
      }
      const ha = a.heartbeat.lastHeartbeatAt ? Date.parse(a.heartbeat.lastHeartbeatAt) : 0;
      const hb = b.heartbeat.lastHeartbeatAt ? Date.parse(b.heartbeat.lastHeartbeatAt) : 0;
      return sortBy === 'heartbeat_asc' ? ha - hb : hb - ha;
    });

    return list;
  }, [
    allCards,
    statusFilter,
    sourceFilter,
    platformFilter,
    environmentFilter,
    registeredDateFilter,
    searchQuery,
    sortBy,
  ]);

  const apiDescriptor = useMemo(
    () =>
      m2UniversalChildTrackingApiProvider.getTrackingApiDescriptor(
        visibleCards[0]?.identity.appRegistrationId,
        liveOrigin
      ),
    [visibleCards, liveOrigin, snap.config.activeEndpoint]
  );

  const defaultApiUrl = apiDescriptor.baseUrl;

  const buildTextExport = (card?: ChildAppMonitoringCardData) => {
    const targetName = card?.identity.appName || 'M2 Child App';
    const targetId = card?.identity.appRegistrationId || 'Assigned on Register';
    const endpoint = card?.apiInfo.registeredEndpoint || defaultApiUrl;
    const apiId = card?.apiInfo.apiIdentifier || apiDescriptor.apiIdentifier;
    const contractVer = card?.apiInfo.apiContractVersion || apiDescriptor.apiVersion;
    return [
      'M2 CHILD APP TRACKING API URL',
      '=============================',
      `Tracking API URL: ${endpoint}`,
      `Child App Name: ${targetName}`,
      `Child App ID: ${targetId}`,
      `API Identifier: ${apiId}`,
      `API Version: ${contractVer}`,
    ].join('\n');
  };

  const copyTextWithFallback = async (value: string): Promise<boolean> => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  };

  const handleCopyDefaultUrl = async () => {
    const ok = await copyTextWithFallback(defaultApiUrl);
    if (ok) {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
      flashNotice(true, 'Default M2 Tracking API URL copied.');
    } else {
      flashNotice(false, 'Clipboard unavailable.');
    }
  };

  const handleCopyAsText = async () => {
    const ok = await copyTextWithFallback(buildTextExport());
    if (ok) {
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 1800);
      flashNotice(true, 'Tracking API text summary copied.');
    } else {
      flashNotice(false, 'Clipboard unavailable.');
    }
  };

  const triggerTxtDownload = (filenameBase: string, content: string) => {
    try {
      const slug =
        filenameBase
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || 'm2-child-app';
      const blob = new Blob([`${content}\n`], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slug}-tracking-api-url.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      flashNotice(true, `Downloaded ${slug}-tracking-api-url.txt.`);
    } catch {
      flashNotice(false, 'Failed to download Tracking API text file.');
    }
  };

  const handleToggleCardExpand = useCallback((appId: string) => {
    setExpandedCardIds((prev) => ({
      ...prev,
      [appId]: !prev[appId],
    }));
  }, []);

  // Register or Update Child App
  const openRegisterModal = (card?: ChildAppMonitoringCardData) => {
    if (card) {
      setEditingAppId(card.identity.appRegistrationId);
      setAppName(card.identity.appName);
      setAppVersion(card.identity.appVersion);
      setAppPlatform(card.identity.platform);
      setAppUrl(card.identity.appUrl || '');
      setAppDescription(card.identity.description || '');
    } else {
      setEditingAppId(null);
      setAppName('');
      setAppVersion('1.0.0');
      setAppPlatform('Android');
      setAppUrl('');
      setAppDescription('');
    }
    setShowRegisterModal(true);
  };

  const handleSaveChildApp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = appName.trim();
    if (!cleanName) {
      flashNotice(false, 'Child App Name is required.');
      return;
    }

    if (editingAppId) {
      try {
        const res = await fetch(
          `/api/m2-child-tracking/apps/${encodeURIComponent(editingAppId)}`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              appName: cleanName,
              appVersion: appVersion.trim() || '1.0.0',
              platform: appPlatform,
              appUrl: appUrl.trim(),
              description: appDescription.trim(),
            }),
          }
        );
        const body = await res.json();
        if (!res.ok || !body.success) {
          flashNotice(false, body.error || 'Failed to update Child App.');
          return;
        }
        m2UniversalChildTrackingApiProvider.updateChildAppRegistration(editingAppId, {
          appName: cleanName,
          appVersion: appVersion.trim() || '1.0.0',
          platform: appPlatform,
          appUrl: appUrl.trim(),
          description: appDescription.trim(),
        });
        setShowRegisterModal(false);
        await refreshDashboard();
        flashNotice(true, `Updated Child App ${cleanName} (${editingAppId}).`);
      } catch {
        flashNotice(false, 'Network error while updating Child App.');
      }
      return;
    }

    const slug = cleanName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'childapp';
    try {
      const regRes = await fetch('/api/m2-child-tracking/apps/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appName: cleanName,
          packageIdentity: `com.m2.child.${slug}`,
          appVersion: appVersion.trim() || '1.0.0',
          platform: appPlatform,
          appUrl: appUrl.trim(),
          description: appDescription.trim(),
          trackingEnabled: false,
          autoVerifyIdentity: true,
        }),
      });
      const regBody = await regRes.json();
      if (!regRes.ok || !regBody.success || !regBody.app) {
        flashNotice(false, regBody.error || 'Failed to register Child App.');
        return;
      }

      const registeredId = regBody.app.appRegistrationId;
      await fetch(`/api/m2-child-tracking/apps/${encodeURIComponent(registeredId)}/disconnect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Awaiting Child App connection handshake' }),
      });

      setShowRegisterModal(false);
      await refreshDashboard();
      flashNotice(true, `Registered Child App "${cleanName}" (${registeredId}).`);
    } catch {
      flashNotice(false, 'Network error while registering Child App.');
    }
  };

  // Independent Card Action 1: Disconnect
  const handleDisconnectCard = async (card: ChildAppMonitoringCardData) => {
    const appId = card.identity.appRegistrationId;
    setBusyCard({ appId, action: 'disconnect' });
    try {
      const res = await fetch(`/api/m2-child-tracking/apps/${encodeURIComponent(appId)}/disconnect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Disconnected by M2 Father Super Admin' }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        flashNotice(false, data.error || `Failed to disconnect ${card.identity.appName}.`);
      } else {
        m2UniversalChildTrackingApiProvider.disconnectChildApp(
          appId,
          'Disconnected by M2 Father Super Admin'
        );
        await refreshDashboard();
        flashNotice(true, `Disconnected "${card.identity.appName}". Registration & history preserved.`);
      }
    } catch {
      flashNotice(false, 'Unable to reach M2 Father API to disconnect.');
    } finally {
      setBusyCard(null);
    }
  };

  // Independent Card Action 2: Reconnect
  const handleReconnectCard = async (card: ChildAppMonitoringCardData) => {
    const appId = card.identity.appRegistrationId;
    setBusyCard({ appId, action: 'reconnect' });
    try {
      const res = await fetch(`/api/m2-child-tracking/apps/${encodeURIComponent(appId)}/reconnect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpointUrl: card.apiInfo.registeredEndpoint,
          apiIdentifier: card.apiInfo.apiIdentifier,
          apiVersion: card.apiInfo.apiContractVersion,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        flashNotice(false, data.error || `Reconnect handshake failed for ${card.identity.appName}.`);
      } else {
        await refreshDashboard();
        flashNotice(
          true,
          `Reconnected "${card.identity.appName}" cleanly. Location tracking remains INACTIVE until authorized.`
        );
      }
    } catch {
      flashNotice(false, 'Network failure during reconnect handshake.');
    } finally {
      setBusyCard(null);
    }
  };

  // Independent Card Action 3: Confirm & Delete Connection Permanently
  const handleConfirmDeleteConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteTarget) return;

    const appId = deleteTarget.identity.appRegistrationId;
    setBusyCard({ appId, action: 'delete' });

    try {
      let activeTokens = ownerAuthTokens;

      if (needsVaultUnlock && vaultPassword.trim()) {
        const unlockRes = await fetch('/api/repository/github/owner/unlock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: vaultPassword }),
        });
        const unlockData = await unlockRes.json();
        if (!unlockRes.ok || !unlockData.success) {
          flashNotice(false, unlockData.error || 'Owner Vault authentication failed.');
          setBusyCard(null);
          return;
        }
        activeTokens = {
          sessionToken: unlockData.sessionToken,
          csrfToken: unlockData.csrfToken,
        };
        setOwnerAuthTokens(activeTokens);
        try {
          if (typeof sessionStorage !== 'undefined') {
            sessionStorage.setItem('m2_owner_vault_tokens', JSON.stringify(activeTokens));
          }
        } catch {
          // Ignore
        }
      }

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (activeTokens) {
        headers['x-m2-vault-session'] = activeTokens.sessionToken;
        headers['x-m2-csrf-token'] = activeTokens.csrfToken;
      }

      const res = await fetch(
        `/api/m2-child-tracking/apps/${encodeURIComponent(appId)}/connection`,
        {
          method: 'DELETE',
          headers,
          body: JSON.stringify({
            reason: deleteReason.trim() || 'Permanent deletion confirmed by M2 Super Admin',
          }),
        }
      );

      const data = await res.json();
      if (res.status === 401 && data?.requiresUnlock) {
        setNeedsVaultUnlock(true);
        setBusyCard(null);
        flashNotice(false, 'Super Admin Vault authentication required to permanently delete connections.');
        return;
      }

      if (!res.ok || !data.success) {
        flashNotice(false, data.error || 'Failed to permanently delete connection.');
        setBusyCard(null);
        return;
      }

      m2UniversalChildTrackingApiProvider.deleteChildAppConnectionPermanently(
        appId,
        'mm.yongcoder@gmail.com',
        deleteReason.trim() || 'Permanent deletion confirmed by M2 Super Admin'
      );

      setExpandedCardIds((prev) => {
        const next = { ...prev };
        delete next[appId];
        return next;
      });
      setDeleteTarget(null);
      setDeleteReason('');
      setVaultPassword('');
      setNeedsVaultUnlock(false);
      await refreshDashboard();
      flashNotice(true, `Deleted connection for "${deleteTarget.identity.appName}" (${appId}). Audit log preserved.`);
    } catch {
      flashNotice(false, 'Network error while deleting connection.');
    } finally {
      setBusyCard(null);
    }
  };

  // Save Heartbeat Interval & Offline Threshold
  const handleSaveHeartbeatThresholds = async (e: React.FormEvent) => {
    e.preventDefault();
    const intervalMs = Math.max(5, Math.min(300, Number(hbIntervalSec) || 30)) * 1000;
    const thresholdMs = Math.max(15, Math.min(600, Number(offlineThresholdSec) || 90)) * 1000;

    if (ownerAuthTokens) {
      try {
        await fetch('/api/m2-child-tracking/config', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-m2-vault-session': ownerAuthTokens.sessionToken,
            'x-m2-csrf-token': ownerAuthTokens.csrfToken,
          },
          body: JSON.stringify({ heartbeatIntervalMs: intervalMs, offlineThresholdMs: thresholdMs }),
        });
      } catch {
        // Non-blocking
      }
    }

    m2UniversalChildTrackingApiProvider.updateApiConfig({
      heartbeatIntervalMs: intervalMs,
      offlineThresholdMs: thresholdMs,
    });
    setShowAdvancedControls(false);
    await refreshDashboard();
    flashNotice(true, `Updated heartbeat interval (${intervalMs / 1000}s) & offline threshold (${thresholdMs / 1000}s).`);
  };

  // Guardian consent & OS location authorization for a specific Child App
  const handleAuthorizeTrackingForApp = async (
    appId: string,
    payload: {
      guardianName: string;
      guardianEmail: string;
      guardianConsentGranted: boolean;
      locationPermissionGranted: boolean;
    }
  ): Promise<boolean> => {
    try {
      const res = await fetch(
        `/api/m2-child-tracking/apps/${encodeURIComponent(appId)}/authorize-tracking`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        flashNotice(false, data.error || 'Guardian authorization or location permission rejected.');
        return false;
      }
      await refreshDashboard();
      flashNotice(true, `Guardian & location permission updated for ${appId}.`);
      return true;
    } catch {
      flashNotice(false, 'Network error updating tracking authorization.');
      return false;
    }
  };

  const handleStopTrackingForApp = async (appId: string): Promise<void> => {
    try {
      const res = await fetch(`/api/m2-child-tracking/apps/${encodeURIComponent(appId)}/stop-tracking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Stopped by Super Admin from Father Tracking Dashboard' }),
      });
      if (res.ok) {
        await refreshDashboard();
        flashNotice(true, 'Active satellite tracking paused cleanly.');
      }
    } catch {
      flashNotice(false, 'Failed to stop tracking.');
    }
  };

  if (selectedDashboardAppId) {
    const initialCard =
      allCards.find((c) => c.identity.appRegistrationId === selectedDashboardAppId) || null;
    return (
      <div className="w-full xl:max-w-[1440px] xl:mx-auto min-w-0">
        <M2IndividualChildAppDashboard
          appId={selectedDashboardAppId}
          initialCard={initialCard}
          onBack={() => setSelectedDashboardAppId(null)}
        />
      </div>
    );
  }

  return (
    <div
      id="m2-child-tracking-api-section"
      className="w-full xl:max-w-[1440px] xl:mx-auto min-w-0 space-y-3"
    >
      {notice && (
        <div
          className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
            notice.ok
              ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-200'
              : 'border-rose-500/40 bg-rose-950/50 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {notice.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span className="truncate">{notice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-slate-400 hover:text-slate-200 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <M2TrackingEcosystemSyncPanel activeModule="CHILD_TRACKER" compact />

      {/* COMPACT M2 FATHER TRACKING AUTHORITY HEADER & TOOLBAR */}
      <section className="rounded-xl border border-cyan-500/45 bg-slate-900/90 p-3.5 space-y-3">
        {/* Top Row: Title + Primary Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-700/80 pb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
              <h1 className="text-sm sm:text-base font-semibold text-slate-100 truncate">
                M2 Father Tracking Authority
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 truncate">
              Centralized Child App monitoring and consent-gated satellite telemetry
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={refreshDashboard}
              disabled={isRefreshing}
              className="px-3 py-1.5 rounded-lg border border-cyan-500/50 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => openRegisterModal()}
              className="px-3.5 py-1.5 rounded-lg border border-cyan-200/80 bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Child App</span>
            </button>
          </div>
        </div>

        {/* 9 Master Tracking KPI Summary Cards + Dual Registration Breakdown */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2 text-xs">
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-slate-600/80">
              <div className="text-[10px] text-slate-400 truncate">Total Registered</div>
              <div className="text-base font-semibold font-mono tabular-nums text-slate-100">
                {summary.totalRegisteredChildApps}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-emerald-500/45">
              <div className="text-[10px] text-slate-400 truncate">Online Apps</div>
              <div className="text-base font-semibold font-mono tabular-nums text-emerald-300">
                {summary.onlineApps}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-amber-500/45">
              <div className="text-[10px] text-slate-400 truncate">Offline Apps</div>
              <div className="text-base font-semibold font-mono tabular-nums text-amber-300">
                {summary.offlineApps}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-emerald-500/40">
              <div className="text-[10px] text-slate-400 truncate">Healthy Apps</div>
              <div className="text-base font-semibold font-mono tabular-nums text-emerald-200">
                {summary.healthyApps ??
                  allCards.filter(
                    (c) =>
                      c.identity.status === 'ACTIVE' &&
                      (c.heartbeat.heartbeatHealth === 'HEALTHY' ||
                        c.heartbeat.monitorState === 'ONLINE')
                  ).length}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-rose-500/45">
              <div className="text-[10px] text-slate-400 truncate">Unhealthy Apps</div>
              <div className="text-base font-semibold font-mono tabular-nums text-rose-300">
                {summary.unhealthyApps ??
                  allCards.filter(
                    (c) =>
                      c.identity.status === 'REVOKED' ||
                      c.heartbeat.heartbeatHealth === 'DEGRADED' ||
                      c.heartbeat.monitorState === 'CONNECTION FAILED'
                  ).length}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-sky-500/45">
              <div className="text-[10px] text-slate-400 truncate">Awaiting Pairing</div>
              <div className="text-base font-semibold font-mono tabular-nums text-sky-300">
                {summary.awaitingPairingApps ??
                  allCards.filter(
                    (c) =>
                      c.apiConnector?.status === 'AWAITING_PAIRING' ||
                      (c.identity.connectionStatus === 'PENDING' && c.identity.status === 'ACTIVE')
                  ).length}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-amber-400/45">
              <div className="text-[10px] text-slate-400 truncate">Awaiting Deploy</div>
              <div className="text-base font-semibold font-mono tabular-nums text-amber-200">
                {summary.awaitingDeploymentApps ??
                  allCards.filter((c) => Boolean(c.identity.deploymentConfigPending)).length}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-cyan-500/45">
              <div className="text-[10px] text-slate-400 truncate">Location Avail.</div>
              <div className="text-base font-semibold font-mono tabular-nums text-cyan-300">
                {summary.locationAvailableApps ??
                  allCards.filter(
                    (c) =>
                      c.location.latitude !== null &&
                      c.location.longitude !== null &&
                      c.location.locationStatus !== 'PERMISSION REVOKED'
                  ).length}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-rose-400/45">
              <div className="text-[10px] text-slate-400 truncate">Loc. Denied</div>
              <div className="text-base font-semibold font-mono tabular-nums text-rose-200">
                {summary.locationPermissionDeniedApps ??
                  allCards.filter(
                    (c) =>
                      c.location.locationStatus === 'PERMISSION REVOKED' ||
                      c.location.osLocationPermission === 'denied' ||
                      c.location.osLocationPermission === 'revoked'
                  ).length}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-xs">
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/65 border border-slate-600/85">
              <div className="text-[10px] text-slate-400 truncate">Manual</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-cyan-200">
                {summary.manualRegistrations ??
                  allCards.filter((c) => (c.identity.registrationSource ?? 'MANUAL') === 'MANUAL').length}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/65 border border-slate-600/85">
              <div className="text-[10px] text-slate-400 truncate">JSON Import</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-indigo-300">
                {summary.jsonRegistrations ??
                  allCards.filter((c) => c.identity.registrationSource === 'JSON_IMPORT').length}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/65 border border-slate-600/85">
              <div className="text-[10px] text-slate-400 truncate">Active Apps</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-emerald-300">
                {summary.activeApps ??
                  allCards.filter((c) => c.identity.status === 'ACTIVE').length}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/65 border border-slate-600/85">
              <div className="text-[10px] text-slate-400 truncate">Inactive Apps</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-slate-300">
                {summary.inactiveApps ??
                  allCards.filter((c) => c.identity.status !== 'ACTIVE').length}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/65 border border-slate-600/85">
              <div className="text-[10px] text-slate-400 truncate">Connected Apps</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-emerald-300">
                {summary.connectedApps ??
                  allCards.filter((c) => c.identity.connectionStatus === 'CONNECTED').length}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/65 border border-slate-600/85">
              <div className="text-[10px] text-slate-400 truncate">Satellite Ready</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-sky-300">
                {summary.satelliteConfiguredApps ??
                  allCards.filter((c) => c.satellite?.status === 'CONFIGURED').length}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/65 border border-slate-600/85">
              <div className="text-[10px] text-slate-400 truncate">API Connectors</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-cyan-300">
                {summary.connectorActiveApps ??
                  allCards.filter(
                    (c) =>
                      c.apiConnector &&
                      c.apiConnector.status !== 'REVOKED'
                  ).length}
              </div>
            </div>
          </div>
        </div>

        {/* Search, Filter & Sort Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="relative flex-1 min-w-0 lg:max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Child App or M2 ID..."
              className="w-full rounded-lg border border-slate-800 bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1 overflow-x-auto max-w-full no-scrollbar">
              {STATUS_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setStatusFilter(opt.key)}
                  className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    statusFilter === opt.key
                      ? 'bg-cyan-600 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by Registration Source"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as 'ALL' | 'MANUAL' | 'JSON_IMPORT')}
              className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
            >
              <option value="ALL">All Sources</option>
              <option value="MANUAL">Manual Only</option>
              <option value="JSON_IMPORT">JSON Import</option>
            </select>

            <select
              aria-label="Filter by Platform"
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
            >
              <option value="ALL">All Platforms</option>
              <option value="Android">Android</option>
              <option value="iOS">iOS</option>
              <option value="Web">Web</option>
              <option value="PWA">PWA</option>
              <option value="Windows">Windows</option>
              <option value="Linux">Linux</option>
              <option value="macOS">macOS</option>
              <option value="Multi-Target">Multi-Target</option>
            </select>

            <select
              aria-label="Filter by Environment"
              value={environmentFilter}
              onChange={(e) => setEnvironmentFilter(e.target.value)}
              className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
            >
              <option value="ALL">All Envs</option>
              <option value="production">Production</option>
              <option value="staging">Staging</option>
              <option value="development">Development</option>
            </select>

            <input
              type="date"
              aria-label="Filter by Registration Date From"
              value={registeredDateFilter}
              onChange={(e) => setRegisteredDateFilter(e.target.value)}
              className="rounded-lg border border-slate-800 bg-slate-950 px-2 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
            />

            <select
              aria-label="Sort Child Apps"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
            >
              <option value="heartbeat_desc">Last Seen (Newest)</option>
              <option value="heartbeat_asc">Last Seen (Oldest)</option>
              <option value="name_asc">Name (A–Z)</option>
              <option value="registered_desc">Registration Date</option>
            </select>
          </div>
        </div>

        {/* COLLAPSED-BY-DEFAULT SECONDARY SECTION TOGGLES */}
        <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-expanded={showApiConfig}
            onClick={() => setShowApiConfig((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              showApiConfig
                ? 'border-cyan-500/45 bg-cyan-950/50 text-cyan-200'
                : 'border-slate-800 bg-slate-950/80 hover:bg-slate-800 text-slate-300'
            }`}
          >
            {showApiConfig ? (
              <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
            )}
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span>API Configuration & Export</span>
          </button>

          <button
            type="button"
            aria-expanded={showAdvancedControls}
            onClick={() => setShowAdvancedControls((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              showAdvancedControls
                ? 'border-cyan-500/45 bg-cyan-950/50 text-cyan-200'
                : 'border-slate-800 bg-slate-950/80 hover:bg-slate-800 text-slate-300'
            }`}
          >
            {showAdvancedControls ? (
              <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
            )}
            <Settings2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Advanced Controls</span>
          </button>

          <button
            type="button"
            aria-expanded={showDiagnostics}
            onClick={() => setShowDiagnostics((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              showDiagnostics
                ? 'border-cyan-500/45 bg-cyan-950/50 text-cyan-200'
                : 'border-slate-800 bg-slate-950/80 hover:bg-slate-800 text-slate-300'
            }`}
          >
            {showDiagnostics ? (
              <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
            )}
            <Terminal className="w-3.5 h-3.5 text-cyan-400" />
            <span>Connection Diagnostics & Security Logs</span>
          </button>
        </div>

        {/* EXPANDABLE SECONDARY PANEL 1: API CONFIGURATION & EXPORT (Collapsed by default) */}
        {showApiConfig && (
          <div
            data-testid="secondary-api-config-panel"
            className="rounded-lg bg-slate-950/85 p-3 space-y-2.5 text-xs"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="text-[11px] text-slate-400">
                  Father Tracking API URL · Contract {apiDescriptor.apiVersion} ·{' '}
                  {apiDescriptor.environmentLabel}
                </div>
                <div className="font-mono text-xs text-cyan-300 truncate select-all mt-0.5">
                  {defaultApiUrl}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyDefaultUrl}
                  className="px-2.5 py-1 rounded border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-200 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedUrl ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedUrl ? 'Copied URL' : 'Copy URL'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyAsText}
                  className="px-2.5 py-1 rounded border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedText ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <FileText className="w-3 h-3 text-cyan-400" />
                  )}
                  <span>{copiedText ? 'Copied Text' : 'Copy Text'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerTxtDownload('m2-master-father-tracking', buildTextExport())}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3 text-cyan-400" />
                  <span>Download .txt</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EXPANDABLE SECONDARY PANEL 2: ADVANCED CONTROLS / THRESHOLDS (Collapsed by default) */}
        {showAdvancedControls && (
          <form
            data-testid="secondary-advanced-controls-panel"
            onSubmit={handleSaveHeartbeatThresholds}
            className="rounded-lg bg-slate-950/85 p-3 flex flex-wrap items-end gap-3 text-xs"
          >
            <div>
              <label className="text-slate-400 block mb-1">Heartbeat Interval (s)</label>
              <input
                type="number"
                min={5}
                max={300}
                value={hbIntervalSec}
                onChange={(e) => setHbIntervalSec(Number(e.target.value))}
                className="w-28 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono tabular-nums text-slate-100"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Offline Threshold (s)</label>
              <input
                type="number"
                min={15}
                max={600}
                value={offlineThresholdSec}
                onChange={(e) => setOfflineThresholdSec(Number(e.target.value))}
                className="w-28 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono tabular-nums text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-semibold cursor-pointer"
            >
              Apply Thresholds
            </button>
            <span className="text-[11px] text-slate-400">
              Apps with no heartbeat within the offline threshold mark OFFLINE automatically.
            </span>
          </form>
        )}

        {/* EXPANDABLE SECONDARY PANEL 3: CONNECTION DIAGNOSTICS & SECURITY LOGS (Collapsed by default) */}
        {showDiagnostics && (
          <div
            data-testid="secondary-diagnostics-logs-panel"
            className="rounded-lg bg-slate-950/85 p-3 space-y-2.5 text-[11px]"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-semibold text-slate-200">
                Connection Diagnostics, Security Alerts & Audit Logs
              </span>
              <span className="font-mono text-slate-400">
                Alerts: {diagAlerts.length} · Events: {diagAuditLogs.length} · API Logs:{' '}
                {diagActivityLogs.length}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 max-h-52 overflow-y-auto custom-scrollbar">
              <div className="space-y-1.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Recent Audit Events
                </div>
                {diagAuditLogs.length === 0 ? (
                  <div className="text-slate-500 font-mono">No recent audit events recorded.</div>
                ) : (
                  diagAuditLogs.slice(0, 8).map((evt) => (
                    <div
                      key={evt.id}
                      className="rounded bg-slate-900/65 px-2.5 py-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                        <span className="text-cyan-300 font-semibold truncate">{evt.eventType}</span>
                        <span className="text-slate-500 shrink-0">
                          {evt.timestamp.replace('T', ' ').slice(0, 19)}
                        </span>
                      </div>
                      <div className="text-slate-300 truncate">{evt.details}</div>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Recent API Activity & Security Alerts
                </div>
                {diagAlerts.slice(0, 4).map((al) => (
                  <div
                    key={al.id}
                    className="rounded border border-rose-500/30 bg-rose-950/30 px-2.5 py-1.5"
                  >
                    <div className="font-mono text-[10px] text-rose-300 font-semibold">
                      {al.severity} · {al.category}
                    </div>
                    <div className="text-slate-200 truncate">{al.message}</div>
                  </div>
                ))}
                {diagActivityLogs.length === 0 && diagAlerts.length === 0 ? (
                  <div className="text-slate-500 font-mono">No API activity recorded yet.</div>
                ) : (
                  diagActivityLogs.slice(0, 6).map((log) => (
                    <div
                      key={log.id}
                      className="rounded bg-slate-900/65 px-2.5 py-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                        <span className="text-slate-200 truncate">
                          {log.method} {log.endpoint}
                        </span>
                        <span className="text-emerald-400 shrink-0">{log.statusCode}</span>
                      </div>
                      <div className="text-slate-400 truncate">{log.summary}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* CENTRAL GOOGLE MAPS GEOLOCATION VIEW */}
      <M2FatherTrackingGoogleMap
        onOpenAppDashboard={(id) => setSelectedDashboardAppId(id)}
        refreshSignal={mapRefreshTick}
      />

      {/* UNIFIED DUAL APP REGISTRATION CONSOLE (MANUAL + JSON IMPORT) */}
      <M2DualAppRegistrationConsole
        onRegistered={refreshDashboard}
        onNotify={flashNotice}
        ownerAuthTokens={ownerAuthTokens}
        onOwnerAuthTokensChange={handleOwnerAuthTokensChange}
      />

      {/* NORMALIZED RESPONSIVE CHILD APP MONITORING CARDS GRID (items-start prevents sibling stretch) */}
      {visibleCards.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 px-6 py-10 text-center space-y-2.5">
          <Activity className="w-7 h-7 text-slate-500 mx-auto" />
          <div className="text-sm font-semibold text-slate-200">
            No Child Apps Match Current View
          </div>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {allCards.length === 0
              ? 'No Child Apps are currently registered with M2 Master Father Tracking Authority.'
              : 'Adjust your search query or connection status filter to view registered Child Apps.'}
          </p>
          <div>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('ALL');
                if (allCards.length === 0) openRegisterModal();
              }}
              className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-semibold cursor-pointer"
            >
              {allCards.length === 0 ? 'Register First Child App' : 'Clear Filters'}
            </button>
          </div>
        </div>
      ) : (
        <div
          data-testid="child-app-cards-grid"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 items-start"
        >
          {visibleCards.map((card) => (
            <div key={card.identity.appRegistrationId} className="space-y-1">
              <M2ChildAppMonitoringCard
                card={card}
                isExpanded={Boolean(expandedCardIds[card.identity.appRegistrationId])}
                onToggleExpand={handleToggleCardExpand}
                busyAction={
                  busyCard?.appId === card.identity.appRegistrationId ? busyCard.action : null
                }
                onCopyApiAddress={async (target) => {
                  const ok = await copyTextWithFallback(target.apiInfo.registeredEndpoint);
                  flashNotice(
                    ok,
                    ok
                      ? `Copied API address for ${target.identity.appName}.`
                      : 'Clipboard permission unavailable.'
                  );
                }}
                onDownloadApiText={(target) =>
                  triggerTxtDownload(target.identity.appName, buildTextExport(target))
                }
                onDisconnect={handleDisconnectCard}
                onReconnect={handleReconnectCard}
                onRequestDelete={(target) => {
                  setDeleteTarget(target);
                  setDeleteReason('');
                  setNeedsVaultUnlock(false);
                  setVaultPassword('');
                }}
                onEditApp={(target) => openRegisterModal(target)}
                onAuthorizeTracking={handleAuthorizeTrackingForApp}
                onStopTracking={handleStopTrackingForApp}
              />
              <button
                type="button"
                onClick={() => setSelectedDashboardAppId(card.identity.appRegistrationId)}
                className="w-full rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-[11px] font-semibold text-cyan-300 hover:border-cyan-500/40 hover:bg-slate-900 transition-colors cursor-pointer"
              >
                Open Individual App Dashboard →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* REGISTER / UPDATE CHILD APP MODAL */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  {editingAppId
                    ? `Update Child App (${editingAppId})`
                    : 'Register New M2 Child App'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowRegisterModal(false)}
                className="text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveChildApp} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Child App Name</label>
                  <input
                    type="text"
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    placeholder="e.g. M2 Schools"
                    required
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">App Version</label>
                  <input
                    type="text"
                    value={appVersion}
                    onChange={(e) => setAppVersion(e.target.value)}
                    placeholder="1.0.0"
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">App Platform</label>
                  <select
                    value={appPlatform}
                    onChange={(e) =>
                      setAppPlatform(e.target.value as RegisteredChildAppRecord['platform'])
                    }
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-cyan-500 focus:outline-none"
                  >
                    <option value="Android">Android</option>
                    <option value="iOS">iOS</option>
                    <option value="PWA">PWA</option>
                    <option value="Web">Web</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Child App URL</label>
                  <input
                    type="text"
                    value={appUrl}
                    onChange={(e) => setAppUrl(e.target.value)}
                    placeholder="https://child-app.example"
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-slate-400 block mb-1">Description</label>
                  <input
                    type="text"
                    value={appDescription}
                    onChange={(e) => setAppDescription(e.target.value)}
                    placeholder="Optional Child App description"
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-semibold cursor-pointer"
                >
                  {editingAppId ? 'Update Child App' : 'Register Child App'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PERMANENT DELETE CONNECTION CONFIRMATION DIALOG */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-connection-title"
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-rose-500/40 bg-slate-900 p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-rose-300">
                <Trash2 className="w-5 h-5 shrink-0" />
                <h2 id="delete-connection-title" className="text-sm font-semibold text-slate-100">
                  Permanently Delete Child App Connection
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs space-y-1">
              <div className="font-semibold text-slate-100">{deleteTarget.identity.appName}</div>
              <div className="font-mono text-cyan-300">
                {deleteTarget.identity.appRegistrationId}
              </div>
            </div>

            <ul className="text-[11px] text-slate-300 space-y-1 list-disc list-inside leading-relaxed">
              <li>Revokes all active tracking credentials & invalidates session tokens immediately.</li>
              <li>Stops telemetry ingestion & clears cached/queued location telemetry.</li>
              <li>Removes active Child App registration; fresh registration required to reconnect.</li>
              <li>Preserves immutable security audit logs and leaves external Child App databases untouched.</li>
            </ul>

            <form onSubmit={handleConfirmDeleteConnection} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Audit Reason (optional)</label>
                <input
                  type="text"
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  placeholder="Decommissioned or security removal reason"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-rose-500 focus:outline-none"
                />
              </div>

              {needsVaultUnlock && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 p-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-amber-200 font-medium">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Super Admin Vault Password Required</span>
                  </div>
                  <input
                    type="password"
                    value={vaultPassword}
                    onChange={(e) => setVaultPassword(e.target.value)}
                    placeholder="Enter M2 Owner Vault password"
                    required
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyCard?.action === 'delete'}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer"
                >
                  {busyCard?.action === 'delete'
                    ? 'Deleting Connection...'
                    : 'Confirm Permanent Delete'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
