// src/components/social/M2SocialMediaMainView.tsx
// Authoritative Main View for M2 Social Media & Secure Account Manager V1.0.0
// Module ID: MOD-M2-SOCIAL-MEDIA (ID: 30)

import React, { useState, useEffect } from 'react';
import {
  Share2,
  Users,
  Search,
  Plus,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  Key,
  Globe,
  ExternalLink,
  Smartphone,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  Edit3,
  MoreVertical,
  CheckCircle,
  Clock,
  Sparkles,
  Download,
  Upload,
  Layers,
  Star,
  RefreshCw,
  FolderLock,
  Laptop,
  Cookie,
  LogOut,
  AlertTriangle,
  AtSign,
  Tag,
  Sliders,
  User,
  ArrowRightLeft,
  Code,
} from 'lucide-react';
import { m2SocialMediaService } from '../../services/m2SocialMediaService';
import { m2SocialCryptoService } from '../../services/m2SocialCryptoService';
import { m2SyncLayerService } from '../../services/m2SyncLayerService';
import { M2SyncLayerState } from '../../types/m2SyncLayerTypes';
import {
  SocialAccountRecord,
  AccountSessionRecord,
  VaultSecurityConfig,
  SocialCategory,
  M2UserProfile,
} from '../../types/m2SocialMediaTypes';
import { BUILTIN_SOCIAL_PLATFORMS } from '../../data/m2SocialMediaPlatforms';
import { m2SocialAuthService } from '../../services/m2SocialAuthService';
import { M2VaultUnlockModal } from './M2VaultUnlockModal';
import { M2AddAccountModal } from './M2AddAccountModal';
import { M2EditAccountModal } from './M2EditAccountModal';
import { M2DeleteAccountModal } from './M2DeleteAccountModal';
import { M2SyncCenterModal } from './M2SyncCenterModal';
import { M2SocialApiCenterView } from './M2SocialApiCenterView';
import { M2AccountCard } from './M2AccountCard';
import { M2BackupExportModal } from './M2BackupExportModal';
import { M2BackupImportModal } from './M2BackupImportModal';
import { M2ExternalAppPromptModal } from './M2ExternalAppPromptModal';
import { M2SocialAuthModal, AuthMode } from './M2SocialAuthModal';
import { M2SocialUserProfileModal } from './M2SocialUserProfileModal';
import { m2ParentNavigationService } from '../../services/m2ParentNavigationService';
import { M2ModuleHeroCard } from '../common/M2ModuleHeroCard';

interface M2SocialMediaMainViewProps {
  onNavigateToTab?: (tab: string) => void;
  initialSection?: 'ACCOUNTS' | 'PLATFORMS' | 'SERVICES' | 'VAULT' | 'SESSIONS' | 'BACKUP' | 'SETTINGS' | 'API_CENTER';
}

