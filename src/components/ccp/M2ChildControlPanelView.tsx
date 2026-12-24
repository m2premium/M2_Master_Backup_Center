// src/components/ccp/M2ChildControlPanelView.tsx
// M2 Child Control Panel (CCP) — Complete Application Control Center (v2.0.0 Architecture)
// Independent Module MOD-M2-CCP wrapped inside M2ModuleSkinWrapper.
// Security:
// - Keeps vault session and CSRF tokens strictly in React memory (HttpOnly cookie handles transport).
// - Zero raw secrets, zero invented child telemetry, zero window.alert/confirm/open dialogs.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Archive,
  BarChart3,
  ChevronRight,
  Cpu,
  FileText,
  KeyRound,
  LayoutDashboard,
  Layers,
  Lock,
  Menu,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Server,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Terminal,
  Unlock,
  Upload,
  Users,
  Webhook,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { M2ModuleSkinWrapper } from '../common/M2ModuleSkinWrapper';
import { m2AuthoritativeModuleRegistryService } from '../../services/m2AuthoritativeModuleRegistryService';
import { M2ChildAppDetailDashboard } from './M2ChildAppDetailDashboard';
import { M2CcpOperationsPanels } from './M2CcpOperationsPanels';
import {
  CcpActiveVaultSessionItem,
  CcpChildSummaryItem,
  CcpModuleLifecycleInfo,
  CcpNavSectionId,
  CcpPortfolioOverviewData,
  OwnerVaultTokens,
} from './ccpTypes';
import {
  BACK_PRIORITY,
  useM2BackLayer,
  useM2DirtyFormGuard,
  useM2NestedSubTab,
  useM2PreservedState,
} from '../../hooks/useM2BackHandler';

interface M2ChildControlPanelViewProps {
  onNavigateToTab?: (tab: string) => void;
}

type FleetFilter = 'ALL' | 'WORKSPACE' | 'ONLINE' | 'OFFLINE' | 'ISSUES';

const CCP_NAV_ITEMS: Array<{
  id: CcpNavSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: '01. Overview Dashboard', icon: LayoutDashboard },
  { id: 'applications', label: '02. Applications Registry', icon: Layers },
  { id: 'app-dashboards', label: '03. App Dashboards', icon: Server },
  { id: 'monitoring', label: '04. Live Monitoring', icon: Activity },
  { id: 'configuration', label: '05. Configuration Center', icon: Sliders },
  { id: 'users-permissions', label: '06. Users & Permissions', icon: Users },
  { id: 'logs-diagnostics', label: '07. Logs & Diagnostics', icon: Terminal },
  { id: 'deployments', label: '08. Deployments & Releases', icon: Upload },
  { id: 'updates', label: '09. Update Management', icon: Wrench },
  { id: 'backups', label: '10. Backup & Recovery', icon: Archive },
  { id: 'integrations', label: '11. API & Integrations', icon: Webhook },
  { id: 'security-governance', label: '12. Security & Governance', icon: ShieldCheck },
  { id: 'automation', label: '13. Automation Center', icon: Zap },
  { id: 'analytics', label: '14. Analytics & Reports', icon: BarChart3 },
  { id: 'audit-history', label: '15. Audit & Activity History', icon: FileText },
  { id: 'settings', label: '16. CCP Settings', icon: Settings },
];

function getStatusDotClass(health: CcpChildSummaryItem['appHealth']): string {
  switch (health) {
    case 'HEALTHY':
      return 'bg-emerald-400';
    case 'DEGRADED':
      return 'bg-amber-400';
    case 'REVOKED':
      return 'bg-rose-500';
    case 'OFFLINE':
      return 'bg-slate-400';
    default:
      return 'bg-amber-500/60';
  }
}

