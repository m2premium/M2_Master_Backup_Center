// src/types/m2UniversalChildTrackingTypes.ts
// M2-CMD-CHILD-TRACKING-001 & M2-CMD-FATHER-TRACKING-002 (v2.0.0)
// Universal Parent/Father Tracking Authority & Child Tracking Infrastructure Types

export type ChildTrackingOperationalStatus = 'OPERATIONAL' | 'DEGRADED' | 'MAINTENANCE' | 'LOCKED';

export type ApiHealthStatus = 'HEALTHY' | 'DEGRADED' | 'LOCKED';

export type ChildAppClassification = 'CHILD_APP' | 'STANDARD_APP';

export type RegisteredChildAppStatus =
  | 'PENDING_VERIFICATION'
  | 'VERIFIED'
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'REVOKED';

export type ChildAppConnectionStatus =
  | 'CONNECTED'
  | 'DISCONNECTED'
  | 'PENDING'
  | 'SUSPENDED'
  | 'REVOKED';

export type ChildAppAuthStatus =
  | 'AUTHENTICATED'
  | 'UNVERIFIED'
  | 'EXPIRED'
  | 'REVOKED';

export type EnrollmentStepNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type EnrollmentStatus =
  | 'STEP_1_REQUESTED'
  | 'STEP_2_IDENTITY_VERIFIED'
  | 'STEP_3_GUARDIAN_AUTHENTICATED'
  | 'STEP_4_ENROLLMENT_CREATED'
  | 'STEP_5_DEVICE_PAIRED'
  | 'STEP_6_PERMISSIONS_APPROVED'
  | 'STEP_7_ACTIVE'
  | 'REJECTED'
  | 'REVOKED';

export type OsLocationPermissionState = 'granted' | 'denied' | 'prompt' | 'unavailable';

export interface ChildTrackingApiConfig {
  defaultEndpoint: string;
  activeEndpoint: string;
  protocolVersion: string;
  operationalStatus: ChildTrackingOperationalStatus;
  requireHttpsTls: boolean;
  accessTokenTtlSeconds: number; // Short-lived access tokens (default 900s / 15m)
  refreshTokenTtlDays: number; // Rotatable refresh token window
  allowBackgroundLocationWhenPermitted: boolean;
  dataRetentionDays: number;
  maxHistoryPointsPerDevice: number;
  rateLimitPerMinute?: number;
  heartbeatIntervalMs?: number;
  offlineThresholdMs?: number;
  schemaVersion?: number;
  lastSynchronizationAt: string | null;
  updatedAt: string;
  updatedBy: string;
}

export type HeartbeatHealthStatus =
  | 'HEALTHY'
  | 'DEGRADED'
  | 'UNRESPONSIVE'
  | 'DISCONNECTED'
  | 'REVOKED'
  | 'UNKNOWN';

export type ChildAppMonitorConnectionState =
  | 'ONLINE'
  | 'OFFLINE'
  | 'CONNECTING'
  | 'DISCONNECTED'
  | 'CONNECTION FAILED'
  | 'AUTHORIZATION REQUIRED'
  | 'REVOKED';

export type LocationFreshnessState =
  | 'LIVE LOCATION'
  | 'LAST KNOWN LOCATION'
  | 'LOCATION UNAVAILABLE'
  | 'PERMISSION REVOKED';

export interface ChildAppHeartbeatRecord {
  lastHeartbeatAt: string | null;
  lastOnlineAt: string | null;
  lastHandshakeAt: string | null;
  lastSyncAt: string | null;
  measuredLatencyMs: number | null;
  heartbeatIntervalMs: number;
  offlineThresholdMs: number;
  consecutiveMissedHeartbeats: number;
  heartbeatHealth: HeartbeatHealthStatus;
  monitorState: ChildAppMonitorConnectionState;
}

export interface TrackingPermissionPolicy {
  foregroundGps: boolean;
  backgroundLocation: boolean; // Allowed ONLY when OS permission & parent approval are granted
  onlineStatusTelemetry: boolean;
  lastSeenTelemetry: boolean;
  geofenceAlerts: boolean;
  osLocationPermission: OsLocationPermissionState;
  approvedByGuardianId: string | null;
  approvedAt: string | null;
}

