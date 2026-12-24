// src/components/ccp/M2ChildAppDetailDashboard.tsx
// CMD-M2-CCP-001 — Individual Child Application Control Panel Dashboard (Sections A–G)
// Strictly isolated per-app state, Obsidian Gold aesthetic, zero secret exposure,
// custom confirmation modals (no window.alert/confirm), responsive layout.

import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Archive,
  ArrowLeft,
  CheckCircle2,
  Download,
  KeyRound,
  Lock,
  Pause,
  Play,
  Power,
  Radio,
  RefreshCw,
  RotateCcw,
  Save,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Terminal,
  Trash2,
  Upload,
  Wifi,
  Wrench,
  X,
} from 'lucide-react';
import {
  CcpAppDashboardData,
  CcpCapabilityFlags,
  CcpLifecycleAction,
  CcpSecurityAction,
  CcpTrackingAction,
  OwnerVaultTokens,
} from './ccpTypes';

export type CcpDetailSectionId =
  | 'overview'
  | 'connection'
  | 'management'
  | 'updates'
  | 'backups'
  | 'security'
  | 'diagnostics';

interface M2ChildAppDetailDashboardProps {
  appRegistrationId: string;
  expectedPackageIdentity: string;
  tokens: OwnerVaultTokens | null;
  onRequireUnlock: () => void;
  onRequirePasswordChange?: () => void;
  onBack: () => void;
  onDataMutated?: () => void;
}

interface PendingConfirmAction {
  title: string;
  description: string;
  confirmLabel: string;
  tone: 'amber' | 'rose' | 'emerald';
  onConfirm: () => Promise<void>;
}

const SECTION_TABS: Array<{
  id: CcpDetailSectionId;
  code: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', code: 'A', label: 'Overview', icon: Server },
  { id: 'connection', code: 'B', label: 'Connection', icon: Wifi },
  { id: 'management', code: 'C', label: 'Management', icon: Sliders },
  { id: 'updates', code: 'D', label: 'Updates', icon: Upload },
  { id: 'backups', code: 'E', label: 'Backups', icon: Archive },
  { id: 'security', code: 'F', label: 'Security', icon: Lock },
  { id: 'diagnostics', code: 'G', label: 'Diagnostics', icon: Terminal },
];

function formatTimestamp(ts: string | null | undefined, emptyLabel = 'No telemetry recorded yet'): string {
  if (!ts) return emptyLabel;
  const parsed = Date.parse(ts);
  if (Number.isNaN(parsed)) return ts;
  return new Date(parsed).toLocaleString();
}

function getHealthIndicator(health: string): { dotClass: string; textClass: string; label: string } {
  switch (health) {
    case 'HEALTHY':
      return { dotClass: 'bg-emerald-400', textClass: 'text-emerald-300', label: 'Healthy' };
    case 'DEGRADED':
      return { dotClass: 'bg-amber-400', textClass: 'text-amber-300', label: 'Degraded' };
    case 'OFFLINE':
      return { dotClass: 'bg-slate-400', textClass: 'text-slate-300', label: 'Offline' };
    case 'REVOKED':
      return { dotClass: 'bg-rose-500', textClass: 'text-rose-300', label: 'Revoked' };
    default:
      return { dotClass: 'bg-amber-500/60', textClass: 'text-amber-200/80', label: health || 'Unknown' };
  }
}

