// src/services/m2GitHubCredentialVault.ts
// ============================================================================
// M2 MASTER — SECURE PERSISTENT GITHUB TOKEN VAULT (CMD-018 / CMD-019 / CMD 1)
// ============================================================================
// Provides AES-256-GCM encrypted persistence for GitHub fine-grained tokens,
// AWS Secrets Manager production integration for Elastic Beanstalk / EFS,
// lifecycle expiry enforcement (ACTIVE, EXPIRING_SOON, EXPIRED, INVALID, REVOKED),
// token replacement with metadata-only history preservation,
// and zero-token leakage guarantees across logs, audit records, and APIs.
// ============================================================================

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { m2AwsSecretsManagerService } from './m2AwsSecretsManagerService.js';

export type GitHubCredentialStatus =
  | 'ACTIVE'
  | 'EXPIRING_SOON'
  | 'EXPIRED'
  | 'REVOKED'
  | 'INVALID'
  | 'NOT_CONFIGURED';

export interface ActiveGitHubCredential {
  secretReference: string;
  tokenFingerprintSha256: string;
  tokenPrefix: string;
  createdAt: string;
  expiresAt: string;
  status: GitHubCredentialStatus;
  lastValidatedAt?: string;
  lastValidationStatus?: string;
  repositoryScope: 'm2premium/M2_Master_Repository';
  daysUntilExpiry: number;
}

export interface GitHubCredentialHistoryEntry {
  credentialId: string;
  tokenFingerprintSha256: string;
  createdAt: string;
  expiredAt?: string;
  revokedAt?: string;
  status: GitHubCredentialStatus;
  replacementCredentialId?: string;
  reason: string;
  lastValidatedAt?: string;
}

export interface VaultMetadataStore {
  schemaVersion: '2.4.0-ENCRYPTED';
  vaultProvider: 'AWS_SECRETS_MANAGER' | 'ENCRYPTED_PERSISTENT_FILE';
  durableStorageTarget: string;
  activeCredential: ActiveGitHubCredential | null;
  credentialHistory: GitHubCredentialHistoryEntry[];
  auditLogs: Array<{
    id: string;
    timestamp: string;
    action: string;
    actor: string;
    status: 'SUCCESS' | 'DENIED' | 'FAILED' | 'WARNING';
    details: string;
  }>;
}

export interface TokenValidationResult {
  isValid: boolean;
  sanitizedToken: string;
  error?: string;
}

export class M2GitHubCredentialVault {
  private static instance: M2GitHubCredentialVault;

  private vaultDir: string = '';
  private metadataFile: string = '';
  private tokenEncryptedFile: string = '';
  private masterKeyFile: string = '';
  private cachedRawToken: string | null = null;
  private metadata: VaultMetadataStore = {
    schemaVersion: '2.4.0-ENCRYPTED',
    vaultProvider: 'ENCRYPTED_PERSISTENT_FILE',
    durableStorageTarget: '',
    activeCredential: null,
    credentialHistory: [],
    auditLogs: [],
  };
  private ephemeralMasterKey: Buffer | null = null;
  private initialized: boolean = false;
  private initializing: boolean = false;
  private lastDecryptionError: string | null = null;

  // AWS Secrets Manager configuration (if provisioned)
  private useAwsSecretsManager: boolean = false;
  private awsSecretName: string = '';

  private constructor() {
    // Lazy initialization: deferred to ensureInitialized() so startup can hydrate
    // AWS Secrets Manager keys before reading or decrypting encrypted vault artifacts.
  }

  public static getInstance(): M2GitHubCredentialVault {
    if (!M2GitHubCredentialVault.instance) {
      M2GitHubCredentialVault.instance = new M2GitHubCredentialVault();
    }
    return M2GitHubCredentialVault.instance;
  }

