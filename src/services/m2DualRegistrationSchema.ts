// src/services/m2DualRegistrationSchema.ts
// Pure shared validation, normalization, JSON import parsing, preview builder,
// and API Connector snippet generator for M2 Master Dual App Registration System.
// Safe for both browser UI and Node.js server runtimes (zero Node-only imports).

import type {
  AppRegistrationEnvironment,
  AppRegistrationSource,
  GlobalCommunicationProtocol,
  RegisteredChildAppRecord,
} from '../types/m2UniversalChildTrackingTypes';

export const SUPPORTED_PLATFORMS: ReadonlyArray<RegisteredChildAppRecord['platform']> = [
  'Android',
  'iOS',
  'Web',
  'PWA',
  'Windows',
  'Linux',
  'macOS',
  'Multi-Target',
];

export const SUPPORTED_ENVIRONMENTS: ReadonlyArray<AppRegistrationEnvironment> = [
  'development',
  'staging',
  'production',
];

export const SUPPORTED_COMM_PROTOCOLS: ReadonlyArray<GlobalCommunicationProtocol> = [
  'HTTPS_REST',
  'WSS_SECURE',
  'TLS1.3_ZTR',
  'GRPC_ENCRYPTED',
  'MQTT_TLS',
  'SATELLITE_BUS',
];

export const SUPPORTED_COMM_CAPABILITIES: ReadonlyArray<string> = [
  'heartbeat',
  'telemetry',
  'location_ingest',
  'broadcast_receive',
  'push_alerts',
  'command_channel',
  'status_sync',
  'encrypted_messaging',
];

export const APP_CATEGORIES: ReadonlyArray<string> = [
  'Tracking & Child Safety',
  'Education',
  'Communications',
  'Productivity',
  'Healthcare',
  'Finance',
  'Logistics & Fleet',
  'Utility',
  'General',
];

export interface DualRegistrationRawInput {
  appId?: string;
  appRegistrationId?: string;
  appName?: string;
  packageId?: string;
  packageIdentity?: string;
  platform?: string;
  category?: string;
  environment?: string;
  owner?: string;
  heartbeatInterval?: number | string;
  heartbeatIntervalSeconds?: number | string;
  globalCommProtocol?: string;
  communicationProtocol?: string;
  globalCommCapabilities?: string[] | string;
  communicationCapabilities?: string[] | string;
  satelliteLatitude?: number | string | null;
  satelliteLongitude?: number | string | null;
  appVersion?: string;
  appUrl?: string;
  description?: string;
  familyScopeId?: string;
}

export interface NormalizedDualRegistrationInput {
  requestedAppId: string | null;
  appName: string;
  packageIdentity: string;
  platform: RegisteredChildAppRecord['platform'];
  category: string;
  environment: AppRegistrationEnvironment;
  owner: string;
  heartbeatIntervalSeconds: number;
  globalCommProtocol: GlobalCommunicationProtocol;
  globalCommCapabilities: string[];
  satelliteLatitude: number | null;
  satelliteLongitude: number | null;
  appVersion: string;
  appUrl: string;
  description: string;
  familyScopeId: string | null;
  registrationSource: AppRegistrationSource;
}

export interface DualRegistrationFieldValidationResult {
  index: number;
  valid: boolean;
  isDuplicate: boolean;
  duplicateReason?: string;
  errors: string[];
  warnings: string[];
  normalized: NormalizedDualRegistrationInput | null;
  preview: {
    appId: string;
    appName: string;
    packageId: string;
    platform: string;
    category: string;
    environment: string;
    owner: string;
    heartbeatIntervalSeconds: number | null;
    communicationProtocol: string;
    communicationCapabilities: string[];
    satelliteCoordinates: string;
  };
}

export interface JsonImportValidationReport {
  syntaxValid: boolean;
  syntaxError?: string;
  isBulk: boolean;
  totalRecords: number;
  validRecords: number;
  invalidRecords: number;
  duplicateRecords: number;
  importReadyRecords: number;
  records: DualRegistrationFieldValidationResult[];
}