export const M2ChildControlPanelView: React.FC<M2ChildControlPanelViewProps> = ({
  onNavigateToTab,
}) => {
  const [registryModule, setRegistryModule] = useState(() =>
    m2AuthoritativeModuleRegistryService.getModuleById('MOD-M2-CCP')
  );

  // Tokens held strictly in memory
  const [ownerTokens, setOwnerTokens] = useState<OwnerVaultTokens | null>(null);
  const ownerTokensRef = useRef<OwnerVaultTokens | null>(null);
  const updateOwnerTokens = useCallback((next: OwnerVaultTokens | null) => {
    ownerTokensRef.current = next;
    setOwnerTokens(next);
  }, []);

  const [requiresUnlock, setRequiresUnlock] = useState<boolean>(true);
  const [bootstrapRotationAdvised, setBootstrapRotationAdvised] = useState<boolean>(false);
  const [showChangePasswordDrawer, setShowChangePasswordDrawer] = useState<boolean>(false);

  // Navigation & mobile drawer state (step-by-step Back + preserved section)
  const [activeNav, setActiveNav] = useM2NestedSubTab<CcpNavSectionId>('ccp-main', 'overview');
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  // Unlock form state
  const [unlockPassword, setUnlockPassword] = useState<string>('');
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unlockBusy, setUnlockBusy] = useState<boolean>(false);

  // Password change state
  const [currentPasswordInput, setCurrentPasswordInput] = useState<string>('');
  const [newPasswordInput, setNewPasswordInput] = useState<string>('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState<string>('');
  const [changePwError, setChangePwError] = useState<string | null>(null);
  const [changePwNotice, setChangePwNotice] = useState<string | null>(null);
  const [changePwBusy, setChangePwBusy] = useState<boolean>(false);

  // Core CCP state
  const [children, setChildren] = useState<CcpChildSummaryItem[]>([]);
  const [overviewData, setOverviewData] = useState<CcpPortfolioOverviewData | null>(null);
  const [moduleInfo, setModuleInfo] = useState<CcpModuleLifecycleInfo | null>(null);
  const [activeSessions, setActiveSessions] = useState<CcpActiveVaultSessionItem[]>([]);
  const [selectedApp, setSelectedApp] = useState<{
    appRegistrationId: string;
    packageIdentity: string;
  } | null>(null);

  const [searchQuery, setSearchQuery] = useM2PreservedState<string>('ccp:searchQuery', '');
  const [statusFilter, setStatusFilter] = useM2PreservedState<FleetFilter>('ccp:statusFilter', 'ALL');
  const [loading, setLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lifecycleNotice, setLifecycleNotice] = useState<string | null>(null);
  const [syncingWorkspace, setSyncingWorkspace] = useState<boolean>(false);
  const [syncNotice, setSyncNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Register New Child App Modal state
  const [showRegisterModal, setShowRegisterModal] = useState<boolean>(false);
  const [regAppName, setRegAppName] = useState<string>('');
  const [regPackageId, setRegPackageId] = useState<string>('');
  const [regPlatform, setRegPlatform] = useState<string>('Web App');
  const [regEnvironment, setRegEnvironment] = useState<'production' | 'staging' | 'development'>(
    'production'
  );
  const [regCategory, setRegCategory] = useState<string>('Enterprise Service');
  const [regAppUrl, setRegAppUrl] = useState<string>('');
  const [regApiEndpoint, setRegApiEndpoint] = useState<string>('/api/m2-master');
  const [regVersion, setRegVersion] = useState<string>('1.0.0');
  const [regDescription, setRegDescription] = useState<string>('');
  const [regBusy, setRegBusy] = useState<boolean>(false);
  const [regError, setRegError] = useState<string | null>(null);

  // Edit Metadata Modal state
  const [editingMetaApp, setEditingMetaApp] = useState<CcpChildSummaryItem | null>(null);
  const [metaAppName, setMetaAppName] = useState<string>('');
  const [metaCategory, setMetaCategory] = useState<string>('');
  const [metaAppUrl, setMetaAppUrl] = useState<string>('');
  const [metaApiEndpoint, setMetaApiEndpoint] = useState<string>('');
  const [metaDescription, setMetaDescription] = useState<string>('');
  const [metaBusy, setMetaBusy] = useState<boolean>(false);

  const hasDirtyRegisterChildForm =
    showRegisterModal && (regAppName.trim().length > 0 || regPackageId.trim().length > 0);

  useM2DirtyFormGuard(
    'ccp-register-child-draft',
    'Register Child Application Form',
    hasDirtyRegisterChildForm,
    () => {
      setRegAppName('');
      setRegPackageId('');
      setRegDescription('');
      setRegError(null);
    },
    'You have unsaved child application registration details. Discard and close?'
  );

  useM2BackLayer(showRegisterModal, {
    id: 'ccp-register-modal',
    priority: BACK_PRIORITY.MODAL,
    label: 'Register Child App Modal',
    checkGuards: true,
    handler: () => {
      if (!regBusy) setShowRegisterModal(false);
      return true;
    },
  });

  useM2BackLayer(editingMetaApp !== null, {
    id: 'ccp-edit-metadata-modal',
    priority: BACK_PRIORITY.MODAL,
    label: 'Edit Child Metadata Modal',
    handler: () => {
      if (!metaBusy) setEditingMetaApp(null);
      return true;
    },
  });

  useM2BackLayer(showChangePasswordDrawer, {
    id: 'ccp-change-password-drawer',
    priority: BACK_PRIORITY.DRAWER,
    label: 'Vault Password Change Drawer',
    handler: () => {
      if (!changePwBusy) setShowChangePasswordDrawer(false);
      return true;
    },
  });

  useM2BackLayer(mobileNavOpen, {
    id: 'ccp-mobile-nav-drawer',
    priority: BACK_PRIORITY.DRAWER,
    label: 'CCP Navigation Drawer',
    handler: () => {
      setMobileNavOpen(false);
      return true;
    },
  });

  useM2BackLayer(selectedApp !== null, {
    id: 'ccp-selected-child-detail',
    priority: BACK_PRIORITY.NESTED + 2,
    label: 'Child App Detail Dashboard',
    handler: () => {
      setSelectedApp(null);
      return true;
    },
  });

  // Sync independent registry status
  useEffect(() => {
    const syncReg = () => {
      setRegistryModule(m2AuthoritativeModuleRegistryService.getModuleById('MOD-M2-CCP'));
    };
    syncReg();
    return m2AuthoritativeModuleRegistryService.subscribe(syncReg);
  }, []);

  const isRegistryDisabled =
    !registryModule ||
    registryModule.status === 'FROZEN' ||
    registryModule.status === 'DEPRECATED';

  const buildAuthHeaders = useCallback(
    (tokensOverride?: OwnerVaultTokens | null, includeJson = false): Record<string, string> => {
      const activeTokens = tokensOverride !== undefined ? tokensOverride : ownerTokensRef.current;
      const headers: Record<string, string> = {};
      if (includeJson) headers['Content-Type'] = 'application/json';
      if (activeTokens?.sessionToken) headers['x-m2-vault-session'] = activeTokens.sessionToken;
      if (activeTokens?.csrfToken) headers['x-m2-csrf-token'] = activeTokens.csrfToken;
      return headers;
    },
    []
  );

  const loadChildren = useCallback(
    async (tokensOverride?: OwnerVaultTokens | null) => {
      setLoading(true);
      setLoadError(null);
      try {
        const headers = buildAuthHeaders(tokensOverride, false);
        const [childrenRes, modRes, overviewRes] = await Promise.all([
          fetch('/api/m2-ccp/children', { credentials: 'include', headers }),
          fetch('/api/m2-ccp/module', { credentials: 'include', headers }),
          fetch('/api/m2-ccp/overview', { credentials: 'include', headers }),
        ]);
        const childrenJson = await childrenRes.json();
        const modJson = await modRes.json();
        const overviewJson = await overviewRes.json().catch(() => null);

        if (childrenRes.status === 401 || childrenJson?.requiresUnlock) {
          updateOwnerTokens(null);
          setRequiresUnlock(true);
          setChildren([]);
          return;
        }

        if (modJson?.success && modJson.module) {
          setModuleInfo(modJson.module);
        }

        if (overviewJson?.success) {
          setOverviewData(overviewJson.overview || overviewJson);
        }

        if (!childrenRes.ok || !childrenJson?.success) {
          setLoadError(childrenJson?.error || 'Unable to load Child Control Panel apps.');
          return;
        }

        setRequiresUnlock(false);
        const rawList = Array.isArray(childrenJson.apps)
          ? childrenJson.apps
          : Array.isArray(childrenJson.children)
          ? childrenJson.children
          : [];
        setChildren(rawList);
      } catch {
        setLoadError('Network error communicating with /api/m2-ccp.');
      } finally {
        setLoading(false);
      }
    },
    [buildAuthHeaders, updateOwnerTokens]
  );

  const loadSessions = useCallback(async () => {
    try {
      const res = await fetch('/api/m2-ccp/sessions', {
        credentials: 'include',
        headers: buildAuthHeaders(ownerTokensRef.current, false),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.success && Array.isArray(data.sessions)) {
          setActiveSessions(data.sessions);
        }
      }
    } catch {
      // ignore transient fetch errors
    }
  }, [buildAuthHeaders]);

  useEffect(() => {
    if (!requiresUnlock && activeNav === 'settings') {
      loadSessions();
    }
  }, [requiresUnlock, activeNav, loadSessions]);

  // Hydrate existing session cleanly on mount without wiping an active in-memory unlock
  useEffect(() => {
    if (isRegistryDisabled) return;
    let cancelled = false;

    const checkSession = async () => {
      try {
        const res = await fetch('/api/repository/github/owner/session', {
          credentials: 'include',
          headers: buildAuthHeaders(ownerTokensRef.current, false),
        });
        const data = await res.json();
        if (cancelled) return;

        if (ownerTokensRef.current?.sessionToken && (!res.ok || !data?.isUnlocked)) {
          return;
        }

        if (res.ok && data?.success && data?.isUnlocked && data?.csrfToken) {
          const restoredTokens: OwnerVaultTokens = {
            ...(ownerTokensRef.current?.sessionToken
              ? { sessionToken: ownerTokensRef.current.sessionToken }
              : {}),
            csrfToken: data.csrfToken,
          };
          updateOwnerTokens(restoredTokens);
          setRequiresUnlock(false);
          setBootstrapRotationAdvised(Boolean(data.mustChangePassword));
          await loadChildren(restoredTokens);
        } else if (!ownerTokensRef.current?.sessionToken) {
          updateOwnerTokens(null);
          setRequiresUnlock(true);
          setBootstrapRotationAdvised(false);
        }
      } catch {
        if (!cancelled && !ownerTokensRef.current?.sessionToken) {
          setRequiresUnlock(true);
          setBootstrapRotationAdvised(false);
        }
      }
    };

    checkSession();
    return () => {
      cancelled = true;
    };
  }, [isRegistryDisabled, buildAuthHeaders, loadChildren, updateOwnerTokens]);

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError(null);
    setUnlockBusy(true);
    try {
      const res = await fetch('/api/repository/github/owner/unlock', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: unlockPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.csrfToken) {
        setUnlockError(data?.error || 'Super Admin authentication failed.');
        return;
      }

      const nextTokens: OwnerVaultTokens = {
        sessionToken: data.sessionToken,
        csrfToken: data.csrfToken,
      };
      updateOwnerTokens(nextTokens);
      setUnlockPassword('');
      setRequiresUnlock(false);
      setBootstrapRotationAdvised(Boolean(data.mustChangePassword));
      setShowChangePasswordDrawer(false);
      setSelectedApp(null);
      await loadChildren(nextTokens);
    } catch {
      setUnlockError('Network error during Super Admin unlock.');
    } finally {
      setUnlockBusy(false);
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangePwError(null);

    if (!currentPasswordInput || !newPasswordInput || !confirmPasswordInput) {
      setChangePwError('All password fields are required.');
      return;
    }

    if (newPasswordInput !== confirmPasswordInput) {
      setChangePwError('New password and confirmation do not match.');
      return;
    }

    if (newPasswordInput.length < 10) {
      setChangePwError('New password must be at least 10 characters long.');
      return;
    }

    setChangePwBusy(true);
    try {
      const res = await fetch('/api/repository/github/owner/change-password', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(ownerTokens, true),
        body: JSON.stringify({
          currentPassword: currentPasswordInput,
          newPassword: newPasswordInput,
        }),
      });
      const data = await res.json();
      if (res.status === 401 && data?.requiresUnlock) {
        updateOwnerTokens(null);
        setRequiresUnlock(true);
        setShowChangePasswordDrawer(false);
        return;
      }
      if (!res.ok || !data?.success) {
        setChangePwError(data?.error || 'Password update failed.');
        return;
      }

      const rotatedTokens: OwnerVaultTokens = {
        sessionToken: data.sessionToken,
        csrfToken: data.csrfToken || ownerTokens?.csrfToken || '',
      };
      updateOwnerTokens(rotatedTokens);
      setCurrentPasswordInput('');
      setNewPasswordInput('');
      setConfirmPasswordInput('');
      setBootstrapRotationAdvised(false);
      setShowChangePasswordDrawer(false);
      setChangePwNotice('Super Admin Vault password updated cleanly.');
      await loadChildren(rotatedTokens);
    } catch {
      setChangePwError('Network error while updating Super Admin password.');
    } finally {
      setChangePwBusy(false);
    }
  };

  const handleLockVault = async () => {
    try {
      await fetch('/api/repository/github/owner/lock', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(ownerTokensRef.current, false),
      });
    } catch {
      // Clear local session state regardless of network hiccup
    }
    updateOwnerTokens(null);
    setSelectedApp(null);
    setChildren([]);
    setOverviewData(null);
    setBootstrapRotationAdvised(false);
    setShowChangePasswordDrawer(false);
    setChangePwNotice(null);
    setRequiresUnlock(true);
    setUnlockPassword('');
    setCurrentPasswordInput('');
    setNewPasswordInput('');
    setConfirmPasswordInput('');
  };

  const handleRequireUnlock = useCallback(() => {
    updateOwnerTokens(null);
    setRequiresUnlock(true);
  }, [updateOwnerTokens]);

  const handleRequirePasswordChange = useCallback(() => {
    setActiveNav('settings');
    setShowChangePasswordDrawer(true);
  }, []);

  const handleModuleBackup = async () => {
    if (!ownerTokens) {
      setRequiresUnlock(true);
      return;
    }
    try {
      const res = await fetch('/api/m2-ccp/module/backup', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(ownerTokens, true),
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data?.success) {
        setModuleInfo(data.module);
        setLifecycleNotice(`Module backup ${data.backup?.backupId || ''} saved.`);
      } else {
        setLifecycleNotice(data?.error || 'Backup failed.');
      }
    } catch {
      setLifecycleNotice('Network error saving module backup.');
    }
  };

  const handleToggleServerModule = async (enabled: boolean) => {
    if (!ownerTokens) {
      setRequiresUnlock(true);
      return;
    }
    try {
      const res = await fetch('/api/m2-ccp/module/toggle', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(ownerTokens, true),
        body: JSON.stringify({ enabled }),
      });
      const data = await res.json();
      if (data?.success && data.module) {
        setModuleInfo(data.module);
        setLifecycleNotice(
          `CCP backend module ${enabled ? 'enabled' : 'disabled'}. Child Apps remain registered.`
        );
        if (enabled) {
          await loadChildren();
        }
      }
    } catch {
      setLifecycleNotice('Failed to toggle CCP module state.');
    }
  };

  const handleSyncWorkspace = async () => {
    if (!ownerTokensRef.current) {
      setRequiresUnlock(true);
      return;
    }
    setSyncingWorkspace(true);
    setSyncNotice(null);
    try {
      const res = await fetch('/api/m2-ccp/workspace/sync', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(ownerTokensRef.current, true),
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (res.status === 401 || data?.requiresUnlock) {
        updateOwnerTokens(null);
        setRequiresUnlock(true);
        return;
      }
      if (!res.ok || !data?.success) {
        setSyncNotice({
          ok: false,
          text: data?.error || 'Failed to sync Manual Workspace applications.',
        });
        return;
      }
      setSyncNotice({
        ok: true,
        text: `Synced ${data.syncedCount ?? 0} Manual Workspace application(s) into CCP & M2 Child Tracker.`,
      });
      await loadChildren();
    } catch {
      setSyncNotice({ ok: false, text: 'Network error syncing Manual Workspace applications.' });
    } finally {
      setSyncingWorkspace(false);
    }
  };

  const handleRegisterNewApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setRegBusy(true);
    try {
      const res = await fetch('/api/m2-ccp/apps/register', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(ownerTokensRef.current, true),
        body: JSON.stringify({
          appName: regAppName.trim(),
          packageIdentity: regPackageId.trim(),
          platform: regPlatform.trim(),
          environment: regEnvironment,
          appVersion: regVersion.trim(),
          category: regCategory.trim(),
          appUrl: regAppUrl.trim() || undefined,
          apiEndpoint: regApiEndpoint.trim() || '/api/m2-master',
          description: regDescription.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (res.status === 401 || data?.requiresUnlock) {
        handleRequireUnlock();
        return;
      }
      if (!res.ok || !data?.success) {
        setRegError(data?.error || 'Failed to register application.');
        return;
      }
      setShowRegisterModal(false);
      setRegAppName('');
      setRegPackageId('');
      setRegAppUrl('');
      setRegDescription('');
      setSyncNotice({
        ok: true,
        text: `Registered ${data.appRegistrationId} cleanly into CCP Application Registry.`,
      });
      await loadChildren();
    } catch {
      setRegError('Network error registering child application.');
    } finally {
      setRegBusy(false);
    }
  };

  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMetaApp) return;
    setMetaBusy(true);
    try {
      const res = await fetch(
        `/api/m2-ccp/children/${encodeURIComponent(editingMetaApp.appRegistrationId)}/metadata`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: buildAuthHeaders(ownerTokensRef.current, true),
          body: JSON.stringify({
            packageIdentity: editingMetaApp.packageIdentity,
            appName: metaAppName.trim(),
            category: metaCategory.trim(),
            appUrl: metaAppUrl.trim() || null,
            apiEndpoint: metaApiEndpoint.trim() || '/api/m2-master',
            description: metaDescription.trim(),
          }),
        }
      );
      const data = await res.json();
      if (res.status === 401) {
        handleRequireUnlock();
        return;
      }
      if (!res.ok || !data?.success) {
        setSyncNotice({ ok: false, text: data?.error || 'Metadata update failed.' });
        return;
      }
      setEditingMetaApp(null);
      setSyncNotice({ ok: true, text: `Updated metadata for ${metaAppName}.` });
      await loadChildren();
    } catch {
      setSyncNotice({ ok: false, text: 'Network error updating application metadata.' });
    } finally {
      setMetaBusy(false);
    }
  };

  const handleQuickAppAction = async (
    app: CcpChildSummaryItem,
    action: 'START' | 'STOP'
  ) => {
    try {
      const res = await fetch(
        `/api/m2-ccp/children/${encodeURIComponent(app.appRegistrationId)}/lifecycle`,
        {
          method: 'POST',
          credentials: 'include',
          headers: buildAuthHeaders(ownerTokensRef.current, true),
          body: JSON.stringify({ packageIdentity: app.packageIdentity, action }),
        }
      );
      const data = await res.json();
      if (res.status === 401) {
        handleRequireUnlock();
        return;
      }
      if (!res.ok || !data?.success) {
        setSyncNotice({ ok: false, text: data?.error || `${action} failed.` });
        return;
      }
      setSyncNotice({ ok: true, text: data.message || `${app.appName}: ${action} applied.` });
      await loadChildren();
    } catch {
      setSyncNotice({ ok: false, text: 'Network error applying lifecycle command.' });
    }
  };

  const handleRevokeSession = async (sessionIdPrefix: string) => {
    try {
      const res = await fetch('/api/m2-ccp/sessions/revoke', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(ownerTokensRef.current, true),
        body: JSON.stringify({ sessionIdPrefix }),
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setSyncNotice({ ok: true, text: data.message || 'Session revoked.' });
        await loadSessions();
      } else {
        setSyncNotice({ ok: false, text: data?.error || 'Failed to revoke session.' });
      }
    } catch {
      setSyncNotice({ ok: false, text: 'Network error revoking session.' });
    }
  };

  const filteredChildren = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return children.filter((item) => {
      if (q) {
        const hay = `${item.appName} ${item.appRegistrationId} ${item.packageIdentity} ${item.platform} ${item.appType || ''} ${item.sourceType || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (statusFilter === 'WORKSPACE') {
        return item.sourceType === 'MANUAL_WORKSPACE';
      }
      if (statusFilter === 'ONLINE') return item.monitorState === 'ONLINE';
      if (statusFilter === 'OFFLINE') {
        return item.monitorState === 'OFFLINE' || item.monitorState === 'DISCONNECTED';
      }
      if (statusFilter === 'ISSUES') {
        return (
          item.appHealth === 'REVOKED' ||
          item.appHealth === 'DEGRADED' ||
          item.credentialStatus !== 'ACTIVE' ||
          Boolean(item.emergencyLocked)
        );
      }
      return true;
    });
  }, [children, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const total = children.length;
    const workspace = children.filter((c) => c.sourceType === 'MANUAL_WORKSPACE').length;
    const healthy = children.filter((c) => c.appHealth === 'HEALTHY').length;
    const updates = children.filter((c) => c.updateReady).length;
    const issues = children.filter(
      (c) =>
        c.appHealth === 'REVOKED' ||
        c.appHealth === 'DEGRADED' ||
        c.credentialStatus !== 'ACTIVE' ||
        Boolean(c.emergencyLocked)
    ).length;
    return { total, workspace, healthy, updates, issues };
  }, [children]);

  const renderAppCard = (app: CcpChildSummaryItem) => (
    <article
      key={app.appRegistrationId}
      data-testid={`ccp-app-card-${app.appRegistrationId}`}
      className="rounded-xl border border-amber-500/25 bg-[#110c06] hover:border-amber-400/55 transition-colors p-4 flex flex-col gap-3.5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-amber-50 truncate">{app.appName}</h3>
          <p className="text-[11px] font-mono text-amber-300/75 truncate">{app.packageIdentity}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-mono shrink-0">
          <span className={`h-2 w-2 rounded-full ${getStatusDotClass(app.appHealth)}`} />
          <span className="text-amber-100">{app.appHealth}</span>
        </span>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-2 border-y border-amber-500/15 py-3 text-[11px] font-mono">
        <div>
          <span className="text-amber-300/55 block">App ID · Origin</span>
          <span className="text-amber-100 truncate block">
            {app.appRegistrationId} ·{' '}
            {app.applicationOrigin || (app.sourceType === 'MANUAL_WORKSPACE' ? 'INTERNAL' : 'EXTERNAL')}
          </span>
        </div>
        <div>
          <span className="text-amber-300/55 block">Version · State</span>
          <span className="text-amber-100 tabular-nums">
            v{app.installedVersion}
            {app.lifecycleState ? ` · ${app.lifecycleState}` : ''}
            {app.updateReady ? ` (→ ${app.availableVersion})` : ''}
          </span>
        </div>
        <div>
          <span className="text-amber-300/55 block">Platform / Env</span>
          <span className="text-amber-100 truncate block">
            {app.platform} · {app.environment}
          </span>
        </div>
        <div>
          <span className="text-amber-300/55 block">Security Posture</span>
          <span className={app.emergencyLocked ? 'text-rose-300 font-bold' : 'text-amber-100'}>
            {app.emergencyLocked ? 'EMERGENCY LOCKED' : app.credentialStatus}
            {app.isProtectedCore ? ' · Core' : ''}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <span className="text-amber-200/70 flex items-center gap-1.5 truncate">
          <Activity className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="truncate">
            {app.lastHeartbeatAt
              ? `HB ${new Date(app.lastHeartbeatAt).toLocaleTimeString()}`
              : 'No telemetry yet'}
          </span>
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => handleQuickAppAction(app, app.lifecycleState === 'PAUSED' ? 'START' : 'STOP')}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-amber-500/30 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer"
          >
            {app.lifecycleState === 'PAUSED' ? (
              <>
                <Play className="w-3 h-3" />
                <span>Start</span>
              </>
            ) : (
              <>
                <Pause className="w-3 h-3" />
                <span>Stop</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingMetaApp(app);
              setMetaAppName(app.appName);
              setMetaCategory(app.category || app.appType || 'Child Application');
              setMetaAppUrl('');
              setMetaApiEndpoint('/api/m2-master');
              setMetaDescription('');
            }}
            className="px-2 py-1.5 rounded-lg border border-amber-500/30 bg-[#181108] hover:bg-[#22180b] text-amber-200 cursor-pointer"
          >
            Edit
          </button>
          <button
            type="button"
            data-testid={`ccp-open-${app.appRegistrationId}`}
            onClick={() =>
              setSelectedApp({
                appRegistrationId: app.appRegistrationId,
                packageIdentity: app.packageIdentity,
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <span>Open Panel</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );

  return (
    <M2ModuleSkinWrapper moduleId="MOD-M2-CCP">
      <div className="min-h-full bg-[#070503] text-amber-50">
        {isRegistryDisabled ? (
          <div className="max-w-3xl mx-auto p-6 mt-8 rounded-xl border border-amber-500/35 bg-[#110c06] space-y-4">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-6 h-6 text-amber-400" />
              <div>
                <h2 className="text-base font-bold text-amber-50">
                  M2 Child Control Panel (MOD-M2-CCP) is Currently Disabled
                </h2>
                <p className="text-xs font-mono text-amber-200/75">
                  Module status: {registryModule?.status || 'UNINSTALLED'}. All registered Child
                  Applications and M2 Child Tracker (MODULE-012) remain untouched.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {onNavigateToTab && (
                <button
                  type="button"
                  onClick={() => onNavigateToTab('dashboard')}
                  className="px-4 py-2 rounded-lg border border-amber-500/35 text-xs font-mono text-amber-200 hover:bg-[#1a1208] cursor-pointer"
                >
                  Return to Dashboard
                </button>
              )}
            </div>
          </div>
        ) : requiresUnlock ? (
          <div className="max-w-md mx-auto p-4 sm:p-6 mt-8 sm:mt-10">
            <form
              onSubmit={handleUnlockSubmit}
              data-testid="ccp-unlock-form"
              className="rounded-xl border border-amber-500/35 bg-[#110c06] p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-amber-500/20 pb-3">
                <div className="p-2.5 rounded-lg bg-amber-500/15 border border-amber-500/35">
                  <Lock className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-amber-50">
                    M2 Child Control Panel (CCP)
                  </h2>
                  <p className="text-[11px] font-mono text-amber-200/70">
                    Super Admin authentication required
                  </p>
                </div>
              </div>

              {unlockError && (
                <p
                  role="alert"
                  className="text-xs font-mono text-rose-300 border border-rose-500/40 bg-rose-950/30 rounded-lg px-3 py-2"
                >
                  {unlockError}
                </p>
              )}

              <label className="block space-y-1.5 text-xs font-mono">
                <span className="text-amber-300/80 block">Super Admin Vault Password</span>
                <input
                  type="password"
                  value={unlockPassword}
                  onChange={(e) => setUnlockPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="Enter Super Admin password"
                  className="w-full rounded-lg border border-amber-500/35 bg-[#070503] px-3 py-2 text-amber-50 focus:outline-none focus:border-amber-400"
                />
              </label>

              <button
                type="submit"
                disabled={unlockBusy}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] text-xs font-mono font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>{unlockBusy ? 'Verifying...' : 'Unlock Child Control Panel'}</span>
              </button>
            </form>
          </div>
        ) : selectedApp ? (
          <M2ChildAppDetailDashboard
            appRegistrationId={selectedApp.appRegistrationId}
            expectedPackageIdentity={selectedApp.packageIdentity}
            tokens={ownerTokens}
            onRequireUnlock={handleRequireUnlock}
            onRequirePasswordChange={handleRequirePasswordChange}
            onBack={() => {
              setSelectedApp(null);
              loadChildren();
            }}
            onDataMutated={() => loadChildren()}
          />
        ) : (
          <div className="max-w-[1440px] mx-auto p-4 sm:p-6 space-y-5">
            {/* Control Center Header */}
            <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-amber-500/20 pb-4">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  data-testid="ccp-mobile-nav-toggle"
                  onClick={() => setMobileNavOpen((v) => !v)}
                  className="lg:hidden p-2 rounded-lg border border-amber-500/30 bg-[#110c06] text-amber-200 cursor-pointer"
                  aria-label="Toggle Control Center navigation"
                >
                  <Menu className="w-4 h-4" />
                </button>
                <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 shrink-0">
                  <Sliders className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="text-lg sm:text-xl font-bold tracking-tight text-amber-50">
                      M2 Child Control Panel
                    </h1>
                    <span className="text-xs font-mono text-amber-300 tabular-nums">
                      CCP v{moduleInfo?.version || registryModule?.version || '1.0.0'}
                    </span>
                    <span className="text-xs font-mono text-amber-200/70">
                      · Control Center v{overviewData?.architectureVersion || '2.0.0'}
                    </span>
                  </div>
                  <p className="text-xs text-amber-200/75 mt-0.5">
                    Centralized Application Control Center for all registered M2 Child Applications
                    and Manual Workspace builds. Independent of M2 Child Tracker (MODULE-012).
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRegError(null);
                    setShowRegisterModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] text-xs font-mono font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Register App</span>
                </button>
                <button
                  type="button"
                  data-testid="ccp-sync-workspace-btn"
                  onClick={handleSyncWorkspace}
                  disabled={syncingWorkspace || loading}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/25 text-xs font-mono font-semibold text-amber-100 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingWorkspace ? 'animate-spin' : ''}`} />
                  <span>{syncingWorkspace ? 'Syncing...' : 'Sync Workspace'}</span>
                </button>
                {onNavigateToTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateToTab('manual-development')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-500/30 bg-[#110c06] hover:bg-[#1a1208] text-xs font-mono text-amber-200 cursor-pointer"
                  >
                    <Server className="w-3.5 h-3.5" />
                    <span>Workspace</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => loadChildren()}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-500/30 bg-[#110c06] hover:bg-[#1a1208] text-xs font-mono text-amber-200 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={handleLockVault}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-500/30 bg-[#110c06] hover:bg-[#1a1208] text-xs font-mono text-amber-200 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Lock</span>
                </button>
              </div>
            </header>

            {syncNotice && (
              <div
                role="status"
                className={`rounded-xl border px-4 py-2.5 text-xs font-mono flex items-center justify-between gap-2 ${
                  syncNotice.ok
                    ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-200'
                    : 'border-rose-500/40 bg-rose-950/25 text-rose-200'
                }`}
              >
                <span>{syncNotice.text}</span>
                <button
                  type="button"
                  onClick={() => setSyncNotice(null)}
                  className="text-amber-200/70 hover:text-white cursor-pointer"
                  aria-label="Dismiss notice"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {bootstrapRotationAdvised && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-[#140e06] px-4 py-2.5 text-xs font-mono text-amber-200">
                <span>
                  Initial CCP Vault key active. Rotate your Super Admin password in CCP Settings when
                  convenient.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveNav('settings');
                    setShowChangePasswordDrawer(true);
                  }}
                  className="px-3 py-1 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-100 hover:bg-amber-500/30 cursor-pointer shrink-0"
                >
                  Rotate Password
                </button>
              </div>
            )}

            {/* Mobile Collapsible Drawer */}
            {mobileNavOpen && (
              <nav
                aria-label="Mobile CCP Control Center Navigation"
                className="lg:hidden rounded-xl border border-amber-500/25 bg-[#110c06] p-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5"
              >
                {CCP_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveNav(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono text-left cursor-pointer ${
                        active
                          ? 'bg-amber-500/20 border border-amber-400/50 text-amber-100 font-bold'
                          : 'text-amber-200/75 hover:bg-[#1a1208]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            )}

            {/* Responsive Shell: Sticky 16-Section Sidebar + Main Workspace */}
            <div className="flex flex-col lg:flex-row gap-6 items-start">
              <aside
                aria-label="CCP Control Center Sidebar"
                className="hidden lg:flex w-64 shrink-0 flex-col gap-1 rounded-xl border border-amber-500/20 bg-[#110c06] p-3 sticky top-4"
              >
                {CCP_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`ccp-nav-${item.id}`}
                      onClick={() => setActiveNav(item.id)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-mono text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500/20 border border-amber-400/50 text-amber-100 font-bold'
                          : 'border border-transparent text-amber-200/75 hover:text-amber-100 hover:bg-[#181108]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </aside>

              <main className="flex-1 min-w-0 w-full space-y-5">
                {loadError && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-950/25 px-4 py-3 text-xs font-mono text-rose-200">
                    {loadError}
                  </div>
                )}

                {moduleInfo && !moduleInfo.enabled && activeNav !== 'settings' ? (
                  <div className="rounded-xl border border-amber-500/35 bg-[#110c06] p-6 text-center space-y-3">
                    <p className="text-sm font-semibold text-amber-100">
                      M2 Child Control Panel backend service is currently paused.
                    </p>
                    <p className="text-xs font-mono text-amber-200/70">
                      Child App registrations and M2 Child Tracker remain intact.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleToggleServerModule(true)}
                      className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] text-xs font-mono font-bold cursor-pointer"
                    >
                      Re-enable CCP Service
                    </button>
                  </div>
                ) : activeNav === 'overview' ? (
                  /* 01. OVERVIEW DASHBOARD */
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                      <div className="rounded-xl border border-amber-500/25 bg-[#110c06] p-4">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300/65 block">
                          Registered Apps ({stats.workspace} Workspace)
                        </span>
                        <span className="text-2xl font-bold text-amber-50 tabular-nums mt-1 block">
                          {overviewData?.summary.totalRegisteredApps ?? stats.total}
                        </span>
                      </div>
                      <div className="rounded-xl border border-amber-500/25 bg-[#110c06] p-4">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300/65 block">
                          Healthy &amp; Online
                        </span>
                        <span className="text-2xl font-bold text-emerald-300 tabular-nums mt-1 block">
                          {stats.healthy}
                        </span>
                      </div>
                      <div className="rounded-xl border border-amber-500/25 bg-[#110c06] p-4">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300/65 block">
                          Updates / Pending Prod
                        </span>
                        <span className="text-2xl font-bold text-amber-300 tabular-nums mt-1 block">
                          {stats.updates} / {overviewData?.summary.pendingDeployments ?? 0}
                        </span>
                      </div>
                      <div className="rounded-xl border border-amber-500/25 bg-[#110c06] p-4">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300/65 block">
                          Security / Lock Alerts
                        </span>
                        <span className="text-2xl font-bold text-rose-300 tabular-nums mt-1 block">
                          {stats.issues}
                        </span>
                      </div>
                    </div>

                    {/* Real Host OS Telemetry Snapshot */}
                    {overviewData?.hostTelemetry && (
                      <section className="rounded-xl border border-amber-500/20 bg-[#110c06] p-4 space-y-3 text-xs font-mono">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-2">
                          <span className="text-amber-300 font-bold flex items-center gap-2">
                            <Cpu className="w-4 h-4" />
                            Host Runtime Telemetry ({overviewData.hostTelemetry.hostname})
                          </span>
                          <span className="text-[11px] text-amber-200/70">
                            {overviewData.hostTelemetry.childAgentTelemetryNote}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div>
                            <span className="text-amber-300/60 block text-[10px]">HOST MEMORY</span>
                            <span className="text-amber-100 font-bold tabular-nums">
                              {overviewData.hostTelemetry.memoryUsedPct}% ({overviewData.hostTelemetry.freeMemoryMb} MB free)
                            </span>
                          </div>
                          <div>
                            <span className="text-amber-300/60 block text-[10px]">CPU CORES / LOAD</span>
                            <span className="text-amber-100 font-bold tabular-nums">
                              {overviewData.hostTelemetry.cpuCount} cores · load {overviewData.hostTelemetry.loadAvg1m}
                            </span>
                          </div>
                          <div>
                            <span className="text-amber-300/60 block text-[10px]">PROCESS RSS</span>
                            <span className="text-emerald-300 font-bold tabular-nums">
                              {overviewData.hostTelemetry.processRssMb} MB
                            </span>
                          </div>
                          <div>
                            <span className="text-amber-300/60 block text-[10px]">HOST UPTIME</span>
                            <span className="text-amber-100 font-bold tabular-nums">
                              {overviewData.hostTelemetry.processUptimeSeconds}s
                            </span>
                          </div>
                        </div>
                      </section>
                    )}

                    {/* Quick Fleet Directory */}
                    <section className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-amber-200">
                          Registered M2 Child Applications ({children.length})
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveNav('applications')}
                          className="text-xs font-mono text-amber-300 hover:text-amber-100 underline cursor-pointer"
                        >
                          Manage Full Registry →
                        </button>
                      </div>
                      {children.length === 0 ? (
                        <div className="rounded-xl border border-amber-500/20 bg-[#110c06] p-8 text-center text-xs font-mono text-amber-200/70">
                          {loading
                            ? 'Loading registered M2 Child Applications...'
                            : 'No Child Applications registered yet. Click "Register App" or "Sync Workspace".'}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
                          {children.slice(0, 9).map(renderAppCard)}
                        </div>
                      )}
                    </section>
                  </div>
                ) : activeNav === 'applications' ? (
                  /* 02. APPLICATIONS REGISTRY */
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="relative flex-1 max-w-md">
                        <Search className="w-4 h-4 text-amber-300/60 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Filter by app name, ID, or package identity..."
                          className="w-full rounded-lg border border-amber-500/30 bg-[#110c06] pl-9 pr-3 py-2 text-xs font-mono text-amber-50 placeholder:text-amber-200/40 focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
                        {(['ALL', 'WORKSPACE', 'ONLINE', 'OFFLINE', 'ISSUES'] as FleetFilter[]).map(
                          (key) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setStatusFilter(key)}
                              className={`px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                                statusFilter === key
                                  ? 'border-amber-400 bg-amber-500/20 text-amber-100 font-bold'
                                  : 'border-amber-500/20 bg-[#110c06] text-amber-200/70 hover:text-amber-100'
                              }`}
                            >
                              {key === 'WORKSPACE' ? `WORKSPACE (${stats.workspace})` : key}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    {filteredChildren.length === 0 ? (
                      <div className="rounded-xl border border-amber-500/20 bg-[#110c06] p-8 text-center text-xs font-mono text-amber-200/70">
                        {loading
                          ? 'Loading registered M2 Child Applications...'
                          : 'No registered Child Applications match the current filter.'}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
                        {filteredChildren.map(renderAppCard)}
                      </div>
                    )}
                  </div>
                ) : activeNav === 'app-dashboards' ? (
                  /* 03. INDIVIDUAL APP DASHBOARDS LAUNCHER */
                  <div className="space-y-4">
                    <div className="rounded-xl border border-amber-500/20 bg-[#110c06] p-4">
                      <h2 className="text-sm font-bold text-amber-200">
                        Isolated Per-App Control Panels (Sections A–G)
                      </h2>
                      <p className="text-xs text-amber-200/70 mt-1">
                        Every Child Application runs inside its own identity-verified dashboard with
                        isolated configurations, RBAC, deployments, backups, credentials, and probes.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
                      {children.map(renderAppCard)}
                    </div>
                  </div>
                ) : activeNav === 'settings' ? (
                  /* 16. CCP SETTINGS (VAULT KEY ROTATION, SESSIONS, MODULE LIFECYCLE) */
                  <div className="space-y-5 text-xs font-mono">
                    {changePwNotice && (
                      <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/25 px-4 py-2.5 text-emerald-200">
                        {changePwNotice}
                      </div>
                    )}

                    {/* Vault Password Rotation */}
                    <form
                      onSubmit={handleChangePasswordSubmit}
                      data-testid="ccp-change-password-form"
                      className="rounded-xl border border-amber-500/35 bg-[#110c06] p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between border-b border-amber-500/15 pb-3">
                        <span className="text-sm font-bold text-amber-200 flex items-center gap-2">
                          <KeyRound className="w-4 h-4 text-amber-400" />
                          Update M2 Child Control Panel Vault Password
                        </span>
                        {showChangePasswordDrawer && (
                          <span className="text-amber-300 text-[11px]">Rotation Active</span>
                        )}
                      </div>

                      {changePwError && (
                        <p
                          role="alert"
                          className="text-rose-300 border border-rose-500/40 bg-rose-950/30 rounded-lg px-3 py-2"
                        >
                          {changePwError}
                        </p>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <label className="space-y-1 block">
                          <span className="text-amber-300/75 block">Current Password</span>
                          <input
                            type="password"
                            value={currentPasswordInput}
                            onChange={(e) => setCurrentPasswordInput(e.target.value)}
                            required
                            autoComplete="current-password"
                            placeholder="Current vault key"
                            className="w-full rounded-lg border border-amber-500/35 bg-[#070503] px-3 py-2 text-amber-50 focus:outline-none focus:border-amber-400"
                          />
                        </label>
                        <label className="space-y-1 block">
                          <span className="text-amber-300/75 block">New Password</span>
                          <input
                            type="password"
                            value={newPasswordInput}
                            onChange={(e) => setNewPasswordInput(e.target.value)}
                            required
                            minLength={10}
                            autoComplete="new-password"
                            placeholder="Min 10 chars (Aa0!)"
                            className="w-full rounded-lg border border-amber-500/35 bg-[#070503] px-3 py-2 text-amber-50 focus:outline-none focus:border-amber-400"
                          />
                        </label>
                        <label className="space-y-1 block">
                          <span className="text-amber-300/75 block">Confirm New Password</span>
                          <input
                            type="password"
                            value={confirmPasswordInput}
                            onChange={(e) => setConfirmPasswordInput(e.target.value)}
                            required
                            minLength={10}
                            autoComplete="new-password"
                            placeholder="Re-enter password"
                            className="w-full rounded-lg border border-amber-500/35 bg-[#070503] px-3 py-2 text-amber-50 focus:outline-none focus:border-amber-400"
                          />
                        </label>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={changePwBusy}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#070503] font-bold cursor-pointer disabled:opacity-50"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{changePwBusy ? 'Updating...' : 'Save New Password'}</span>
                        </button>
                      </div>
                    </form>

                    {/* Active Vault Sessions */}
                    <section className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-3">
                      <div className="flex items-center justify-between border-b border-amber-500/15 pb-2">
                        <span className="text-sm font-bold text-amber-200">
                          Active Super Admin Unlock Sessions ({activeSessions.length})
                        </span>
                        <button
                          type="button"
                          onClick={loadSessions}
                          className="px-2.5 py-1 rounded border border-amber-500/30 text-amber-200 cursor-pointer"
                        >
                          Refresh Sessions
                        </button>
                      </div>
                      {activeSessions.length === 0 ? (
                        <p className="text-amber-200/60">No active vault sessions reported.</p>
                      ) : (
                        <div className="space-y-2">
                          {activeSessions.map((sess) => (
                            <div
                              key={sess.sessionIdPrefix}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/15 bg-[#0a0704] p-3"
                            >
                              <div>
                                <span className="font-bold text-amber-100">
                                  {sess.sessionIdPrefix}... · {sess.actor}
                                </span>
                                <span className="block text-[11px] text-amber-200/65">
                                  IP: {sess.ip} · Expires: {new Date(sess.expiresAt).toLocaleString()}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRevokeSession(sess.sessionIdPrefix)}
                                className="px-3 py-1 rounded border border-rose-500/40 bg-rose-950/30 text-rose-200 cursor-pointer"
                              >
                                Revoke Session
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>

                    {/* Independent CCP Module Lifecycle */}
                    {moduleInfo && (
                      <section className="rounded-xl border border-amber-500/25 bg-[#110c06] p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-amber-300 font-bold">
                              Independent Module: {moduleInfo.moduleId} v{moduleInfo.version}
                            </span>
                            <span className="text-amber-200/70 ml-3">
                              Backend State: {moduleInfo.enabled ? 'ENABLED' : 'DISABLED'} · Module
                              Backups: {moduleInfo.moduleBackups.length}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={handleModuleBackup}
                              className="px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-100 cursor-pointer"
                            >
                              Backup CCP State
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleServerModule(!moduleInfo.enabled)}
                              className="px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#181108] hover:bg-[#22180b] text-amber-100 cursor-pointer"
                            >
                              {moduleInfo.enabled ? 'Disable CCP API' : 'Enable CCP API'}
                            </button>
                          </div>
                        </div>
                        {lifecycleNotice && <p className="text-emerald-300">{lifecycleNotice}</p>}
                      </section>
                    )}
                  </div>
                ) : (
                  /* 04–15 CONTROL CENTER OPERATIONS PANELS */
                  <M2CcpOperationsPanels
                    activeNav={activeNav}
                    apps={children}
                    hostTelemetry={overviewData?.hostTelemetry || null}
                    tokens={ownerTokens}
                    onRequireUnlock={handleRequireUnlock}
                    onRefreshFleet={() => loadChildren()}
                    onOpenAppDashboard={(app) => setSelectedApp(app)}
                  />
                )}
              </main>
            </div>

            {/* Architecture Footnote */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-amber-500/15 text-[11px] font-mono text-amber-300/60">
              <span className="flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5" />
                Independent Module MOD-M2-CCP · Read-only sync with M2 Child Tracker (MODULE-012)
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Zero-Secret Exposure Enforced
              </span>
            </div>
          </div>
        )}

        {/* Register Child App Modal */}
        {showRegisterModal && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          >
            <form
              onSubmit={handleRegisterNewApp}
              className="max-w-lg w-full rounded-xl border border-amber-500/40 bg-[#110c06] p-5 space-y-3 text-xs font-mono shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                <h3 className="text-sm font-bold text-amber-100">
                  Register M2 Child Application
                </h3>
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="text-amber-300/70 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {regError && (
                <p role="alert" className="rounded border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-rose-200">
                  {regError}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 block">
                  <span className="text-amber-300/75 block">Application Name *</span>
                  <input
                    type="text"
                    required
                    value={regAppName}
                    onChange={(e) => setRegAppName(e.target.value)}
                    placeholder="M2 Campus Portal"
                    className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-amber-300/75 block">Package Identity *</span>
                  <input
                    type="text"
                    required
                    value={regPackageId}
                    onChange={(e) => setRegPackageId(e.target.value)}
                    placeholder="com.m2.campus.portal"
                    className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-amber-300/75 block">Platform</span>
                  <input
                    type="text"
                    value={regPlatform}
                    onChange={(e) => setRegPlatform(e.target.value)}
                    className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-amber-300/75 block">Environment</span>
                  <select
                    value={regEnvironment}
                    onChange={(e) => setRegEnvironment(e.target.value as any)}
                    className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                  >
                    <option value="production">production</option>
                    <option value="staging">staging</option>
                    <option value="development">development</option>
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="text-amber-300/75 block">Category</span>
                  <input
                    type="text"
                    value={regCategory}
                    onChange={(e) => setRegCategory(e.target.value)}
                    className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-amber-300/75 block">Initial Version</span>
                  <input
                    type="text"
                    value={regVersion}
                    onChange={(e) => setRegVersion(e.target.value)}
                    className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                  />
                </label>
              </div>
              <label className="space-y-1 block">
                <span className="text-amber-300/75 block">HTTPS App URL (Optional)</span>
                <input
                  type="url"
                  value={regAppUrl}
                  onChange={(e) => setRegAppUrl(e.target.value)}
                  placeholder="https://portal.m2domain.com"
                  className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-amber-300/75 block">API Endpoint</span>
                <input
                  type="text"
                  value={regApiEndpoint}
                  onChange={(e) => setRegApiEndpoint(e.target.value)}
                  className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-amber-300/75 block">Description</span>
                <input
                  type="text"
                  value={regDescription}
                  onChange={(e) => setRegDescription(e.target.value)}
                  placeholder="Managed M2 application"
                  className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="px-3.5 py-2 rounded-lg border border-amber-500/30 text-amber-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={regBusy}
                  className="px-4 py-2 rounded-lg bg-amber-500 text-[#070503] font-bold cursor-pointer disabled:opacity-50"
                >
                  {regBusy ? 'Registering...' : 'Register Child App'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Edit Metadata Modal */}
        {editingMetaApp && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          >
            <form
              onSubmit={handleSaveMetadata}
              className="max-w-md w-full rounded-xl border border-amber-500/40 bg-[#110c06] p-5 space-y-3 text-xs font-mono shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                <h3 className="text-sm font-bold text-amber-100">
                  Edit Metadata ({editingMetaApp.appRegistrationId})
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingMetaApp(null)}
                  className="text-amber-300/70 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <label className="space-y-1 block">
                <span className="text-amber-300/75 block">Display Name</span>
                <input
                  type="text"
                  required
                  value={metaAppName}
                  onChange={(e) => setMetaAppName(e.target.value)}
                  className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-amber-300/75 block">Category</span>
                <input
                  type="text"
                  value={metaCategory}
                  onChange={(e) => setMetaCategory(e.target.value)}
                  className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-amber-300/75 block">HTTPS App URL</span>
                <input
                  type="url"
                  value={metaAppUrl}
                  onChange={(e) => setMetaAppUrl(e.target.value)}
                  placeholder="https://app.m2domain.com"
                  className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-amber-300/75 block">API Endpoint</span>
                <input
                  type="text"
                  value={metaApiEndpoint}
                  onChange={(e) => setMetaApiEndpoint(e.target.value)}
                  className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-amber-300/75 block">Description</span>
                <input
                  type="text"
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  className="w-full rounded border border-amber-500/30 bg-[#070503] px-3 py-2 text-amber-50"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingMetaApp(null)}
                  className="px-3.5 py-2 rounded-lg border border-amber-500/30 text-amber-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={metaBusy}
                  className="px-4 py-2 rounded-lg bg-amber-500 text-[#070503] font-bold cursor-pointer disabled:opacity-50"
                >
                  {metaBusy ? 'Saving...' : 'Save Metadata'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </M2ModuleSkinWrapper>
  );
};