export interface ChildAppCredentialMetadata {
  credentialId: string;
  keyMask: string; // Masked credential identifier; raw master secrets are never stored/exposed
  accessTokenId: string;
  accessTokenHash: string;
  accessTokenExpiresAt: string;
  refreshTokenId: string;
  refreshTokenHash: string;
  refreshTokenExpiresAt: string;
  rotationCount: number;
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  issuedAt: string;
  lastRotatedAt: string;
  revokedAt?: string;
  revokedBy?: string;
}

export interface DeviceCredentialMetadata {
  credentialId: string;
  deviceId: string;
  keyMask: string;
  tokenHash: string;
  expiresAt: string;
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  issuedAt: string;
  lastRotatedAt: string;
  revokedAt?: string;
}

export interface RegisteredChildAppRecord {
  appRegistrationId: string; // Unique registration ID (e.g. M2-CA-001)
  appName: string;
  appVersion: string;
  packageIdentity: string;
  appUrl?: string;
  description?: string;
  platform: 'Android' | 'iOS' | 'Web' | 'PWA' | 'Windows' | 'Linux' | 'macOS' | 'Multi-Target';
  classification: ChildAppClassification;
  status: RegisteredChildAppStatus;
  connectionStatus: ChildAppConnectionStatus;
  authStatus: ChildAppAuthStatus;
  apiEndpoint: string;
  connectorId: 'm2UniversalChildTrackingConnector' | 'm2ChildTrackingConnector';
  trackingEnabled: boolean;
  identityVerified: boolean;
  identityChecksumSha256: string;
  familyScopeId: string;
  ownerGuardianId: string | null;
  credential: ChildAppCredentialMetadata;
  usageMetrics: {
    totalRequests: number;
    successfulSyncs: number;
    rejectedRequests: number;
    lastApiCallAt: string | null;
  };
  registeredAt: string;
  lastSyncedAt: string | null;
  heartbeat?: ChildAppHeartbeatRecord;
  sourceType?: 'CHILD_APP' | 'MANUAL_WORKSPACE';
  workspaceProjectId?: string;
  workspaceAppType?: string;
  workspaceEnvironment?: 'Dev' | 'Test' | 'Staging' | 'Prod';
  buildStatus?: 'READY' | 'RUNNING' | 'FAILED';
  isProtectedCore?: boolean;
  // Dual Registration Upgrade (v3) — optional backward-compatible metadata
  registrationSource?: AppRegistrationSource;
  registrationId?: string;
  installationRef?: string;
  trackingRecordId?: string;
  applicationRefNumber?: string;
  category?: string;
  owner?: string;
  organization?: string;
  productionUrl?: string | null;
  deploymentConfigPending?: boolean;
  trustedSourceVerified?: boolean;
  trustedSourceMethod?: 'CHALLENGE_HMAC' | 'ADMIN_SESSION' | 'LEGACY_MIGRATED';
  manifestSchemaVersion?: string;
  environment?: AppRegistrationEnvironment;
  globalComm?: AppGlobalCommunicationConfig;
  satelliteMetadata?: AppSatelliteMetadata;
  apiConnector?: AppApiConnectorRecord;
  registrationBatchId?: string | null;
  networkStatus?: string | null;
  modulesMetadata?: string[];
}

export type AppRegistrationSource = 'MANUAL' | 'JSON_IMPORT';

export type AppRegistrationEnvironment = 'development' | 'staging' | 'production';

export type GlobalCommunicationProtocol =
  | 'HTTPS_REST'
  | 'WSS_SECURE'
  | 'TLS1.3_ZTR'
  | 'GRPC_ENCRYPTED'
  | 'MQTT_TLS'
  | 'SATELLITE_BUS';

export interface AppGlobalCommunicationConfig {
  protocol: GlobalCommunicationProtocol;
  capabilities: string[];
  channelId: string;
  status: 'CONFIGURED' | 'ACTIVE' | 'DISCONNECTED' | 'REVOKED';
  configuredAt: string;
}

export interface AppSatelliteMetadata {
  status: 'CONFIGURED' | 'NOT_CONFIGURED';
  latitude: number | null;
  longitude: number | null;
  registeredAt: string | null;
  coordinateLabel: string;
}

export type ApiConnectorLifecycleStatus =
  | 'AWAITING_PAIRING'
  | 'ACTIVE'
  | 'PAIRED'
  | 'ROTATED'
  | 'REVOKED';

