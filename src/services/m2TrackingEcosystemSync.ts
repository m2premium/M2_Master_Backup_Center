// src/services/m2TrackingEcosystemSync.ts
// Single authoritative synchronization contract & idempotent event bus unifying:
// DASHBOARD + CONTROL PANEL + CHILD TRACKER + GLOBAL COMMUNICATION + SATELLITE.
// Zero duplicate registries. Zero fabricated coordinates or demo telemetry.
// Safe for both browser UI and Node.js server runtimes.

export type M2TrackingEcosystemModuleId =
  | 'DASHBOARD'
  | 'CONTROL_PANEL'
  | 'CHILD_TRACKER'
  | 'GLOBAL_COMMUNICATION'
  | 'SATELLITE';

export type M2TrackingEcosystemEventType =
  | 'APP_REGISTERED'
  | 'APP_UPDATED'
  | 'APP_PAIRING_COMPLETED'
  | 'HEARTBEAT_CONFIRMED'
  | 'LOCATION_UPDATED'
  | 'CONNECTION_LOST'
  | 'CONNECTION_RESTORED'
  | 'DEPLOYMENT_UPDATED'
  | 'TOKEN_ROTATED'
  | 'TOKEN_REVOKED';

export type M2SatelliteLocationState =
  | 'LOCATION_AVAILABLE'
  | 'LOCATION_PERMISSION_DENIED'
  | 'LOCATION_UNAVAILABLE'
  | 'LOCATION_STALE'
  | 'APP_OFFLINE'
  | 'LOCATION_NOT_CONFIGURED';

export interface M2TrackingEcosystemEvent {
  eventId: string;
  revision: number;
  type: M2TrackingEcosystemEventType;
  timestamp: string;
  sourceModule: M2TrackingEcosystemModuleId;
  appRegistrationId: string | null;
  registrationId: string | null;
  packageIdentity: string | null;
  summary: string;
}

export interface M2EcosystemTrackedAppItem {
  appRegistrationId: string;
  registrationId: string;
  appName: string;
  packageIdentity: string;
  platform: string;
  environment: string;
  status: string;
  connectionStatus: string;
  monitorState: string;
  heartbeatHealth: string;
  pairingStatus: 'PAIRED' | 'AWAITING_PAIRING' | 'ROTATED' | 'REVOKED' | 'NOT_PROVISIONED';
  deploymentStatus: 'CONFIGURED' | 'AWAITING_DEPLOYMENT_CONFIGURATION';
  locationState: M2SatelliteLocationState;
  lastSeenAt: string | null;
  lastLocationUpdateAt: string | null;
  accuracyMeters: number | null;
  latitude: number | null;
  longitude: number | null;
  apiEndpointConfigured: boolean;
  owner: string;
  organization: string;
  trustedSourceVerified: boolean;
  trustedSourceMethod: string;
}

export interface M2EcosystemModuleSyncStatus {
  moduleId: M2TrackingEcosystemModuleId;
  label: string;
  navTab: string;
  synchronized: boolean;
  revision: number;
  lastSyncedAt: string;
  statusSummary: string;
}

export interface M2TrackingEcosystemSnapshot {
  revision: number;
  generatedAt: string;
  authorityModule: 'DASHBOARD';
  singleSourceOfTruth: 'm2UniversalChildTrackingApiProvider';
  // Zero-report initial state KPIs — derived strictly from confirmed new tracking registrations
  registeredApps: number;
  onlineApps: number;
  offlineApps: number;
  healthyApps: number;
  availableGpsLocations: number;
  pendingPairings: number;
  awaitingDeploymentApps: number;
  permissionDeniedApps: number;
  staleGpsLocations: number;
  unavailableGpsLocations: number;
  legacyReferenceRecordsCount: number;
  statusHeadline:
    | 'AWAITING FIRST CHILD APP REGISTRATION'
    | 'LIVE TELEMETRY PENDING'
    | 'LIVE CHILD APP VERIFIED';
  liveChildAppVerified: boolean;
  googleMapsConfigured: boolean;
  durablePersistenceEnabled: boolean;
  lastEvent: M2TrackingEcosystemEvent | null;
  recentEvents: M2TrackingEcosystemEvent[];
  apps: M2EcosystemTrackedAppItem[];
  modules: M2EcosystemModuleSyncStatus[];
}

export const MODULE_NAV_META: Record<
  M2TrackingEcosystemModuleId,
  { label: string; navTab: string }