  /**
   * Initializes vault paths, metadata, and encrypted token lazily (post-hydration safe).
   */
  public ensureInitialized(): void {
    if (this.initialized || this.initializing) {
      return;
    }
    this.initializing = true;
    try {
      const customVaultDir = process.env.M2_VAULT_DIR?.trim();
      if (customVaultDir) {
        this.vaultDir = path.resolve(customVaultDir);
      } else {
        this.vaultDir = path.resolve(process.cwd(), '.m2_runtime_vault');
      }

      this.metadataFile = path.join(this.vaultDir, 'credential_metadata.json');
      this.tokenEncryptedFile = path.join(this.vaultDir, 'token.aes256gcm.bin');
      this.masterKeyFile = path.join(this.vaultDir, '.vault_master.key');

      if (
        m2AwsSecretsManagerService.isEnabled() ||
        process.env.M2_USE_AWS_SECRETS_MANAGER === 'true' ||
        !!process.env.M2_AWS_SECRETS_MANAGER_NAME
      ) {
        this.useAwsSecretsManager = true;
        this.awsSecretName = m2AwsSecretsManagerService.getSecretName();
      } else {
        this.useAwsSecretsManager = false;
        this.awsSecretName = '';
      }

      this.ensureVaultDirectory();
      this.metadata = this.loadMetadata();
      this.loadActiveToken();
      this.initialized = true;
      this.checkExpiryAndStatus();
    } finally {
      this.initializing = false;
    }
  }

  /**
   * Safe initialization, orphaned tmp cleanup, and directory permissions hardening
   */
  private ensureVaultDirectory() {
    try {
      if (!fs.existsSync(this.vaultDir)) {
        fs.mkdirSync(this.vaultDir, { recursive: true, mode: 0o700 });
      }
      // Clean up orphaned interrupted .tmp files without touching ciphertext, metadata, or keys
      try {
        for (const name of fs.readdirSync(this.vaultDir)) {
          if (
            (name.startsWith('credential_metadata.json.') || name.startsWith('token.aes256gcm.bin.')) &&
            name.endsWith('.tmp')
          ) {
            try {
              fs.unlinkSync(path.join(this.vaultDir, name));
            } catch {}
          }
        }
      } catch {}

      // Clean up deprecated plaintext token if lingering in legacy .m2_vault
      const legacyPlaintextFile = path.resolve(process.cwd(), '.m2_vault', '.kernel_github_token');
      if (fs.existsSync(legacyPlaintextFile)) {
        try {
          // Zero-out before deleting
          fs.writeFileSync(legacyPlaintextFile, '00000000000000000000000000000000', 'utf-8');
          fs.unlinkSync(legacyPlaintextFile);
        } catch {}
      }
    } catch (err) {
      console.warn('[M2GitHubCredentialVault] Vault directory setup warning:', err);
    }
  }

  private atomicWriteFileSync(targetPath: string, data: string | Buffer, mode: number = 0o600): void {
    this.ensureVaultDirectory();
    const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    let fd: number | null = null;
    try {
      fd = fs.openSync(tmpPath, 'w', mode);
      if (typeof data === 'string') {
        fs.writeSync(fd, data, 0, 'utf8');
      } else {
        fs.writeSync(fd, data, 0, data.length, 0);
      }
      fs.fsyncSync(fd);
      fs.closeSync(fd);
      fd = null;
      fs.renameSync(tmpPath, targetPath);
    } catch (err) {
      if (fd !== null) {
        try {
          fs.closeSync(fd);
        } catch {}
      }
      try {
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      } catch {}
      throw err;
    }
  }

  /**
   * Derive or retrieve AES-256 master key (32 bytes)
   * Guaranteed: Zero predictable seeds or hardcoded keys.
   */
  private getMasterKey(): Buffer {
    const isProd = (process.env.NODE_ENV || 'development').trim().toLowerCase() === 'production';

    // 1. Prefer environment variable M2_VAULT_MASTER_KEY if provided
    const envKey = process.env.M2_VAULT_MASTER_KEY?.trim();
    if (envKey && !envKey.startsWith('CHANGE_THIS')) {
      return crypto.createHash('sha256').update(envKey).digest();
    }

    if (isProd) {
      throw new Error(
        'M2_VAULT_PRODUCTION_KEY_ERROR: M2_VAULT_MASTER_KEY must be explicitly supplied in production. Ephemeral in-memory fallback is disabled.'
      );
    }

    // 2. Non-production convenience: locally generated master key with strict permissions (0o600)
    try {
      if (fs.existsSync(this.masterKeyFile)) {
        const stored = fs.readFileSync(this.masterKeyFile);
        if (stored.length === 32) return stored;
      }
      const newKey = crypto.randomBytes(32);
      this.atomicWriteFileSync(this.masterKeyFile, newKey, 0o600);
      return newKey;
    } catch {
      if (!this.ephemeralMasterKey) {
        this.ephemeralMasterKey = crypto.randomBytes(32);
      }
      return this.ephemeralMasterKey;
    }
  }

