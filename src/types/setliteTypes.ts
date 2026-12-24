// src/types/setliteTypes.ts
// Authoritative Type Definitions for M2-SETLITE Satellite & Geolocation Telemetry Module

export type SetliteConstellationType = 'GPS' | 'GLONASS' | 'GALILEO' | 'BEIDOU' | 'STARLINK' | 'ISS' | 'QZSS';

export type SetliteMapLayer = 'ROADMAP' | 'SATELLITE' | 'HYBRID' | 'TERRAIN' | 'CYBER_DARK';

export interface SetliteLocationData {
  latitude: number;
  longitude: number;
  altitude: number; // meters above sea level
  accuracy: number; // meters
  heading: number | null; // degrees (0-360)
  speed: number | null; // km/h
  timestamp: number;
  formattedAddress: string;
  city: string;
  region: string;
  country: string;
  postalCode: string;
  utmZone: string;
  dmsLatitude: string;
  dmsLongitude: string;
  mgrs: string;
  geohash: string;
  what3words: string;
  isLiveTracking: boolean;
  trackingSource: 'GPS_HARDWARE' | 'CELLULAR_TOWER' | 'IP_GEO' | 'SIMULATED_HIGH_RES';
}

export interface SetliteIpNetworkData {
  ipv4: string;
  ipv6: string;
  localIp: string;
  isp: string;
  asn: string;
  asnOrg: string;
  connectionType: '5G NR' | '4G LTE' | 'Fiber Optic' | 'Starlink LEO' | 'WiFi 6E' | 'Ethernet';
  pingMs: number;
  jitterMs: number;
  packetLossPct: number;
  gateway: string;
  dnsServers: string[];
  countryCode: string;
  regionName: string;
  latitude: number;
  longitude: number;
  macAddressMasked: string;
}

export interface SetliteSatellite {
  id: string;
  name: string;
  prn: number;
  noradId: number;
  constellation: SetliteConstellationType;
  elevation: number; // 0 to 90 deg
  azimuth: number; // 0 to 360 deg
  snr: number; // Signal to Noise ratio C/N0 in dB-Hz (e.g. 20 - 52)
  altitudeKm: number;
  velocityKmS: number;
  frequencyMhz: number;
  signalBand: string; // e.g. L1C/A, L5, E1, E5a, G1, B1I
  isLocked: boolean;
  health: 'HEALTHY' | 'WARNING' | 'MAINTENANCE';
  orbitType: 'MEO' | 'LEO' | 'GEO';
  inclinationDeg: number;
  raanDeg: number; // Right Ascension of Ascending Node
  meanAnomalyDeg: number;
  latitude: number;
  longitude: number;
}

export interface SetliteFrequencyBand {
  id: string;
  constellation: SetliteConstellationType;
  bandName: string;
  centerFrequencyMhz: number;
  bandwidthMhz: number;
  modulation: string;
  currentSignalDbm: number;
  noiseFloorDbm: number;
  carrierToNoiseRatio: number; // dB-Hz
  dopplerShiftHz: number;
  lockStatus: 'LOCKED' | 'ACQUIRING' | 'SEARCHING' | 'INTERFERENCE';
  activeChannels: number;
}

export interface SetliteStreetViewPoint {
  panoramaId: string;
  latitude: number;
  longitude: number;
  heading: number;
  pitch: number;
  zoom: number;
  streetName: string;
  neighborhood: string;
  city: string;
  country: string;
  capturedDate: string;
  highResImageUrl: string;
}

export interface SetliteAiValidationCheck {
  id: string;
  name: string;
  category: 'SECURITY' | 'INTEGRITY' | 'TELEMETRY' | 'ORBITAL_MECHANICS' | 'SYSTEM_SAFETY';
  passed: boolean;
  score: number; // 0 - 100
  details: string;
}

export interface SetliteAiValidationReport {
  passed: boolean;
  confidenceScore: number; // 0 - 100
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  timestamp: string;
  validatorModel: string;
  checks: SetliteAiValidationCheck[];
  recommendation: string;
}

export interface SetliteAuditRecord {
  id: string;
  timestamp: string;
  action:
    | 'UPDATE'
    | 'UPGRADE'
    | 'REPLACE'
    | 'EXPORT_BACKUP'
    | 'RESTORE_BACKUP'
    | 'FREEZE'
    | 'UNFREEZE'
    | 'AI_VALIDATION'
    | 'FEED_SWAP';
  status: 'SUCCESS' | 'BLOCKED_BY_AI' | 'PENDING' | 'FAILED';
  performedBy: string;
  details: string;
  aiValidationReport?: SetliteAiValidationReport;
}

export interface SetliteModuleState {
  moduleVersion: string;
  moduleName: string;
  code: string;
  status: 'ACTIVE' | 'FROZEN' | 'UPDATING' | 'UPGRADING' | 'RESTORING' | 'REPLACED';
  isFrozen: boolean;
  frozenAt: string | null;
  frozenBy: string | null;
  activeFeedSource: 'NASA_JPL_EPHEMERIS' | 'ESA_ORBITS' | 'CELESTRAK_TLE' | 'US_SPACE_COMMAND';
  lastBackupAt: string | null;
  backupCount: number;
  location: SetliteLocationData;
  network: SetliteIpNetworkData;
  satellites: SetliteSatellite[];
  frequencies: SetliteFrequencyBand[];
  streetView: SetliteStreetViewPoint;
  auditRecords: SetliteAuditRecord[];
  aiValidationRequired: boolean;
  rtkDifferentialCorrection: boolean;
  multiConstellationFusion: boolean;
}

export * from './m2TrackingTypes';

