/**
 * ============================================================================
 * M2 MASTER — AWS SECRETS MANAGER SERVICE
 * Version: 2.4.0 Production Grade
 * 
 * Provides server-side AWS Secrets Manager integration for AWS Elastic Beanstalk
 * and production environments with zero hardcoded credentials, least-privilege IAM,
 * validated secret identifiers, and graceful fallback to local AES-256-GCM vault.
 * 
 * Zero Token Leakage: Never returns or logs raw secret values in exceptions or audit trails.
 * ============================================================================
 */

import {
  SecretsManagerClient,
  GetSecretValueCommand,
  PutSecretValueCommand,
  CreateSecretCommand,
  DeleteSecretCommand,
  DescribeSecretCommand,
} from '@aws-sdk/client-secrets-manager';

export interface AwsSecretsManagerConfig {
  region: string;
  secretName: string;
  enabled: boolean;
}

export interface AwsSecretOperationResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  provider: 'AWS_SECRETS_MANAGER';
}

export type AwsHydrationStatus = 'NOT_ENABLED' | 'NOT_ATTEMPTED' | 'HYDRATED' | 'FAILED';

export interface AwsVaultProviderStatus {
  enabled: boolean;
  configured: boolean;
  region: string;
  secretName: string;
  masterSecretName: string;
  provider: 'AWS_SECRETS_MANAGER' | 'ENCRYPTED_PERSISTENT_FILE';
  hydrationStatus: AwsHydrationStatus;
  hydratedKeysCount: number;
  lastHydrationAt?: string;
  lastHydrationError?: string;
  lastOperationStatus?: 'SUCCESS' | 'FAILED' | 'SKIPPED';
  lastOperationAt?: string;
}

export interface SecretsManagerLikeClient {
  send: (command: unknown) => Promise<any>;
}

export class M2AwsSecretsManagerService {
  private static instance: M2AwsSecretsManagerService;
  private client: SecretsManagerClient | null = null;
  private clientRegion: string = '';
  private testClientOverride: SecretsManagerLikeClient | null = null;
  private region: string;
  private secretName: string;
  private enabled: boolean;
  private lastStatus: 'SUCCESS' | 'FAILED' | 'SKIPPED' = 'SKIPPED';
  private lastStatusAt: string = new Date().toISOString();
  private hydrationStatus: AwsHydrationStatus = 'NOT_ATTEMPTED';
  private hydratedKeysCount: number = 0;
  private lastHydrationAt?: string;
  private lastHydrationError?: string;
  private lastWarnedRegion: string | null = null;
  private lastWarnedSecretName: string | null = null;

  private constructor() {
    this.region = this.resolveRegion();
    this.secretName = this.resolveSecretName();
    this.enabled = this.resolveEnabled();
    this.hydrationStatus = this.enabled ? 'NOT_ATTEMPTED' : 'NOT_ENABLED';

    if (this.enabled) {
      this.initClient();
    }
  }

  public static getInstance(): M2AwsSecretsManagerService {
    if (!M2AwsSecretsManagerService.instance) {
      M2AwsSecretsManagerService.instance = new M2AwsSecretsManagerService();
    }
    return M2AwsSecretsManagerService.instance;
  }

  private refreshConfigFromEnv(): void {
    this.region = this.resolveRegion();
    this.secretName = this.resolveSecretName();
    this.enabled = this.resolveEnabled();
    if (!this.enabled && this.hydrationStatus === 'NOT_ATTEMPTED') {
      this.hydrationStatus = 'NOT_ENABLED';
    } else if (this.enabled && this.hydrationStatus === 'NOT_ENABLED') {
      this.hydrationStatus = 'NOT_ATTEMPTED';
    }
  }

  public setTestClientOverride(client: SecretsManagerLikeClient | null): void {
    this.testClientOverride = client;
  }