export interface AppApiConnectorRecord {
  connectorId: string;
  appRegistrationId: string;
  apiBaseEndpoint: string;
  tokenMask: string;
  oneTimeTokenHashSha256: string; // Stored strictly as hash; plaintext never persisted
  oneTimeTokenConsumed: boolean;
  oneTimeTokenIssuedAt: string;
  oneTimeTokenExpiresAt: string;
  pairedAt: string | null;
  pairedDeviceId: string | null;
  rotationCount: number;
  status: ApiConnectorLifecycleStatus;
  revokedAt?: string;
  revokedBy?: string;
  revocationReason?: string;
  lastRotatedAt: string;
}

export interface GeneratedApiConnectorProvisioning {
  appRegistrationId: string;
  apiBaseEndpoint: string;
  oneTimeAccessToken: string; // Returned ONLY once during initial provisioning or rotation
  tokenMask: string;
  tokenExpiresAt: string;
  connectorStatus: ApiConnectorLifecycleStatus;
  jsonConfig: string;
  javascriptSnippet: string;
  typescriptSnippet: string;
}

export interface AppRegistrationAuditRecord {
  id: string;
  timestamp: string;
  appRegistrationId: string | null;
  appName: string;
  packageIdentity: string;
  registrationSource: AppRegistrationSource;
  batchId: string | null;
  actor: string;
  status:
    | 'REGISTERED'
    | 'FAILED'
    | 'DUPLICATE_SKIPPED'
    | 'PAIRED'
    | 'TOKEN_ROTATED'
    | 'TOKEN_REVOKED'
    | 'UPDATED_RECOVERED';
  message: string;
  errors?: string[];
}

export interface BulkImportBatchSummary {
  batchId: string;
  timestamp: string;
  actor: string;
  source: AppRegistrationSource;
  fileName?: string;
  totalRecords: number;
  validRecords: number;
  invalidRecords: number;
  duplicateRecords: number;
  registeredRecords: number;
  failedRecords: number;
  results: Array<{
    index: number;
    appName: string;
    packageIdentity: string;
    appRegistrationId: string | null;
    status: 'REGISTERED' | 'DUPLICATE' | 'INVALID' | 'FAILED';
    errors: string[];
    warnings: string[];
  }>;
}

export interface GuardianConnectionRecord {
  guardianId: string;
  fullName: string;
  email: string;
  role: 'PARENT' | 'GUARDIAN' | 'OWNER_ADMIN';
  familyScopeId: string;
  mfaVerified: boolean;
  authenticated: boolean;
  authenticatedAt: string | null;
  consentGranted?: boolean;
  consentGrantedAt?: string | null;
  authorizationExpiresAt?: string | null;
  authorizedChildIds: string[];
  authorizedAppIds: string[];
  authorizedDeviceIds: string[];
  revokedChildIds?: string[];
  revokedDeviceIds?: string[];
}

export interface GpsLocationPoint {
  id: string;
  deviceId: string;
  childId: string;
  familyScopeId: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  altitudeMeters?: number;
  speedMps?: number;
  city?: string;
  country?: string;
  captureMode: 'FOREGROUND_GPS' | 'BACKGROUND_GPS';
  osPermissionState: OsLocationPermissionState;
  recordedAt: string;
  syncedAt: string;
  verifiedByTokenId: string;
}

export interface DeviceConnectionHealth {
  status: 'HEALTHY' | 'DEGRADED' | 'OFFLINE' | 'REVOKED';
  latencyMs: number;
  batteryPct: number;
  networkType: string;
  signalStrengthPct: number;
  consecutiveFailures: number;
  lastHealthCheckAt: string;
}

export interface RegisteredTrackingDevice {
  deviceId: string;
  enrollmentId: string;
  appRegistrationId: string;
  childId: string;
  childDisplayName: string;
  familyScopeId: string;
  guardianId: string;
  deviceName: string;
  deviceFingerprintHash: string;
  deviceCredential?: DeviceCredentialMetadata;
  platform: string;
  osVersion: string;
  onlineStatus: 'ONLINE' | 'OFFLINE' | 'STANDBY';
  lastSeenAt: string;
  lastSyncAt: string | null;
  trackingActive: boolean;
  permissions: TrackingPermissionPolicy;
  lastKnownLocation: GpsLocationPoint | null;
  locationHistory: GpsLocationPoint[];
  health: DeviceConnectionHealth;
  createdAt: string;
}

export interface EnrollmentStepTrace {
  step: EnrollmentStepNumber;
  label: string;
  completed: boolean;
  completedAt: string | null;
  actor: string;
  details: string;
}

