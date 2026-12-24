import React, { useState } from 'react';
import {
  Shield,
  ShieldCheck,
  Lock,
  Key,
  UserCheck,
  Smartphone,
  Fingerprint,
  Globe,
  Users,
  Eye,
  Plus,
  Edit2,
  Trash2,
  Download,
  Upload,
  Cpu,
  RefreshCw,
  Database,
  Terminal,
  Activity,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Sliders,
  Sparkles,
  Layers,
  FileText,
  BadgeCheck,
  Server,
  Zap,
  Wallet,
} from 'lucide-react';
import {
  AuditEvent,
  AuthMethodStatus,
  GranularPermission,
  OwnerSuperAdminProfile,
  SecurityLayer,
  SecurityPolicyConfig,
  UserSession,
} from '../types';
import { WalletSessionState } from '../utils/web3SessionManager';
import { M2ModuleSuperAdminProfileSection } from './m2module/M2ModuleSuperAdminProfileSection';

interface SecurityAccessArchitectureViewProps {
  securityLayers: SecurityLayer[];
  ownerProfile: OwnerSuperAdminProfile;
  authMethods: AuthMethodStatus[];
  activeSessions: UserSession[];
  auditLogs: AuditEvent[];
  securityPolicies: SecurityPolicyConfig[];
  walletSession?: WalletSessionState;
  onConnectWallet?: () => Promise<any>;
  onDisconnectWallet?: () => void;
  onTogglePolicy?: (policyId: string) => Promise<void>;
  onTerminateSession?: (sessionId: string) => Promise<void>;
  onToggleAuthMethod?: (method: string) => Promise<void>;
  onRecordAuditEvent?: (event: Partial<AuditEvent>) => Promise<void>;
}

