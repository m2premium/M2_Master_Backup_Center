// src/components/social/M2BrowserLoginSavePrompt.tsx
// Authoritative M2 Browser Login Save Prompt Component (V1.0.0)
// Specification 19: Login detected in M2 Browser -> prompt user -> save credentials to Account Manager -> sync

import React, { useState } from 'react';
import { Key, ShieldCheck, X, Check, RefreshCw } from 'lucide-react';
import { m2SocialMediaService } from '../../services/m2SocialMediaService';
import { m2SyncLayerService } from '../../services/m2SyncLayerService';

interface M2BrowserLoginSavePromptProps {
  isOpen: boolean;
  username: string;
  passwordPlaintext: string;
  platformName: string;
  websiteUrl: string;
  onClose: () => void;
  onSaved: () => void;
  onShowToast: (text: string, type?: 'SUCCESS' | 'INFO' | 'ERROR') => void;
}

export const M2BrowserLoginSavePrompt: React.FC<M2BrowserLoginSavePromptProps> = ({
  isOpen,
  username,
  passwordPlaintext,
  platformName,
  websiteUrl,
  onClose,
  onSaved,
  onShowToast,
}) => {
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Find matching platform or create custom
      const platId = platformName.toLowerCase().replace(/[^a-z0-9]/g, '_');

      await m2SocialMediaService.addAccount({
        platformId: platId,
        platformName,
        category: 'CUSTOM',
        accountName: `${platformName} (${username.split('@')[0]})`,
        username,
        passwordPlaintext,
        loginUrl: websiteUrl,
        tags: ['M2Browser', 'AutoDetected'],
      });

      // Execute sync
      m2SyncLayerService.executeSync('BROWSER_LOGIN_PROMPT');

      onShowToast(`Saved ${platformName} credentials to M2 Account Manager!`, 'SUCCESS');
      onSaved();
      onClose();
    } catch (e: any) {
      onShowToast(e.message || 'Failed to save credentials.', 'ERROR');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      id="m2-browser-login-save-prompt"
      className="fixed bottom-6 right-6 z-50 w-80 rounded-2xl bg-slate-900 border border-purple-500/40 shadow-2xl p-4 text-white animate-in slide-in-from-bottom-5 duration-200"
      style={{ boxShadow: '0 10px 40px rgba(0,0,0,0.7)' }}
    >
      <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-purple-600/20 text-purple-400 border border-purple-500/30">
            <Key className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black">Login Detected</h4>
            <span className="text-[10px] text-slate-400">Save to M2 Account Manager?</span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded text-slate-400 hover:text-white"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="py-2.5 space-y-1 text-xs font-mono">
        <div className="flex justify-between text-slate-300">
          <span className="text-slate-400">Service:</span>
          <span className="font-bold text-white">{platformName}</span>
        </div>
        <div className="flex justify-between text-slate-300">
          <span className="text-slate-400">User:</span>
          <span className="text-purple-300 truncate max-w-[140px]">{username}</span>
        </div>
        <div className="flex justify-between text-slate-300">
          <span className="text-slate-400">Password:</span>
          <span className="text-slate-500 tracking-widest">••••••••••••</span>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-800 flex items-center gap-2">
        <button
          onClick={onClose}
          className="flex-1 py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
        >
          Not Now
        </button>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex-1 py-1.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-purple-600/30"
        >
          {isSaving ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
          <span>Save</span>
        </button>
      </div>
    </div>
  );
};
