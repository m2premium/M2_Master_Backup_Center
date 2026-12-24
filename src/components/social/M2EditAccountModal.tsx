// src/components/social/M2EditAccountModal.tsx
// Authoritative Account Editor Modal for M2 Account Manager (V1.0.0)
// Specification 6: Edit Account name, Username/email, Password, Website URL, Notes, Tags, Platform, Browser profile, Sync status

import React, { useState, useEffect } from 'react';
import {
  X,
  Edit3,
  Key,
  Globe,
  Tag,
  FileText,
  User,
  Shield,
  Eye,
  EyeOff,
  RefreshCw,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { SocialAccountRecord, SocialCategory } from '../../types/m2SocialMediaTypes';
import { BUILTIN_SOCIAL_PLATFORMS } from '../../data/m2SocialMediaPlatforms';
import { m2SocialMediaService } from '../../services/m2SocialMediaService';
import { m2SyncLayerService } from '../../services/m2SyncLayerService';

interface M2EditAccountModalProps {
  isOpen: boolean;
  account: SocialAccountRecord | null;
  onClose: () => void;
  onSaved: (account: SocialAccountRecord) => void;
  onRequireAuth: (callback: () => void) => void;
  onShowToast: (text: string, type?: 'SUCCESS' | 'INFO' | 'ERROR') => void;
}

export const M2EditAccountModal: React.FC<M2EditAccountModalProps> = ({
  isOpen,
  account,
  onClose,
  onSaved,
  onRequireAuth,
  onShowToast,
}) => {
  const [accountName, setAccountName] = useState(account?.accountName || '');
  const [username, setUsername] = useState(account?.username || '');
  const [password, setPassword] = useState('');
  const [isPasswordChanged, setIsPasswordChanged] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginUrl, setLoginUrl] = useState(account?.loginUrl || '');
  const [notes, setNotes] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(account?.tags || []);
  const [platformId, setPlatformId] = useState(account?.platformId || '');
  const [browserProfile, setBrowserProfile] = useState(account?.browserProfileId || 'profile-default');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load existing decrypted password & notes on open if authorized
  useEffect(() => {
    if (!isOpen || !account) return;
    let active = true;
    async function loadDecrypted() {
      try {
        const p = await m2SocialMediaService.revealPassword(account.id);
        if (active) {
          setPassword(p);
        }
      } catch {
        // Vault locked or unauthenticated - keep empty until user inputs new password
      }
    }
    loadDecrypted();
    return () => {
      active = false;
    };
  }, [account, isOpen]);

  if (!isOpen || !account) return null;

  const handleAddTag = () => {
    const clean = tagInput.trim().replace(/^#/, '');
    if (clean && !tags.includes(clean)) {
      setTags([...tags, clean]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountName.trim() || !username.trim()) {
      setError('Account name and username/email are required.');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const selectedPlatform = BUILTIN_SOCIAL_PLATFORMS.find((p) => p.id === platformId);

      const updates: any = {
        accountName: accountName.trim(),
        username: username.trim(),
        loginUrl: loginUrl.trim() || selectedPlatform?.loginUrl || 'https://google.com',
        tags,
        platformId,
        platformName: selectedPlatform?.name || account.platformName,
        category: selectedPlatform?.category || account.category,
        browserProfileId: browserProfile,
        androidPackage: selectedPlatform?.androidPackage || account.androidPackage,
        androidDeepLink: selectedPlatform?.androidDeepLink || account.androidDeepLink,
      };

      if (isPasswordChanged && password.trim()) {
        updates.newPasswordPlaintext = password.trim();
      }

      if (notes.trim()) {
        updates.newNotesPlaintext = notes.trim();
      }

      await m2SocialMediaService.updateAccount(account.id, updates);

      const updatedAccount = m2SocialMediaService.getAccount(account.id);
      if (updatedAccount) {
        onSaved(updatedAccount);
      }

      onShowToast(`Account updated. Marked as SYNC PENDING.`, 'INFO');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to update account.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="m2-edit-account-modal"
        className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-6 text-white max-h-[90vh] overflow-y-auto no-scrollbar space-y-5"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black">Edit Account Credentials</h3>
              <p className="text-xs text-slate-400">
                Updating credentials will mark the account as <span className="text-amber-400 font-bold">SYNC PENDING</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          {/* Platform Selector */}
          <div>
            <label className="block text-slate-400 font-bold mb-1.5">Platform / Service</label>
            <select
              value={platformId}
              onChange={(e) => setPlatformId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-purple-500"
            >
              {BUILTIN_SOCIAL_PLATFORMS.map((plat) => (
                <option key={plat.id} value={plat.id}>
                  {plat.name} ({plat.category})
                </option>
              ))}
            </select>
          </div>

          {/* Account Name */}
          <div>
            <label className="block text-slate-400 font-bold mb-1.5">Account Label / Title</label>
            <input
              type="text"
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              placeholder="e.g. Work Mail, Personal Account"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Username / Email */}
          <div>
            <label className="block text-slate-400 font-bold mb-1.5">Username / Email</label>
            <div className="relative">
              <User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="mm.yongcoder@gmail.com"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          {/* Password with Reveal & Edit */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-slate-400 font-bold">Password</label>
              <span className="text-[10px] text-purple-300 font-mono">Encrypted at rest (AES-256-GCM)</span>
            </div>
            <div className="relative">
              <Key className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setIsPasswordChanged(true);
                }}
                placeholder="Enter password..."
                className="w-full pl-9 pr-10 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono focus:outline-none focus:border-purple-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Website / Login URL */}
          <div>
            <label className="block text-slate-400 font-bold mb-1.5">Website / Service Login URL</label>
            <div className="relative">
              <Globe className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="url"
                value={loginUrl}
                onChange={(e) => setLoginUrl(e.target.value)}
                placeholder="https://accounts.google.com/..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-xs focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          {/* Browser Profile Selector */}
          <div>
            <label className="block text-slate-400 font-bold mb-1.5">M2 Browser Profile</label>
            <select
              value={browserProfile}
              onChange={(e) => setBrowserProfile(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-purple-500"
            >
              <option value="profile-default">Default Profile (Secure Sandbox)</option>
              <option value="profile-work">Work Profile (Isolated Cookies)</option>
              <option value="profile-personal">Personal Profile</option>
              <option value="profile-incognito">Incognito Ephemeral</option>
            </select>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-slate-400 font-bold mb-1.5">Tags & Classifications</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                placeholder="Add tag (e.g. Work, Finance)..."
                className="flex-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-purple-500"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold"
              >
                + Add
              </button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-purple-950/60 border border-purple-500/30 text-purple-300 text-[11px]"
                  >
                    #{t}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(t)}
                      className="text-purple-400 hover:text-white"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold shadow-lg shadow-purple-600/30 flex items-center gap-2"
            >
              {isSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>Save & Mark Sync Pending</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