export const SecurityAccessArchitectureView: React.FC<SecurityAccessArchitectureViewProps> = ({
  securityLayers = [],
  ownerProfile,
  authMethods = [],
  activeSessions = [],
  auditLogs = [],
  securityPolicies = [],
  walletSession,
  onConnectWallet,
  onDisconnectWallet,
  onTogglePolicy,
  onTerminateSession,
  onToggleAuthMethod,
  onRecordAuditEvent,
}) => {
  const [activeTab, setActiveTab] = useState<
    'layers' | 'owner' | 'rbac' | 'sessions' | 'audit' | 'policies'
  >('layers');

  const [layerSearch, setLayerSearch] = useState('');
  const [auditCategoryFilter, setAuditCategoryFilter] = useState<string>('ALL');
  const [auditSearch, setAuditSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState<'Owner Super Admin' | 'Architect' | 'Developer' | 'Operator' | 'Auditor'>('Owner Super Admin');
  const [selectedLevel, setSelectedLevel] = useState<'Platform' | 'Application' | 'Module' | 'SubModule' | 'Feature' | 'Function'>('Platform');
  const [newLogDetails, setNewLogDetails] = useState('');
  const [isRecordingLog, setIsRecordingLog] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const notifyAction = (text: string, type: 'success' | 'error' = 'success') => {
    setActionMessage({ text, type });
    setTimeout(() => setActionMessage(null), 4000);
  };

  // 14 Granular Action Permissions
  const granularPermissionsList: { key: GranularPermission; label: string; desc: string }[] = [
    { key: 'View', label: 'View', desc: 'Read and inspect records & components' },
    { key: 'Create', label: 'Create', desc: 'Instantiate new child entities' },
    { key: 'Edit', label: 'Edit', desc: 'Modify existing parameters' },
    { key: 'Delete', label: 'Delete', desc: 'Remove components & records' },
    { key: 'Install', label: 'Install', desc: 'Mount new packages and blueprints' },
    { key: 'Update', label: 'Update', desc: 'Apply minor updates and bug patches' },
    { key: 'Upgrade', label: 'Upgrade', desc: 'Apply major version updates' },
    { key: 'Restore', label: 'Restore', desc: 'Revert state from backup snapshot' },
    { key: 'Export', label: 'Export', desc: 'Package source or dataset archive' },
    { key: 'Import', label: 'Import', desc: 'Ingest external bundle or ZIP' },
    { key: 'Build', label: 'Build', desc: 'Trigger compilation pipelines' },
    { key: 'Deploy', label: 'Deploy', desc: 'Publish container to production' },
    { key: 'Approve', label: 'Approve', desc: 'Authorize release gating checks' },
    { key: 'FullControl', label: 'Full Control', desc: 'Bypass all restriction filters' },
  ];

  // RBAC Permission Grid Matrix Definition
  const rbacMatrix: Record<string, Record<GranularPermission, boolean>> = {
    'Owner Super Admin': {
      View: true,
      Create: true,
      Edit: true,
      Delete: true,
      Install: true,
      Update: true,
      Upgrade: true,
      Restore: true,
      Export: true,
      Import: true,
      Build: true,
      Deploy: true,
      Approve: true,
      FullControl: true,
    },
    Architect: {
      View: true,
      Create: true,
      Edit: true,
      Delete: false,
      Install: true,
      Update: true,
      Upgrade: false,
      Restore: false,
      Export: true,
      Import: true,
      Build: true,
      Deploy: false,
      Approve: true,
      FullControl: false,
    },
    Developer: {
      View: true,
      Create: true,
      Edit: true,
      Delete: false,
      Install: false,
      Update: true,
      Upgrade: false,
      Restore: false,
      Export: true,
      Import: false,
      Build: true,
      Deploy: false,
      Approve: false,
      FullControl: false,
    },
    Operator: {
      View: true,
      Create: false,
      Edit: false,
      Delete: false,
      Install: false,
      Update: false,
      Upgrade: false,
      Restore: false,
      Export: false,
      Import: false,
      Build: false,
      Deploy: true,
      Approve: false,
      FullControl: false,
    },
    Auditor: {
      View: true,
      Create: false,
      Edit: false,
      Delete: false,
      Install: false,
      Update: false,
      Upgrade: false,
      Restore: false,
      Export: true,
      Import: false,
      Build: false,
      Deploy: false,
      Approve: false,
      FullControl: false,
    },
  };

  const filteredLayers = securityLayers.filter(
    (l) =>
      l.code.toLowerCase().includes(layerSearch.toLowerCase()) ||
      l.name.toLowerCase().includes(layerSearch.toLowerCase()) ||
      l.description.toLowerCase().includes(layerSearch.toLowerCase())
  );

  const filteredAuditLogs = auditLogs.filter((log) => {
    const matchesCategory = auditCategoryFilter === 'ALL' || log.category === auditCategoryFilter;
    const matchesSearch =
      log.details.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.actorEmail.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.targetComponent.toLowerCase().includes(auditSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleRecordLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogDetails.trim()) return;
    setIsRecordingLog(true);
    if (onRecordAuditEvent) {
      await onRecordAuditEvent({
        category: 'SecurityEvent',
        targetComponent: 'CMD-006 Security Console',
        outcome: 'SUCCESS',
        details: newLogDetails,
        layerId: 'SEC-010',
      });
      notifyAction('Custom security audit event successfully logged into immutable stream.');
    }
    setNewLogDetails('');
    setIsRecordingLog(false);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-950 p-4 lg:p-6 text-slate-100 space-y-6">
      {/* Top Banner Header */}
      <div className="rounded-2xl border border-blue-900/50 bg-gradient-to-r from-slate-900 via-blue-950/40 to-slate-900 p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/30 text-blue-400 font-mono text-xs font-bold uppercase tracking-wider">
                CMD-006 Architecture
              </span>
              <span className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 className="h-3.5 w-3.5" />
                SEC-001..SEC-010 Active & Enforcing
              </span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <ShieldCheck className="h-8 w-8 text-blue-400" />
              Security & Access Architecture
            </h1>
            <p className="text-sm text-slate-400 max-w-3xl">
              Permanent Identity, Authentication, Authorization, Session, API, Database, Application and Build Security Infrastructure with Automatic Governance Inheritance.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-mono space-y-1">
              <div className="text-slate-400 flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-amber-400" />
                Permanent Owner Super Admin:
              </div>
              <div className="font-bold text-amber-300">
                {ownerProfile?.email || 'mm.yongcoder@gmail.com'}
              </div>
              <span className="inline-block text-[10px] text-emerald-400 bg-emerald-950/60 px-1.5 py-0.2 rounded border border-emerald-800/50">
                UNREMOVABLE ROOT AUTHORITY
              </span>
            </div>
          </div>
        </div>

        {/* Action Notification Toast */}
        {actionMessage && (
          <div
            className={`mt-4 p-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
              actionMessage.type === 'success'
                ? 'bg-emerald-950/80 border-emerald-800 text-emerald-200'
                : 'bg-rose-950/80 border-rose-800 text-rose-200'
            }`}
          >
            {actionMessage.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-rose-400" />
            )}
            {actionMessage.text}
          </div>
        )}

        {/* Tab Navigation Controls */}
        <div className="mt-6 flex items-center gap-2 border-b border-slate-800/80 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('layers')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-semibold text-xs transition-all whitespace-nowrap ${
              activeTab === 'layers'
                ? 'bg-blue-600 text-white border-b-2 border-blue-400 shadow-lg shadow-blue-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <Layers className="h-4 w-4" />
            10 Security Layers (SEC-001..010)
          </button>
          <button
            onClick={() => setActiveTab('owner')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-semibold text-xs transition-all whitespace-nowrap ${
              activeTab === 'owner'
                ? 'bg-blue-600 text-white border-b-2 border-blue-400 shadow-lg shadow-blue-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <BadgeCheck className="h-4 w-4 text-amber-300" />
            Owner Super Admin Control
          </button>
          <button
            onClick={() => setActiveTab('rbac')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-semibold text-xs transition-all whitespace-nowrap ${
              activeTab === 'rbac'
                ? 'bg-blue-600 text-white border-b-2 border-blue-400 shadow-lg shadow-blue-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <Sliders className="h-4 w-4" />
            RBAC & Access Control Matrix
          </button>
          <button
            onClick={() => setActiveTab('sessions')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-semibold text-xs transition-all whitespace-nowrap ${
              activeTab === 'sessions'
                ? 'bg-blue-600 text-white border-b-2 border-blue-400 shadow-lg shadow-blue-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <UserCheck className="h-4 w-4" />
            Active Sessions Inspector ({activeSessions.length})
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-semibold text-xs transition-all whitespace-nowrap ${
              activeTab === 'audit'
                ? 'bg-blue-600 text-white border-b-2 border-blue-400 shadow-lg shadow-blue-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <FileText className="h-4 w-4" />
            Immutable Audit Trail ({auditLogs.length})
          </button>
          <button
            onClick={() => setActiveTab('policies')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-semibold text-xs transition-all whitespace-nowrap ${
              activeTab === 'policies'
                ? 'bg-blue-600 text-white border-b-2 border-blue-400 shadow-lg shadow-blue-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <Shield className="h-4 w-4" />
            Security Policies ({securityPolicies.length})
          </button>
        </div>
      </div>

      {/* TAB 1: 10 Security Layers */}
      {activeTab === 'layers' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="h-5 w-5 text-blue-400" />
                SEC-001 through SEC-010 Permanent Security Layers
              </h2>
              <p className="text-xs text-slate-400">
                10 architectural security layers safeguarding every App, Module, Sub-Module, Feature, Function, API, Database and Build.
              </p>
            </div>
            <input
              type="text"
              placeholder="Search Security Layers..."
              value={layerSearch}
              onChange={(e) => setLayerSearch(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-blue-500 w-full sm:w-64"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLayers.map((layer) => (
              <div
                key={layer.id}
                className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3 hover:border-blue-500/50 transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                      {layer.code}
                    </span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {layer.status}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                    <Shield className="h-4 w-4 text-blue-400 shrink-0" />
                    {layer.name}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed min-h-[36px]">
                    {layer.description}
                  </p>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-800/80 text-xs font-mono">
                  <div className="flex justify-between text-slate-400">
                    <span>Enforced Level:</span>
                    <span className="text-slate-200 font-bold">{layer.securityLevel}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Active Policies:</span>
                    <span className="text-blue-300 font-bold">{layer.policyCount} Configured</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Passed Checks:</span>
                    <span className="text-emerald-400 font-bold">{layer.metrics.passedChecks.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Threats Blocked:</span>
                    <span className="text-rose-400 font-bold">{layer.metrics.blockedThreats}</span>
                  </div>

                  <div className="mt-2 pt-2 border-t border-slate-800/40 flex items-center justify-between text-[10px] text-slate-500">
                    <span>Security Inheritance:</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      GUARANTEED
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Owner Super Admin Control Center */}
      {activeTab === 'owner' && (
        <div className="space-y-6">
          {/* Owner Identity Profile Banner */}
          <div className="rounded-xl border border-amber-500/30 bg-gradient-to-r from-slate-900 via-amber-950/20 to-slate-900 p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                  <BadgeCheck className="h-8 w-8" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg text-white">Owner Super Admin Account</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-bold">
                      PERMANENT & UNREMOVABLE
                    </span>
                  </div>
                  <p className="text-xs text-amber-200/80 font-mono mt-0.5">
                    Email Identity: <span className="font-bold text-amber-300">{ownerProfile?.email || 'mm.yongcoder@gmail.com'}</span>
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-1">
                <div className="text-slate-400">Session Security Token:</div>
                <div className="text-blue-400 font-bold tracking-wider truncate max-w-xs">
                  {ownerProfile?.sessionToken || 'm2_root_owner_token_permanent_9982'}
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 bg-slate-950/80 p-3 rounded-lg border border-slate-800 leading-relaxed">
              <span className="font-bold text-amber-300">Security Rule SEC-001-A:</span> The platform contains exactly one permanent Owner Super Admin ({ownerProfile?.email || 'mm.yongcoder@gmail.com'}). This account possesses exclusive, non-delegable authority over root platform actions and can never be removed or disabled by any user or automated routine.
            </p>
          </div>

          {/* 14 Exclusive Authorities Grid */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Lock className="h-4 w-4 text-amber-400" />
              Exclusive Authorities reserved for Owner Super Admin ({ownerProfile?.exclusiveAuthorities?.length || 14})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {(ownerProfile?.exclusiveAuthorities || []).map((authority, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-slate-800 bg-slate-950 flex items-center gap-3 text-xs font-mono text-slate-200"
                >
                  <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>{authority}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Authentication Methods Configurator */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Key className="h-4 w-4 text-blue-400" />
                  SEC-002 Authentication Methods Configurator
                </h3>
                <p className="text-xs text-slate-400">
                  Supported authentication protocols across platform terminals and tenant apps.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {authMethods.map((auth) => (
                <div
                  key={auth.method}
                  className="p-4 rounded-xl border border-slate-800 bg-slate-950 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-200 flex items-center gap-2">
                        {auth.method === 'UsernamePassword' && <Key className="h-4 w-4 text-blue-400" />}
                        {auth.method === 'PIN' && <Shield className="h-4 w-4 text-purple-400" />}
                        {auth.method === 'Passphrase' && <Lock className="h-4 w-4 text-amber-400" />}
                        {auth.method === 'MultiFactor' && <Smartphone className="h-4 w-4 text-emerald-400" />}
                        {auth.method === 'Biometrics' && <Fingerprint className="h-4 w-4 text-cyan-400" />}
                        {auth.method === 'EnterpriseSSO' && <Globe className="h-4 w-4 text-indigo-400" />}
                        {auth.method === 'Web3MetaMask' && <Wallet className="h-4 w-4 text-amber-400" />}
                        {auth.label}
                      </span>
                      {auth.isRequiredForOwner ? (
                        <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                          REQUIRED FOR OWNER
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                          OPTIONAL
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed min-h-[36px]">
                      {auth.description}
                    </p>

                    {auth.method === 'Web3MetaMask' && (
                      <div className="mt-2 p-2.5 rounded-lg bg-slate-900 border border-slate-800/80 space-y-1.5 font-mono text-[11px]">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Provider Status:</span>
                          <span
                            className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                              walletSession?.status === 'CONNECTED'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : walletSession?.isAvailable
                                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                                : 'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}
                          >
                            {walletSession?.status === 'CONNECTED'
                              ? 'CONNECTED'
                              : walletSession?.isAvailable
                              ? 'DETECTED (READY)'
                              : 'OPTIONAL (NOT DETECTED)'}
                          </span>
                        </div>

                        {walletSession?.address && (
                          <div className="flex items-center justify-between text-slate-300">
                            <span className="text-slate-400">Account:</span>
                            <span className="text-amber-300 font-bold truncate max-w-[140px]">
                              {walletSession.address.slice(0, 6)}...{walletSession.address.slice(-4)}
                            </span>
                          </div>
                        )}

                        <div className="pt-1.5 flex items-center justify-end gap-2">
                          {walletSession?.status === 'CONNECTED' ? (
                            <button
                              onClick={() => onDisconnectWallet && onDisconnectWallet()}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-rose-300 text-[10px] font-bold"
                            >
                              Disconnect Wallet
                            </button>
                          ) : (
                            <button
                              onClick={async () => {
                                if (onConnectWallet) {
                                  const res = await onConnectWallet();
                                  if (res?.success) {
                                    notifyAction('MetaMask wallet connected successfully.', 'success');
                                  } else {
                                    notifyAction(res?.error || 'MetaMask unavailable or cancelled.', 'error');
                                  }
                                }
                              }}
                              className="px-2.5 py-1 rounded bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 border border-amber-500/40 text-[10px] font-bold transition-all"
                            >
                              {walletSession?.isAvailable ? 'Connect MetaMask' : 'Check MetaMask'}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-xs text-slate-400">Enforcement Status:</span>
                    <button
                      disabled={auth.isRequiredForOwner}
                      onClick={() => onToggleAuthMethod && onToggleAuthMethod(auth.method)}
                      className={`px-3 py-1 rounded-md text-xs font-bold font-mono transition-all ${
                        auth.enabled
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                      } ${auth.isRequiredForOwner ? 'opacity-80 cursor-not-allowed' : ''}`}
                    >
                      {auth.enabled ? 'ENABLED' : 'DISABLED'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Standard M2-MODULE Section for SUPER ADMIN -> PROFILE SETTINGS */}
          <M2ModuleSuperAdminProfileSection />
        </div>
      )}

      {/* TAB 3: Granular Access Control & RBAC Matrix */}
      {activeTab === 'rbac' && (
        <div className="space-y-6">
          <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-blue-400" />
                  SEC-003 & SEC-004 Granular Role-Based Access Control Matrix
                </h2>
                <p className="text-xs text-slate-400">
                  Defines access grants across 6 Scope Levels (Platform, App, Module, Sub-Module, Feature, Function) for 14 Capability Actions.
                </p>
              </div>

              {/* Scope Level Selector */}
              <div className="flex items-center gap-2 overflow-x-auto">
                <span className="text-xs font-mono text-slate-400">Active Scope:</span>
                {(['Platform', 'Application', 'Module', 'SubModule', 'Feature', 'Function'] as const).map((level) => (
                  <button
                    key={level}
                    onClick={() => setSelectedLevel(level)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                      selectedLevel === level
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Role Filter Selector */}
            <div className="flex items-center gap-2 overflow-x-auto border-t border-slate-800/80 pt-3">
              <span className="text-xs font-mono text-slate-400">Filter Role View:</span>
              {(['Owner Super Admin', 'Architect', 'Developer', 'Operator', 'Auditor'] as const).map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                    selectedRole === role
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>

            {/* Permission Matrix Table */}
            <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-900 border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="p-3">Capability Permission</th>
                    <th className="p-3">Description</th>
                    <th className="p-3 text-center">Owner Super Admin</th>
                    <th className="p-3 text-center">Architect</th>
                    <th className="p-3 text-center">Developer</th>
                    <th className="p-3 text-center">Operator</th>
                    <th className="p-3 text-center">Auditor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {granularPermissionsList.map((perm) => (
                    <tr key={perm.key} className="hover:bg-slate-900/40 transition-colors">
                      <td className="p-3 font-bold text-slate-200 flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-blue-400" />
                        {perm.label}
                      </td>
                      <td className="p-3 text-slate-400 text-[11px] font-sans">
                        {perm.desc}
                      </td>
                      <td className="p-3 text-center">
                        <span className="inline-block px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                          ALLOWED
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        {rbacMatrix.Architect[perm.key] ? (
                          <span className="inline-block px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                            ALLOWED
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded bg-slate-800 text-slate-500 text-[10px]">
                            DENIED
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        {rbacMatrix.Developer[perm.key] ? (
                          <span className="inline-block px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                            ALLOWED
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded bg-slate-800 text-slate-500 text-[10px]">
                            DENIED
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        {rbacMatrix.Operator[perm.key] ? (
                          <span className="inline-block px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                            ALLOWED
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded bg-slate-800 text-slate-500 text-[10px]">
                            DENIED
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        {rbacMatrix.Auditor[perm.key] ? (
                          <span className="inline-block px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                            ALLOWED
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded bg-slate-800 text-slate-500 text-[10px]">
                            DENIED
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Active Session Inspector */}
      {activeTab === 'sessions' && (
        <div className="space-y-4">
          <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-blue-400" />
                SEC-005 Active Session Control & JWT Inspector
              </h2>
              <p className="text-xs text-slate-400">
                Monitors active user sessions, device footprints, login timestamps, and enforces forced termination.
              </p>
            </div>
            <span className="px-3 py-1 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-mono font-bold">
              {activeSessions.filter((s) => s.status === 'Active').length} Active Connections
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {activeSessions.map((session) => (
              <div
                key={session.id}
                className="p-5 rounded-xl border border-slate-800 bg-slate-900/80 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-slate-100">{session.username}</span>
                    <span className="text-xs text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-mono">
                      {session.role}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {session.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-1 text-xs font-mono text-slate-400">
                    <div>
                      Email: <span className="text-slate-200">{session.email}</span>
                    </div>
                    <div>
                      IP Address: <span className="text-blue-300">{session.ipAddress}</span>
                    </div>
                    <div>
                      Application: <span className="text-slate-200">{session.applicationId}</span>
                    </div>
                    <div>
                      Workspace: <span className="text-slate-200">{session.workspaceId}</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 font-mono">
                    Device Footprint: {session.deviceInfo}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right text-[11px] font-mono text-slate-400 space-y-0.5">
                    <div>Login: {session.loginTime}</div>
                    <div>Last Activity: {session.lastActivityTime}</div>
                  </div>

                  {session.status === 'Active' && (
                    <button
                      onClick={async () => {
                        if (onTerminateSession) {
                          await onTerminateSession(session.id);
                          notifyAction(`Terminated session ${session.id} for ${session.email}`);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-bold transition-all shadow-lg shadow-rose-600/20"
                    >
                      Forced Logout
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: Immutable Real-Time Audit Trail */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-400" />
                  SEC-010 Immutable Audit System Stream
                </h2>
                <p className="text-xs text-slate-400">
                  Records all Logins, Installations, Updates, Upgrades, Builds, Deployments, Backups, Registry Changes and Security Events.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Filter audit log..."
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-blue-500 w-48"
                />
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto border-t border-slate-800/80 pt-3">
              <span className="text-xs font-mono text-slate-400">Category:</span>
              {[
                'ALL',
                'Login',
                'Installation',
                'Update',
                'Upgrade',
                'Build',
                'Deployment',
                'Backup',
                'Restore',
                'Registry',
                'SecurityEvent',
                'ConfigChange',
              ].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setAuditCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono transition-all ${
                    auditCategoryFilter === cat
                      ? 'bg-blue-600 text-white font-bold'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Manual Audit Event Trigger Form */}
            <form onSubmit={handleRecordLogSubmit} className="flex gap-2 border-t border-slate-800/80 pt-3">
              <input
                type="text"
                placeholder="Log a custom security checkpoint event into audit stream..."
                value={newLogDetails}
                onChange={(e) => setNewLogDetails(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={isRecordingLog || !newLogDetails.trim()}
                className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all disabled:opacity-50"
              >
                Log Event
              </button>
            </form>
          </div>

          {/* Audit Stream Table */}
          <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900 border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Actor</th>
                  <th className="p-3">Target Component</th>
                  <th className="p-3">Outcome</th>
                  <th className="p-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredAuditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="p-3 text-slate-400 whitespace-nowrap">{log.timestamp}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20 text-[10px] font-bold">
                        {log.category}
                      </span>
                    </td>
                    <td className="p-3 text-amber-300 font-bold whitespace-nowrap">{log.actorEmail}</td>
                    <td className="p-3 text-slate-300 font-bold whitespace-nowrap">{log.targetComponent}</td>
                    <td className="p-3">
                      {log.outcome === 'SUCCESS' && (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                          SUCCESS
                        </span>
                      )}
                      {log.outcome === 'DENIED' && (
                        <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-bold">
                          DENIED
                        </span>
                      )}
                      {log.outcome === 'FAILURE' && (
                        <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-bold">
                          FAILURE
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-slate-300">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: Security Policies & Inheritance Engine */}
      {activeTab === 'policies' && (
        <div className="space-y-4">
          <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Shield className="h-4 w-4 text-blue-400" />
              Security Policies & Automatic Inheritance Guard
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Every future Application, Module, Sub-Module, Feature and Function automatically inherits authentication, authorization, session control, audit logging, database and API security unless explicitly overridden by approved Application policies.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {securityPolicies.map((policy) => (
              <div
                key={policy.id}
                className="p-5 rounded-xl border border-slate-800 bg-slate-900/80 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                      {policy.code}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Layer: {policy.layerId}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-100 text-sm">{policy.name}</h3>

                  <p className="text-xs text-slate-400 leading-relaxed">{policy.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[10px] font-mono">
                    <span className="text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                      AUTO-INHERITED
                    </span>
                    {policy.ownerOnly && (
                      <span className="text-amber-400 bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                        OWNER ONLY
                      </span>
                    )}
                  </div>

                  <button
                    disabled={policy.ownerOnly && policy.code === 'POL-OWNER-LOCK'}
                    onClick={async () => {
                      if (onTogglePolicy) {
                        await onTogglePolicy(policy.id);
                        notifyAction(`Policy ${policy.code} updated.`);
                      }
                    }}
                    className={`px-3 py-1 rounded-md text-xs font-bold font-mono transition-all ${
                      policy.enabled
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    } ${policy.ownerOnly && policy.code === 'POL-OWNER-LOCK' ? 'opacity-80 cursor-not-allowed' : ''}`}
                  >
                    {policy.enabled ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
