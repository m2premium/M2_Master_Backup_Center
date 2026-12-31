// src/components/m2module/M2FatherTrackerAccessGate.tsx
// Protected Access Gate for the M2 Master Father Tracking Module.
// Holds session Bearer tokens strictly in React memory (never localStorage/sessionStorage).
// Supports first-run passcode setup (stored server-side strictly as salted scrypt hash),
// unlock with rate-limit/lockout display, manual Lock, and 5-minute inactivity auto-lock.
// Background tracking services remain active when the UI is locked.

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Clock, KeyRound, Lock, ShieldCheck, Unlock } from 'lucide-react';

export interface FatherTrackerAccessContextValue {
  sessionToken: string | null;
  isUnlocked: boolean;
  lockNow: () => Promise<void>;
  getAuthHeaders: () => Record<string, string>;
  handleUnauthorized: () => void;
}

const DEFAULT_FALLBACK_CONTEXT: FatherTrackerAccessContextValue = {
  sessionToken: null,
  isUnlocked: false,
  lockNow: async () => {},
  getAuthHeaders: () => ({}),
  handleUnauthorized: () => {},
};

const FatherTrackerAccessContext = createContext<FatherTrackerAccessContextValue>(
  DEFAULT_FALLBACK_CONTEXT
);

export function useFatherTrackerAccess(): FatherTrackerAccessContextValue {
  return useContext(FatherTrackerAccessContext);
}

interface AccessStatusPayload {
  configured: boolean;
  setupRequired: boolean;
  authenticated: boolean;
  inactivityTimeoutSeconds: number;
  maxFailedAttempts: number;
  lockedOut: boolean;
  retryAfterSeconds: number;
  remainingAttempts: number;
  sessionExpiresAt: string | null;
}

interface M2FatherTrackerAccessGateProps {
  children: React.ReactNode;
}

const DEFAULT_IDLE_SECONDS = 300; // 5 minutes

