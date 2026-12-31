// src/components/setlite/tracking/M2ApplicationTrackingCenter.tsx
// Upgraded M2 Application Tracking Center V1.0 with Controlled REMOVE and DELETE Capabilities

import React, { useState, useMemo, useEffect } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Cpu,
  Database,
  FileCheck,
  Filter,
  Globe,
  HardDrive,
  Key,
  Layers,
  LayoutDashboard,
  Lock,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  Upload,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  M2TrackedApplication,
  M2BulkOperationReport,
  M2AppEnvironment,
  M2AppSourceType,
  M2SecurityIncident,
} from '../../../types/m2TrackingTypes';
import {
  TRACKING_STORAGE_KEYS,
  generateNextChildRegistrationNumber,
} from '../../../data/m2TrackingData';
import { M2ApplicationCard } from './M2ApplicationCard';
import { M2ApplicationControlModal } from './M2ApplicationControlModal';
import { M2BulkOperationsPanel } from './M2BulkOperationsPanel';
import { M2LifecycleActionModal } from './M2LifecycleActionModal';
import {
  m2TrackingLifecycleService,
  LifecycleExecutionResult,
} from '../../../services/m2TrackingLifecycleService';
import { m2ApplicationIdentityService } from '../../../services/m2ApplicationIdentityService';
import { M2IdentityDashboardSection } from './M2IdentityDashboardSection';
import { M2PerAppMonitoringSection } from './M2PerAppMonitoringSection';
import { M2AppRegistrationPairingSection } from './M2AppRegistrationPairingSection';
import { M2EmergencyIsolationSection } from './M2EmergencyIsolationSection';
import { M2VerificationPipelineSection } from './M2VerificationPipelineSection';
import { M2RecoverySection } from './M2RecoverySection';

interface M2ApplicationTrackingCenterProps {
  applications: M2TrackedApplication[];
  onUpdateApplications: (apps: M2TrackedApplication[]) => void;
  onAddAuditLog: (action: string, actor: string, result: 'SUCCESS' | 'WARNING' | 'FAILED', details: string) => void;
  onNavigateToMapWithApp?: (app: M2TrackedApplication) => void;
}

