import React, { useState, useEffect } from 'react';
import { useReducedMotion } from 'motion/react';
import { m2AuthService, M2AuthSessionData } from '../services/m2AuthService';
import { checkPlatformBiometricCapability, runPlatformBiometricVerification } from '../utils/webAuthnHelper';
import { AuthMode, AuthThemeId, AuthSharedFormProps } from '../types/authThemeTypes';
import { m2AuthThemeService } from '../services/m2AuthThemeService';
import { OriginalTealAuthTheme } from './auth/themes/OriginalTealAuthTheme';
import { ModernOrangeAuthTheme } from './auth/themes/ModernOrangeAuthTheme';
import { DarkBlueAuthTheme } from './auth/themes/DarkBlueAuthTheme';
import { PurpleNexusAuthTheme } from './auth/themes/PurpleNexusAuthTheme';
import { BlueGalaxyAuthTheme } from './auth/themes/BlueGalaxyAuthTheme';
import { BACK_PRIORITY, useM2BackLayer } from '../hooks/useM2BackHandler';

const REMEMBER_ME_FLAG_KEY = 'm2_remember_me';
const REMEMBERED_USERNAME_KEY = 'm2_remembered_username';

function readInitialRememberPreference(): { rememberMe: boolean; username: string } {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const remembered = window.localStorage.getItem(REMEMBER_ME_FLAG_KEY) === 'true';
      const savedUser = remembered ? window.localStorage.getItem(REMEMBERED_USERNAME_KEY) || '' : '';
      return {
        rememberMe: remembered,
        username: savedUser || 'm2-master',
      };
    }
  } catch {
    // localStorage unavailable
  }
  return { rememberMe: false, username: 'm2-master' };
}

function persistRememberPreference(rememberMe: boolean, username: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      // Strictly persist only non-sensitive username preference — NEVER passwords or tokens.
      window.localStorage.setItem(REMEMBER_ME_FLAG_KEY, rememberMe ? 'true' : 'false');
      if (rememberMe && username.trim()) {
        window.localStorage.setItem(REMEMBERED_USERNAME_KEY, username.trim());
      } else {
        window.localStorage.removeItem(REMEMBERED_USERNAME_KEY);
      }
    }
  } catch {
    // storage unavailable
  }
}

interface EnterprisePreBootAuthenticatorGateProps {
  onAuthenticated: (session: M2AuthSessionData) => void;
  systemLoading?: boolean;
  onRefreshApp?: () => void;
}

