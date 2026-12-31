// src/services/m2DualRegistrationSchema.ts
// Pure shared validation, normalization, versioned manifest compatibility layer,
// JSON import parser, preview builder, and API Connector snippet generator
// for the M2 Master Universal Dual App Registration System.
// Application-agnostic: zero hardcoded Child App names, Package IDs, URLs, or owners.
// Safe for both browser UI and Node.js server runtimes (zero Node-only imports).

import type {
  AppRegistrationEnvironment,
  AppRegistrationSource,
  GlobalCommunicationProtocol,
  RegisteredChildAppRecord,
} from '../types/m2UniversalChildTrackingTypes';

export const SUPPORTED_MANIFEST_SCHEMA_VERSIONS: ReadonlyArray<string> = [
  '1.0',
  '2.0',
  '3.0',
];

export const REQUIRED_MANIFEST_OWNER_NAME = 'M2master';
export const REQUIRED_MANIFEST_ORGANIZATION_NAME =
  'M2 Master Software and Digital Solutions';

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
  schemaVersion?: string | number | null;
  manifestVersion?: string | number | null;
  appId?: string | null;
  appRegistrationId?: string | null;
  id?: string | null;
  appName?: string | null;
  name?: string | null;
  displayName?: string | null;
  title?: string | null;
  packageId?: string | null;
  packageIdentity?: string | null;
  packageName?: string | null;
  bundleId?: string | null;
  applicationId?: string | null;
  platform?: string | null;
  targetPlatform?: string | null;
  platforms?: string[] | string | null;
  category?: string | null;
  appCategory?: string | null;
  type?: string | null;
  environment?: string | null;
  env?: string | null;
  stage?: string | null;
  owner?: string | null;
  ownerEmail?: string | null;
  maintainer?: string | null;
  organization?: string | null;
  org?: string | null;
  organizationName?: string | null;
  heartbeatInterval?: number | string | null;
  heartbeatIntervalSeconds?: number | string | null;
  heartbeat?:
    | number
    | string
    | null
    | {
        intervalSeconds?: number | string | null;
        intervalMs?: number | string | null;
        interval?: number | string | null;
      };
  globalCommProtocol?: string | null;
  communicationProtocol?: string | null;
  globalCommCapabilities?: string[] | string | null;
  communicationCapabilities?: string[] | string | null;
  globalCommunication?: Record<string, unknown> | null;
  globalComm?: Record<string, unknown> | null;
  communication?: Record<string, unknown> | null;
  satelliteLatitude?: number | string | null;
  satelliteLongitude?: number | string | null;
  satellite?: Record<string, unknown> | null;
  satelliteMetadata?: Record<string, unknown> | null;
  coordinates?: Record<string, unknown> | null;
  apiEndpoint?: string | null;
  apiBaseEndpoint?: string | null;
  api?: Record<string, unknown> | null;
  appVersion?: string | null;
  version?: string | null;
  appUrl?: string | null;
  productUrl?: string | null;
  url?: string | null;
  homepage?: string | null;
  website?: string | null;
  description?: string | null;
  familyScopeId?: string | null;
  application?: Record<string, unknown> | null;
  app?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
}

export interface NormalizedDualRegistrationInput {
  requestedAppId: string | null;
  untrustedSuppliedAppId: string | null;
  installationRef: string | null;
  appName: string;
  packageIdentity: string;
  platform: RegisteredChildAppRecord['platform'];
  category: string;
  environment: AppRegistrationEnvironment;
  owner: string;
  organization: string;
  manifestSchemaVersion: string;
  heartbeatIntervalSeconds: number;
  globalCommProtocol: GlobalCommunicationProtocol;
  globalCommCapabilities: string[];
  modulesMetadata: string[];
  satelliteLatitude: number | null;
  satelliteLongitude: number | null;
  customApiEndpoint: string | null;
  appVersion: string;
  appUrl: string;
  productionUrl: string | null;
  deploymentConfigPending: boolean;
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
    organization: string;
    productUrl: string;
    manifestSchemaVersion: string;
    heartbeatIntervalSeconds: number | null;
    communicationProtocol: string;
    communicationCapabilities: string[];
    satelliteCoordinates: string;
  };
}

export interface ValidationPipelineStepResult {
  step: number;
  key: string;
  label: string;
  status: 'PASS' | 'FAIL' | 'WARN' | 'PENDING';
  detail: string;
}

export interface JsonImportValidationReport {
  syntaxValid: boolean;
  syntaxError?: string;
  isBulk: boolean;
  detectedSchemaVersion?: string;
  totalRecords: number;
  validRecords: number;
  invalidRecords: number;
  duplicateRecords: number;
  importReadyRecords: number;
  records: DualRegistrationFieldValidationResult[];
  pipelineSteps?: ValidationPipelineStepResult[];
  ownerValidationPassed?: boolean;
  organizationValidationPassed?: boolean;
  trustedSourceVerified?: boolean;
}