export const M2ApplicationTrackingCenter: React.FC<M2ApplicationTrackingCenterProps> = ({
  applications,
  onUpdateApplications,
  onAddAuditLog,
  onNavigateToMapWithApp,
}) => {
  // Active Section in Identity & Secure Communication Center (Dashboard is Section 01 & default)
  const [activeCenterSection, setActiveCenterSection] = useState<
    'dashboard' | 'applications' | 'per-app' | 'registration' | 'emergency-isolation' | 'verification' | 'recovery' | 'bulk-operations'
  >('dashboard');

  const [selectedAppForMonitoringId, setSelectedAppForMonitoringId] = useState<string>(
    applications.find((a) => a.id === 'APP-1857')?.id || applications[0]?.id || ''
  );

  const [incidents, setIncidents] = useState<M2SecurityIncident[]>(() =>
    m2ApplicationIdentityService.getIncidents()
  );

  // Sync incidents (and newly registered real apps) with m2ApplicationIdentityService
  useEffect(() => {
    const unsubscribe = m2ApplicationIdentityService.subscribe((apps, incs) => {
      setIncidents([...incs]);
      if (apps.length !== applications.length) {
        onUpdateApplications(apps);
      }
    });
    return unsubscribe;
  }, [applications, onUpdateApplications]);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEnvFilter, setSelectedEnvFilter] = useState<string>('ALL');
  const [selectedSourceFilter, setSelectedSourceFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');
  const [selectedHealthFilter, setSelectedHealthFilter] = useState<string>('ALL');
  const [selectedLifecycleFilter, setSelectedLifecycleFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'regNumber' | 'name' | 'heartbeat' | 'latency'>('regNumber');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Multi-select for Bulk Operations
  const [selectedAppIds, setSelectedAppIds] = useState<string[]>([]);

  // Control Modal State
  const [modalApp, setModalApp] = useState<M2TrackedApplication | null>(null);
  const [modalInitialTab, setModalInitialTab] = useState<
    'update' | 'upgrade' | 'replace' | 'freeze' | 'metadata' | 'maintenance' | 'audit'
  >('update');

  // Lifecycle Modal State (REMOVE / DELETE)
  const [lifecycleModalState, setLifecycleModalState] = useState<{
    app: M2TrackedApplication;
    actionType: 'REMOVE' | 'DELETE';
  } | null>(null);

  // Background Discovery notification ticker
  const [backgroundSyncActive, setBackgroundSyncActive] = useState<boolean>(true);

  // Toast / Action Banner State
  const [actionBanner, setActionBanner] = useState<{
    type: 'success' | 'warning' | 'info';
    message: string;
  } | null>(null);

  const showBanner = (type: 'success' | 'warning' | 'info', message: string) => {
    setActionBanner({ type, message });
    setTimeout(() => setActionBanner(null), 5000);
  };

  // Sync with persistent localStorage on changes
  const persistApplications = (newApps: M2TrackedApplication[]) => {
    onUpdateApplications(newApps);
    try {
      localStorage.setItem(TRACKING_STORAGE_KEYS.APPLICATIONS, JSON.stringify(newApps));
    } catch (e) {}
  };

  // Toggle selection for individual card
  const handleToggleSelect = (appId: string) => {
    setSelectedAppIds((prev) =>
      prev.includes(appId) ? prev.filter((id) => id !== appId) : [...prev, appId]
    );
  };

  // Bulk select helpers
  const handleSelectAll = () => {
    setSelectedAppIds(applications.filter((a) => a.lifecycleState !== 'DELETED').map((a) => a.id));
  };

  const handleClearSelection = () => {
    setSelectedAppIds([]);
  };

  const handleSelectByFilter = (filterType: 'production' | 'online' | 'offline' | 'needs_update') => {
    let matching: string[] = [];
    if (filterType === 'production') {
      matching = applications.filter((a) => a.environment === 'PRODUCTION').map((a) => a.id);
    } else if (filterType === 'online') {
      matching = applications.filter((a) => a.onlineStatus === 'ONLINE').map((a) => a.id);
    } else if (filterType === 'offline') {
      matching = applications.filter((a) => a.onlineStatus === 'OFFLINE').map((a) => a.id);
    } else if (filterType === 'needs_update') {
      matching = applications.filter((a) => a.updateState === 'UPDATE_AVAILABLE').map((a) => a.id);
    }
    setSelectedAppIds(matching);
  };

  // Open in-depth control modal
  const handleOpenControlModal = (
    app: M2TrackedApplication,
    initialTab: 'update' | 'upgrade' | 'replace' | 'freeze' | 'metadata' | 'maintenance' | 'audit'
  ) => {
    setModalApp(app);
    setModalInitialTab(initialTab);
  };

  // Open Lifecycle Action Modal
  const handleOpenLifecycleModal = (app: M2TrackedApplication, actionType: 'REMOVE' | 'DELETE') => {
    setLifecycleModalState({ app, actionType });
  };

  // Handle Lifecycle Action Success
  const handleLifecycleSuccess = (result: LifecycleExecutionResult) => {
    persistApplications(result.updatedApplications);
    onAddAuditLog(
      result.operation === 'DELETE' ? 'APPLICATION_PERMANENTLY_DELETED' : 'APPLICATION_REMOVED',
      'Super Admin',
      'SUCCESS',
      result.message
    );
    showBanner('success', result.message);
  };

  // Quick Action Handler directly from card
  const handleQuickAction = (appId: string, actionType: string, payload?: any) => {
    const app = applications.find((a) => a.id === appId);
    if (!app) return;

    const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';

    if (actionType === 'HEALTH_PROBE') {
      const updatedApps = applications.map((a) => {
        if (a.id === appId) {
          return {
            ...a,
            lastHeartbeat: 'Just now',
            lastHeartbeatTimestamp: Date.now(),
            lastSyncTimestamp: nowStr,
            telemetry: {
              ...a.telemetry,
              latencyMs: Math.max(2, Math.floor(Math.random() * 25) + 4),
            },
            auditHistory: [
              {
                id: `AUD-PRB-${Date.now()}`,
                timestamp: nowStr,
                action: 'HEALTH_PROBE_ACKNOWLEDGED',
                actor: 'Super Admin',
                result: 'SUCCESS' as const,
                details: 'Real-time health check response received within nominal limits.',
              },
              ...a.auditHistory,
            ],
          };
        }
        return a;
      });
      persistApplications(updatedApps);
      onAddAuditLog('HEALTH_PROBE', 'Super Admin', 'SUCCESS', `Dispatched health probe to ${app.name}`);
      showBanner('info', `Dispatched real-time health probe to ${app.name}`);
    } else if (actionType === 'FREEZE' || actionType === 'RESUME') {
      const isNowFrozen = actionType === 'FREEZE';
      const updatedApps = applications.map((a) => {
        if (a.id === appId) {
          return {
            ...a,
            isFrozen: isNowFrozen,
            frozenAt: isNowFrozen ? nowStr : undefined,
            maintenanceState: isNowFrozen ? ('EMERGENCY_FREEZE' as const) : ('NORMAL_OPERATION' as const),
            lastManagementAction: isNowFrozen ? 'Application locked via quick freeze' : 'Application operation resumed',
            lastSyncTimestamp: nowStr,
            auditHistory: [
              {
                id: `AUD-FRZ-${Date.now()}`,
                timestamp: nowStr,
                action: isNowFrozen ? 'QUICK_FREEZE_ACTIVATED' : 'QUICK_RESUME_ACTIVATED',
                actor: 'Super Admin',
                result: 'SUCCESS' as const,
                details: isNowFrozen ? 'Application placed in frozen state.' : 'Application resumed normal queue.',
              },
              ...a.auditHistory,
            ],
          };
        }
        return a;
      });
      persistApplications(updatedApps);
      onAddAuditLog(
        isNowFrozen ? 'APPLICATION_FREEZE' : 'APPLICATION_RESUME',
        'Super Admin',
        'SUCCESS',
        `${app.name} is now ${isNowFrozen ? 'FROZEN' : 'ACTIVE'}`
      );
      showBanner('info', `${app.name} is now ${isNowFrozen ? 'FROZEN' : 'ACTIVE'}`);
    }
  };

  // Handle saving modified app from modal
  const handleUpdateAppFromModal = (updatedApp: M2TrackedApplication) => {
    const updated = applications.map((a) => (a.id === updatedApp.id ? updatedApp : a));
    persistApplications(updated);
    setModalApp(updatedApp);
  };

  // Bulk Operations Execution
  const handleExecuteBulkOperation = async (
    commandType: string,
    payload: any
  ): Promise<M2BulkOperationReport> => {
    const targetApps = applications.filter((a) => selectedAppIds.includes(a.id));
    const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';

    const results: any[] = [];
    let successCount = 0;
    let failureCount = 0;
    let offlineCount = 0;

    const updatedApps = [...applications];

    targetApps.forEach((app) => {
      const idx = updatedApps.findIndex((a) => a.id === app.id);
      const isOffline = app.onlineStatus === 'OFFLINE';

      if (isOffline) {
        offlineCount++;
        results.push({
          appId: app.id,
          regNumber: app.childRegNumber,
          appName: app.name,
          status: 'QUEUED_OFFLINE',
          message: 'Target is currently offline. Command safely buffered into Father Sync Queue.',
          executionMs: 8,
        });

        if (idx !== -1) {
          updatedApps[idx] = {
            ...updatedApps[idx],
            commandQueue: [
              ...updatedApps[idx].commandQueue,
              {
                id: `CMD-BLK-${Date.now()}-${app.childRegNumber}`,
                type: commandType as any,
                targetAppId: app.id,
                targetRegNumber: app.childRegNumber,
                payload,
                status: 'QUEUED_OFFLINE',
                issuedAt: nowStr,
              },
            ],
            auditHistory: [
              {
                id: `AUD-BLK-OFF-${Date.now()}-${app.childRegNumber}`,
                timestamp: nowStr,
                action: `BULK_${commandType}_QUEUED_OFFLINE`,
                actor: 'Super Admin',
                result: 'QUEUED',
                details: `Command buffered into sync queue for offline application ${app.name} (#${app.childRegNumber}).`,
              },
              ...updatedApps[idx].auditHistory,
            ],
          };
        }
      } else {
        successCount++;
        results.push({
          appId: app.id,
          regNumber: app.childRegNumber,
          appName: app.name,
          status: 'SUCCESS',
          message: `Command ${commandType} acknowledged and processed immediately.`,
          executionMs: Math.max(4, Math.floor(Math.random() * 20) + 6),
        });

        if (idx !== -1) {
          let updatedApp = { ...updatedApps[idx] };
          updatedApp.lastSyncTimestamp = nowStr;
          updatedApp.lastManagementAction = `Bulk command executed: ${commandType}`;

          if (commandType === 'UPDATE_VERSION' && payload.targetVersion) {
            updatedApp.appVersion = payload.targetVersion;
            updatedApp.updateState = 'UP_TO_DATE';
          } else if (commandType === 'UPGRADE_TIER' && payload.targetTier) {
            updatedApp.upgradeState = 'UPGRADED_ENTERPRISE';
            updatedApp.appVersion = `${updatedApp.appVersion}-enterprise`;
          } else if (commandType === 'FREEZE') {
            updatedApp.isFrozen = true;
            updatedApp.maintenanceState = 'EMERGENCY_FREEZE';
            updatedApp.frozenAt = nowStr;
          } else if (commandType === 'RESUME') {
            updatedApp.isFrozen = false;
            updatedApp.maintenanceState = 'NORMAL_OPERATION';
            updatedApp.frozenAt = undefined;
          } else if (commandType === 'HEALTH_PROBE') {
            updatedApp.lastHeartbeat = 'Just now';
            updatedApp.lastHeartbeatTimestamp = Date.now();
          }

          updatedApp.auditHistory = [
            {
              id: `AUD-BLK-${Date.now()}-${app.childRegNumber}`,
              timestamp: nowStr,
              action: `BULK_${commandType}_COMPLETED`,
              actor: 'Super Admin (Father Brain)',
              result: 'SUCCESS',
              details: `Bulk command payload executed: ${JSON.stringify(payload)}`,
            },
            ...updatedApp.auditHistory,
          ];

          updatedApps[idx] = updatedApp;
        }
      }
    });

    persistApplications(updatedApps);

    const report: M2BulkOperationReport = {
      id: `BULK-OP-${Date.now().toString().slice(-4)}`,
      commandType,
      targetAppIds: selectedAppIds,
      targetCount: targetApps.length,
      progress: 100,
      results,
      summary: {
        successCount,
        failureCount,
        offlineCount,
      },
      startedAt: nowStr,
      completedAt: nowStr,
      status: failureCount === 0 ? 'COMPLETED' : 'PARTIAL_FAILURE',
    };

    onAddAuditLog(
      `BULK_OPERATION_${commandType}`,
      'Super Admin',
      failureCount === 0 ? 'SUCCESS' : 'WARNING',
      `Executed ${commandType} on ${targetApps.length} applications (${successCount} immediate, ${offlineCount} buffered offline)`
    );

    return report;
  };

  // Register New Child Application
  const handleRegisterNewChild = () => {
    const nextSerial = generateNextChildRegistrationNumber(applications);
    const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';

    const newApp: M2TrackedApplication = {
      id: `APP-${nextSerial}`,
      childRegNumber: nextSerial,
      name: `External Node #${nextSerial}`,
      packageIdentity: `io.m2.child.${nextSerial}`,
      appVersion: 'v1.0.0',
      childTrackerVersion: 'v1.2.0-ct',
      onlineStatus: 'ONLINE',
      lastHeartbeat: 'Just registered',
      lastHeartbeatTimestamp: Date.now(),
      healthStatus: 'HEALTHY',
      environment: 'DEVELOPMENT',
      sourceType: 'EXTERNAL_DEV',
      registrationStatus: 'AUTHORITATIVE_REGISTERED',
      lifecycleState: 'ACTIVE',
      releaseReady: false,
      maintenanceState: 'NORMAL_OPERATION',
      updateState: 'UP_TO_DATE',
      upgradeState: 'STANDARD_TIER',
      lastSyncTimestamp: nowStr,
      lastManagementAction: 'Sequential Registration Certified by Father Tracking Center',
      location: {
        latitude: 37.7749,
        longitude: -122.4194,
        city: 'San Francisco',
        region: 'CA',
        country: 'United States',
        ipAddress: `198.51.100.${Math.floor(Math.random() * 200) + 10}`,
        ispName: 'Direct Peer Cloud Gateway',
      },
      telemetry: {
        cpuUsagePct: 12.0,
        memoryUsagePct: 24.5,
        storageUsagePct: 15.0,
        latencyMs: 14,
        activeSessions: 1,
        errorRatePct: 0.0,
        networkThroughputKbps: 1200,
        uplinkSatelliteNorad: 39166,
      },
      tags: ['New-Child', 'External-Dev', 'Auto-Provisioned'],
      pairingToken: `m2_pair_${nextSerial}_${Math.random().toString(36).substring(2, 14)}`,
      hmacSecretHash: `sha256:${Math.random().toString(36).substring(2, 18)}${Math.random().toString(36).substring(2, 18)}`,
      commandQueue: [],
      auditHistory: [
        {
          id: `AUD-REG-${nextSerial}`,
          timestamp: nowStr,
          action: 'AUTHORITATIVE_CHILD_REGISTERED',
          actor: 'Father Tracking Engine (MOD-011)',
          result: 'SUCCESS',
          details: `Provisioned serial registration #${nextSerial}. Secure pairing token and HMAC key allocated.`,
        },
      ],
      isFrozen: false,
      isProtected: false,
      isChildNode: true,
    };

    const updated = [newApp, ...applications];
    persistApplications(updated);
    onAddAuditLog(
      'APPLICATION_REGISTERED',
      'Father Module',
      'SUCCESS',
      `Registered child application #${nextSerial} (${newApp.name})`
    );
    showBanner('success', `Registered child application #${nextSerial} (${newApp.name})`);
  };

  // Metrics computation
  const metrics = useMemo(() => {
    const total = applications.length;
    const activeApps = applications.filter((a) => a.lifecycleState === 'ACTIVE' || !a.lifecycleState);
    const onlineCount = applications.filter((a) => a.onlineStatus === 'ONLINE').length;
    const offlineCount = applications.filter((a) => a.onlineStatus === 'OFFLINE').length;
    const healthyCount = applications.filter((a) => a.healthStatus === 'HEALTHY').length;
    const needsUpdateCount = applications.filter((a) => a.updateState === 'UPDATE_AVAILABLE').length;
    const frozenCount = applications.filter((a) => a.isFrozen).length;
    const removedCount = applications.filter((a) => a.lifecycleState === 'REMOVED').length;
    const deletedCount = applications.filter((a) => a.lifecycleState === 'DELETED').length;
    const protectedCount = applications.filter((a) => a.isProtected).length;

    return {
      total,
      activeCount: activeApps.length,
      onlineCount,
      offlineCount,
      healthyCount,
      needsUpdateCount,
      frozenCount,
      removedCount,
      deletedCount,
      protectedCount,
    };
  }, [applications]);

  // Filtered & Sorted Application List
  const filteredApps = useMemo(() => {
    return applications
      .filter((app) => {
        // Search query filter (matches name, reg number, package identity, tags, city)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchName = app.name.toLowerCase().includes(q);
          const matchReg = app.childRegNumber.toString().includes(q) || `#${app.childRegNumber}`.includes(q);
          const matchPkg = app.packageIdentity.toLowerCase().includes(q);
          const matchCity = app.location.city.toLowerCase().includes(q);
          const matchTags = app.tags.some((t) => t.toLowerCase().includes(q));

          if (!matchName && !matchReg && !matchPkg && !matchCity && !matchTags) {
            return false;
          }
        }

        // Lifecycle state filter
        if (selectedLifecycleFilter !== 'ALL') {
          if (selectedLifecycleFilter === 'ACTIVE' && app.lifecycleState && app.lifecycleState !== 'ACTIVE') {
            return false;
          }
          if (selectedLifecycleFilter === 'REMOVED' && app.lifecycleState !== 'REMOVED') {
            return false;
          }
          if (selectedLifecycleFilter === 'DELETED' && app.lifecycleState !== 'DELETED') {
            return false;
          }
          if (selectedLifecycleFilter === 'PROTECTED' && !app.isProtected) {
            return false;
          }
        }

        // Env filter
        if (selectedEnvFilter !== 'ALL' && app.environment !== selectedEnvFilter) {
          return false;
        }

        // Source filter
        if (selectedSourceFilter !== 'ALL' && app.sourceType !== selectedSourceFilter) {
          return false;
        }

        // Online status filter
        if (selectedStatusFilter !== 'ALL' && app.onlineStatus !== selectedStatusFilter) {
          return false;
        }

        // Health status filter
        if (selectedHealthFilter !== 'ALL' && app.healthStatus !== selectedHealthFilter) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        let diff = 0;
        if (sortBy === 'regNumber') {
          diff = a.childRegNumber - b.childRegNumber;
        } else if (sortBy === 'name') {
          diff = a.name.localeCompare(b.name);
        } else if (sortBy === 'heartbeat') {
          diff = (b.lastHeartbeatTimestamp || 0) - (a.lastHeartbeatTimestamp || 0);
        } else if (sortBy === 'latency') {
          diff = (a.telemetry?.latencyMs || 0) - (b.telemetry?.latencyMs || 0);
        }
        return sortOrder === 'asc' ? diff : -diff;
      });
  }, [
    applications,
    searchQuery,
    selectedLifecycleFilter,
    selectedEnvFilter,
    selectedSourceFilter,
    selectedStatusFilter,
    selectedHealthFilter,
    sortBy,
    sortOrder,
  ]);

  return (
    <div className="space-y-6">
      {/* Top Banner Message */}
      {actionBanner && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs font-mono animate-in slide-in-from-top-2 duration-200 ${
            actionBanner.type === 'success'
              ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
              : actionBanner.type === 'warning'
              ? 'bg-amber-950/80 border-amber-500/50 text-amber-300'
              : 'bg-cyan-950/80 border-cyan-500/50 text-cyan-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>{actionBanner.message}</span>
          </div>
          <button
            onClick={() => setActionBanner(null)}
            className="text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 8-SECTION NAVIGATION HEADER FOR M2 APPLICATION IDENTITY & SECURE COMMUNICATION CENTER */}
      <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex items-center gap-1.5 overflow-x-auto font-mono text-xs scrollbar-none">
        {[
          { id: 'dashboard', label: '01. Dashboard', icon: LayoutDashboard, badge: 'Default' },
          { id: 'applications', label: '02. App Registry', icon: Layers, badge: `${applications.length}` },
          { id: 'per-app', label: '03. Per-App Monitor', icon: Activity, badge: 'Fleet Nodes' },
          { id: 'registration', label: '04. Registration & Pairing', icon: Key, badge: 'Zero-Trust' },
          { id: 'emergency-isolation', label: '05. Emergency Isolation', icon: Lock, badge: 'Kill-Switch' },
          { id: 'verification', label: '06. Verification Pipeline', icon: ShieldCheck, badge: '7 Stages' },
          { id: 'recovery', label: '07. Incident Recovery', icon: RefreshCw, badge: 'Restore' },
          { id: 'bulk-operations', label: '08. Bulk Operations', icon: Zap, badge: 'Fleet' },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeCenterSection === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveCenterSection(tab.id as any)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl font-bold whitespace-nowrap transition cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* CONDITIONAL SECTION RENDERING */}
      {activeCenterSection === 'dashboard' && (
        <M2IdentityDashboardSection
          applications={applications}
          incidents={incidents}
          onSelectAppForMonitoring={(app) => {
            setSelectedAppForMonitoringId(app.id);
            setActiveCenterSection('per-app');
          }}
          onNavigateToSection={(sec) => setActiveCenterSection(sec as any)}
          onRefreshTelemetry={() => {
            m2ApplicationIdentityService.syncAllApplications(applications);
            showBanner('info', 'Ephemeris telemetry refreshed across all authorized M2 application nodes.');
          }}
        />
      )}

      {activeCenterSection === 'per-app' && (
        <M2PerAppMonitoringSection
          applications={applications}
          selectedAppId={selectedAppForMonitoringId}
          onSelectAppId={setSelectedAppForMonitoringId}
          onRefresh={() => {
            m2ApplicationIdentityService.syncAllApplications(applications);
          }}
        />
      )}

      {activeCenterSection === 'registration' && (
        <M2AppRegistrationPairingSection
          applications={applications}
          onRefresh={() => {
            m2ApplicationIdentityService.syncAllApplications(applications);
          }}
          onSelectAppForMonitoring={(app) => {
            setSelectedAppForMonitoringId(app.id);
            setActiveCenterSection('per-app');
          }}
        />
      )}

      {activeCenterSection === 'emergency-isolation' && (
        <M2EmergencyIsolationSection
          applications={applications}
          incidents={incidents}
          onRefresh={() => {
            m2ApplicationIdentityService.syncAllApplications(applications);
          }}
          onSelectAppForMonitoring={(app) => {
            setSelectedAppForMonitoringId(app.id);
            setActiveCenterSection('per-app');
          }}
        />
      )}

      {activeCenterSection === 'verification' && (
        <M2VerificationPipelineSection applications={applications} />
      )}

      {activeCenterSection === 'recovery' && (
        <M2RecoverySection
          applications={applications}
          onRefresh={() => {
            m2ApplicationIdentityService.syncAllApplications(applications);
          }}
          onSelectAppForMonitoring={(app) => {
            setSelectedAppForMonitoringId(app.id);
            setActiveCenterSection('per-app');
          }}
        />
      )}

      {activeCenterSection === 'bulk-operations' && (
        <M2BulkOperationsPanel
          selectedAppIds={selectedAppIds}
          allApplications={applications}
          onClearSelection={() => setSelectedAppIds([])}
          onSelectAll={() => setSelectedAppIds(applications.map((a) => a.id))}
          onSelectByFilter={(filterType) => {
            if (filterType === 'production') {
              setSelectedAppIds(applications.filter((a) => a.environment === 'PRODUCTION').map((a) => a.id));
            } else if (filterType === 'online') {
              setSelectedAppIds(applications.filter((a) => a.onlineStatus === 'ONLINE').map((a) => a.id));
            } else if (filterType === 'offline') {
              setSelectedAppIds(applications.filter((a) => a.onlineStatus === 'OFFLINE').map((a) => a.id));
            } else if (filterType === 'needs_update') {
              setSelectedAppIds(applications.filter((a) => a.updateState === 'UPDATE_AVAILABLE').map((a) => a.id));
            }
          }}
          onExecuteBulkOperation={handleExecuteBulkOperation}
        />
      )}

      {activeCenterSection === 'applications' && (
        <>
          {/* Top Authoritative Banner & Stats HUD */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 border border-cyan-500/40 shadow-xl space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                <Radio className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-bold text-slate-100 tracking-tight">
                M2 Application Tracking Center
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                Father Core Active
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Authoritative Registry & Control Hub • Sequential Child Registration Numbers • Controlled Lifecycle Governance
            </p>
          </div>

          {/* Father Node Status & Heartbeat Monitor */}
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-slate-300 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-cyan-400" />
              <span>Father Node: M2-CORE-7712</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Ephemeris Sync: Locked</span>
            </span>
          </div>
        </div>

        {/* 6-Column Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Total Registered Apps */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>TOTAL APPS</span>
            </div>
            <div className="text-xl font-bold font-mono text-slate-100 mt-1">{metrics.total}</div>
            <div className="text-[10px] text-slate-500 font-mono mt-0.5">Authoritative Registry</div>
          </div>

          {/* Online Fleet */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              <span>ONLINE FLEET</span>
            </div>
            <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
              {metrics.onlineCount} / {metrics.total}
            </div>
            <div className="text-[10px] text-emerald-500/80 font-mono mt-0.5">Streaming Ephemeris</div>
          </div>

          {/* Protected Infrastructure */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
              <span>PROTECTED CORE</span>
            </div>
            <div className="text-xl font-bold font-mono text-indigo-300 mt-1">{metrics.protectedCount}</div>
            <div className="text-[10px] text-indigo-400/80 font-mono mt-0.5">Immune to Delete</div>
          </div>

          {/* Healthy Status */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
              <span>HEALTHY NODES</span>
            </div>
            <div className="text-xl font-bold font-mono text-teal-300 mt-1">{metrics.healthyCount}</div>
            <div className="text-[10px] text-slate-500 font-mono mt-0.5">Telemetry Nominal</div>
          </div>

          {/* Removed Tombstones */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span>REMOVED / INACTIVE</span>
            </div>
            <div className="text-xl font-bold font-mono text-amber-400 mt-1">{metrics.removedCount}</div>
            <div className="text-[10px] text-amber-500/80 font-mono mt-0.5">Deregistered Nodes</div>
          </div>

          {/* Permanent Deleted Tombstones */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>DELETED TOMBSTONES</span>
            </div>
            <div className="text-xl font-bold font-mono text-rose-400 mt-1">{metrics.deletedCount}</div>
            <div className="text-[10px] text-rose-500/80 font-mono mt-0.5">Checkpoint Verified</div>
          </div>
        </div>

        {/* Global Action Hub: Register New Child & Quick Toggles */}
        <div className="flex items-center justify-between flex-wrap gap-3 pt-3 border-t border-slate-800/80">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <button
              id="btn-register-new-child-app"
              onClick={handleRegisterNewChild}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Register New Child Application</span>
            </button>

            <button
              onClick={() => handleSelectByFilter('production')}
              className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-mono transition-colors cursor-pointer border border-slate-700/80"
            >
              Select Production ({applications.filter((a) => a.environment === 'PRODUCTION').length})
            </button>

            <button
              onClick={() => handleSelectByFilter('online')}
              className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-mono transition-colors cursor-pointer border border-slate-700/80"
            >
              Select Online ({metrics.onlineCount})
            </button>

            <button
              onClick={() => handleSelectByFilter('needs_update')}
              className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-mono transition-colors cursor-pointer border border-slate-700/80"
            >
              Needs Update ({metrics.needsUpdateCount})
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <span>Next Auto-Serial:</span>
            <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300 font-bold font-mono">
              #{generateNextChildRegistrationNumber(applications)}
            </span>
          </div>
        </div>
      </div>

      {/* Bulk Operations Engine Panel */}
      <M2BulkOperationsPanel
        selectedAppIds={selectedAppIds}
        allApplications={applications}
        onClearSelection={handleClearSelection}
        onSelectAll={handleSelectAll}
        onSelectByFilter={handleSelectByFilter}
        onExecuteBulkOperation={handleExecuteBulkOperation}
      />

      {/* Search, Filter & Sort Controls */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[280px]">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, #serial (e.g. 1850), package ID, tag, or city..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>

          {/* Filters Row */}
          <div className="flex items-center gap-2 flex-wrap text-xs">
            {/* Lifecycle State Filter */}
            <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1 text-slate-300">
              <span className="text-slate-500 text-[11px] font-mono">Lifecycle:</span>
              <select
                value={selectedLifecycleFilter}
                onChange={(e) => setSelectedLifecycleFilter(e.target.value)}
                className="bg-transparent text-xs font-mono text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="ALL">ALL STATES</option>
                <option value="ACTIVE">ACTIVE FLEET ONLY</option>
                <option value="PROTECTED">PROTECTED CORE ONLY</option>
                <option value="REMOVED">REMOVED / INACTIVE</option>
                <option value="DELETED">DELETED TOMBSTONES</option>
              </select>
            </div>

            {/* Environment Filter */}
            <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1 text-slate-300">
              <span className="text-slate-500 text-[11px] font-mono">Env:</span>
              <select
                value={selectedEnvFilter}
                onChange={(e) => setSelectedEnvFilter(e.target.value)}
                className="bg-transparent text-xs font-mono text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="ALL">ALL ENVS</option>
                <option value="PRODUCTION">PRODUCTION</option>
                <option value="STAGING">STAGING</option>
                <option value="EDGE_CLUSTER">EDGE CLUSTER</option>
                <option value="AIR_GAPPED">AIR-GAPPED</option>
                <option value="DEVELOPMENT">DEVELOPMENT</option>
              </select>
            </div>

            {/* Source Filter */}
            <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1 text-slate-300">
              <span className="text-slate-500 text-[11px] font-mono">Source:</span>
              <select
                value={selectedSourceFilter}
                onChange={(e) => setSelectedSourceFilter(e.target.value)}
                className="bg-transparent text-xs font-mono text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="ALL">ALL SOURCES</option>
                <option value="INTERNAL_M2">INTERNAL M2</option>
                <option value="EXTERNAL_DEV">EXTERNAL DEV</option>
                <option value="EXTERNAL_INSTALLED">EXT INSTALLED</option>
                <option value="LEGACY_EXISTING">LEGACY EXISTING</option>
              </select>
            </div>

            {/* Online Status Filter */}
            <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1 text-slate-300">
              <span className="text-slate-500 text-[11px] font-mono">Status:</span>
              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="bg-transparent text-xs font-mono text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="ALL">ALL STATUSES</option>
                <option value="ONLINE">ONLINE ONLY</option>
                <option value="OFFLINE">OFFLINE ONLY</option>
                <option value="STANDBY">STANDBY</option>
              </select>
            </div>

            {/* Sort Order Selector */}
            <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1 text-slate-300">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs font-mono text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="regNumber">Reg Serial #</option>
                <option value="name">App Name</option>
                <option value="heartbeat">Recent Heartbeat</option>
                <option value="latency">Lowest Latency</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="text-cyan-400 font-mono text-[10px] pl-1 cursor-pointer"
                title="Toggle sort direction"
              >
                {sortOrder === 'asc' ? '▲' : '▼'}
              </button>
            </div>
          </div>
        </div>

        {/* Filter Summary & Total Matching */}
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-1">
          <span>Showing {filteredApps.length} of {applications.length} tracked applications</span>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-cyan-400 hover:underline cursor-pointer"
            >
              Clear Search Query
            </button>
          )}
        </div>
      </div>

      {/* Application Cards Grid */}
      {filteredApps.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-200">No Tracked Applications Match</h3>
          <p className="text-xs text-slate-400 font-mono max-w-md mx-auto">
            No applications match your active search filter. Reset filters to view all registered child applications.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredApps.map((app) => (
            <M2ApplicationCard
              key={app.id}
              app={app}
              isSelected={selectedAppIds.includes(app.id)}
              onToggleSelect={handleToggleSelect}
              onOpenControlModal={handleOpenControlModal}
              onOpenLifecycleModal={handleOpenLifecycleModal}
              onQuickAction={handleQuickAction}
            />
          ))}
        </div>
      )}
        </>
      )}

      {/* In-Depth Application Control Modal */}
      {modalApp && (
        <M2ApplicationControlModal
          app={modalApp}
          initialTab={modalInitialTab}
          onClose={() => setModalApp(null)}
          onUpdateApp={handleUpdateAppFromModal}
          onAddAuditLog={(appId, action, result, details) => {
            onAddAuditLog(action, 'Super Admin', result, details);
          }}
        />
      )}

      {/* Controlled Lifecycle Action Modal (REMOVE / DELETE) */}
      {lifecycleModalState && (
        <M2LifecycleActionModal
          app={lifecycleModalState.app}
          actionType={lifecycleModalState.actionType}
          allApps={applications}
          onClose={() => setLifecycleModalState(null)}
          onSuccess={handleLifecycleSuccess}
        />
      )}
    </div>
  );
};