export const M2FatherTrackerAccessGate: React.FC<M2FatherTrackerAccessGateProps> = ({
  children,
}) => {
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<AccessStatusPayload | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(DEFAULT_IDLE_SECONDS);
  const lastActivityRef = useRef<number>(Date.now());
  const idleTimeoutSecRef = useRef<number>(DEFAULT_IDLE_SECONDS);

  const fetchStatus = useCallback(async (token?: string | null) => {
    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers['x-m2-tracker-session'] = token;
      }
      const res = await fetch('/api/m2-child-tracking/access/status', {
        headers,
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('Unable to reach access verification endpoint.');
      const data = (await res.json()) as AccessStatusPayload & { success?: boolean };
      setStatus(data);
      if (typeof data.inactivityTimeoutSeconds === 'number' && data.inactivityTimeoutSeconds > 0) {
        idleTimeoutSecRef.current = data.inactivityTimeoutSeconds;
      }
      if (data.lockedOut && data.retryAfterSeconds > 0) {
        setLockoutSeconds(data.retryAfterSeconds);
      } else {
        setLockoutSeconds(0);
      }
      if (!data.authenticated && token) {
        setSessionToken(null);
      }
    } catch {
      setStatus({
        configured: true,
        setupRequired: false,
        authenticated: false,
        inactivityTimeoutSeconds: DEFAULT_IDLE_SECONDS,
        maxFailedAttempts: 5,
        lockedOut: false,
        retryAfterSeconds: 0,
        remainingAttempts: 5,
        sessionExpiresAt: null,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStatus(null);
  }, [fetchStatus]);

  // Countdown for temporary lockout
  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          void fetchStatus(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutSeconds, fetchStatus]);

  const lockNow = useCallback(async () => {
    const activeToken = sessionToken;
    setSessionToken(null);
    setPassword('');
    setConfirmPassword('');
    setErrorMsg(null);
    if (activeToken) {
      try {
        await fetch('/api/m2-child-tracking/access/lock', {
          method: 'POST',
          headers: { 'x-m2-tracker-session': activeToken },
          cache: 'no-store',
        });
      } catch {
        // Local memory cleared regardless
      }
    }
    await fetchStatus(null);
  }, [sessionToken, fetchStatus]);

  const handleUnauthorized = useCallback(() => {
    setSessionToken(null);
    setErrorMsg('Session locked due to inactivity or expiry. Please unlock again.');
    void fetchStatus(null);
  }, [fetchStatus]);

  // Track UI activity and auto-lock after 5 minutes of inactivity
  useEffect(() => {
    if (!sessionToken) return;
    lastActivityRef.current = Date.now();
    setRemainingSeconds(idleTimeoutSecRef.current);

    const recordActivity = () => {
      lastActivityRef.current = Date.now();
    };
    const events: Array<keyof WindowEventMap> = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
    ];
    for (const ev of events) {
      window.addEventListener(ev, recordActivity, { passive: true });
    }

    const interval = window.setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - lastActivityRef.current) / 1000);
      const left = Math.max(0, idleTimeoutSecRef.current - elapsedSec);
      setRemainingSeconds(left);
      if (left <= 0) {
        void lockNow();
        setErrorMsg('Module automatically locked after 5 minutes of inactivity.');
      }
    }, 1000);

    return () => {
      for (const ev of events) {
        window.removeEventListener(ev, recordActivity);
      }
      window.clearInterval(interval);
    };
  }, [sessionToken, lockNow]);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const clean = password.trim();
    if (clean.length < 4) {
      setErrorMsg('Enter an access passcode of at least 4 characters.');
      return;
    }
    if (clean !== confirmPassword.trim()) {
      setErrorMsg('Passcode confirmation does not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/m2-child-tracking/access/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: clean }),
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.sessionToken) {
        setErrorMsg(data?.error || 'Unable to configure access password.');
        await fetchStatus(null);
        return;
      }
      setPassword('');
      setConfirmPassword('');
      lastActivityRef.current = Date.now();
      setSessionToken(data.sessionToken);
      setStatus((prev) =>
        prev
          ? { ...prev, configured: true, setupRequired: false, authenticated: true }
          : null
      );
    } catch {
      setErrorMsg('Network error while saving access passcode.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;
    setErrorMsg(null);
    const clean = password.trim();
    if (!clean) {
      setErrorMsg('Enter the module access password.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/m2-child-tracking/access/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: clean }),
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.sessionToken) {
        setPassword('');
        if (data?.lockedOut && typeof data.retryAfterSeconds === 'number') {
          setLockoutSeconds(data.retryAfterSeconds);
        }
        setErrorMsg(data?.error || 'Access denied.');
        setStatus((prev) =>
          prev
            ? {
                ...prev,
                remainingAttempts:
                  typeof data?.remainingAttempts === 'number'
                    ? data.remainingAttempts
                    : prev.remainingAttempts,
                lockedOut: Boolean(data?.lockedOut),
                retryAfterSeconds: data?.retryAfterSeconds || 0,
              }
            : null
        );
        return;
      }
      setPassword('');
      lastActivityRef.current = Date.now();
      setSessionToken(data.sessionToken);
      if (typeof data.inactivityTimeoutSeconds === 'number') {
        idleTimeoutSecRef.current = data.inactivityTimeoutSeconds;
        setRemainingSeconds(data.inactivityTimeoutSeconds);
      }
      setStatus((prev) => (prev ? { ...prev, authenticated: true, lockedOut: false } : null));
    } catch {
      setErrorMsg('Network error verifying access password.');
    } finally {
      setSubmitting(false);
    }
  };

  const getAuthHeaders = useCallback((): Record<string, string> => {
    return sessionToken ? { 'x-m2-tracker-session': sessionToken } : {};
  }, [sessionToken]);

  const contextValue = useMemo<FatherTrackerAccessContextValue>(
    () => ({
      sessionToken,
      isUnlocked: Boolean(sessionToken),
      lockNow,
      getAuthHeaders,
      handleUnauthorized,
    }),
    [sessionToken, lockNow, getAuthHeaders, handleUnauthorized]
  );

  const formatCountdown = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex min-h-[380px] items-center justify-center rounded-2xl border border-slate-800 bg-slate-950/90 p-8 text-slate-300">
        <div className="flex items-center gap-3 text-sm">
          <Lock className="h-4 w-4 animate-pulse text-emerald-400" />
          <span>Verifying Father Tracking Module security state…</span>
        </div>
      </div>
    );
  }

  if (!sessionToken) {
    const isSetup = Boolean(status?.setupRequired);

    return (
      <div className="flex min-h-[460px] w-full items-center justify-center rounded-2xl border border-slate-800 bg-slate-950 px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-700/80 bg-slate-900/95 p-6 shadow-2xl">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {isSetup
                  ? 'Initialize Father Tracking Access'
                  : 'Father Tracking Module Locked'}
              </h2>
              <p className="text-xs text-slate-400">
                {isSetup
                  ? 'Set the module passcode once. It is stored server-side only as a salted hash.'
                  : 'Protected module access. Enter the module password to continue.'}
              </p>
            </div>
          </div>

          {lockoutSeconds > 0 && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <p className="font-semibold">Temporary lockout active</p>
                <p className="text-amber-200/80">
                  Too many failed attempts. Retry in{' '}
                  <span className="font-mono font-semibold">{formatCountdown(lockoutSeconds)}</span>.
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2.5 text-xs text-red-200">
              {errorMsg}
            </div>
          )}

          {isSetup ? (
            <form onSubmit={handleSetup} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  New Module Passcode
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Enter module passcode"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Confirm Passcode
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Re-enter passcode"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
              >
                <KeyRound className="h-4 w-4" />
                <span>{submitting ? 'Securing module…' : 'Set Passcode & Unlock'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleUnlock} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Access Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter password"
                  disabled={lockoutSeconds > 0 || submitting}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none disabled:opacity-50"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={lockoutSeconds > 0 || submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
              >
                <Unlock className="h-4 w-4" />
                <span>{submitting ? 'Verifying…' : 'Unlock Father Tracking Module'}</span>
              </button>
              {status && lockoutSeconds === 0 && (
                <p className="text-center text-[11px] text-slate-400">
                  Rate limit: {status.remainingAttempts} of {status.maxFailedAttempts} attempts remaining before temporary lockout.
                </p>
              )}
            </form>
          )}

          <div className="mt-5 flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-[11px] text-slate-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
            <span>
              Background tracking, heartbeats, and telemetry continue running while the UI is locked.
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <FatherTrackerAccessContext.Provider value={contextValue}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-slate-950/80 px-3 py-2">
          <div className="flex items-center gap-2 text-xs text-emerald-300">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="font-semibold">Father Tracking Session Active</span>
            <span className="hidden text-slate-400 sm:inline">•</span>
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-300">
              <Clock className="h-3 w-3 text-slate-400" />
              Auto-lock in <span className="font-mono">{formatCountdown(remainingSeconds)}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => void lockNow()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-200 transition-colors hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-200 cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Lock Module</span>
          </button>
        </div>
        {children}
      </div>
    </FatherTrackerAccessContext.Provider>
  );
};