  public resetHydrationState(): void {
    this.refreshConfigFromEnv();
    this.hydrationStatus = this.enabled ? 'NOT_ATTEMPTED' : 'NOT_ENABLED';
    this.hydratedKeysCount = 0;
    this.lastHydrationAt = undefined;
    this.lastHydrationError = undefined;
    this.lastStatus = 'SKIPPED';
  }

  /**
   * Resolve and validate AWS region
   */
  private resolveRegion(): string {
    const rawRegion = (process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-1').trim();
    if (!/^[a-z]{2}(-[a-z]+)+-\d+$/.test(rawRegion)) {
      if (this.lastWarnedRegion !== rawRegion) {
        this.lastWarnedRegion = rawRegion;
        console.warn(`[M2-AWS-SECRETS] Warning: Configured region '${rawRegion}' does not match standard AWS pattern. Defaulting to 'us-east-1'.`);
      }
      return 'us-east-1';
    }
    this.lastWarnedRegion = null;
    return rawRegion;
  }

  /**
   * Resolve and validate secret name
   */
  private resolveSecretName(): string {
    const raw = (process.env.M2_AWS_SECRETS_MANAGER_NAME || 'm2-master/github-token').trim();
    const validation = this.validateSecretName(raw);
    if (!validation.isValid) {
      if (this.lastWarnedSecretName !== raw) {
        this.lastWarnedSecretName = raw;
        console.warn(`[M2-AWS-SECRETS] Configured secret name invalid (${validation.error}). Falling back to 'm2-master/github-token'.`);
      }
      return 'm2-master/github-token';
    }
    this.lastWarnedSecretName = null;
    return raw;
  }

  private resolveMasterSecretName(): string {
    const raw = (process.env.M2_AWS_MASTER_SECRET_NAME || 'm2-master/production-env').trim();
    const validation = this.validateSecretName(raw);
    if (!validation.isValid) {
      return 'm2-master/production-env';
    }
    return raw;
  }

  /**
   * Check if AWS Secrets Manager is enabled in environment
   */
  private resolveEnabled(): boolean {
    return (
      process.env.M2_USE_AWS_SECRETS_MANAGER === 'true' ||
      process.env.USE_AWS_SECRETS_MANAGER === 'true'
    );
  }

  /**
   * Validate AWS Secrets Manager secret name according to AWS naming rules:
   * 1 to 512 characters: [a-zA-Z0-9/_+=.@-]
   */
  public validateSecretName(name: string): { isValid: boolean; error?: string } {
    if (!name || typeof name !== 'string') {
      return { isValid: false, error: 'Secret name must be a non-empty string.' };
    }
    const trimmed = name.trim();
    if (trimmed.length < 1 || trimmed.length > 512) {
      return { isValid: false, error: 'Secret name length must be between 1 and 512 characters.' };
    }
    // Disallow path traversal or dangerous characters
    if (trimmed.includes('..') || trimmed.includes('\\') || trimmed.includes('\0')) {
      return { isValid: false, error: 'Secret name contains illegal path traversal characters.' };
    }
    // AWS allowed characters: alphanumeric and /_+=.@-
    if (!/^[a-zA-Z0-9/_+=.@-]+$/.test(trimmed)) {
      return {
        isValid: false,
        error: 'Secret name contains invalid characters. Only alphanumeric and /_+=.@- are permitted by AWS Secrets Manager.',
      };
    }
    return { isValid: true };
  }

  /**
   * Initialize SecretsManagerClient using standard AWS credential provider chain
   */
  private initClient(): SecretsManagerLikeClient {
    if (this.testClientOverride) {
      return this.testClientOverride;
    }
    if (!this.client || this.clientRegion !== this.region) {
      this.client = new SecretsManagerClient({
        region: this.region,
      });
      this.clientRegion = this.region;
    }
    return this.client;
  }

  public isEnabled(): boolean {
    this.refreshConfigFromEnv();
    return this.enabled;
  }

  public getRegion(): string {
    this.refreshConfigFromEnv();
    return this.region;
  }

  public getSecretName(): string {
    this.refreshConfigFromEnv();
    return this.secretName;
  }

  /**
   * Get provider status for health checks and reporting (zero secrets disclosed)
   */
  public getStatus(): AwsVaultProviderStatus {
    this.refreshConfigFromEnv();
    const masterSecretName = this.resolveMasterSecretName();
    return {
      enabled: this.enabled,
      configured: this.enabled && Boolean(this.region) && Boolean(masterSecretName),
      region: this.region,
      secretName: this.secretName,
      masterSecretName,
      provider: this.enabled ? 'AWS_SECRETS_MANAGER' : 'ENCRYPTED_PERSISTENT_FILE',
      hydrationStatus: this.enabled ? this.hydrationStatus : 'NOT_ENABLED',
      hydratedKeysCount: this.hydratedKeysCount,
      lastHydrationAt: this.lastHydrationAt,
      lastHydrationError: this.lastHydrationError,
      lastOperationStatus: this.lastStatus,
      lastOperationAt: this.lastStatusAt,
    };
  }

  /**
   * Fetch secret string from AWS Secrets Manager
   */
  public async getSecret(customSecretName?: string): Promise<AwsSecretOperationResult<string>> {
    this.refreshConfigFromEnv();
    const targetSecretName = (customSecretName || this.secretName).trim();
    const val = this.validateSecretName(targetSecretName);
    if (!val.isValid) {
      return {
        success: false,
        error: `Invalid secret name: ${val.error}`,
        provider: 'AWS_SECRETS_MANAGER',
      };
    }

    if (!this.enabled) {
      return {
        success: false,
        error: 'AWS Secrets Manager is not enabled in environment (M2_USE_AWS_SECRETS_MANAGER != true).',
        provider: 'AWS_SECRETS_MANAGER',
      };
    }

    try {
      const client = this.initClient();
      const command = new GetSecretValueCommand({
        SecretId: targetSecretName,
      });

      const response = await client.send(command);
      this.lastStatus = 'SUCCESS';
      this.lastStatusAt = new Date().toISOString();

      if (response.SecretString !== undefined) {
        return {
          success: true,
          data: response.SecretString,
          provider: 'AWS_SECRETS_MANAGER',
        };
      } else if (response.SecretBinary) {
        const decoded = Buffer.from(response.SecretBinary).toString('utf-8');
        return {
          success: true,
          data: decoded,
          provider: 'AWS_SECRETS_MANAGER',
        };
      }

      return {
        success: false,
        error: 'Secret exists but contains no SecretString or SecretBinary payload.',
        provider: 'AWS_SECRETS_MANAGER',
      };
    } catch (err: any) {
      this.lastStatus = 'FAILED';
      this.lastStatusAt = new Date().toISOString();

      const errMsg = err?.name === 'ResourceNotFoundException'
        ? `Secret '${targetSecretName}' does not exist in AWS Secrets Manager (${this.region}).`
        : err?.name === 'AccessDeniedException'
        ? `Access denied to secret '${targetSecretName}' in AWS Secrets Manager. Check IAM role permissions.`
        : `AWS Secrets Manager error: ${err?.name || err?.message || 'UnknownError'}`;

      return {
        success: false,
        error: errMsg,
        provider: 'AWS_SECRETS_MANAGER',
      };
    }
  }

  /**
   * Store or update secret string in AWS Secrets Manager
   * Handles PutSecretValue, and automatically creates secret if it does not yet exist.
   */
  public async putSecret(
    secretValue: string,
    customSecretName?: string,
    description: string = 'M2 Master GitHub Repository Access Token'
  ): Promise<AwsSecretOperationResult<{ versionId?: string; arn?: string }>> {
    this.refreshConfigFromEnv();
    const targetSecretName = (customSecretName || this.secretName).trim();
    const val = this.validateSecretName(targetSecretName);
    if (!val.isValid) {
      return {
        success: false,
        error: `Invalid secret name: ${val.error}`,
        provider: 'AWS_SECRETS_MANAGER',
      };
    }

    if (!this.enabled) {
      return {
        success: false,
        error: 'AWS Secrets Manager is not enabled in environment.',
        provider: 'AWS_SECRETS_MANAGER',
      };
    }

    if (!secretValue || typeof secretValue !== 'string') {
      return {
        success: false,
        error: 'Secret value must be a non-empty string.',
        provider: 'AWS_SECRETS_MANAGER',
      };
    }

    try {
      const client = this.initClient();

      // Try PutSecretValue first (for existing secret)
      try {
        const putCommand = new PutSecretValueCommand({
          SecretId: targetSecretName,
          SecretString: secretValue,
        });
        const putRes = await client.send(putCommand);
        this.lastStatus = 'SUCCESS';
        this.lastStatusAt = new Date().toISOString();

        return {
          success: true,
          data: {
            versionId: putRes.VersionId,
            arn: putRes.ARN,
          },
          provider: 'AWS_SECRETS_MANAGER',
        };
      } catch (putErr: any) {
        // If resource doesn't exist, create it
        if (putErr?.name === 'ResourceNotFoundException') {
          const createCommand = new CreateSecretCommand({
            Name: targetSecretName,
            SecretString: secretValue,
            Description: description,
          });
          const createRes = await client.send(createCommand);
          this.lastStatus = 'SUCCESS';
          this.lastStatusAt = new Date().toISOString();

          return {
            success: true,
            data: {
              versionId: createRes.VersionId,
              arn: createRes.ARN,
            },
            provider: 'AWS_SECRETS_MANAGER',
          };
        }
        throw putErr;
      }
    } catch (err: any) {
      this.lastStatus = 'FAILED';
      this.lastStatusAt = new Date().toISOString();

      const errMsg = err?.name === 'AccessDeniedException'
        ? `Access denied to secret '${targetSecretName}'. Check IAM role permissions for secretsmanager:PutSecretValue and CreateSecret.`
        : `AWS Secrets Manager put error: ${err?.name || 'UnknownError'}`;

      return {
        success: false,
        error: errMsg,
        provider: 'AWS_SECRETS_MANAGER',
      };
    }
  }

  /**
   * Delete secret (Owner/Admin authorized only, with recovery window)
   */
  public async deleteSecret(
    customSecretName?: string,
    recoveryWindowInDays: number = 7
  ): Promise<AwsSecretOperationResult<boolean>> {
    this.refreshConfigFromEnv();
    const targetSecretName = (customSecretName || this.secretName).trim();
    if (!this.enabled) {
      return {
        success: false,
        error: 'AWS Secrets Manager is not enabled in environment.',
        provider: 'AWS_SECRETS_MANAGER',
      };
    }

    try {
      const client = this.initClient();
      const command = new DeleteSecretCommand({
        SecretId: targetSecretName,
        RecoveryWindowInDays: Math.min(30, Math.max(7, recoveryWindowInDays)),
      });
      await client.send(command);
      this.lastStatus = 'SUCCESS';
      this.lastStatusAt = new Date().toISOString();

      return {
        success: true,
        data: true,
        provider: 'AWS_SECRETS_MANAGER',
      };
    } catch (err: any) {
      this.lastStatus = 'FAILED';
      this.lastStatusAt = new Date().toISOString();

      return {
        success: false,
        error: `AWS Secrets Manager deletion failed: ${err?.name || 'UnknownError'}`,
        provider: 'AWS_SECRETS_MANAGER',
      };
    }
  }

  /**
   * Test connection to AWS Secrets Manager (metadata only, zero secrets leaked)
   */
  public async testConnection(): Promise<{
    connected: boolean;
    provider: string;
    region: string;
    secretName: string;
    error?: string;
  }> {
    this.refreshConfigFromEnv();
    if (!this.enabled) {
      return {
        connected: false,
        provider: 'ENCRYPTED_PERSISTENT_FILE',
        region: this.region,
        secretName: this.secretName,
        error: 'AWS Secrets Manager disabled in environment (M2_USE_AWS_SECRETS_MANAGER != true). Operating with local AES-256-GCM vault.',
      };
    }

    try {
      const client = this.initClient();
      const command = new DescribeSecretCommand({
        SecretId: this.secretName,
      });
      await client.send(command);
      return {
        connected: true,
        provider: 'AWS_SECRETS_MANAGER',
        region: this.region,
        secretName: this.secretName,
      };
    } catch (err: any) {
      return {
        connected: false,
        provider: 'AWS_SECRETS_MANAGER',
        region: this.region,
        secretName: this.secretName,
        error: `AWS test connection notice: ${err?.name || 'Failed to describe secret'}. Local fallback active.`,
      };
    }
  }

  /**
   * Non-destructively hydrate M2 Master production secret env vars from AWS Secrets Manager
   * when M2_USE_AWS_SECRETS_MANAGER=true and env vars are not already explicitly supplied.
   * Never logs secret values or overwrites explicit environment properties.
   * Fails closed (reports error + FAILED hydration state) on retrieval failure.
   */
  public async hydrateMasterSecretsFromAwsSecretsManager(
    secretNameOverride?: string
  ): Promise<{
    attempted: boolean;
    success: boolean;
    hydratedKeys: string[];
    error?: string;
  }> {
    this.refreshConfigFromEnv();
    if (!this.enabled) {
      this.hydrationStatus = 'NOT_ENABLED';
      return { attempted: false, success: true, hydratedKeys: [] };
    }

    const masterSecretId = (secretNameOverride || this.resolveMasterSecretName()).trim();
    const fetched = await this.getSecret(masterSecretId);
    this.lastHydrationAt = new Date().toISOString();

    if (!fetched.success || !fetched.data) {
      this.hydrationStatus = 'FAILED';
      this.hydratedKeysCount = 0;
      this.lastHydrationError = fetched.error || 'Unable to load master secrets from AWS Secrets Manager.';
      return {
        attempted: true,
        success: false,
        hydratedKeys: [],
        error: this.lastHydrationError,
      };
    }

    try {
      const parsed = JSON.parse(fetched.data) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('INVALID_JSON_OBJECT');
      }
      const allowedKeys = [
        'M2_VAULT_MASTER_KEY',
        'M2_MASTER_API_SIGNING_SECRET',
        'M2_VAULT_OWNER_PASSWORD',
        'GEMINI_API_KEY',
      ];
      const hydratedKeys: string[] = [];
      for (const k of allowedKeys) {
        const val = parsed[k];
        const existing = process.env[k]?.trim();
        const isExistingPlaceholder =
          !existing ||
          existing.startsWith('CHANGE_THIS') ||
          existing.startsWith('MY_') ||
          existing === 'M2OwnerMaster2026!';
        if (typeof val === 'string' && val.trim().length > 0 && isExistingPlaceholder) {
          process.env[k] = val.trim();
          hydratedKeys.push(k);
        }
      }
      this.hydrationStatus = 'HYDRATED';
      this.hydratedKeysCount = hydratedKeys.length;
      this.lastHydrationError = undefined;
      return { attempted: true, success: true, hydratedKeys };
    } catch {
      this.hydrationStatus = 'FAILED';
      this.hydratedKeysCount = 0;
      this.lastHydrationError = `Secret "${masterSecretId}" in AWS Secrets Manager is not a valid JSON key/value map.`;
      return {
        attempted: true,
        success: false,
        hydratedKeys: [],
        error: this.lastHydrationError,
      };
    }
  }
}

export const m2AwsSecretsManagerService = M2AwsSecretsManagerService.getInstance();

export async function hydrateMasterSecretsFromAwsSecretsManager(secretNameOverride?: string) {
  return m2AwsSecretsManagerService.hydrateMasterSecretsFromAwsSecretsManager(secretNameOverride);
}