export const M2ChildAppDetailDashboard: React.FC<M2ChildAppDetailDashboardProps> = ({
  appRegistrationId,
  expectedPackageIdentity,
  tokens,
  onRequireUnlock,
  onRequirePasswordChange,
  onBack,
  onDataMutated,
}) => {
  const [activeSection, setActiveSection] = useState<CcpDetailSectionId>('overview');
  const [dashboard, setDashboard] = useState<CcpAppDashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  // Section C isolated edit state
  const [capFlags, setCapFlags] = useState<CcpCapabilityFlags>({
    managementEnabled: true,
    remoteConfigEnabled: true,
    autoUpdateEnabled: false,
    backupScheduleEnabled: true,
    diagnosticsEnabled: true,
    maintenanceMode: false,
  });
  const [syncIntervalSec, setSyncIntervalSec] = useState<number>(30);
  const [samplingRatePct, setSamplingRatePct] = useState<number>(100);
  const [logLevel, setLogLevel] = useState<string>('INFO');
  const [releaseChannel, setReleaseChannel] = useState<'STABLE' | 'BETA' | 'LTS'>('STABLE');
  const [maxRetryCount, setMaxRetryCount] = useState<number>(3);
  const [customLabel, setCustomLabel] = useState<string>('');

  // Section D isolated update staging state
  const [targetVersionInput, setTargetVersionInput] = useState<string>('');
  const [updateNotes, setUpdateNotes] = useState<string>('');

  // Section E backup label input
  const [backupLabel, setBackupLabel] = useState<string>('');

  // Custom modal confirmation state (never window.confirm)
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmAction | null>(null);

  const flashNotice = useCallback((ok: boolean, text: string) => {
    setNotice({ ok, text });
    setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 5500);
  }, []);

  const buildHeaders = useCallback(
    (includeJson = false): Record<string, string> => {
      const headers: Record<string, string> = {};
      if (includeJson) headers['Content-Type'] = 'application/json';
      if (tokens?.sessionToken) headers['x-m2-vault-session'] = tokens.sessionToken;
      if (tokens?.csrfToken) headers['x-m2-csrf-token'] = tokens.csrfToken;
      return headers;
    },
    [tokens]
  );

  const syncFormStateFromDashboard = useCallback((data: CcpAppDashboardData) => {
    setCapFlags({ ...data.management.capabilityFlags });
    const cfg = data.management.permittedConfig || {};
    setSyncIntervalSec(Number(cfg.syncIntervalSeconds ?? 30));
    setSamplingRatePct(Number(cfg.telemetrySamplingRatePct ?? 100));
    setLogLevel(String(cfg.logLevel ?? 'INFO'));
    setReleaseChannel((data.updates.releaseChannel || 'STABLE') as 'STABLE' | 'BETA' | 'LTS');
    setMaxRetryCount(Number(cfg.maxRetryCount ?? 3));
    setCustomLabel(String(cfg.customLabel ?? ''));
    setTargetVersionInput(data.updates.availableVersion || data.updates.currentVersion);
  }, []);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const url = `/api/m2-ccp/children/${encodeURIComponent(
        appRegistrationId
      )}/dashboard?packageIdentity=${encodeURIComponent(expectedPackageIdentity)}`;
      const res = await fetch(url, {
        credentials: 'include',
        headers: buildHeaders(false),
      });
      const data = await res.json();

      if (res.status === 401 || data?.requiresUnlock) {
        onRequireUnlock();
        return;
      }
      if (res.status === 403 && data?.requiresPasswordChange) {
        onRequirePasswordChange?.();
        return;
      }

      if (!res.ok || !data?.success || !data?.dashboard) {
        setErrorMsg(data?.error || 'Unable to load Child App control panel.');
        setDashboard(null);
        return;
      }

      setDashboard(data.dashboard);
      syncFormStateFromDashboard(data.dashboard);
    } catch {
      setErrorMsg('Network error loading Child App dashboard.');
    } finally {
      setLoading(false);
    }
  }, [appRegistrationId, expectedPackageIdentity, buildHeaders, onRequireUnlock, syncFormStateFromDashboard]);

  // Reset isolated app state cleanly whenever switching to another app
  useEffect(() => {
    setDashboard(null);
    setActiveSection('overview');
    setNotice(null);
    setPendingConfirm(null);
    setBackupLabel('');
    setUpdateNotes('');
    fetchDashboard();
  }, [appRegistrationId, expectedPackageIdentity, fetchDashboard]);

  // Section C: Save Configuration
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dashboard) return;
    setBusyAction('config');
    try {
      const res = await fetch(
        `/api/m2-ccp/children/${encodeURIComponent(dashboard.overview.appRegistrationId)}/config`,
        {
          method: 'POST',
          credentials: 'include',
          headers: buildHeaders(true),
          body: JSON.stringify({
            packageIdentity: dashboard.overview.packageIdentity,
            capabilityFlags: capFlags,
            releaseChannel,
            permittedConfig: {
              syncIntervalSeconds: syncIntervalSec,
              telemetrySamplingRatePct: samplingRatePct,
              logLevel,
              releaseChannel,
              maxRetryCount,
              customLabel: customLabel.trim(),
            },
          }),
        }
      );
      const data = await res.json();
      if (res.status === 401 || data?.requiresUnlock) {
        onRequireUnlock();
        return;
      }
      if (res.status === 403 && data?.requiresPasswordChange) {
        onRequirePasswordChange?.();
        return;
      }
      if (!res.ok || !data?.success) {
        flashNotice(false, data?.error || 'Failed to save configuration.');
        return;
      }
      if (data.dashboard) {
        setDashboard(data.dashboard);
        syncFormStateFromDashboard(data.dashboard);
      } else if (data.management) {
        const nextDash: CcpAppDashboardData = {
          ...dashboard,
          management: data.management,
          updates: { ...dashboard.updates, releaseChannel },
        };
        setDashboard(nextDash);
        syncFormStateFromDashboard(nextDash);
      }
      onDataMutated?.();
      flashNotice(true, `Configuration saved for ${dashboard.overview.appName}.`);
    } catch {
      flashNotice(false, 'Network error saving configuration.');
    } finally {
      setBusyAction(null);
    }
  };

  // Section D: Check / Apply / Rollback Updates
  const executeUpdateAction = async (
    action: 'CHECK' | 'APPLY' | 'ROLLBACK',
    confirm = false
  ) => {
    if (!dashboard) return;
    setBusyAction(`update:${action}`);
    try {
      const res = await fetch(
        `/api/m2-ccp/children/${encodeURIComponent(dashboard.overview.appRegistrationId)}/updates`,
        {
          method: 'POST',
          credentials: 'include',
          headers: buildHeaders(true),
          body: JSON.stringify({
            packageIdentity: dashboard.overview.packageIdentity,
            action,
            targetVersion: targetVersionInput.trim() || undefined,
            notes: updateNotes.trim() || undefined,
            confirm,
          }),
        }
      );
      const data = await res.json();
      if (res.status === 401 || data?.requiresUnlock) {
        onRequireUnlock();
        return;
      }
      if (res.status === 403 && data?.requiresPasswordChange) {
        onRequirePasswordChange?.();
        return;
      }
      if (!res.ok || !data?.success) {
        flashNotice(false, data?.error || `Update action ${action} failed.`);
        return;
      }
      if (data.dashboard) {
        setDashboard(data.dashboard);
        syncFormStateFromDashboard(data.dashboard);
      } else if (data.updates) {
        const nextDash: CcpAppDashboardData = {
          ...dashboard,
          overview: { ...dashboard.overview, installedVersion: data.updates.currentVersion },
          updates: data.updates,
        };
        setDashboard(nextDash);
        syncFormStateFromDashboard(nextDash);
      }
      setUpdateNotes('');
      onDataMutated?.();
      flashNotice(true, data.message || `Update action ${action} completed.`);
    } catch {
      flashNotice(false, 'Network error executing update lifecycle action.');
    } finally {
      setBusyAction(null);
    }
  };

  // Section E: Create / Restore / Export Backups
  const handleCreateBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dashboard) return;
    setBusyAction('backup:create');
    try {
      const res = await fetch(
        `/api/m2-ccp/children/${encodeURIComponent(dashboard.overview.appRegistrationId)}/backups/create`,
        {
          method: 'POST',
          credentials: 'include',
          headers: buildHeaders(true),
          body: JSON.stringify({
            packageIdentity: dashboard.overview.packageIdentity,
            label: backupLabel.trim() || undefined,
          }),
        }
      );
      const data = await res.json();
      if (res.status === 401 || data?.requiresUnlock) {
        onRequireUnlock();
        return;
      }
      if (res.status === 403 && data?.requiresPasswordChange) {
        onRequirePasswordChange?.();
        return;
      }
      if (!res.ok || !data?.success) {
        flashNotice(false, data?.error || 'Failed to create app backup.');
        return;
      }
      if (data.dashboard) {
        setDashboard(data.dashboard);
      } else if (data.backups) {
        setDashboard({ ...dashboard, backups: data.backups });
      }
      setBackupLabel('');
      onDataMutated?.();
      flashNotice(
        true,
        `Verified SHA-256 backup ${data.backup?.backupId || ''} created (secrets excluded).`
      );
    } catch {
      flashNotice(false, 'Network error creating backup.');
    } finally {
      setBusyAction(null);
    }
  };

  const executeRestoreBackup = async (backupId: string) => {
    if (!dashboard) return;
    setBusyAction(`backup:restore:${backupId}`);
    try {
      const res = await fetch(
        `/api/m2-ccp/children/${encodeURIComponent(
          dashboard.overview.appRegistrationId
        )}/backups/${encodeURIComponent(backupId)}/restore`,
        {
          method: 'POST',
          credentials: 'include',
          headers: buildHeaders(true),
          body: JSON.stringify({
            packageIdentity: dashboard.overview.packageIdentity,
            confirm: true,
          }),
        }
      );
      const data = await res.json();
      if (res.status === 401 || data?.requiresUnlock) {
        onRequireUnlock();
        return;
      }
      if (res.status === 403 && data?.requiresPasswordChange) {
        onRequirePasswordChange?.();
        return;
      }
      if (!res.ok || !data?.success) {
        flashNotice(false, data?.error || 'Backup restore failed integrity verification.');
        return;
      }
      if (data.dashboard) {
        setDashboard(data.dashboard);
        syncFormStateFromDashboard(data.dashboard);
      }
      onDataMutated?.();
      flashNotice(true, `Restored backup ${backupId} after SHA-256 verification.`);
    } catch {
      flashNotice(false, 'Network error restoring backup.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleExportBackup = async (backupId: string) => {
    if (!dashboard) return;
    setBusyAction(`backup:export:${backupId}`);
    try {
      const url = `/api/m2-ccp/children/${encodeURIComponent(
        dashboard.overview.appRegistrationId
      )}/backups/${encodeURIComponent(backupId)}/export?packageIdentity=${encodeURIComponent(
        dashboard.overview.packageIdentity
      )}`;
      const res = await fetch(url, {
        credentials: 'include',
        headers: buildHeaders(false),
      });
      const data = await res.json();
      if (res.status === 401 || data?.requiresUnlock) {
        onRequireUnlock();
        return;
      }
      if (res.status === 403 && data?.requiresPasswordChange) {
        onRequirePasswordChange?.();
        return;
      }
      if (!res.ok || !data?.success || !data?.exportBundle) {
        flashNotice(false, data?.error || 'Failed to export sanitized backup.');
        return;
      }
      const blob = new Blob([JSON.stringify(data.exportBundle, null, 2)], {
        type: 'application/json',
      });
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = `${dashboard.overview.appRegistrationId}-${backupId}-sanitized.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objectUrl);
      flashNotice(true, `Sanitized backup JSON exported (${backupId}, zero secrets).`);
    } catch {
      flashNotice(false, 'Network error exporting backup.');
    } finally {
      setBusyAction(null);
    }
  };

  // Full App Lifecycle Actions (Activate, Pause, Restart, Build, Reinstall, Archive, Restore, Deploy to Tracker, Uninstall)
  const executeLifecycleAction = async (action: CcpLifecycleAction, confirm = false) => {
    if (!dashboard) return;
    setBusyAction(`lifecycle:${action}`);
    try {
      const res = await fetch(
        `/api/m2-ccp/children/${encodeURIComponent(dashboard.overview.appRegistrationId)}/lifecycle`,
        {
          method: 'POST',
          credentials: 'include',
          headers: buildHeaders(true),
          body: JSON.stringify({
            packageIdentity: dashboard.overview.packageIdentity,
            action,
            confirm,
          }),
        }
      );
      const data = await res.json();
      if (res.status === 401 || data?.requiresUnlock) {
        onRequireUnlock();
        return;
      }
      if (res.status === 403 && data?.requiresPasswordChange) {
        onRequirePasswordChange?.();
        return;
      }
      if (!res.ok || !data?.success) {
        flashNotice(false, data?.error || `Lifecycle action ${action} failed.`);
        return;
      }
      if (data.dashboard) {
        setDashboard(data.dashboard);
        syncFormStateFromDashboard(data.dashboard);
      }
      onDataMutated?.();
      flashNotice(true, data.message || `Lifecycle action ${action} completed.`);
    } catch {
      flashNotice(false, 'Network error executing lifecycle control action.');
    } finally {
      setBusyAction(null);
    }
  };

  // Section A/B: Verify real app endpoint reachability & latency
  const handleVerifyConnection = async () => {
    if (!dashboard) return;
    setBusyAction('verify:connection');
    try {
      const res = await fetch(
        `/api/m2-ccp/children/${encodeURIComponent(dashboard.overview.appRegistrationId)}/verify-connection`,
        {
          method: 'POST',
          credentials: 'include',
          headers: buildHeaders(true),
          body: JSON.stringify({ packageIdentity: dashboard.overview.packageIdentity }),
        }
      );
      const data = await res.json();
      if (res.status === 401 || data?.requiresUnlock) {
        onRequireUnlock();
        return;
      }
      if (!res.ok || !data?.success) {
        flashNotice(false, data?.error || 'Connection verification failed.');
        return;
      }
      if (data.dashboard) {
        setDashboard(data.dashboard);
      }
      onDataMutated?.();
      flashNotice(true, `${data.message} (${data.latencyMs ?? 0} ms)`);
    } catch {
      flashNotice(false, 'Network error verifying application connection.');
    } finally {
      setBusyAction(null);
    }
  };

  // Section B: Interactive Connection & Child Tracking Controls
  const executeTrackingControl = async (action: CcpTrackingAction) => {
    if (!dashboard) return;
    setBusyAction(`tracking:${action}`);
    try {
      const res = await fetch(
        `/api/m2-ccp/children/${encodeURIComponent(
          dashboard.overview.appRegistrationId
        )}/tracking-control`,
        {
          method: 'POST',
          credentials: 'include',
          headers: buildHeaders(true),
          body: JSON.stringify({
            packageIdentity: dashboard.overview.packageIdentity,
            action,
          }),
        }
      );
      const data = await res.json();
      if (res.status === 401 || data?.requiresUnlock) {
        onRequireUnlock();
        return;
      }
      if (res.status === 403 && data?.requiresPasswordChange) {
        onRequirePasswordChange?.();
        return;
      }
      if (!res.ok || !data?.success) {
        flashNotice(false, data?.error || `Tracking action ${action} failed.`);
        return;
      }
      if (data.dashboard) {
        setDashboard(data.dashboard);
        syncFormStateFromDashboard(data.dashboard);
      }
      onDataMutated?.();
      flashNotice(true, data.message || `Tracking action ${action} completed.`);
    } catch {
      flashNotice(false, 'Network error executing tracking control.');
    } finally {
      setBusyAction(null);
    }
  };

  // Section F: Interactive Security & Credential Controls (Zero raw secrets)
  const executeSecurityControl = async (action: CcpSecurityAction, confirm = false) => {
    if (!dashboard) return;
    setBusyAction(`security:${action}`);
    try {
      const res = await fetch(
        `/api/m2-ccp/children/${encodeURIComponent(
          dashboard.overview.appRegistrationId
        )}/security-control`,
        {
          method: 'POST',
          credentials: 'include',
          headers: buildHeaders(true),
          body: JSON.stringify({
            packageIdentity: dashboard.overview.packageIdentity,
            action,
            confirm,
          }),
        }
      );
      const data = await res.json();
      if (res.status === 401 || data?.requiresUnlock) {
        onRequireUnlock();
        return;
      }
      if (res.status === 403 && data?.requiresPasswordChange) {
        onRequirePasswordChange?.();
        return;
      }
      if (!res.ok || !data?.success) {
        flashNotice(false, data?.error || `Security action ${action} failed.`);
        return;
      }
      if (data.dashboard) {
        setDashboard(data.dashboard);
        syncFormStateFromDashboard(data.dashboard);
      }
      onDataMutated?.();
      flashNotice(true, data.message || `Security action ${action} completed.`);
    } catch {
      flashNotice(false, 'Network error executing security control.');
    } finally {
      setBusyAction(null);
    }
  };

  // Section G: Run Diagnostics
  const handleRunDiagnostics = async () => {
    if (!dashboard) return;
    setBusyAction('diagnostics:run');
    try {
      const res = await fetch(
        `/api/m2-ccp/children/${encodeURIComponent(
          dashboard.overview.appRegistrationId
        )}/diagnostics/run`,
        {
          method: 'POST',
          credentials: 'include',
          headers: buildHeaders(true),
          body: JSON.stringify({
            packageIdentity: dashboard.overview.packageIdentity,
          }),
        }
      );
      const data = await res.json();
      if (res.status === 401 || data?.requiresUnlock) {
        onRequireUnlock();
        return;
      }
      if (res.status === 403 && data?.requiresPasswordChange) {
        onRequirePasswordChange?.();
        return;
      }
      if (!res.ok || !data?.success) {
        flashNotice(false, data?.error || 'Diagnostics run failed.');
        return;
      }
      if (data.dashboard) {
        setDashboard(data.dashboard);
      } else if (data.diagnostics) {
        setDashboard({ ...dashboard, diagnostics: data.diagnostics });
      }
      flashNotice(
        true,
        `Diagnostic run ${data.run?.runId || ''} finished: ${
          data.run?.overallStatus || 'Completed'
        }`
      );
    } catch {
      flashNotice(false, 'Network error running diagnostics.');
    } finally {
      setBusyAction(null);
    }
  };

  if (loading && !dashboard) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-mono text-amber-300 hover:text-amber-200 mb-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Child Control Panel
        </button>
        <div className="rounded-xl border border-amber-500/25 bg-[#110c06] p-8 text-center text-sm font-mono text-amber-200/75">
          Loading isolated control panel for {appRegistrationId}...
        </div>
      </div>
    );
  }

  if (errorMsg || !dashboard) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-mono text-amber-300 hover:text-amber-200 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Child Control Panel
        </button>
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/20 p-6 space-y-3">
          <p className="text-sm font-semibold text-rose-200">
            Child Application Verification Failed
          </p>
          <p className="text-xs font-mono text-rose-300/80">
            {errorMsg || 'Child application dashboard unavailable.'}
          </p>
          <button
            type="button"
            onClick={fetchDashboard}
            className="px-3.5 py-2 rounded-lg bg-[#181108] border border-amber-500/35 text-xs font-mono text-amber-200 hover:border-amber-400 cursor-pointer"
          >
            Retry Verification
          </button>
        </div>
      </div>
    );
  }

  const healthMeta = getHealthIndicator(dashboard.overview.appHealth);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5 text-amber-50">
      {/* Breadcrumb & Back Control */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-mono">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/30 bg-[#110c06] hover:bg-[#1a1208] text-amber-200 hover:text-amber-100 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Child Control Panel</span>
          </button>
          <span className="text-amber-500/50">/</span>
          <span className="text-amber-100 font-semibold">{dashboard.overview.appName}</span>
          <span className="text-amber-300/60 hidden sm:inline">
            ({dashboard.overview.appRegistrationId})
          </span>
        </div>

        <button
          type="button"
          onClick={fetchDashboard}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/30 bg-[#110c06] hover:bg-[#1a1208] text-xs font-mono text-amber-200 transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh App State</span>
        </button>
      </div>

      {/* Inline Feedback Banner */}
      {notice && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border text-xs font-mono ${
            notice.ok
              ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
              : 'border-rose-500/40 bg-rose-950/30 text-rose-200'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-amber-200/70 hover:text-white cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Individual Child App Header Summary */}
      <div className="rounded-xl border border-amber-500/30 bg-[#110c06] p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-amber-50">
                {dashboard.overview.appName}
              </h2>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono">
                <span className={`h-2 w-2 rounded-full ${healthMeta.dotClass}`} />
                <span className={healthMeta.textClass}>{healthMeta.label}</span>
              </span>
              {dashboard.overview.sourceType === 'MANUAL_WORKSPACE' && (
                <span className="text-xs font-mono text-amber-200 border-l border-amber-500/30 pl-2.5">
                  Manual Workspace
                </span>
              )}
              {dashboard.management.lifecycleState && (
                <span className="text-xs font-mono text-emerald-300 border-l border-amber-500/30 pl-2.5">
                  State: {dashboard.management.lifecycleState}
                </span>
              )}
              {dashboard.overview.isProtectedCore && (
                <span className="text-xs font-mono text-amber-300 border-l border-amber-500/30 pl-2.5">
                  Protected Core
                </span>
              )}
              {dashboard.management.capabilityFlags.maintenanceMode && (
                <span className="text-xs font-mono text-amber-300 border-l border-amber-500/30 pl-2.5">
                  Maintenance Mode Active
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-amber-200/70">
              <span>ID: {dashboard.overview.appRegistrationId}</span>
              <span>Package: {dashboard.overview.packageIdentity}</span>
              <span>Platform: {dashboard.overview.platform}</span>
              {dashboard.overview.appType && <span>Type: {dashboard.overview.appType}</span>}
              <span>Env: {dashboard.overview.environment}</span>
              <span className="tabular-nums">v{dashboard.overview.installedVersion}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono shrink-0">
            <div className="rounded-lg bg-[#0a0704] border border-amber-500/20 px-3 py-2">
              <span className="block text-[10px] uppercase tracking-wider text-amber-300/60">
                Connection
              </span>
              <span className="font-semibold text-amber-100">
                {dashboard.connection.monitorState}
              </span>
            </div>
            <div className="rounded-lg bg-[#0a0704] border border-amber-500/20 px-3 py-2">
              <span className="block text-[10px] uppercase tracking-wider text-amber-300/60">
                Credential
              </span>
              <span className="font-semibold text-amber-100">
                {dashboard.security.credentialStatus}
              </span>
            </div>
            <div className="rounded-lg bg-[#0a0704] border border-amber-500/20 px-3 py-2">
              <span className="block text-[10px] uppercase tracking-wider text-amber-300/60">
                Backups
              </span>
              <span className="font-semibold text-amber-100 tabular-nums">
                {dashboard.backups.totalBackups}
              </span>
            </div>
            <div className="rounded-lg bg-[#0a0704] border border-amber-500/20 px-3 py-2">
              <span className="block text-[10px] uppercase tracking-wider text-amber-300/60">
                Latency
              </span>
              <span className="font-semibold text-amber-100 tabular-nums">
                {dashboard.connection.measuredLatencyMs !== null
                  ? `${dashboard.connection.measuredLatencyMs} ms`
                  : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sections A–G Navigation Strip */}
      <nav
        aria-label="Child App Control Sections"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-amber-500/20"
      >
        {SECTION_TABS.map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              data-testid={`ccp-tab-${sec.id}`}
              onClick={() => setActiveSection(sec.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-t-lg text-xs font-mono whitespace-nowrap transition-colors cursor-pointer border-b-2 ${
                isActive
                  ? 'border-amber-400 bg-[#181108] text-amber-200 font-bold'
                  : 'border-transparent text-amber-200/65 hover:text-amber-100 hover:bg-[#140e06]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>
                {sec.code}. {sec.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* SECTION A: Application Overview */}
      {activeSection === 'overview' && (
        <section
          aria-label="Section A Application Overview"
          className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-amber-500/15 pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300">
              Section A — Application Overview & Verified Identity
            </h3>
            <span className="text-xs font-mono text-emerald-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              {dashboard.overview.identityVerified ? 'Identity Verified' : 'Unverified'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Application Name</span>
              <p className="text-amber-50 font-semibold">{dashboard.overview.appName}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">App Registration ID</span>
              <p className="text-amber-200">{dashboard.overview.appRegistrationId}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Package Identity</span>
              <p className="text-amber-200">{dashboard.overview.packageIdentity}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Platform & Environment</span>
              <p className="text-amber-50">
                {dashboard.overview.platform} / {dashboard.overview.environment}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Installed Version</span>
              <p className="text-amber-50 tabular-nums">{dashboard.overview.installedVersion}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Registration Status</span>
              <p className="text-amber-50">{dashboard.overview.registrationStatus}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Registered Timestamp</span>
              <p className="text-amber-100">{formatTimestamp(dashboard.overview.registeredAt)}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Family Isolation Scope</span>
              <p className="text-amber-100">{dashboard.overview.familyScopeId}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Origin &amp; App Type</span>
              <p className="text-amber-100">
                {dashboard.overview.sourceType === 'MANUAL_WORKSPACE'
                  ? 'Manual Development Workspace'
                  : 'Registered Child App'}{' '}
                {dashboard.overview.appType ? `· ${dashboard.overview.appType}` : ''}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">
                Lifecycle &amp; Build Status
              </span>
              <p className="text-amber-100">
                {dashboard.management.lifecycleState || dashboard.management.lifecycleStatus} · Build{' '}
                {dashboard.overview.buildStatus || 'READY'}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Target Application URL</span>
              <p className="text-amber-100 truncate">
                {dashboard.overview.appUrl || 'Not configured'}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Category &amp; API Endpoint</span>
              <p className="text-amber-100 truncate">
                {dashboard.profile?.category || 'M2 Child App'} ·{' '}
                {dashboard.profile?.apiEndpoint || dashboard.connection.apiEndpointStatus.endpoint}
              </p>
            </div>
          </div>

          {dashboard.securityGovernance?.emergencyLocked && (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/45 bg-rose-950/35 px-4 py-2.5 text-xs font-mono text-rose-200 flex items-center justify-between gap-2"
            >
              <span>
                EMERGENCY ACCESS LOCK ACTIVE — Mutating lifecycle actions are blocked until Super Admin unlocks this application.
              </span>
              <span className="font-bold shrink-0">
                Isolation: {dashboard.securityGovernance.isolationLevel}
              </span>
            </div>
          )}

          {/* Full App Control Panel Lifecycle Actions */}
          <div
            data-testid="ccp-lifecycle-controls"
            className="border-t border-amber-500/15 pt-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-mono uppercase tracking-wider text-amber-300 font-bold">
                Full App Control Panel — Lifecycle &amp; Runtime Actions
              </h4>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  onClick={handleVerifyConnection}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-[11px] font-mono text-amber-200 cursor-pointer disabled:opacity-50"
                >
                  <Wifi className="w-3 h-3" />
                  <span>Verify Connection</span>
                </button>
                {dashboard.overview.isProtectedCore && (
                  <span className="text-[11px] font-mono text-amber-300 inline-flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Protected Core (Archive/Uninstall blocked)
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => executeLifecycleAction('START')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/45 hover:bg-emerald-500/30 text-emerald-200 cursor-pointer disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Start</span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => executeLifecycleAction('STOP')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer disabled:opacity-50"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Stop</span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => executeLifecycleAction('ENABLE')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/35 bg-[#0f1712] hover:bg-[#142018] text-emerald-200 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Enable</span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => executeLifecycleAction('DISABLE')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer disabled:opacity-50"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Disable</span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() =>
                  executeLifecycleAction(
                    dashboard.management.capabilityFlags.maintenanceMode
                      ? 'EXIT_MAINTENANCE'
                      : 'ENTER_MAINTENANCE'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/25 text-amber-100 cursor-pointer disabled:opacity-50"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>
                  {dashboard.management.capabilityFlags.maintenanceMode
                    ? 'Exit Maintenance'
                    : 'Enter Maintenance'}
                </span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => executeLifecycleAction('ACTIVATE')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/45 hover:bg-emerald-500/30 text-emerald-200 cursor-pointer disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Activate</span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => executeLifecycleAction('PAUSE')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer disabled:opacity-50"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => executeLifecycleAction('RESTART')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Restart</span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => executeLifecycleAction('BUILD')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer disabled:opacity-50"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Build &amp; Verify</span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => executeLifecycleAction('DEPLOY_TO_TRACKER')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] font-bold cursor-pointer disabled:opacity-50"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Deploy to Tracker</span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() =>
                  setPendingConfirm({
                    title: `Reinstall ${dashboard.overview.appName}`,
                    description: `Create a verified pre-reinstall backup snapshot and cleanly reinstall "${dashboard.overview.appName}" (${dashboard.overview.appRegistrationId}).`,
                    confirmLabel: 'Backup & Reinstall',
                    tone: 'amber',
                    onConfirm: async () => executeLifecycleAction('REINSTALL', true),
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reinstall</span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => executeLifecycleAction('RESTORE')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/35 bg-[#0f1712] hover:bg-[#142018] text-emerald-200 cursor-pointer disabled:opacity-50"
              >
                <Power className="w-3.5 h-3.5" />
                <span>Restore</span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction) || Boolean(dashboard.overview.isProtectedCore)}
                onClick={() =>
                  setPendingConfirm({
                    title: `Archive ${dashboard.overview.appName}`,
                    description: `Archive "${dashboard.overview.appName}" cleanly? Backups and security audit history will remain preserved.`,
                    confirmLabel: 'Archive App',
                    tone: 'amber',
                    onConfirm: async () => executeLifecycleAction('ARCHIVE', true),
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/30 bg-[#140e06] hover:bg-[#1e1509] text-amber-200/90 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>Archive</span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction) || Boolean(dashboard.overview.isProtectedCore)}
                onClick={() =>
                  setPendingConfirm({
                    title: `Uninstall ${dashboard.overview.appName}`,
                    description: `Mandatory SHA-256 pre-uninstall backup will be created automatically before disconnecting and uninstalling "${dashboard.overview.appName}".`,
                    confirmLabel: 'Backup & Uninstall',
                    tone: 'rose',
                    onConfirm: async () => executeLifecycleAction('UNINSTALL', true),
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/40 bg-rose-950/30 hover:bg-rose-900/40 text-rose-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Uninstall</span>
              </button>
            </div>
          </div>

          <div className="border-t border-amber-500/15 pt-4 space-y-2 text-xs">
            <span className="text-[10px] font-mono uppercase text-amber-300/60 block">
              Description & Identity Checksum (SHA-256)
            </span>
            <p className="text-amber-100/90">
              {dashboard.overview.description || 'Registered M2 Child Application'}
            </p>
            <p className="font-mono text-[11px] text-amber-300/70 break-all">
              Checksum: {dashboard.overview.identityChecksumSha256}
            </p>
          </div>
        </section>
      )}

      {/* SECTION B: Connection Information */}
      {activeSection === 'connection' && (
        <section
          aria-label="Section B Connection Information"
          className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300">
              Section B — Connection &amp; Child Tracking Controls
            </h3>
            <span className="text-[11px] font-mono text-amber-200/80">
              Tracking Telemetry:{' '}
              <strong
                className={
                  dashboard.connection.trackingEnabled ? 'text-emerald-300' : 'text-amber-300'
                }
              >
                {dashboard.connection.trackingEnabled ? 'ACTIVE' : 'PAUSED / STANDBY'}
              </strong>
            </span>
          </div>

          {/* Interactive Tracking & Connection Controls */}
          <div
            data-testid="ccp-tracking-controls"
            className="flex flex-wrap items-center gap-2 text-xs font-mono"
          >
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => executeTrackingControl('CONNECT')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-900/40 text-emerald-200 cursor-pointer disabled:opacity-50"
            >
              <Wifi className="w-3.5 h-3.5" />
              <span>Connect</span>
            </button>
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => executeTrackingControl('RECONNECT')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reconnect Handshake</span>
            </button>
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => executeTrackingControl('ENABLE_TRACKING')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] font-bold cursor-pointer disabled:opacity-50"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Enable Tracking</span>
            </button>
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => executeTrackingControl('STOP_TRACKING')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer disabled:opacity-50"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Stop Tracking</span>
            </button>
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => executeTrackingControl('PING_HEARTBEAT')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer disabled:opacity-50"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Ping Heartbeat</span>
            </button>
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => executeTrackingControl('DISCONNECT')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/40 bg-rose-950/30 hover:bg-rose-900/40 text-rose-200 cursor-pointer disabled:opacity-50"
            >
              <Power className="w-3.5 h-3.5" />
              <span>Disconnect</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Connection Status</span>
              <p className="text-amber-50 font-semibold">{dashboard.connection.connectionStatus}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Monitor State</span>
              <p className="text-amber-50">{dashboard.connection.monitorState}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Heartbeat Health</span>
              <p className="text-amber-50">{dashboard.connection.heartbeatHealth}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Last Heartbeat</span>
              <p className="text-amber-100">
                {formatTimestamp(dashboard.connection.lastHeartbeatAt)}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Last Online</span>
              <p className="text-amber-100">
                {formatTimestamp(dashboard.connection.lastOnlineAt)}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Last Handshake / Sync</span>
              <p className="text-amber-100">
                {formatTimestamp(
                  dashboard.connection.lastSyncedAt || dashboard.connection.lastHandshakeAt,
                  'No sync recorded yet'
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-amber-500/15 pt-4 text-xs font-mono">
            <div className="rounded-lg bg-[#0a0704] border border-amber-500/20 p-4 space-y-2">
              <h4 className="text-amber-300 font-semibold uppercase text-[11px]">
                API Endpoint Status
              </h4>
              <p className="text-amber-100 break-all">
                Endpoint: {dashboard.connection.apiEndpointStatus.endpoint}
              </p>
              <p className="text-amber-200/80">
                Protocol: {dashboard.connection.apiEndpointStatus.protocol} · HTTPS:{' '}
                {dashboard.connection.apiEndpointStatus.httpsEnforced ? 'Enforced' : 'Not Enforced'}{' '}
                · Reachable: {dashboard.connection.apiEndpointStatus.reachable ? 'Yes' : 'No'}
              </p>
            </div>

            <div className="rounded-lg bg-[#0a0704] border border-amber-500/20 p-4 space-y-2">
              <h4 className="text-amber-300 font-semibold uppercase text-[11px]">
                Synchronization Counters
              </h4>
              <p className="text-amber-100 tabular-nums">
                Total Requests: {dashboard.connection.syncStatus.totalRequests} · Successful Syncs:{' '}
                {dashboard.connection.syncStatus.successfulSyncs} · Rejected:{' '}
                {dashboard.connection.syncStatus.rejectedRequests}
              </p>
              <p className="text-amber-200/80">
                Last API Call:{' '}
                {formatTimestamp(dashboard.connection.syncStatus.lastApiCallAt, 'No calls yet')}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* SECTION C: Application Management */}
      {activeSection === 'management' && (
        <section
          aria-label="Section C Application Management"
          className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300">
              Section C — Lifecycle, Capability Toggles & Permitted Configuration
            </h3>
            <span className="text-[11px] font-mono text-amber-200/70">
              Last updated {formatTimestamp(dashboard.management.updatedAt)} by{' '}
              {dashboard.management.updatedBy}
            </span>
          </div>

          <form onSubmit={handleSaveConfig} className="space-y-6">
            {/* Capability Flags */}
            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-amber-200 mb-3">
                Feature & Capability Controls
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {(
                  [
                    ['managementEnabled', 'CCP Management Active'],
                    ['remoteConfigEnabled', 'Permitted Remote Config'],
                    ['autoUpdateEnabled', 'Auto-Stage Minor Updates'],
                    ['backupScheduleEnabled', 'Backup Snapshots Enabled'],
                    ['diagnosticsEnabled', 'Diagnostics Probes Enabled'],
                    ['maintenanceMode', 'Maintenance Mode Flag'],
                  ] as Array<[keyof CcpCapabilityFlags, string]>
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center justify-between gap-3 rounded-lg border border-amber-500/20 bg-[#0a0704] px-3.5 py-2.5 cursor-pointer hover:border-amber-400/45"
                  >
                    <span className="font-mono text-amber-100">{label}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(capFlags[key])}
                      onChange={(e) =>
                        setCapFlags((prev) => ({ ...prev, [key]: e.target.checked }))
                      }
                      className="h-4 w-4 accent-amber-400 cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Permitted Config Inputs */}
            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-amber-200 mb-3">
                Permitted Configuration Settings
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
                <label className="space-y-1.5 block">
                  <span className="text-amber-300/70 block">Sync Interval (5–3600 sec)</span>
                  <input
                    type="number"
                    min={5}
                    max={3600}
                    value={syncIntervalSec}
                    onChange={(e) => setSyncIntervalSec(Number(e.target.value))}
                    className="w-full rounded-lg border border-amber-500/30 bg-[#0a0704] px-3 py-2 text-amber-50 tabular-nums focus:outline-none focus:border-amber-400"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-amber-300/70 block">Telemetry Sampling (1–100%)</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={samplingRatePct}
                    onChange={(e) => setSamplingRatePct(Number(e.target.value))}
                    className="w-full rounded-lg border border-amber-500/30 bg-[#0a0704] px-3 py-2 text-amber-50 tabular-nums focus:outline-none focus:border-amber-400"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-amber-300/70 block">Log Level</span>
                  <select
                    value={logLevel}
                    onChange={(e) => setLogLevel(e.target.value)}
                    className="w-full rounded-lg border border-amber-500/30 bg-[#0a0704] px-3 py-2 text-amber-50 focus:outline-none focus:border-amber-400"
                  >
                    <option value="ERROR">ERROR</option>
                    <option value="WARN">WARN</option>
                    <option value="INFO">INFO</option>
                    <option value="DEBUG">DEBUG</option>
                  </select>
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-amber-300/70 block">Release Channel</span>
                  <select
                    value={releaseChannel}
                    onChange={(e) =>
                      setReleaseChannel(e.target.value as 'STABLE' | 'BETA' | 'LTS')
                    }
                    className="w-full rounded-lg border border-amber-500/30 bg-[#0a0704] px-3 py-2 text-amber-50 focus:outline-none focus:border-amber-400"
                  >
                    <option value="STABLE">STABLE</option>
                    <option value="LTS">LTS</option>
                    <option value="BETA">BETA</option>
                  </select>
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-amber-300/70 block">Max Retry Count (0–10)</span>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={maxRetryCount}
                    onChange={(e) => setMaxRetryCount(Number(e.target.value))}
                    className="w-full rounded-lg border border-amber-500/30 bg-[#0a0704] px-3 py-2 text-amber-50 tabular-nums focus:outline-none focus:border-amber-400"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-amber-300/70 block">Operator Label (max 64 chars)</span>
                  <input
                    type="text"
                    maxLength={64}
                    value={customLabel}
                    onChange={(e) => setCustomLabel(e.target.value)}
                    placeholder="e.g. Campus North Cluster"
                    className="w-full rounded-lg border border-amber-500/30 bg-[#0a0704] px-3 py-2 text-amber-50 focus:outline-none focus:border-amber-400"
                  />
                </label>
              </div>
            </div>

            {/* Authorized Scopes (Read-Only) */}
            <div className="border-t border-amber-500/15 pt-4 text-xs font-mono">
              <span className="text-amber-300/70 block mb-1.5">
                Authorized Permission Scopes ({dashboard.management.authorizedScopes.length})
              </span>
              <p className="text-amber-100">
                {dashboard.management.authorizedScopes.length > 0
                  ? dashboard.management.authorizedScopes.join(' · ')
                  : 'None assigned'}
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={busyAction === 'config'}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] text-xs font-mono font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{busyAction === 'config' ? 'Saving...' : 'Save Configuration'}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* SECTION D: Update Management */}
      {activeSection === 'updates' && (
        <section
          aria-label="Section D Update Management"
          className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300">
              Section D — Application Updates, Staging & Safe Rollback
            </h3>
            <span className="text-xs font-mono text-amber-100 tabular-nums">
              Current: v{dashboard.updates.currentVersion} · Available: v
              {dashboard.updates.availableVersion} · Channel: {dashboard.updates.releaseChannel}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <label className="space-y-1.5 block">
              <span className="text-amber-300/70 block">Target Version (SemVer)</span>
              <input
                type="text"
                value={targetVersionInput}
                onChange={(e) => setTargetVersionInput(e.target.value)}
                placeholder="e.g. 1.0.2"
                className="w-full rounded-lg border border-amber-500/30 bg-[#0a0704] px-3 py-2 text-amber-50 tabular-nums focus:outline-none focus:border-amber-400"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-amber-300/70 block">Release Notes / Audit Reason</span>
              <input
                type="text"
                value={updateNotes}
                onChange={(e) => setUpdateNotes(e.target.value)}
                placeholder="Optional release note"
                className="w-full rounded-lg border border-amber-500/30 bg-[#0a0704] px-3 py-2 text-amber-50 focus:outline-none focus:border-amber-400"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => executeUpdateAction('CHECK', false)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-xs font-mono text-amber-200 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Check / Stage Version</span>
            </button>

            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() =>
                setPendingConfirm({
                  title: `Apply Upgrade to ${dashboard.overview.appName}`,
                  description: `Upgrade ${dashboard.overview.appName} (${dashboard.overview.appRegistrationId}) from v${dashboard.updates.currentVersion} to v${
                    targetVersionInput.trim() || dashboard.updates.availableVersion
                  }. Current version will be retained as rollback target.`,
                  confirmLabel: 'Confirm Apply Upgrade',
                  tone: 'amber',
                  onConfirm: async () => executeUpdateAction('APPLY', true),
                })
              }
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Apply Upgrade</span>
            </button>

            <button
              type="button"
              disabled={Boolean(busyAction) || !dashboard.updates.rollbackAvailable}
              onClick={() =>
                setPendingConfirm({
                  title: `Rollback ${dashboard.overview.appName}`,
                  description: `Rollback ${dashboard.overview.appName} from v${dashboard.updates.currentVersion} back to v${dashboard.updates.previousVersion}.`,
                  confirmLabel: 'Confirm Safe Rollback',
                  tone: 'rose',
                  onConfirm: async () => executeUpdateAction('ROLLBACK', true),
                })
              }
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-rose-500/40 bg-rose-950/30 hover:bg-rose-900/40 text-xs font-mono text-rose-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>
                Rollback
                {dashboard.updates.previousVersion
                  ? ` to v${dashboard.updates.previousVersion}`
                  : ''}
              </span>
            </button>
          </div>

          <div className="border-t border-amber-500/15 pt-4 space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-amber-300/70">
              Upgrade History ({dashboard.updates.updateHistory.length})
            </h4>
            {dashboard.updates.updateHistory.length === 0 ? (
              <p className="text-xs font-mono text-amber-200/60">
                No upgrade operations recorded yet for this Child App.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-amber-500/20 text-amber-300/70">
                      <th className="py-2 pr-3">Action</th>
                      <th className="py-2 pr-3">Version</th>
                      <th className="py-2 pr-3">Channel</th>
                      <th className="py-2 pr-3">Actor</th>
                      <th className="py-2 pr-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.updates.updateHistory.map((h) => (
                      <tr key={h.id} className="border-b border-amber-500/10 text-amber-100">
                        <td className="py-2 pr-3 font-semibold">{h.action}</td>
                        <td className="py-2 pr-3 tabular-nums">
                          {h.fromVersion} → {h.toVersion}
                        </td>
                        <td className="py-2 pr-3">{h.status}</td>
                        <td className="py-2 pr-3">{h.actor}</td>
                        <td className="py-2 pr-3">{formatTimestamp(h.timestamp)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION E: Backup Management */}
      {activeSection === 'backups' && (
        <section
          aria-label="Section E Backup Management"
          className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300">
              Section E — Per-App Sanitized Backups & SHA-256 Restore
            </h3>
            <span className="text-xs font-mono text-emerald-300">
              Status: {dashboard.backups.backupStatus} · Secrets Excluded Automatically
            </span>
          </div>

          <form onSubmit={handleCreateBackup} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              maxLength={80}
              value={backupLabel}
              onChange={(e) => setBackupLabel(e.target.value)}
              placeholder="Optional backup label (e.g. Pre-maintenance checkpoint)"
              className="flex-1 rounded-lg border border-amber-500/30 bg-[#0a0704] px-3 py-2 text-xs font-mono text-amber-50 focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              disabled={busyAction === 'backup:create'}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>{busyAction === 'backup:create' ? 'Creating...' : 'Create Backup'}</span>
            </button>
          </form>

          <div className="space-y-2.5">
            {dashboard.backups.backups.length === 0 ? (
              <p className="text-xs font-mono text-amber-200/60">
                No sanitized configuration backups created yet for {dashboard.overview.appName}.
              </p>
            ) : (
              dashboard.backups.backups.map((bk) => (
                <div
                  key={bk.backupId}
                  className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 rounded-lg border border-amber-500/20 bg-[#0a0704] p-3.5 text-xs font-mono"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-amber-200">{bk.label}</span>
                      <span className="text-amber-300/60">{bk.backupId}</span>
                      <span className="text-emerald-300 tabular-nums">v{bk.versionAtBackup}</span>
                    </div>
                    <p className="text-[11px] text-amber-200/70">
                      Created {formatTimestamp(bk.createdAt)} by {bk.createdBy} ·{' '}
                      <span className="tabular-nums">{bk.sizeBytes} bytes</span> · Secrets: Excluded
                    </p>
                    <p className="text-[10px] text-amber-300/50 truncate">
                      SHA-256: {bk.integritySha256}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleExportBackup(bk.backupId)}
                      disabled={Boolean(busyAction)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export JSON</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingConfirm({
                          title: `Restore Backup ${bk.backupId}`,
                          description: `Verify SHA-256 checksum and restore configuration snapshot "${bk.label}" (v${bk.versionAtBackup}) onto ${dashboard.overview.appName}.`,
                          confirmLabel: 'Verify & Restore',
                          tone: 'amber',
                          onConfirm: async () => executeRestoreBackup(bk.backupId),
                        })
                      }
                      disabled={Boolean(busyAction)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/50 hover:bg-amber-500/30 text-amber-100 cursor-pointer disabled:opacity-50"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* SECTION F: Security */}
      {activeSection === 'security' && (
        <section
          aria-label="Section F Security"
          className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300">
              Section F — Credential Posture & Security Audit History
            </h3>
            <span className="text-[11px] font-mono text-emerald-300">
              Raw secrets are redacted (masked identifier only)
            </span>
          </div>

          {/* Super Admin Credential & Access Control Bar */}
          <div
            data-testid="ccp-security-controls"
            className="flex flex-wrap items-center gap-2 text-xs font-mono border-b border-amber-500/15 pb-4"
          >
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => executeSecurityControl('APPROVE')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-900/40 text-emerald-200 cursor-pointer disabled:opacity-50"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Approve App</span>
            </button>
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => executeSecurityControl('ROTATE_CREDENTIALS')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer disabled:opacity-50"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Rotate Credentials</span>
            </button>
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => executeSecurityControl('RESTORE_ACCESS')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] font-bold cursor-pointer disabled:opacity-50"
            >
              <Power className="w-3.5 h-3.5" />
              <span>Restore Access</span>
            </button>
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() =>
                setPendingConfirm({
                  title: `Revoke Access for ${dashboard.overview.appName}`,
                  description: `Immediately revoke credentials and block active tracking tokens for "${dashboard.overview.appName}" (${dashboard.overview.appRegistrationId}). You can restore access later with newly rotated credentials.`,
                  confirmLabel: 'Confirm Revoke Access',
                  tone: 'rose',
                  onConfirm: async () => executeSecurityControl('REVOKE', true),
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/40 bg-rose-950/30 hover:bg-rose-900/40 text-rose-200 cursor-pointer disabled:opacity-50"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Revoke Access</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Authentication Status</span>
              <p className="text-amber-50 font-semibold">{dashboard.security.authStatus}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Credential Status</span>
              <p className="text-amber-50">{dashboard.security.credentialStatus}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Masked Credential ID</span>
              <p className="text-amber-200">{dashboard.security.credentialKeyMask}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Client ID</span>
              <p className="text-amber-100">{dashboard.security.clientId || 'Not issued'}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Rotation Count</span>
              <p className="text-amber-100 tabular-nums">{dashboard.security.rotationCount}</p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Credential Expires</span>
              <p className="text-amber-100">
                {formatTimestamp(dashboard.security.credentialExpiresAt, 'Not set')}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Last Authenticated</span>
              <p className="text-amber-100">
                {formatTimestamp(dashboard.security.lastAuthenticatedAt, 'Never authenticated')}
              </p>
            </div>
            <div className="space-y-1 md:col-span-2">
              <span className="text-amber-300/60 uppercase text-[10px]">Revocation State</span>
              <p className="text-amber-100">
                {dashboard.security.revokedAt
                  ? `Revoked at ${formatTimestamp(dashboard.security.revokedAt)} (${
                      dashboard.security.revocationReason || 'Admin revoked'
                    })`
                  : 'Active — Not Revoked'}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-amber-300/60 uppercase text-[10px]">Isolation &amp; Emergency Lock</span>
              <p className={dashboard.securityGovernance?.emergencyLocked ? 'text-rose-300 font-bold' : 'text-emerald-300'}>
                {dashboard.securityGovernance?.isolationLevel || 'NORMAL'} ·{' '}
                {dashboard.securityGovernance?.emergencyLocked ? 'EMERGENCY LOCKED' : 'Lock Clear'}
              </p>
            </div>
          </div>

          <div className="border-t border-amber-500/15 pt-4 space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-amber-300/70">
              Security Audit History ({dashboard.security.securityAuditHistory.length})
            </h4>
            {dashboard.security.securityAuditHistory.length === 0 ? (
              <p className="text-xs font-mono text-amber-200/60">
                No security audit events recorded yet for this application.
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {dashboard.security.securityAuditHistory.map((evt) => (
                  <div
                    key={evt.id}
                    className="rounded-lg border border-amber-500/15 bg-[#0a0704] px-3 py-2 text-xs font-mono"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-amber-200">{evt.eventType}</span>
                      <span
                        className={
                          evt.outcome === 'SUCCESS'
                            ? 'text-emerald-300'
                            : evt.outcome === 'DENIED'
                            ? 'text-rose-300'
                            : 'text-amber-300'
                        }
                      >
                        {evt.outcome} · {formatTimestamp(evt.timestamp)}
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-100/75 mt-1">{evt.details}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION G: Diagnostics */}
      {activeSection === 'diagnostics' && (
        <section
          aria-label="Section G Diagnostics"
          className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/15 pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300">
              Section G — Application Health, Latency & Diagnostics
            </h3>
            <button
              type="button"
              onClick={handleRunDiagnostics}
              disabled={busyAction === 'diagnostics:run'}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>
                {busyAction === 'diagnostics:run' ? 'Running Probe...' : 'Run Diagnostics'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
            <div className="rounded-lg border border-amber-500/20 bg-[#0a0704] p-3">
              <span className="text-amber-300/60 text-[10px] uppercase block">API Response</span>
              <span className="text-amber-50 font-semibold">
                {dashboard.diagnostics.apiResponseStatus}
              </span>
            </div>
            <div className="rounded-lg border border-amber-500/20 bg-[#0a0704] p-3">
              <span className="text-amber-300/60 text-[10px] uppercase block">Sync Success Rate</span>
              <span className="text-amber-50 font-semibold tabular-nums">
                {dashboard.diagnostics.performanceIndicators.syncSuccessRatePct !== null
                  ? `${dashboard.diagnostics.performanceIndicators.syncSuccessRatePct}%`
                  : 'No syncs yet'}
              </span>
            </div>
            <div className="rounded-lg border border-amber-500/20 bg-[#0a0704] p-3">
              <span className="text-amber-300/60 text-[10px] uppercase block">
                Heartbeat Freshness
              </span>
              <span className="text-amber-50 font-semibold">
                {dashboard.diagnostics.performanceIndicators.heartbeatFreshness}
              </span>
            </div>
            <div className="rounded-lg border border-amber-500/20 bg-[#0a0704] p-3">
              <span className="text-amber-300/60 text-[10px] uppercase block">
                Tracking Reachability
              </span>
              <span className="text-amber-50 font-semibold">
                {dashboard.diagnostics.performanceIndicators.trackingReachable
                  ? 'Reachable'
                  : 'Offline'}
              </span>
            </div>
          </div>

          {dashboard.diagnostics.errorSummaries.length > 0 && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-3.5 space-y-1.5 text-xs font-mono">
              <span className="text-amber-300 font-bold uppercase text-[11px] block">
                Detected Findings
              </span>
              {dashboard.diagnostics.errorSummaries.map((err, i) => (
                <p key={i} className="text-amber-100/90">
                  • {err}
                </p>
              ))}
            </div>
          )}

          <div className="border-t border-amber-500/15 pt-4 space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-amber-300/70">
              Diagnostic Probe History ({dashboard.diagnostics.diagnosticsHistory.length})
            </h4>
            {dashboard.diagnostics.diagnosticsHistory.length === 0 ? (
              <p className="text-xs font-mono text-amber-200/60">
                No diagnostic probes executed yet. Click &quot;Run Diagnostics&quot; to test this
                Child App.
              </p>
            ) : (
              <div className="space-y-2">
                {dashboard.diagnostics.diagnosticsHistory.map((run) => (
                  <div
                    key={run.runId}
                    className="rounded-lg border border-amber-500/20 bg-[#0a0704] p-3 text-xs font-mono space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-amber-200">
                        {run.runId} — {run.overallStatus} ({run.apiResponseStatus})
                      </span>
                      <span className="text-amber-300/70 tabular-nums">
                        {run.responseLatencyMs !== null ? `${run.responseLatencyMs} ms · ` : ''}
                        {formatTimestamp(run.timestamp)}
                      </span>
                    </div>
                    <p className="text-amber-100/85">
                      {run.errorSummaries.length > 0
                        ? run.errorSummaries.join(' | ')
                        : 'All health, credential, and sync checks passed.'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Custom Confirmation Modal (zero window.confirm) */}
      {pendingConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="max-w-md w-full rounded-xl border border-amber-500/40 bg-[#110c06] p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                <h4 className="text-sm font-bold text-amber-50">{pendingConfirm.title}</h4>
              </div>
              <button
                type="button"
                onClick={() => setPendingConfirm(null)}
                className="text-amber-300/60 hover:text-white cursor-pointer"
                aria-label="Cancel confirmation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs font-mono text-amber-100/80 leading-relaxed">
              {pendingConfirm.description}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingConfirm(null)}
                className="px-3.5 py-2 rounded-lg border border-amber-500/30 text-xs font-mono text-amber-200 hover:bg-[#1a1208] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = pendingConfirm.onConfirm;
                  setPendingConfirm(null);
                  await fn();
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                  pendingConfirm.tone === 'rose'
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-amber-500 hover:bg-amber-400 text-[#070503]'
                }`}
              >
                {pendingConfirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
