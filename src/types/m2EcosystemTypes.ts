// src/types/m2EcosystemTypes.ts
// Authoritative shared TypeScript types for M2 Master Ecosystem (CMD M2-ECOSYSTEM-TRANSFORMATION-029).
// Covers Parent-Child Registry (15 independent child apps), Automated Child-to-Parent Reporting,
// Complaints/Incidents/Support Tickets, Domain Management (Stage A & B), RBAC Roles, and App Standards.

export type M2ChildLifecycleStatus =
  | 'PLANNED'
  | 'REGISTERED'
  | 'CONNECTING'
  | 'ACTIVE'
  | 'WARNING'
  | 'DEGRADED'
  | 'OFFLINE'
  | 'MAINTENANCE'
  | 'SUSPENDED'
  | 'DECOMMISSIONED';

export type M2ChildHealthStatus = 'UNKNOWN' | 'HEALTHY' | 'WARNING' | 'DEGRADED' | 'OFFLINE' | 'CRITICAL';

export type M2ChildDeploymentStatus = 'PLANNED' | 'NOT_DEPLOYED' | 'DEPLOYING' | 'DEPLOYED' | 'FAILED' | 'ROLLED_BACK';

export type M2ChildUpdateStatus = 'NOT_APPLICABLE' | 'UP_TO_DATE' | 'UPDATE_AVAILABLE' | 'UPDATE_PENDING_APPROVAL' | 'FAILED';

export type M2ChildBackupStatus = 'NOT_CONFIGURED' | 'PENDING_VERIFICATION' | 'VERIFIED' | 'OVERDUE' | 'FAILED';

export type M2ChildIntegrationStatus = 'NOT_CONNECTED' | 'KEY_PROVISIONED' | 'CONNECTING' | 'CONNECTED' | 'ERROR' | 'REVOKED';

export type M2ChildEnvironment = 'PLANNED' | 'DEVELOPMENT' | 'STAGING' | 'PRODUCTION';

export type M2ChildGroup = 'EXISTING_ROADMAP' | 'INDEPENDENT_REBUILD';

export type M2DomainStage = 'STAGE_A_PENDING' | 'STAGE_A_ACTIVE' | 'STAGE_B_PLANNING' | 'STAGE_B_ACTIVE';

export type M2SslStatus = 'NOT_CONFIGURED' | 'PENDING' | 'PROVISIONING' | 'ACTIVE' | 'ERROR';

export type M2DnsVerificationStatus = 'UNVERIFIED' | 'PENDING_RECORDS' | 'VERIFIED' | 'FAILED';

export type M2DomainMigrationStatus = 'NOT_STARTED' | 'PLANNING' | 'READY' | 'IN_PROGRESS' | 'COMPLETE';

export interface M2DomainConfig {
  stage: M2DomainStage;
  freeDomain: string | null; // Stage A: verified published / .ai.studio domain (never invented)
  customDomain: string | null; // Stage B: future M2 custom domain (never assumed)
  canonicalDomain: string | null;
  sslStatus: M2SslStatus;
  dnsVerificationStatus: M2DnsVerificationStatus;
  migrationReadiness: M2DomainMigrationStatus;
  redirectPolicy: 'NONE' | 'FREE_TO_CUSTOM_301';
  lastVerifiedAt: string | null;
  notes: string;
}

export interface M2EcosystemChildAppEntry {
  appId: string;
  slug: string;
  name: string;
  group: M2ChildGroup;
  category: string;
  description: string;
  applicationUrl: string | null;
  domain: M2DomainConfig;
  environment: M2ChildEnvironment;
  version: string | null;
  deploymentStatus: M2ChildDeploymentStatus;
  healthStatus: M2ChildHealthStatus;
  lifecycleStatus: M2ChildLifecycleStatus;
  lastHealthCheckAt: string | null;
  lastSuccessfulReportAt: string | null;
  updateStatus: M2ChildUpdateStatus;
  availableUpdateVersion: string | null;
  backupStatus: M2ChildBackupStatus;
  lastVerifiedBackupAt: string | null;
  registeredAt: string;
  lastActivityAt: string | null;
  trackingEndpoint: string;
  integrationStatus: M2ChildIntegrationStatus;
  supportStatus: 'OPEN_READY' | 'ACTIVE_TICKET' | 'ESCALATED' | 'RESTRICTED';
  openTicketsCount: number;
  hasServiceKey: boolean;
  serviceKeyMask: string | null;
  replacesLegacyModuleId?: string;
}