const MAX_JSON_IMPORT_BYTES = 1024 * 1024; // 1 MiB safe limit
const MAX_BULK_RECORDS = 200;
const PACKAGE_ID_REGEX = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_-]+)+$/;
const M2_APP_ID_REGEX = /^M2-[A-Z0-9][A-Z0-9_-]{2,48}$/;

function matchPlatform(raw: unknown): RegisteredChildAppRecord['platform'] | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  for (const p of SUPPORTED_PLATFORMS) {
    if (p.toLowerCase() === trimmed) return p;
  }
  return null;
}

function matchEnvironment(raw: unknown): AppRegistrationEnvironment | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  for (const env of SUPPORTED_ENVIRONMENTS) {
    if (env === trimmed) return env;
  }
  if (trimmed === 'prod') return 'production';
  if (trimmed === 'dev') return 'development';
  if (trimmed === 'stage') return 'staging';
  return null;
}

function matchProtocol(raw: unknown): GlobalCommunicationProtocol | null {
  if (typeof raw !== 'string') return null;
  const normalized = raw.trim().toUpperCase().replace(/\s+/g, '_').replace(/-/g, '_');
  for (const proto of SUPPORTED_COMM_PROTOCOLS) {
    if (proto === normalized || proto.replace(/\./g, '') === normalized.replace(/\./g, '')) {
      return proto;
    }
  }
  return null;
}

function parseCapabilities(raw: unknown): { values: string[]; invalid: string[] } {
  let list: string[] = [];
  if (Array.isArray(raw)) {
    list = raw
      .filter((v) => typeof v === 'string')
      .map((v) => v.trim().toLowerCase())
      .filter(Boolean);
  } else if (typeof raw === 'string') {
    list = raw
      .split(',')
      .map((v) => v.trim().toLowerCase())
      .filter(Boolean);
  }

  const deduped = Array.from(new Set(list));
  const invalid = deduped.filter((c) => !/^[a-z0-9][a-z0-9_:-]{1,48}$/.test(c));
  return { values: deduped.filter((c) => !invalid.includes(c)), invalid };
}

function parseOptionalNumber(raw: unknown): { value: number | null; valid: boolean } {
  if (raw === undefined || raw === null || raw === '') {
    return { value: null, valid: true };
  }
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? { value: raw, valid: true } : { value: null, valid: false };
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return { value: null, valid: true };
    const n = Number(trimmed);
    return Number.isFinite(n) ? { value: n, valid: true } : { value: null, valid: false };
  }
  return { value: null, valid: false };
}

