// packages/m2-universal-child-tracking/types/index.ts
// M2 Universal Child Tracking Connector (M2-UCTC v1.0.0) — Canonical SDK Interfaces

export type M2UctcEnvironmentKind =
  | 'PRODUCTION'
  | 'TEMPORARY_DEVELOPMENT'
  | 'PREVIEW_ENVIRONMENT'
  | 'SESSION_SPECIFIC'
  | 'INVALID';

export type M2UctcEnvironmentLabel = 'PRODUCTION API' | 'DEVELOPMENT API' | 'INVALID ENDPOINT';

export type M2UctcConnectionPhaseStatus =
  | 'NOT CONFIGURED'
  | 'CONFIGURED'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'AUTHORIZATION REQUIRED'
  | 'INVALID CONFIGURATION'
  | 'CONNECTION FAILED';

export type M2UctcAuthorizationStatus =
  | 'AUTHORIZED'
  | 'AUTHORIZATION_REQUIRED'
  | 'UNAUTHORIZED'
  | 'REVOKED';

export type M2UctcTrackingPermissionStatus = 'GRANTED' | 'NOT_GRANTED';

export type M2UctcOsLocationPermission = 'granted' | 'denied' | 'prompt' | 'unavailable';

export type M2UctcChildPlatform =
  | 'Android'
  | 'iOS'
  | 'Web'
  | 'PWA'
  | 'Windows'
  | 'Linux'
  | 'macOS'
  | 'Multi-Target';

export interface M2UctcEndpointRegistry {
  health: string;
  validateConnection: string;
  register: string;
  authenticate: string;
  tokenRefresh: string;
  guardianAuthorize: string;
  deviceEnroll: string;
  permissions: string;
  locationIngest: string;
  deviceStatus: string;
  revoke: string;
}

export interface M2UctcContract {
  contractVersion: string;
  apiIdentifier: string;
  apiVersion: string;
  baseUrl: string;
  connectorId: string;
  appRegistrationId: string;
  environmentLabel: M2UctcEnvironmentLabel;
  environmentKind: M2UctcEnvironmentKind;
  authScheme: 'BEARER_SHORT_LIVED_TOKEN';
  tokenTtlSeconds: number;
  tlsRequired: boolean;
  endpoints: M2UctcEndpointRegistry;
  authorizationStatus?: M2UctcAuthorizationStatus;
  trackingPermissionStatus?: M2UctcTrackingPermissionStatus;
}

export interface M2UctcStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type M2UctcFetchFn = (input: string, init?: RequestInit) => Promise<Response>;

export interface M2UctcInitOptions {
  childAppId: string;
  appName: string;
  packageIdentity: string;
  appVersion?: string;
  platform?: M2UctcChildPlatform;
  familyScopeId?: string;
  apiBaseUrl?: string;
  apiIdentifier?: string;
  apiVersion?: string;
  requireHttpsTls?: boolean;
  storageAdapter?: M2UctcStorageAdapter;
  fetchFn?: M2UctcFetchFn;
  allowReinitialize?: boolean;
}

export interface M2UctcInstallManifestReceipt {
  installed: boolean;
  packageId: 'm2-uctc';
  connectorVersion: string;
  contractVersion: string;
  childAppId: string;
  appName: string;
  packageIdentity: string;
  installedAt: string;
  duplicateBlocked: boolean;
}

export interface M2UctcEndpointValidation {
  valid: boolean;
  normalizedUrl: string;
  tlsVerified: boolean;
  isJsonAsUrl: boolean;
  reasonCode?:
    | 'EMPTY_URL'
    | 'JSON_IN_URL_FIELD'
    | 'MALFORMED_URL'
    | 'UNSUPPORTED_PROTOCOL'
    | 'TLS_REQUIRED'
    | 'MISSING_HOST';
  reason?: string;
  environmentLabel: M2UctcEnvironmentLabel;
  environmentKind: M2UctcEnvironmentKind;
  warning: string | null;
}

