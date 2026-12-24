// src/server/m2MasterApiConfig.ts
// CMD-M2-MASTER-API-001 — Authoritative Backend Environment, Hosting & Security Configuration
// Reuses existing AWS Elastic Beanstalk & Encrypted Vault conventions without duplicating infrastructure.
// Enforces explicit persistent EFS storage and stable externally supplied keys in production
// with zero random in-memory fallback in production.

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export type PermanentApiUrlClassification =
  | 'PERMANENT_CONFIGURED'
  | 'EPHEMERAL_PREVIEW_REJECTED'
  | 'UNCONFIGURED';

export type PersistentBackingTarget =
  | 'AMAZON_EFS'
  | 'CUSTOM_SERVER_DIR'
  | 'LOCAL_EPHEMERAL_DEV';

export interface M2MasterEnvironmentReport {
  nodeEnv: 'development' | 'production' | 'test';
  isProduction: boolean;
  port: number;
  trustProxyEnabled: boolean;
  requireHttps: boolean;
  permanentApiBaseUrl: string | null;
  permanentApiConfigured: boolean;
  permanentApiUrlStatus: PermanentApiUrlClassification;
  permanentApiUrlNotice: string;
  allowedCorsOrigins: string[];
  wildcardCorsRejected: boolean;
  previewCorsOriginsRejected: string[];
  replayWindowSeconds: number;
  rateLimitPerMinute: number;
  vaultDir: string;
  explicitVaultDirConfigured: boolean;
  backingTarget: PersistentBackingTarget;
  efsFileSystemId: string | null;
  efsFileSystemIdConfigured: boolean;
  stableEncryptionKeyConfigured: boolean;
  stableSigningSecretConfigured: boolean;
  ephemeralKeyFallbackActive: boolean;
  explicitOwnerPasswordConfigured: boolean;
  awsSecretsManagerEnabled: boolean;
  awsMasterSecretName: string;
  awsRegion: string;
  externalDatabaseConfigured: boolean;
  externalDatabaseEngine: string | null;
  elasticBeanstalkDetected: {
    procfilePresent: boolean;
    predeployHookPresent: boolean;
    predeployHookExecutable: boolean;
    predeployEfsHookPresent: boolean;
    predeployEfsHookExecutable: boolean;
    ebextensionsEfsPresent: boolean;
    ebextensionsAlbPresent: boolean;
    nginxProxyConfigPresent: boolean;
    nginxHttpConfigPresent: boolean;
    ebignorePresent: boolean;
    distBundlePresent: boolean;
    frontendBundlePresent: boolean;
    ebReady: boolean;
  };
  efsMountRequired: boolean;
  warnings: string[];
  validationErrors: string[];
}

// Ephemeral preview host patterns that MUST NEVER be treated as permanent production endpoints
const EPHEMERAL_PREVIEW_HOST_PATTERNS = [
  /\.run\.app$/i,
  /^ais-dev-/i,
  /^ais-pre-/i,
  /\.webcontainer\.io$/i,
  /\.stackblitz\.io$/i,
  /\.codesandbox\.io$/i,
  /\.ngrok(-free)?\.app$/i,
  /\.loca\.lt$/i,
];

let devEphemeralSigningKey: string | null = null;
let devEphemeralVaultKey: string | null = null;

export function isEphemeralPreviewHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  if (!host) return false;
  return EPHEMERAL_PREVIEW_HOST_PATTERNS.some((rx) => rx.test(host));
}

export function isPlaceholderValue(val: string | undefined): boolean {
  if (!val) return true;
  const trimmed = val.trim();
  if (!trimmed) return true;
  return (
    trimmed.startsWith('CHANGE_THIS') ||
    trimmed.startsWith('MY_') ||
    trimmed === 'M2OwnerMaster2026!'
  );
}

export function isStrongSecret(val: string | undefined, minLength: number = 32): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  return trimmed.length >= minLength && !isPlaceholderValue(trimmed);
}

export function hasStableExternalEncryptionKey(): boolean {
  const isProd = (process.env.NODE_ENV || 'development').trim().toLowerCase() === 'production';
  const minLen = isProd ? 32 : 16;
  return (
    isStrongSecret(process.env.M2_VAULT_MASTER_KEY, minLen) ||
    isStrongSecret(process.env.M2_MASTER_API_SIGNING_SECRET, minLen)
  );
}

