// src/components/setlite/tracking/M2ApplicationCard.tsx
import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Cpu,
  Download,
  Edit3,
  ExternalLink,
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
  Trash2,
  Unlock,
  Upload,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  M2TrackedApplication,
  M2ChildCommand,
  M2AppHealthStatus,
  M2AppOnlineStatus,
  M2AppSourceType,
} from '../../../types/m2TrackingTypes';
import { m2VisibilityEngine } from '../../../services/m2VisibilityEngine';

interface M2ApplicationCardProps {
  app: M2TrackedApplication;
  isSelected: boolean;
  onToggleSelect: (appId: string) => void;
  onOpenControlModal: (
    app: M2TrackedApplication,
    initialTab: 'update' | 'upgrade' | 'replace' | 'freeze' | 'metadata' | 'maintenance' | 'audit'
  ) => void;
  onOpenLifecycleModal: (app: M2TrackedApplication, actionType: 'REMOVE' | 'DELETE') => void;
  onQuickAction: (appId: string, actionType: string, payload?: any) => void;
}

export const M2ApplicationCard: React.FC<M2ApplicationCardProps> = ({
  app,
  isSelected,
  onToggleSelect,
  onOpenControlModal,
  onOpenLifecycleModal,
  onQuickAction,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isExecutingQuickAction, setIsExecutingQuickAction] = useState<boolean>(false);

  const isRemoved = app.lifecycleState === 'REMOVED';
  const isDeleted = app.lifecycleState === 'DELETED';

  // Helper Badge Renderers
  const getHealthBadge = (health: M2AppHealthStatus) => {
    switch (health) {
      case 'HEALTHY':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Healthy
          </span>
        );
      case 'DEGRADED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Degraded
          </span>
        );
      case 'CRITICAL':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
            Critical
          </span>
        );
      case 'MAINTENANCE':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/30 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            Maintenance
          </span>
        );
    }
  };

  const getOnlineBadge = (status: M2AppOnlineStatus) => {
    switch (status) {
      case 'ONLINE':
        return (
          <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
            <Wifi className="w-3 h-3 text-emerald-400" />
            ONLINE
          </span>
        );
      case 'STANDBY':
        return (
          <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 flex items-center gap-1">
            <Radio className="w-3 h-3 text-cyan-400" />
            STANDBY
          </span>
        );
      case 'DEGRADED':
        return (
          <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-amber-950/80 text-amber-300 border border-amber-500/40 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            DEGRADED
          </span>
        );
      case 'OFFLINE':
      default:
        return (
          <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-slate-800 text-slate-400 border border-slate-700 flex items-center gap-1">
            <WifiOff className="w-3 h-3 text-slate-500" />
            OFFLINE
          </span>
        );
    }
  };

  const getSourceBadge = (source: M2AppSourceType) => {
    switch (source) {
      case 'INTERNAL_M2':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
            INTERNAL M2
          </span>
        );
      case 'EXTERNAL_DEV':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30">
            EXTERNAL DEV
          </span>
        );
      case 'EXTERNAL_INSTALLED':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
            EXT INSTALLED
          </span>
        );
      case 'LEGACY_EXISTING':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
            LEGACY MIGRATED
          </span>
        );
    }
  };

  const getEnvBadge = (env: string) => {
    switch (env) {
      case 'PRODUCTION':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-500/30">
            PROD
          </span>
        );
      case 'STAGING':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-amber-950/80 text-amber-300 border border-amber-500/30">
            STAGING
          </span>
        );
      case 'EDGE_CLUSTER':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-indigo-950/80 text-indigo-300 border border-indigo-500/30">
            EDGE
          </span>
        );
      case 'AIR_GAPPED':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-rose-950/80 text-rose-300 border border-rose-500/30">
            AIR-GAPPED
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">
            DEV
          </span>
        );
    }
  };

  const handleQuickProbe = () => {
    setIsExecutingQuickAction(true);
    onQuickAction(app.id, 'HEALTH_PROBE');
    setTimeout(() => setIsExecutingQuickAction(false), 800);
  };

  return (
    <div
      id={`m2-app-card-${app.id}`}
      className={`rounded-2xl border transition-all duration-200 overflow-hidden relative ${
        isDeleted
          ? 'bg-rose-950/20 border-rose-900/40 opacity-75'
          : isRemoved
          ? 'bg-amber-950/20 border-amber-900/40 opacity-85'
          : isSelected
          ? 'bg-gradient-to-b from-slate-900 via-slate-900 to-cyan-950/40 border-cyan-500/70 shadow-xl shadow-cyan-500/10 ring-1 ring-cyan-500/30'
          : 'bg-slate-900/90 hover:bg-slate-900/95 border-slate-800/80 hover:border-slate-700/80 shadow-lg'
      }`}
    >
      {/* Top Accent Stripe */}
      <div
        className={`h-1 w-full ${
          isDeleted
            ? 'bg-rose-600'
            : isRemoved
            ? 'bg-amber-500'
            : app.isFrozen
            ? 'bg-amber-500'
            : app.onlineStatus === 'ONLINE'
            ? 'bg-gradient-to-r from-emerald-500 via-cyan-500 to-indigo-500'
            : 'bg-slate-700'
        }`}
      />

      {/* Card Header */}
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {/* Multi-Select Checkbox */}
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => onToggleSelect(app.id)}
              disabled={isDeleted}
              className="mt-1 w-4 h-4 rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-cyan-500/50 cursor-pointer"
            />

            <div>
              {/* Registration Serial Number & App Name */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* Numbers-only sequential serial registration code */}
                <span
                  className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-black bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
                  title="Unique Father-Authoritative Registration Number"
                >
                  #{app.childRegNumber}
                </span>

                <h3 className="text-base font-bold text-slate-100 tracking-tight">{app.name}</h3>

                {/* Release Ready Certification Badge */}
                {app.releaseReady ? (
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1"
                    title="Certified Release Ready for Production"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    CERTIFIED
                  </span>
                ) : (
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40"
                    title="Pending Production Release Certification"
                  >
                    DEV/UNVERIFIED
                  </span>
                )}

                {/* Protected Core Infrastructure Badge */}
                {app.isProtected && (
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 flex items-center gap-1"
                    title={app.protectedReason || 'Protected Core Infrastructure'}
                  >
                    <Shield className="w-3 h-3 text-indigo-400" />
                    PROTECTED CORE
                  </span>
                )}

                {/* Lifecycle State Badge (if not normal active) */}
                {isRemoved && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    REMOVED (INACTIVE)
                  </span>
                )}
                {isDeleted && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                    DELETED TOMBSTONE
                  </span>
                )}

                {/* Frozen Status Badge */}
                {app.isFrozen && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-amber-400" />
                    FROZEN
                  </span>
                )}
              </div>

              {/* Package ID & Version */}
              <div className="flex items-center gap-2 mt-1 text-xs text-slate-400 font-mono">
                <span>{app.packageIdentity}</span>
                <span>•</span>
                <span className="text-cyan-300 font-bold">{app.appVersion}</span>
                <span>•</span>
                <span className="text-slate-500">Tracker: {app.childTrackerVersion}</span>
              </div>
            </div>
          </div>

          {/* Right Status Badges */}
          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            <div className="flex items-center gap-1.5">
              {getOnlineBadge(app.onlineStatus)}
              {getHealthBadge(app.healthStatus)}
            </div>
            <div className="flex items-center gap-1.5">
              {getSourceBadge(app.sourceType)}
              {getEnvBadge(app.environment)}
            </div>
          </div>
        </div>

        {/* Telemetry Strip & Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" /> CPU
            </span>
            <span className="text-slate-200 font-bold">{app.telemetry.cpuUsagePct}%</span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              <HardDrive className="w-3.5 h-3.5 text-indigo-400" /> RAM
            </span>
            <span className="text-slate-200 font-bold">{app.telemetry.memoryUsagePct}%</span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-emerald-400" /> RTT
            </span>
            <span className="text-emerald-300 font-bold">{app.telemetry.latencyMs}ms</span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-purple-400" /> Sessions
            </span>
            <span className="text-purple-300 font-bold">{app.telemetry.activeSessions}</span>
          </div>
        </div>

        {/* Location & Heartbeat Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1">
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span>
              {app.location.city}, {app.location.country} ({app.location.ipAddress})
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>
              Heartbeat: <strong className="text-slate-200">{app.lastHeartbeat}</strong>
            </span>
          </div>
        </div>

        {/* Action Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Update Version */}
            <button
              onClick={() => onOpenControlModal(app, 'update')}
              disabled={isDeleted}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer border ${
                app.updateState === 'UPDATE_AVAILABLE'
                  ? 'bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border-cyan-500/40 animate-pulse'
                  : 'bg-slate-800/90 hover:bg-slate-700 text-slate-300 border-slate-700/80'
              }`}
              title="Update Application Version"
            >
              <Download className="w-3 h-3 text-cyan-400" />
              <span>Update</span>
            </button>

            {/* Upgrade Tier */}
            <button
              onClick={() => onOpenControlModal(app, 'upgrade')}
              disabled={isDeleted}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700/80"
              title="Upgrade Application Tier"
            >
              <Flame className="w-3 h-3 text-purple-400" />
              <span>Upgrade</span>
            </button>

            {/* Replace Payload */}
            <button
              onClick={() => onOpenControlModal(app, 'replace')}
              disabled={isDeleted}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700/80"
              title="Hot-Swap / Replace Application Image"
            >
              <Upload className="w-3 h-3 text-emerald-400" />
              <span>Replace</span>
            </button>

            {/* Freeze / Resume Toggle */}
            <button
              onClick={() => onQuickAction(app.id, app.isFrozen ? 'RESUME' : 'FREEZE')}
              disabled={isDeleted}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer border ${
                app.isFrozen
                  ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/40'
                  : 'bg-slate-800/90 hover:bg-slate-700 text-slate-300 border-slate-700/80'
              }`}
              title={app.isFrozen ? 'Resume / Thaw Application' : 'Freeze / Lock Application'}
            >
              {app.isFrozen ? (
                <>
                  <Unlock className="w-3 h-3 text-amber-400" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3 text-slate-400" />
                  <span>Freeze</span>
                </>
              )}
            </button>

            {/* Maintenance Toggle */}
            <button
              onClick={() => onOpenControlModal(app, 'maintenance')}
              disabled={isDeleted}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700/80"
              title="Configure Maintenance Window"
            >
              <PauseCircle className="w-3 h-3 text-amber-400" />
              <span>Maint</span>
            </button>

            {/* Quick Health Probe */}
            <button
              onClick={handleQuickProbe}
              disabled={isExecutingQuickAction || isDeleted}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700/80"
              title="Dispatch Health Check Probe"
            >
              <RefreshCw className={`w-3 h-3 text-emerald-400 ${isExecutingQuickAction ? 'animate-spin' : ''}`} />
              <span>Probe</span>
            </button>

            {/* Controlled REMOVE Button */}
            {!isDeleted && (
              <button
                onClick={() => onOpenLifecycleModal(app, 'REMOVE')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer border ${
                  isRemoved
                    ? 'bg-amber-950/60 hover:bg-amber-900/60 text-amber-300 border-amber-500/40'
                    : 'bg-slate-800/90 hover:bg-amber-950/60 hover:text-amber-300 text-slate-400 border-slate-700/80'
                }`}
                title={isRemoved ? 'Manage Removed State' : 'Controlled Removal from Active Tracking'}
              >
                <AlertTriangle className="w-3 h-3 text-amber-400" />
                <span>{isRemoved ? 'Re-activate / Removed' : 'Remove'}</span>
              </button>
            )}

            {/* Controlled DELETE Capability (Governed by M2 Visibility Engine) */}
            {(() => {
              const deleteEligibility = m2VisibilityEngine.evaluateEligibility(app, 'DELETE_APP');

              if (deleteEligibility.visible) {
                return (
                  <button
                    id={`m2-card-delete-${app.id}`}
                    onClick={() => m2VisibilityEngine.initiateCapability(app, 'DELETE_APP')}
                    disabled={!deleteEligibility.eligible}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer border ${
                      isDeleted
                        ? 'bg-rose-950/40 text-rose-400 border-rose-900/50'
                        : 'bg-slate-800/90 hover:bg-rose-950/60 hover:text-rose-300 text-slate-400 border-slate-700/80'
                    }`}
                    title={deleteEligibility.reasonMessage || 'Controlled Destructive Delete'}
                  >
                    <Trash2 className="w-3 h-3 text-rose-400" />
                    <span>{isDeleted ? 'Deleted (Tombstone)' : 'Delete'}</span>
                  </button>
                );
              }

              if (deleteEligibility.isProtected) {
                return (
                  <span
                    id={`m2-card-protected-${app.id}`}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 border border-slate-800 bg-slate-900/60 text-slate-500 cursor-not-allowed"
                    title={deleteEligibility.reasonMessage || 'Protected System Infrastructure (Cannot Delete)'}
                  >
                    <Shield className="w-3 h-3 text-amber-500/70" />
                    <span>Protected</span>
                  </span>
                );
              }

              return null;
            })()}
          </div>

          {/* Expand Details Drawer Button */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onOpenControlModal(app, 'metadata')}
              disabled={isDeleted}
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer border border-slate-700/80"
              title="Edit Metadata & Release Certification"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="px-3 py-1.5 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 text-xs font-mono flex items-center gap-1 border border-cyan-500/30 transition-colors cursor-pointer"
            >
              <span>{isExpanded ? 'Hide Details' : 'Full Telemetry'}</span>
              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Details Drawer */}
      {isExpanded && (
        <div className="bg-slate-950/90 border-t border-slate-800/80 p-5 space-y-4 animate-in slide-in-from-top-2 duration-200 text-xs">
          {/* Pairing & HMAC Contract Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 font-mono">
              <div className="text-slate-400 text-[11px] font-bold flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-cyan-400" />
                <span>Father/Child Secure Pairing Token</span>
              </div>
              <div className="text-cyan-300 text-[11px] bg-slate-950 p-2 rounded-lg border border-slate-800 truncate select-all">
                {app.pairingToken}
              </div>
              <div className="text-slate-500 text-[10px] truncate">
                HMAC Hash: {app.hmacSecretHash}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 font-mono">
              <div className="text-slate-400 text-[11px] font-bold flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-emerald-400" />
                <span>Network & Coordinates Detail</span>
              </div>
              <div className="text-slate-300 text-[11px] space-y-0.5">
                <div>
                  GPS Coords: <strong className="text-emerald-400">{app.location.latitude.toFixed(4)}°, {app.location.longitude.toFixed(4)}°</strong>
                </div>
                <div>
                  ISP Carrier: <strong className="text-slate-200">{app.location.ispName || 'Direct Edge'}</strong>
                </div>
                <div>
                  Throughput: <strong className="text-cyan-400">{app.telemetry.networkThroughputKbps || 0} Kbps</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Last Management Action & Tags */}
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-slate-500 text-[10px] block font-mono">LAST MANAGEMENT ACTION</span>
              <span className="text-slate-200 font-medium">{app.lastManagementAction}</span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {app.tags.map((t, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 text-[10px] font-mono flex items-center gap-1"
                >
                  <Tag className="w-2.5 h-2.5 text-cyan-400" />
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Lifecycle Tombstone Audit Data (if present) */}
          {(app.removedAt || app.deletedAt) && (
            <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-900/40 text-rose-300 space-y-1 font-mono text-[11px]">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                <span>Lifecycle History Record</span>
              </div>
              {app.removedAt && <div>Removed at: {app.removedAt} by {app.removedBy}</div>}
              {app.deletedAt && <div>Permanently deleted at: {app.deletedAt} by {app.deletedBy}</div>}
              {app.tombstoneReason && <div>Reason: {app.tombstoneReason}</div>}
            </div>
          )}

          {/* Recent Audit Ledger Entries for this Application */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-slate-300 text-[11px] font-bold">
              <span className="flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                Application Audit Trail ({(app?.auditHistory?.length || 0)} Events)
              </span>
              <button
                onClick={() => onOpenControlModal(app, 'audit')}
                className="text-cyan-400 hover:underline font-mono text-[10px] flex items-center gap-1"
              >
                Full Cryptographic Ledger <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-1.5">
              {app.auditHistory.slice(0, 3).map((aud) => (
                <div
                  key={aud.id}
                  className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] font-mono flex items-start justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-200 font-bold">{aud.action}</span>
                      <span className={`px-1.5 py-0.2 rounded text-[9px] ${
                        aud.result === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-400' :
                        aud.result === 'BLOCKED' ? 'bg-rose-500/10 text-rose-400' :
                        'bg-amber-500/10 text-amber-400'
                      }`}>
                        {aud.result}
                      </span>
                    </div>
                    <p className="text-slate-400 text-[10px]">{aud.details}</p>
                  </div>
                  <span className="text-slate-500 text-[9px] whitespace-nowrap">{aud.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
