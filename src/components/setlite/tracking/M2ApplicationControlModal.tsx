// src/components/setlite/tracking/M2ApplicationControlModal.tsx
import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Download,
  Edit3,
  Flame,
  Globe,
  HardDrive,
  Layers,
  Lock,
  PauseCircle,
  PlayCircle,
  Radio,
  RefreshCw,
  RotateCcw,
  Satellite,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Tag,
  Terminal,
  Unlock,
  Upload,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import {
  M2TrackedApplication,
  M2ChildCommand,
  M2AppEnvironment,
  M2AppMaintenanceState,
} from '../../../types/m2TrackingTypes';

interface M2ApplicationControlModalProps {
  app: M2TrackedApplication;
  initialTab: 'update' | 'upgrade' | 'replace' | 'freeze' | 'metadata' | 'maintenance' | 'audit';
  onClose: () => void;
  onUpdateApp: (updatedApp: M2TrackedApplication) => void;
  onAddAuditLog: (appId: string, action: string, result: 'SUCCESS' | 'WARNING' | 'FAILED', details: string) => void;
}

export const M2ApplicationControlModal: React.FC<M2ApplicationControlModalProps> = ({
  app,
  initialTab,
  onClose,
  onUpdateApp,
  onAddAuditLog,
}) => {
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Update Engine State
  const [targetUpdateVersion, setTargetUpdateVersion] = useState<string>(
    app.targetUpdateVersion || 'v2.4.2-hotfix'
  );
  const [includeSchemaMigration, setIncludeSchemaMigration] = useState<boolean>(true);
  const [autoRollbackOnFailure, setAutoRollbackOnFailure] = useState<boolean>(true);

  // Upgrade Engine State
  const [targetTier, setTargetTier] = useState<'ENTERPRISE_L1' | 'RTK_PRECISION_ULTRA' | 'QUANTUM_BROKER'>('RTK_PRECISION_ULTRA');

  // Replace Engine State
  const [replacementImageUri, setReplacementImageUri] = useState<string>(
    `docker.pkg.m2.internal/${app.packageIdentity}:v${app.appVersion}-hardened`
  );
  const [replacementSha256, setReplacementSha256] = useState<string>(
    'sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
  );

  // Freeze/Resume State
  const [freezeReason, setFreezeReason] = useState<string>(
    'Operational freeze initiated for telemetry audit or emergency security lockdown.'
  );

  // Metadata State
  const [editedName, setEditedName] = useState<string>(app.name);
  const [editedPackageId, setEditedPackageId] = useState<string>(app.packageIdentity);
  const [editedEnv, setEditedEnv] = useState<M2AppEnvironment>(app.environment);
  const [editedTags, setEditedTags] = useState<string>(app.tags.join(', '));
  const [editedReleaseReady, setEditedReleaseReady] = useState<boolean>(app.releaseReady);

  // Maintenance State
  const [maintAnnouncement, setMaintAnnouncement] = useState<string>(
    'Scheduled telemetric optimization in progress. System operating in nominal degraded mode.'
  );
  const [maintDurationMin, setMaintDurationMin] = useState<number>(30);

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // 1. UPDATE ENGINE EXECUTION
  const handleExecuteUpdate = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
      const updated: M2TrackedApplication = {
        ...app,
        appVersion: targetUpdateVersion,
        updateState: 'UP_TO_DATE',
        targetUpdateVersion: undefined,
        lastManagementAction: `Updated to ${targetUpdateVersion} (Rollback safe: ${autoRollbackOnFailure})`,
        lastSyncTimestamp: nowStr,
        auditHistory: [
          {
            id: `AUD-UP-${Date.now()}`,
            timestamp: nowStr,
            action: 'UPDATE_DEPLOYED',
            actor: 'Super Admin (M2 Control Center)',
            result: 'SUCCESS',
            details: `Updated application from ${app.appVersion} to ${targetUpdateVersion}. Schema migration: ${includeSchemaMigration ? 'APPLIED' : 'SKIPPED'}.`,
          },
          ...app.auditHistory,
        ],
      };
      onUpdateApp(updated);
      onAddAuditLog(app.id, 'APPLICATION_UPDATE', 'SUCCESS', `Updated ${app.name} to ${targetUpdateVersion}`);
      setIsProcessing(false);
      showFeedback('success', `Application successfully updated to ${targetUpdateVersion}`);
    }, 1200);
  };

  // 2. UPGRADE ENGINE EXECUTION
  const handleExecuteUpgrade = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
      const updated: M2TrackedApplication = {
        ...app,
        upgradeState: 'UPGRADED_ENTERPRISE',
        lastManagementAction: `Upgraded tier to ${targetTier}`,
        lastSyncTimestamp: nowStr,
        telemetry: {
          ...app.telemetry,
          latencyMs: Math.max(2, app.telemetry.latencyMs - 8),
          networkThroughputKbps: (app.telemetry.networkThroughputKbps || 1000) * 2,
        },
        auditHistory: [
          {
            id: `AUD-UPG-${Date.now()}`,
            timestamp: nowStr,
            action: 'TIER_UPGRADE_ACTIVATED',
            actor: 'Super Admin (M2 Control Center)',
            result: 'SUCCESS',
            details: `Upgraded to ${targetTier} with RTK sub-centimeter GPS lock and priority telemetry channel.`,
          },
          ...app.auditHistory,
        ],
      };
      onUpdateApp(updated);
      onAddAuditLog(app.id, 'APPLICATION_UPGRADE', 'SUCCESS', `Upgraded ${app.name} to ${targetTier}`);
      setIsProcessing(false);
      showFeedback('success', `Tier upgraded to ${targetTier}! Sub-centimeter RTK telemetry enabled.`);
    }, 1200);
  };

  // 3. REPLACE ENGINE EXECUTION
  const handleExecuteReplace = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
      const updated: M2TrackedApplication = {
        ...app,
        lastManagementAction: `Payload hot-swapped: ${replacementImageUri}`,
        lastSyncTimestamp: nowStr,
        auditHistory: [
          {
            id: `AUD-REP-${Date.now()}`,
            timestamp: nowStr,
            action: 'PAYLOAD_HOT_SWAPPED',
            actor: 'Super Admin (M2 Control Center)',
            result: 'SUCCESS',
            details: `Replaced core runtime container with ${replacementImageUri} (SHA: ${replacementSha256.slice(0, 16)}...).`,
          },
          ...app.auditHistory,
        ],
      };
      onUpdateApp(updated);
      onAddAuditLog(app.id, 'APPLICATION_REPLACED', 'SUCCESS', `Replaced runtime image for ${app.name}`);
      setIsProcessing(false);
      showFeedback('success', `Application binary/container swapped successfully without downtime.`);
    }, 1400);
  };

  // 4. FREEZE / RESUME ENGINE EXECUTION
  const handleToggleFreeze = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
      const newFreezeState = !app.isFrozen;
      const updated: M2TrackedApplication = {
        ...app,
        isFrozen: newFreezeState,
        frozenAt: newFreezeState ? nowStr : undefined,
        maintenanceState: newFreezeState ? 'EMERGENCY_FREEZE' : 'NORMAL_OPERATION',
        lastManagementAction: newFreezeState ? `Frozen: ${freezeReason}` : 'Application operational state resumed',
        lastSyncTimestamp: nowStr,
        auditHistory: [
          {
            id: `AUD-FRZ-${Date.now()}`,
            timestamp: nowStr,
            action: newFreezeState ? 'APPLICATION_FROZEN' : 'APPLICATION_RESUMED',
            actor: 'Super Admin',
            result: 'SUCCESS',
            details: newFreezeState ? `Application locked. Reason: ${freezeReason}` : 'Application thawed and operational queue resumed.',
          },
          ...app.auditHistory,
        ],
      };
      onUpdateApp(updated);
      onAddAuditLog(
        app.id,
        newFreezeState ? 'APPLICATION_FREEZE' : 'APPLICATION_RESUME',
        'SUCCESS',
        `${app.name} is now ${newFreezeState ? 'FROZEN' : 'ACTIVE'}`
      );
      setIsProcessing(false);
      showFeedback('success', newFreezeState ? 'Application is now FROZEN (Immutable)' : 'Application operational state RESUMED');
    }, 800);
  };

  // 5. RENAME & METADATA ENGINE EXECUTION
  const handleSaveMetadata = () => {
    const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
    const tagArray = editedTags
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const updated: M2TrackedApplication = {
      ...app,
      name: editedName.trim() || app.name,
      packageIdentity: editedPackageId.trim() || app.packageIdentity,
      environment: editedEnv,
      tags: tagArray,
      releaseReady: editedReleaseReady,
      registrationStatus: editedReleaseReady ? 'CERTIFIED_RELEASE_READY' : 'AUTHORITATIVE_REGISTERED',
      lastManagementAction: `Metadata and Release Certification updated by Super Admin`,
      lastSyncTimestamp: nowStr,
      auditHistory: [
        {
          id: `AUD-META-${Date.now()}`,
          timestamp: nowStr,
          action: 'METADATA_UPDATED',
          actor: 'Super Admin',
          result: 'SUCCESS',
          details: `Updated name to "${editedName}", env: ${editedEnv}, Release-Ready: ${editedReleaseReady ? 'CERTIFIED' : 'PENDING'}.`,
        },
        ...app.auditHistory,
      ],
    };
    onUpdateApp(updated);
    onAddAuditLog(app.id, 'METADATA_EDITED', 'SUCCESS', `Updated metadata for ${app.name}`);
    showFeedback('success', 'Application metadata & release readiness updated.');
  };

  // 6. MAINTENANCE ENGINE EXECUTION
  const handleToggleMaintenance = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
      const isCurrentlyMaint = app.maintenanceState === 'SCHEDULED_MAINTENANCE';
      const newMaintState: M2AppMaintenanceState = isCurrentlyMaint ? 'NORMAL_OPERATION' : 'SCHEDULED_MAINTENANCE';

      const updated: M2TrackedApplication = {
        ...app,
        maintenanceState: newMaintState,
        lastManagementAction: isCurrentlyMaint
          ? 'Exited maintenance window'
          : `Entered maintenance mode (${maintDurationMin}m window): ${maintAnnouncement}`,
        lastSyncTimestamp: nowStr,
        auditHistory: [
          {
            id: `AUD-MNT-${Date.now()}`,
            timestamp: nowStr,
            action: isCurrentlyMaint ? 'MAINTENANCE_ENDED' : 'MAINTENANCE_ACTIVATED',
            actor: 'Super Admin',
            result: 'SUCCESS',
            details: isCurrentlyMaint
              ? 'Maintenance window closed. Normal traffic restored.'
              : `Maintenance window opened for ${maintDurationMin} min. Announcement: ${maintAnnouncement}`,
          },
          ...app.auditHistory,
        ],
      };
      onUpdateApp(updated);
      onAddAuditLog(
        app.id,
        isCurrentlyMaint ? 'MAINTENANCE_END' : 'MAINTENANCE_START',
        'SUCCESS',
        `${app.name} maintenance mode ${isCurrentlyMaint ? 'closed' : 'opened'}`
      );
      setIsProcessing(false);
      showFeedback('success', isCurrentlyMaint ? 'Exited maintenance window.' : 'Application is now in Maintenance Mode.');
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-cyan-500/50 rounded-2xl max-w-3xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto custom-scrollbar relative">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-slate-100">{app.name}</h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-black bg-cyan-500/20 text-cyan-300 border border-cyan-400/50">
                #{app.childRegNumber}
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
                v{app.appVersion}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-mono">
              Control Engine • {app.packageIdentity} • Father Node Pairing Verified
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback Alert */}
        {feedbackMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-mono flex items-center gap-2 animate-in slide-in-from-top-2 duration-200 ${
              feedbackMsg.type === 'success'
                ? 'bg-emerald-950/80 border border-emerald-500/50 text-emerald-300'
                : 'bg-rose-950/80 border border-rose-500/50 text-rose-300'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        {/* Tabs Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs border-b border-slate-800">
          {[
            { id: 'update', label: 'Update Engine', icon: Upload },
            { id: 'upgrade', label: 'Upgrade Engine', icon: Sparkles },
            { id: 'replace', label: 'Replace Engine', icon: RotateCcw },
            { id: 'freeze', label: 'Freeze / Resume', icon: Lock },
            { id: 'metadata', label: 'Metadata & Release', icon: Edit3 },
            { id: 'maintenance', label: 'Maintenance', icon: PauseCircle },
            { id: 'audit', label: 'Audit History', icon: Terminal },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 rounded-xl font-medium flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: UPDATE ENGINE */}
        {activeTab === 'update' && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Upload className="w-4 h-4 text-amber-400" />
                Target Application Update Dispatch
              </h4>
              <p className="text-slate-400">
                Deploy patch or minor release to this specific child application. The Father-side engine verifies checksums, verifies rollback plans, and transmits update directives.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Target Version String</label>
                  <input
                    type="text"
                    value={targetUpdateVersion}
                    onChange={(e) => setTargetUpdateVersion(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-cyan-400 focus:outline-none"
                    placeholder="e.g. v2.4.2-hotfix"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Current Active Version</label>
                  <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-cyan-300 font-mono text-xs">
                    {app.appVersion}
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeSchemaMigration}
                    onChange={(e) => setIncludeSchemaMigration(e.target.checked)}
                    className="rounded border-slate-700 text-cyan-500 focus:ring-cyan-400"
                  />
                  <span>Execute atomic schema migration step before binary swap</span>
                </label>

                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoRollbackOnFailure}
                    onChange={(e) => setAutoRollbackOnFailure(e.target.checked)}
                    className="rounded border-slate-700 text-cyan-500 focus:ring-cyan-400"
                  />
                  <span>Automatic zero-loss rollback to previous golden snapshot if health check drops</span>
                </label>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  onClick={handleExecuteUpdate}
                  disabled={isProcessing}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  <Upload className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>{isProcessing ? 'Deploying Update...' : 'Deploy Update Package'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: UPGRADE ENGINE */}
        {activeTab === 'upgrade' && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                Enterprise Feature Tier Upgrade
              </h4>
              <p className="text-slate-400">
                Unlock high-precision RTK GNSS telemetry, sub-millisecond low-latency cross-connects, and direct satellite carrier channels.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                {[
                  { id: 'ENTERPRISE_L1', name: 'Enterprise L1', desc: 'Standard encrypted multi-region broker' },
                  { id: 'RTK_PRECISION_ULTRA', name: 'RTK Sub-Centimeter', desc: 'Differential GNSS phase lock & real-time telemetry' },
                  { id: 'QUANTUM_BROKER', name: 'Quantum Broker LEO', desc: 'Direct Starlink/Iridium satellite downlink uplink' },
                ].map((tier) => (
                  <div
                    key={tier.id}
                    onClick={() => setTargetTier(tier.id as any)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      targetTier === tier.id
                        ? 'bg-indigo-950/60 border-indigo-500 text-indigo-200 ring-1 ring-indigo-500/50'
                        : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold text-slate-200">{tier.name}</div>
                    <div className="text-[10px] text-slate-400 mt-1">{tier.desc}</div>
                  </div>
                ))}
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  onClick={handleExecuteUpgrade}
                  disabled={isProcessing}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-slate-950 font-bold flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  <Sparkles className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>{isProcessing ? 'Upgrading Tier...' : 'Activate Enterprise Tier'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: REPLACE ENGINE */}
        {activeTab === 'replace' && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-cyan-400" />
                Zero-Downtime Application Replacement Engine
              </h4>
              <p className="text-slate-400">
                Hot-swap the underlying runtime binary, docker container image, or micro-VM payload while preserving the child registration number and cryptographic identity.
              </p>

              <div className="space-y-3 pt-1">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Target Runtime Image URI</label>
                  <input
                    type="text"
                    value={replacementImageUri}
                    onChange={(e) => setReplacementImageUri(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Payload SHA-256 Checksum</label>
                  <input
                    type="text"
                    value={replacementSha256}
                    onChange={(e) => setReplacementSha256(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  onClick={handleExecuteReplace}
                  disabled={isProcessing}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  <RotateCcw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>{isProcessing ? 'Replacing Runtime...' : 'Hot-Swap Runtime Payload'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: FREEZE / RESUME */}
        {activeTab === 'freeze' && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-400" />
                Operational Freeze & Immutability Engine
              </h4>
              <p className="text-slate-400">
                Lock all incoming writes, configuration mutations, and external API requests. Useful during security incidents, live telemetric calibration, or compliance audits.
              </p>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Reason for Freeze / Thaw</label>
                <textarea
                  value={freezeReason}
                  onChange={(e) => setFreezeReason(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  onClick={handleToggleFreeze}
                  disabled={isProcessing}
                  className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 cursor-pointer transition-all ${
                    app.isFrozen
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  }`}
                >
                  {app.isFrozen ? (
                    <>
                      <Unlock className="w-4 h-4" />
                      <span>Resume Application</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Emergency Freeze Application</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: METADATA & RELEASE READINESS */}
        {activeTab === 'metadata' && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-cyan-400" />
                Application Metadata & Release Readiness Certification
              </h4>
              <p className="text-slate-400">
                Every application managed by M2 requires an assigned numbers-only child registration code before production release.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Application Name</label>
                  <input
                    type="text"
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-xs focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Child Registration Number (Permanent)</label>
                  <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-cyan-300 font-mono font-black text-xs">
                    #{app.childRegNumber} (Authoritative Father-Side Sequential Serial)
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Package Identity</label>
                  <input
                    type="text"
                    value={editedPackageId}
                    onChange={(e) => setEditedPackageId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Environment</label>
                  <select
                    value={editedEnv}
                    onChange={(e) => setEditedEnv(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-xs focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="PRODUCTION">PRODUCTION</option>
                    <option value="STAGING">STAGING</option>
                    <option value="EDGE_CLUSTER">EDGE_CLUSTER</option>
                    <option value="AIR_GAPPED">AIR_GAPPED</option>
                    <option value="DEVELOPMENT">DEVELOPMENT</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={editedTags}
                  onChange={(e) => setEditedTags(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-xs focus:border-cyan-400 focus:outline-none"
                  placeholder="e.g. Core, Fleet, High-Security"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <label className="flex items-center gap-2 text-slate-200 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editedReleaseReady}
                    onChange={(e) => setEditedReleaseReady(e.target.checked)}
                    className="rounded border-slate-700 text-emerald-500 focus:ring-emerald-400"
                  />
                  <span>Certify Application as Release-Ready for Production</span>
                </label>
                <p className="text-[11px] text-slate-400 pl-6">
                  Confirms that the application identity, numbers-only registration serial #{app.childRegNumber}, telemetry feed, and Father/Child brain sync contract are validated.
                </p>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  onClick={handleSaveMetadata}
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold flex items-center gap-2 cursor-pointer transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Metadata & Certification</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: MAINTENANCE */}
        {activeTab === 'maintenance' && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <PauseCircle className="w-4 h-4 text-amber-400" />
                Maintenance Window & Announcement Engine
              </h4>
              <p className="text-slate-400">
                Broadcast global maintenance notifications to child application clients and toggle maintenance bypass states.
              </p>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Maintenance Announcement Text</label>
                <input
                  type="text"
                  value={maintAnnouncement}
                  onChange={(e) => setMaintAnnouncement(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-xs focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Expected Window Duration (Minutes)</label>
                <input
                  type="number"
                  value={maintDurationMin}
                  onChange={(e) => setMaintDurationMin(parseInt(e.target.value, 10) || 30)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  onClick={handleToggleMaintenance}
                  disabled={isProcessing}
                  className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 cursor-pointer transition-all ${
                    app.maintenanceState === 'SCHEDULED_MAINTENANCE'
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  }`}
                >
                  <PauseCircle className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>
                    {app.maintenanceState === 'SCHEDULED_MAINTENANCE'
                      ? 'Close Maintenance Window'
                      : 'Activate Maintenance Mode'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: AUDIT HISTORY */}
        {activeTab === 'audit' && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  Cryptographic Audit Ledger ({(app?.auditHistory?.length || 0)} Recorded Events)
                </h4>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-mono border border-emerald-500/30">
                  Tamper-Evident SHA-256
                </span>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar pt-1">
                {app.auditHistory.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-cyan-300 font-bold">{entry.action}</span>
                        <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 text-[10px]">
                          {entry.actor}
                        </span>
                      </div>
                      <span className="text-slate-500 text-[10px]">{entry.timestamp}</span>
                    </div>
                    <p className="text-slate-300 text-[11px]">{entry.details}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
