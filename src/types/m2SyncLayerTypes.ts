// src/types/m2SyncLayerTypes.ts
// Authoritative Type Definitions for M2 Centralized Sync Layer V1.0.0
// Synchronization bridge between M2 Browser, M2 Account Manager, M2 Social Media, M2 Vault & M2 System

import { EncryptedPayload } from './m2SocialMediaTypes';

export type SyncStatus = 'SYNCED' | 'SYNCING' | 'LOCAL_ONLY' | 'SYNC_PENDING' | 'SYNC_FAILED';

export type SyncOrigin =
  | 'M2_BROWSER'
  | 'M2_ACCOUNT_MANAGER'
  | 'M2_SOCIAL_MEDIA'
  | 'M2_VAULT'
  | 'M2_SYSTEM'
  | 'M2_CLOUD';

export type SyncEventType =
  | 'ACCOUNT_CREATED'
  | 'ACCOUNT_UPDATED'
  | 'ACCOUNT_DELETED'
  | 'PASSWORD_CREATED'
  | 'PASSWORD_UPDATED'
  | 'USERNAME_UPDATED'
  | 'URL_UPDATED'
  | 'SESSION_CREATED'
  | 'SESSION_UPDATED'
  | 'SESSION_DELETED'
  | 'LOGIN_SUCCESS'
  | 'LOGIN_SAVED'
  | 'LOGOUT'
  | 'VAULT_LOCKED'
  | 'VAULT_UNLOCKED'
  | 'BACKUP_CREATED'
  | 'BACKUP_RESTORED';

export type SyncMode = 'ON' | 'OFF' | 'WIFI_ONLY' | 'MANUAL_ONLY';

export interface SyncSettings {
  syncBrowserToAccountManager: boolean;
  syncAccountManagerToSystem: boolean;
  cloudSync: boolean;
  automaticLocalSync: boolean;
  syncMode: SyncMode;
  syncOverMobileData: boolean;
  askBeforeResolvingConflicts: boolean;
  autoSyncIntervalSeconds: number;
  lastSyncedAt: number | null;
}

export interface SyncEvent {
  eventId: string;
  eventType: SyncEventType;
  timestamp: number;
  origin: SyncOrigin;
  version: number;
  accountId: string;
  deviceId: string;
  userId: string;
  // Sensitive data is strictly stored as encrypted payload or omitted
  encryptedPassword?: EncryptedPayload;
  encryptedNotes?: EncryptedPayload;
  metadata?: {
    accountName?: string;
    platformName?: string;
    platformId?: string;
    username?: string;
    loginUrl?: string;
    tags?: string[];
    category?: string;
    browserProfileId?: string;
    details?: string;
  };
  syncStatus: SyncStatus;
}

export interface SyncQueueItem {
  queueId: string;
  event: SyncEvent;
  retryCount: number;
  addedAt: number;
  status: 'PENDING' | 'IN_FLIGHT' | 'COMPLETED' | 'FAILED';
  error?: string;
}

export interface SyncConflict {
  conflictId: string;
  accountId: string;
  accountName: string;
  platformName: string;
  username: string;
  loginUrl: string;
  detectedAt: number;
  status: 'PENDING' | 'RESOLVED';
  resolution?: 'KEEP_BROWSER' | 'KEEP_SYSTEM' | 'MERGE';
  browserVersion: {
    version: number;
    updatedAt: number;
    origin: string;
    username: string;
    accountName: string;
    loginUrl: string;
    hasEncryptedPassword: boolean;
  };
  systemVersion: {
    version: number;
    updatedAt: number;
    origin: string;
    username: string;
    accountName: string;
    loginUrl: string;
    hasEncryptedPassword: boolean;
  };
}

export interface SyncTransactionReport {
  transactionId: string;
  startedAt: number;
  completedAt: number;
  status: 'SUCCESS' | 'FAILED' | 'PARTIAL';
  eventsProcessed: number;
  syncedAccountsCount: number;
  conflictsDetected: number;
  destinations: string[];
  error?: string;
}

export interface M2SyncLayerState {
  globalStatus: SyncStatus;
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncAt: number | null;
  lastSyncReport: SyncTransactionReport | null;
  pendingQueueCount: number;
  activeConflictsCount: number;
  settings: SyncSettings;
}