function isSafeHttpUrl(url: string): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateSingleRegistrationRecord(
  rawInput: unknown,
  options: {
    index?: number;
    source: AppRegistrationSource;
    existingAppIds: Set<string>;
    existingPackageIds: Set<string>;
    batchAppIds?: Set<string>;
    batchPackageIds?: Set<string>;
  }
): DualRegistrationFieldValidationResult {
  const index = options.index ?? 0;
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!rawInput || typeof rawInput !== 'object' || Array.isArray(rawInput)) {
    return {
      index,
      valid: false,
      isDuplicate: false,
      errors: ['Record must be a valid JSON object.'],
      warnings: [],
      normalized: null,
      preview: {
        appId: 'Auto-assigned',
        appName: '—',
        packageId: '—',
        platform: '—',
        category: '—',
        environment: '—',
        owner: '—',
        heartbeatIntervalSeconds: null,
        communicationProtocol: '—',
        communicationCapabilities: [],
        satelliteCoordinates: '—',
      },
    };
  }

  const raw = rawInput as DualRegistrationRawInput;

  const rawAppId =
    typeof raw.appId === 'string' && raw.appId.trim()
      ? raw.appId.trim().toUpperCase()
      : typeof raw.appRegistrationId === 'string' && raw.appRegistrationId.trim()
      ? raw.appRegistrationId.trim().toUpperCase()
      : null;

  const appName = typeof raw.appName === 'string' ? raw.appName.trim() : '';
  const packageId =
    typeof raw.packageId === 'string' && raw.packageId.trim()
      ? raw.packageId.trim().toLowerCase()
      : typeof raw.packageIdentity === 'string'
      ? raw.packageIdentity.trim().toLowerCase()
      : '';
  const rawPlatform = raw.platform;
  const category = typeof raw.category === 'string' ? raw.category.trim() : '';
  const rawEnvironment = raw.environment;
  const owner = typeof raw.owner === 'string' ? raw.owner.trim() : '';
  const rawHb = raw.heartbeatIntervalSeconds ?? raw.heartbeatInterval;
  const rawProto = raw.globalCommProtocol ?? raw.communicationProtocol;
  const rawCaps = raw.globalCommCapabilities ?? raw.communicationCapabilities;
  const rawLat = raw.satelliteLatitude;
  const rawLng = raw.satelliteLongitude;
  const appVersion = typeof raw.appVersion === 'string' && raw.appVersion.trim() ? raw.appVersion.trim() : '1.0.0';
  const appUrl = typeof raw.appUrl === 'string' ? raw.appUrl.trim() : '';
  const description = typeof raw.description === 'string' ? raw.description.trim() : '';
  const familyScopeId =
    typeof raw.familyScopeId === 'string' && raw.familyScopeId.trim() ? raw.familyScopeId.trim() : null;

  // Validate optional explicit M2 App ID
  if (rawAppId && !M2_APP_ID_REGEX.test(rawAppId)) {
    errors.push('App ID must start with "M2-" and contain only uppercase letters, digits, "-" or "_" (min 6 chars).');
  }

  // Required fields validation
  if (!appName) {
    errors.push('App Name is required.');
  } else if (appName.length < 2 || appName.length > 100) {
    errors.push('App Name must be between 2 and 100 characters.');
  }

  if (!packageId) {
    errors.push('Package ID is required.');
  } else if (!PACKAGE_ID_REGEX.test(packageId)) {
    errors.push('Package ID must use reverse-domain format (e.g., com.m2.child.tracker).');
  }

  const matchedPlatform = matchPlatform(rawPlatform);
  if (!rawPlatform || String(rawPlatform).trim() === '') {
    errors.push('Platform is required.');
  } else if (!matchedPlatform) {
    errors.push(`Unsupported platform "${String(rawPlatform)}". Supported: ${SUPPORTED_PLATFORMS.join(', ')}.`);
  }

  if (!category) {
    errors.push('Category is required.');
  } else if (category.length > 60) {
    errors.push('Category must be 60 characters or fewer.');
  }

  const matchedEnv = matchEnvironment(rawEnvironment);
  if (!rawEnvironment || String(rawEnvironment).trim() === '') {
    errors.push('Environment is required.');
  } else if (!matchedEnv) {
    errors.push(`Unsupported environment "${String(rawEnvironment)}". Supported: ${SUPPORTED_ENVIRONMENTS.join(', ')}.`);
  }

  if (!owner) {
    errors.push('Owner is required.');
  } else if (owner.length < 2 || owner.length > 120) {
    errors.push('Owner must be between 2 and 120 characters.');
  }

  // Heartbeat Interval (seconds)
  const parsedHb = parseOptionalNumber(rawHb);
  let heartbeatSeconds: number | null = null;
  if (rawHb === undefined || rawHb === null || rawHb === '') {
    errors.push('Heartbeat Interval (seconds) is required.');
  } else if (!parsedHb.valid || parsedHb.value === null) {
    errors.push('Heartbeat Interval must be a valid number of seconds.');
  } else if (parsedHb.value < 5 || parsedHb.value > 3600) {
    errors.push('Heartbeat Interval must be between 5 and 3600 seconds.');
  } else {
    heartbeatSeconds = Math.round(parsedHb.value);
  }

  // Global Communication Protocol
  const matchedProto = matchProtocol(rawProto);
  if (!rawProto || String(rawProto).trim() === '') {
    errors.push('Global Communication Protocol is required.');
  } else if (!matchedProto) {
    errors.push(
      `Unsupported Global Communication Protocol "${String(rawProto)}". Supported: ${SUPPORTED_COMM_PROTOCOLS.join(', ')}.`
    );
  }

  // Global Communication Capabilities
  const parsedCaps = parseCapabilities(rawCaps);
  if (parsedCaps.invalid.length > 0) {
    errors.push(`Invalid communication capabilities: ${parsedCaps.invalid.join(', ')}.`);
  }
  if (parsedCaps.values.length === 0) {
    errors.push('At least one Global Communication Capability is required.');
  } else {
    const unknownCaps = parsedCaps.values.filter((c) => !SUPPORTED_COMM_CAPABILITIES.includes(c));
    if (unknownCaps.length > 0) {
      warnings.push(`Custom communication capabilities detected: ${unknownCaps.join(', ')}.`);
    }
  }

  // Satellite Coordinates (optional pair; both required if either provided)
  const parsedLat = parseOptionalNumber(rawLat);
  const parsedLng = parseOptionalNumber(rawLng);
  if (!parsedLat.valid) {
    errors.push('Satellite Latitude must be a valid number.');
  }
  if (!parsedLng.valid) {
    errors.push('Satellite Longitude must be a valid number.');
  }
  if (parsedLat.value !== null && parsedLng.value === null) {
    errors.push('Satellite Longitude is required when Satellite Latitude is provided.');
  }
  if (parsedLng.value !== null && parsedLat.value === null) {
    errors.push('Satellite Latitude is required when Satellite Longitude is provided.');
  }
  if (parsedLat.value !== null && (parsedLat.value < -90 || parsedLat.value > 90)) {
    errors.push('Satellite Latitude must be between -90 and 90 degrees.');
  }
  if (parsedLng.value !== null && (parsedLng.value < -180 || parsedLng.value > 180)) {
    errors.push('Satellite Longitude must be between -180 and 180 degrees.');
  }

  if (appUrl && !isSafeHttpUrl(appUrl)) {
    errors.push('App URL must start with https:// or http://.');
  }

  // Duplicate detection (against existing registry AND within the same batch)
  let isDuplicate = false;
  let duplicateReason: string | undefined;

  if (rawAppId && options.existingAppIds.has(rawAppId)) {
    isDuplicate = true;
    duplicateReason = `Duplicate App ID "${rawAppId}" already exists in the App Registry.`;
    errors.push(duplicateReason);
  } else if (rawAppId && options.batchAppIds?.has(rawAppId)) {
    isDuplicate = true;
    duplicateReason = `Duplicate App ID "${rawAppId}" appears more than once in this import batch.`;
    errors.push(duplicateReason);
  }

  if (packageId && options.existingPackageIds.has(packageId)) {
    isDuplicate = true;
    const msg = `Duplicate Package ID "${packageId}" is already registered.`;
    duplicateReason = duplicateReason ? `${duplicateReason} ${msg}` : msg;
    errors.push(msg);
  } else if (packageId && options.batchPackageIds?.has(packageId)) {
    isDuplicate = true;
    const msg = `Duplicate Package ID "${packageId}" appears more than once in this import batch.`;
    duplicateReason = duplicateReason ? `${duplicateReason} ${msg}` : msg;
    errors.push(msg);
  }

  // Track batch IDs only after checking duplicates so first occurrence stays valid
  if (rawAppId && options.batchAppIds && !options.batchAppIds.has(rawAppId)) {
    options.batchAppIds.add(rawAppId);
  }
  if (packageId && options.batchPackageIds && !options.batchPackageIds.has(packageId)) {
    options.batchPackageIds.add(packageId);
  }

  const coordsText =
    parsedLat.value !== null && parsedLng.value !== null
      ? `${parsedLat.value.toFixed(4)}, ${parsedLng.value.toFixed(4)}`
      : 'Not configured';

  const valid = errors.length === 0;
  const normalized: NormalizedDualRegistrationInput | null = valid
    ? {
        requestedAppId: rawAppId,
        appName,
        packageIdentity: packageId,
        platform: matchedPlatform!,
        category,
        environment: matchedEnv!,
        owner,
        heartbeatIntervalSeconds: heartbeatSeconds!,
        globalCommProtocol: matchedProto!,
        globalCommCapabilities: parsedCaps.values,
        satelliteLatitude: parsedLat.value,
        satelliteLongitude: parsedLng.value,
        appVersion,
        appUrl,
        description,
        familyScopeId,
        registrationSource: options.source,
      }
    : null;

  return {
    index,
    valid,
    isDuplicate,
    duplicateReason,
    errors,
    warnings,
    normalized,
    preview: {
      appId: rawAppId || 'Auto-assigned (M2-CA-...)',
      appName: appName || '—',
      packageId: packageId || '—',
      platform: matchedPlatform || (rawPlatform ? String(rawPlatform) : '—'),
      category: category || '—',
      environment: matchedEnv || (rawEnvironment ? String(rawEnvironment) : '—'),
      owner: owner || '—',
      heartbeatIntervalSeconds: heartbeatSeconds,
      communicationProtocol: matchedProto || (rawProto ? String(rawProto) : '—'),
      communicationCapabilities: parsedCaps.values,
      satelliteCoordinates: coordsText,
    },
  };
}