  /**
   * AES-256-GCM encryption with fresh 96-bit random IV and 128-bit authentication tag
   */
  private encrypt(plaintext: string): Buffer {
    const key = this.getMasterKey();
    const iv = crypto.randomBytes(12); // 96-bit IV for GCM
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag(); // 16-byte tag
    // Payload format: [12-byte IV] + [16-byte AuthTag] + [Ciphertext]
    return Buffer.concat([iv, authTag, encrypted]);
  }

  /**
   * AES-256-GCM decryption with integrity verification
   */
  private decrypt(buffer: Buffer): string {
    if (buffer.length < 28) {
      throw new Error('Encrypted payload too short for AES-256-GCM');
    }
    const key = this.getMasterKey();
    const iv = buffer.subarray(0, 12);
    const authTag = buffer.subarray(12, 28);
    const ciphertext = buffer.subarray(28);

    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return decrypted.toString('utf8');
  }

  /**
   * Load metadata store from disk
   */
  private loadMetadata(): VaultMetadataStore {
    const defaultStore: VaultMetadataStore = {
      schemaVersion: '2.4.0-ENCRYPTED',
      vaultProvider: this.useAwsSecretsManager ? 'AWS_SECRETS_MANAGER' : 'ENCRYPTED_PERSISTENT_FILE',
      durableStorageTarget: this.useAwsSecretsManager
        ? `aws-secrets-manager://${this.awsSecretName}`
        : this.vaultDir,
      activeCredential: null,
      credentialHistory: [],
      auditLogs: [],
    };

    try {
      if (fs.existsSync(this.metadataFile)) {
        const raw = fs.readFileSync(this.metadataFile, 'utf8');
        const parsed = JSON.parse(raw);
        return {
          ...defaultStore,
          ...parsed,
          vaultProvider: this.useAwsSecretsManager ? 'AWS_SECRETS_MANAGER' : 'ENCRYPTED_PERSISTENT_FILE',
          durableStorageTarget: this.useAwsSecretsManager
            ? `aws-secrets-manager://${this.awsSecretName}`
            : this.vaultDir,
        };
      }
    } catch (e) {
      console.warn('[M2GitHubCredentialVault] Metadata load warning:', e);
    }
    return defaultStore;
  }

  /**
   * Save metadata to disk (raw tokens NEVER included)
   */
  private saveMetadata() {
    try {
      this.atomicWriteFileSync(this.metadataFile, JSON.stringify(this.metadata, null, 2), 0o600);
    } catch (err) {
      console.error('[M2GitHubCredentialVault] Failed to save metadata:', err);
    }
  }