export interface M2UctcValidationResult {
  success: boolean;
  connectionStatus: M2UctcConnectionPhaseStatus;
  httpStatus: number;
  endpoint: string;
  apiIdentifier: string;
  apiVersion: string;
  contractVersion: string;
  appRegistrationId: string | null;
  environmentLabel: M2UctcEnvironmentLabel;
  environmentKind: M2UctcEnvironmentKind;
  tlsVerified: boolean;
  endpointReachable: boolean;
  apiIdentifierCompatible: boolean;
  apiVersionCompatible: boolean;
  childAppRegistered: boolean;
  authenticated: boolean;
  authorizationStatus: M2UctcAuthorizationStatus;
  trackingPermissionStatus: M2UctcTrackingPermissionStatus;
  trackingActive: boolean;
  serverHealth: string;
  latencyMs: number;
  reasonCode?: string;
  message: string;
  validatedAt: string;
}

export interface M2UctcRegisterInput {
  appName?: string;
  appVersion?: string;
  packageIdentity?: string;
  platform?: M2UctcChildPlatform;
  familyScopeId?: string;
  appUrl?: string;
  description?: string;
}

export interface M2UctcRegisterResult {
  success: boolean;
  appRegistrationId?: string;
  familyScopeId?: string;
  status?: string;
  error?: string;
}

export interface M2UctcPermissionRequest {
  guardianId?: string;
  guardianFullName?: string;
  guardianEmail?: string;
  mfaVerified?: boolean;
  guardianConsentGranted: boolean;
  osLocationPermission: M2UctcOsLocationPermission;
  foregroundGps?: boolean;
  backgroundLocation?: boolean;
  childId?: string;
  childDisplayName?: string;
  deviceName?: string;
  osVersion?: string;
  expiresInHours?: number;
}

export interface M2UctcPermissionResult {
  success: boolean;
  authorizationStatus: M2UctcAuthorizationStatus;
  trackingPermissionStatus: M2UctcTrackingPermissionStatus;
  guardianId?: string;
  deviceId?: string;
  foregroundGps: boolean;
  backgroundLocation: boolean;
  osLocationPermission: M2UctcOsLocationPermission;
  error?: string;
}

export interface M2UctcLocationInput {
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
  city?: string;
  country?: string;
  captureMode?: 'FOREGROUND_GPS' | 'BACKGROUND_GPS';
  batteryPct?: number;
  recordedAt?: string;
}

export interface M2UctcSyncResult {
  success: boolean;
  syncedCount: number;
  queuedCount: number;
  droppedCount?: number;
  locationId?: string;
  reasonCode?: string;
  error?: string;
}

export interface M2UctcState {
  initialized: boolean;
  connectorVersion: string;
  contractVersion: string;
  childAppId: string;
  appName: string;
  appVersion: string;
  packageIdentity: string;
  platform: M2UctcChildPlatform;
  familyScopeId: string;
  appRegistrationId: string | null;
  apiBaseUrl: string;
  apiIdentifier: string;
  apiVersion: string;
  environmentLabel: M2UctcEnvironmentLabel;
  environmentKind: M2UctcEnvironmentKind;
  connectionStatus: M2UctcConnectionPhaseStatus;
  authorizationStatus: M2UctcAuthorizationStatus;
  trackingPermissionStatus: M2UctcTrackingPermissionStatus;
  osLocationPermission: M2UctcOsLocationPermission;
  guardianConsentGranted: boolean;
  trackingActive: boolean;
  connected: boolean;
  guardianId: string | null;
  childId: string | null;
  deviceId: string | null;
  offlineQueueLength: number;
  lastValidatedAt: string | null;
  lastSyncedAt: string | null;
  lastError: string | null;
}

export interface M2UctcOperationResult<T = M2UctcState> {
  success: boolean;
  statusCode?: number;
  reasonCode?: string;
  error?: string;
  state: M2UctcState;
  data?: T;
}