export function hasStableExternalSigningSecret(): boolean {
  const isProd = (process.env.NODE_ENV || 'development').trim().toLowerCase() === 'production';
  const minLen = isProd ? 32 : 16;
  return (
    isStrongSecret(process.env.M2_MASTER_API_SIGNING_SECRET, minLen) ||
    isStrongSecret(process.env.M2_VAULT_MASTER_KEY, minLen)
  );
}

/**
 * Resolves AES-256-GCM Vault encryption secret.
 * CRITICAL: Production strictly rejects missing/placeholder keys and NEVER falls back to random memory.
 */
export function getVaultEncryptionSecret(devVaultDir?: string): string {
  const nodeEnv = (process.env.NODE_ENV || 'development').trim().toLowerCase();
  const isProd = nodeEnv === 'production';
  const minLen = isProd ? 32 : 16;

  const vaultKey = process.env.M2_VAULT_MASTER_KEY?.trim();
  if (vaultKey && vaultKey.length >= minLen && !isPlaceholderValue(vaultKey)) {
    return vaultKey;
  }

  const signingFallback = process.env.M2_MASTER_API_SIGNING_SECRET?.trim();
  if (!isProd && signingFallback && signingFallback.length >= minLen && !isPlaceholderValue(signingFallback)) {
    return signingFallback;
  }

  if (isProd) {
    throw new Error(
      'M2_PRODUCTION_KEY_REQUIRED: M2_VAULT_MASTER_KEY (>=32 chars) must be explicitly supplied in production. Ephemeral in-memory encryption keys are prohibited.'
    );
  }

  if (devVaultDir) {
    try {
      const devKeyFile = path.join(devVaultDir, '.dev_master_vault.key');
      if (fs.existsSync(devKeyFile)) {
        const stored = fs.readFileSync(devKeyFile, 'utf8').trim();
        if (stored.length >= 32) return stored;
      }
      if (!fs.existsSync(devVaultDir)) {
        fs.mkdirSync(devVaultDir, { recursive: true, mode: 0o700 });
      }
      const generated = crypto.randomBytes(32).toString('hex');
      fs.writeFileSync(devKeyFile, generated, { mode: 0o600 });
      return generated;
    } catch {
      // Fallback to dev in-memory key if disk is read-only
    }
  }

  if (!devEphemeralVaultKey) {
    devEphemeralVaultKey = crypto.randomBytes(32).toString('hex');
  }
  return devEphemeralVaultKey;
}

/**
 * Resolves HMAC-SHA256 Bearer signing secret.
 * CRITICAL: Production strictly requires an explicit externally supplied secret (no ephemeral fallback).
 */
export function getMasterApiSigningSecret(): string {
  const nodeEnv = (process.env.NODE_ENV || 'development').trim().toLowerCase();
  const isProd = nodeEnv === 'production';
  const minLen = isProd ? 32 : 16;

  const configured = process.env.M2_MASTER_API_SIGNING_SECRET?.trim();
  if (configured && configured.length >= minLen && !isPlaceholderValue(configured)) {
    return configured;
  }

  const vaultKey = process.env.M2_VAULT_MASTER_KEY?.trim();
  if (!isProd && vaultKey && vaultKey.length >= minLen && !isPlaceholderValue(vaultKey)) {
    return vaultKey;
  }

  if (isProd) {
    throw new Error(
      'M2_PRODUCTION_SIGNING_KEY_REQUIRED: M2_MASTER_API_SIGNING_SECRET (>=32 chars) must be explicitly supplied in production. Ephemeral signing keys are prohibited.'
    );
  }

  if (!devEphemeralSigningKey) {
    devEphemeralSigningKey = crypto.randomBytes(32).toString('hex');
  }
  return devEphemeralSigningKey;
}