export const EnterprisePreBootAuthenticatorGate: React.FC<EnterprisePreBootAuthenticatorGateProps> = ({
  onAuthenticated,
  onRefreshApp,
}) => {
  const shouldReduceMotion = useReducedMotion() ?? false;

  // Active Presentation Theme State (Synchronized with m2AuthThemeService and localStorage)
  const [currentThemeId, setCurrentThemeId] = useState<AuthThemeId>(() =>
    m2AuthThemeService.getActiveThemeId()
  );

  useEffect(() => {
    const unsubscribe = m2AuthThemeService.subscribe((newThemeId) => {
      setCurrentThemeId(newThemeId);
    });
    return () => unsubscribe();
  }, []);

  // Mode switching state
  const [authMode, setAuthMode] = useState<AuthMode>('SIGN_IN');

  // Remember Me preference (non-sensitive username only — never stores password/tokens)
  const initialPref = readInitialRememberPreference();
  const [rememberMe, setRememberMeState] = useState<boolean>(initialPref.rememberMe);

  // Input states
  const [username, setUsername] = useState<string>(initialPref.username);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [resetIdentifier, setResetIdentifier] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [totpCode, setTotpCode] = useState<string>('');
  const [showMfa, setShowMfa] = useState<boolean>(false);
  const [authMethod, setAuthMethod] = useState<'password' | 'mfa' | 'biometric' | 'web3'>('password');

  // Honest WebAuthn platform authenticator capability probe
  const [biometricSupported, setBiometricSupported] = useState<boolean>(false);
  const [biometricUnavailableReason, setBiometricUnavailableReason] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const probeBiometrics = async () => {
      if (
        typeof window === 'undefined' ||
        typeof window.PublicKeyCredential === 'undefined' ||
        typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== 'function'
      ) {
        if (active) {
          setBiometricSupported(false);
          setBiometricUnavailableReason('Platform biometric authenticator is not available in this browser.');
        }
        return;
      }

      try {
        const cap = await checkPlatformBiometricCapability();
        if (active) {
          setBiometricSupported(cap.hasPlatformBiometrics);
          setBiometricUnavailableReason(
            cap.hasPlatformBiometrics ? null : cap.details
          );
        }
      } catch {
        if (active) {
          setBiometricSupported(false);
          setBiometricUnavailableReason('Unable to verify device biometric capability.');
        }
      }
    };

    void probeBiometrics();
    return () => {
      active = false;
    };
  }, []);

  // Step-by-step Back navigation inside Pre-Boot Auth Gate: REGISTER / RESET_PASSWORD -> SIGN_IN
  useM2BackLayer(showMfa || authMode !== 'SIGN_IN', {
    id: 'auth-gate-nested-mode',
    priority: BACK_PRIORITY.NESTED,
    label: 'Authentication Sub-Screen',
    handler: () => {
      setErrorMessage(null);
      setSuccessStatus(null);
      if (showMfa) {
        setShowMfa(false);
        return true;
      }
      if (authMode !== 'SIGN_IN') {
        setAuthMode('SIGN_IN');
        return true;
      }
      return false;
    },
  });

  // Submission & Validation States
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successStatus, setSuccessStatus] = useState<string | null>(null);
  const [errorShakeKey, setErrorShakeKey] = useState<number>(0);
  const [isSuccessExit, setIsSuccessExit] = useState<boolean>(false);

  // Field focus tracking
  const [focusedField, setFocusedField] = useState<
    'username' | 'email' | 'password' | 'confirmPassword' | 'mfa' | 'resetIdentifier' | null
  >(null);

  const triggerError = (msg: string) => {
    setErrorMessage(msg);
    setErrorShakeKey((k) => k + 1);
  };

  const handleSetRememberMe = (checked: boolean) => {
    setRememberMeState(checked);
    persistRememberPreference(checked, username);
  };

  const handleSetAuthMode = (mode: AuthMode) => {
    setAuthMode(mode);
    setErrorMessage(null);
    setSuccessStatus(null);
    setAuthMethod('password');
  };

  const handleLoginSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setSuccessStatus(null);

    if (!username.trim()) {
      triggerError('Please enter your username or email.');
      return;
    }
    if (!password) {
      triggerError('Please enter your password.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await m2AuthService.authenticate({
        username: username.trim(),
        password,
        totpCode: showMfa ? totpCode : undefined,
        authMethod,
      });

      if (result.success && result.session) {
        persistRememberPreference(rememberMe, username.trim());
        setSuccessStatus('Identity verified! Transitioning to Global Dashboard...');
        setIsSuccessExit(true);
        setTimeout(() => {
          setIsSubmitting(false);
          onAuthenticated(result.session!);
        }, 350);
      } else {
        setIsSubmitting(false);
        triggerError(result.error || 'Authentication failed: Invalid credentials.');
      }
    } catch (err: unknown) {
      setIsSubmitting(false);
      const message = err instanceof Error ? err.message : 'System authentication error occurred.';
      triggerError(message);
    }
  };

  const handleRegisterSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setSuccessStatus(null);

    if (!username.trim() || username.trim().length < 2) {
      triggerError('Please choose a username with at least 2 characters.');
      return;
    }
    if (!email.trim() || !email.includes('@') || !email.includes('.')) {
      triggerError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      triggerError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      triggerError('Security passphrases do not match. Please re-enter.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await m2AuthService.register({
        username: username.trim(),
        email: email.trim(),
        password,
      });

      if (result.success && result.session) {
        persistRememberPreference(rememberMe, username.trim());
        setSuccessStatus(`Account provisioned! Welcome, ${result.session.username}.`);
        setIsSuccessExit(true);
        setTimeout(() => {
          setIsSubmitting(false);
          onAuthenticated(result.session!);
        }, 350);
      } else {
        setIsSubmitting(false);
        triggerError(result.error || 'Registration failed: Please check your input.');
      }
    } catch (err: unknown) {
      setIsSubmitting(false);
      const message = err instanceof Error ? err.message : 'Registration service error.';
      triggerError(message);
    }
  };

  const handleResetSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setSuccessStatus(null);

    if (!resetIdentifier.trim()) {
      triggerError('Please enter your username or email address.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await m2AuthService.resetPassword(resetIdentifier.trim());
      setIsSubmitting(false);
      if (result.success) {
        setSuccessStatus(result.message);
      } else {
        triggerError(result.message);
      }
    } catch (err: unknown) {
      setIsSubmitting(false);
      const message = err instanceof Error ? err.message : 'Reset service request failed.';
      triggerError(message);
    }
  };

  const handleQuickFill = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setConfirmPassword(pass);
    setErrorMessage(null);
    setSuccessStatus(null);
  };

  /**
   * Honest biometric pass verification.
   * Uses real WebAuthn platform authenticator challenge via shared webAuthnHelper.
   * NEVER bypasses authentication or logs in with hardcoded credentials.
   */
  const handleBiometricAuth = async () => {
    if (isSubmitting || !biometricSupported) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessStatus(null);

    try {
      const verified = await runPlatformBiometricVerification();
      setIsSubmitting(false);
      if (verified) {
        setSuccessStatus(
          'Device biometric verification succeeded. Please complete sign-in with your password until server-side passkey enrollment is enabled.'
        );
      } else {
        triggerError(
          biometricUnavailableReason ||
            'Biometric verification was cancelled or no passkey is enrolled for this account.'
        );
      }
    } catch (err: unknown) {
      setIsSubmitting(false);
      const message = err instanceof Error ? err.message : 'Biometric verification failed.';
      triggerError(message);
    }
  };

  // Validation helpers
  const isUsernameValid = Boolean(username && username.trim().length >= 2);
  const isEmailValid = Boolean(email && email.includes('@') && email.includes('.'));
  const isPasswordValid = Boolean(password && password.length >= 6);
  const isConfirmValid = Boolean(confirmPassword && confirmPassword.length >= 6 && confirmPassword === password);

  // Common props bundle shared across all 3 visual themes
  const sharedProps: AuthSharedFormProps = {
    authMode,
    setAuthMode: handleSetAuthMode,
    username,
    setUsername,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    resetIdentifier,
    setResetIdentifier,
    showPassword,
    setShowPassword,
    totpCode,
    setTotpCode,
    showMfa,
    setShowMfa,
    focusedField,
    setFocusedField,
    isSubmitting,
    errorMessage,
    successStatus,
    errorShakeKey,
    isSuccessExit,
    handleLoginSubmit,
    handleRegisterSubmit,
    handleResetSubmit,
    handleQuickFill,
    handleBiometricAuth,
    isUsernameValid,
    isEmailValid,
    isPasswordValid,
    isConfirmValid,
    shouldReduceMotion,
    rememberMe,
    setRememberMe: handleSetRememberMe,
    biometricSupported,
    biometricUnavailableReason,
    onRefreshApp,
    currentThemeId,
    onSelectTheme: (themeId) => {
      m2AuthThemeService.setActiveTheme(themeId);
      setCurrentThemeId(themeId);
    },
  };

  return (
    <>
      {currentThemeId === 'THEME_PURPLE_NEXUS' ? (
        <PurpleNexusAuthTheme {...sharedProps} />
      ) : currentThemeId === 'THEME_BLUE_GALAXY' ? (
        <BlueGalaxyAuthTheme {...sharedProps} />
      ) : currentThemeId === 'THEME_MODERN_ORANGE' ? (
        <ModernOrangeAuthTheme {...sharedProps} />
      ) : currentThemeId === 'THEME_DARK_BLUE' ? (
        <DarkBlueAuthTheme {...sharedProps} />
      ) : (
        <OriginalTealAuthTheme {...sharedProps} />
      )}
    </>
  );
};
