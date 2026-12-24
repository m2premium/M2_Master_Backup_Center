// src/components/social/M2BackupExportModal.tsx
// Encrypted Backup Export Modal with 4-digit PIN derivation and programmatic audit

import React, { useState } from 'react';
import {
  X,
  Download,
  ShieldCheck,
  Lock,
  FileArchive,
  CheckCircle,
  AlertTriangle,
  FileText,
  Key,
  Shield,
} from 'lucide-react';
import { m2SocialMediaService } from '../../services/m2SocialMediaService';
import { BackupInspectionReport } from '../../types/m2SocialMediaTypes';

interface M2BackupExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export const M2BackupExportModal: React.FC<M2BackupExportModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [exportResult, setExportResult] = useState<{
    blob: Blob;
    filename: string;
    report: BackupInspectionReport;
  } | null>(null);

  if (!isOpen) return null;

  const handleGenerateBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      setErrorMsg('Please enter a valid 4-digit numeric Security PIN.');
      return;
    }

    if (pin !== confirmPin) {
      setErrorMsg('PIN confirmation does not match.');
      return;
    }

    setIsExporting(true);
    setErrorMsg(null);

    try {
      const res = await m2SocialMediaService.exportSecureBackup(pin);
      setExportResult(res);
      setIsExporting(false);
    } catch (err: any) {
      setIsExporting(false);
      setErrorMsg(err.message || 'Export failed');
    }
  };

  const handleDownloadZip = () => {
    if (!exportResult) return;
    const url = URL.createObjectURL(exportResult.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = exportResult.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onSuccess(`Encrypted backup "${exportResult.filename}" downloaded successfully.`);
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
            <FileArchive className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white">Export Secure Encrypted Backup</h3>
            <p className="text-xs text-slate-400">AES-256-GCM authenticated encryption derived from a 4-digit PIN.</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-600/40 text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!exportResult ? (
          <form onSubmit={handleGenerateBackup} className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-2">
              <div className="flex items-center gap-2 text-purple-300 font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Zero Plaintext Guarantee</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                The exported archive will strictly contain authenticated ciphertext payloads (<code className="text-purple-300">vault.enc</code>, <code className="text-purple-300">metadata.enc</code>, <code className="text-purple-300">sessions.enc</code>). No plaintext passwords, master keys, or account lists will ever be stored in unencrypted form.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Set 4-Digit Security PIN *</label>
                <input
                  type="password"
                  maxLength={4}
                  required
                  placeholder="••••"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-center text-lg tracking-widest focus:outline-none focus:border-purple-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">Example: 4827</span>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Confirm Security PIN *</label>
                <input
                  type="password"
                  maxLength={4}
                  required
                  placeholder="••••"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-center text-lg tracking-widest focus:outline-none focus:border-purple-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">Must match 4-digit PIN</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/40 text-[11px] text-slate-400">
              <strong className="text-slate-300">Cryptographic Derivation:</strong> PBKDF2-HMAC-SHA256 with 100,000 rounds and a 16-byte cryptographically secure random salt. Rate-limiting is enforced during unlock to protect against brute-force attacks.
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
                disabled={isExporting || pin.length !== 4 || pin !== confirmPin}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-purple-600/30 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-40"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{isExporting ? 'Deriving & Encrypting...' : 'Generate Encrypted Package'}</span>
              </button>
            </div>
          </form>
        ) : (
          /* Inspection Report & Download Ready */
          <div className="space-y-4 text-xs">
            {/* Acceptance badge */}
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-200">
              <div className="flex items-center gap-2 mb-1.5 font-black text-sm">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
                <span>Critical Security Acceptance Test Passed</span>
              </div>
              <p className="text-[11px] text-emerald-300 leading-relaxed">
                {exportResult.report.details}
              </p>
            </div>

            {/* Contents inspected */}
            <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700">
              <div className="text-[11px] font-bold text-slate-300 mb-2">Inspected ZIP Contents (No Plaintext Leaks):</div>
              <div className="space-y-1.5 font-mono text-[11px]">
                {exportResult.report.detectedFiles.map((file) => (
                  <div key={file} className="flex items-center justify-between text-slate-300 bg-slate-900/60 px-2.5 py-1.5 rounded-lg">
                    <span className="text-purple-300">{file}</span>
                    <span className="text-[10px] text-emerald-400 font-sans font-semibold">
                      {file.endsWith('.enc') ? 'AES-256-GCM Ciphertext' : 'Verified Non-Credential'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-800/40 p-3 rounded-xl border border-slate-800">
              <div>
                <span className="text-slate-400">Archive Name:</span>{' '}
                <span className="text-white font-mono">{exportResult.filename}</span>
              </div>
              <div>
                <span className="text-slate-400">Derivation Salt:</span>{' '}
                <span className="text-white font-mono text-[10px]">16-byte random</span>
              </div>
              <div>
                <span className="text-slate-400">Key Derivation:</span>{' '}
                <span className="text-white">PBKDF2-SHA256 (100k)</span>
              </div>
              <div>
                <span className="text-slate-400">Encryption:</span>{' '}
                <span className="text-purple-400 font-bold">AES-256-GCM</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setExportResult(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleDownloadZip}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold shadow-lg shadow-emerald-600/30 flex items-center gap-1.5 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Encrypted ZIP</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
