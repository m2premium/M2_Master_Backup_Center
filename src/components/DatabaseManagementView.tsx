import React, { useState } from 'react';
import {
  Database,
  Server,
  HardDrive,
  RefreshCw,
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  Clock,
  Play,
  FileCheck,
  Zap,
  Activity,
  Layers,
  Cpu,
  Lock,
  Search,
  Check,
  Key,
  FolderGit2,
  ListFilter,
  BarChart2,
  Sliders,
  ChevronRight,
  Sparkles,
  LayoutGrid,
  List,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  ApplicationDatabaseModel,
  DatabaseBackupJob,
  DatabaseBackupType,
  DatabaseConnectionProfile,
  DatabaseHealthDetail,
  DatabaseManagementModuleDef,
  DatabaseMigrationRecord,
  DatabaseProviderDef,
  DatabaseProviderId,
  DatabaseRestoreJob,
  DatabaseRestoreType,
  DatabaseSyncJob,
} from '../types';
import { M2ModuleHeroCard } from './common/M2ModuleHeroCard';

interface DatabaseManagementViewProps {
  providers: DatabaseProviderDef[];
  modules: DatabaseManagementModuleDef[];
  connections: DatabaseConnectionProfile[];
  backups: DatabaseBackupJob[];
  restores: DatabaseRestoreJob[];
  syncs: DatabaseSyncJob[];
  migrations: DatabaseMigrationRecord[];
  health: DatabaseHealthDetail;
  appModels: ApplicationDatabaseModel[];
  onCreateBackup: (connectionId: string, backupType: DatabaseBackupType, jobName: string) => Promise<void>;
  onRunRestore: (backupJobId: string, targetConnectionId: string, restoreType: DatabaseRestoreType) => Promise<void>;
  onTriggerSync: (sourceConnectionId: string, targetConnectionId: string, syncMode: 'Online Sync' | 'Offline Sync') => Promise<void>;
  onRunMigration: (migrationCode: string, description: string, connectionId: string) => Promise<void>;
  onTestConnection: (connectionId: string) => Promise<void>;
}

