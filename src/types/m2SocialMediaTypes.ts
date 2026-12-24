// src/types/m2SocialMediaTypes.ts
// Authoritative Type Definitions for M2 Social Media & Secure Account Manager V1.0.0

export type SocialCategory = 'SOCIAL' | 'WEB_SERVICE' | 'ENTERPRISE' | 'MEDIA' | 'MESSAGING' | 'CUSTOM';

export type AccountStatus = 'ACTIVE' | 'REQUIRES_REAUTH' | 'LOCKED' | 'SUSPENDED' | 'ARCHIVED';

export type SessionState = 'LOGGED_IN' | 'EXPIRED' | 'PENDING' | 'LOGGED_OUT';

export interface SocialPlatformDefinition {
  id: string;
  name: string;
  category: SocialCategory;
  baseUrl: string;
  loginUrl: string;
  iconName: string;
  accentColor: string;
  androidPackage?: string;
  androidDeepLink?: string;
  isPopular?: boolean;
  notes?: string;
}

export interface EncryptedPayload {
  ciphertext: string; // Base64
  iv: string;         // Base64
  salt: string;       // Base64
  authTag?: string;   // AES-GCM includes tag in ciphertext
  algorithm: 'AES-256-GCM';
}

export interface SocialAccountRecord {
  id: string;
  accountId?: string; // Canonical alias for sync layer
  deviceId?: string;
  userId?: string;
  version?: number;
  syncVersion?: number;
  syncStatus?: 'SYNCED' | 'SYNCING' | 'LOCAL_ONLY' | 'SYNC_PENDING' | 'SYNC_FAILED';
  browserProfileId?: string;
  platformId: string;
  platformName: string;
  category: SocialCategory;
  accountName: string;
  username: string;
  encryptedPassword: EncryptedPayload;
  encryptedNotes?: EncryptedPayload;
  loginUrl: string;
  tags: string[];
  isFavorite: boolean;
  status: AccountStatus;
  sessionState: SessionState;
  createdAt: number;
  updatedAt: number;
  lastLoginAt?: number;
  lastPasswordChangeAt?: number;
  lastSyncAt?: number;
  androidPackage?: string;
  androidDeepLink?: string;
}

export interface AccountSessionRecord {
  id: string;
  accountId: string;
  platformId: string;
  platformName: string;
  username: string;
  sessionState: SessionState;
  lastActiveAt: number;
  m2BrowserTabId?: string;
  cookieJarKey: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface VaultSecurityConfig {
  isLocked: boolean;
  autoLockMinutes: number;
  lastUnlockedAt?: number;
  hasCustomPin: boolean;
  failedAttempts: number;
  lockoutUntil?: number;
  clearClipboardSeconds: number;
  biometricsEnabled: boolean;
  autoHidePasswordSeconds: number;
}

export interface BackupManifest {
  m2BackupVersion: '1.0.0';
  backupId: string;
  createdAt: string;
  generator: 'M2_SOCIAL_MEDIA_SECURE_VAULT';
  encryptionVersion: 'AES-256-GCM-PBKDF2';
  derivation: {
    algorithm: 'PBKDF2';
    hash: 'SHA-256';
    iterations: number;
    salt: string; // Base64
  };
  fileChecksums: {
    'vault.enc': string;
    'metadata.enc': string;
    'sessions.enc': string;
  };
  itemCount: number;
  sessionCount: number;
}

export interface UnlockedAccountPreview {
  id: string;
  platformName: string;
  username: string;
  accountName: string;
  category: SocialCategory;
  tags: string[];
}

export interface BackupInspectionReport {
  isValidStructure: boolean;
  containsPlaintextLeak: boolean;
  detectedFiles: string[];
  manifest?: BackupManifest;
  inspectedFileNames: string[];
  verdict: 'SAFE_ENCRYPTED' | 'COMPROMISED' | 'MALFORMED';
  details: string;
}

// =========================================================================
// M2 USER AUTHENTICATION & PROFILE TYPES (Specification 28-35)
// =========================================================================

export interface M2UserDeviceSession {
  id: string;
  deviceName: string;
  browser: string;
  os: string;
  ipAddress: string;
  loggedInAt: number;
  lastActiveAt: number;
  isCurrent: boolean;
}

export interface M2UserProfile {
  id: string;
  fullName: string;
  email: string;
  profileImage?: string;
  createdAt: number;
  updatedAt: number;
  lastLoginAt: number;
  emailVerified: boolean;
  securityTier: 'STANDARD' | 'HARDENED' | 'ENTERPRISE';
  activeSessions: M2UserDeviceSession[];
}

export interface M2UserStoredRecord {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string; // PBKDF2-HMAC-SHA256 (100k rounds)
  passwordSalt: string; // Base64
  profileImage?: string;
  emailVerified: boolean;
  verificationCode?: string;
  verificationCodeExpiry?: number;
  resetPasswordToken?: string;
  resetPasswordTokenExpiry?: number;
  createdAt: number;
  updatedAt: number;
  lastLoginAt: number;
  failedLoginAttempts: number;
  lockoutUntil?: number;
  activeSessions: M2UserDeviceSession[];
}

export interface M2AuthSessionState {
  isAuthenticated: boolean;
  user: M2UserProfile | null;
  sessionToken: string | null;
  rememberMe: boolean;
  expiresAt: number | null;
}

export interface SecurityTestStepResult {
  id: string;
  title: string;
  description: string;
  status: 'PENDING' | 'RUNNING' | 'PASSED' | 'FAILED';
  durationMs?: number;
  proofLog?: string;
  error?: string;
}