export function resolvePersistentVaultDir(customDir?: string): {
  vaultDir: string;
  explicitVaultDirConfigured: boolean;
  backingTarget: PersistentBackingTarget;
} {
  const rawExplicit = (
    customDir ||
    process.env.M2_MASTER_DATA_DIR ||
    process.env.M2_VAULT_DIR ||
    ''
  ).trim();

  const explicitVaultDirConfigured = Boolean(
    customDir?.trim() ||
      process.env.M2_MASTER_DATA_DIR?.trim() ||
      process.env.M2_VAULT_DIR?.trim()
  );

  const vaultDir = path.resolve(rawExplicit || './.m2_runtime_vault');
  const efsConfigured = Boolean(process.env.M2_EFS_FILE_SYSTEM_ID?.trim());

  let backingTarget: PersistentBackingTarget = 'LOCAL_EPHEMERAL_DEV';
  if (vaultDir.startsWith('/mnt/efs') || (explicitVaultDirConfigured && efsConfigured)) {
    backingTarget = 'AMAZON_EFS';
  } else if (explicitVaultDirConfigured) {
    backingTarget = 'CUSTOM_SERVER_DIR';
  }

  return {
    vaultDir,
    explicitVaultDirConfigured,
    backingTarget,
  };
}

export function classifyPermanentApiBaseUrl(rawUrl?: string | null): {
  configured: boolean;
  url: string | null;
  status: PermanentApiUrlClassification;
  notice: string;
} {
  const trimmed = rawUrl?.trim();
  if (!trimmed || trimmed === 'MY_APP_URL' || trimmed === 'UNCONFIGURED') {
    return {
      configured: false,
      url: null,
      status: 'UNCONFIGURED',
      notice:
        'M2_PERMANENT_API_BASE_URL is not configured. Child Apps must be pointed to your custom HTTPS domain once deployed to AWS Elastic Beanstalk.',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      configured: false,
      url: null,
      status: 'UNCONFIGURED',
      notice: 'M2_PERMANENT_API_BASE_URL is not a valid URL.',
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (isEphemeralPreviewHostname(host)) {
    return {
      configured: false,
      url: null,
      status: 'EPHEMERAL_PREVIEW_REJECTED',
      notice:
        'Google AI Studio / ephemeral preview URLs cannot be used as permanent Child App API endpoints.',
    };
  }

  if (parsed.protocol !== 'https:' && host !== 'localhost' && host !== '127.0.0.1') {
    return {
      configured: false,
      url: null,
      status: 'UNCONFIGURED',
      notice: 'Permanent external API endpoints must enforce https:// protocol.',
    };
  }

  return {
    configured: true,
    url: parsed.origin,
    status: 'PERMANENT_CONFIGURED',
    notice: 'Authorized permanent HTTPS API domain configured.',
  };
}

function inspectCorsOriginsDetailed(nodeEnv: string): {
  allowedCorsOrigins: string[];
  wildcardCorsRejected: boolean;
  previewCorsOriginsRejected: string[];
} {
  const raw = process.env.M2_ALLOWED_CORS_ORIGINS?.trim();
  if (!raw) {
    return {
      allowedCorsOrigins: nodeEnv !== 'production' ? ['http://localhost:3000', 'http://127.0.0.1:3000'] : [],
      wildcardCorsRejected: false,
      previewCorsOriginsRejected: [],
    };
  }

  const tokens = raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  let wildcardCorsRejected = false;
  const previewCorsOriginsRejected: string[] = [];
  const allowedCorsOrigins: string[] = [];

  for (const token of tokens) {
    if (token === '*') {
      wildcardCorsRejected = true;
      continue;
    }
    try {
      const parsed = new URL(token);
      if (isEphemeralPreviewHostname(parsed.hostname)) {
        previewCorsOriginsRejected.push(parsed.origin);
        if (nodeEnv === 'production') {
          continue;
        }
      }
      allowedCorsOrigins.push(parsed.origin);
    } catch {
      // Ignore malformed origin entries
    }
  }

  return {
    allowedCorsOrigins: Array.from(new Set(allowedCorsOrigins)),
    wildcardCorsRejected,
    previewCorsOriginsRejected,
  };
}

export function resolveAllowedCorsOrigins(nodeEnv: string): string[] {
  return inspectCorsOriginsDetailed(nodeEnv).allowedCorsOrigins;
}

export function isOriginAllowedByCors(
  origin: string | undefined,
  requestHost: string | undefined,
  allowedOrigins: string[],
  nodeEnv: string
): boolean {
  // Non-browser server-to-server requests (e.g., M2 Schools backend, native apps) have no Origin header
  if (!origin) return true;

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    return false;
  }

  // Same-origin browser requests match Host
  if (requestHost && parsedOrigin.host.toLowerCase() === requestHost.toLowerCase()) {
    return true;
  }

  if (allowedOrigins.includes(parsedOrigin.origin)) {
    return true;
  }

  // In non-production dev mode, allow localhost/127.0.0.1 ports explicitly
  if (
    nodeEnv !== 'production' &&
    (parsedOrigin.hostname === 'localhost' || parsedOrigin.hostname === '127.0.0.1')
  ) {
    return true;
  }

  return false;
}

function isFileExecutable(filePath: string): boolean {
  try {
    if (!fs.existsSync(filePath)) return false;
    const stat = fs.statSync(filePath);
    return (stat.mode & 0o111) !== 0;
  } catch {
    return false;
  }
}

export function inspectM2MasterEnvironment(): M2MasterEnvironmentReport {
  const rawEnv = (process.env.NODE_ENV || 'development').trim().toLowerCase();
  const nodeEnv: 'development' | 'production' | 'test' =
    rawEnv === 'production' ? 'production' : rawEnv === 'test' ? 'test' : 'development';
  const isProduction = nodeEnv === 'production';

  const port = process.env.PORT ? parseInt(process.env.PORT, 10) || 3000 : 3000;
  const requireHttps = isProduction
    ? process.env.M2_REQUIRE_HTTPS !== 'false'
    : process.env.M2_REQUIRE_HTTPS === 'true';

  const urlCheck = classifyPermanentApiBaseUrl(process.env.M2_PERMANENT_API_BASE_URL);
  const corsCheck = inspectCorsOriginsDetailed(nodeEnv);
  const allowedCorsOrigins = corsCheck.allowedCorsOrigins;

  const replayWindowSeconds = Math.max(
    30,
    Math.min(900, parseInt(process.env.M2_REPLAY_WINDOW_SECONDS || '300', 10) || 300)
  );
  const rateLimitPerMinute = Math.max(
    10,
    Math.min(5000, parseInt(process.env.M2_RATE_LIMIT_PER_MINUTE || '120', 10) || 120)
  );

  const dirInfo = resolvePersistentVaultDir();
  const efsFileSystemId = process.env.M2_EFS_FILE_SYSTEM_ID?.trim() || null;
  const minKeyLen = isProduction ? 32 : 16;
  const stableEncryptionKeyConfigured = isStrongSecret(process.env.M2_VAULT_MASTER_KEY, minKeyLen);
  const stableSigningSecretConfigured = isStrongSecret(
    process.env.M2_MASTER_API_SIGNING_SECRET,
    minKeyLen
  );
  const ephemeralKeyFallbackActive =
    !isProduction && (!stableEncryptionKeyConfigured || !stableSigningSecretConfigured);

  const explicitOwnerPasswordConfigured = Boolean(
    process.env.M2_VAULT_OWNER_PASSWORD?.trim() &&
      !isPlaceholderValue(process.env.M2_VAULT_OWNER_PASSWORD)
  );

  const awsSecretsManagerEnabled =
    process.env.M2_USE_AWS_SECRETS_MANAGER === 'true' ||
    process.env.USE_AWS_SECRETS_MANAGER === 'true';
  const awsMasterSecretName = (
    process.env.M2_AWS_MASTER_SECRET_NAME || 'm2-master/production-env'
  ).trim();
  const awsRegion = (
    process.env.AWS_REGION ||
    process.env.AWS_DEFAULT_REGION ||
    'us-east-1'
  ).trim();

  const dbUrlRaw = process.env.DATABASE_URL?.trim() || '';
  const externalDatabaseConfigured = Boolean(dbUrlRaw && !dbUrlRaw.startsWith('MY_'));
  let externalDatabaseEngine: string | null = null;
  if (externalDatabaseConfigured) {
    if (dbUrlRaw.startsWith('postgres')) externalDatabaseEngine = 'PostgreSQL';
    else if (dbUrlRaw.startsWith('mysql') || dbUrlRaw.startsWith('mariadb')) {
      externalDatabaseEngine = 'MySQL / MariaDB';
    } else {
      externalDatabaseEngine = 'External SQL';
    }
  }

  const cwd = process.cwd();
  const procfilePresent = fs.existsSync(path.join(cwd, 'Procfile'));
  const predeployBuildPath = path.join(cwd, '.platform', 'hooks', 'predeploy', '01_build.sh');
  const predeployEfsPath = path.join(cwd, '.platform', 'hooks', 'predeploy', '02_mount_m2_efs.sh');
  const predeployHookPresent = fs.existsSync(predeployBuildPath);
  const predeployHookExecutable = isFileExecutable(predeployBuildPath);
  const predeployEfsHookPresent = fs.existsSync(predeployEfsPath);
  const predeployEfsHookExecutable = isFileExecutable(predeployEfsPath);
  const ebextensionsEfsPresent = fs.existsSync(
    path.join(cwd, '.ebextensions', '01_efs_and_vault.config')
  );
  const ebextensionsAlbPresent = fs.existsSync(
    path.join(cwd, '.ebextensions', '02_alb_health_and_process.config')
  );
  const nginxProxyConfigPresent = fs.existsSync(
    path.join(cwd, '.platform', 'nginx', 'conf.d', 'elasticbeanstalk', '01_m2_master_proxy.conf')
  );
  const nginxHttpConfigPresent = fs.existsSync(
    path.join(cwd, '.platform', 'nginx', 'conf.d', 'm2_master_http.conf')
  );
  const ebignorePresent = fs.existsSync(path.join(cwd, '.ebignore'));
  const distBundlePresent = fs.existsSync(path.join(cwd, 'dist', 'server.cjs'));
  const frontendBundlePresent = fs.existsSync(path.join(cwd, 'dist', 'index.html'));

  const warnings: string[] = [];
  const validationErrors: string[] = [];

  if (!urlCheck.configured) {
    warnings.push(urlCheck.notice);
  }
  if (!dirInfo.explicitVaultDirConfigured) {
    warnings.push(
      'M2_VAULT_DIR / M2_MASTER_DATA_DIR is unset; defaulting to container-local ./.m2_runtime_vault (must point to Amazon EFS in production).'
    );
  }
  if (!stableEncryptionKeyConfigured) {
    warnings.push(
      'M2_VAULT_MASTER_KEY is unset or using a placeholder; set a >=32-char secret before production deployment.'
    );
  }
  if (!stableSigningSecretConfigured) {
    warnings.push(
      'M2_MASTER_API_SIGNING_SECRET is unset or <32 chars; set a dedicated signing secret before production deployment.'
    );
  }
  if (!explicitOwnerPasswordConfigured) {
    warnings.push(
      'M2_VAULT_OWNER_PASSWORD should be set explicitly via AWS Secrets Manager / Elastic Beanstalk environment properties before production launch.'
    );
  }
  if (corsCheck.wildcardCorsRejected) {
    warnings.push('Wildcard CORS origin "*" is rejected on authenticated endpoints.');
  }
  if (predeployHookPresent && !predeployHookExecutable) {
    warnings.push('.platform/hooks/predeploy/01_build.sh is missing executable permissions (+x).');
  }
  if (predeployEfsHookPresent && !predeployEfsHookExecutable) {
    warnings.push('.platform/hooks/predeploy/02_mount_m2_efs.sh is missing executable permissions (+x).');
  }
  if (isProduction && allowedCorsOrigins.length === 0) {
    warnings.push(
      'M2_ALLOWED_CORS_ORIGINS is empty in production; only same-origin and server-to-server callers will be permitted.'
    );
  }

  // Strict Fail-Closed Production Validations
  if (isProduction) {
    if (!dirInfo.explicitVaultDirConfigured) {
      validationErrors.push(
        'M2_VAULT_DIR or M2_MASTER_DATA_DIR must be explicitly configured (e.g., /mnt/efs/m2_vault) in production.'
      );
    }
    if (!stableEncryptionKeyConfigured) {
      validationErrors.push(
        'M2_VAULT_MASTER_KEY (>=32 non-placeholder characters) is required in production.'
      );
    }
    if (!stableSigningSecretConfigured) {
      validationErrors.push(
        'M2_MASTER_API_SIGNING_SECRET (>=32 non-placeholder characters) is required in production.'
      );
    }
    const isManagedCloudRun = process.env.M2_CLOUD_RUN_RUNTIME === 'true';
    if (!explicitOwnerPasswordConfigured && !isManagedCloudRun) {
      validationErrors.push(
        'Explicit non-default M2_VAULT_OWNER_PASSWORD is required in production.'
      );
    }
    if (urlCheck.status === 'EPHEMERAL_PREVIEW_REJECTED') {
      validationErrors.push(
        'M2_PERMANENT_API_BASE_URL cannot point to a Google AI Studio or ephemeral preview domain in production.'
      );
    }
    if (corsCheck.previewCorsOriginsRejected.length > 0) {
      validationErrors.push(
        'M2_ALLOWED_CORS_ORIGINS cannot authorize ephemeral preview URLs in production.'
      );
    }
    if (process.env.M2_REQUIRE_HTTPS === 'false') {
      validationErrors.push('M2_REQUIRE_HTTPS cannot be disabled in production mode.');
    }
  }

  return {
    nodeEnv,
    isProduction,
    port,
    trustProxyEnabled: true,
    requireHttps,
    permanentApiBaseUrl: urlCheck.url,
    permanentApiConfigured: urlCheck.configured,
    permanentApiUrlStatus: urlCheck.status,
    permanentApiUrlNotice: urlCheck.notice,
    allowedCorsOrigins,
    wildcardCorsRejected: corsCheck.wildcardCorsRejected,
    previewCorsOriginsRejected: corsCheck.previewCorsOriginsRejected,
    replayWindowSeconds,
    rateLimitPerMinute,
    vaultDir: dirInfo.vaultDir,
    explicitVaultDirConfigured: dirInfo.explicitVaultDirConfigured,
    backingTarget: dirInfo.backingTarget,
    efsFileSystemId,
    efsFileSystemIdConfigured: Boolean(efsFileSystemId),
    stableEncryptionKeyConfigured,
    stableSigningSecretConfigured,
    ephemeralKeyFallbackActive,
    explicitOwnerPasswordConfigured,
    awsSecretsManagerEnabled,
    awsMasterSecretName,
    awsRegion,
    externalDatabaseConfigured,
    externalDatabaseEngine,
    elasticBeanstalkDetected: {
      procfilePresent,
      predeployHookPresent,
      predeployHookExecutable,
      predeployEfsHookPresent,
      predeployEfsHookExecutable,
      ebextensionsEfsPresent,
      ebextensionsAlbPresent,
      nginxProxyConfigPresent,
      nginxHttpConfigPresent,
      ebignorePresent,
      distBundlePresent,
      frontendBundlePresent,
      ebReady:
        procfilePresent &&
        predeployHookPresent &&
        predeployHookExecutable &&
        predeployEfsHookPresent &&
        predeployEfsHookExecutable &&
        ebextensionsEfsPresent &&
        ebextensionsAlbPresent &&
        nginxProxyConfigPresent &&
        nginxHttpConfigPresent &&
        ebignorePresent,
    },
    efsMountRequired: isProduction && process.env.M2_REQUIRE_EFS_MOUNT !== 'false',
    warnings,
    validationErrors,
  };
}

export interface EfsMountVerificationResult {
  mountedOnEfs: boolean;
  matchedMountPoint: string | null;
  fsType: string | null;
  source: string | null;
  expectedEfsIdMatch: boolean;
  reason?: string;
}

function resolveDirWithNearestRealAncestor(targetDir: string): string {
  const resolvedRaw = path.resolve(targetDir);
  try {
    if (fs.existsSync(resolvedRaw)) {
      return fs.realpathSync(resolvedRaw);
    }
  } catch {
    return resolvedRaw;
  }

  // Walk upwards to resolve symlinked parents (e.g., non-existent subdir under mounted /mnt/efs)
  const suffixParts: string[] = [];
  let cursor = resolvedRaw;
  while (cursor && cursor !== path.dirname(cursor)) {
    if (fs.existsSync(cursor)) {
      try {
        const realParent = fs.realpathSync(cursor);
        return suffixParts.length > 0 ? path.join(realParent, ...suffixParts.reverse()) : realParent;
      } catch {
        break;
      }
    }
    suffixParts.push(path.basename(cursor));
    cursor = path.dirname(cursor);
  }
  return resolvedRaw;
}

/**
 * Inspects Linux /proc/mounts (or an injected mounts table) to confirm the target
 * persistent vault path resides on an active Amazon EFS / NFS4 mount rather than
 * container-ephemeral EC2 root storage.
 */
export function verifyEfsMountForDir(
  targetDir: string,
  mountsFilePath: string = '/proc/mounts'
): EfsMountVerificationResult {
  const resolvedDir = resolveDirWithNearestRealAncestor(targetDir);

  let content: string;
  try {
    content = fs.readFileSync(mountsFilePath, 'utf8');
  } catch {
    return {
      mountedOnEfs: false,
      matchedMountPoint: null,
      fsType: null,
      source: null,
      expectedEfsIdMatch: false,
      reason: 'UNABLE_TO_READ_MOUNTS_TABLE',
    };
  }

  let bestMatch: { mountPoint: string; fsType: string; source: string } | null = null;
  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const parts = trimmed.split(/\s+/);
    if (parts.length < 3) continue;
    const source = parts[0];
    const mountPoint = parts[1].replace(/\\040/g, ' ').replace(/\\011/g, '\t');
    const fsType = parts[2].toLowerCase();

    const matches =
      resolvedDir === mountPoint ||
      (mountPoint === '/' ? resolvedDir.startsWith('/') : resolvedDir.startsWith(`${mountPoint}/`));

    if (matches) {
      if (!bestMatch || mountPoint.length > bestMatch.mountPoint.length) {
        bestMatch = { mountPoint, fsType, source };
      }
    }
  }

  const isEfsFsType = Boolean(bestMatch && ['efs', 'nfs4', 'nfs'].includes(bestMatch.fsType));
  const configuredEfsId = process.env.M2_EFS_FILE_SYSTEM_ID?.trim() || '';
  let expectedEfsIdMatch = true;
  if (configuredEfsId && bestMatch) {
    // amazon-efs-utils with TLS stunnel mounts via 127.0.0.1:/ as nfs4; direct EFS mounts show fs-xxxx:/ or fs-xxxx.efs...
    const src = bestMatch.source;
    expectedEfsIdMatch =
      src.startsWith(`${configuredEfsId}:`) ||
      src.includes(configuredEfsId) ||
      src === '127.0.0.1:/';
  }

  const mountedOnEfs = isEfsFsType && expectedEfsIdMatch;
  let reason: string | undefined;
  if (!isEfsFsType) {
    reason = 'NOT_BACKED_BY_EFS_MOUNT';
  } else if (!expectedEfsIdMatch) {
    reason = 'EFS_FILE_SYSTEM_ID_MISMATCH';
  }

  return {
    mountedOnEfs,
    matchedMountPoint: bestMatch?.mountPoint || null,
    fsType: bestMatch?.fsType || null,
    source: bestMatch?.source || null,
    expectedEfsIdMatch,
    reason,
  };
}