  /**
   * Load active token from encrypted storage
   */
  private loadActiveToken(): void {
    // 1. Try environment variable if present (useful in CI or Elastic Beanstalk container envs)
    const envToken = process.env.M2_GITHUB_TOKEN?.trim() || process.env.GITHUB_TOKEN?.trim();
    if (envToken) {
      const v = this.validateTokenFormat(envToken);
      if (v.isValid) {
        this.cachedRawToken = v.sanitizedToken;
        if (!this.metadata.activeCredential) {
          const fp = this.computeFingerprint(v.sanitizedToken);
          const defaultExpiry = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
          this.metadata.activeCredential = {
            secretReference: 'env://M2_GITHUB_TOKEN',
            tokenFingerprintSha256: fp,
            tokenPrefix: this.computeSafePrefix(v.sanitizedToken),
            createdAt: new Date().toISOString(),
            expiresAt: defaultExpiry,
            status: 'ACTIVE',
            repositoryScope: 'm2premium/M2_Master_Repository',
            daysUntilExpiry: 90,
          };
          this.saveMetadata();
        }
        return;
      }
    }

    // 2. Read from AES-256-GCM encrypted file (NEVER purge/overwrite ciphertext on decryption mismatch)
    try {
      if (fs.existsSync(this.tokenEncryptedFile)) {
        const encryptedBytes = fs.readFileSync(this.tokenEncryptedFile);
        const decrypted = this.decrypt(encryptedBytes);
        const v = this.validateTokenFormat(decrypted);
        if (v.isValid) {
          this.cachedRawToken = v.sanitizedToken;
          this.lastDecryptionError = null;
          return;
        } else {
          this.lastDecryptionError = 'Decrypted GitHub vault payload failed token format verification.';
          this.cachedRawToken = null;
        }
      }
    } catch (e: any) {
      this.lastDecryptionError = 'AES-256-GCM decryption failed (check M2_VAULT_MASTER_KEY consistency). Encrypted artifact preserved.';
      console.warn('[M2GitHubCredentialVault] Error decrypting stored token (preserving ciphertext):', e?.message || 'DECRYPT_ERROR');
      this.cachedRawToken = null;
    }
  }

  /**
   * Asynchronously synchronize token from AWS Secrets Manager if configured
   */
  public async syncFromAwsSecretsManager(): Promise<{ success: boolean; status: string; error?: string }> {
    this.ensureInitialized();
    if (!this.useAwsSecretsManager) {
      return { success: false, status: 'SKIPPED', error: 'AWS Secrets Manager not enabled.' };
    }

    try {
      const res = await m2AwsSecretsManagerService.getSecret(this.awsSecretName);
      if (res.success && res.data) {
        const v = this.validateTokenFormat(res.data);
        if (v.isValid) {
          this.cachedRawToken = v.sanitizedToken;
          this.lastDecryptionError = null;
          // Also refresh local AES-256-GCM backup atomically
          const encrypted = this.encrypt(v.sanitizedToken);
          this.atomicWriteFileSync(this.tokenEncryptedFile, encrypted, 0o600);
          this.checkExpiryAndStatus();
          this.logAudit('AWS_SYNC_SUCCESS', 'System Vault Synchronizer', 'SUCCESS', `Synchronized token from AWS Secrets Manager: ${this.awsSecretName}`);
          return { success: true, status: 'SYNCHRONIZED' };
        }
      }
      return { success: false, status: 'AWS_EMPTY_OR_INVALID', error: res.error };
    } catch (err: any) {
      return { success: false, status: 'AWS_ERROR', error: err?.message };
    }
  }

  /**
   * Securely overwrite and purge raw token storage
   */
  private purgeRawTokenStorage(): void {
    this.cachedRawToken = null;
    try {
      if (fs.existsSync(this.tokenEncryptedFile)) {
        // Zero-fill file before unlinking
        const size = fs.statSync(this.tokenEncryptedFile).size;
        fs.writeFileSync(this.tokenEncryptedFile, Buffer.alloc(Math.max(size, 64), 0));
        fs.unlinkSync(this.tokenEncryptedFile);
      }
    } catch {}
  }

