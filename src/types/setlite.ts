export interface GeoCoordinates {
  latitude: number;
  longitude: number;
  altitude: number | null;
  accuracy: number;
  altitudeAccuracy: number | null;
  heading: number | null;
  speed: number | null;
  timestamp: number;
  geohash?: string;
}

export interface NetworkLocationInfo {
  ip: string;
  ipType: 'IPv4' | 'IPv6';
  city: string;
  region: string;
  country: string;
  countryCode: string;
  postalCode: string;
  timezone: string;
  isp: string;
  organization: string;
  asn: string;
  connectionType: string;
  vpnDetected: boolean;
  proxyDetected: boolean;
  reverseDns: string;
  locSource: 'GPS-Hardware' | 'Browser-Geolocation' | 'IP-Triangulation' | 'Cellular-Tower';
}

export interface SatelliteNode {
  id: string;
  name: string;
  noradId: number;
  constellation: 'GPS' | 'GLONASS' | 'Galileo' | 'BeiDou' | 'Starlink' | 'ISS' | 'Iridium';
  prn: string;
  elevation: number; // degrees 0-90
  azimuth: number; // degrees 0-360
  altitudeKm: number;
  velocityKmS: number;
  signalStrengthDbf: number; // 0 - 60 dB-Hz
  snr: number;
  status: 'Acquired' | 'Tracking' | 'Searching' | 'Unreachable';
  frequencyBand: string;
  inclinationDeg: number;
  orbitalPeriodMin: number;
  latitude: number;
  longitude: number;
  inViewOfUser: boolean;
}

export interface FrequencyChannel {
  id: string;
  bandName: string;
  centerFrequencyMhz: number;
  bandwidthMhz: number;
  modulation: string;
  constellation: string;
  snrDbHz: number;
  dopplerShiftHz: number;
  carrierToNoiseRatio: number;
  lockStatus: 'LOCKED' | 'SEARCHING' | 'INTERFERENCE' | 'STANDBY';
  powerLevelDbm: number;
  description: string;
}

export type MapMode = 'standard' | 'satellite' | 'hybrid' | 'terrain' | 'dark' | 'street';

export interface StreetViewData {
  address: string;
  streetName: string;
  district: string;
  postal: string;
  city: string;
  country: string;
  heading: number;
  pitch: number;
  fov: number;
  zoomLevel: number;
  isStreetLevelActive: boolean;
  nearbyPOIs: Array<{ name: string; type: string; distanceM: number }>;
}

export type SetliteLifecycleAction =
  | 'update'
  | 'upgrade'
  | 'replace'
  | 'export_backup'
  | 'import_backup'
  | 'restore_backup'
  | 'freeze'
  | 'unfreeze';

export interface AiValidationStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'running' | 'passed' | 'warning' | 'failed';
  details?: string;
  executionMs?: number;
}

export interface AiValidationReport {
  action: SetliteLifecycleAction;
  targetVersion?: string;
  timestamp: string;
  overallScore: number; // 0 - 100
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  canExecute: boolean;
  summary: string;
  steps: AiValidationStep[];
  aiRecommendations: string[];
  signatureValid: boolean;
  rollbackPlanId: string;
}

export interface SetliteModuleState {
  version: string;
  status: 'Active' | 'Frozen' | 'Updating' | 'Upgrading' | 'Restoring';
  isFrozen: boolean;
  frozenAt?: string;
  frozenBy?: string;
  lastUpdated: string;
  lastRealDataRefresh?: string;
  isRealDataConnected?: boolean;
  realDataSources?: string[];
  gpsActive: boolean;
  autoRefreshIp: boolean;
  currentCoords: GeoCoordinates;
  networkInfo: NetworkLocationInfo;
  activeSatellites: SatelliteNode[];
  frequencies: FrequencyChannel[];
  mapMode: MapMode;
  zoomLevel: number;
  streetView: StreetViewData;
  activeTab:
    | 'tracking'
    | 'overview'
    | 'map'
    | 'globe3d'
    | 'frequencies'
    | 'street'
    | 'satellites'
    | 'governance'
    | 'sync-contract'
    | 'comm-channel';
  applications: import('./m2TrackingTypes').M2TrackedApplication[];
  nextChildRegSequence: number; // Persistent serial sequence, e.g. 1850, 1851...
  selectedAppIdsForBulk: string[];
  bulkReportHistory: import('./m2TrackingTypes').M2BulkOperationReport[];
  backupVault: Array<{
    id: string;
    timestamp: string;
    version: string;
    checksum: string;
    sizeKb: number;
    description: string;
  }>;
  auditTrail: Array<{
    id: string;
    timestamp: string;
    action: string;
    actor: string;
    result: 'SUCCESS' | 'WARNING' | 'FAILED' | 'REVERTED';
    details: string;
  }>;
}

export * from './m2TrackingTypes';
export * from './m2GlobalCommTypes';

