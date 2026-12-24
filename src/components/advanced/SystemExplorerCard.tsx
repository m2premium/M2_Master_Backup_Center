// src/components/advanced/SystemExplorerCard.tsx
// =========================================================================
// M2 CMD — COMPLETE ADVANCED & SYSTEM CARD ACTIONS UPGRADE
// Upgraded System Explorer Card for M2 Advanced & System Visual Explorer
// Supports globally across EVERY eligible card:
// • OPEN — existing primary action
// • BACKUP ZIP — real complete ZIP generation & download
// • UPDATE — pre-update rollback snapshot, version advancement & safety rollback
// • RENAME — rename display name, strictly preserving original ID & routes
//
// Desktop UI: [OPEN] [BACKUP ZIP] [UPDATE] [RENAME]
// Mobile UI: [OPEN] + [⋮ ACTIONS] dropdown menu
// =========================================================================

import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowUpRight,
  Shield,
  Layers,
  Boxes,
  Zap,
  Sliders,
  Database,
  Activity,
  Server,
  Key,
  FolderTree,
  Terminal,
  Cpu,
  Radio,
  FileCode,
  Lock,
  Download,
  RefreshCw,
  Edit3,
  MoreVertical,
  Check,
  X,
  Loader2,
  RotateCcw,
  AlertCircle,
  FileArchive,
} from 'lucide-react';
import { SystemExplorerObject, SystemExplorerStatusVariant, ComponentRegistrationStatus } from '../../types/m2SystemExplorerTypes';
import { m2CardActionsService } from '../../services/m2CardActionsService';
import { m2UniversalPackageEngine } from '../../services/m2UniversalPackageEngine';

interface SystemExplorerCardProps {
  item: SystemExplorerObject;
  onOpen: (item: SystemExplorerObject) => void;
}

const getRegistrationBadge = (status?: ComponentRegistrationStatus) => {
  switch (status) {
    case 'REGISTERED_AND_VERIFIED':
      return (
        <span className="text-[9px] font-mono font-medium px-1.5 py-0.2 rounded bg-emerald-950/70 text-emerald-300 border border-emerald-800/60 inline-flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-emerald-400" />
          Verified
        </span>
      );
    case 'DISCOVERED':
      return (
        <span className="text-[9px] font-mono font-medium px-1.5 py-0.2 rounded bg-cyan-950/70 text-cyan-300 border border-cyan-800/60 inline-flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-cyan-400" />
          Discovered
        </span>
      );
    case 'INACTIVE':
      return (
        <span className="text-[9px] font-mono font-medium px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700 inline-flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-slate-500" />
          Inactive
        </span>
      );
    case 'MISSING_DEPENDENCIES':
      return (
        <span className="text-[9px] font-mono font-medium px-1.5 py-0.2 rounded bg-amber-950/70 text-amber-300 border border-amber-800/60 inline-flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-amber-400" />
          Missing Deps
        </span>
      );
    case 'METADATA_UNAVAILABLE':
      return (
        <span className="text-[9px] font-mono font-medium px-1.5 py-0.2 rounded bg-rose-950/70 text-rose-300 border border-rose-800/60 inline-flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-rose-400" />
          Metadata Unavail
        </span>
      );
    default:
      return null;
  }
};

const getCategoryIcon = (category: string, type: string) => {
  const t = type.toLowerCase();
  if (t.includes('kernel') || t.includes('cpu')) return <Cpu className="w-3.5 h-3.5 text-cyan-400" />;
  if (t.includes('module')) return <Boxes className="w-3.5 h-3.5 text-indigo-400" />;
  if (t.includes('feature') || t.includes('capability')) return <Zap className="w-3.5 h-3.5 text-amber-400" />;
  if (t.includes('security') || t.includes('cve') || t.includes('gvr') || t.includes('permission'))
    return <Shield className="w-3.5 h-3.5 text-emerald-400" />;
  if (t.includes('database') || t.includes('storage')) return <Database className="w-3.5 h-3.5 text-blue-400" />;
  if (t.includes('diagnostics') || t.includes('telemetry') || t.includes('health'))
    return <Activity className="w-3.5 h-3.5 text-rose-400" />;
  if (t.includes('registry')) return <FolderTree className="w-3.5 h-3.5 text-purple-400" />;
  if (t.includes('config')) return <Sliders className="w-3.5 h-3.5 text-teal-400" />;
  if (t.includes('runtime') || t.includes('deploy') || t.includes('ingress'))
    return <Server className="w-3.5 h-3.5 text-sky-400" />;
  if (t.includes('bootstrap')) return <Radio className="w-3.5 h-3.5 text-orange-400" />;
  return <Layers className="w-3.5 h-3.5 text-slate-400" />;
};