  /**
   * Append audit log entry (Zero credential leakage guaranteed)
   */
  public logAudit(action: string, actor: string, status: 'SUCCESS' | 'DENIED' | 'FAILED' | 'WARNING', details: string) {
    this.ensureInitialized();
    // Redact any patterns resembling tokens or keys
    const sanitized = details
      .replace(/ghp_[a-zA-Z0-9]{20,}/g, 'ghp_***[REDACTED]')
      .replace(/github_pat_[a-zA-Z0-9_]{20,}/g, 'github_pat_***[REDACTED]')
      .replace(/bearer\s+[^\s]+/gi, 'Bearer ***[REDACTED]')
      .replace(/token=[^&\s]+/gi, 'token=***[REDACTED]');

    const entry = {
      id: `AUD-VAULT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      timestamp: new Date().toISOString(),
      action,
      actor,
      status,
      details: sanitized,
    };

    this.metadata.auditLogs.unshift(entry);
    if (this.metadata.auditLogs.length > 100) this.metadata.auditLogs.pop();
    this.saveMetadata();
  }

  /**
   * Strict ByteString & ASCII Token Format Validator
   */
  public validateTokenFormat(token: unknown): TokenValidationResult {
    if (typeof token !== 'string') {
      return { isValid: false, sanitizedToken: '', error: 'Token must be a valid string.' };
    }
    const trimmed = token.trim();
    if (trimmed.length === 0) {
      return { isValid: false, sanitizedToken: '', error: 'Token cannot be empty.' };
    }
    if (trimmed.length < 20 || trimmed.length > 255) {
      return {
        isValid: false,
        sanitizedToken: '',
        error: 'Token length is invalid. GitHub tokens must be between 20 and 255 characters.',
      };
    }
    // Reject common placeholder values
    const lower = trimmed.toLowerCase();
    if (
      lower.includes('placeholder') ||
      lower.includes('your_token') ||
      lower.includes('token_here') ||
      lower === 'undefined' ||
      lower === 'null' ||
      lower.startsWith('example')
    ) {
      return {
        isValid: false,
        sanitizedToken: '',
        error: 'Placeholder token rejected. Please provide a valid GitHub Personal Access Token.',
      };
    }
    // Strictly verify every character is within the visible ASCII printable range [0x21, 0x7E]
    for (let i = 0; i < trimmed.length; i++) {
      const code = trimmed.charCodeAt(i);
      if (code < 0x21 || code > 0x7e) {
        return {
          isValid: false,
          sanitizedToken: '',
          error: 'Invalid token encoding: Token contains non-ASCII characters or whitespace. Only standard ASCII characters are permitted.',
        };
      }
    }
    // Validate standard allowed token character set
    if (!/^[A-Za-z0-9_.~+-]+$/.test(trimmed)) {
      return {
        isValid: false,
        sanitizedToken: '',
        error: 'Invalid token format: Token contains unsupported characters.',
      };
    }
    return { isValid: true, sanitizedToken: trimmed };
  }

  /**
   * Compute standard SHA-256 fingerprint (prefix 'SHA256:<hex>')
   */
  public computeFingerprint(token: string): string {
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    return `SHA256:${hash}`;
  }

  /**
   * Compute safe display prefix (e.g. 'github_pat_11A...4x9Z')
   */
  public computeSafePrefix(token: string): string {
    if (token.length <= 12) return '••••••••••••';
    const start = token.substring(0, 10);
    const end = token.substring(token.length - 4);
    return `${start}...${end}`;
  }

  /**
   * Dynamic Expiry and Status Evaluator:
   * Evaluates active credential status relative to current server time.
   */
  public checkExpiryAndStatus(): GitHubCredentialStatus {
    this.ensureInitialized();
    const cred = this.metadata.activeCredential;
    if (!cred || !this.cachedRawToken) {
      if (cred) {
        cred.status = 'NOT_CONFIGURED';
        this.saveMetadata();
      }
      return 'NOT_CONFIGURED';
    }

    const now = Date.now();
    const expiryTime = new Date(cred.expiresAt).getTime();

    if (isNaN(expiryTime)) {
      cred.status = 'INVALID';
      this.saveMetadata();
      return 'INVALID';
    }

    const diffMs = expiryTime - now;
    const diffDays = Math.ceil(diffMs / (24 * 60 * 60 * 1000));
    cred.daysUntilExpiry = Math.max(0, diffDays);

    // If already marked invalid or revoked by GitHub 401/403, retain that
    if (cred.status === 'INVALID' || cred.status === 'REVOKED') {
      return cred.status;
    }

    // 1. Reached or passed expiry
    if (diffMs <= 0) {
      if (cred.status !== 'EXPIRED') {
        cred.status = 'EXPIRED';
        this.logAudit(
          'CREDENTIAL_EXPIRED',
          'SYSTEM_SCHEDULER',
          'WARNING',
          `GitHub token fingerprint ${cred.tokenFingerprintSha256.substring(0, 16)}... reached expiry date ${cred.expiresAt}. Repository operations blocked.`
        );
        this.recordInHistory(cred, 'Token reached configured expiration date');
      }
      this.saveMetadata();
      return 'EXPIRED';
    }

    // 2. Expiring soon: within 14 days
    if (diffDays <= 14) {
      if (cred.status !== 'EXPIRING_SOON') {
        cred.status = 'EXPIRING_SOON';
        this.logAudit(
          'CREDENTIAL_EXPIRING_SOON',
          'SYSTEM_SCHEDULER',
          'WARNING',
          `GitHub token fingerprint ${cred.tokenFingerprintSha256.substring(0, 16)}... expires in ${diffDays} day(s). Owner renewal required.`
        );
      }
      this.saveMetadata();
      return 'EXPIRING_SOON';
    }

    // 3. Active
    if (cred.status !== 'ACTIVE') {
      cred.status = 'ACTIVE';
      this.saveMetadata();
    }
    return 'ACTIVE';
  }

  /**
   * Helper to append record into credentialHistory without raw token
   */
  private recordInHistory(cred: ActiveGitHubCredential, reason: string, replacementId?: string) {
    const histEntry: GitHubCredentialHistoryEntry = {
      credentialId: `CRED-HIST-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      tokenFingerprintSha256: cred.tokenFingerprintSha256,
      createdAt: cred.createdAt,
      expiredAt: cred.status === 'EXPIRED' ? cred.expiresAt : undefined,
      revokedAt: cred.status === 'REVOKED' || cred.status === 'INVALID' ? new Date().toISOString() : undefined,
      status: cred.status,
      replacementCredentialId: replacementId,
      reason,
      lastValidatedAt: cred.lastValidatedAt,
    };
    this.metadata.credentialHistory.unshift(histEntry);
    if (this.metadata.credentialHistory.length > 50) this.metadata.credentialHistory.pop();
  }

