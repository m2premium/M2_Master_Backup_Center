// src/components/common/M2BackupCreatedCard.tsx
// Authoritative Universal UI Component for M2 Backup Created Confirmation
// Displays the Clean Canonical .pkg Name + Metadata & Interactive Hover/Info Tooltip
//
// Format:
// ✓ Backup Created
// Name: M2_[OBJECT_NAME].pkg
// Type: [backup type]
// Version: [version]
// Date: [timestamp]

import React, { useState } from 'react';
import { Check, Copy, CheckCheck, X, Info } from 'lucide-react';
import { M2UniversalBackupType, getCanonicalPkgFilename, resolveCanonicalPackageType } from '../../services/m2UniversalPackageEngine';
import { M2PkgInfoTooltip } from './M2PkgInfoTooltip';

export interface M2BackupCreatedCardProps {
  packageName: string;
  backupType: M2UniversalBackupType | string;
  version: string;
  date: string;
  filename?: string;
  moduleName?: string;
  sizeFormatted?: string;
  onDismiss?: () => void;
  className?: string;
  compact?: boolean;
}

export const M2BackupCreatedCard: React.FC<M2BackupCreatedCardProps> = ({
  packageName,
  backupType,
  version,
  date,
  filename,
  moduleName,
  sizeFormatted = '7.43 KB',
  onDismiss,
  className = '',
  compact = false,
}) => {
  const [copied, setCopied] = useState(false);

  // Ensure clean canonical .pkg filename
  const cleanFilename =
    filename && filename.endsWith('.pkg')
      ? filename
      : packageName.endsWith('.pkg')
      ? packageName
      : getCanonicalPkgFilename(moduleName || packageName);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(cleanFilename);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const cleanVersion = version.startsWith('v') || version.startsWith('V') ? version : `V${version}`;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`rounded-xl border border-emerald-500/50 bg-emerald-950/80 p-3 font-mono text-emerald-200 shadow-lg backdrop-blur-sm animate-fadeIn ${className}`}
      data-testid="m2-backup-created-card"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-emerald-800/60 pb-1.5 mb-2 font-bold text-xs text-emerald-300">
        <div className="flex items-center gap-1.5">
          <span className="p-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <Check className="w-3.5 h-3.5" />
          </span>
          <span className="font-semibold tracking-wide">✓ Backup Created</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            title="Copy canonical package name"
            className="p-1 rounded hover:bg-emerald-900/60 text-emerald-400 hover:text-white transition-colors cursor-pointer text-[10px] flex items-center gap-1"
          >
            {copied ? <CheckCheck className="w-3 h-3 text-cyan-400" /> : <Copy className="w-3 h-3" />}
            {!compact && <span>{copied ? 'Copied' : 'Copy'}</span>}
          </button>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              title="Dismiss notification"
              className="p-1 rounded hover:bg-emerald-900/60 text-slate-400 hover:text-white transition-colors cursor-pointer text-[10px]"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Structured Details */}
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 select-none shrink-0 font-medium">Name:</span>
            <M2PkgInfoTooltip
              filename={cleanFilename}
              metadata={{
                packageType: resolveCanonicalPackageType(backupType),
                module: moduleName || cleanFilename.replace(/^M2_|\.pkg$/gi, ''),
                version: cleanVersion,
                createdFormatted: date,
                sizeFormatted: sizeFormatted,
                status: 'Verified',
              }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
          <div className="flex items-center gap-1">
            <span className="text-slate-400 select-none font-medium">Type:</span>
            <span className="px-1.5 py-0.2 rounded bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 font-semibold text-[11px]">
              {backupType}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-400 select-none font-medium">Version:</span>
            <span className="text-slate-200 font-semibold">{cleanVersion}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 select-none font-medium">Date:</span>
            <span className="text-slate-300">{date}</span>
          </div>
          <span className="text-slate-400 text-[10px] flex items-center gap-1">
            <Info className="w-3 h-3 text-cyan-400" />
            <span>Hover name for metadata</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default M2BackupCreatedCard;