/**
 * Step 2 Validator: Production non-secret configuration (explicit vault dir, HTTPS, permanent URL, CORS)
 */
export function validateProductionNonSecretConfig(env: M2MasterEnvironmentReport = inspectM2MasterEnvironment()): {
  ok: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (!env.isProduction) {
    return { ok: true, errors };
  }

  if (!env.explicitVaultDirConfigured) {
    errors.push(
      'M2_VAULT_DIR or M2_MASTER_DATA_DIR must be explicitly configured (e.g., /mnt/efs/m2_vault) in production.'
    );
  }
  if (env.permanentApiUrlStatus === 'EPHEMERAL_PREVIEW_REJECTED') {
    errors.push(
      'M2_PERMANENT_API_BASE_URL cannot point to a Google AI Studio or ephemeral preview domain in production.'
    );
  }
  if (env.previewCorsOriginsRejected.length > 0) {
    errors.push(
      'M2_ALLOWED_CORS_ORIGINS cannot authorize ephemeral preview URLs in production.'
    );
  }
  if (process.env.M2_REQUIRE_HTTPS === 'false') {
    errors.push('M2_REQUIRE_HTTPS cannot be disabled in production mode.');
  }
  return {
    ok: errors.length === 0,
    errors,
  };
}

/**
 * Step 3 Validator: Confirm required EFS mount and directory permissions without mutating existing data
 */