  /**
   * SAVE CREDENTIAL (Initial Save or Setting)
   */
  public saveCredential(
    rawToken: string,
    expiresAt: string,
    actor: string = 'Owner Super Admin'
  ): { success: boolean; activeCredential?: ActiveGitHubCredential; error?: string } {
    this.ensureInitialized();
    // 1. Validate token format
    const v = this.validateTokenFormat(rawToken);
    if (!v.isValid) {
      this.logAudit('SAVE_CREDENTIAL_FAILED', actor, 'FAILED', `Token validation failed: ${v.error}`);
      return { success: false, error: v.error };
    }

    // 2. Validate expiresAt
    const expiryDate = new Date(expiresAt);
    if (isNaN(expiryDate.getTime())) {
      return { success: false, error: 'Invalid expiresAt: must be a valid ISO-8601 date string.' };
    }
    if (expiryDate.getTime() <= Date.now()) {
      return { success: false, error: 'Token expiration date must be in the future.' };
    }

    // 3. Encrypt and persist raw token locally in AES-256-GCM vault atomically
    try {
      const encrypted = this.encrypt(v.sanitizedToken);
      this.atomicWriteFileSync(this.tokenEncryptedFile, encrypted, 0o600);
      this.cachedRawToken = v.sanitizedToken;
      this.lastDecryptionError = null;
    } catch (e: any) {
      this.logAudit('SAVE_CREDENTIAL_ERROR', actor, 'FAILED', `Encryption error: ${e.message}`);
      return { success: false, error: `Failed to encrypt token in server vault: ${e.message}` };
    }

    // 4. If AWS Secrets Manager is enabled, mirror to AWS
    if (this.useAwsSecretsManager) {
      m2AwsSecretsManagerService
        .putSecret(v.sanitizedToken, this.awsSecretName)
        .then((res) => {
          if (res.success) {
            this.logAudit('AWS_SECRETS_MANAGER_SYNC', actor, 'SUCCESS', `Token persisted to AWS Secrets Manager: ${this.awsSecretName}`);
          } else {
            this.logAudit('AWS_SECRETS_MANAGER_SYNC_WARN', actor, 'WARNING', `AWS sync notice: ${res.error}`);
          }
        })
        .catch((err) => {
          this.logAudit('AWS_SECRETS_MANAGER_SYNC_ERR', actor, 'WARNING', `AWS error: ${err?.message}`);
        });
    }

    // 5. Update metadata
    const fingerprint = this.computeFingerprint(v.sanitizedToken);
    const prefix = this.computeSafePrefix(v.sanitizedToken);
    const diffDays = Math.ceil((expiryDate.getTime() - Date.now()) / (24 * 60 * 60 * 1000));
    const initialStatus: GitHubCredentialStatus = diffDays <= 14 ? 'EXPIRING_SOON' : 'ACTIVE';

    // If an existing credential existed, move it to history
    if (this.metadata.activeCredential) {
      this.recordInHistory(this.metadata.activeCredential, 'Replaced with newly saved token');
    }

    this.metadata.activeCredential = {
      secretReference: this.useAwsSecretsManager
        ? `aws-secrets-manager://${this.awsSecretName}`
        : 'vault://m2-github-token-v2',
      tokenFingerprintSha256: fingerprint,
      tokenPrefix: prefix,
      createdAt: new Date().toISOString(),
      expiresAt: expiryDate.toISOString(),
      status: initialStatus,
      repositoryScope: 'm2premium/M2_Master_Repository',
      daysUntilExpiry: diffDays,
    };

    this.saveMetadata();
    this.logAudit(
      'SAVE_CREDENTIAL_SUCCESS',
      actor,
      'SUCCESS',
      `Secure token stored in ${this.useAwsSecretsManager ? 'AWS Secrets Manager & AES-256-GCM vault' : 'AES-256-GCM vault'}. Fingerprint: ${fingerprint.substring(0, 16)}... Expires: ${expiresAt}`
    );

    return {
      success: true,
      activeCredential: { ...this.metadata.activeCredential },
    };
  }