> = {
  DASHBOARD: { label: 'Master Dashboard', navTab: 'dashboard' },
  CONTROL_PANEL: { label: 'Control Panel', navTab: 'm2-child-control-panel' },
  CHILD_TRACKER: { label: 'Child Tracker', navTab: 'child-tracker' },
  GLOBAL_COMMUNICATION: { label: 'Global Communication', navTab: 'global-communication' },
  SATELLITE: { label: 'Satellite', navTab: 'setlite' },
};

const MAX_RECENT_EVENTS = 100;
const MAX_PROCESSED_IDS = 500;

export class M2TrackingEcosystemEventBus {
  private revision = 1;
  private recentEvents: M2TrackingEcosystemEvent[] = [];
  private processedEventIds = new Set<string>();
  private processedQueue: string[] = [];
  private listeners = new Set<(event: M2TrackingEcosystemEvent) => void>();

  public getRevision(): number {
    return this.revision;
  }

  public getRecentEvents(limit = 25): M2TrackingEcosystemEvent[] {
    return this.recentEvents.slice(0, Math.max(1, limit));
  }

  public getLastEvent(): M2TrackingEcosystemEvent | null {
    return this.recentEvents[0] || null;
  }

  public publish(input: {
    eventId?: string;
    type: M2TrackingEcosystemEventType;
    sourceModule: M2TrackingEcosystemModuleId;
    appRegistrationId?: string | null;
    registrationId?: string | null;
    packageIdentity?: string | null;
    summary: string;
    timestamp?: string;
  }): { accepted: boolean; duplicate: boolean; event?: M2TrackingEcosystemEvent; revision: number } {
    const eventId =
      input.eventId?.trim() ||
      `M2-EVT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    // Idempotent duplicate-event guard
    if (this.processedEventIds.has(eventId)) {
      return { accepted: false, duplicate: true, revision: this.revision };
    }

    this.processedEventIds.add(eventId);
    this.processedQueue.push(eventId);
    if (this.processedQueue.length > MAX_PROCESSED_IDS) {
      const evicted = this.processedQueue.shift();
      if (evicted) this.processedEventIds.delete(evicted);
    }

    this.revision += 1;
    const event: M2TrackingEcosystemEvent = {
      eventId,
      revision: this.revision,
      type: input.type,
      timestamp: input.timestamp || new Date().toISOString(),
      sourceModule: input.sourceModule,
      appRegistrationId: input.appRegistrationId ?? null,
      registrationId: input.registrationId ?? null,
      packageIdentity: input.packageIdentity ?? null,
      summary: input.summary,
    };

    this.recentEvents.unshift(event);
    if (this.recentEvents.length > MAX_RECENT_EVENTS) {
      this.recentEvents = this.recentEvents.slice(0, MAX_RECENT_EVENTS);
    }

    for (const listener of this.listeners) {
      try {
        listener(event);
      } catch {
        // Isolate subscriber errors so all other modules still receive the update
      }
    }

    return { accepted: true, duplicate: false, event, revision: this.revision };
  }

  public subscribe(listener: (event: M2TrackingEcosystemEvent) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const m2TrackingEcosystemEventBus = new M2TrackingEcosystemEventBus();

export function buildUnifiedEcosystemSnapshot(params: {
  allCards: Array<{
    identity: {
      appRegistrationId: string;
      registrationId?: string;
      appName: string;
      packageIdentity: string;
      platform: string;
      environment?: string;
      status: string;
      connectionStatus: string;
      owner?: string;
      organization?: string;
      deploymentConfigPending?: boolean;
      trustedSourceVerified?: boolean;
      trustedSourceMethod?: string;
    };
    heartbeat: {
      monitorState: string;
      heartbeatHealth: string;
      lastHeartbeatAt: string | null;
      lastOnlineAt: string | null;
    };
    apiConnector?: {
      status: string;
      pairedAt: string | null;
    };
    apiInfo: {
      registeredEndpoint: string;
    };
    location: {
      locationStatus: string;
      osLocationPermission: string;
      latitude: number | null;
      longitude: number | null;
      accuracyMeters: number | null;
      capturedAt: string | null;
    };
    satellite?: {
      status: string;
    };
  }>;
  googleMapsConfigured: boolean;
  durablePersistenceEnabled: boolean;
  nowMs?: number;
}): M2TrackingEcosystemSnapshot {
  const nowMs = params.nowMs ?? Date.now();
  const nowIso = new Date(nowMs).toISOString();

  // Distinguish confirmed new tracking connections (Dual Registration Engine / Challenge HMAC / Admin Session)
  // from pre-existing legacy seeded records — without deleting or modifying legacy records!
  const confirmedCards = params.allCards.filter(
    (c) =>
      c.identity.trustedSourceVerified === true &&
      c.identity.trustedSourceMethod !== 'LEGACY_MIGRATED'
  );
  const legacyReferenceRecordsCount = params.allCards.length - confirmedCards.length;

  const classifyLocationState = (
    c: (typeof params.allCards)[number]
  ): M2SatelliteLocationState => {
    if (
      c.location.locationStatus === 'PERMISSION REVOKED' ||
      c.location.osLocationPermission === 'denied' ||
      c.location.osLocationPermission === 'revoked'
    ) {
      return 'LOCATION_PERMISSION_DENIED';
    }
    const validCoords =
      c.location.latitude !== null &&
      c.location.longitude !== null &&
      Number.isFinite(c.location.latitude) &&
      Number.isFinite(c.location.longitude) &&
      c.location.latitude >= -90 &&
      c.location.latitude <= 90 &&
      c.location.longitude >= -180 &&
      c.location.longitude <= 180;

    if (c.heartbeat.monitorState === 'OFFLINE' || c.heartbeat.monitorState === 'DISCONNECTED') {
      if (!validCoords) {
        return c.satellite?.status === 'CONFIGURED' ? 'APP_OFFLINE' : 'LOCATION_NOT_CONFIGURED';
      }
      return 'APP_OFFLINE';
    }
    if (!validCoords) {
      return c.satellite?.status === 'CONFIGURED'
        ? 'LOCATION_UNAVAILABLE'
        : 'LOCATION_NOT_CONFIGURED';
    }
    const capMs = c.location.capturedAt ? Date.parse(c.location.capturedAt) : NaN;
    if (Number.isFinite(capMs) && nowMs - capMs > 30 * 60 * 1000) {
      return 'LOCATION_STALE';
    }
    return 'LOCATION_AVAILABLE';
  };

  const apps: M2EcosystemTrackedAppItem[] = confirmedCards.map((c) => {
    const locationState = classifyLocationState(c);
    const isPermDenied = locationState === 'LOCATION_PERMISSION_DENIED';
    const rawConnStatus = c.apiConnector?.status;
    const pairingStatus: M2EcosystemTrackedAppItem['pairingStatus'] =
      rawConnStatus === 'PAIRED'
        ? 'PAIRED'
        : rawConnStatus === 'AWAITING_PAIRING'
        ? 'AWAITING_PAIRING'
        : rawConnStatus === 'ROTATED'
        ? 'ROTATED'
        : rawConnStatus === 'REVOKED'
        ? 'REVOKED'
        : 'NOT_PROVISIONED';

    return {
      appRegistrationId: c.identity.appRegistrationId,
      registrationId: c.identity.registrationId || `M2-REG-${c.identity.appRegistrationId}`,
      appName: c.identity.appName,
      packageIdentity: c.identity.packageIdentity,
      platform: c.identity.platform,
      environment: c.identity.environment || 'production',
      status: c.identity.status,
      connectionStatus: c.identity.connectionStatus,
      monitorState: c.heartbeat.monitorState,
      heartbeatHealth: c.heartbeat.heartbeatHealth,
      pairingStatus,
      deploymentStatus: c.identity.deploymentConfigPending
        ? 'AWAITING_DEPLOYMENT_CONFIGURATION'
        : 'CONFIGURED',
      locationState,
      lastSeenAt: c.heartbeat.lastHeartbeatAt || c.heartbeat.lastOnlineAt || null,
      lastLocationUpdateAt: !isPermDenied ? c.location.capturedAt : null,
      accuracyMeters: !isPermDenied ? c.location.accuracyMeters : null,
      latitude: !isPermDenied ? c.location.latitude : null,
      longitude: !isPermDenied ? c.location.longitude : null,
      apiEndpointConfigured: Boolean(c.apiInfo.registeredEndpoint && !c.identity.deploymentConfigPending),
      owner: c.identity.owner || 'Unverified',
      organization: c.identity.organization || 'Unverified',
      trustedSourceVerified: Boolean(c.identity.trustedSourceVerified),
      trustedSourceMethod: c.identity.trustedSourceMethod || 'UNKNOWN',
    };
  });

  const registeredApps = apps.length;
  const onlineApps = apps.filter((a) => a.monitorState === 'ONLINE').length;
  const offlineApps = apps.filter(
    (a) => a.monitorState === 'OFFLINE' || a.monitorState === 'DISCONNECTED'
  ).length;
  const healthyApps = apps.filter(
    (a) => a.status === 'ACTIVE' && (a.heartbeatHealth === 'HEALTHY' || a.monitorState === 'ONLINE')
  ).length;
  const availableGpsLocations = apps.filter((a) => a.locationState === 'LOCATION_AVAILABLE').length;
  const pendingPairings = apps.filter(
    (a) => a.pairingStatus === 'AWAITING_PAIRING' || a.pairingStatus === 'ROTATED'
  ).length;
  const awaitingDeploymentApps = apps.filter(
    (a) => a.deploymentStatus === 'AWAITING_DEPLOYMENT_CONFIGURATION'
  ).length;
  const permissionDeniedApps = apps.filter(
    (a) => a.locationState === 'LOCATION_PERMISSION_DENIED'
  ).length;
  const staleGpsLocations = apps.filter((a) => a.locationState === 'LOCATION_STALE').length;
  const unavailableGpsLocations = apps.filter(
    (a) =>
      a.locationState === 'LOCATION_UNAVAILABLE' || a.locationState === 'LOCATION_NOT_CONFIGURED'
  ).length;

  const liveChildAppVerified = apps.some(
    (a) =>
      a.pairingStatus === 'PAIRED' &&
      a.monitorState === 'ONLINE' &&
      a.locationState === 'LOCATION_AVAILABLE'
  );

  const statusHeadline: M2TrackingEcosystemSnapshot['statusHeadline'] =
    registeredApps === 0
      ? 'AWAITING FIRST CHILD APP REGISTRATION'
      : liveChildAppVerified
      ? 'LIVE CHILD APP VERIFIED'
      : 'LIVE TELEMETRY PENDING';

  const revision = m2TrackingEcosystemEventBus.getRevision();
  const baseSummary =
    registeredApps === 0
      ? 'Awaiting first Child App registration'
      : `${registeredApps} registered • ${onlineApps} online • ${availableGpsLocations} GPS live`;

  const modules: M2EcosystemModuleSyncStatus[] = [
    {
      moduleId: 'DASHBOARD',
      label: MODULE_NAV_META.DASHBOARD.label,
      navTab: MODULE_NAV_META.DASHBOARD.navTab,
      synchronized: true,
      revision,
      lastSyncedAt: nowIso,
      statusSummary: statusHeadline === 'AWAITING FIRST CHILD APP REGISTRATION' ? 'Awaiting first Child App' : baseSummary,
    },
    {
      moduleId: 'CONTROL_PANEL',
      label: MODULE_NAV_META.CONTROL_PANEL.label,
      navTab: MODULE_NAV_META.CONTROL_PANEL.navTab,
      synchronized: true,
      revision,
      lastSyncedAt: nowIso,
      statusSummary: registeredApps === 0 ? '0 pending pairings • 0 active' : `${pendingPairings} pending pairing • ${awaitingDeploymentApps} awaiting deploy`,
    },
    {
      moduleId: 'CHILD_TRACKER',
      label: MODULE_NAV_META.CHILD_TRACKER.label,
      navTab: MODULE_NAV_META.CHILD_TRACKER.navTab,
      synchronized: true,
      revision,
      lastSyncedAt: nowIso,
      statusSummary: registeredApps === 0 ? '14-step strict validator ready' : `${registeredApps} verified record(s)`,
    },
    {
      moduleId: 'GLOBAL_COMMUNICATION',
      label: MODULE_NAV_META.GLOBAL_COMMUNICATION.label,
      navTab: MODULE_NAV_META.GLOBAL_COMMUNICATION.navTab,
      synchronized: true,
      revision,
      lastSyncedAt: nowIso,
      statusSummary: registeredApps === 0 ? 'No active Child-to-Father sessions' : `${onlineApps} online • ${offlineApps} offline`,
    },
    {
      moduleId: 'SATELLITE',
      label: MODULE_NAV_META.SATELLITE.label,
      navTab: MODULE_NAV_META.SATELLITE.navTab,
      synchronized: true,
      revision,
      lastSyncedAt: nowIso,
      statusSummary: params.googleMapsConfigured
        ? `${availableGpsLocations} live • ${permissionDeniedApps} denied • ${staleGpsLocations} stale`
        : 'Map not configured • 0 live GPS',
    },
  ];

  return {
    revision,
    generatedAt: nowIso,
    authorityModule: 'DASHBOARD',
    singleSourceOfTruth: 'm2UniversalChildTrackingApiProvider',
    registeredApps,
    onlineApps,
    offlineApps,
    healthyApps,
    availableGpsLocations,
    pendingPairings,
    awaitingDeploymentApps,
    permissionDeniedApps,
    staleGpsLocations,
    unavailableGpsLocations,
    legacyReferenceRecordsCount,
    statusHeadline,
    liveChildAppVerified,
    googleMapsConfigured: params.googleMapsConfigured,
    durablePersistenceEnabled: params.durablePersistenceEnabled,
    lastEvent: m2TrackingEcosystemEventBus.getLastEvent(),
    recentEvents: m2TrackingEcosystemEventBus.getRecentEvents(20),
    apps,
    modules,
  };
}