export function validateJsonImportPayload(
  rawJsonTextOrData: string | unknown,
  existingAppIds: Set<string>,
  existingPackageIds: Set<string>
): JsonImportValidationReport {
  let parsed: unknown;

  if (typeof rawJsonTextOrData === 'string') {
    const trimmed = rawJsonTextOrData.trim();
    if (!trimmed) {
      return {
        syntaxValid: false,
        syntaxError: 'JSON content is empty. Paste JSON or upload a .json file.',
        isBulk: false,
        totalRecords: 0,
        validRecords: 0,
        invalidRecords: 0,
        duplicateRecords: 0,
        importReadyRecords: 0,
        records: [],
      };
    }
    if (trimmed.length > MAX_JSON_IMPORT_BYTES) {
      return {
        syntaxValid: false,
        syntaxError: 'JSON payload exceeds the maximum allowed size of 1 MB.',
        isBulk: false,
        totalRecords: 0,
        validRecords: 0,
        invalidRecords: 0,
        duplicateRecords: 0,
        importReadyRecords: 0,
        records: [],
      };
    }
    try {
      parsed = JSON.parse(trimmed);
    } catch (err) {
      return {
        syntaxValid: false,
        syntaxError: `Invalid JSON syntax: ${err instanceof Error ? err.message : 'Unable to parse JSON.'}`,
        isBulk: false,
        totalRecords: 0,
        validRecords: 0,
        invalidRecords: 0,
        duplicateRecords: 0,
        importReadyRecords: 0,
        records: [],
      };
    }
  } else {
    parsed = rawJsonTextOrData;
  }

  let items: unknown[];
  let isBulk = false;

  if (Array.isArray(parsed)) {
    items = parsed;
    isBulk = true;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.apps)) {
      items = obj.apps;
      isBulk = true;
    } else if (Array.isArray(obj.records)) {
      items = obj.records;
      isBulk = true;
    } else {
      items = [parsed];
      isBulk = false;
    }
  } else {
    return {
      syntaxValid: false,
      syntaxError: 'JSON root must be an application object or an array of application objects.',
      isBulk: false,
      totalRecords: 0,
      validRecords: 0,
      invalidRecords: 0,
      duplicateRecords: 0,
      importReadyRecords: 0,
      records: [],
    };
  }

  if (items.length === 0) {
    return {
      syntaxValid: false,
      syntaxError: 'JSON array contains no application records.',
      isBulk,
      totalRecords: 0,
      validRecords: 0,
      invalidRecords: 0,
      duplicateRecords: 0,
      importReadyRecords: 0,
      records: [],
    };
  }

  if (items.length > MAX_BULK_RECORDS) {
    return {
      syntaxValid: false,
      syntaxError: `Bulk import exceeds maximum of ${MAX_BULK_RECORDS} records per batch.`,
      isBulk: true,
      totalRecords: items.length,
      validRecords: 0,
      invalidRecords: items.length,
      duplicateRecords: 0,
      importReadyRecords: 0,
      records: [],
    };
  }

  const batchAppIds = new Set<string>();
  const batchPackageIds = new Set<string>();
  const existingUpperIds = new Set(Array.from(existingAppIds).map((id) => id.trim().toUpperCase()));
  const existingLowerPkgs = new Set(Array.from(existingPackageIds).map((p) => p.trim().toLowerCase()));

  const records = items.map((item, idx) =>
    validateSingleRegistrationRecord(item, {
      index: idx,
      source: 'JSON_IMPORT',
      existingAppIds: existingUpperIds,
      existingPackageIds: existingLowerPkgs,
      batchAppIds,
      batchPackageIds,
    })
  );

  const validRecords = records.filter((r) => r.valid).length;
  const duplicateRecords = records.filter((r) => r.isDuplicate).length;
  const invalidRecords = records.filter((r) => !r.valid && !r.isDuplicate).length;

  return {
    syntaxValid: true,
    isBulk,
    totalRecords: records.length,
    validRecords,
    invalidRecords,
    duplicateRecords,
    importReadyRecords: validRecords,
    records,
  };
}