  /**
   * REPLACE / RENEW CREDENTIAL
   * Renewal strictly means providing a newly issued GitHub token.
   * Securely shreds the old raw token and preserves only metadata history.
   */
  public replaceCredential(
    newToken: string,
    newExpiresAt: string,
    reason: string = 'Owner token rotation/renewal',
    actor: string = 'Owner Super Admin'
  ): { success: boolean; activeCredential?: ActiveGitHubCredential; error?: string } {
    this.ensureInitialized();
    const previous = this.metadata.activeCredential;
    const previousFingerprint = previous?.tokenFingerprintSha256 || 'NONE';

    // Save the new credential
    const saveRes = this.saveCredential(newToken, newExpiresAt, actor);
    if (!saveRes.success || !saveRes.activeCredential) {
      return saveRes;
    }

    const replacementId = saveRes.activeCredential.tokenFingerprintSha256.substring(0, 16);

    this.logAudit(
      'REPLACE_CREDENTIAL_SUCCESS',
      actor,
      'SUCCESS',
      `Previous credential (${previousFingerprint.substring(0, 16)}...) rotated. New credential active (${replacementId}...). Reason: ${reason}`
    );

    return saveRes;
  }

  /**
   * CLEAR CREDENTIAL
   * Overwrites and deletes raw token material, records history entry.
   */
  public clearCredential(
    reason: string = 'Owner manual vault purge',
    actor: string = 'Owner Super Admin'
  ): boolean {
    this.ensureInitialized();
    if (this.metadata.activeCredential) {
      this.metadata.activeCredential.status = 'REVOKED';
      this.recordInHistory(this.metadata.activeCredential, reason);
      this.metadata.activeCredential = null;
    }
    this.purgeRawTokenStorage();
    this.saveMetadata();

    if (this.useAwsSecretsManager) {
      m2AwsSecretsManagerService.putSecret('', this.awsSecretName).catch(() => {});
    }

    this.logAudit('CLEAR_CREDENTIAL', actor, 'SUCCESS', `Token purged from vault. Reason: ${reason}`);
    return true;
  }