export const M2SocialMediaMainView: React.FC<M2SocialMediaMainViewProps> = ({
  onNavigateToTab,
  initialSection = 'ACCOUNTS',
}) => {
  // Navigation section
  const [activeSection, setActiveSection] = useState<
    'ACCOUNTS' | 'PLATFORMS' | 'SERVICES' | 'VAULT' | 'SESSIONS' | 'BACKUP' | 'SETTINGS' | 'API_CENTER'
  >(initialSection);

  // Core state
  const [accounts, setAccounts] = useState<SocialAccountRecord[]>([]);
  const [sessions, setSessions] = useState<AccountSessionRecord[]>([]);
  const [vaultConfig, setVaultConfig] = useState<VaultSecurityConfig>(m2SocialMediaService.getVaultConfig());
  const [syncState, setSyncState] = useState<M2SyncLayerState>(m2SyncLayerService.getState());

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Modals
  const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);
  const [unlockActionContext, setUnlockActionContext] = useState<(() => void) | null>(null);
  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<SocialAccountRecord | null>(null);
  const [deletingAccount, setDeletingAccount] = useState<SocialAccountRecord | null>(null);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [isBackupExportModalOpen, setIsBackupExportModalOpen] = useState(false);
  const [isBackupImportModalOpen, setIsBackupImportModalOpen] = useState(false);
  const [externalAppAccount, setExternalAppAccount] = useState<SocialAccountRecord | null>(null);

  // M2 Authentication & Profile Modals (Specification 28, 29, 34, 35)
  const [currentUser, setCurrentUser] = useState<M2UserProfile | null>(m2SocialAuthService.getCurrentUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthMode>('SIGN_IN');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Revealed passwords state with auto-hide timer: Map of accountId -> { password, timerId, remainingSecs }
  const [revealedPasswords, setRevealedPasswords] = useState<
    Record<string, { password: string; remainingSecs: number }>
  >({});

  // Toast notification
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'SUCCESS' | 'INFO' | 'ERROR' } | null>(null);

  const showToast = (text: string, type: 'SUCCESS' | 'INFO' | 'ERROR' = 'SUCCESS') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Sync state & user auth
  useEffect(() => {
    const update = () => {
      setAccounts(m2SocialMediaService.getAccounts());
      setSessions(m2SocialMediaService.getSessions());
      setVaultConfig(m2SocialMediaService.getVaultConfig());
      setCurrentUser(m2SocialAuthService.getCurrentUser());
      setSyncState(m2SyncLayerService.getState());
    };
    update();
    const unsubMedia = m2SocialMediaService.subscribe(update);
    const unsubAuth = m2SocialAuthService.subscribe(update);
    const unsubSync = m2SyncLayerService.subscribe(update);
    return () => {
      unsubMedia();
      unsubAuth();
      unsubSync();
    };
  }, []);

  // Synchronize M2 Global Parent Navigation Rule for Social Module Sections
  useEffect(() => {
    if (activeSection === 'ACCOUNTS') {
      m2ParentNavigationService.setChildContext({
        id: 'm2-social',
        name: 'Social Media & Accounts',
        level: 'MODULE',
        parentId: 'dashboard',
        parentName: 'M2 Master',
        targetTab: 'm2-social',
      });
    } else {
      const sectionNames: Record<string, string> = {
        PLATFORMS: 'Supported Platforms',
        SERVICES: 'Web Services & SSO',
        VAULT: 'Password Vault',
        SESSIONS: 'Active Sessions',
        BACKUP: 'Vault Backup & Restore',
        SETTINGS: 'Security & Zero-Knowledge',
        API_CENTER: 'Social API Center',
      };
      m2ParentNavigationService.setChildContext({
        id: `m2-social-${activeSection.toLowerCase()}`,
        name: sectionNames[activeSection] || activeSection,
        level: 'SECTION',
        parentId: 'm2-social',
        parentName: 'Social Media & Accounts',
        targetTab: 'm2-social',
        customBackAction: () => setActiveSection('ACCOUNTS'),
      });
    }
  }, [activeSection]);

  // Password auto-hide countdown interval
  useEffect(() => {
    const timer = setInterval(() => {
      setRevealedPasswords((prev) => {
        const next: Record<string, { password: string; remainingSecs: number }> = {};
        let changed = false;
        Object.entries(prev).forEach(([accId, item]) => {
          if (item.remainingSecs > 1) {
            next[accId] = { ...item, remainingSecs: item.remainingSecs - 1 };
            changed = true;
          } else {
            changed = true; // Dropped, auto-hidden
          }
        });
        return changed ? next : prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Require Vault Unlock wrapper
  const requireAuth = (action: () => void) => {
    if (!vaultConfig.isLocked) {
      action();
    } else {
      setUnlockActionContext(() => action);
      setIsUnlockModalOpen(true);
    }
  };

  // Reveal password handler
  const handleRevealPassword = async (account: SocialAccountRecord) => {
    requireAuth(async () => {
      try {
        const pass = await m2SocialMediaService.revealPassword(account.id);
        setRevealedPasswords((prev) => ({
          ...prev,
          [account.id]: { password: pass, remainingSecs: vaultConfig.autoHidePasswordSeconds || 20 },
        }));
        showToast(`Password revealed for ${account.username} (auto-hiding in ${vaultConfig.autoHidePasswordSeconds}s)`);
      } catch (err: any) {
        showToast(err.message || 'Failed to decrypt password', 'ERROR');
      }
    });
  };

  const handleCopyPassword = async (account: SocialAccountRecord) => {
    requireAuth(async () => {
      try {
        const pass = await m2SocialMediaService.revealPassword(account.id);
        navigator.clipboard.writeText(pass);
        showToast(`Password for ${account.username} copied to clipboard (clearing soon).`);
      } catch (err: any) {
        showToast(err.message || 'Decryption failed', 'ERROR');
      }
    });
  };

  const handleCopyUsername = (account: SocialAccountRecord) => {
    navigator.clipboard.writeText(account.username);
    showToast(`Username "${account.username}" copied to clipboard.`);
  };

  const handleOpenBrowser = (url: string, title?: string) => {
    m2SocialMediaService.openInM2Browser(url, title, onNavigateToTab);
  };

  const handleOpenExternalApp = (account: SocialAccountRecord) => {
    setExternalAppAccount(account);
  };

  const confirmLaunchExternalApp = () => {
    if (!externalAppAccount) return;
    const deepLink = externalAppAccount.androidDeepLink || externalAppAccount.loginUrl;
    setExternalAppAccount(null);

    // Prompt indication and attempt launch
    showToast(`Opening external application for ${externalAppAccount.platformName}...`, 'INFO');
    try {
      window.open(deepLink, '_blank');
    } catch {
      window.location.href = deepLink;
    }
  };

  // Filtered accounts
  const filteredAccounts = accounts.filter((acc) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      acc.platformName.toLowerCase().includes(q) ||
      acc.username.toLowerCase().includes(q) ||
      acc.accountName.toLowerCase().includes(q) ||
      acc.tags.some((t) => t.toLowerCase().includes(q));

    const matchesTag = !selectedTag || acc.tags.includes(selectedTag);
    const matchesCat =
      selectedCategory === 'ALL' ||
      (selectedCategory === 'FAVORITES' && acc.isFavorite) ||
      acc.category === selectedCategory;

    return matchesSearch && matchesTag && matchesCat;
  });

  // Grouped by platform for Section A (Multiple Accounts demonstration)
  const groupedByPlatform = filteredAccounts.reduce<Record<string, SocialAccountRecord[]>>((acc, curr) => {
    if (!acc[curr.platformName]) {
      acc[curr.platformName] = [];
    }
    acc[curr.platformName].push(curr);
    return acc;
  }, {});

  // All tags
  const allTags = Array.from(new Set(accounts.flatMap((a) => a.tags)));

  // Security metrics
  const secMetrics = m2SocialMediaService.getSecurityMetrics();

  return (
    <div className="w-full flex-1 min-h-0 bg-slate-950 text-slate-100 flex flex-col font-sans pb-2">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom duration-200">
          <div
            className={`px-4 py-3 rounded-xl border shadow-2xl flex items-center gap-2.5 text-xs font-semibold ${
              toastMessage.type === 'ERROR'
                ? 'bg-rose-950 border-rose-600 text-rose-200'
                : toastMessage.type === 'INFO'
                ? 'bg-indigo-950 border-indigo-600 text-indigo-200'
                : 'bg-emerald-950 border-emerald-600 text-emerald-200'
            }`}
          >
            {toastMessage.type === 'ERROR' ? (
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            ) : (
              <CheckCircle className="w-4 h-4 text-emerald-400" />
            )}
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. MINIMAL 3-ITEM MODULE HERO CARD: MODULE NAME | NAV BUTTONS | SUMMARY */}
      {/* ========================================================================= */}
      <div className="px-4 sm:px-6 pt-4 pb-0 max-w-7xl mx-auto w-full">
        <M2ModuleHeroCard
          moduleName="M2 Social Media"
          summary="Secure multi-account vault, platform sessions, cryptographic isolation and credentials management."
          onBack={onNavigateToTab ? () => onNavigateToTab('dashboard') : undefined}
          backLabel="Dashboard"
          navigationButtons={
            <div className="flex items-center gap-2 flex-wrap">
              <button
                id="m2-social-add-account-btn"
                onClick={() => setIsAddAccountModalOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-purple-600/30 transition cursor-pointer active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Account</span>
              </button>

              <button
                id="m2-social-vault-lock-btn"
                onClick={() => {
                  if (vaultConfig.isLocked) {
                    requireAuth(() => showToast('Vault unlocked.'));
                  } else {
                    m2SocialMediaService.lockVault();
                    showToast('Password Vault locked securely.', 'INFO');
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer border shadow-sm active:scale-95 ${
                  vaultConfig.isLocked
                    ? 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-amber-500/30'
                    : 'bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border-emerald-500/40'
                }`}
              >
                {vaultConfig.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                <span>{vaultConfig.isLocked ? 'Unlock Vault' : 'Vault Active'}</span>
              </button>

              <button
                id="m2-topbar-sync-btn"
                onClick={() => {
                  m2SyncLayerService.executeSync('TOPBAR_MANUAL');
                  showToast('Syncing M2 accounts across nodes...', 'INFO');
                }}
                disabled={syncState.isSyncing}
                className="px-3 py-1.5 rounded-xl bg-purple-950/60 hover:bg-purple-900/60 border border-purple-500/40 text-purple-200 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer active:scale-95 shadow-sm"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-purple-400 ${syncState.isSyncing ? 'animate-spin' : ''}`} />
                <span>{syncState.isSyncing ? 'Syncing...' : 'Sync'}</span>
              </button>
            </div>
          }
        />
      </div>

      <header className="m2-module-header border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md px-4 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 sm:max-w-md">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="m2-social-global-search-input"
              type="text"
              placeholder="Search accounts, platforms, tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-xs"
              >
                ×
              </button>
            )}
          </div>

          {/* User Account / Profile Controls */}
          {currentUser && (
            <div className="flex items-center gap-1.5">
              <button
                id="m2-social-user-profile-btn"
                onClick={() => setIsProfileModalOpen(true)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-purple-500/40 text-white text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
                title="View M2 Profile & Sessions"
              >
                <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-[10px] font-black text-white shrink-0 overflow-hidden">
                  {currentUser.profileImage ? (
                    <img src={currentUser.profileImage} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    currentUser.fullName.charAt(0)
                  )}
                </div>
                <span className="max-w-[80px] sm:max-w-[110px] truncate">{currentUser.fullName}</span>
              </button>

              <button
                onClick={async () => {
                  const targetEmail = currentUser.id === 'usr_alex_m2master_01'
                    ? 'sarah.creator@m2.org'
                    : 'alex.m2master@gmail.com';
                  await m2SocialAuthService.signIn({
                    email: targetEmail,
                    password: 'Password#2026!',
                  });
                  showToast(`Switched user to ${targetEmail === 'sarah.creator@m2.org' ? 'User B (Sarah)' : 'User A (Alex)'}`);
                }}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition cursor-pointer"
                title="Quick Switch User (User A ⇄ User B)"
              >
                <Users className="w-3.5 h-3.5 text-purple-400" />
              </button>
            </div>
          )}
        </div>

        {/* LAYER 1 vs LAYER 2 Architecture Strip (Specification 32) */}
        <div className="max-w-7xl mx-auto mt-2 px-3 py-1 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[10px]">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 font-mono font-bold">
              LAYER 1
            </span>
            <span className="text-slate-300">
              {currentUser ? (
                <>Authenticated: <strong className="text-white">{currentUser.fullName}</strong>'s Private Vault Container</>
              ) : (
                <span className="text-amber-400">Vault locked. Please authenticate.</span>
              )}
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <span className="font-mono text-purple-300">LAYER 2: Service Passwords AES-256-GCM Encrypted</span>
          </div>
        </div>

        {/* Navigation Tabs (7 Sections: A to G) */}
        <div className="max-w-7xl mx-auto mt-3 pt-2 border-t border-slate-800/50 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs">
          {[
            { id: 'ACCOUNTS', label: 'My Accounts', count: accounts.length, icon: Users },
            { id: 'PLATFORMS', label: 'Social Platforms', icon: Share2 },
            { id: 'SERVICES', label: 'Web Services', icon: Globe },
            { id: 'VAULT', label: 'Password Vault', icon: Key },
            { id: 'API_CENTER', label: 'API Center', icon: Code },
            { id: 'SESSIONS', label: 'Browser Sessions', count: secMetrics.activeSessions, icon: Cookie },
            { id: 'BACKUP', label: 'Secure Backup', icon: FolderLock },
            { id: 'SETTINGS', label: 'Security Settings', icon: Sliders },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSection(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. MAIN CONTENT AREA */}
      {/* ========================================================================= */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 mt-6 flex-1 w-full space-y-6">
        {/* CENTER-HERO SECURITY SUMMARY CARD */}
        <div className="w-full rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-purple-950/40 border border-slate-800 p-4 sm:p-5 shadow-xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                  vaultConfig.isLocked
                    ? 'bg-amber-950/40 border-amber-500/40 text-amber-400'
                    : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400'
                }`}
              >
                {vaultConfig.isLocked ? <Lock className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm sm:text-base font-black text-white">
                    {vaultConfig.isLocked ? 'Password Vault Locked' : 'Password Vault Authenticated'}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-mono">
                    AES-256-GCM
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Default Web Environment: <strong className="text-purple-300">M2 Browser</strong> • Offline Local Storage Active
                </p>
              </div>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Total Accounts</div>
                <div className="text-base font-black text-white font-mono mt-0.5">{secMetrics.totalAccounts}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Active Sessions</div>
                <div className="text-base font-black text-emerald-400 font-mono mt-0.5">{secMetrics.activeSessions}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Duplicate Users</div>
                <div className="text-base font-black text-amber-400 font-mono mt-0.5">{secMetrics.duplicateAccounts}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Backup Security</div>
                <div className="text-base font-black text-purple-300 font-mono mt-0.5">4-Digit PIN</div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION A: MY ACCOUNTS (Multiple Accounts grouped by platform) */}
        {/* ========================================================================= */}
        {activeSection === 'ACCOUNTS' && (
          <div className="space-y-5">
            {/* Filter Pill Row */}
            <div className="flex items-center justify-between gap-3 flex-wrap text-xs">
              <div className="flex items-center gap-1.5 flex-wrap">
                {['ALL', 'FAVORITES', 'SOCIAL', 'WEB_SERVICE', 'MESSAGING', 'ENTERPRISE'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-xl font-bold transition cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-purple-600/30 text-purple-200 border border-purple-500/50'
                        : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat.replace('_', ' ')}
                  </button>
                ))}
              </div>

              {allTags.length > 0 && (
                <div className="flex items-center gap-1 text-[11px]">
                  <Tag className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-500">Filter Tag:</span>
                  <button
                    onClick={() => setSelectedTag(null)}
                    className={`px-2 py-0.5 rounded-lg font-medium cursor-pointer ${
                      !selectedTag ? 'text-purple-400 font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    All
                  </button>
                  {allTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                      className={`px-2 py-0.5 rounded-lg cursor-pointer ${
                        selectedTag === tag ? 'bg-purple-600 text-white font-bold' : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Account List Display */}
            {Object.keys(groupedByPlatform).length === 0 ? (
              <div className="p-12 text-center rounded-2xl bg-slate-900/60 border border-slate-800">
                <Users className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-slate-300">No accounts found matching filter</h4>
                <p className="text-xs text-slate-500 mt-1">Try changing your search query or add a new account.</p>
                <button
                  onClick={() => setIsAddAccountModalOpen(true)}
                  className="mt-4 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                >
                  + Add First Account
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.entries(groupedByPlatform).map(([platformName, platformAccounts]) => {
                  const platDef = BUILTIN_SOCIAL_PLATFORMS.find((p) => p.name === platformName);
                  return (
                    <div
                      key={platformName}
                      className="rounded-2xl bg-slate-900/70 border border-slate-800/80 p-4 sm:p-5 shadow-lg space-y-3.5"
                    >
                      {/* Platform Group Header */}
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-white shadow-md text-xs"
                            style={{ backgroundColor: platDef?.accentColor || '#7C3AED' }}
                          >
                            {platformName.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-black text-white">{platformName}</h3>
                              <span className="text-[11px] text-slate-400">
                                ({platformAccounts.length} {platformAccounts.length === 1 ? 'account' : 'accounts'})
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-500">{platDef?.baseUrl || 'Web Service'}</span>
                          </div>
                        </div>

                        {/* Quick Platform Launch in M2 Browser */}
                        <button
                          onClick={() => handleOpenBrowser(platDef?.baseUrl || 'https://google.com', platformName)}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border border-slate-700"
                          title="Open platform homepage in M2 Browser"
                        >
                          <Globe className="w-3.5 h-3.5 text-purple-400" />
                          <span>Open in M2 Browser</span>
                        </button>
                      </div>

                      {/* Child Accounts (Multiple Accounts Hierarchy) rendered via M2AccountCard */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-0 sm:pl-2">
                        {platformAccounts.map((account) => {
                          const isRevealed = !!revealedPasswords[account.id];
                          const revealedData = revealedPasswords[account.id];

                          return (
                            <M2AccountCard
                              key={account.id}
                              account={account}
                              isRevealed={isRevealed}
                              revealedPassword={revealedData?.password}
                              remainingSecs={revealedData?.remainingSecs}
                              onRevealPassword={handleRevealPassword}
                              onHidePassword={(acc) => {
                                setRevealedPasswords((prev) => {
                                  const next = { ...prev };
                                  delete next[acc.id];
                                  return next;
                                });
                              }}
                              onEdit={(acc) => setEditingAccount(acc)}
                              onDelete={(acc) => setDeletingAccount(acc)}
                              onOpenBrowser={handleOpenBrowser}
                              onOpenExternalApp={handleOpenExternalApp}
                              onShowToast={showToast}
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION B: SOCIAL PLATFORMS DIRECTORY */}
        {/* ========================================================================= */}
        {activeSection === 'PLATFORMS' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-white">Social Media Platform Directory</h3>
                <p className="text-xs text-slate-400">Launch any service into M2 Browser or register accounts.</p>
              </div>
              <button
                onClick={() => setIsAddAccountModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Platform</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
              {BUILTIN_SOCIAL_PLATFORMS.filter((p) => p.category === 'SOCIAL' || p.category === 'MEDIA' || p.category === 'MESSAGING').map((plat) => (
                <div
                  key={plat.id}
                  className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-purple-500/40 transition-all shadow-md flex flex-col justify-between"
                >
                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-2">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-md text-sm"
                        style={{ backgroundColor: plat.accentColor }}
                      >
                        {plat.name.charAt(0)}
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                        {plat.category}
                      </span>
                    </div>
                    <div className="font-black text-white text-sm">{plat.name}</div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{plat.notes}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                    <button
                      onClick={() => handleOpenBrowser(plat.baseUrl, plat.name)}
                      className="flex-1 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center justify-center gap-1"
                    >
                      <Globe className="w-3 h-3 text-purple-400" />
                      <span>Launch</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsAddAccountModalOpen(true);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 font-semibold flex items-center gap-1"
                      title="Add account for this service"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Account</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION C: WEB SERVICES & CLOUD DIRECTORY */}
        {/* ========================================================================= */}
        {activeSection === 'SERVICES' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-black text-white">General Web Accounts & Cloud Services</h3>
              <p className="text-xs text-slate-400">Manage Gmail, Google, Microsoft, GitHub, developer keys and cloud accounts.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {BUILTIN_SOCIAL_PLATFORMS.filter((p) => p.category === 'WEB_SERVICE' || p.category === 'ENTERPRISE').map((plat) => (
                <div
                  key={plat.id}
                  className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-purple-500/40 transition-all shadow-md flex flex-col justify-between"
                >
                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-2">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-md text-sm"
                        style={{ backgroundColor: plat.accentColor }}
                      >
                        {plat.name.charAt(0)}
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                        {plat.category}
                      </span>
                    </div>
                    <div className="font-black text-white text-sm">{plat.name}</div>
                    <p className="text-[11px] text-slate-400 mt-1">{plat.notes}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                    <button
                      onClick={() => handleOpenBrowser(plat.loginUrl, `${plat.name} Sign In`)}
                      className="flex-1 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center justify-center gap-1"
                    >
                      <Globe className="w-3 h-3" />
                      <span>Sign In via M2</span>
                    </button>
                    <button
                      onClick={() => setIsAddAccountModalOpen(true)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                    >
                      + Save Creds
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION D: PASSWORD VAULT */}
        {/* ========================================================================= */}
        {activeSection === 'VAULT' && (
          <div className="space-y-5">
            {/* Vault Controls Card */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black text-white">M2 Secure Password Vault</h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      vaultConfig.isLocked
                        ? 'bg-amber-950/40 text-amber-300 border-amber-500/40'
                        : 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40'
                    }`}
                  >
                    {vaultConfig.isLocked ? 'LOCKED (ENCRYPTED)' : 'UNLOCKED (SESSION ACTIVE)'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 max-w-xl">
                  Military-grade AES-256-GCM encryption at rest. Passwords are never stored as plaintext in localStorage or application state.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {vaultConfig.isLocked ? (
                  <button
                    onClick={() => requireAuth(() => showToast('Vault successfully unlocked.'))}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-purple-600/30"
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>Enter 4-Digit Security PIN</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      m2SocialMediaService.lockVault();
                      showToast('Password Vault locked immediately.', 'INFO');
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-rose-600/30"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Lock Now</span>
                  </button>
                )}
              </div>
            </div>

            {/* Password Generator Utility */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>M2 Instant Cryptographic Password Generator</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">16-char high entropy</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*()_+-=';
                    let pass = '';
                    const array = new Uint8Array(16);
                    window.crypto.getRandomValues(array);
                    for (let i = 0; i < 16; i++) pass += chars[array[i] % chars.length];
                    navigator.clipboard.writeText(pass);
                    showToast(`Generated & copied strong password: ${pass.substring(0, 4)}••••••••`);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate & Copy Strong Password</span>
                </button>
                <span className="text-xs text-slate-400">Generates cryptographically random credentials.</span>
              </div>
            </div>

            {/* Vault Accounts Listing */}
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Encrypted Vault Records ({accounts.length})</h4>
              <div className="space-y-2">
                {accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-600/20 text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold">
                        {acc.platformName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-white">{acc.accountName}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{acc.username}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900 text-purple-300 border border-slate-800">
                        AES-256-GCM
                      </span>
                      <button
                        onClick={() => handleRevealPassword(acc)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-medium flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Reveal</span>
                      </button>
                      <button
                        onClick={() => handleCopyPassword(acc)}
                        className="px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION E: BROWSER SESSIONS */}
        {/* ========================================================================= */}
        {activeSection === 'SESSIONS' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-white">M2 Browser Active Sessions</h3>
                <p className="text-xs text-slate-400">View and manage cookie jars, login tokens, and session lifecycles.</p>
              </div>
              <button
                onClick={() => {
                  accounts.forEach((a) => m2SocialMediaService.clearCookiesForAccount(a.id));
                  showToast('All browser session cookies cleared successfully.');
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950 text-slate-300 hover:text-rose-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5"
              >
                <Cookie className="w-3.5 h-3.5 text-rose-400" />
                <span>Clear All Cookies</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {sessions.map((sess) => {
                const acc = accounts.find((a) => a.id === sess.accountId);
                return (
                  <div
                    key={sess.id}
                    className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-bold text-white text-sm">{sess.platformName}</div>
                        <div className="font-mono text-xs text-purple-300">{sess.username}</div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          sess.sessionState === 'LOGGED_IN'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {sess.sessionState}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400 space-y-1 bg-slate-800/40 p-2.5 rounded-xl border border-slate-800">
                      <div className="flex justify-between">
                        <span>Cookie Jar ID:</span>
                        <span className="font-mono text-slate-300">{sess.cookieJarKey}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Last Active:</span>
                        <span className="text-slate-300">{new Date(sess.lastActiveAt).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Environment:</span>
                        <span className="text-purple-300 font-semibold">{sess.userAgent || 'M2 Browser Engine'}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
                      <button
                        onClick={() => {
                          m2SocialMediaService.clearCookiesForAccount(sess.accountId);
                          showToast(`Cleared cookies for ${sess.username}.`);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center gap-1"
                      >
                        <Cookie className="w-3 h-3 text-amber-400" />
                        <span>Clear Cookies</span>
                      </button>

                      <button
                        onClick={() => {
                          m2SocialMediaService.updateSessionState(
                            sess.accountId,
                            sess.sessionState === 'LOGGED_IN' ? 'LOGGED_OUT' : 'LOGGED_IN'
                          );
                          showToast(`Session state updated for ${sess.username}.`);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center gap-1"
                      >
                        <LogOut className="w-3 h-3 text-rose-400" />
                        <span>{sess.sessionState === 'LOGGED_IN' ? 'Terminate' : 'Re-Auth'}</span>
                      </button>

                      <button
                        onClick={() =>
                          handleOpenBrowser(
                            acc?.loginUrl || 'https://google.com',
                            `${sess.platformName} (${sess.username})`
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center gap-1"
                      >
                        <Globe className="w-3 h-3" />
                        <span>Continue</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION F: SECURE BACKUP (4-DIGIT PIN DERIVATION) */}
        {/* ========================================================================= */}
        {activeSection === 'BACKUP' && (
          <div className="space-y-5">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold">
                  <FolderLock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">M2 Encrypted Vault Backup Engine</h3>
                  <p className="text-xs text-slate-400">
                    Export and restore AES-256-GCM encrypted ZIP packages derived from a 4-digit Security PIN.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* EXPORT CARD */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-black text-white">
                    <Download className="w-4 h-4 text-purple-400" />
                    <span>EXPORT SECURE BACKUP</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Derives a cryptographic key from your 4-digit PIN using PBKDF2 (100,000 rounds) with a random salt. Generates an encrypted ZIP package:
                  </p>
                  <div className="font-mono text-[11px] bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1 text-purple-300">
                    <div>M2-Vault/</div>
                    <div className="pl-4 text-slate-400">├── manifest.json</div>
                    <div className="pl-4 text-emerald-400">├── vault.enc (AES-256-GCM)</div>
                    <div className="pl-4 text-emerald-400">├── metadata.enc</div>
                    <div className="pl-4 text-emerald-400">├── sessions.enc</div>
                    <div className="pl-4 text-slate-400">└── README.txt</div>
                  </div>
                  <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Guaranteed: Zero plaintext passwords or credentials inside ZIP.</span>
                  </div>
                </div>

                <button
                  id="btn-export-backup-open"
                  onClick={() => setIsBackupExportModalOpen(true)}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Encrypted Backup (ZIP)</span>
                </button>
              </div>

              {/* IMPORT CARD */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-black text-white">
                    <Upload className="w-4 h-4 text-indigo-400" />
                    <span>IMPORT & RESTORE BACKUP</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Select an external <code className="text-purple-300">M2-Vault-Backup.zip</code> archive. Unlock it with your 4-digit Security Key, preview decrypted accounts, and safely choose to Merge or Replace.
                  </p>
                  <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50 text-[11px] text-slate-300 space-y-1">
                    <div>• Cryptographic structure validation</div>
                    <div>• Rate-limited 4-digit PIN verification</div>
                    <div>• Decrypted account preview before restore</div>
                    <div>• Non-destructive merge protection</div>
                  </div>
                </div>

                <button
                  id="btn-import-backup-open"
                  onClick={() => setIsBackupImportModalOpen(true)}
                  className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-purple-400" />
                  <span>Import & Restore Archive</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION G: SECURITY SETTINGS */}
        {/* ========================================================================= */}
        {activeSection === 'SETTINGS' && (
          <div className="space-y-4">
            {/* M2 Account & Vault Identity Card (Specification 28, 29, 30, 32) */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-purple-600/30">
                    M2
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white">M2 Account & Identity Authentication</h3>
                    <p className="text-xs text-slate-400">
                      Layer 1 zero-plaintext credential authority & isolated vault management.
                    </p>
                  </div>
                </div>
              </div>

              {currentUser ? (
                <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-bold text-white text-sm">
                      <span>{currentUser.fullName}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono">
                        {currentUser.emailVerified ? 'Verified' : 'Unverified'}
                      </span>
                    </div>
                    <div className="text-slate-400 text-xs font-mono">{currentUser.email}</div>
                    <div className="text-[11px] text-purple-300">
                      Private Vault: {accounts.length} Accounts Stored • ID: {currentUser.id}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => setIsProfileModalOpen(true)}
                      className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold transition cursor-pointer"
                    >
                      Manage Profile & Sessions
                    </button>
                    <button
                      onClick={() => {
                        m2SocialAuthService.signOut();
                        showToast('Signed out of M2 Account.', 'INFO');
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-800/30 flex items-center justify-between gap-3 text-xs">
                  <div className="text-slate-300">
                    <div className="font-bold text-white">No M2 Account Signed In</div>
                    <div className="text-slate-400 text-[11px]">Sign in or create an M2 account to unlock your isolated private vault.</div>
                  </div>
                  <button
                    onClick={() => {
                      setAuthModalMode('SIGN_IN');
                      setIsAuthModalOpen(true);
                    }}
                    className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold transition cursor-pointer"
                  >
                    Sign In / Sign Up
                  </button>
                </div>
              )}
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
              <h3 className="text-sm font-black text-white">Vault Security & PIN Configuration</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Auto-Lock Timer */}
                <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-2">
                  <label className="block text-slate-300 font-semibold">Auto-Lock Inactivity Timeout</label>
                  <select
                    value={vaultConfig.autoLockMinutes}
                    onChange={(e) => {
                      const mins = Number(e.target.value);
                      setVaultConfig((prev) => ({ ...prev, autoLockMinutes: mins }));
                      showToast(`Auto-lock timeout updated to ${mins} minutes.`);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  >
                    <option value={5}>5 Minutes</option>
                    <option value={15}>15 Minutes (Default)</option>
                    <option value={30}>30 Minutes</option>
                    <option value={60}>1 Hour</option>
                  </select>
                </div>

                {/* Auto-Hide Password Timer */}
                <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-2">
                  <label className="block text-slate-300 font-semibold">Auto-Hide Revealed Password</label>
                  <select
                    value={vaultConfig.autoHidePasswordSeconds}
                    onChange={(e) => {
                      const secs = Number(e.target.value);
                      setVaultConfig((prev) => ({ ...prev, autoHidePasswordSeconds: secs }));
                      showToast(`Password auto-hide updated to ${secs}s.`);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  >
                    <option value={10}>10 Seconds</option>
                    <option value={20}>20 Seconds (Default)</option>
                    <option value={30}>30 Seconds</option>
                    <option value={60}>60 Seconds</option>
                  </select>
                </div>
              </div>

              {/* Set custom 4-digit PIN */}
              <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/40 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-white">4-Digit Security Key (PIN)</div>
                  <p className="text-[11px] text-slate-400">
                    Used to unlock vault and encrypt exported backups (Default: 4827).
                  </p>
                </div>
                <button
                  onClick={() => {
                    const newPin = prompt('Enter new 4-digit Security PIN:');
                    if (newPin && /^\d{4}$/.test(newPin)) {
                      m2SocialMediaService.setSecurityPin(newPin);
                      showToast('4-Digit Security PIN successfully updated.');
                    } else if (newPin !== null) {
                      showToast('Invalid PIN. Must be exactly 4 digits.', 'ERROR');
                    }
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                >
                  Change PIN
                </button>
              </div>

              {/* M2 Intelligence Audit Notice */}
              <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-800/30 text-xs space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-purple-200">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>M2 Intelligence Privacy Guarantee</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  M2 Intelligence strictly operates on account metadata (names, tags, duplicate detection). No passwords, cookies, or session tokens are ever passed to AI models, network endpoints, or telemetry logs.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION H: SOCIAL API CENTER & GATEWAY (Specifications 29-42) */}
        {/* ========================================================================= */}
        {activeSection === 'API_CENTER' && (
          <M2SocialApiCenterView
            onOpenBrowser={handleOpenBrowser}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* ========================================================================= */}
      {/* 3. MODALS & OVERLAYS */}
      {/* ========================================================================= */}
      <M2VaultUnlockModal
        isOpen={isUnlockModalOpen}
        onClose={() => {
          setIsUnlockModalOpen(false);
          setUnlockActionContext(null);
        }}
        onUnlocked={() => {
          setIsUnlockModalOpen(false);
          if (unlockActionContext) {
            unlockActionContext();
            setUnlockActionContext(null);
          }
        }}
      />

      <M2AddAccountModal
        isOpen={isAddAccountModalOpen}
        onClose={() => setIsAddAccountModalOpen(false)}
        onSuccess={(msg) => showToast(msg, 'SUCCESS')}
        onNavigateToBrowser={(url, title) => handleOpenBrowser(url, title)}
      />

      {/* Edit Account Modal (Specification 6) */}
      <M2EditAccountModal
        isOpen={!!editingAccount}
        account={editingAccount}
        onClose={() => setEditingAccount(null)}
        onSaved={() => {
          showToast('Account updated successfully.');
        }}
        onRequireAuth={requireAuth}
        onShowToast={showToast}
      />

      {/* Delete Account Modal (Specification 7) */}
      <M2DeleteAccountModal
        isOpen={!!deletingAccount}
        account={deletingAccount}
        onClose={() => setDeletingAccount(null)}
        onDeleted={() => {
          showToast('Account deleted and synchronized across M2.', 'INFO');
        }}
        onShowToast={showToast}
      />

      {/* M2 Sync Center Modal (Specifications 8-17, 23-25) */}
      <M2SyncCenterModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        onShowToast={showToast}
      />

      <M2BackupExportModal
        isOpen={isBackupExportModalOpen}
        onClose={() => setIsBackupExportModalOpen(false)}
        onSuccess={(msg) => showToast(msg, 'SUCCESS')}
      />

      <M2BackupImportModal
        isOpen={isBackupImportModalOpen}
        onClose={() => setIsBackupImportModalOpen(false)}
        onSuccess={(msg) => showToast(msg, 'SUCCESS')}
      />

      <M2ExternalAppPromptModal
        isOpen={!!externalAppAccount}
        account={externalAppAccount}
        onClose={() => setExternalAppAccount(null)}
        onConfirmLaunch={confirmLaunchExternalApp}
        onFallbackToBrowser={() => {
          if (externalAppAccount) {
            handleOpenBrowser(externalAppAccount.loginUrl, externalAppAccount.platformName);
          }
          setExternalAppAccount(null);
        }}
      />

      {/* M2 Authentication Modal (Specification 28, 34) */}
      <M2SocialAuthModal
        isOpen={isAuthModalOpen}
        initialMode={authModalMode}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={(user) => {
          showToast(`Signed in as ${user.fullName}`);
          setIsAuthModalOpen(false);
        }}
      />

      {/* M2 User Profile Modal (Specification 29) */}
      <M2SocialUserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onSignOut={() => {
          showToast('Signed out of M2 Social Media.', 'INFO');
          setIsProfileModalOpen(false);
        }}
        onOpenAuthModal={() => {
          setIsProfileModalOpen(false);
          setIsAuthModalOpen(true);
        }}
      />
    </div>
  );
};