export function confirmProductionEfsMount(
  targetDir: string,
  options?: { mountsFilePath?: string; env?: M2MasterEnvironmentReport }
): {
  ok: boolean;
  efsCheck: EfsMountVerificationResult;
  errors: string[];
} {
  const env = options?.env || inspectM2MasterEnvironment();
  const errors: string[] = [];
  const efsCheck = verifyEfsMountForDir(targetDir, options?.mountsFilePath);

  if (!env.isProduction) {
    return { ok: true, efsCheck, errors };
  }

  const shouldVerifyEfs = env.efsMountRequired && (process.platform === 'linux' || Boolean(options?.mountsFilePath));
  if (shouldVerifyEfs && !efsCheck.mountedOnEfs) {
    errors.push(
      `M2_PRODUCTION_EFS_MOUNT_REQUIRED: Persistent vault directory (${path.basename(
        targetDir
      )}) is not backed by an active Amazon EFS mount (found fsType=${
        efsCheck.fsType || 'unknown'
      } at ${efsCheck.matchedMountPoint || 'none'}, reason=${
        efsCheck.reason || 'UNVERIFIED'
      }). Refusing ephemeral local storage fallback.`
    );
    return { ok: false, efsCheck, errors };
  }

  try {
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true, mode: 0o700 });
    }
    fs.accessSync(targetDir, fs.constants.R_OK | fs.constants.W_OK);
  } catch (err: any) {
    errors.push(
      `Persistent vault directory is not accessible/writable (${path.basename(targetDir)}): ${
        err?.code || err?.message || 'ACCESS_ERROR'
      }`
    );
  }

  return {
    ok: errors.length === 0,
    efsCheck,
    errors,
  };
}