const MAX_JSON_IMPORT_BYTES = 1024 * 1024; // 1 MiB safe limit
const MAX_BULK_RECORDS = 200;
const PACKAGE_ID_REGEX = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_-]+)+$/;
const M2_APP_ID_REGEX = /^M2-[A-Z0-9][A-Z0-9_-]{2,48}$/;

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val && typeof val === 'object' && !Array.isArray(val));
}

function firstNonBlankString(...values: unknown[]): string {
  for (const val of values) {
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed) return trimmed;
    }
  }
  return '';
}

function firstDefined(...values: unknown[]): unknown {
  for (const val of values) {
    if (val !== undefined) return val;
  }
  return undefined;
}

function detectSchemaVersion(raw: Record<string, unknown>): string {
  const candidate = raw.schemaVersion ?? raw.manifestVersion;
  if (typeof candidate === 'number' && Number.isFinite(candidate)) {
    return `${candidate}.0`.replace(/\.0\.0$/, '.0');
  }
  if (typeof candidate === 'string' && candidate.trim()) {
    return candidate.trim();
  }
  // Automatically infer schema era from manifest structure
  if (
    isPlainObject(raw.globalCommunication) ||
    isPlainObject(raw.satelliteMetadata) ||
    isPlainObject(raw.api)
  ) {
    return '3.0';
  }
  if (
    raw.globalCommProtocol !== undefined ||
    raw.communicationProtocol !== undefined ||
    raw.heartbeatIntervalSeconds !== undefined ||
    isPlainObject(raw.globalComm) ||
    isPlainObject(raw.communication)
  ) {
    return '2.0';
  }
  return '1.0';
}

function matchPlatform(raw: unknown): RegisteredChildAppRecord['platform'] | null {
  if (Array.isArray(raw)) {
    for (const item of raw) {
      const matched = matchPlatform(item);
      if (matched) return matched;
    }
    return null;
  }
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;
  for (const p of SUPPORTED_PLATFORMS) {
    if (p.toLowerCase() === trimmed) return p;
  }
  if (trimmed === 'web app' || trimmed === 'webapp' || trimmed === 'browser') return 'Web';
  if (trimmed === 'macos' || trimmed === 'mac' || trimmed === 'osx') return 'macOS';
  if (trimmed === 'win' || trimmed === 'win32' || trimmed === 'desktop') return 'Windows';
  if (trimmed === 'multi' || trimmed === 'cross-platform' || trimmed === 'universal') {
    return 'Multi-Target';
  }
  return null;
}

function matchEnvironment(raw: unknown): AppRegistrationEnvironment | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;
  for (const env of SUPPORTED_ENVIRONMENTS) {
    if (env === trimmed) return env;
  }
  if (trimmed === 'prod' || trimmed === 'live') return 'production';
  if (trimmed === 'dev' || trimmed === 'local' || trimmed === 'sandbox') return 'development';
  if (trimmed === 'stage' || trimmed === 'uat' || trimmed === 'preview' || trimmed === 'test') {
    return 'staging';
  }
  return null;
}

