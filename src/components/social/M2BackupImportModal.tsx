// src/components/social/M2BackupImportModal.tsx
// Encrypted Backup Import & Restore Modal with PIN decryption and preview

import React, { useState } from 'react';
import {
  X,
  Upload,
  Key,
  ShieldAlert,
  FileCheck,
  AlertTriangle,
  Users,
  Lock,
  Layers,
  RefreshCw,
} from 'lucide-react';
import { m2SocialMediaService } from '../../services/m2SocialMediaService';
import {
  BackupInspectionReport,
  UnlockedAccountPreview,
  SocialAccountRecord,
} from '../../types/m2SocialMediaTypes';

interface M2BackupImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export const M2BackupImportModal: React.FC<M2BackupImportModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [inspection, setInspection] = useState<BackupInspectionReport | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);

  const [pin, setPin] = useState('');
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [unlockedPreview, setUnlockedPreview] = useState<{
    preview: UnlockedAccountPreview[];
    accounts: SocialAccountRecord[];
  } | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmReplace, setConfirmReplace] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = async (file: File) => {
    if (!file.name.endsWith('.zip')) {
      setErrorMsg('Please select a valid M2 Vault Backup (.zip) archive.');
      return;
    }

    setSelectedFile(file);
    setIsInspecting(true);
    setErrorMsg(null);
    setUnlockedPreview(null);
    setPin('');

    try {
      const report = await m2SocialMediaService.inspectBackupZip(file);
      setInspection(report);
      setIsInspecting(false);
      if (!report.isValidStructure) {
        setErrorMsg('The selected archive is missing required encrypted vault files or manifest.json.');
      }
    } catch (err: any) {
      setIsInspecting(false);
      setErrorMsg('Failed to read or parse archive: ' + (err.message || 'Unknown error'));
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    if (pin.length !== 4) {
      setErrorMsg('Please enter your 4-digit Security PIN.');
      return;
    }

    setIsUnlocking(true);
    setErrorMsg(null);

    try {
      const result = await m2SocialMediaService.unlockBackupWithPin(selectedFile, pin);
      setUnlockedPreview(result);
      setIsUnlocking(false);
    } catch (err: any) {
      setIsUnlocking(false);
      setErrorMsg(err.message || 'Incorrect Security Key.');
    }
  };

  const handleApplyRestore = (mode: 'MERGE' | 'REPLACE') => {
    if (!unlockedPreview) return;
    m2SocialMediaService.restoreBackup(unlockedPreview.accounts, mode);
    onSuccess(
      mode === 'REPLACE'
        ? `Vault replaced with ${unlockedPreview.accounts.length} accounts from backup.`
        : `Successfully merged ${unlockedPreview.accounts.length} accounts into vault.`
    );
    onClose();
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
            <Upload className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white">Import & Restore Encrypted Backup</h3>
            <p className="text-xs text-slate-400">Unlock an exported M2 Vault ZIP with its 4-digit Security Key.</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-600/40 text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: File selection */}
        {!selectedFile ? (
          <div className="space-y-4 text-xs">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files?.[0]) {
                  handleFileChange(e.dataTransfer.files[0]);
                }
              }}
              className="p-8 rounded-2xl border-2 border-dashed border-slate-700 hover:border-purple-500/80 bg-slate-800/40 text-center transition cursor-pointer"
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.zip';
                input.onchange = (e: any) => {
                  if (e.target.files?.[0]) handleFileChange(e.target.files[0]);
                };
                input.click();
              }}
            >
              <Upload className="w-8 h-8 text-purple-400 mx-auto mb-2" />
              <div className="text-sm font-bold text-white mb-1">Click to select or drag & drop M2-Vault-Backup.zip</div>
              <p className="text-[11px] text-slate-400">Must be an authenticated M2 encrypted ZIP package</p>
            </div>
          </div>
        ) : !unlockedPreview ? (
          /* STEP 2: PIN Unlock */
          <form onSubmit={handleUnlock} className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileCheck className="w-5 h-5 text-emerald-400" />
                <div>
                  <div className="font-bold text-white">{selectedFile.name}</div>
                  <div className="text-[11px] text-slate-400">
                    {inspection?.manifest ? `${inspection.manifest.itemCount} account records encrypted` : 'Valid M2 Structure'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  setInspection(null);
                  setErrorMsg(null);
                }}
                className="text-[11px] text-slate-400 hover:text-white"
              >
                Change File
              </button>
            </div>

            <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-800/30 text-center">
              <label className="block text-slate-300 font-bold mb-2">ENTER SECURITY KEY</label>
              <input
                type="password"
                maxLength={4}
                autoFocus
                placeholder="[ • • • • ]"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                className="w-48 mx-auto px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-center text-2xl tracking-widest focus:outline-none focus:border-purple-500"
              />
              <p className="text-[10px] text-slate-400 mt-2">Enter the 4-digit PIN used when exporting this backup.</p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUnlocking || pin.length !== 4}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-purple-600/30 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-40"
              >
                <Key className="w-3.5 h-3.5" />
                <span>{isUnlocking ? 'Decrypting Vault...' : 'Unlock & Preview'}</span>
              </button>
            </div>
          </form>
        ) : (
          /* STEP 3: Preview & Merge/Replace */
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-sm text-emerald-300">Backup Successfully Unlocked!</div>
                <div className="text-[11px] text-emerald-400">
                  {unlockedPreview.accounts.length} accounts decrypted and validated.
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                INTEGRITY VERIFIED
              </span>
            </div>

            {/* Account Preview List */}
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {unlockedPreview.preview.map((acc) => (
                <div
                  key={acc.id}
                  className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between"
                >
                  <div>
                    <span className="font-bold text-white text-xs">{acc.platformName}</span>
                    <span className="text-slate-400 text-[11px] ml-2 font-mono">({acc.username})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {acc.tags.map((t) => (
                      <span key={t} className="px-1.5 py-0.5 rounded bg-slate-700 text-slate-300 text-[10px]">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {confirmReplace && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-600/40 text-rose-300 text-[11px] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                <span>WARNING: Replacing will overwrite all existing vault credentials with this backup!</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setUnlockedPreview(null)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
              >
                Back
              </button>

              <div className="flex items-center gap-2">
                {!confirmReplace ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReplace(true)}
                    className="px-3.5 py-2 rounded-xl bg-rose-900/40 hover:bg-rose-800/60 border border-rose-700/50 text-rose-200 font-bold transition cursor-pointer"
                  >
                    Replace Existing Vault...
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleApplyRestore('REPLACE')}
                    className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold transition cursor-pointer"
                  >
                    Confirm Replace All
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleApplyRestore('MERGE')}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-purple-600/30 flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Merge with Existing</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