export function buildApiConnectorArtifacts(params: {
  appRegistrationId: string;
  appName: string;
  packageIdentity: string;
  apiBaseEndpoint: string;
  oneTimeAccessToken: string;
  heartbeatIntervalSeconds: number;
  globalCommProtocol: GlobalCommunicationProtocol;
  globalCommCapabilities: string[];
  environment: AppRegistrationEnvironment;
}) {
  const configObj = {
    m2ConnectorVersion: '3.0.0',
    appId: params.appRegistrationId,
    appName: params.appName,
    packageId: params.packageIdentity,
    environment: params.environment,
    apiBaseEndpoint: params.apiBaseEndpoint,
    endpoints: {
      pair: `${params.apiBaseEndpoint}/registration/pair`,
      heartbeat: `${params.apiBaseEndpoint}/apps/${params.appRegistrationId}/heartbeat`,
      location: `${params.apiBaseEndpoint}/tracking/location`,
      status: `${params.apiBaseEndpoint}/apps/${params.appRegistrationId}`,
    },
    globalCommunication: {
      protocol: params.globalCommProtocol,
      capabilities: params.globalCommCapabilities,
    },
    heartbeatIntervalSeconds: params.heartbeatIntervalSeconds,
    auth: {
      type: 'ONE_TIME_PAIRING_TOKEN',
      oneTimeAccessToken: params.oneTimeAccessToken,
      note: 'Exchange once via POST /registration/pair to obtain rotating session credentials.',
    },
  };

  const jsonConfig = JSON.stringify(configObj, null, 2);

  const javascriptSnippet = `// M2 Master Child App Connector (JavaScript)
// App: ${params.appName} (${params.appRegistrationId})
const M2_CONFIG = {
  appId: '${params.appRegistrationId}',
  packageId: '${params.packageIdentity}',
  apiBaseEndpoint: '${params.apiBaseEndpoint}',
  heartbeatIntervalMs: ${params.heartbeatIntervalSeconds * 1000},
  protocol: '${params.globalCommProtocol}',
};

export async function pairWithM2Master(oneTimeToken) {
  const res = await fetch(\`\${M2_CONFIG.apiBaseEndpoint}/registration/pair\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      appId: M2_CONFIG.appId,
      packageId: M2_CONFIG.packageId,
      oneTimeAccessToken: oneTimeToken,
    }),
  });
  if (!res.ok) throw new Error('M2 Master pairing failed');
  return res.json();
}

export async function sendM2Heartbeat(accessToken) {
  return fetch(\`\${M2_CONFIG.apiBaseEndpoint}/apps/\${M2_CONFIG.appId}/heartbeat\`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: \`Bearer \${accessToken}\`,
    },
    body: JSON.stringify({
      latencyMs: 0,
      status: 'HEALTHY',
    }),
  });
}`;

  const typescriptSnippet = `// M2 Master Child App Connector (TypeScript)
// App: ${params.appName} (${params.appRegistrationId})
export interface M2PairResponse {
  success: boolean;
  appId: string;
  sessionAccessToken: string;
  sessionRefreshToken: string;
  pairedAt: string;
}

export const M2_CONFIG = {
  appId: '${params.appRegistrationId}',
  packageId: '${params.packageIdentity}',
  apiBaseEndpoint: '${params.apiBaseEndpoint}',
  heartbeatIntervalMs: ${params.heartbeatIntervalSeconds * 1000},
  protocol: '${params.globalCommProtocol}' as const,
  capabilities: ${JSON.stringify(params.globalCommCapabilities)} as const,
};

export async function pairWithM2Master(oneTimeToken: string): Promise<M2PairResponse> {
  const res = await fetch(\`\${M2_CONFIG.apiBaseEndpoint}/registration/pair\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      appId: M2_CONFIG.appId,
      packageId: M2_CONFIG.packageId,
      oneTimeAccessToken: oneTimeToken,
    }),
  });
  if (!res.ok) throw new Error(\`M2 pairing failed (\${res.status})\`);
  return res.json() as Promise<M2PairResponse>;
}

export async function sendM2Heartbeat(accessToken: string): Promise<Response> {
  return fetch(\`\${M2_CONFIG.apiBaseEndpoint}/apps/\${M2_CONFIG.appId}/heartbeat\`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: \`Bearer \${accessToken}\`,
    },
    body: JSON.stringify({ status: 'HEALTHY' }),
  });
}`;

  return { jsonConfig, javascriptSnippet, typescriptSnippet };
}