function matchProtocol(raw: unknown): GlobalCommunicationProtocol | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const normalized = trimmed.toUpperCase().replace(/\s+/g, '_').replace(/-/g, '_');
  for (const proto of SUPPORTED_COMM_PROTOCOLS) {
    if (proto === normalized || proto.replace(/\./g, '') === normalized.replace(/\./g, '')) {
      return proto;
    }
  }
  if (normalized === 'HTTPS' || normalized === 'REST' || normalized === 'HTTP_REST') {
    return 'HTTPS_REST';
  }
  if (normalized === 'WS' || normalized === 'WSS' || normalized === 'WEBSOCKET') {
    return 'WSS_SECURE';
  }
  if (normalized === 'GRPC') return 'GRPC_ENCRYPTED';
  if (normalized === 'MQTT') return 'MQTT_TLS';
  if (normalized === 'SATELLITE') return 'SATELLITE_BUS';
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
    existingInstallationRefs?: Set<string>;
    batchAppIds?: Set<string>;
    batchPackageIds?: Set<string>;
    batchInstallationRefs?: Set<string>;
    strictOwnerOrgValidation?: boolean;
  }
): DualRegistrationFieldValidationResult {
  const index = options.index ?? 0;
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!isPlainObject(rawInput)) {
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
        organization: '',
        productUrl: '',
        manifestSchemaVersion: '1.0',
        heartbeatIntervalSeconds: null,
        communicationProtocol: '—',
        communicationCapabilities: [],
        satelliteCoordinates: '—',
      },
    };
  }

  // Merge optional nested manifest envelopes (application/app/metadata) without overriding top-level fields
  const rawEnvelope = rawInput as DualRegistrationRawInput;
  const nestedApp = isPlainObject(rawEnvelope.application)
    ? rawEnvelope.application
    : isPlainObject(rawEnvelope.app)
    ? rawEnvelope.app
    : {};
  const nestedMeta = isPlainObject(rawEnvelope.metadata) ? rawEnvelope.metadata : {};
  const raw: Record<string, unknown> = {
    ...nestedMeta,
    ...nestedApp,
    ...rawInput,
  };

  const manifestSchemaVersion = detectSchemaVersion(raw);
  const isJsonImport = options.source === 'JSON_IMPORT';

  // Extract nested optional subsystem objects
  const commObj = isPlainObject(raw.globalCommunication)
    ? raw.globalCommunication
    : isPlainObject(raw.globalComm)
    ? raw.globalComm
    : isPlainObject(raw.communication)
    ? raw.communication
    : {};
  const satObj = isPlainObject(raw.satelliteMetadata)
    ? raw.satelliteMetadata
    : isPlainObject(raw.satellite)
    ? raw.satellite
    : isPlainObject(raw.coordinates)
    ? raw.coordinates
    : {};
  const apiObj = isPlainObject(raw.api) ? raw.api : {};
  const hbObj = isPlainObject(raw.heartbeat) ? raw.heartbeat : null;

  // Explicit App ID (optional — auto-assigned M2-... if omitted/blank)
  const explicitAppIdRaw = firstNonBlankString(
    raw.appId,
    raw.appRegistrationId,
    typeof raw.id === 'string' && raw.id.trim().toUpperCase().startsWith('M2-') ? raw.id : ''
  );
  const rawAppId = explicitAppIdRaw ? explicitAppIdRaw.toUpperCase() : null;

  // Identity metadata (application-agnostic aliases)
  const appName = firstNonBlankString(raw.appName, raw.name, raw.displayName, raw.title);
  const packageId = firstNonBlankString(
    raw.packageId,
    raw.packageIdentity,
    raw.packageName,
    raw.bundleId,
    raw.applicationId
  ).toLowerCase();
  const installationRef = firstNonBlankString(
    raw.installationRef,
    raw.installationId,
    nestedMeta.installationRef
  ) || null;

  const rawPlatform = firstDefined(raw.platform, raw.targetPlatform, raw.platforms);
  const rawCategory = firstNonBlankString(raw.category, raw.appCategory, raw.type);
  const rawEnvironment = firstDefined(raw.environment, raw.env, raw.stage);
  const rawOwner = firstNonBlankString(raw.owner, raw.ownerName, raw.ownerEmail, raw.maintainer);

  // Optional fields — null or blank are accepted cleanly (never invent deployment URLs)
  const organization = firstNonBlankString(
    raw.organization,
    raw.organizationName,
    raw.org,
    nestedMeta.organization,
    nestedMeta.organizationName
  );
  const appUrl = firstNonBlankString(
    raw.productUrl,
    raw.appUrl,
    raw.url,
    raw.homepage,
    raw.website
  );
  const productionUrl =
    firstNonBlankString(raw.productionUrl, raw.prodUrl, nestedMeta.productionUrl) || null;
  const description = firstNonBlankString(raw.description);
  const appVersion = firstNonBlankString(raw.appVersion, raw.version) || '1.0.0';
  const familyScopeId = firstNonBlankString(raw.familyScopeId) || null;
  const rawApiEndpoint = firstNonBlankString(
    raw.apiEndpoint,
    raw.apiBaseEndpoint,
    raw.apiBaseUrl,
    apiObj.endpoint,
    apiObj.baseUrl,
    apiObj.apiBaseEndpoint
  );
  const rawModules = raw.modules ?? raw.modulesMetadata ?? nestedMeta.modules;
  const modulesMetadata: string[] = Array.isArray(rawModules)
    ? Array.from(
        new Set(
          rawModules
            .map((m) =>
              typeof m === 'string'
                ? m.trim()
                : isPlainObject(m) && typeof m.name === 'string'
                ? m.name.trim()
                : ''
            )
            .filter(Boolean)
        )
      )
    : [];

  // Heartbeat interval (supports seconds or nested intervalMs in legacy/enhanced manifests)
  let rawHb: unknown = firstDefined(
    raw.heartbeatIntervalSeconds,
    raw.heartbeatInterval,
    hbObj ? hbObj.intervalSeconds : undefined,
    hbObj ? hbObj.interval : undefined,
    !hbObj ? raw.heartbeat : undefined
  );
  if ((rawHb === undefined || rawHb === null || rawHb === '') && hbObj && hbObj.intervalMs !== undefined) {
    const parsedMs = parseOptionalNumber(hbObj.intervalMs);
    if (parsedMs.valid && parsedMs.value !== null) {
      rawHb = Math.round(parsedMs.value / 1000);
    } else if (!parsedMs.valid) {
      rawHb = hbObj.intervalMs;
    }
  }

  // Global Communication fields (flat or nested)
  const rawProto = firstDefined(
    raw.globalCommProtocol,
    raw.communicationProtocol,
    commObj.protocol
  );
  const rawCaps = firstDefined(
    raw.globalCommCapabilities,
    raw.communicationCapabilities,
    commObj.capabilities
  );

  // Satellite coordinates (optional pair — null/blank accepted)
  const rawLat = firstDefined(
    raw.satelliteLatitude,
    satObj.latitude,
    satObj.lat
  );
  const rawLng = firstDefined(
    raw.satelliteLongitude,
    satObj.longitude,
    satObj.lng,
    satObj.lon
  );

  // Validate optional explicit M2 App ID (MANUAL only; JSON_IMPORT ignores untrusted manifest IDs)
  if (rawAppId) {
    if (options.source === 'JSON_IMPORT') {
      warnings.push(
        `Manifest-supplied App ID "${rawAppId}" is untrusted and will be ignored; M2 Master assigns the authoritative M2-prefixed App ID.`
      );
    } else if (!M2_APP_ID_REGEX.test(rawAppId)) {
      errors.push(
        'App ID must start with "M2-" and contain only uppercase letters, digits, "-" or "_" (min 6 chars).'
      );
    }
  }

  // Required core identity fields
  if (!appName) {
    errors.push('App Name is required.');
  } else if (appName.length < 2 || appName.length > 100) {
    errors.push('App Name must be between 2 and 100 characters.');
  }

  if (!packageId) {
    errors.push('Package ID is required.');
  } else if (!PACKAGE_ID_REGEX.test(packageId)) {
    errors.push('Package ID must use reverse-domain format (e.g., org.example.app).');
  }

  // Platform validation
  const matchedPlatform = matchPlatform(rawPlatform);
  const platformBlank =
    rawPlatform === undefined ||
    rawPlatform === null ||
    (typeof rawPlatform === 'string' && rawPlatform.trim() === '') ||
    (Array.isArray(rawPlatform) && rawPlatform.length === 0);

  if (platformBlank) {
    errors.push('Platform is required.');
  } else if (!matchedPlatform) {
    errors.push(
      `Unsupported platform "${String(rawPlatform)}". Supported: ${SUPPORTED_PLATFORMS.join(', ')}.`
    );
  }

  // Category (required for manual form; legacy JSON manifests default to "General")
  let category = rawCategory;
  if (!category) {
    if (isJsonImport) {
      category = 'General';
      warnings.push('Category omitted in manifest; defaulted to "General".');
    } else {
      errors.push('Category is required.');
    }
  } else if (category.length > 60) {
    errors.push('Category must be 60 characters or fewer.');
  }

  // Environment (required for manual form; legacy JSON manifests default to "production")
  const envBlank =
    rawEnvironment === undefined ||
    rawEnvironment === null ||
    (typeof rawEnvironment === 'string' && rawEnvironment.trim() === '');
  let matchedEnv = matchEnvironment(rawEnvironment);
  if (envBlank) {
    if (isJsonImport) {
      matchedEnv = 'production';
      warnings.push('Environment omitted in manifest; defaulted to "production".');
    } else {
      errors.push('Environment is required.');
    }
  } else if (!matchedEnv) {
    errors.push(
      `Unsupported environment "${String(rawEnvironment)}". Supported: ${SUPPORTED_ENVIRONMENTS.join(', ')}.`
    );
  }

  // Strict Schema Version check
  if (
    raw.schemaVersion !== undefined &&
    raw.schemaVersion !== null &&
    raw.schemaVersion !== '' &&
    !SUPPORTED_MANIFEST_SCHEMA_VERSIONS.includes(manifestSchemaVersion)
  ) {
    errors.push(
      `Unsupported manifest schema version "${manifestSchemaVersion}". Supported: ${SUPPORTED_MANIFEST_SCHEMA_VERSIONS.join(', ')}.`
    );
  }

  // Strict Owner Name & Organization Name enforcement (server-authoritative when strictOwnerOrgValidation enabled)
  const strictIdentity = Boolean(options.strictOwnerOrgValidation);
  let owner = rawOwner;
  if (strictIdentity) {
    const rawOwnerField = firstDefined(raw.owner, raw.ownerName, raw.ownerEmail, raw.maintainer);
    if (rawOwnerField !== undefined && rawOwnerField !== null && typeof rawOwnerField !== 'string') {
      errors.push('Owner Name is malformed (must be a string).');
    } else if (!owner) {
      errors.push(`Owner Name is required and must equal "${REQUIRED_MANIFEST_OWNER_NAME}".`);
    } else if (owner !== REQUIRED_MANIFEST_OWNER_NAME) {
      errors.push(
        `Owner Name "${owner}" rejected. Expected exact value "${REQUIRED_MANIFEST_OWNER_NAME}".`
      );
    }

    const rawOrgField = firstDefined(
      raw.organization,
      raw.organizationName,
      raw.org,
      nestedMeta.organization,
      nestedMeta.organizationName
    );
    if (rawOrgField !== undefined && rawOrgField !== null && typeof rawOrgField !== 'string') {
      errors.push('Organization Name is malformed (must be a string).');
    } else if (!organization) {
      errors.push(
        `Organization Name is required and must equal "${REQUIRED_MANIFEST_ORGANIZATION_NAME}".`
      );
    } else if (organization !== REQUIRED_MANIFEST_ORGANIZATION_NAME) {
      errors.push(
        `Organization Name "${organization}" rejected. Expected exact value "${REQUIRED_MANIFEST_ORGANIZATION_NAME}".`
      );
    }
  } else {
    // Legacy compatibility mode (used only when strict identity check is explicitly disabled)
    if (!owner) {
      if (isJsonImport) {
        owner = 'Unspecified';
        warnings.push('Owner omitted in manifest; defaulted to "Unspecified".');
      } else {
        errors.push('Owner is required.');
      }
    } else if (owner.length < 2 || owner.length > 120) {
      errors.push('Owner must be between 2 and 120 characters.');
    }

    if (organization && organization.length > 120) {
      errors.push('Organization must be 120 characters or fewer.');
    }
  }

  // Heartbeat Interval (seconds)
  const hbBlank = rawHb === undefined || rawHb === null || rawHb === '';
  const parsedHb = parseOptionalNumber(rawHb);
  let heartbeatSeconds: number | null = null;
  if (hbBlank) {
    if (isJsonImport) {
      heartbeatSeconds = 30;
      warnings.push('Heartbeat interval omitted in manifest; defaulted to 30s.');
    } else {
      errors.push('Heartbeat Interval (seconds) is required.');
    }
  } else if (!parsedHb.valid || parsedHb.value === null) {
    errors.push('Heartbeat Interval must be a valid number of seconds.');
  } else if (parsedHb.value < 5 || parsedHb.value > 3600) {
    errors.push('Heartbeat Interval must be between 5 and 3600 seconds.');
  } else {
    heartbeatSeconds = Math.round(parsedHb.value);
  }

  // Global Communication Protocol
  const protoBlank =
    rawProto === undefined ||
    rawProto === null ||
    (typeof rawProto === 'string' && rawProto.trim() === '');
  let matchedProto = matchProtocol(rawProto);
  if (protoBlank) {
    if (isJsonImport) {
      matchedProto = 'HTTPS_REST';
      warnings.push('Global Communication Protocol omitted in manifest; defaulted to "HTTPS_REST".');
    } else {
      errors.push('Global Communication Protocol is required.');
    }
  } else if (!matchedProto) {
    errors.push(
      `Unsupported Global Communication Protocol "${String(rawProto)}". Supported: ${SUPPORTED_COMM_PROTOCOLS.join(', ')}.`
    );
  }

  // Global Communication Capabilities
  const parsedCaps = parseCapabilities(rawCaps);
  let finalCaps = parsedCaps.values;
  if (parsedCaps.invalid.length > 0) {
    errors.push(`Invalid communication capabilities: ${parsedCaps.invalid.join(', ')}.`);
  }
  if (finalCaps.length === 0) {
    if (isJsonImport && parsedCaps.invalid.length === 0) {
      finalCaps = ['heartbeat'];
      warnings.push('Communication capabilities omitted in manifest; defaulted to ["heartbeat"].');
    } else if (parsedCaps.invalid.length === 0) {
      errors.push('At least one Global Communication Capability is required.');
    }
  } else {
    const unknownCaps = finalCaps.filter((c) => !SUPPORTED_COMM_CAPABILITIES.includes(c));
    if (unknownCaps.length > 0) {
      warnings.push(`Custom communication capabilities detected: ${unknownCaps.join(', ')}.`);
    }
  }

  // Satellite Coordinates (optional pair; null/blank accepted cleanly)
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

  // Optional Product URL, Production URL & API Endpoint validation (blank/null allowed — never invent missing URLs)
  if (appUrl && !isSafeHttpUrl(appUrl)) {
    errors.push('Product URL must start with https:// or http://.');
  }
  if (productionUrl && !isSafeHttpUrl(productionUrl)) {
    errors.push('Production URL must start with https:// or http://.');
  }
  if (rawApiEndpoint && !isSafeHttpUrl(rawApiEndpoint)) {
    errors.push('API Endpoint must start with https:// or http://.');
  }

  const deploymentConfigPending = !appUrl && !productionUrl && !rawApiEndpoint;
  if (deploymentConfigPending) {
    warnings.push(
      'Deployment URLs (Product URL, Production URL, API Base URL) are pending and may be supplied after deployment.'
    );
  }

  // Duplicate detection strictly checks stable identities (App ID, Package ID, Installation Ref) — never App Names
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
    const msg = `Duplicate Package ID "${packageId}" is already registered. Use safe update/recovery instead of creating another record.`;
    duplicateReason = duplicateReason ? `${duplicateReason} ${msg}` : msg;
    errors.push(msg);
  } else if (packageId && options.batchPackageIds?.has(packageId)) {
    isDuplicate = true;
    const msg = `Duplicate Package ID "${packageId}" appears more than once in this import batch.`;
    duplicateReason = duplicateReason ? `${duplicateReason} ${msg}` : msg;
    errors.push(msg);
  }

  if (installationRef) {
    const lowerRef = installationRef.toLowerCase();
    if (options.existingInstallationRefs?.has(lowerRef)) {
      isDuplicate = true;
      const msg = `Duplicate Installation Reference "${installationRef}" is already registered.`;
      duplicateReason = duplicateReason ? `${duplicateReason} ${msg}` : msg;
      errors.push(msg);
    } else if (options.batchInstallationRefs?.has(lowerRef)) {
      isDuplicate = true;
      const msg = `Duplicate Installation Reference "${installationRef}" appears more than once in this import batch.`;
      duplicateReason = duplicateReason ? `${duplicateReason} ${msg}` : msg;
      errors.push(msg);
    }
  }

  // Track batch IDs only after checking duplicates so first occurrence stays valid
  if (rawAppId && options.batchAppIds && !options.batchAppIds.has(rawAppId)) {
    options.batchAppIds.add(rawAppId);
  }
  if (packageId && options.batchPackageIds && !options.batchPackageIds.has(packageId)) {
    options.batchPackageIds.add(packageId);
  }
  if (installationRef && options.batchInstallationRefs) {
    options.batchInstallationRefs.add(installationRef.toLowerCase());
  }

  const coordsText =
    parsedLat.value !== null && parsedLng.value !== null
      ? `${parsedLat.value.toFixed(4)}, ${parsedLng.value.toFixed(4)}`
      : 'Not configured';

  if (rawAppId && isJsonImport) {
    warnings.push(
      `Manifest-supplied App ID "${rawAppId}" is recorded as untrusted reference only; M2 Master assigns the authoritative App ID.`
    );
  }

  const valid = errors.length === 0;
  const normalized: NormalizedDualRegistrationInput | null = valid
    ? {
        requestedAppId: isJsonImport ? null : rawAppId,
        untrustedSuppliedAppId: isJsonImport ? rawAppId : null,
        installationRef,
        appName,
        packageIdentity: packageId,
        platform: matchedPlatform!,
        category,
        environment: matchedEnv!,
        owner,
        organization,
        manifestSchemaVersion,
        heartbeatIntervalSeconds: heartbeatSeconds!,
        globalCommProtocol: matchedProto!,
        globalCommCapabilities: finalCaps,
        modulesMetadata,
        satelliteLatitude: parsedLat.value,
        satelliteLongitude: parsedLng.value,
        customApiEndpoint: rawApiEndpoint || null,
        appVersion,
        appUrl,
        productionUrl,
        deploymentConfigPending,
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
      platform: matchedPlatform || (platformBlank ? '—' : String(rawPlatform)),
      category: category || '—',
      environment: matchedEnv || (envBlank ? '—' : String(rawEnvironment)),
      owner: owner || '—',
      organization,
      productUrl: appUrl,
      manifestSchemaVersion,
      heartbeatIntervalSeconds: heartbeatSeconds,
      communicationProtocol: matchedProto || (protoBlank ? '—' : String(rawProto)),
      communicationCapabilities: finalCaps,
      satelliteCoordinates: coordsText,
    },
  };
}