  /**
   * Mark token invalid (e.g. GitHub returns HTTP 401 or 403)
   */
  public markInvalid(reason: string, actor: string = 'GitHub Sentinel'): void {
    this.ensureInitialized();
    if (this.metadata.activeCredential) {
      this.metadata.activeCredential.status = 'INVALID';
      this.metadata.activeCredential.lastValidatedAt = new Date().toISOString();
      this.metadata.activeCredential.lastValidationStatus = `FAILED: ${reason}`;
      this.saveMetadata();
      this.logAudit('CREDENTIAL_INVALIDATED', actor, 'WARNING', `Token invalidated: ${reason}`);
    }
  }

  /**
   * Update validation status on successful GitHub handshake
   */
  public recordValidationSuccess(): void {
    this.ensureInitialized();
    if (this.metadata.activeCredential) {
      this.metadata.activeCredential.lastValidatedAt = new Date().toISOString();
      this.metadata.activeCredential.lastValidationStatus = 'SUCCESS';
      if (this.metadata.activeCredential.status === 'INVALID') {
        this.metadata.activeCredential.status = 'ACTIVE';
      }
      this.saveMetadata();
    }
  }

  /**
   * Retrieve raw token strictly for server-side GitHub gateway dispatch.
   * Returns null if not configured, expired, or invalid.
   */
  public getRawTokenForGateway(): string | null {
    this.ensureInitialized();
    const status = this.checkExpiryAndStatus();
    if (status === 'EXPIRED' || status === 'INVALID' || status === 'REVOKED' || status === 'NOT_CONFIGURED') {
      return null;
    }
    return this.cachedRawToken;
  }

  /**
   * Get sanitized status for client responses (Zero token disclosure)
   */
  public getSanitizedStatus(): {
    vaultProvider: string;
    durableStorageTarget: string;
    hasActiveCredential: boolean;
    activeCredential: ActiveGitHubCredential | null;
    status: GitHubCredentialStatus;
    awsStatus?: ReturnType<typeof m2AwsSecretsManagerService.getStatus>;
  } {
    this.ensureInitialized();
    const status = this.checkExpiryAndStatus();
    return {
      vaultProvider: this.useAwsSecretsManager ? 'AWS_SECRETS_MANAGER' : 'ENCRYPTED_PERSISTENT_FILE',
      durableStorageTarget: this.useAwsSecretsManager
        ? `aws-secrets-manager://${this.awsSecretName}`
        : this.vaultDir,
      hasActiveCredential: !!this.metadata.activeCredential && !!this.cachedRawToken,
      activeCredential: this.metadata.activeCredential ? { ...this.metadata.activeCredential } : null,
      status,
      awsStatus: m2AwsSecretsManagerService.getStatus(),
    };
  }

  /**
   * Get credential history (Zero raw tokens)
   */
  public getCredentialHistory(): GitHubCredentialHistoryEntry[] {
    this.ensureInitialized();
    return [...this.metadata.credentialHistory];
  }

  /**
   * Get sanitized audit logs
   */
  public getAuditLogs() {
    this.ensureInitialized();
    return [...this.metadata.auditLogs];
  }

  /**
   * Safe vault persistence health diagnostics (Zero secret disclosure)
   */
  public getVaultHealthInfo() {
    this.ensureInitialized();
    const envKey = process.env.M2_VAULT_MASTER_KEY?.trim();
    return {
      vaultDirectoryName: path.basename(this.vaultDir),
      explicitDirConfigured: Boolean(process.env.M2_VAULT_DIR?.trim()),
      usingStableEnvMasterKey: Boolean(envKey && !envKey.startsWith('CHANGE_THIS') && envKey.length >= 32),
      awsSecretsManagerEnabled: this.useAwsSecretsManager,
      encryptedTokenFilePresent: fs.existsSync(this.tokenEncryptedFile),
      decryptionError: this.lastDecryptionError,
    };
  }
}

export const m2GitHubCredentialVault = M2GitHubCredentialVault.getInstance();