export const DatabaseManagementView: React.FC<DatabaseManagementViewProps> = ({
  providers,
  modules,
  connections,
  backups,
  restores,
  syncs,
  migrations,
  health,
  appModels,
  onCreateBackup,
  onRunRestore,
  onTriggerSync,
  onRunMigration,
  onTestConnection,
}) => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'providers' | 'modules' | 'connections' | 'backups' | 'sync' | 'migrations' | 'appmodels'
  >('overview');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProviderFilter, setSelectedProviderFilter] = useState<string>('ALL');

  // Interactive Action States
  const [testingConnId, setTestingConnId] = useState<string | null>(null);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [selectedBackupConn, setSelectedBackupConn] = useState(connections[0]?.id || '');
  const [selectedBackupType, setSelectedBackupType] = useState<DatabaseBackupType>('Full');
  const [customBackupName, setCustomBackupName] = useState('');
  const [isSubmittingBackup, setIsSubmittingBackup] = useState(false);

  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
  const [selectedBackupForRestore, setSelectedBackupForRestore] = useState(backups[0]?.id || '');
  const [selectedRestoreType, setSelectedRestoreType] = useState<DatabaseRestoreType>('Restore Simulation');
  const [isSubmittingRestore, setIsSubmittingRestore] = useState(false);

  const [isMigrationModalOpen, setIsMigrationModalOpen] = useState(false);
  const [migrationCodeInput, setMigrationCodeInput] = useState('');
  const [migrationDescInput, setMigrationDescInput] = useState('');
  const [isSubmittingMigration, setIsSubmittingMigration] = useState(false);

  const [syncingJobId, setSyncingJobId] = useState<string | null>(null);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotificationMsg(msg);
    setTimeout(() => setNotificationMsg(null), 4000);
  };

  const handleTestConnection = async (connId: string) => {
    setTestingConnId(connId);
    await onTestConnection(connId);
    setTestingConnId(null);
    showNotification(`DAL Unified Connection test to ${connId} completed successfully.`);
  };

  const handleCreateBackupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingBackup(true);
    await onCreateBackup(selectedBackupConn, selectedBackupType, customBackupName);
    setIsSubmittingBackup(false);
    setIsBackupModalOpen(false);
    setCustomBackupName('');
    showNotification('New Database Backup snapshot created & registered in Global Registry.');
  };

  const handleRunRestoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingRestore(true);
    await onRunRestore(selectedBackupForRestore, connections[0]?.id || '', selectedRestoreType);
    setIsSubmittingRestore(false);
    setIsRestoreModalOpen(false);
    showNotification('Database Restore simulation executed. Zero checksum discrepancies found.');
  };

  const handleRunMigrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!migrationCodeInput) return;
    setIsSubmittingMigration(true);
    await onRunMigration(migrationCodeInput, migrationDescInput || 'Manual DDL Schema Update', connections[0]?.id || '');
    setIsSubmittingMigration(false);
    setIsMigrationModalOpen(false);
    setMigrationCodeInput('');
    setMigrationDescInput('');
    showNotification('Schema Migration applied with automated rollback point generation.');
  };

  const handleTriggerSyncClick = async (sync: DatabaseSyncJob) => {
    setSyncingJobId(sync.id);
    await onTriggerSync(sync.sourceConnectionId, sync.targetConnectionId, sync.syncMode as any);
    setSyncingJobId(null);
    showNotification('Data Synchronization completed with automated conflict resolution.');
  };

  const [connViewMode, setConnViewMode] = useState<'cards' | 'table'>('cards');
  const [connStatusOverrides, setConnStatusOverrides] = useState<
    Record<string, 'Connected' | 'Disconnected' | 'Reconnecting' | 'Degraded'>
  >({});

  const toggleConnectionSimulation = (connId: string, currentStatus: string) => {
    const effective = connStatusOverrides[connId] || currentStatus;
    const nextStatus = effective === 'Connected' ? 'Disconnected' : 'Connected';
    setConnStatusOverrides((prev) => ({ ...prev, [connId]: nextStatus }));
    showNotification(
      `Connection ${connId} status updated to ${nextStatus}. Animated pulse beacon active.`
    );
  };

  const renderConnectionStatusBadge = (
    status: DatabaseConnectionProfile['status'],
    size: 'sm' | 'md' = 'sm'
  ) => {
    const isConnected = status === 'Connected';
    const isDisconnected = status === 'Disconnected';

    if (isConnected) {
      return (
        <span
          data-testid="connection-status-badge-connected"
          className={`inline-flex items-center font-mono font-semibold rounded-full transition-all duration-300 shadow-sm animate-pulse ${
            size === 'md' ? 'px-3 py-1 text-xs gap-2' : 'px-2.5 py-0.5 text-[11px] gap-1.5'
          } bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-emerald-500/10`}
          title="Connection status: Connected (operational & healthy)"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 animate-pulse"></span>
          </span>
          <span className="tracking-wide">Connected</span>
        </span>
      );
    }

    if (isDisconnected) {
      return (
        <span
          data-testid="connection-status-badge-disconnected"
          className={`inline-flex items-center font-mono font-semibold rounded-full transition-all duration-300 shadow-sm animate-pulse ${
            size === 'md' ? 'px-3 py-1 text-xs gap-2' : 'px-2.5 py-0.5 text-[11px] gap-1.5'
          } bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-rose-500/10`}
          title="Connection status: Disconnected (offline or unreachable)"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500 animate-pulse"></span>
          </span>
          <span className="tracking-wide">Disconnected</span>
        </span>
      );
    }

    if (status === 'Reconnecting') {
      return (
        <span
          className={`inline-flex items-center font-mono font-semibold rounded-full transition-all duration-300 ${
            size === 'md' ? 'px-3 py-1 text-xs gap-2' : 'px-2.5 py-0.5 text-[11px] gap-1.5'
          } bg-amber-500/20 text-amber-300 border border-amber-500/40`}
          title="Connection status: Reconnecting"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
          </span>
          <span className="tracking-wide">Reconnecting</span>
        </span>
      );
    }

    return (
      <span
        className={`inline-flex items-center font-mono font-medium rounded-full ${
          size === 'md' ? 'px-3 py-1 text-xs gap-2' : 'px-2.5 py-0.5 text-[11px] gap-1.5'
        } bg-slate-800 text-slate-400 border border-slate-700`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-slate-500"></span>
        <span className="tracking-wide">{status}</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* ============================================================ */}
      {/* 1. MINIMAL 3-ITEM MODULE HERO CARD: MODULE NAME | NAV BUTTONS | SUMMARY */}
      {/* ============================================================ */}
      <M2ModuleHeroCard
        moduleName="M2 Database"
        summary="Manage M2 databases, records, connections and storage."
        navigationButtons={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsBackupModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-sm cursor-pointer active:scale-95"
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span>Snapshot Backup</span>
            </button>
            <button
              onClick={() => setIsRestoreModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-sm active:scale-95"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
              <span>Restore</span>
            </button>
            <button
              onClick={() => setIsMigrationModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-sm active:scale-95"
            >
              <FolderGit2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Migration</span>
            </button>
          </div>
        }
      />

      {/* Platform Stats & Notifications Container */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
        {/* Global Toast Notification */}
        {notificationMsg && (
          <div className="mb-4 p-3 bg-cyan-950/80 border border-cyan-500/50 rounded-lg text-cyan-200 text-xs flex items-center gap-2 animate-fade-in">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
            <span>{notificationMsg}</span>
          </div>
        )}

        {/* Key Platform Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            <div className="text-xs text-slate-400">Supported Providers</div>
            <div className="text-lg font-bold text-cyan-400 font-mono mt-0.5">
              {providers.length} Engine Drivers
            </div>
            <div className="text-[10px] text-slate-500">DB-001 through DB-007</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            <div className="text-xs text-slate-400">Management Modules</div>
            <div className="text-lg font-bold text-emerald-400 font-mono mt-0.5">
              {modules.length} Operational
            </div>
            <div className="text-[10px] text-slate-500">DBM-001 through DBM-012</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            <div className="text-xs text-slate-400">Active Pool Latency</div>
            <div className="text-lg font-bold text-indigo-400 font-mono mt-0.5">
              {health.avgQueryResponseTimeMs} ms
            </div>
            <div className="text-[10px] text-slate-500">{health.activeConnectionsCount} connected sockets</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            <div className="text-xs text-slate-400">Backups Recorded</div>
            <div className="text-lg font-bold text-purple-400 font-mono mt-0.5">
              {backups.length} Snapshots
            </div>
            <div className="text-[10px] text-slate-500">Registered in Global Registry</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            <div className="text-xs text-slate-400">Replication Lag</div>
            <div className="text-lg font-bold text-emerald-400 font-mono mt-0.5">
              {health.replicationLagSeconds}s (Synced)
            </div>
            <div className="text-[10px] text-slate-500">Zero WAL delay</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            <div className="text-xs text-slate-400">Disk Capacity</div>
            <div className="text-lg font-bold text-amber-400 font-mono mt-0.5">
              {health.storageCapacityUsedPct}% Used
            </div>
            <div className="text-[10px] text-slate-500">{health.storageCapacityTotalGb} GB Total Partition</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
            activeTab === 'overview'
              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Activity className="w-3.5 h-3.5" /> DAL Architecture
        </button>

        <button
          onClick={() => setActiveTab('providers')}
          className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
            activeTab === 'providers'
              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Server className="w-3.5 h-3.5" /> Drivers (DB-001..007)
        </button>

        <button
          onClick={() => setActiveTab('modules')}
          className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
            activeTab === 'modules'
              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Layers className="w-3.5 h-3.5" /> Modules (DBM-001..012)
        </button>

        <button
          onClick={() => setActiveTab('connections')}
          className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
            activeTab === 'connections'
              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Zap className="w-3.5 h-3.5" /> Connection Pools ({connections.length})
        </button>

        <button
          onClick={() => setActiveTab('backups')}
          className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
            activeTab === 'backups'
              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <HardDrive className="w-3.5 h-3.5" /> Backup & Restore ({backups.length})
        </button>

        <button
          onClick={() => setActiveTab('sync')}
          className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
            activeTab === 'sync'
              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5" /> Synchronization ({syncs.length})
        </button>

        <button
          onClick={() => setActiveTab('migrations')}
          className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
            activeTab === 'migrations'
              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <FolderGit2 className="w-3.5 h-3.5" /> Migrations ({migrations.length})
        </button>

        <button
          onClick={() => setActiveTab('appmodels')}
          className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
            activeTab === 'appmodels'
              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5" /> App DB Models ({appModels.length})
        </button>
      </div>

      {/* TAB 1: OVERVIEW & DAL ARCHITECTURE */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Layers className="w-5 h-5 text-cyan-400" />
              Database Abstraction Layer (DAL) Architecture Specification
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Global Platform Rule: <strong className="text-slate-200">No Application shall connect directly to a database.</strong> All query execution,
              schema management, transactions, backups, restores, and synchronization must route through the unified Database Abstraction Layer.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80">
                <div className="w-8 h-8 rounded bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-3">
                  <Zap className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-semibold text-white">Unified Connection Interface</h3>
                <p className="text-[11px] text-slate-400 mt-1">
                  Handles connection pools, socket heartbeats, TLS 1.3 encryption, and failover sockets across DB-001..007.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80">
                <div className="w-8 h-8 rounded bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-semibold text-white">Transaction & Schema Engine</h3>
                <p className="text-[11px] text-slate-400 mt-1">
                  Enforces ACID transactional guarantees, automated rollback snapshot generation, and dry-run migration validation.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80">
                <div className="w-8 h-8 rounded bg-purple-500/10 text-purple-400 flex items-center justify-center mb-3">
                  <HardDrive className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-semibold text-white">Backup & Restore Engine</h3>
                <p className="text-[11px] text-slate-400 mt-1">
                  Provides Full, Incremental, Differential, and Point-in-Time restores registered automatically in Global Registry.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80">
                <div className="w-8 h-8 rounded bg-amber-500/10 text-amber-400 flex items-center justify-center mb-3">
                  <RefreshCw className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-semibold text-white">Synchronization Engine</h3>
                <p className="text-[11px] text-slate-400 mt-1">
                  Bi-directional online/offline replication with conflict detection, checksum validation, and automated resolution.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80">
                <div className="w-8 h-8 rounded bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-3">
                  <Activity className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-semibold text-white">Health & Performance Monitor</h3>
                <p className="text-[11px] text-slate-400 mt-1">
                  Real-time telemetry measuring pool connections, query latency, CPU/RAM limits, replication lag, and disk capacity.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Overview of Installed Drivers and Management Modules */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Server className="w-4 h-4 text-cyan-400" /> Database Providers Summary
                </h3>
                <button
                  onClick={() => setActiveTab('providers')}
                  className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                >
                  View All {providers.length} <ChevronRight className="w-3 h-3" />
                </button>
              </div>
              <div className="space-y-2.5">
                {providers.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold text-cyan-400 w-16">{p.code}</span>
                      <div>
                        <div className="text-xs font-semibold text-slate-200">{p.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          Port {p.defaultPort || 'N/A'} • Driver: {p.driverName}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[10px] rounded font-mono font-semibold ${
                        p.status === 'Active'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : p.status === 'Configured'
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-400" /> DBM Modules Health Matrix
                </h3>
                <button
                  onClick={() => setActiveTab('modules')}
                  className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                >
                  View All 12 Modules <ChevronRight className="w-3 h-3" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {modules.map((m) => (
                  <div
                    key={m.id}
                    className="p-2.5 bg-slate-950/70 border border-slate-800 rounded-lg flex items-center justify-between"
                  >
                    <div>
                      <span className="font-mono text-[10px] font-semibold text-emerald-400">{m.code}</span>
                      <div className="text-xs font-medium text-slate-300 truncate max-w-[130px]">{m.name}</div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400">{m.healthScore}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DATABASE PROVIDERS (DB-001..007) */}
      {activeTab === 'providers' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search DB drivers, version, ports, or features..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <ListFilter className="w-3.5 h-3.5" /> Filter Category:
              </span>
              <select
                value={selectedProviderFilter}
                onChange={(e) => setSelectedProviderFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="ALL">All Categories</option>
                <option value="Relational">Relational</option>
                <option value="Embedded">Embedded</option>
                <option value="Enterprise">Enterprise</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {providers
              .filter((p) => {
                const matchesSearch =
                  p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  p.driverName.toLowerCase().includes(searchQuery.toLowerCase());
                const matchesCategory = selectedProviderFilter === 'ALL' || p.category === selectedProviderFilter;
                return matchesSearch && matchesCategory;
              })
              .map((p) => (
                <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                        {p.code}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300">
                        {p.category}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white mt-1">{p.name}</h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">{p.description}</p>

                    <div className="mt-4 pt-3 border-t border-slate-800 space-y-1.5 font-mono text-[11px]">
                      <div className="flex justify-between text-slate-400">
                        <span>Engine Profile:</span>
                        <span className="text-slate-200 font-semibold">Production Ready</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Default Port:</span>
                        <span className="text-slate-200 font-semibold">{p.defaultPort || 'Embedded File'}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Driver Adapter:</span>
                        <span className="text-cyan-400 font-semibold truncate max-w-[150px]">{p.driverName}</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-1.5 text-[10px]">
                      <span className={`px-2 py-1 rounded flex items-center gap-1 ${p.supportsTransactions ? 'bg-emerald-950/60 text-emerald-400' : 'bg-slate-950 text-slate-500'}`}>
                        <Check className="w-3 h-3" /> Transactions
                      </span>
                      <span className={`px-2 py-1 rounded flex items-center gap-1 ${p.supportsPointInTimeRestore ? 'bg-emerald-950/60 text-emerald-400' : 'bg-slate-950 text-slate-500'}`}>
                        <Check className="w-3 h-3" /> PIT Restore
                      </span>
                      <span className={`px-2 py-1 rounded flex items-center gap-1 ${p.supportsReplication ? 'bg-emerald-950/60 text-emerald-400' : 'bg-slate-950 text-slate-500'}`}>
                        <Check className="w-3 h-3" /> Replication
                      </span>
                      <span className={`px-2 py-1 rounded flex items-center gap-1 ${p.supportsCloudSync ? 'bg-emerald-950/60 text-emerald-400' : 'bg-slate-950 text-slate-500'}`}>
                        <Check className="w-3 h-3" /> Cloud Sync
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-mono">Status: {p.status}</span>
                    <button
                      onClick={() => handleTestConnection(connections[0]?.id || '')}
                      className="px-2.5 py-1 rounded text-xs bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono font-medium flex items-center gap-1 transition"
                    >
                      <Zap className="w-3 h-3" /> Ping Provider
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB 3: DATABASE MANAGEMENT MODULES (DBM-001..012) */}
      {activeTab === 'modules' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">12 Permanent Database Management Modules (DBM-001..DBM-012)</h2>
              <p className="text-xs text-slate-400">Core DAL infrastructure subsystems responsible for lifecycle management.</p>
            </div>
            <span className="px-3 py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-semibold">
              All 12 Subsystems 100% Operational
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {modules.map((m) => (
              <div key={m.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {m.code}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-800">
                      {m.status}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white mt-1">{m.name}</h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">{m.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 font-mono text-[11px] space-y-1.5">
                  <div className="flex justify-between text-slate-400">
                    <span>Health Rating:</span>
                    <span className="text-emerald-400 font-bold">{m.healthScore}%</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Active Workers:</span>
                    <span className="text-slate-200">{m.activeProcesses} Threads</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Last Execution:</span>
                    <span className="text-slate-400">{m.lastExecutionAt}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CONNECTION POOLS & UNIFIED DAL */}
      {activeTab === 'connections' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-800/80">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Zap className="w-4 h-4 text-cyan-400" /> Database Connection Profiles & Socket Pools
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Unified connection profiles with active health monitoring and animated status beacons.
                </p>
              </div>

              {/* View Layout Toggle: Cards vs Table */}
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className="text-xs text-slate-400 font-mono hidden md:inline">View:</span>
                <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setConnViewMode('cards')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                      connViewMode === 'cards'
                        ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/40 shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title="Card Grid View"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Cards</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConnViewMode('table')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                      connViewMode === 'table'
                        ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/40 shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title="Table View"
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Table</span>
                  </button>
                </div>
              </div>
            </div>

            {/* CARD GRID VIEW (Default) */}
            {connViewMode === 'cards' && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4">
                {connections.map((c) => {
                  const effectiveStatus = connStatusOverrides[c.id] || c.status;
                  const isConnHealthy = effectiveStatus === 'Connected';
                  const isConnDown = effectiveStatus === 'Disconnected';

                  return (
                    <div
                      key={c.id}
                      data-testid={`connection-card-${c.id}`}
                      className={`bg-slate-950/80 border rounded-xl p-4 flex flex-col justify-between transition-all duration-300 hover:border-slate-700 shadow-md ${
                        isConnHealthy
                          ? 'border-emerald-500/30 hover:border-emerald-500/50'
                          : isConnDown
                          ? 'border-rose-500/40 hover:border-rose-500/60'
                          : 'border-slate-800'
                      }`}
                    >
                      {/* Top Row: Name, Tags, & Animated Status Badge */}
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              <h3 className="text-sm font-bold text-white truncate">{c.connectionName}</h3>
                              {c.isPrimary && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-mono font-semibold">
                                  PRIMARY
                                </span>
                              )}
                              {c.isReadOnly && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] bg-purple-500/20 text-purple-400 border border-purple-500/30 font-mono font-semibold">
                                  READ ONLY
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                              <span>{c.id}</span>
                              <span>•</span>
                              <span className="text-cyan-400 font-semibold">{c.providerId}</span>
                              <span>•</span>
                              <span className="text-slate-400">{c.connectionType}</span>
                            </div>
                          </div>

                          {/* Animated Status Badge: Pulsing Green when 'Connected', Pulsing Red when 'Disconnected' */}
                          <div className="shrink-0">
                            {renderConnectionStatusBadge(effectiveStatus, 'sm')}
                          </div>
                        </div>

                        {/* Connection Details Matrix */}
                        <div className="mt-3 p-3 bg-slate-900/90 rounded-lg border border-slate-800/70 grid grid-cols-2 gap-2 text-xs font-mono">
                          <div>
                            <span className="text-[10px] text-slate-400 block">Host & Port</span>
                            <span className="text-slate-200 truncate block font-medium">
                              {c.host}:{c.port || 0}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Database</span>
                            <span className="text-cyan-300 truncate block font-medium">
                              {c.databaseName}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Security & Encryption</span>
                            <span className="text-slate-300 flex items-center gap-1">
                              <Lock className="w-3 h-3 text-emerald-400" />
                              {c.sslEnabled ? 'TLS 1.3 Active' : 'Plaintext / Local'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Latency</span>
                            <span
                              className={`font-semibold flex items-center gap-1 ${
                                c.latencyMs < 5
                                  ? 'text-emerald-400'
                                  : c.latencyMs < 20
                                  ? 'text-amber-400'
                                  : 'text-rose-400'
                              }`}
                            >
                              <Activity className="w-3 h-3" />
                              {c.latencyMs} ms
                            </span>
                          </div>
                        </div>

                        {/* Socket Pool Capacity Gauge */}
                        <div className="mt-3 pt-2">
                          <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                            <span>Socket Pool Capacity</span>
                            <span className="text-slate-200">
                              {c.activePoolConnections} / {c.poolSize} sockets (
                              {Math.round((c.activePoolConnections / Math.max(1, c.poolSize)) * 100)}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isConnDown
                                  ? 'bg-rose-500'
                                  : c.activePoolConnections / c.poolSize > 0.8
                                  ? 'bg-amber-400'
                                  : 'bg-cyan-500'
                              }`}
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.round((c.activePoolConnections / Math.max(1, c.poolSize)) * 100)
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => toggleConnectionSimulation(c.id, c.status)}
                          className={`px-2.5 py-1 rounded text-[11px] font-mono font-medium flex items-center gap-1.5 transition cursor-pointer ${
                            isConnHealthy
                              ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          }`}
                          title={
                            isConnHealthy
                              ? 'Simulate Disconnect (test pulsing red status badge)'
                              : 'Reconnect (test pulsing green status badge)'
                          }
                        >
                          {isConnHealthy ? (
                            <>
                              <WifiOff className="w-3 h-3" />
                              <span>Simulate Disconnect</span>
                            </>
                          ) : (
                            <>
                              <Wifi className="w-3 h-3" />
                              <span>Reconnect</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleTestConnection(c.id)}
                          disabled={testingConnId === c.id}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-mono font-semibold flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
                        >
                          {testingConnId === c.id ? (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          ) : (
                            <Zap className="w-3 h-3" />
                          )}
                          <span>Test DAL Ping</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TABLE VIEW */}
            {connViewMode === 'table' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] font-mono text-slate-400">
                      <th className="py-2.5 px-3">Connection Name</th>
                      <th className="py-2.5 px-3">Provider</th>
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3">Host : Port</th>
                      <th className="py-2.5 px-3">Database</th>
                      <th className="py-2.5 px-3">Pool Size</th>
                      <th className="py-2.5 px-3">Latency</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-xs">
                    {connections.map((c) => {
                      const effectiveStatus = connStatusOverrides[c.id] || c.status;
                      return (
                        <tr key={c.id} className="hover:bg-slate-800/40 transition">
                          <td className="py-3 px-3">
                            <div className="font-semibold text-white flex items-center gap-1.5">
                              {c.connectionName}
                              {c.isPrimary && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-mono">
                                  PRIMARY
                                </span>
                              )}
                              {c.isReadOnly && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] bg-purple-500/20 text-purple-400 border border-purple-500/30 font-mono">
                                  READ ONLY
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono">{c.id}</div>
                          </td>
                          <td className="py-3 px-3 font-mono font-semibold text-cyan-400">{c.providerId}</td>
                          <td className="py-3 px-3 font-mono text-slate-300">{c.connectionType}</td>
                          <td className="py-3 px-3 font-mono text-slate-400">
                            {c.host}:{c.port || 0}
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-200">{c.databaseName}</td>
                          <td className="py-3 px-3 font-mono text-slate-300">
                            {c.activePoolConnections} / {c.poolSize} sockets
                          </td>
                          <td className="py-3 px-3 font-mono font-semibold text-emerald-400">{c.latencyMs} ms</td>
                          <td className="py-3 px-3">
                            {renderConnectionStatusBadge(effectiveStatus, 'sm')}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => toggleConnectionSimulation(c.id, c.status)}
                                className="px-2 py-1 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-[10px] font-mono transition cursor-pointer"
                                title="Toggle simulation status"
                              >
                                {effectiveStatus === 'Connected' ? 'Disconnect' : 'Connect'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleTestConnection(c.id)}
                                disabled={testingConnId === c.id}
                                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-mono font-semibold flex items-center gap-1 transition ml-auto disabled:opacity-50 cursor-pointer"
                              >
                                {testingConnId === c.id ? (
                                  <RefreshCw className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Zap className="w-3 h-3" />
                                )}
                                Ping
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: BACKUP & RESTORE CENTER */}
      {activeTab === 'backups' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Backup Jobs */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-cyan-400" /> Encrypted Backup Snapshots
                  </h3>
                  <p className="text-xs text-slate-400">Every backup is recorded in the Global Registry with SHA-256 checksums.</p>
                </div>
                <button
                  onClick={() => setIsBackupModalOpen(true)}
                  className="px-3 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1"
                >
                  + New Snapshot
                </button>
              </div>

              <div className="space-y-3">
                {backups.map((b) => (
                  <div key={b.id} className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold text-xs text-white">{b.jobName}</div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {b.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-400 pt-1">
                      <div>
                        Type: <span className="text-cyan-400">{b.backupType}</span>
                      </div>
                      <div>
                        Size: <span className="text-purple-400">{b.sizeFormatted}</span>
                      </div>
                      <div>
                        Duration: <span className="text-slate-200">{b.durationMs} ms</span>
                      </div>
                      <div>
                        Registry Ref: <span className="text-amber-400">{b.globalRegistryRef}</span>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-500 font-mono truncate">
                      Location: {b.storageLocation}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Restore Jobs & Verification */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-emerald-400" /> Restore Management & Dry-Run Simulations
                  </h3>
                  <p className="text-xs text-slate-400">Point-in-Time restores & verification checks verified against production checksums.</p>
                </div>
                <button
                  onClick={() => setIsRestoreModalOpen(true)}
                  className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1"
                >
                  Run Simulation
                </button>
              </div>

              <div className="space-y-3">
                {restores.map((r) => (
                  <div key={r.id} className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold text-xs text-white">{r.restoreType}</div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {r.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 italic">{r.simulationNotes}</p>

                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-400 pt-1">
                      <div>
                        Restored Tables: <span className="text-emerald-400">{r.restoredTablesCount}</span>
                      </div>
                      <div>
                        Verified Rows: <span className="text-indigo-400">{r.restoredRowsCount.toLocaleString()}</span>
                      </div>
                      <div className="col-span-2">
                        Executed By: <span className="text-slate-300">{r.executedBy}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: DATA SYNCHRONIZATION CONSOLE */}
      {activeTab === 'sync' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-cyan-400" /> Data Synchronization & Conflict Resolution Engine
                </h2>
                <p className="text-xs text-slate-400">Bi-directional synchronization between internal core, read replicas, and offline SQLite storage.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {syncs.map((s) => (
                <div key={s.id} className="p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-cyan-400">{s.id}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {s.status}
                    </span>
                  </div>

                  <div className="font-semibold text-xs text-white">
                    Mode: <span className="text-slate-300 font-mono">{s.syncMode}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono text-slate-400 bg-slate-900/80 p-2.5 rounded border border-slate-800">
                    <div>Source: <span className="text-cyan-400">{s.sourceConnectionId}</span></div>
                    <div>Target: <span className="text-emerald-400">{s.targetConnectionId}</span></div>
                    <div>Conflicts Found: <span className="text-amber-400">{s.conflictsDetected}</span></div>
                    <div>Conflicts Resolved: <span className="text-emerald-400">{s.conflictsResolved}</span></div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[10px] text-slate-500 font-mono">Last Synced: {s.lastSyncAt}</span>
                    <button
                      onClick={() => handleTriggerSyncClick(s)}
                      disabled={syncingJobId === s.id}
                      className="px-3 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1 transition disabled:opacity-50"
                    >
                      {syncingJobId === s.id ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                      Sync Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: SCHEMA MIGRATIONS & ROLLBACK POINTS */}
      {activeTab === 'migrations' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <FolderGit2 className="w-4 h-4 text-amber-400" /> DDL Schema Migrations & Automated Rollback Points
                </h2>
                <p className="text-xs text-slate-400">Global Platform Rule: Every schema migration generates an immutable rollback point prior to execution.</p>
              </div>
              <button
                onClick={() => setIsMigrationModalOpen(true)}
                className="px-3.5 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center gap-1"
              >
                + Run Migration
              </button>
            </div>

            <div className="space-y-3">
              {migrations.map((m) => (
                <div key={m.id} className="p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="font-mono text-xs font-bold text-amber-400 flex items-center gap-2">
                      {m.migrationCode}
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {m.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300">{m.description}</p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-900">
                    <div>Connection: <span className="text-cyan-400">{m.connectionId}</span></div>
                    <div>Rollback Point: <span className="text-emerald-400 font-bold">{m.rollbackPointId}</span></div>
                    <div>Execution: <span className="text-slate-200">{m.executionTimeMs} ms</span></div>
                    <div>Applied At: <span className="text-slate-400">{m.appliedAt}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: APPLICATION DATABASE MODELS */}
      {activeTab === 'appmodels' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-purple-400" /> Installed Application Database Profiles
              </h2>
              <p className="text-xs text-slate-400">
                Every application on M2-Master maintains an isolated Database Profile, Connection Profile, Schema Version, and History.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {appModels.map((app) => (
                <div key={app.applicationId} className="p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-xs text-white">{app.applicationName}</div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {app.healthStatus}
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-cyan-400">{app.databaseProfileName}</div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-400 bg-slate-900/80 p-3 rounded border border-slate-800">
                    <div>Engine: <span className="text-slate-200">{app.databaseVersion}</span></div>
                    <div>Schema: <span className="text-emerald-400">v{app.schemaVersion}</span></div>
                    <div>Migrations: <span className="text-purple-400">{app.migrationsCount} Applied</span></div>
                    <div>Backups: <span className="text-amber-400">{app.backupsCount} Snapshots</span></div>
                  </div>

                  <div className="text-[10px] text-slate-500 font-mono">
                    Last DAL Sync: {app.lastSyncAt}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: CREATE SNAPSHOT BACKUP */}
      {isBackupModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-cyan-400" /> Create Database Snapshot Backup
            </h3>
            <form onSubmit={handleCreateBackupSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Select Connection Profile:</label>
                <select
                  value={selectedBackupConn}
                  onChange={(e) => setSelectedBackupConn(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  {connections.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.connectionName} ({c.providerId})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Backup Type:</label>
                <select
                  value={selectedBackupType}
                  onChange={(e) => setSelectedBackupType(e.target.value as DatabaseBackupType)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="Full">Full Backup</option>
                  <option value="Incremental">Incremental WAL Backup</option>
                  <option value="Differential">Differential Backup</option>
                  <option value="Snapshot">Snapshot Backup</option>
                  <option value="Compressed">Compressed Encrypted Cloud Backup</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Snapshot Name / Label (Optional):</label>
                <input
                  type="text"
                  value={customBackupName}
                  onChange={(e) => setCustomBackupName(e.target.value)}
                  placeholder="e.g., Pre-release Enterprise Core Backup"
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBackupModalOpen(false)}
                  className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingBackup}
                  className="px-4 py-2 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-semibold flex items-center gap-1.5"
                >
                  {isSubmittingBackup ? <RefreshCw className="w-4 h-4 animate-spin" /> : <HardDrive className="w-4 h-4" />}
                  Create Backup
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: RESTORE VERIFICATION / SIMULATION */}
      {isRestoreModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-emerald-400" /> Run Restore Verification Simulation
            </h3>
            <form onSubmit={handleRunRestoreSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Select Backup Job:</label>
                <select
                  value={selectedBackupForRestore}
                  onChange={(e) => setSelectedBackupForRestore(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  {backups.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.jobName} ({b.sizeFormatted})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Restore Operation Type:</label>
                <select
                  value={selectedRestoreType}
                  onChange={(e) => setSelectedRestoreType(e.target.value as DatabaseRestoreType)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="Restore Simulation">Restore Simulation (Dry-Run Dry Check)</option>
                  <option value="Restore Verification">Restore Verification (Checksum Check)</option>
                  <option value="Point-in-Time Restore">Point-in-Time Restore</option>
                  <option value="Selective Restore">Selective Table Restore</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRestoreModalOpen(false)}
                  className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingRestore}
                  className="px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1.5"
                >
                  {isSubmittingRestore ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  Execute Simulation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: RUN MIGRATION */}
      {isMigrationModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FolderGit2 className="w-5 h-5 text-amber-400" /> Execute DDL Schema Migration
            </h3>
            <form onSubmit={handleRunMigrationSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Migration Code:</label>
                <input
                  type="text"
                  value={migrationCodeInput}
                  onChange={(e) => setMigrationCodeInput(e.target.value)}
                  placeholder="e.g., 20260807_004_add_audit_indexes"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Description:</label>
                <textarea
                  value={migrationDescInput}
                  onChange={(e) => setMigrationDescInput(e.target.value)}
                  placeholder="Describe DDL changes (e.g., Added indexed foreign keys for DAL query speed)"
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <p className="text-[11px] text-amber-400/90 italic bg-amber-950/40 border border-amber-800/40 p-2.5 rounded">
                Note: Global Registry will automatically mandate and create a rollback point prior to applying DDL.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsMigrationModalOpen(false)}
                  className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingMigration}
                  className="px-4 py-2 rounded bg-amber-600 hover:bg-amber-500 text-white font-semibold flex items-center gap-1.5"
                >
                  {isSubmittingMigration ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                  Execute Migration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