export function buildSampleRegistrationJson(mode: 'single' | 'bulk'): string {
  const single = {
    appName: 'M2 SafeRoute Bus Tracker',
    packageId: 'com.m2.child.saferoute',
    platform: 'Android',
    category: 'Tracking & Child Safety',
    environment: 'production',
    owner: 'ops@m2master.example',
    heartbeatIntervalSeconds: 30,
    globalCommProtocol: 'TLS1.3_ZTR',
    globalCommCapabilities: ['heartbeat', 'telemetry', 'location_ingest', 'broadcast_receive'],
    satelliteLatitude: 37.7749,
    satelliteLongitude: -122.4194,
  };

  if (mode === 'single') {
    return JSON.stringify(single, null, 2);
  }

  return JSON.stringify(
    [
      single,
      {
        appName: 'M2 Campus Alert Hub',
        packageId: 'com.m2.child.campusalert',
        platform: 'PWA',
        category: 'Communications',
        environment: 'staging',
        owner: 'alerts@m2master.example',
        heartbeatIntervalSeconds: 45,
        globalCommProtocol: 'WSS_SECURE',
        globalCommCapabilities: ['heartbeat', 'push_alerts', 'status_sync'],
        satelliteLatitude: 51.5074,
        satelliteLongitude: -0.1278,
      },
    ],
    null,
    2
  );
}