/**
 * Step 5 Validator: Validate externally supplied encryption, signing, and owner credentials
 */
export function validateProductionCryptoKeys(env: M2MasterEnvironmentReport = inspectM2MasterEnvironment()): {
  ok: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (!env.isProduction) {
    return { ok: true, errors };
  }

  if (!env.stableEncryptionKeyConfigured) {
    errors.push('M2_VAULT_MASTER_KEY (>=32 non-placeholder characters) is required in production.');
  }
  if (!env.stableSigningSecretConfigured) {
    errors.push(
      'M2_MASTER_API_SIGNING_SECRET (>=32 non-placeholder characters) is required in production.'
    );
  }
  const isManagedCloudRun = process.env.M2_CLOUD_RUN_RUNTIME === 'true';
  if (!env.explicitOwnerPasswordConfigured && !isManagedCloudRun) {
    errors.push('Explicit non-default M2_VAULT_OWNER_PASSWORD is required in production.');
  }

  try {
    getVaultEncryptionSecret();
    getMasterApiSigningSecret();
  } catch (err: any) {
    const msg = err?.message || 'Missing production cryptographic keys.';
    if (!errors.includes(msg)) {
      errors.push(msg);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

/**
 * Validates production startup readiness (active EFS mount, storage directory writability,
 * stable external keys, and fail-closed production environment constraints) without leaking secrets.
 */
export function validateM2MasterStartupReadiness(
  customDir?: string,
  options?: { mountsFilePath?: string }
): {
  ok: boolean;
  errors: string[];
  warnings: string[];
  env: M2MasterEnvironmentReport;
  efsCheck: EfsMountVerificationResult;
} {
  const env = inspectM2MasterEnvironment();
  const targetDir = customDir ? path.resolve(customDir) : env.vaultDir;
  const nonSecretCheck = validateProductionNonSecretConfig(env);
  const efsStep = confirmProductionEfsMount(targetDir, {
    mountsFilePath: options?.mountsFilePath,
    env,
  });
  const keysCheck = validateProductionCryptoKeys(env);

  const errors = Array.from(
    new Set([
      ...env.validationErrors,
      ...nonSecretCheck.errors,
      ...efsStep.errors,
      ...keysCheck.errors,
    ])
  );

  return {
    ok: errors.length === 0,
    errors,
    warnings: env.warnings,
    env,
    efsCheck: efsStep.efsCheck,
  };
}

