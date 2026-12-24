// src/components/social/M2ExternalAppPromptModal.tsx
// Safe confirmation dialog before triggering external app deep links

import React from 'react';
import { ExternalLink, AlertCircle, Smartphone, Shield, X, Globe } from 'lucide-react';
import { SocialAccountRecord } from '../../types/m2SocialMediaTypes';

interface M2ExternalAppPromptModalProps {
  isOpen: boolean;
  account: SocialAccountRecord | null;
  onClose: () => void;
  onConfirmLaunch: () => void;
  onFallbackToBrowser: () => void;
}

export const M2ExternalAppPromptModal: React.FC<M2ExternalAppPromptModalProps> = ({
  isOpen,
  account,
  onClose,
  onConfirmLaunch,
  onFallbackToBrowser,
}) => {
  if (!isOpen || !account) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 relative">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Icon */}
        <div className="flex flex-col items-center text-center mb-5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-600/30 to-orange-600/30 border border-amber-500/40 flex items-center justify-center mb-3 text-amber-400 shadow-lg shadow-amber-600/20">
            <Smartphone className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-black text-white">Leaving M2 Environment</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">
            You are about to launch an external native application on this device.
          </p>
        </div>

        {/* Details Card */}
        <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-2 mb-5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Target Platform:</span>
            <span className="font-bold text-white">{account.platformName}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Account Username:</span>
            <span className="font-mono text-purple-300 font-semibold">{account.username}</span>
          </div>
          {account.androidPackage && (
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Package Identifier:</span>
              <span className="font-mono text-slate-300 text-[11px]">{account.androidPackage}</span>
            </div>
          )}
          {account.androidDeepLink && (
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Intent Deep Link:</span>
              <span className="font-mono text-amber-400 text-[11px]">{account.androidDeepLink}</span>
            </div>
          )}
        </div>

        {/* Security Alert */}
        <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-800/40 text-[11px] text-amber-200/90 flex items-start gap-2.5 mb-5 leading-relaxed">
          <Shield className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            M2 Sandbox security protections and session isolation will not govern actions taken inside external native apps.
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onFallbackToBrowser}
            className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer border border-slate-700"
          >
            <Globe className="w-4 h-4 text-purple-400" />
            <span>Stay in M2 Browser</span>
          </button>

          <button
            type="button"
            onClick={onConfirmLaunch}
            className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-lg shadow-amber-600/25"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open External App</span>
          </button>
        </div>
      </div>
    </div>
  );
};
