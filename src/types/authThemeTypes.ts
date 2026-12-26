import React from 'react';

export type AuthThemeId =
  | 'THEME_ORIGINAL_TEAL'
  | 'THEME_MODERN_ORANGE'
  | 'THEME_DARK_BLUE'
  | 'THEME_PURPLE_NEXUS'
  | 'THEME_BLUE_GALAXY';

export type AuthMode = 'SIGN_IN' | 'REGISTER' | 'RESET_PASSWORD';

export interface AuthThemeDefinition {
  id: AuthThemeId;
  name: string;
  shortTag: string;
  badge: string;
  themeNumber: 1 | 2 | 3 | 4 | 5;
  description: string;
  visualFeatures: string[];
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    bgGradient: string;
    cardBg: string;
    border: string;
    glow: string;
  };
  characterName: string;
  characterDescription: string;
}

export interface AuthSharedFormProps {
  // Current Mode
  authMode: AuthMode;
  setAuthMode: (mode: AuthMode) => void;

  // Form Fields
  username: string;
  setUsername: (value: string) => void;
  email: string;
  setEmail: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  confirmPassword: string;
  setConfirmPassword: (value: string) => void;
  resetIdentifier: string;
  setResetIdentifier: (value: string) => void;
  showPassword: boolean;
  setShowPassword: (value: boolean) => void;
  totpCode: string;
  setTotpCode: (value: string) => void;
  showMfa: boolean;
  setShowMfa: (value: boolean) => void;

  // Field Focus State
  focusedField: 'username' | 'email' | 'password' | 'confirmPassword' | 'mfa' | 'resetIdentifier' | null;
  setFocusedField: (field: 'username' | 'email' | 'password' | 'confirmPassword' | 'mfa' | 'resetIdentifier' | null) => void;

  // Submission & Validation States
  isSubmitting: boolean;
  errorMessage: string | null;
  successStatus: string | null;
  errorShakeKey: number;
  isSuccessExit: boolean;

  // Action Handlers
  handleLoginSubmit: (e?: React.FormEvent) => Promise<void>;
  handleRegisterSubmit: (e?: React.FormEvent) => Promise<void>;
  handleResetSubmit: (e?: React.FormEvent) => Promise<void>;
  handleQuickFill: (user: string, pass: string) => void;
  handleBiometricAuth: () => Promise<void>;

  // Validation States
  isUsernameValid: boolean;
  isEmailValid: boolean;
  isPasswordValid: boolean;
  isConfirmValid: boolean;

  // Accessibility
  shouldReduceMotion: boolean;

  // Remember Me (non-sensitive username preference only — never stores password/tokens)
  rememberMe?: boolean;
  setRememberMe?: (value: boolean) => void;

  // Honest Biometric Capability (hidden when unsupported)
  biometricSupported?: boolean;
  biometricUnavailableReason?: string | null;

  // Full-app refresh control (shows loading page then reloads app)
  onRefreshApp?: () => void;

  // Theme Controls
  currentThemeId: AuthThemeId;
  onOpenThemeSelector?: () => void;
  onSelectTheme: (themeId: AuthThemeId) => void;
}