const getStatusBadgeClass = (variant: SystemExplorerStatusVariant) => {
  switch (variant) {
    case 'success':
      return 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60';
    case 'warning':
      return 'bg-amber-950/60 text-amber-300 border-amber-800/60';
    case 'error':
      return 'bg-rose-950/60 text-rose-300 border-rose-800/60';
    case 'info':
      return 'bg-cyan-950/60 text-cyan-300 border-cyan-800/60';
    default:
      return 'bg-slate-800/60 text-slate-300 border-slate-700/60';
  }
};

const getStatusDotColor = (variant: SystemExplorerStatusVariant) => {
  switch (variant) {
    case 'success':
      return 'bg-emerald-400';
    case 'warning':
      return 'bg-amber-400';
    case 'error':
      return 'bg-rose-400';
    case 'info':
      return 'bg-cyan-400';
    default:
      return 'bg-slate-400';
  }
};

export const SystemExplorerCard: React.FC<SystemExplorerCardProps> = ({ item, onOpen }) => {
  // Action running states
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isRollingBack, setIsRollingBack] = useState(false);

  // Rename modal / inline prompt state
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(item.name);

  // Mobile menu dropdown state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Notification feedback state
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Universal Package Engine: Backup Created Details badge state
  const [backupCreatedDetails, setBackupCreatedDetails] = useState<{
    name: string;
    type: string;
    version: string;
    date: string;
    filename: string;
  } | null>(null);

  // Track rollback snapshot reactively across card actions
  const [actionTick, setActionTick] = useState(0);
  useEffect(() => {
    return m2CardActionsService.subscribe(() => setActionTick((t) => t + 1));
  }, []);
  const rollbackSnapshot = m2CardActionsService.getRollbackSnapshot(item.id);
  void actionTick;

  // Close mobile menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };
    if (isMobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobileMenuOpen]);

  // Keep rename value in sync when item name changes
  useEffect(() => {
    setRenameValue(item.name);
  }, [item.name]);

  const showFeedback = (text: string, type: 'success' | 'error' | 'info') => {
    setFeedback({ text, type });
    setTimeout(() => {
      setFeedback(null);
    }, 4000);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, form, a, [data-card-interactive="true"]')) {
      return;
    }
    e.preventDefault();
    if (isRenaming) return;
    onOpen(item);
  };

  // BACKUP ZIP action
  const handleBackupZip = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMobileMenuOpen(false);
    if (isBackingUp || isUpdating) return;

    setIsBackingUp(true);
    showFeedback('Generating signed ZIP package...', 'info');

    const res = await m2CardActionsService.executeBackupZip(item);
    setIsBackingUp(false);

    if (res.success && res.data) {
      const meta = res.data.metadata;
      setBackupCreatedDetails({
        name: res.data.packageName || res.data.filename.replace(/\.zip$/i, ''),
        type: meta?.backupType || (item.category === 'Architecture' ? 'LAYER BACKUP' : item.category === 'Modules' ? 'MODULE BACKUP' : 'COMPONENT BACKUP'),
        version: meta?.version || item.version || '1.0.0',
        date: meta?.createdAt ? meta.createdAt.slice(0, 19).replace('T', ' ') : new Date().toISOString().slice(0, 19).replace('T', ' '),
        filename: res.data.filename,
      });
      showFeedback(`✓ Backup Created: ${res.data.filename}`, 'success');
    } else {
      showFeedback(res.message || 'Backup failed', 'error');
    }
  };

  // UPDATE action
  const handleUpdate = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMobileMenuOpen(false);
    if (isUpdating || isBackingUp) return;

    setIsUpdating(true);
    showFeedback('Creating snapshot & updating...', 'info');

    const res = await m2CardActionsService.executeUpdate(item);
    setIsUpdating(false);

    if (res.success) {
      showFeedback(`Updated ✓ v${res.data?.newVersion}`, 'success');
    } else {
      showFeedback(res.message || 'Update failed', 'error');
    }
  };

  // ROLLBACK action
  const handleRollback = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMobileMenuOpen(false);
    if (isRollingBack) return;

    setIsRollingBack(true);
    showFeedback('Rolling back from snapshot...', 'info');

    const res = await m2CardActionsService.executeRollback(item);
    setIsRollingBack(false);

    if (res.success) {
      showFeedback(res.message, 'success');
    } else {
      showFeedback(res.message || 'Rollback failed', 'error');
    }
  };

  // RENAME action: submit
  const handleRenameSubmit = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const trimmed = renameValue.trim();
    if (!trimmed) {
      showFeedback('Name cannot be empty', 'error');
      return;
    }

    const res = await m2CardActionsService.executeRename(item, trimmed);
    setIsRenaming(false);

    if (res.success) {
      showFeedback('Display name updated ✓', 'success');
    } else {
      showFeedback(res.message || 'Rename failed', 'error');
    }
  };

  const handleRenameCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRenameValue(item.name);
    setIsRenaming(false);
  };

  const isBusy = isBackingUp || isUpdating || isRollingBack;

  return (
    <div
      id={`sys-card-${item.id}`}
      onClick={handleCardClick}
      className="group relative flex flex-col justify-between min-w-0 p-3.5 bg-slate-900/90 hover:bg-slate-850 border border-slate-800/80 hover:border-cyan-500/50 rounded-xl transition-all duration-150 shadow-sm hover:shadow-cyan-950/20 hover:shadow-md cursor-pointer text-left focus-within:ring-1 focus-within:ring-cyan-500"
    >
      <div className="min-w-0">
        {/* Card Header: Type Badge, Version & Status Indicator */}
        <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="p-1 rounded bg-slate-800/80 border border-slate-700/50 shrink-0">
              {getCategoryIcon(item.category, item.type)}
            </span>
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider truncate">
              {item.type}
            </span>
            {item.version && (
              <span className="text-[10px] font-mono text-cyan-400/90 bg-cyan-950/60 border border-cyan-800/50 px-1.5 py-0.2 rounded shrink-0">
                v{item.version}
              </span>
            )}
          </div>

          <div
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-medium border shrink-0 ${getStatusBadgeClass(
              item.statusVariant
            )}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${getStatusDotColor(item.statusVariant)}`} />
            <span className="truncate max-w-[80px]">{item.status}</span>
          </div>
        </div>

        {/* Card Title or Inline Rename Form */}
        {isRenaming ? (
          <form
            onSubmit={handleRenameSubmit}
            onClick={(e) => e.stopPropagation()}
            data-card-interactive="true"
            className="mb-2 p-1.5 bg-slate-950 border border-cyan-400/70 rounded-lg flex items-center gap-1.5 shadow-[0_0_12px_rgba(6,182,212,0.2)]"
          >
            <input
              type="text"
              value={renameValue}
              autoFocus
              aria-label={`Rename ${item.name}`}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.stopPropagation();
                  setRenameValue(item.name);
                  setIsRenaming(false);
                }
              }}
              className="flex-1 min-w-0 bg-transparent text-xs text-white px-1.5 py-1 focus:outline-none font-sans"
              placeholder="Enter new display name"
            />
            <button
              type="submit"
              title="Save Name"
              aria-label="Save Rename"
              className="px-2 py-1 text-[11px] font-semibold bg-emerald-600/30 hover:bg-emerald-500/40 text-emerald-300 border border-emerald-500/40 rounded transition-colors cursor-pointer shrink-0 flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
            <button
              type="button"
              onClick={handleRenameCancel}
              title="Cancel Rename"
              aria-label="Cancel Rename"
              className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <h3 className="text-sm font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-1 mb-1 tracking-tight">
            {item.name}
          </h3>
        )}

        {/* Parent Module & Registration Status Meta */}
        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
          {item.registrationStatus && getRegistrationBadge(item.registrationStatus)}
          {item.parentModuleOrService && (
            <span className="text-[10px] font-mono text-slate-400 truncate max-w-[170px]" title={item.parentModuleOrService}>
              ↳ {item.parentModuleOrService}
            </span>
          )}
          {item.dependencies && item.dependencies.length > 0 && (
            <span className="text-[9px] font-mono text-slate-500 ml-auto shrink-0 tabular-nums">
              {item.dependencies.length} deps
            </span>
          )}
        </div>

        {/* Summary Description */}
        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-2">
          {item.summary}
        </p>

        {/* Universal Package Engine: Backup Created Structured UI */}
        {backupCreatedDetails && (
          <div
            onClick={(e) => e.stopPropagation()}
            data-card-interactive="true"
            className="mb-2 p-2 rounded-lg bg-emerald-950/80 border border-emerald-500/50 text-[10px] font-mono text-emerald-200 space-y-1 shadow-md animate-fadeIn"
          >
            <div className="flex items-center justify-between font-bold text-emerald-300 border-b border-emerald-800/60 pb-1">
              <span className="flex items-center gap-1">
                <Check className="w-3 h-3 text-emerald-400" /> Backup Created
              </span>
              <button
                type="button"
                onClick={() => setBackupCreatedDetails(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close backup notice"
              >
                ✕
              </button>
            </div>
            <div className="truncate">
              <span className="text-slate-400">Name:</span>{' '}
              <span className="text-cyan-300 font-bold">{backupCreatedDetails.name}</span>
            </div>
            <div className="flex items-center justify-between gap-1">
              <span><span className="text-slate-400">Type:</span> {backupCreatedDetails.type}</span>
              <span><span className="text-slate-400">Ver:</span> v{backupCreatedDetails.version}</span>
            </div>
            <div>
              <span className="text-slate-400">Date:</span> {backupCreatedDetails.date}
            </div>
          </div>
        )}
      </div>

      {/* Dynamic Feedback Banner */}
      {feedback && (
        <div
          data-card-interactive="true"
          className={`mb-2 px-2 py-1 rounded text-[11px] font-mono flex items-center justify-between gap-1 border animate-fadeIn ${
            feedback.type === 'success'
              ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
              : feedback.type === 'error'
              ? 'bg-rose-950/80 border-rose-500/40 text-rose-300'
              : 'bg-cyan-950/80 border-cyan-500/40 text-cyan-300'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <span className="truncate">{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-white cursor-pointer shrink-0"
            aria-label="Dismiss feedback"
          >
            ✕
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* CARD FOOTER: ALL ACTION CONTROLS VISIBLE, ACTIVE & NEVER CLIPPED      */}
      {/* Responsive wrapping grid: [OPEN] [BACKUP ZIP] [UPDATE] [RENAME]       */}
      {/* + [ROLLBACK] when snapshot exists across all screen widths            */}
      {/* ===================================================================== */}
      <div
        data-card-interactive="true"
        onClick={(e) => e.stopPropagation()}
        className="mt-2 pt-2.5 border-t border-slate-800/70 space-y-1.5 relative z-10 min-w-0"
      >
        <div className="grid grid-cols-2 gap-1.5 w-full">
          {/* 1. OPEN (Primary Action) */}
          <button
            type="button"
            id={`btn-open-${item.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onOpen(item);
            }}
            className="inline-flex items-center justify-center gap-1 min-h-[32px] text-xs font-semibold text-cyan-300 hover:text-white px-2 py-1 rounded-lg bg-cyan-950/55 hover:bg-cyan-900/75 border border-cyan-500/40 hover:border-cyan-400 transition-all cursor-pointer shadow-sm whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 active:scale-[0.98]"
            title="Open detail & configuration view"
          >
            <span>Open</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>

          {/* 2. BACKUP ZIP */}
          <button
            type="button"
            id={`btn-backup-zip-${item.id}`}
            onClick={handleBackupZip}
            disabled={isBusy}
            className="inline-flex items-center justify-center gap-1 min-h-[32px] text-xs font-medium text-slate-200 hover:text-white px-2 py-1 rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-slate-700 hover:border-cyan-500/40 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 active:scale-[0.98]"
            title="Export full signed ZIP backup of this card"
          >
            {isBackingUp ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400 shrink-0" />
            ) : (
              <FileArchive className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            )}
            <span>Backup ZIP</span>
          </button>

          {/* 3. UPDATE */}
          <button
            type="button"
            id={`btn-update-${item.id}`}
            onClick={handleUpdate}
            disabled={isBusy}
            className="inline-flex items-center justify-center gap-1 min-h-[32px] text-xs font-medium text-slate-200 hover:text-white px-2 py-1 rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-slate-700 hover:border-emerald-500/40 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 active:scale-[0.98]"
            title="Update card version with pre-update rollback snapshot"
          >
            {isUpdating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400 shrink-0" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            )}
            <span>Update</span>
          </button>

          {/* 4. RENAME — Always visible, never clipped, opens inline rename editor */}
          <button
            type="button"
            id={`btn-rename-${item.id}`}
            onClick={(e) => {
              e.stopPropagation();
              setRenameValue(item.name);
              setIsRenaming((prev) => !prev);
            }}
            disabled={isBusy}
            aria-expanded={isRenaming}
            className={`inline-flex items-center justify-center gap-1 min-h-[32px] text-xs font-medium px-2 py-1 rounded-lg border transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-[0.98] ${
              isRenaming
                ? 'bg-amber-500/20 text-amber-200 border-amber-400/70'
                : 'bg-slate-800/85 hover:bg-slate-700 text-slate-200 hover:text-white border-slate-700 hover:border-amber-400/50'
            }`}
            title="Rename display name (preserves ID, routes & dependencies)"
          >
            <Edit3 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Rename</span>
          </button>
        </div>

        {/* 5. ROLLBACK (Full-width button whenever rollback snapshot exists) */}
        {rollbackSnapshot && (
          <button
            type="button"
            id={`btn-rollback-${item.id}`}
            onClick={handleRollback}
            disabled={isBusy}
            title={`Rollback to v${rollbackSnapshot.originalVersion} (${rollbackSnapshot.createdAt.slice(11, 19)})`}
            className="w-full justify-center min-h-[30px] text-[11px] font-mono text-amber-300 hover:text-amber-100 bg-amber-950/50 hover:bg-amber-900/60 border border-amber-500/40 px-2 py-1 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className={`w-3 h-3 shrink-0 ${isRollingBack ? 'animate-spin' : ''}`} />
            <span>Rollback to v{rollbackSnapshot.originalVersion}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default SystemExplorerCard;
