// src/components/social/M2VaultUnlockModal.tsx
// 4-Digit Security PIN Challenge & Vault Unlock Modal

import React, { useState, useEffect } from 'react';
import { Shield, Lock, Fingerprint, AlertTriangle, CheckCircle, X, KeyRound } from 'lucide-react';
import { m2SocialMediaService } from '../../services/m2SocialMediaService';
import { m2SocialCryptoService } from '../../services/m2SocialCryptoService';

interface M2VaultUnlockModalProps {
  isOpen: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  onUnlocked: () => void;
}

export const M2VaultUnlockModal: React.FC<M2VaultUnlockModalProps> = ({
  isOpen,
  title = 'M2 Secure Vault Unlock',
  subtitle = 'Enter your 4-digit Security Key to authenticate and access credentials.',
  onClose,
  onUnlocked,
}) => {
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [lockoutSecs, setLockoutSecs] = useState<number>(0);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setErrorMsg(null);
      checkLockout();
    }
  }, [isOpen]);

  const checkLockout = () => {
    const l = m2SocialCryptoService.isLockoutActive();
    if (l.locked) {
      setLockoutSecs(l.remainingSeconds);
      const timer = setInterval(() => {
        const updated = m2SocialCryptoService.isLockoutActive();
        if (updated.locked) {
          setLockoutSecs(updated.remainingSeconds);
        } else {
          setLockoutSecs(0);
          clearInterval(timer);
        }
      }, 1000);
    } else {
      setLockoutSecs(0);
    }
  };

  if (!isOpen) return null;

  const handleDigit = (digit: string) => {
    if (lockoutSecs > 0) return;
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
      setErrorMsg(null);
      if (nextPin.length === 4) {
        submitPin(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    if (lockoutSecs > 0) return;
    setPin(pin.slice(0, -1));
    setErrorMsg(null);
  };

  const handleClear = () => {
    setPin('');
    setErrorMsg(null);
  };

  const submitPin = async (inputPin: string) => {
    setIsVerifying(true);
    setErrorMsg(null);
    try {
      await m2SocialMediaService.verifyPin(inputPin);
      setIsVerifying(false);
      onUnlocked();
      onClose();
    } catch (err: any) {
      setIsVerifying(false);
      setErrorMsg(err.message || 'Authentication failed');
      setPin('');
      checkLockout();
    }
  };

  const handleBiometricSim = async () => {
    if (lockoutSecs > 0) return;
    setIsVerifying(true);
    // Simulate platform biometric auth
    setTimeout(() => {
      setIsVerifying(false);
      m2SocialMediaService.unlockVault();
      onUnlocked();
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div
        id="m2-vault-unlock-dialog"
        className="w-full max-w-md rounded-2xl bg-slate-900/95 border border-slate-700/80 shadow-2xl p-6 relative overflow-hidden"
      >
        {/* Background aura */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-purple-600/15 blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600/30 to-indigo-600/30 border border-purple-500/40 flex items-center justify-center mb-3 shadow-lg shadow-purple-600/20">
            <Lock className="w-7 h-7 text-purple-400" />
          </div>
          <h3 className="text-xl font-black text-white tracking-wide">{title}</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">{subtitle}</p>
        </div>

        {/* Lockout Banner */}
        {lockoutSecs > 0 ? (
          <div className="p-3 mb-5 rounded-xl bg-rose-950/60 border border-rose-600/40 text-rose-300 text-xs flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>Vault locked due to failed attempts. Retry in {lockoutSecs}s.</span>
          </div>
        ) : null}

        {/* PIN Dots Display */}
        <div className="flex justify-center items-center gap-4 mb-6">
          {[0, 1, 2, 3].map((index) => {
            const filled = pin.length > index;
            return (
              <div
                key={index}
                className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-200 ${
                  filled
                    ? 'bg-purple-600/30 border-purple-400 shadow-md shadow-purple-600/40 scale-105'
                    : 'bg-slate-800/60 border-slate-700'
                }`}
              >
                {filled ? <div className="w-3.5 h-3.5 rounded-full bg-purple-300" /> : <div className="w-2 h-2 rounded-full bg-slate-600" />}
              </div>
            );
          })}
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="text-center text-xs text-rose-400 mb-4 font-medium animate-in fade-in">
            {errorMsg}
          </div>
        )}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-2.5 max-w-xs mx-auto mb-5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              disabled={lockoutSecs > 0 || isVerifying}
              onClick={() => handleDigit(digit)}
              className="h-12 rounded-xl bg-slate-800/80 hover:bg-slate-700 active:bg-purple-600/40 border border-slate-700/60 text-white font-bold text-lg transition flex items-center justify-center cursor-pointer disabled:opacity-40"
            >
              {digit}
            </button>
          ))}
          <button
            disabled={lockoutSecs > 0 || isVerifying}
            onClick={handleClear}
            className="h-12 rounded-xl bg-slate-800/40 hover:bg-slate-700/60 border border-slate-800 text-slate-400 text-xs font-semibold transition flex items-center justify-center cursor-pointer disabled:opacity-40"
          >
            CLR
          </button>
          <button
            disabled={lockoutSecs > 0 || isVerifying}
            onClick={() => handleDigit('0')}
            className="h-12 rounded-xl bg-slate-800/80 hover:bg-slate-700 active:bg-purple-600/40 border border-slate-700/60 text-white font-bold text-lg transition flex items-center justify-center cursor-pointer disabled:opacity-40"
          >
            0
          </button>
          <button
            disabled={lockoutSecs > 0 || isVerifying}
            onClick={handleBackspace}
            className="h-12 rounded-xl bg-slate-800/40 hover:bg-slate-700/60 border border-slate-800 text-slate-400 text-xs font-semibold transition flex items-center justify-center cursor-pointer disabled:opacity-40"
          >
            DEL
          </button>
        </div>

        {/* Biometric & Fast Actions */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
          <button
            onClick={handleBiometricSim}
            disabled={lockoutSecs > 0 || isVerifying}
            className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center justify-center gap-2 transition cursor-pointer border border-slate-700/50"
          >
            <Fingerprint className="w-4 h-4 text-purple-400" />
            <span>Biometric Unlock</span>
          </button>

          <button
            onClick={() => submitPin(pin)}
            disabled={pin.length !== 4 || lockoutSecs > 0 || isVerifying}
            className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-40 shadow-lg shadow-purple-600/25"
          >
            <KeyRound className="w-4 h-4" />
            <span>{isVerifying ? 'Verifying...' : 'Unlock Vault'}</span>
          </button>
        </div>

        {/* Demo Tip */}
        <div className="text-center mt-3 text-[10px] text-slate-500">
          Default device security PIN is <span className="text-purple-400 font-mono font-bold">4827</span>
        </div>
      </div>
    </div>
  );
};
