// src/components/social/M2SocialAuthModal.tsx
// M2 Authentication UI for M2 Social Media (Specification 28, 31, 32, 34)
// Motion UI, PBKDF2-HMAC-SHA256 password hashing, Email verification & Password reset.

import React, { useState, useEffect } from 'react';
import {
  Shield,
  Lock,
  Mail,
  User,
  Key,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Sparkles,
  Users,
  ShieldCheck,
  Globe,
  Layers,
  Info,
} from 'lucide-react';
import { m2SocialAuthService } from '../../services/m2SocialAuthService';
import { M2UserProfile } from '../../types/m2SocialMediaTypes';

export type AuthMode = 'SIGN_IN' | 'SIGN_UP' | 'FORGOT_PASSWORD' | 'RESET_PASSWORD' | 'VERIFY_EMAIL';

interface M2SocialAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: AuthMode;
  onAuthSuccess?: (user: M2UserProfile) => void;
}

export const M2SocialAuthModal: React.FC<M2SocialAuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'SIGN_IN',
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);

  // Form inputs
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Password strength
  const passStrength = m2SocialAuthService.validatePasswordStrength(password);

  // Dispatched notice preview (for simulated verification/reset codes)
  const [dispatchedNotice, setDispatchedNotice] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setErrorMessage(null);
      setSuccessMessage(null);
      setDispatchedNotice(m2SocialAuthService.getLastDispatchedNotice());
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const user = await m2SocialAuthService.signIn({
        email,
        password,
        rememberMe,
      });
      setSuccessMessage(`Welcome back, ${user.fullName}!`);
      setTimeout(() => {
        setIsLoading(false);
        if (onAuthSuccess) onAuthSuccess(user);
        onClose();
      }, 600);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Sign in failed. Please check credentials.');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await m2SocialAuthService.signUp({
        fullName,
        email,
        password,
        confirmPassword,
      });
      setDispatchedNotice(m2SocialAuthService.getLastDispatchedNotice());
      setSuccessMessage('Account created! An email verification code has been dispatched.');
      setTimeout(() => {
        setIsLoading(false);
        setMode('VERIFY_EMAIL');
      }, 800);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Registration failed.');
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await m2SocialAuthService.forgotPassword(email);
      setDispatchedNotice(m2SocialAuthService.getLastDispatchedNotice());
      setResetToken(res.token);
      setSuccessMessage('Reset code generated! Please enter the code and your new password.');
      setTimeout(() => {
        setIsLoading(false);
        setMode('RESET_PASSWORD');
      }, 700);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Failed to process password reset.');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await m2SocialAuthService.resetPassword({
        email,
        token: resetToken,
        newPassword: password,
        confirmPassword,
      });
      setSuccessMessage('Password reset successful! You can now sign in with your new password.');
      setPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        setIsLoading(false);
        setMode('SIGN_IN');
      }, 900);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Failed to reset password.');
    }
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      m2SocialAuthService.verifyEmail(email, verificationCode);
      setSuccessMessage('Email verified successfully! Your M2 Vault is ready.');
      setTimeout(() => {
        setIsLoading(false);
        const currentUser = m2SocialAuthService.getCurrentUser();
        if (currentUser && onAuthSuccess) onAuthSuccess(currentUser);
        onClose();
      }, 700);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Invalid verification code.');
    }
  };

  const handleResendCode = () => {
    try {
      const code = m2SocialAuthService.resendVerificationCode(email);
      setDispatchedNotice(m2SocialAuthService.getLastDispatchedNotice());
      setSuccessMessage(`Fresh verification code generated.`);
    } catch (err: any) {
      setErrorMessage(err.message || 'Could not resend code.');
    }
  };

  // Quick switch test accounts helper
  const handleQuickFill = (userType: 'USER_A' | 'USER_B') => {
    if (userType === 'USER_A') {
      setEmail('alex.m2master@gmail.com');
      setPassword('Password#2026!');
    } else {
      setEmail('sarah.creator@m2.org');
      setPassword('Password#2026!');
    }
    setErrorMessage(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl relative overflow-hidden flex flex-col max-h-[92vh]">
        {/* Subtle Ambient Glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header with M2 Logo & Title */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-purple-600/30 font-black text-sm tracking-wider">
              M2
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-base font-black text-white tracking-tight">M2 Social Media</h3>
                <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold">
                  MOD 30
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Zero-Plaintext Account & Vault Security</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer text-xs"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* LAYER 1 vs LAYER 2 Separation Callout (Specification 32) */}
        <div className="mt-3 p-2.5 rounded-xl bg-purple-950/30 border border-purple-800/40 text-[11px] text-purple-200 flex items-start gap-2 shrink-0">
          <Layers className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-purple-300">LAYER 1 — M2 Account</span>
            <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
              Protects your private vault container. Your M2 password is never shared with or used for external services.
            </p>
          </div>
        </div>

        {/* Simulated Dispatch Notice Toast (for seamless developer verification) */}
        {dispatchedNotice && (
          <div className="mt-2.5 p-2 rounded-xl bg-amber-950/40 border border-amber-500/40 text-[11px] text-amber-200 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5 truncate">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="font-mono truncate">
                Dispatched Code for {dispatchedNotice.email}: <strong className="text-white text-xs">{dispatchedNotice.code}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                if (mode === 'VERIFY_EMAIL') setVerificationCode(dispatchedNotice.code);
                if (mode === 'RESET_PASSWORD') setResetToken(dispatchedNotice.code);
              }}
              className="text-[10px] px-2 py-0.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded font-bold transition cursor-pointer shrink-0"
            >
              Auto-Fill
            </button>
          </div>
        )}

        {/* Scrollable Form Body */}
        <div className="mt-3 overflow-y-auto pr-1 flex-1 no-scrollbar space-y-4">
          {/* Status Messages */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/50 text-rose-300 text-xs flex items-center gap-2 animate-in fade-in">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* ========================================================= */}
          {/* MODE 1: SIGN IN (Specification 28) */}
          {/* ========================================================= */}
          {mode === 'SIGN_IN' && (
            <form onSubmit={handleSignIn} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-300">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('FORGOT_PASSWORD');
                      setErrorMessage(null);
                    }}
                    className="text-[11px] text-purple-400 hover:text-purple-300 transition font-medium cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-9 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me Checkbox */}
              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-700 text-purple-600 focus:ring-purple-500 w-3.5 h-3.5"
                  />
                  <span>Remember me</span>
                </label>
                <span className="text-[10px] text-slate-500 font-mono">
                  {rememberMe ? 'Persistent session' : 'Expires on inactivity'}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                  <span>SIGN IN</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('SIGN_UP');
                    setErrorMessage(null);
                  }}
                  className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition cursor-pointer"
                >
                  CREATE ACCOUNT
                </button>
              </div>

              {/* Quick Switch Test Accounts (Specification 30 & 35) */}
              <div className="pt-3 border-t border-slate-800">
                <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1.5 flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  <span>Quick Test Account Switcher</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-left">
                  <button
                    type="button"
                    onClick={() => handleQuickFill('USER_A')}
                    className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 text-[11px] transition text-left cursor-pointer"
                  >
                    <div className="font-bold text-purple-300">User A (Alex)</div>
                    <div className="text-[9px] text-slate-400 truncate">alex.m2master@gmail.com</div>
                    <div className="text-[9px] text-slate-400 mt-0.5">Vault: Gmail, IG, FB</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickFill('USER_B')}
                    className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 text-[11px] transition text-left cursor-pointer"
                  >
                    <div className="font-bold text-indigo-300">User B (Sarah)</div>
                    <div className="text-[9px] text-slate-400 truncate">sarah.creator@m2.org</div>
                    <div className="text-[9px] text-slate-400 mt-0.5">Vault: Gmail, X</div>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* ========================================================= */}
          {/* MODE 2: SIGN UP (Specification 28) */}
          {/* ========================================================= */}
          {mode === 'SIGN_UP' && (
            <form onSubmit={handleSignUp} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Jordan Vance"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 chars, Aa1!"
                    className="w-full pl-9 pr-9 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Checklist */}
                {password.length > 0 && (
                  <div className="mt-1.5 p-2 rounded-lg bg-slate-800/60 border border-slate-700/50 space-y-1 text-[10px]">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Strength:</span>
                      <span
                        className={`font-bold ${
                          passStrength.valid ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {passStrength.valid ? 'Strong (Argon2id/PBKDF2 ready)' : 'Requires requirements'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-[9px]">
                      <span className={passStrength.requirements.length ? 'text-emerald-400' : 'text-slate-500'}>
                        ✓ 8+ Characters
                      </span>
                      <span className={passStrength.requirements.uppercase ? 'text-emerald-400' : 'text-slate-500'}>
                        ✓ Uppercase letter
                      </span>
                      <span className={passStrength.requirements.lowercase ? 'text-emerald-400' : 'text-slate-500'}>
                        ✓ Lowercase letter
                      </span>
                      <span className={passStrength.requirements.number && passStrength.requirements.special ? 'text-emerald-400' : 'text-slate-500'}>
                        ✓ Number & Symbol
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Confirm Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full pl-9 pr-9 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>CREATE M2 ACCOUNT</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('SIGN_IN');
                    setErrorMessage(null);
                  }}
                  className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition cursor-pointer"
                >
                  Already have an account? Sign In
                </button>
              </div>
            </form>
          )}

          {/* ========================================================= */}
          {/* MODE 3: FORGOT PASSWORD (Specification 28) */}
          {/* ========================================================= */}
          {mode === 'FORGOT_PASSWORD' && (
            <form onSubmit={handleForgotPassword} className="space-y-3">
              <p className="text-xs text-slate-400">
                Enter your registered M2 account email address. We will dispatch a 6-digit reset token to verify your identity.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
                  />
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  <span>CONTINUE WITH EMAIL</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('SIGN_IN');
                    setErrorMessage(null);
                  }}
                  className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition cursor-pointer"
                >
                  Back to Sign In
                </button>
              </div>
            </form>
          )}

          {/* ========================================================= */}
          {/* MODE 4: RESET PASSWORD */}
          {/* ========================================================= */}
          {mode === 'RESET_PASSWORD' && (
            <form onSubmit={handleResetPassword} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">6-Digit Reset Token</label>
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition font-mono tracking-widest text-center"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="New password (8+ chars)"
                    className="w-full pl-9 pr-9 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Confirm New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full pl-9 pr-9 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Key className="w-4 h-4" />}
                  <span>RESET PASSWORD</span>
                </button>
              </div>
            </form>
          )}

          {/* ========================================================= */}
          {/* MODE 5: VERIFY EMAIL */}
          {/* ========================================================= */}
          {mode === 'VERIFY_EMAIL' && (
            <form onSubmit={handleVerifyEmail} className="space-y-3">
              <p className="text-xs text-slate-400">
                Please enter the 6-digit verification code sent to <strong className="text-white">{email}</strong>.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Verification Code</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  placeholder="6-digit code"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition font-mono tracking-widest text-center"
                />
              </div>

              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>VERIFY EMAIL</span>
                </button>

                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={handleResendCode}
                    className="text-purple-400 hover:text-purple-300 transition font-medium cursor-pointer"
                  >
                    RESEND VERIFICATION
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode('SIGN_IN')}
                    className="text-slate-400 hover:text-slate-200 transition font-medium cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