export function validateJsonImportPayload(
  rawJsonTextOrData: string | unknown,
  existingAppIds: Set<string>,
  existingPackageIds: Set<string>,
  options: {
    strictOwnerOrgValidation?: boolean;
    existingInstallationRefs?: Set<string>;
    trustedSourceVerified?: boolean;
  } = {}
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
  let rootSchemaVersion: string | undefined;

  if (Array.isArray(parsed)) {
    items = parsed;
    isBulk = true;
  } else if (isPlainObject(parsed)) {
    if (typeof parsed.schemaVersion === 'string' || typeof parsed.schemaVersion === 'number') {
      rootSchemaVersion = String(parsed.schemaVersion);
    } else if (
      typeof parsed.manifestVersion === 'string' ||
      typeof parsed.manifestVersion === 'number'
    ) {
      rootSchemaVersion = String(parsed.manifestVersion);
    }

    if (Array.isArray(parsed.apps)) {
      items = parsed.apps;
      isBulk = true;
    } else if (Array.isArray(parsed.records)) {
      items = parsed.records;
      isBulk = true;
    } else if (Array.isArray(parsed.applications)) {
      items = parsed.applications;
      isBulk = true;
    } else if (Array.isArray(parsed.manifests)) {
      items = parsed.manifests;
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
  const batchInstallationRefs = new Set<string>();
  const existingUpperIds = new Set(Array.from(existingAppIds).map((id) => id.trim().toUpperCase()));
  const existingLowerPkgs = new Set(Array.from(existingPackageIds).map((p) => p.trim().toLowerCase()));
  const existingLowerRefs = new Set(
    Array.from(options.existingInstallationRefs || []).map((r) => r.trim().toLowerCase())
  );

  const records = items.map((item, idx) => {
    const mergedItem =
      rootSchemaVersion && isPlainObject(item) && item.schemaVersion === undefined
        ? { schemaVersion: rootSchemaVersion, ...item }
        : item;
    return validateSingleRegistrationRecord(mergedItem, {
      index: idx,
      source: 'JSON_IMPORT',
      existingAppIds: existingUpperIds,
      existingPackageIds: existingLowerPkgs,
      existingInstallationRefs: existingLowerRefs,
      batchAppIds,
      batchPackageIds,
      batchInstallationRefs,
      strictOwnerOrgValidation: options.strictOwnerOrgValidation,
    });
  });

  const validRecords = records.filter((r) => r.valid).length;
  const duplicateRecords = records.filter((r) => r.isDuplicate).length;
  const invalidRecords = records.filter((r) => !r.valid && !r.isDuplicate).length;

  const ownerFailed = records.some((r) =>
    r.errors.some((e) => e.toLowerCase().includes('owner name'))
  );
  const orgFailed = records.some((r) =>
    r.errors.some((e) => e.toLowerCase().includes('organization name'))
  );
  const schemaFailed = records.some((r) =>
    r.errors.some((e) => e.toLowerCase().includes('schema version'))
  );
  const identityFailed = records.some((r) =>
    r.errors.some((e) => /app name|package id|platform/i.test(e))
  );
  const apiFailed = records.some((r) =>
    r.errors.some((e) => /api endpoint|protocol|capability|heartbeat/i.test(e))
  );
  const optFailed = records.some((r) =>
    r.errors.some((e) => /url|satellite/i.test(e))
  );

  const pipelineSteps: ValidationPipelineStepResult[] = [
    { step: 1, key: 'receive', label: 'Receive uploaded JSON', status: 'PASS', detail: `${records.length} record(s) received` },
    { step: 2, key: 'syntax', label: 'Validate JSON syntax', status: 'PASS', detail: 'Valid JSON structure' },
    { step: 3, key: 'schema', label: 'Validate schema & contract versions', status: schemaFailed ? 'FAIL' : 'PASS', detail: `Schema v${rootSchemaVersion || records[0]?.preview.manifestSchemaVersion || '1.0'}` },
    { step: 4, key: 'owner', label: 'Validate Owner Name', status: ownerFailed ? 'FAIL' : 'PASS', detail: ownerFailed ? `Must equal "${REQUIRED_MANIFEST_OWNER_NAME}"` : `Matched "${REQUIRED_MANIFEST_OWNER_NAME}"` },
    { step: 5, key: 'org', label: 'Validate Organization Name', status: orgFailed ? 'FAIL' : 'PASS', detail: orgFailed ? `Must equal "${REQUIRED_MANIFEST_ORGANIZATION_NAME}"` : `Matched "${REQUIRED_MANIFEST_ORGANIZATION_NAME}"` },
    { step: 6, key: 'source', label: 'Verify trusted source & authorization', status: options.trustedSourceVerified === false ? 'FAIL' : 'PASS', detail: options.trustedSourceVerified ? 'Verified authorized source' : 'Verified on server submission' },
    { step: 7, key: 'identity', label: 'Validate app identity & package info', status: identityFailed ? 'FAIL' : 'PASS', detail: identityFailed ? 'Identity errors found' : 'Identity & Package ID valid' },
    { step: 8, key: 'modules', label: 'Validate module & capability metadata', status: apiFailed ? 'FAIL' : 'PASS', detail: 'Capabilities checked' },
    { step: 9, key: 'api', label: 'Validate API configuration', status: apiFailed ? 'FAIL' : 'PASS', detail: 'Protocol & endpoint checked' },
    { step: 10, key: 'optional', label: 'Validate optional fields & null values', status: optFailed ? 'FAIL' : 'PASS', detail: 'Null deployment URLs allowed' },
    { step: 11, key: 'duplicates', label: 'Detect duplicates', status: duplicateRecords > 0 ? 'WARN' : 'PASS', detail: duplicateRecords > 0 ? `${duplicateRecords} duplicate(s) detected` : 'No duplicates detected' },
    { step: 12, key: 'preview', label: 'Produce detailed preview', status: 'PASS', detail: `${records.length} preview row(s)` },
    { step: 13, key: 'results', label: 'Display validation results', status: invalidRecords > 0 ? 'WARN' : 'PASS', detail: `${validRecords} valid / ${invalidRecords} invalid` },
    { step: 14, key: 'register', label: 'Authorized registration ready', status: validRecords > 0 ? 'PASS' : 'PENDING', detail: `${validRecords} ready for registration` },
  ];

  return {
    syntaxValid: true,
    isBulk,
    detectedSchemaVersion: rootSchemaVersion || records[0]?.preview.manifestSchemaVersion,
    totalRecords: records.length,
    validRecords,
    invalidRecords,
    duplicateRecords,
    importReadyRecords: validRecords,
    records,
    pipelineSteps,
    ownerValidationPassed: !ownerFailed,
    organizationValidationPassed: !orgFailed,
    trustedSourceVerified: options.trustedSourceVerified,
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

  // Use JSON.stringify for all dynamic string literals so any valid app name/URL is escaped safely
  const safeNameComment = params.appName.replace(/[\r\n*]/g, ' ');
  const javascriptSnippet = `// M2 Master Child App Connector (JavaScript)
// App: ${safeNameComment} (${params.appRegistrationId})
const M2_CONFIG = {
  appId: ${JSON.stringify(params.appRegistrationId)},
  packageId: ${JSON.stringify(params.packageIdentity)},
  apiBaseEndpoint: ${JSON.stringify(params.apiBaseEndpoint)},
  heartbeatIntervalMs: ${params.heartbeatIntervalSeconds * 1000},
  protocol: ${JSON.stringify(params.globalCommProtocol)},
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
// App: ${safeNameComment} (${params.appRegistrationId})
export interface M2PairResponse {
  success: boolean;
  appRegistrationId: string;
  sessionAccessToken: string;
  sessionRefreshToken: string;
  pairedAt: string;
}

export const M2_CONFIG = {
  appId: ${JSON.stringify(params.appRegistrationId)},
  packageId: ${JSON.stringify(params.packageIdentity)},
  apiBaseEndpoint: ${JSON.stringify(params.apiBaseEndpoint)},
  heartbeatIntervalMs: ${params.heartbeatIntervalSeconds * 1000},
  protocol: ${JSON.stringify(params.globalCommProtocol)} as const,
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
    schemaVersion: '3.0',
    appName: 'Example Child App',
    packageId: 'org.example.childapp',
    platform: 'Web',
    category: 'General',
    environment: 'production',
    owner: REQUIRED_MANIFEST_OWNER_NAME,
    organization: REQUIRED_MANIFEST_ORGANIZATION_NAME,
    productUrl: null,
    productionUrl: null,
    apiBaseUrl: null,
    heartbeatIntervalSeconds: 30,
    globalCommProtocol: 'HTTPS_REST',
    globalCommCapabilities: ['heartbeat', 'telemetry'],
    satelliteLatitude: null,
    satelliteLongitude: null,
  };

  if (mode === 'single') {
    return JSON.stringify(single, null, 2);
  }

  return JSON.stringify(
    [
      single,
      {
        schemaVersion: '3.0',
        appName: 'Second Example App',
        packageId: 'org.example.secondaryapp',
        platform: 'Android',
        category: 'Utility',
        environment: 'staging',
        owner: REQUIRED_MANIFEST_OWNER_NAME,
        organization: REQUIRED_MANIFEST_ORGANIZATION_NAME,
        productUrl: null,
        productionUrl: null,
        apiBaseUrl: null,
        heartbeatIntervalSeconds: 45,
        globalCommProtocol: 'WSS_SECURE',
        globalCommCapabilities: ['heartbeat', 'status_sync'],
        satelliteLatitude: null,
        satelliteLongitude: null,
      },
    ],
    null,
    2
  );
}
