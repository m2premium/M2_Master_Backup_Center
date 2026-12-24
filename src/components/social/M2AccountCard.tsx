// src/components/social/M2AccountCard.tsx
// Authoritative Redesigned Account Card for M2 Account Manager (V1.0.0)
// Specification 1-7, 13, 20, 22, 27: Dark premium card, masked password, reveal toggle, URL, Edit, Delete, Sync Status

import React, { useState } from 'react';
import {
  Globe,
  Key,
  Eye,
  EyeOff,
  Copy,
  Check,
  Edit3,
  Trash2,
  MoreVertical,
  RefreshCw,
  Star,
  ExternalLink,
  ShieldCheck,
  Smartphone,
  LogOut,
  Cookie,
  User,
  AlertTriangle,
} from 'lucide-react';
import { SocialAccountRecord } from '../../types/m2SocialMediaTypes';
import { BUILTIN_SOCIAL_PLATFORMS } from '../../data/m2SocialMediaPlatforms';
import { m2SocialMediaService } from '../../services/m2SocialMediaService';
import { m2SyncLayerService } from '../../services/m2SyncLayerService';

interface M2AccountCardProps {
  account: SocialAccountRecord;
  isRevealed: boolean;
  revealedPassword?: string;
  remainingSecs?: number;
  onRevealPassword: (account: SocialAccountRecord) => void;
  onHidePassword: (account: SocialAccountRecord) => void;
  onEdit: (account: SocialAccountRecord) => void;
  onDelete: (account: SocialAccountRecord) => void;
  onOpenBrowser: (url: string, title?: string) => void;
  onOpenExternalApp?: (account: SocialAccountRecord) => void;
  onShowToast: (text: string, type?: 'SUCCESS' | 'INFO' | 'ERROR') => void;
}