export interface ChildAppEnrollmentRecord {
  enrollmentId: string;
  appRegistrationId: string;
  appName: string;
  packageIdentity: string;
  childId: string;
  childDisplayName: string;
  familyScopeId: string;
  guardianId: string | null;
  deviceId: string | null;
  deviceName: string | null;
  currentStep: EnrollmentStepNumber;
  status: EnrollmentStatus;
  steps: EnrollmentStepTrace[];
  createdAt: string;
  updatedAt: string;
  activatedAt: string | null;
}

export interface ChildTrackingApiActivityLog {
  id: string;
  timestamp: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'INTERNAL';
  endpoint: string;
  appRegistrationId?: string;
  deviceId?: string;
  guardianId?: string;
  actorRole: string;
  statusCode: number;
  outcome: 'SUCCESS' | 'REJECTED' | 'SECURITY_BLOCKED' | 'ERROR';
  summary: string;
}

export interface ChildTrackingSecurityAuditEntry {
  id: string;
  timestamp: string;
  eventType:
    | 'CONFIG_UPDATED'
    | 'APP_REGISTERED'
    | 'APP_UPDATED'
    | 'APP_APPROVED'
    | 'APP_SUSPENDED'
    | 'IDENTITY_VERIFIED'
    | 'GUARDIAN_AUTHENTICATED'
    | 'GUARDIAN_PERMISSION_REVOKED'
    | 'ENROLLMENT_CREATED'
    | 'DEVICE_PAIRED'
    | 'PERMISSIONS_APPROVED'
    | 'TRACKING_ACTIVATED'
    | 'TOKEN_REFRESHED'
    | 'CREDENTIAL_ROTATED'
    | 'CREDENTIAL_REVOKED'
    | 'RATE_LIMIT_TRIGGERED'
    | 'UNAUTHORIZED_ACCESS_REJECTED'
    | 'CROSS_CHILD_ACCESS_BLOCKED'
    | 'LOCATION_UPDATED'
    | 'RETENTION_PURGE'
    | 'HEARTBEAT_RECEIVED'
    | 'APP_DISCONNECTED'
    | 'APP_RECONNECTED'
    | 'APP_RESTORED'
    | 'WORKSPACE_SYNCED'
    | 'CONNECTION_DELETED';
  actorId: string;
  actorRole: string;
  targetId: string;
  familyScopeId?: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  outcome: 'ALLOWED' | 'BLOCKED';
  details: string;
}

