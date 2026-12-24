// src/components/social/M2DeleteAccountModal.tsx
// Authoritative Delete Account Confirmation Modal for M2 Account Manager (V1.0.0)
// Specification 7: Delete confirmation, account details, sync broadcast warning, cancel & delete buttons

import React, { useState } from 'react';
import { Trash2, AlertTriangle, ShieldAlert, X, RefreshCw } from 'lucide-react';
import { SocialAccountRecord } from '../../types/m2SocialMediaTypes';
import { m2SocialMediaService } from '../../services/m2SocialMediaService';

interface M2DeleteAccountModalProps {
  isOpen: boolean;
  account: SocialAccountRecord | null;
  onClose: () => void;
  onDeleted: (accountId: string) => void;
  onShowToast: (text: string, type?: 'SUCCESS' | 'INFO' | 'ERROR') => void;
}

export const M2DeleteAccountModal: React.FC<M2DeleteAccountModalProps> = ({
  isOpen,
  account,
  onClose,
  onDeleted,
  onShowToast,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen || !account) return null;

  const handleDelete = () => {
    setIsDeleting(true);
    try {
      m2SocialMediaService.deleteAccount(account.id);
      onDeleted(account.id);
      onShowToast(`Account "${account.accountName}" deleted. Sync event dispatched.`, 'INFO');
      onClose();
    } catch {
      onShowToast('Failed to delete account.', 'ERROR');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="m2-delete-account-modal"
        className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-6 text-white space-y-5"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-600/20 text-rose-400 border border-rose-500/30">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black">Delete Account?</h3>
              <p className="text-xs text-slate-400">This action requires explicit confirmation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Account Details Box */}
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Account:</span>
            <span className="font-bold text-white">{account.accountName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Platform:</span>
            <span className="font-bold text-purple-300">{account.platformName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Username:</span>
            <span className="font-mono text-slate-200">{account.username}</span>
          </div>
        </div>

        {/* Sync & Security Notice */}
        <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <p className="leading-relaxed">
            An encrypted sync event (<code className="font-mono text-white bg-rose-900/60 px-1 py-0.5 rounded">ACCOUNT_DELETED</code>)
            will be broadcast across all authorized M2 sync nodes. Encrypted local backups will be flagged.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            id="m2-confirm-delete-account-btn"
            onClick={handleDelete}
            disabled={isDeleting}
            className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {isDeleting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
            <span>Delete Account</span>
          </button>
        </div>
      </div>
    </div>
  );
};