export const M2AccountCard: React.FC<M2AccountCardProps> = ({
  account,
  isRevealed,
  revealedPassword,
  remainingSecs = 20,
  onRevealPassword,
  onHidePassword,
  onEdit,
  onDelete,
  onOpenBrowser,
  onOpenExternalApp,
  onShowToast,
}) => {
  const [copiedField, setCopiedField] = useState<'username' | 'password' | 'url' | null>(null);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [showFullUsername, setShowFullUsername] = useState(false);

  const platDef = BUILTIN_SOCIAL_PLATFORMS.find(
    (p) => p.name.toLowerCase() === account.platformName.toLowerCase() || p.id === account.platformId
  );

  const brandColor = platDef?.accentColor || '#8B5CF6';
  const effectiveUrl = account.loginUrl || platDef?.loginUrl || platDef?.baseUrl || 'https://accounts.google.com';

  // Copy helper with visual feedback
  const handleCopy = async (text: string, field: 'username' | 'password' | 'url') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      onShowToast(`Copied ${field} to clipboard.`, 'SUCCESS');
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      onShowToast(`Failed to copy ${field}.`, 'ERROR');
    }
  };

  // Sync status pill helper (Specification 13)
  const renderSyncStatus = () => {
    const status = account.syncStatus || 'SYNCED';
    switch (status) {
      case 'SYNCED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>✓ Synced</span>
          </span>
        );
      case 'SYNCING':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
            <RefreshCw className="w-2.5 h-2.5 animate-spin" />
            <span>⟳ Syncing...</span>
          </span>
        );
      case 'SYNC_PENDING':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            <span>⚠ Sync Pending</span>
          </span>
        );
      case 'LOCAL_ONLY':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-700/60 text-slate-300 border border-slate-600/40">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            <span>● Local Only</span>
          </span>
        );
      case 'SYNC_FAILED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
            <span>✕ Sync Failed</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div
      id={`m2-account-card-${account.id}`}
      className="group relative rounded-2xl bg-slate-900/90 border border-slate-800/90 hover:border-slate-700 hover:shadow-2xl transition-all duration-200 flex flex-col justify-between overflow-visible"
      style={{
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4)',
      }}
    >
      {/* ===================================================================== */}
      {/* 1. CARD HEADER: [ACCOUNT ICON] + USERNAME / EMAIL (Spec 1, 2)         */}
      {/* ===================================================================== */}
      <div className="p-4 sm:p-5 pb-3">
        <div className="flex items-start justify-between gap-3">
          {/* Account Icon + Platform Identity */}
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center font-black text-white text-base shadow-lg shrink-0 border border-white/10"
              style={{
                backgroundColor: brandColor,
                boxShadow: `0 4px 14px ${brandColor}40`,
              }}
            >
              {account.platformName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm sm:text-base text-white tracking-tight">
                  {account.accountName}
                </h3>
                {account.isFavorite && (
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                )}
              </div>
              <span className="text-[11px] font-semibold text-slate-400">
                {account.platformName}
              </span>
            </div>
          </div>

          {/* Sync Status Badge & More Menu Trigger */}
          <div className="flex items-center gap-1.5 shrink-0">
            {renderSyncStatus()}

            <div className="relative">
              <button
                id={`m2-card-more-btn-${account.id}`}
                onClick={() => setIsMoreOpen(!isMoreOpen)}
                className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer border border-slate-700/60"
                title="More actions"
              >
                <MoreVertical className="w-3.5 h-3.5" />
              </button>

              {/* Secondary Actions Dropdown Menu (Specification 20) */}
              {isMoreOpen && (
                <div
                  className="absolute right-0 top-full mt-1.5 w-52 rounded-xl bg-slate-950 border border-slate-800 shadow-2xl p-1 z-50 text-xs"
                  onClick={() => setIsMoreOpen(false)}
                >
                  <button
                    onClick={() => onOpenBrowser(effectiveUrl, `${account.platformName} (${account.username})`)}
                    className="w-full px-3 py-2 rounded-lg text-left text-slate-200 hover:bg-slate-800/80 flex items-center gap-2 font-medium"
                  >
                    <Globe className="w-3.5 h-3.5 text-purple-400" />
                    <span>Open in M2 Browser</span>
                  </button>

                  <button
                    onClick={() => handleCopy(account.username, 'username')}
                    className="w-full px-3 py-2 rounded-lg text-left text-slate-200 hover:bg-slate-800/80 flex items-center gap-2 font-medium"
                  >
                    <User className="w-3.5 h-3.5 text-blue-400" />
                    <span>Copy Username</span>
                  </button>

                  <button
                    onClick={async () => {
                      try {
                        const pass = await m2SocialMediaService.revealPassword(account.id);
                        handleCopy(pass, 'password');
                      } catch (e: any) {
                        onShowToast(e.message || 'Vault locked. Please authenticate.', 'ERROR');
                      }
                    }}
                    className="w-full px-3 py-2 rounded-lg text-left text-slate-200 hover:bg-slate-800/80 flex items-center gap-2 font-medium"
                  >
                    <Key className="w-3.5 h-3.5 text-amber-400" />
                    <span>Copy Password</span>
                  </button>

                  <button
                    onClick={() => {
                      m2SocialMediaService.syncSingleAccount(account.id);
                      m2SyncLayerService.executeSync('ACCOUNT_CARD_MANUAL');
                      onShowToast(`Synchronizing ${account.accountName}...`, 'INFO');
                    }}
                    className="w-full px-3 py-2 rounded-lg text-left text-slate-200 hover:bg-slate-800/80 flex items-center gap-2 font-medium"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Sync Now</span>
                  </button>

                  <button
                    onClick={() => m2SocialMediaService.toggleFavorite(account.id)}
                    className="w-full px-3 py-2 rounded-lg text-left text-slate-200 hover:bg-slate-800/80 flex items-center gap-2 font-medium"
                  >
                    <Star className={`w-3.5 h-3.5 ${account.isFavorite ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
                    <span>{account.isFavorite ? 'Unfavorite' : 'Mark Favorite'}</span>
                  </button>

                  <button
                    onClick={() => {
                      m2SocialMediaService.clearCookiesForAccount(account.id);
                      onShowToast('Session cookies cleared.', 'INFO');
                    }}
                    className="w-full px-3 py-2 rounded-lg text-left text-slate-200 hover:bg-slate-800/80 flex items-center gap-2 font-medium"
                  >
                    <Cookie className="w-3.5 h-3.5 text-amber-400" />
                    <span>Clear Session Cookies</span>
                  </button>

                  <button
                    onClick={() => {
                      m2SocialMediaService.updateSessionState(account.id, 'LOGGED_OUT');
                      onShowToast('Logged out of session.', 'INFO');
                    }}
                    className="w-full px-3 py-2 rounded-lg text-left text-rose-300 hover:bg-rose-950/40 flex items-center gap-2 font-medium border-t border-slate-800 mt-1 pt-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-400" />
                    <span>Logout Session</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Username / Email Row (Specification 2) */}
        <div className="mt-3">
          <div
            onClick={() => setShowFullUsername(!showFullUsername)}
            className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition cursor-pointer"
            title="Tap to copy or expand full username"
          >
            <div className="flex items-center gap-2 overflow-hidden">
              <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span
                className={`font-mono text-xs text-purple-200 font-semibold select-all ${
                  showFullUsername ? 'break-all' : 'truncate'
                }`}
              >
                {account.username}
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleCopy(account.username, 'username');
              }}
              className="p-1 rounded text-slate-400 hover:text-white transition shrink-0"
              title="Copy username"
            >
              {copiedField === 'username' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2. MIDDLE ROWS: PASSWORD & WEBSITE / LOGIN URL (Spec 3, 4, 5)         */}
      {/* ===================================================================== */}
      <div className="px-4 sm:px-5 py-3 border-t border-slate-800/80 space-y-2.5">
        {/* Password Row (Specification 3 & 4) */}
        <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/90 flex items-center justify-between text-xs gap-2">
          <div className="flex items-center gap-2 overflow-hidden min-w-0">
            <Key className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            {isRevealed ? (
              <span className="font-mono text-emerald-300 font-bold tracking-wider select-all truncate text-xs">
                {revealedPassword}
              </span>
            ) : (
              <span className="font-mono text-slate-500 tracking-widest text-xs select-none">
                •••••••••••••••••••
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isRevealed && (
              <span className="text-[10px] font-mono text-amber-400 mr-1 font-bold animate-pulse">
                {remainingSecs}s
              </span>
            )}

            {/* 👁 Show / 🙈 Hide Password Toggle */}
            <button
              id={`m2-toggle-pwd-${account.id}`}
              onClick={() => {
                if (isRevealed) {
                  onHidePassword(account);
                } else {
                  onRevealPassword(account);
                }
              }}
              className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer border border-slate-700/60"
              title={isRevealed ? 'Hide Password' : 'Show Password (requires auth)'}
            >
              {isRevealed ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Hide</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-purple-300" />
                  <span className="hidden sm:inline">Show</span>
                </>
              )}
            </button>

            {/* Copy Password Button */}
            <button
              onClick={async () => {
                try {
                  const pass = isRevealed && revealedPassword
                    ? revealedPassword
                    : await m2SocialMediaService.revealPassword(account.id);
                  handleCopy(pass, 'password');
                } catch (e: any) {
                  onShowToast(e.message || 'Vault locked. Please authenticate.', 'ERROR');
                }
              }}
              className="p-1.5 rounded-lg bg-slate-800/60 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer border border-slate-700/60"
              title="Copy password to clipboard"
            >
              {copiedField === 'password' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Website / Login URL Row (Specification 5) */}
        <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/90 flex items-center justify-between text-xs gap-2">
          <div className="flex items-center gap-2 overflow-hidden min-w-0">
            <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <button
              onClick={() => onOpenBrowser(effectiveUrl, `${account.platformName} (${account.username})`)}
              className="text-left font-mono text-[11px] text-cyan-300 hover:text-cyan-200 hover:underline truncate transition cursor-pointer"
              title="Click to open in M2 Browser"
            >
              {effectiveUrl}
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onOpenBrowser(effectiveUrl, `${account.platformName} (${account.username})`)}
              className="px-2 py-1 rounded-lg bg-cyan-950/50 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold flex items-center gap-1 transition cursor-pointer"
              title="Open website in M2 Browser"
            >
              <Globe className="w-3 h-3" />
              <span>M2 Browser</span>
            </button>
            <button
              onClick={() => handleCopy(effectiveUrl, 'url')}
              className="p-1 rounded text-slate-400 hover:text-white transition"
              title="Copy URL"
            >
              {copiedField === 'url' ? (
                <Check className="w-3 h-3 text-emerald-400" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 3. CARD FOOTER: EDIT & DELETE BUTTONS (Spec 1, 6, 7)                  */}
      {/* ===================================================================== */}
      <div className="p-3 sm:px-5 border-t border-slate-800/80 bg-slate-950/40 rounded-b-2xl flex items-center justify-between gap-3">
        {/* Edit Button (Specification 6) */}
        <button
          id={`m2-edit-account-btn-${account.id}`}
          onClick={() => onEdit(account)}
          className="flex-1 py-2 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 text-slate-200 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer border border-slate-700/80 shadow-sm"
        >
          <Edit3 className="w-3.5 h-3.5 text-purple-400" />
          <span>Edit</span>
        </button>

        {/* Delete Button (Specification 7) */}
        <button
          id={`m2-delete-account-btn-${account.id}`}
          onClick={() => onDelete(account)}
          className="flex-1 py-2 px-3 rounded-xl bg-rose-950/30 hover:bg-rose-900/50 text-rose-300 hover:text-rose-200 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer border border-rose-500/30 shadow-sm"
        >
          <Trash2 className="w-3.5 h-3.5 text-rose-400" />
          <span>Delete</span>
        </button>
      </div>
    </div>
  );
};