export interface FatherTrackingSecurityAlert {
  id: string;
  timestamp: string;
  severity: 'WARNING' | 'CRITICAL';
  category:
    | 'UNAUTHORIZED_ACCESS'
    | 'CROSS_FAMILY_ATTEMPT'
    | 'RATE_LIMIT'
    | 'CREDENTIAL_REVOCATION'
    | 'AUTHORIZATION_EXPIRED'
    | 'SYSTEM_DEGRADATION';
  targetId: string;
  familyScopeId?: string;
  message: string;
  resolved: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface FatherTrackingDashboardMetrics {
  totalRegisteredChildApps: number;
  connectedApplications: number;
  disconnectedApplications: number;
  registeredDevices: number;
  authorizedGuardians: number;
  activeTrackingSessions: number;
  lastLocationUpdateAt: string | null;
  lastLocationSummary: string | null;
  apiHealthStatus: ApiHealthStatus;
  pendingEnrollmentRequests: number;
  securityAlertsCount: number;
}

export interface FatherTrackingApiEndpointSpec {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  summary: string;
  authRequirement: 'PUBLIC_DISCOVERY' | 'CHILD_APP_BEARER' | 'GUARDIAN_SCOPE' | 'FATHER_OWNER_AUTH';
  requestSchema: Record<string, string>;
  responseSchema: Record<string, string>;
}

export interface ChildAppDetailsView {
  app: RegisteredChildAppRecord;
  registeredDevices: RegisteredTrackingDevice[];
  authorizedGuardian: GuardianConnectionRecord | null;
  enrollments: ChildAppEnrollmentRecord[];
}

export interface UniversalConnectorConfig {
  internalId: 'm2UniversalChildTrackingConnector' | 'm2ChildTrackingConnector';
  displayName: 'M2 Child Tracking';
  enabled: boolean;
  apiEndpoint: string;
  usingDefaultEndpoint: boolean;
  appRegistrationId: string;
  appName: string;
  packageIdentity: string;
  enrollmentId: string | null;
  enrollmentStatus: EnrollmentStatus | 'UNCONFIGURED';
  guardianId: string | null;
  guardianAuthenticated: boolean;
  deviceId: string | null;
  devicePaired: boolean;
  childId: string | null;
  familyScopeId: string | null;
  permissions: TrackingPermissionPolicy;
  syncStatus: 'IDLE' | 'SYNCING' | 'ACTIVE' | 'ERROR' | 'REVOKED';
  lastSyncAt: string | null;
  lastConnectionTestAt: string | null;
  connectionHealthy: boolean;
  savedAt: string | null;
}

export interface ApiConnectionTestResult {
  success: boolean;
  endpoint: string;
  tlsVerified: boolean;
  protocolVersion: string;
  latencyMs: number;
  credentialValid: boolean;
  message: string;
  testedAt: string;
}

export interface ChildTrackingInfrastructureSnapshot {
  schemaVersion?: number;
  config: ChildTrackingApiConfig;
  registeredApps: RegisteredChildAppRecord[];
  guardians: GuardianConnectionRecord[];
  devices: RegisteredTrackingDevice[];
  enrollments: ChildAppEnrollmentRecord[];
  activityLogs: ChildTrackingApiActivityLog[];
  auditLogs: ChildTrackingSecurityAuditEntry[];
  securityAlerts?: FatherTrackingSecurityAlert[];
  registrationHistory?: AppRegistrationAuditRecord[];
  importBatches?: BulkImportBatchSummary[];
}

export type ChildAppConnectionPhaseStatus =
  | 'NOT CONFIGURED'
  | 'CONFIGURED'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'AUTHORIZATION REQUIRED'
  | 'INVALID CONFIGURATION'
  | 'CONNECTION FAILED';

export type TrackingEndpointEnvironmentKind =
  | 'PRODUCTION'
  | 'TEMPORARY_DEVELOPMENT'
  | 'PREVIEW_ENVIRONMENT'
  | 'SESSION_SPECIFIC'
  | 'INVALID';

export interface TrackingEndpointEnvironmentClassification {
  environmentKind: TrackingEndpointEnvironmentKind;
  environmentLabel: 'PRODUCTION API' | 'DEVELOPMENT API' | 'INVALID ENDPOINT';
  isDevelopmentOrPreview: boolean;
  isProductionReady: boolean;
  hostname: string | null;
  warning: string | null;
}

export interface M2TrackingConnectionContract {
  contractVersion: string;
  apiIdentifier: string;
  apiVersion: string;
  baseUrl: string;
  connectorId: 'm2ChildTrackingConnector';
  appRegistrationId: string;
  environmentLabel: 'PRODUCTION API' | 'DEVELOPMENT API' | 'INVALID ENDPOINT';
  environmentKind: TrackingEndpointEnvironmentKind;
  authScheme: 'BEARER_SHORT_LIVED_TOKEN';
  tokenTtlSeconds: number;
  tlsRequired: boolean;
  endpoints: {
    health: string;
    validateConnection: string;
    register: string;
    authenticate: string;
    locationIngest: string;
    deviceStatus: string;
    revoke: string;
  };
  authorizationStatus?: 'AUTHORIZED' | 'AUTHORIZATION_REQUIRED' | 'UNAUTHORIZED' | 'REVOKED';
  trackingPermissionStatus?: 'GRANTED' | 'NOT_GRANTED';
}

export interface M2ConnectionValidationResult {
  success: boolean;
  connectionStatus: ChildAppConnectionPhaseStatus;
  httpStatus: number;
  endpoint: string;
  apiIdentifier: string;
  apiVersion: string;
  appRegistrationId: string | null;
  environmentLabel: 'PRODUCTION API' | 'DEVELOPMENT API' | 'INVALID ENDPOINT';
  environmentKind: TrackingEndpointEnvironmentKind;
  tlsVerified: boolean;
  endpointReachable: boolean;
  apiIdentifierCompatible: boolean;
  apiVersionCompatible: boolean;
  childAppRegistered: boolean;
  authenticated: boolean;
  authorizationStatus: 'AUTHORIZED' | 'AUTHORIZATION_REQUIRED' | 'UNAUTHORIZED' | 'REVOKED';
  trackingPermissionStatus: 'GRANTED' | 'NOT_GRANTED';
  trackingActive: boolean;
  serverHealth: string;
  latencyMs: number;
  reasonCode?: string;
  message: string;
  validatedAt: string;
}

export interface ChildAppSatelliteLocationSummary {
  locationStatus: LocationFreshnessState;
  authorized: boolean;
  trackingActive: boolean;
  guardianAuthorized: boolean;
  osLocationPermission: OsLocationPermissionState | 'revoked' | 'not_enrolled';
  locationSharingEnabled: boolean;
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
  capturedAt: string | null;
  syncedAt: string | null;
  city: string | null;
  country: string | null;
  deviceId: string | null;
  deviceName: string | null;
  childDisplayName: string | null;
  captureMode: 'FOREGROUND_GPS' | 'BACKGROUND_GPS' | null;
  historyCount: number;
  statusMessage: string;
}

export interface ChildAppMonitoringCardData {
  identity: {
    appRegistrationId: string;
    appName: string;
    appVersion: string;
    packageIdentity: string;
    platform: RegisteredChildAppRecord['platform'];
    appUrl: string;
    description: string;
    registeredAt: string;
    environmentLabel: 'PRODUCTION API' | 'DEVELOPMENT API' | 'INVALID ENDPOINT';
    environmentKind: TrackingEndpointEnvironmentKind;
    connectionStatus: ChildAppConnectionStatus;
    monitorState: ChildAppMonitorConnectionState;
    status: RegisteredChildAppStatus;
    authStatus: ChildAppAuthStatus;
    familyScopeId: string;
    sourceType?: 'CHILD_APP' | 'MANUAL_WORKSPACE';
    registrationSource?: AppRegistrationSource;
    registrationId?: string;
    installationRef?: string;
    trackingRecordId?: string;
    applicationRefNumber?: string;
    category?: string;
    owner?: string;
    organization?: string;
    productionUrl?: string | null;
    deploymentConfigPending?: boolean;
    trustedSourceVerified?: boolean;
    trustedSourceMethod?: 'CHALLENGE_HMAC' | 'ADMIN_SESSION' | 'LEGACY_MIGRATED';
    manifestSchemaVersion?: string;
    environment?: AppRegistrationEnvironment;
    networkStatus?: string | null;
    modulesMetadata?: string[];
  };
  location: ChildAppSatelliteLocationSummary;
  apiInfo: {
    registeredEndpoint: string;
    fatherRegistrationIdentity: string;
    apiIdentifier: string;
    apiContractVersion: string;
    apiVersion: string;
    connectionStatus: ChildAppConnectionStatus;
    connectorId: RegisteredChildAppRecord['connectorId'];
  };
  heartbeat: ChildAppHeartbeatRecord;
  devicesCount: number;
  authorizedDevicesCount: number;
  eligChecks: {
    appRegistered: boolean;
    apiConfigured: boolean;
    appConnected: boolean;
    authVerified: boolean;
    guardianAuthorized: boolean;
    locationPermissionGranted: boolean;
  };
  globalComm?: AppGlobalCommunicationConfig;
  satellite?: AppSatelliteMetadata;
  apiConnector?: {
    connectorId: string;
    status: ApiConnectorLifecycleStatus;
    tokenMask: string;
    oneTimeTokenConsumed: boolean;
    pairedAt: string | null;
    rotationCount: number;
    lastRotatedAt: string;
  };
}

export interface FatherTrackingMonitoringSummary {
  totalRegisteredChildApps: number;
  onlineApps: number;
  offlineApps: number;
  disconnectedApps: number;
  authorizationIssues: number;
  revokedApps: number;
  totalAuthorizedTrackingDevices: number;
  lastDashboardSyncAt: string;
  heartbeatIntervalMs: number;
  offlineThresholdMs: number;
  // Dual Registration Upgrade (v3) metrics
  manualRegistrations?: number;
  jsonRegistrations?: number;
  activeApps?: number;
  inactiveApps?: number;
  connectedApps?: number;
  satelliteConfiguredApps?: number;
  connectorActiveApps?: number;
  // Father Tracking Module Upgrade (v3.1) 9-KPI summary metrics
  healthyApps?: number;
  unhealthyApps?: number;
  awaitingPairingApps?: number;
  awaitingDeploymentApps?: number;
  locationAvailableApps?: number;
  locationPermissionDeniedApps?: number;
}


