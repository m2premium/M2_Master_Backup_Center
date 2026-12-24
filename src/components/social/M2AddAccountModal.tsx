// src/components/social/M2AddAccountModal.tsx
// Add Account modal for social media & web services

import React, { useState } from 'react';
import {
  X,
  Plus,
  Shield,
  Key,
  Globe,
  Tag,
  FileText,
  User,
  Eye,
  EyeOff,
  RefreshCw,
  ExternalLink,
  Sparkles,
  Lock,
} from 'lucide-react';
import { BUILTIN_SOCIAL_PLATFORMS } from '../../data/m2SocialMediaPlatforms';
import { m2SocialMediaService } from '../../services/m2SocialMediaService';
import { SocialCategory } from '../../types/m2SocialMediaTypes';

interface M2AddAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
  onNavigateToBrowser?: (url: string, title?: string) => void;
}

export const M2AddAccountModal: React.FC<M2AddAccountModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onNavigateToBrowser,
}) => {
  const [selectedPlatformId, setSelectedPlatformId] = useState('plat-instagram');
  const [isCustomPlatform, setIsCustomPlatform] = useState(false);
  const [customPlatformName, setCustomPlatformName] = useState('');
  const [customPlatformUrl, setCustomPlatformUrl] = useState('');
  const [customCategory, setCustomCategory] = useState<SocialCategory>('CUSTOM');

  const [accountName, setAccountName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notes, setNotes] = useState('');
  const [tagInput, setTagInput] = useState('Personal');
  const [tags, setTags] = useState<string[]>(['Personal']);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const selectedPlatform = BUILTIN_SOCIAL_PLATFORMS.find((p) => p.id === selectedPlatformId);

  const generateStrongPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*()_+-=';
    let pass = '';
    const array = new Uint8Array(16);
    window.crypto.getRandomValues(array);
    for (let i = 0; i < 16; i++) {
      pass += chars[array[i] % chars.length];
    }
    setPassword(pass);
    setShowPassword(true);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSignInWithM2Browser = () => {
    const targetUrl = isCustomPlatform
      ? customPlatformUrl || 'https://'
      : selectedPlatform?.loginUrl || selectedPlatform?.baseUrl || 'https://google.com';
    const targetTitle = isCustomPlatform
      ? `${customPlatformName || 'Custom'} Sign In`
      : `${selectedPlatform?.name} Sign In`;

    if (onNavigateToBrowser) {
      onNavigateToBrowser(targetUrl, targetTitle);
    } else {
      m2SocialMediaService.openInM2Browser(targetUrl, targetTitle);
    }
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMsg('Please provide both username/email and password.');
      return;
    }

    setIsSaving(true);
    setErrorMsg(null);

    try {
      const platformName = isCustomPlatform ? customPlatformName || 'Custom Service' : selectedPlatform?.name || 'Service';
      const platformId = isCustomPlatform ? `custom-${Date.now()}` : selectedPlatformId;
      const category = isCustomPlatform ? customCategory : selectedPlatform?.category || 'SOCIAL';
      const loginUrl = isCustomPlatform ? customPlatformUrl : selectedPlatform?.loginUrl || selectedPlatform?.baseUrl || '';
      const androidPackage = isCustomPlatform ? undefined : selectedPlatform?.androidPackage;
      const androidDeepLink = isCustomPlatform ? undefined : selectedPlatform?.androidDeepLink;

      await m2SocialMediaService.addAccount({
        platformId,
        platformName,
        category,
        accountName: accountName.trim() || `${platformName} (${username})`,
        username: username.trim(),
        passwordPlaintext: password,
        notesPlaintext: notes.trim() || undefined,
        loginUrl,
        tags,
        isFavorite,
        androidPackage,
        androidDeepLink,
      });

      setIsSaving(false);
      onSuccess(`Account for ${platformName} securely added to Password Vault.`);
      onClose();
    } catch (err: any) {
      setIsSaving(false);
      setErrorMsg(err.message || 'Failed to save account');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl p-6 relative my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Plus className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white">Add Account / Web Service</h3>
            <p className="text-xs text-slate-400">Credentials will be encrypted with AES-256-GCM at rest.</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-600/40 text-rose-300 text-xs flex items-center gap-2">
            <Lock className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Platform Selector */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-slate-300 font-semibold">Select Platform / Service</label>
              <button
                type="button"
                onClick={() => setIsCustomPlatform(!isCustomPlatform)}
                className="text-purple-400 hover:text-purple-300 font-medium cursor-pointer"
              >
                {isCustomPlatform ? '← Select Standard Service' : '+ Custom Website'}
              </button>
            </div>

            {!isCustomPlatform ? (
              <select
                value={selectedPlatformId}
                onChange={(e) => setSelectedPlatformId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-purple-500 transition"
              >
                {BUILTIN_SOCIAL_PLATFORMS.map((plat) => (
                  <option key={plat.id} value={plat.id}>
                    {plat.name} ({plat.category})
                  </option>
                ))}
              </select>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  placeholder="Platform Name (e.g. ProtonMail)"
                  value={customPlatformName}
                  onChange={(e) => setCustomPlatformName(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-purple-500"
                />
                <input
                  type="url"
                  placeholder="Website URL (https://...)"
                  value={customPlatformUrl}
                  onChange={(e) => setCustomPlatformUrl(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-purple-500"
                />
              </div>
            )}
          </div>

          {/* Quick Browser Sign-In Action */}
          <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-800/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-purple-400 shrink-0" />
              <div className="text-[11px]">
                <span className="font-bold text-purple-200">Sign in with M2 Browser:</span>
                <span className="text-slate-400 ml-1">Authenticate directly on official site</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSignInWithM2Browser}
              className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] flex items-center gap-1 transition cursor-pointer shrink-0 shadow-md shadow-purple-600/20"
            >
              <span>Launch</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          {/* Account Label & Username */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Account Label</label>
              <input
                type="text"
                placeholder="e.g. Personal, Work, Alt #2"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Username / Email / Phone *</label>
              <input
                type="text"
                required
                placeholder="user@example.com or @handle"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          {/* Password with Generator */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-slate-300 font-semibold">Password *</label>
              <button
                type="button"
                onClick={generateStrongPassword}
                className="text-purple-400 hover:text-purple-300 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>Generate Strong Password</span>
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Enter account password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-3.5 pr-10 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono focus:outline-none focus:border-purple-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Tags / Organization</label>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="text"
                placeholder="Add tag (e.g. Work, Marketing, 2FA)"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                className="flex-1 px-3.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:border-purple-500"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold cursor-pointer"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-[11px] flex items-center gap-1.5"
                >
                  <span>{t}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(t)}
                    className="text-slate-500 hover:text-rose-400 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Encrypted Notes */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Notes / Recovery Codes (Encrypted)</label>
            <textarea
              rows={2}
              placeholder="Private notes, backup codes, security questions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-purple-500 resize-none"
            />
          </div>

          {/* Favorite & Security Note */}
          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-slate-300">
              <input
                type="checkbox"
                checked={isFavorite}
                onChange={(e) => setIsFavorite(e.target.checked)}
                className="rounded border-slate-700 text-purple-600 focus:ring-purple-500"
              />
              <span>Star as Favorite Account</span>
            </label>
            <span className="text-[10px] text-slate-500">Zero-Trust AES-256 Storage</span>
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-purple-600/30 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Encrypting & Saving...' : 'Save to Vault'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
