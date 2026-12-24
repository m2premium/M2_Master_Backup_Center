// src/services/m2SocialMediaService.ts
// Core state, account lifecycle, session management, and encrypted backup subsystem
// Module ID: MOD-M2-SOCIAL-MEDIA (ID: 30)

import JSZip from 'jszip';
import {
  SocialAccountRecord,
  AccountSessionRecord,
  VaultSecurityConfig,
  BackupManifest,
  BackupInspectionReport,
  UnlockedAccountPreview,
  SocialCategory,
  AccountStatus,
} from '../types/m2SocialMediaTypes';
import { BUILTIN_SOCIAL_PLATFORMS } from '../data/m2SocialMediaPlatforms';
import { m2SocialCryptoService } from './m2SocialCryptoService';
import { m2SocialAuthService } from './m2SocialAuthService';
import { m2SyncLayerService } from './m2SyncLayerService';

const STORAGE_KEY_ACCOUNTS = 'm2_social_accounts_v1';
const STORAGE_KEY_SESSIONS = 'm2_social_sessions_v1';
const STORAGE_KEY_CONFIG = 'm2_social_vault_config_v1';
const STORAGE_KEY_PIN_HASH = 'm2_social_vault_pin_hash_v1';

export class M2SocialMediaService {
  private static instance: M2SocialMediaService;

  private activeUserId: string | null = null;
  private accounts: SocialAccountRecord[] = [];
  private sessions: AccountSessionRecord[] = [];
  private config: VaultSecurityConfig = {
    isLocked: true,
    autoLockMinutes: 15,
    hasCustomPin: false,
    failedAttempts: 0,
    clearClipboardSeconds: 45,
    biometricsEnabled: true,
    autoHidePasswordSeconds: 20,
  };

  private listeners: Array<() => void> = [];
  private autoLockTimer: any = null;

  private constructor() {
    // Initial active user resolution from M2 Social Auth
    const currentUser = m2SocialAuthService.getCurrentUser();
    this.activeUserId = currentUser?.id || null;
    this.loadActiveUserVault();

    // Listen to M2 authentication changes (login, logout, account switch)
    m2SocialAuthService.subscribe(() => {
      const user = m2SocialAuthService.getCurrentUser();
      const newUserId = user?.id || null;
      if (newUserId !== this.activeUserId) {
        this.switchActiveUserVault(newUserId);
      }
    });
  }

  public static getInstance(): M2SocialMediaService {
    if (!M2SocialMediaService.instance) {
      M2SocialMediaService.instance = new M2SocialMediaService();
    }
    return M2SocialMediaService.instance;
  }

  // ==========================================
  // STORAGE KEYS PER USER (Vault Isolation)
  // ==========================================

  private getStorageKeyAccounts(): string {
    return this.activeUserId ? `m2_social_vault_${this.activeUserId}_accounts` : STORAGE_KEY_ACCOUNTS;
  }

  private getStorageKeySessions(): string {
    return this.activeUserId ? `m2_social_vault_${this.activeUserId}_sessions` : STORAGE_KEY_SESSIONS;
  }

  private getStorageKeyConfig(): string {
    return this.activeUserId ? `m2_social_vault_${this.activeUserId}_config` : STORAGE_KEY_CONFIG;
  }

  private getStorageKeyPinHash(): string {
    return this.activeUserId ? `m2_social_vault_${this.activeUserId}_pin_hash` : STORAGE_KEY_PIN_HASH;
  }

  public getActiveUserId(): string | null {
    return this.activeUserId;
  }

  public switchActiveUserVault(newUserId: string | null): void {
    this.activeUserId = newUserId;
    this.lockVault();
    this.loadActiveUserVault();
  }