export type M2TicketStatus =
  | 'RECEIVED'
  | 'ACKNOWLEDGED'
  | 'UNDER_REVIEW'
  | 'IN_PROGRESS'
  | 'WAITING_FOR_CHILD'
  | 'RESOLVED'
  | 'CLOSED'
  | 'REJECTED';

export type M2TicketSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type M2TicketCategory =
  | 'BUG_REPORT'
  | 'COMPLAINT'
  | 'DEPLOYMENT_FAILURE'
  | 'HEALTH_INCIDENT'
  | 'SECURITY_CONCERN'
  | 'BACKUP_ALERT'
  | 'UPDATE_ISSUE'
  | 'INTEGRATION_SUPPORT'
  | 'FEATURE_REQUEST';

export interface M2TicketAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: 'PARENT_SUPER_ADMIN' | 'ECOSYSTEM_OPERATOR' | 'CHILD_SERVICE' | 'SYSTEM';
  action: string;
  fromStatus?: M2TicketStatus;
  toStatus?: M2TicketStatus;
  message: string;
}

export interface M2EcosystemTicket {
  ticketRef: string;
  appId: string;
  appName: string;
  title: string;
  description: string;
  category: M2TicketCategory;
  severity: M2TicketSeverity;
  status: M2TicketStatus;
  submittedBy: string;
  originType: 'CHILD_APP_REPORT' | 'PARENT_ADMIN' | 'SYSTEM_ALERT';
  assignedTo: string | null;
  environment: M2ChildEnvironment;
  appVersion: string | null;
  correlationReportId: string | null;
  parentResponse: string | null;
  acknowledgedAt: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  auditHistory: M2TicketAuditEntry[];
}

export interface M2ChildHealthReport {
  reportId: string;
  dedupKey: string;
  appId: string;
  appName: string;
  timestamp: string;
  receivedAt: string;
  environment: M2ChildEnvironment;
  version: string;
  deploymentStatus: M2ChildDeploymentStatus;
  healthStatus: M2ChildHealthStatus;
  updateStatus?: M2ChildUpdateStatus;
  availableUpdateVersion?: string | null;
  backupStatus?: M2ChildBackupStatus;
  backupVerifiedProofRef?: string | null;
  performance?: {
    uptimeSeconds?: number;
    responseTimeMs?: number;
    errorRatePct?: number;
  };
  securitySummary?: {
    tlsEnabled?: boolean;
    authHealthy?: boolean;
    openAlertsCount?: number;
  };
  summary: string;
  severity: M2TicketSeverity;
  authMethod: 'SERVICE_KEY' | 'HMAC_SHA256';
  signatureVerified: boolean;
}

export interface M2EcosystemAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: 'PARENT_SUPER_ADMIN' | 'ECOSYSTEM_OPERATOR' | 'READ_ONLY_MONITOR' | 'CHILD_SERVICE' | 'SYSTEM';
  action: string;
  targetAppId?: string;
  outcome: 'SUCCESS' | 'DENIED' | 'FAILED' | 'DUPLICATE';
  details: string;
}

export interface M2EcosystemSummaryMetrics {
  totalRegisteredApps: number;
  existingRoadmapCount: number;
  independentRebuildCount: number;
  plannedApps: number;
  registeredApps: number;
  connectingApps: number;
  activeApps: number;
  warningApps: number;
  degradedApps: number;
  offlineApps: number;
  maintenanceApps: number;
  suspendedApps: number;
  decommissionedApps: number;
  connectedIntegrations: number;
  deploymentFailures: number;
  pendingComplaints: number;
  criticalIncidents: number;
  updateAlerts: number;
  backupAlerts: number;
  stageAComplete: number;
  stageBReadyOrActive: number;
  totalReportsReceived: number;
  totalTickets: number;
}

export interface M2GlobalAppStandard {
  id: string;
  domain: string;
  title: string;
  requirement: string;
  mandatory: boolean;
}