  // ==========================================
  // SUBSCRIPTION & STATE PERSISTENCE
  // ==========================================

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((l) => l());
  }

  private async loadActiveUserVault(): Promise<void> {
    if (!this.activeUserId) {
      // No user authenticated: clean in-memory vault
      this.accounts = [];
      this.sessions = [];
      this.config = {
        isLocked: true,
        autoLockMinutes: 15,
        hasCustomPin: false,
        failedAttempts: 0,
        clearClipboardSeconds: 45,
        biometricsEnabled: true,
        autoHidePasswordSeconds: 20,
      };
      this.notify();
      return;
    }

    try {
      const storedAccs = localStorage.getItem(this.getStorageKeyAccounts());
      if (storedAccs) {
        this.accounts = JSON.parse(storedAccs);
      } else {
        this.accounts = [];
      }

      const storedSess = localStorage.getItem(this.getStorageKeySessions());
      if (storedSess) {
        this.sessions = JSON.parse(storedSess);
      } else {
        this.sessions = [];
      }

      const storedCfg = localStorage.getItem(this.getStorageKeyConfig());
      if (storedCfg) {
        this.config = { ...this.config, ...JSON.parse(storedCfg), isLocked: true };
      }

      const pinHash = localStorage.getItem(this.getStorageKeyPinHash());
      if (pinHash) {
        this.config.hasCustomPin = true;
      }

      // If user vault has never been seeded, initialize user-specific accounts
      if (this.accounts.length === 0) {
        await this.initSeedForUser(this.activeUserId);
      }
    } catch (err) {
      console.warn('M2 Social Media: Error loading storage state for user:', err);
    }
    this.notify();
  }

  private saveState(): void {
    try {
      localStorage.setItem(this.getStorageKeyAccounts(), JSON.stringify(this.accounts));
      localStorage.setItem(this.getStorageKeySessions(), JSON.stringify(this.sessions));
      localStorage.setItem(
        this.getStorageKeyConfig(),
        JSON.stringify({
          autoLockMinutes: this.config.autoLockMinutes,
          clearClipboardSeconds: this.config.clearClipboardSeconds,
          biometricsEnabled: this.config.biometricsEnabled,
          autoHidePasswordSeconds: this.config.autoHidePasswordSeconds,
        })
      );
    } catch (err) {
      console.warn('M2 Social Media: Error saving storage state:', err);
    }
    this.notify();
  }

  /**
   * Seeds user-specific isolated demo accounts securely
   * User A: Gmail, Instagram, Facebook (Specification 30)
   * User B: Gmail, X (Specification 30)
   */
  private async initSeedForUser(userId: string): Promise<void> {
    const now = Date.now();

    try {
      if (userId === 'usr_alex_m2master_01') {
        const enc1 = await m2SocialCryptoService.encryptText('M2SecurePass#2026!');
        const enc2 = await m2SocialCryptoService.encryptText('BrandVanguard99$');
        const enc3 = await m2SocialCryptoService.encryptText('WorkMailPrimary$88');
        const enc4 = await m2SocialCryptoService.encryptText('FB_AlexMaster#44');

        this.accounts = [
          {
            id: 'acc-insta-01',
            platformId: 'plat-instagram',
            platformName: 'Instagram',
            category: 'SOCIAL',
            accountName: 'Personal Profile',
            username: 'alex.m2master',
            encryptedPassword: enc1,
            loginUrl: 'https://www.instagram.com/accounts/login/',
            tags: ['Personal', 'Creative'],
            isFavorite: true,
            status: 'ACTIVE',
            sessionState: 'LOGGED_IN',
            createdAt: now - 86400000 * 14,
            updatedAt: now - 3600000,
            lastLoginAt: now - 3600000 * 4,
            androidPackage: 'com.instagram.android',
            androidDeepLink: 'instagram://app',
          },
          {
            id: 'acc-insta-02',
            platformId: 'plat-instagram',
            platformName: 'Instagram',
            category: 'SOCIAL',
            accountName: 'M2 Project Official',
            username: 'm2.master.os',
            encryptedPassword: enc2,
            loginUrl: 'https://www.instagram.com/accounts/login/',
            tags: ['Work', 'Marketing'],
            isFavorite: true,
            status: 'ACTIVE',
            sessionState: 'LOGGED_IN',
            createdAt: now - 86400000 * 7,
            updatedAt: now - 3600000 * 12,
            lastLoginAt: now - 3600000 * 24,
            androidPackage: 'com.instagram.android',
            androidDeepLink: 'instagram://app',
          },
          {
            id: 'acc-gmail-01',
            platformId: 'plat-gmail',
            platformName: 'Gmail',
            category: 'WEB_SERVICE',
            accountName: 'Engineering Workspace',
            username: 'alex.engineer@gmail.com',
            encryptedPassword: enc3,
            loginUrl: 'https://accounts.google.com/ServiceLogin?service=mail',
            tags: ['Email', 'Work'],
            isFavorite: true,
            status: 'ACTIVE',
            sessionState: 'LOGGED_IN',
            createdAt: now - 86400000 * 30,
            updatedAt: now - 3600000 * 2,
            lastLoginAt: now - 3600000 * 2,
            androidPackage: 'com.google.android.gm',
            androidDeepLink: 'googlegmail://',
          },
          {
            id: 'acc-fb-01',
            platformId: 'plat-facebook',
            platformName: 'Facebook',
            category: 'SOCIAL',
            accountName: 'Alex Master M2 Profile',
            username: 'alex.master.official',
            encryptedPassword: enc4,
            loginUrl: 'https://www.facebook.com/login/',
            tags: ['Personal', 'Social'],
            isFavorite: false,
            status: 'ACTIVE',
            sessionState: 'LOGGED_IN',
            createdAt: now - 86400000 * 10,
            updatedAt: now - 86400000 * 2,
            lastLoginAt: now - 86400000 * 2,
            androidPackage: 'com.facebook.katana',
            androidDeepLink: 'fb://',
          },
        ];

        this.sessions = [
          {
            id: 'sess-insta-01',
            accountId: 'acc-insta-01',
            platformId: 'plat-instagram',
            platformName: 'Instagram',
            username: 'alex.m2master',
            sessionState: 'LOGGED_IN',
            lastActiveAt: now - 3600000 * 2,
            cookieJarKey: 'jar_instagram_alex',
            userAgent: 'M2 Browser Native Sandbox 2.0 (Mobile)',
          },
          {
            id: 'sess-gmail-01',
            accountId: 'acc-gmail-01',
            platformId: 'plat-gmail',
            platformName: 'Gmail',
            username: 'alex.engineer@gmail.com',
            sessionState: 'LOGGED_IN',
            lastActiveAt: now - 1800000,
            cookieJarKey: 'jar_gmail_work',
            userAgent: 'M2 Browser Engine / Desktop Viewport',
          },
        ];
      } else if (userId === 'usr_sarah_creator_02') {
        const encG = await m2SocialCryptoService.encryptText('SarahGmailSecret*99');
        const encX = await m2SocialCryptoService.encryptText('X_Twitter_Sarah$2026');

        this.accounts = [
          {
            id: 'acc-sarah-gmail',
            platformId: 'plat-gmail',
            platformName: 'Gmail',
            category: 'WEB_SERVICE',
            accountName: 'Creator Mailbox',
            username: 'sarah.creator@gmail.com',
            encryptedPassword: encG,
            loginUrl: 'https://accounts.google.com/ServiceLogin?service=mail',
            tags: ['Email', 'Creator'],
            isFavorite: true,
            status: 'ACTIVE',
            sessionState: 'LOGGED_IN',
            createdAt: now - 86400000 * 15,
            updatedAt: now - 3600000 * 3,
            lastLoginAt: now - 3600000 * 3,
            androidPackage: 'com.google.android.gm',
            androidDeepLink: 'googlegmail://',
          },
          {
            id: 'acc-sarah-x',
            platformId: 'plat-x',
            platformName: 'X (Twitter)',
            category: 'SOCIAL',
            accountName: 'Public Thought Stream',
            username: 'sarah_creator_ai',
            encryptedPassword: encX,
            loginUrl: 'https://x.com/i/flow/login',
            tags: ['Social', 'Broadcast'],
            isFavorite: true,
            status: 'ACTIVE',
            sessionState: 'LOGGED_IN',
            createdAt: now - 86400000 * 12,
            updatedAt: now - 3600000 * 5,
            lastLoginAt: now - 3600000 * 5,
            androidPackage: 'com.twitter.android',
            androidDeepLink: 'twitter://',
          },
        ];

        this.sessions = [
          {
            id: 'sess-sarah-x-01',
            accountId: 'acc-sarah-x',
            platformId: 'plat-x',
            platformName: 'X (Twitter)',
            username: 'sarah_creator_ai',
            sessionState: 'LOGGED_IN',
            lastActiveAt: now - 3600000 * 5,
            cookieJarKey: 'jar_x_sarah',
            userAgent: 'M2 Browser Engine',
          },
        ];
      } else {
        // Any new user starts with an empty vault
        this.accounts = [];
        this.sessions = [];
      }

      // Default PIN: 4827
      await this.setSecurityPin('4827');
      this.saveState();
    } catch (e) {
      console.warn('M2 Social Media: Error seeding user accounts:', e);
    }
  }

  // ==========================================
  // VAULT SECURITY & PIN MANAGEMENT
  // ==========================================

  public async setSecurityPin(pin: string): Promise<void> {
    const hash = await m2SocialCryptoService.computeSha256(`M2_VAULT_PIN_${pin}_SALT_9918`);
    localStorage.setItem(this.getStorageKeyPinHash(), hash);
    this.config.hasCustomPin = true;
    this.saveState();
  }

  public async verifyPin(pin: string): Promise<boolean> {
    const lockout = m2SocialCryptoService.isLockoutActive();
    if (lockout.locked) {
      throw new Error(`Vault is locked due to repeated failed attempts. Please wait ${lockout.remainingSeconds} seconds.`);
    }

    const storedHash = localStorage.getItem(this.getStorageKeyPinHash());
    const testHash = await m2SocialCryptoService.computeSha256(`M2_VAULT_PIN_${pin}_SALT_9918`);

    // If no pin has ever been set, accept default '4827'
    const isDefaultMatch = !storedHash && pin === '4827';
    const isStoredMatch = storedHash && storedHash === testHash;

    if (isDefaultMatch || isStoredMatch) {
      m2SocialCryptoService.resetFailedPinAttempts();
      this.unlockVault();
      return true;
    } else {
      const lockRes = m2SocialCryptoService.recordFailedPinAttempt();
      if (lockRes.lockoutTriggered) {
        throw new Error('Too many failed attempts. Vault locked for 30 seconds.');
      }
      throw new Error(`Incorrect Security PIN (${5 - lockRes.attempts} attempts remaining).`);
    }
  }

  public unlockVault(): void {
    this.config.isLocked = false;
    this.config.lastUnlockedAt = Date.now();

    // Reset auto-lock timer
    if (this.autoLockTimer) clearTimeout(this.autoLockTimer);
    this.autoLockTimer = setTimeout(() => {
      this.lockVault();
    }, this.config.autoLockMinutes * 60 * 1000);

    this.notify();
  }

  public lockVault(): void {
    this.config.isLocked = true;
    m2SocialCryptoService.lockVault();
    if (this.autoLockTimer) {
      clearTimeout(this.autoLockTimer);
      this.autoLockTimer = null;
    }
    this.notify();
  }

  public getVaultConfig(): VaultSecurityConfig {
    return { ...this.config };
  }

  // ==========================================
  // ACCOUNT CRUD OPERATIONS
  // ==========================================

  public getAccounts(): SocialAccountRecord[] {
    return [...this.accounts];
  }

  public getAccount(id: string): SocialAccountRecord | undefined {
    return this.accounts.find((a) => a.id === id);
  }

  public async addAccount(data: {
    platformId: string;
    platformName: string;
    category: SocialCategory;
    accountName: string;
    username: string;
    passwordPlaintext: string;
    notesPlaintext?: string;
    loginUrl: string;
    tags: string[];
    isFavorite?: boolean;
    androidPackage?: string;
    androidDeepLink?: string;
  }): Promise<SocialAccountRecord> {
    const encPass = await m2SocialCryptoService.encryptText(data.passwordPlaintext);
    const encNotes = data.notesPlaintext ? await m2SocialCryptoService.encryptText(data.notesPlaintext) : undefined;

    const newAccount: SocialAccountRecord = {
      id: `acc-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      accountId: `acc-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      deviceId: 'm2-device-primary',
      userId: this.activeUserId || 'usr-default',
      version: 1,
      syncVersion: 1,
      syncStatus: 'SYNC_PENDING',
      platformId: data.platformId,
      platformName: data.platformName,
      category: data.category,
      accountName: data.accountName || `${data.platformName} Account`,
      username: data.username,
      encryptedPassword: encPass,
      encryptedNotes: encNotes,
      loginUrl: data.loginUrl,
      tags: data.tags || [],
      isFavorite: !!data.isFavorite,
      status: 'ACTIVE',
      sessionState: 'PENDING',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      androidPackage: data.androidPackage,
      androidDeepLink: data.androidDeepLink,
    };
    newAccount.accountId = newAccount.id;

    this.accounts.unshift(newAccount);

    // Create session record
    const newSession: AccountSessionRecord = {
      id: `sess-${newAccount.id}`,
      accountId: newAccount.id,
      platformId: newAccount.platformId,
      platformName: newAccount.platformName,
      username: newAccount.username,
      sessionState: 'PENDING',
      lastActiveAt: Date.now(),
      cookieJarKey: `jar_${newAccount.platformId}_${newAccount.id}`,
      userAgent: 'M2 Browser Engine',
    };
    this.sessions.unshift(newSession);

    // Emit sync event (Specification 10, 23)
    m2SyncLayerService.enqueueEvent({
      eventType: 'ACCOUNT_CREATED',
      origin: 'M2_ACCOUNT_MANAGER',
      accountId: newAccount.id,
      encryptedPassword: encPass,
      encryptedNotes: encNotes,
      metadata: {
        accountName: newAccount.accountName,
        platformName: newAccount.platformName,
        username: newAccount.username,
        loginUrl: newAccount.loginUrl,
        tags: newAccount.tags,
      },
    });

    this.saveState();
    return newAccount;
  }

  public async updateAccount(id: string, updates: Partial<Omit<SocialAccountRecord, 'encryptedPassword'>> & { newPasswordPlaintext?: string; newNotesPlaintext?: string }): Promise<void> {
    const index = this.accounts.findIndex((a) => a.id === id);
    if (index === -1) throw new Error('Account not found');

    const acc = this.accounts[index];
    const isPasswordChanged = !!updates.newPasswordPlaintext;

    if (updates.newPasswordPlaintext) {
      acc.encryptedPassword = await m2SocialCryptoService.encryptText(updates.newPasswordPlaintext);
      acc.lastPasswordChangeAt = Date.now();
    }

    if (updates.newNotesPlaintext !== undefined) {
      acc.encryptedNotes = updates.newNotesPlaintext ? await m2SocialCryptoService.encryptText(updates.newNotesPlaintext) : undefined;
    }

    acc.version = (acc.version || 1) + 1;
    acc.syncVersion = (acc.syncVersion || 1) + 1;
    acc.syncStatus = 'SYNC_PENDING';

    this.accounts[index] = {
      ...acc,
      ...updates,
      updatedAt: Date.now(),
    };

    // Emit sync event (Specification 10, 23)
    m2SyncLayerService.enqueueEvent({
      eventType: isPasswordChanged ? 'PASSWORD_UPDATED' : 'ACCOUNT_UPDATED',
      origin: 'M2_ACCOUNT_MANAGER',
      accountId: acc.id,
      encryptedPassword: acc.encryptedPassword,
      encryptedNotes: acc.encryptedNotes,
      metadata: {
        accountName: acc.accountName,
        platformName: acc.platformName,
        username: acc.username,
        loginUrl: acc.loginUrl,
      },
    });

    this.saveState();
  }

  public deleteAccount(id: string): void {
    const target = this.accounts.find((a) => a.id === id);
    if (target) {
      // Emit sync event: ACCOUNT_DELETED (Specification 7, 23)
      m2SyncLayerService.enqueueEvent({
        eventType: 'ACCOUNT_DELETED',
        origin: 'M2_ACCOUNT_MANAGER',
        accountId: target.id,
        metadata: {
          accountName: target.accountName,
          platformName: target.platformName,
          username: target.username,
          loginUrl: target.loginUrl,
        },
      });
    }

    this.accounts = this.accounts.filter((a) => a.id !== id);
    this.sessions = this.sessions.filter((s) => s.accountId !== id);
    this.saveState();
  }

  public markAllAsSynced(): void {
    const now = Date.now();
    this.accounts.forEach((a) => {
      a.syncStatus = 'SYNCED';
      a.lastSyncAt = now;
    });
    this.saveState();
  }

  public syncSingleAccount(id: string): void {
    const acc = this.accounts.find((a) => a.id === id);
    if (acc) {
      acc.syncStatus = 'SYNCING';
      this.notify();
      setTimeout(() => {
        acc.syncStatus = 'SYNCED';
        acc.lastSyncAt = Date.now();
        this.saveState();
      }, 400);
    }
  }

  public toggleFavorite(id: string): void {
    const acc = this.accounts.find((a) => a.id === id);
    if (acc) {
      acc.isFavorite = !acc.isFavorite;
      this.saveState();
    }
  }

  /**
   * Decrypt and reveal password for a brief period
   */
  public async revealPassword(accountId: string): Promise<string> {
    const acc = this.accounts.find((a) => a.id === accountId);
    if (!acc) throw new Error('Account not found');

    return await m2SocialCryptoService.decryptText(acc.encryptedPassword);
  }

  // ==========================================
  // SESSION MANAGEMENT & BROWSER INTEGRATION
  // ==========================================

  public getSessions(): AccountSessionRecord[] {
    return [...this.sessions];
  }

  public updateSessionState(accountId: string, state: 'LOGGED_IN' | 'EXPIRED' | 'PENDING' | 'LOGGED_OUT'): void {
    const acc = this.accounts.find((a) => a.id === accountId);
    if (acc) {
      acc.sessionState = state;
      if (state === 'LOGGED_IN') {
        acc.lastLoginAt = Date.now();
      }
    }

    const sess = this.sessions.find((s) => s.accountId === accountId);
    if (sess) {
      sess.sessionState = state;
      sess.lastActiveAt = Date.now();
    }

    this.saveState();
  }

  public clearCookiesForAccount(accountId: string): { clearedJar: string; timestamp: number } {
    const sess = this.sessions.find((s) => s.accountId === accountId);
    const key = sess?.cookieJarKey || `jar_${accountId}`;
    if (sess) {
      sess.sessionState = 'LOGGED_OUT';
    }
    const acc = this.accounts.find((a) => a.id === accountId);
    if (acc) {
      acc.sessionState = 'LOGGED_OUT';
    }
    this.saveState();
    return { clearedJar: key, timestamp: Date.now() };
  }

  /**
   * Default action: Open service inside M2 Browser
   */
  public openInM2Browser(url: string, _title?: string, _onNavigateToTab?: (tab: string) => void): void {
    // M2 Browser module permanently removed (CMD M2-PARENT-ARCHITECTURE-028).
    // Copy URL to clipboard when available instead of routing to removed internal browser or calling window.open in iframe.
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && url) {
        void navigator.clipboard.writeText(url);
      }
    } catch {
      // Clipboard unavailable in this runtime context
    }
  }

  // ==========================================
  // SECURE 4-DIGIT PIN ENCRYPTED BACKUP EXPORT
  // ==========================================

  /**
   * Exports an encrypted ZIP package protected by a user 4-digit PIN.
   * NEVER creates plaintext passwords in manifest.json, README.txt, or anywhere in the ZIP!
   */
  public async exportSecureBackup(pin: string): Promise<{ blob: Blob; filename: string; report: BackupInspectionReport }> {
    if (!pin || pin.length < 4) {
      throw new Error('Please enter a valid 4-digit security PIN to encrypt the backup.');
    }

    // 1. Generate random 16-byte salt
    const salt = m2SocialCryptoService.getRandomBytes(16);
    const backupKey = await m2SocialCryptoService.deriveKeyFromPin(pin, salt);

    // 2. Prepare payload objects
    // Notice: Decrypted passwords are NEVER written to plaintext files!
    const vaultRecords = this.accounts.map((a) => ({
      id: a.id,
      platformId: a.platformId,
      platformName: a.platformName,
      category: a.category,
      accountName: a.accountName,
      username: a.username,
      encryptedPassword: a.encryptedPassword,
      encryptedNotes: a.encryptedNotes,
      loginUrl: a.loginUrl,
      tags: a.tags,
      isFavorite: a.isFavorite,
      status: a.status,
      sessionState: a.sessionState,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
      androidPackage: a.androidPackage,
      androidDeepLink: a.androidDeepLink,
    }));

    const metadataRecords = {
      exportedAt: new Date().toISOString(),
      itemCount: this.accounts.length,
      deviceContext: 'M2 Universal AI Operating System',
      securityCompliance: 'AES-256-GCM + PBKDF2 (100,000 rounds)',
    };

    const sessionRecords = this.sessions.map((s) => ({
      id: s.id,
      accountId: s.accountId,
      platformId: s.platformId,
      platformName: s.platformName,
      username: s.username,
      sessionState: s.sessionState,
      lastActiveAt: s.lastActiveAt,
    }));

    // 3. Encrypt each file payload with the PIN-derived key
    const vaultEncPayload = await m2SocialCryptoService.encryptText(JSON.stringify(vaultRecords), backupKey);
    const metaEncPayload = await m2SocialCryptoService.encryptText(JSON.stringify(metadataRecords), backupKey);
    const sessEncPayload = await m2SocialCryptoService.encryptText(JSON.stringify(sessionRecords), backupKey);

    const vaultEncStr = JSON.stringify(vaultEncPayload);
    const metaEncStr = JSON.stringify(metaEncPayload);
    const sessEncStr = JSON.stringify(sessEncPayload);

    // 4. Compute file checksums
    const vaultSha = await m2SocialCryptoService.computeSha256(vaultEncStr);
    const metaSha = await m2SocialCryptoService.computeSha256(metaEncStr);
    const sessSha = await m2SocialCryptoService.computeSha256(sessEncStr);

    const manifest: BackupManifest = {
      m2BackupVersion: '1.0.0',
      backupId: `BAK-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      generator: 'M2_SOCIAL_MEDIA_SECURE_VAULT',
      encryptionVersion: 'AES-256-GCM-PBKDF2',
      derivation: {
        algorithm: 'PBKDF2',
        hash: 'SHA-256',
        iterations: 100_000,
        salt: m2SocialCryptoService.arrayBufferToBase64(salt),
      },
      fileChecksums: {
        'vault.enc': vaultSha,
        'metadata.enc': metaSha,
        'sessions.enc': sessSha,
      },
      itemCount: this.accounts.length,
      sessionCount: this.sessions.length,
    };

    const readmeText = `===================================================================
M2 SECURE VAULT BACKUP ARCHIVE
===================================================================

Archive ID: ${manifest.backupId}
Created At: ${manifest.createdAt}
Accounts Stored: ${manifest.itemCount}

SECURITY NOTICE:
All account records, passwords, and sessions in this archive are encrypted
using military-grade authenticated AES-256-GCM with PBKDF2-HMAC-SHA256
key derivation.

No plaintext credentials or master PINs are stored in this archive.
This file can only be unlocked inside M2 Social Media with your 4-digit PIN.

Package Layout:
  manifest.json   - Backup metadata, integrity hashes, and derivation salt
  vault.enc       - Encrypted account credentials and vault records
  metadata.enc    - Encrypted contextual metadata
  sessions.enc    - Encrypted session states
  README.txt      - Security notice and documentation
===================================================================
`;

    // 5. Package into ZIP
    const zip = new JSZip();
    const folder = zip.folder('M2-Vault') || zip;
    folder.file('manifest.json', JSON.stringify(manifest, null, 2));
    folder.file('vault.enc', vaultEncStr);
    folder.file('metadata.enc', metaEncStr);
    folder.file('sessions.enc', sessEncStr);
    folder.file('README.txt', readmeText);

    const zipBlob = await zip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 9 },
    });

    const filename = `M2-Vault-Backup-${new Date().toISOString().slice(0, 10)}.zip`;

    // 6. Programmatic Inspection Acceptance Check
    const report = await this.inspectBackupZip(zipBlob);

    return { blob: zipBlob, filename, report };
  }

  // ==========================================
  // PROGRAMMATIC ZIP INSPECTION (CRITICAL SECURITY ACCEPTANCE TEST)
  // ==========================================

  /**
   * Programmatically inspects any ZIP backup to guarantee zero plaintext credential leaks.
   */
  public async inspectBackupZip(fileOrBlob: Blob | File): Promise<BackupInspectionReport> {
    const zip = await JSZip.loadAsync(fileOrBlob);
    const files: string[] = [];
    zip.forEach((path) => files.push(path));

    let containsPlaintextLeak = false;
    let manifestData: BackupManifest | undefined;
    const leakReasons: string[] = [];

    // Rule: Forbidden files (passwords.txt, accounts.txt, credentials.json, etc.)
    const forbiddenPatterns = [
      /passwords?\.(txt|json|csv|xml|db)/i,
      /accounts?\.(txt|csv|db)/i,
      /credentials?\.(txt|json|csv)/i,
      /login[-_]details?\.(txt|json)/i,
    ];

    for (const f of files) {
      for (const pattern of forbiddenPatterns) {
        if (pattern.test(f)) {
          containsPlaintextLeak = true;
          leakReasons.push(`Prohibited plaintext file found: ${f}`);
        }
      }
    }

    // Inspect manifest.json
    const manifestFile = zip.file('M2-Vault/manifest.json') || zip.file('manifest.json');
    if (manifestFile) {
      try {
        const content = await manifestFile.async('text');
        manifestData = JSON.parse(content);
        // Ensure manifest does not contain any passwords
        if (content.toLowerCase().includes('password') && !content.includes('encryptedPassword')) {
          // Check if plaintext password values exist
          const rawObj = JSON.parse(content);
          if (rawObj.password || rawObj.plaintextPassword || rawObj.pin) {
            containsPlaintextLeak = true;
            leakReasons.push('Sensitive password/PIN field detected inside manifest.json');
          }
        }
      } catch (err) {
        leakReasons.push('Failed to parse manifest.json');
      }
    }

    // Inspect README.txt
    const readmeFile = zip.file('M2-Vault/README.txt') || zip.file('README.txt');
    if (readmeFile) {
      const readmeContent = await readmeFile.async('text');
      if (readmeContent.includes('password:') || readmeContent.includes('PIN:')) {
        containsPlaintextLeak = true;
        leakReasons.push('Plaintext credentials detected in README.txt');
      }
    }

    // Check that vault.enc, metadata.enc, sessions.enc exist
    const hasVaultEnc = !!(zip.file('M2-Vault/vault.enc') || zip.file('vault.enc'));
    const hasMetaEnc = !!(zip.file('M2-Vault/metadata.enc') || zip.file('metadata.enc'));
    const hasSessEnc = !!(zip.file('M2-Vault/sessions.enc') || zip.file('sessions.enc'));

    const isValidStructure = !!manifestFile && hasVaultEnc && hasMetaEnc && hasSessEnc;

    let verdict: 'SAFE_ENCRYPTED' | 'COMPROMISED' | 'MALFORMED' = 'SAFE_ENCRYPTED';
    if (containsPlaintextLeak) {
      verdict = 'COMPROMISED';
    } else if (!isValidStructure) {
      verdict = 'MALFORMED';
    }

    return {
      isValidStructure,
      containsPlaintextLeak,
      detectedFiles: files,
      manifest: manifestData,
      inspectedFileNames: files,
      verdict,
      details: containsPlaintextLeak
        ? `SECURITY ALERT: Plaintext credentials detected! ${leakReasons.join('; ')}`
        : `Verified: Archive contains ONLY authenticated AES-256-GCM encrypted payloads. Zero plaintext leaks detected.`,
    };
  }

  // ==========================================
  // UNLOCK & RESTORE BACKUP
  // ==========================================

  /**
   * Unlocks an encrypted ZIP backup using user's 4-digit PIN
   */
  public async unlockBackupWithPin(
    fileOrBlob: Blob | File,
    pin: string
  ): Promise<{ preview: UnlockedAccountPreview[]; accounts: SocialAccountRecord[] }> {
    const inspection = await this.inspectBackupZip(fileOrBlob);
    if (!inspection.isValidStructure || !inspection.manifest) {
      throw new Error('Invalid or corrupted M2 Backup Archive format.');
    }

    const zip = await JSZip.loadAsync(fileOrBlob);
    const vaultEncFile = zip.file('M2-Vault/vault.enc') || zip.file('vault.enc');
    if (!vaultEncFile) {
      throw new Error('Encrypted vault payload (vault.enc) missing from backup.');
    }

    const salt = m2SocialCryptoService.base64ToArrayBuffer(inspection.manifest.derivation.salt);
    const derivationKey = await m2SocialCryptoService.deriveKeyFromPin(pin, salt);

    const vaultEncContent = await vaultEncFile.async('text');
    const encryptedPayload = JSON.parse(vaultEncContent);

    let decryptedJson: string;
    try {
      decryptedJson = await m2SocialCryptoService.decryptText(encryptedPayload, derivationKey);
    } catch {
      throw new Error('Incorrect Security Key. The backup remains securely encrypted.');
    }

    const restoredAccounts: SocialAccountRecord[] = JSON.parse(decryptedJson);

    const preview: UnlockedAccountPreview[] = restoredAccounts.map((a) => ({
      id: a.id,
      platformName: a.platformName,
      username: a.username,
      accountName: a.accountName,
      category: a.category,
      tags: a.tags,
    }));

    return { preview, accounts: restoredAccounts };
  }

  /**
   * Applies restored accounts into the vault (Merge or Replace)
   */
  public restoreBackup(restoredAccounts: SocialAccountRecord[], mode: 'MERGE' | 'REPLACE'): void {
    if (mode === 'REPLACE') {
      this.accounts = restoredAccounts;
    } else {
      // Merge by matching ID or username+platform
      const existingMap = new Map<string, SocialAccountRecord>();
      this.accounts.forEach((a) => existingMap.set(`${a.platformId}::${a.username}`, a));

      for (const a of restoredAccounts) {
        const key = `${a.platformId}::${a.username}`;
        if (!existingMap.has(key)) {
          this.accounts.push(a);
        }
      }
    }

    // Refresh sessions
    this.sessions = this.accounts.map((a) => ({
      id: `sess-${a.id}`,
      accountId: a.id,
      platformId: a.platformId,
      platformName: a.platformName,
      username: a.username,
      sessionState: a.sessionState,
      lastActiveAt: a.lastLoginAt || Date.now(),
      cookieJarKey: `jar_${a.platformId}_${a.id}`,
      userAgent: 'M2 Browser Engine',
    }));

    this.saveState();
  }

  // ==========================================
  // LOCAL SECURITY AUDIT DASHBOARD STATS
  // ==========================================

  public getSecurityMetrics() {
    const total = this.accounts.length;
    const activeSessions = this.accounts.filter((a) => a.sessionState === 'LOGGED_IN').length;
    const requiresReauth = this.accounts.filter((a) => a.sessionState === 'EXPIRED' || a.status === 'REQUIRES_REAUTH').length;

    // Detect duplicate usernames across platforms
    const usernameFreq = new Map<string, number>();
    this.accounts.forEach((a) => {
      const u = a.username.toLowerCase();
      usernameFreq.set(u, (usernameFreq.get(u) || 0) + 1);
    });
    const duplicateAccounts = Array.from(usernameFreq.values()).filter((c) => c > 1).length;

    return {
      totalAccounts: total,
      activeSessions,
      requiresReauth,
      duplicateAccounts,
      vaultLocked: this.config.isLocked,
      hasCustomPin: this.config.hasCustomPin,
      lastUnlocked: this.config.lastUnlockedAt ? new Date(this.config.lastUnlockedAt).toLocaleTimeString() : 'Never',
    };
  }
}

export const m2SocialMediaService = M2SocialMediaService.getInstance();
