// src/server/m2FatherTrackerAccessService.ts
// Server-side access control, password hashing (salted scrypt), rate limiting,
// temporary lockout, 5-minute sliding inactivity sessions, and trusted-source
// registration challenge/HMAC verification for the M2 Master Father Tracking Module.
// Zero plaintext passwords stored or logged. Zero exposure to client bundles.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface ScryptCredentialRecord {
  version: 1;
  saltHex: string;
  hashHex: string;
  algorithm: 'scrypt';
  createdAt: string;
  updatedAt: string;
}

export interface TrackerAccessSession {
  tokenHash: string;
  createdAt: number;
  lastActivityAt: number;
  expiresAt: number;
  inactivityTimeoutMs: number;
  clientKey: string;
}

interface PersistedRuntimeState {
  version: 1;
  savedAt: string;
  sessions: TrackerAccessSession[];
  challenges: TrustedRegistrationChallenge[];
}

export interface TrustedRegistrationChallenge {
  challengeId: string;
  nonce: string;
  issuedAt: number;
  expiresAt: number;
  consumed: boolean;
  packageHint: string | null;
}

interface FailedAttemptBucket {
  count: number;
  firstAttemptAt: number;
  lockedUntil: number;
}

export const TRACKER_INACTIVITY_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes
export const TRACKER_MAX_FAILED_ATTEMPTS = 5;
export const TRACKER_LOCKOUT_DURATION_MS = 5 * 60 * 1000; // 5 minutes
export const CHALLENGE_TTL_MS = 10 * 60 * 1000; // 10 minutes

const DEFAULT_CREDENTIAL_FILE = path.resolve(
  process.env.M2_MASTER_DATA_DIR || path.join(process.cwd(), 'data'),
  'm2-father-tracker-access.json'
);

const DEFAULT_RUNTIME_FILE = path.resolve(
  process.env.M2_MASTER_DATA_DIR || path.join(process.cwd(), 'data'),
  'm2-father-tracker-runtime.json'
);

function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token, 'utf8').digest('hex');
}

function hashPasswordScrypt(password: string, saltHex?: string): { saltHex: string; hashHex: string } {
  const salt = saltHex ? Buffer.from(saltHex, 'hex') : crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, 64);
  return {
    saltHex: salt.toString('hex'),
    hashHex: derived.toString('hex'),
  };
}

function timingSafeHexEqual(expectedHex: string, actualHex: string): boolean {
  if (!expectedHex || !actualHex || expectedHex.length !== actualHex.length) return false;
  const a = Buffer.from(expectedHex, 'hex');
  const b = Buffer.from(actualHex, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export class M2FatherTrackerAccessService {
  private credentialFilePath: string;
  private runtimeFilePath: string;
  private sessions = new Map<string, TrackerAccessSession>();
  private failedAttempts = new Map<string, FailedAttemptBucket>();
  private challenges = new Map<string, TrustedRegistrationChallenge>();
  private envHashCache: { source: string; saltHex: string; hashHex: string } | null = null;
  private claimedMemoryRecord: ScryptCredentialRecord | null = null;
  private challengeSigningKey: Buffer;
  private inactivityTimeoutMs: number;
  private maxFailedAttempts: number;
  private lockoutDurationMs: number;
  private overrideEnvPassword?: string;
  private persistToDisk: boolean;

  constructor(options: {
    credentialFilePath?: string;
    runtimeFilePath?: string;
    inactivityTimeoutMs?: number;
    maxFailedAttempts?: number;
    lockoutDurationMs?: number;
    overrideEnvPassword?: string;
    persistToDisk?: boolean;
  } = {}) {
    this.credentialFilePath = options.credentialFilePath || DEFAULT_CREDENTIAL_FILE;
    this.runtimeFilePath = options.runtimeFilePath || DEFAULT_RUNTIME_FILE;
    this.inactivityTimeoutMs = options.inactivityTimeoutMs ?? TRACKER_INACTIVITY_TIMEOUT_MS;
    this.maxFailedAttempts = options.maxFailedAttempts ?? TRACKER_MAX_FAILED_ATTEMPTS;
    this.lockoutDurationMs = options.lockoutDurationMs ?? TRACKER_LOCKOUT_DURATION_MS;
    this.overrideEnvPassword = options.overrideEnvPassword;
    this.persistToDisk = options.persistToDisk ?? true;

    const envSigning = process.env.M2_MASTER_API_SIGNING_SECRET;
    this.challengeSigningKey =
      envSigning && envSigning.trim().length >= 16
        ? crypto.createHash('sha256').update(envSigning.trim(), 'utf8').digest()
        : crypto.randomBytes(32);

    if (this.persistToDisk) {
      this.loadCredentialRecordFromDisk();
      this.loadRuntimeStateFromDisk();
    }
  }

  private getConfiguredEnvPassword(): string {
    const raw =
      this.overrideEnvPassword !== undefined
        ? this.overrideEnvPassword
        : process.env.M2_FATHER_TRACKER_ACCESS_PASSWORD;
    return typeof raw === 'string' ? raw.trim() : '';
  }

  private loadCredentialRecordFromDisk(): void {
    try {
      if (!fs.existsSync(this.credentialFilePath)) return;
      const raw = fs.readFileSync(this.credentialFilePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<ScryptCredentialRecord>;
      if (
        parsed.algorithm === 'scrypt' &&
        typeof parsed.saltHex === 'string' &&
        typeof parsed.hashHex === 'string' &&
        parsed.saltHex.length >= 32 &&
        parsed.hashHex.length === 128
      ) {
        this.claimedMemoryRecord = {
          version: 1,
          saltHex: parsed.saltHex,
          hashHex: parsed.hashHex,
          algorithm: 'scrypt',
          createdAt: parsed.createdAt || new Date().toISOString(),
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
      }
    } catch {
      // Corrupt or unreadable file is treated as unconfigured safely
    }
  }

  private saveCredentialRecordToDisk(record: ScryptCredentialRecord): void {
    if (!this.persistToDisk) return;
    const dir = path.dirname(this.credentialFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmp = `${this.credentialFilePath}.tmp.${process.pid}.${Date.now()}`;
    fs.writeFileSync(tmp, JSON.stringify(record, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmp, this.credentialFilePath);
  }

  private loadRuntimeStateFromDisk(): void {
    try {
      if (!fs.existsSync(this.runtimeFilePath)) return;
      const raw = fs.readFileSync(this.runtimeFilePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedRuntimeState>;
      const now = Date.now();
      if (Array.isArray(parsed.sessions)) {
        for (const s of parsed.sessions) {
          if (
            s &&
            typeof s.tokenHash === 'string' &&
            s.tokenHash.length === 64 &&
            typeof s.expiresAt === 'number' &&
            s.expiresAt > now
          ) {
            this.sessions.set(s.tokenHash, s);
          }
        }
      }
      if (Array.isArray(parsed.challenges)) {
        for (const c of parsed.challenges) {
          // Keep unexpired challenges AND recently consumed challenges (replay protection across restarts)
          if (
            c &&
            typeof c.challengeId === 'string' &&
            typeof c.nonce === 'string' &&
            typeof c.expiresAt === 'number' &&
            c.expiresAt > now
          ) {
            this.challenges.set(c.challengeId, c);
          }
        }
      }
    } catch {
      // Corrupt runtime file is safely ignored and replaced on next write
    }
  }

  private saveRuntimeStateToDisk(): void {
    if (!this.persistToDisk) return;
    try {
      this.purgeExpiredSessionsAndChallenges();
      const dir = path.dirname(this.runtimeFilePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const payload: PersistedRuntimeState = {
        version: 1,
        savedAt: new Date().toISOString(),
        sessions: Array.from(this.sessions.values()),
        challenges: Array.from(this.challenges.values()),
      };
      const tmp = `${this.runtimeFilePath}.tmp.${process.pid}.${Date.now()}`;
      fs.writeFileSync(tmp, JSON.stringify(payload, null, 2), { encoding: 'utf8', mode: 0o600 });
      fs.renameSync(tmp, this.runtimeFilePath);
    } catch {
      // Non-fatal; in-memory state remains authoritative for this process
    }
  }

  private purgeExpiredSessionsAndChallenges(): void {
    const now = Date.now();
    for (const [hash, s] of this.sessions.entries()) {
      if (now > s.expiresAt || now - s.lastActivityAt > s.inactivityTimeoutMs) {
        this.sessions.delete(hash);
      }
    }
    this.purgeExpiredChallenges();
  }

  public getPersistenceStats() {
    this.purgeExpiredSessionsAndChallenges();
    return {
      durablePersistenceEnabled: this.persistToDisk,
      activeSessionsCount: this.sessions.size,
      trackedChallengesCount: this.challenges.size,
      credentialInitialized: this.isConfigured(),
      credentialMode: this.getSourceMode(),
    };
  }

  public isConfigured(): boolean {
    return this.getConfiguredEnvPassword().length > 0 || this.claimedMemoryRecord !== null;
  }

  public getSourceMode(): 'ENV_PASSWORD' | 'CLAIMED_HASH' | 'UNCONFIGURED' {
    if (this.getConfiguredEnvPassword().length > 0) return 'ENV_PASSWORD';
    if (this.claimedMemoryRecord !== null) return 'CLAIMED_HASH';
    return 'UNCONFIGURED';
  }

  public getStatus(clientKey: string, sessionToken?: string | null) {
    const bucket = this.getActiveLockout(clientKey);
    const verified = sessionToken ? this.verifySession(sessionToken, false) : null;
    return {
      configured: this.isConfigured(),
      setupRequired: !this.isConfigured(),
      mode: this.getSourceMode(),
      authenticated: Boolean(verified),
      inactivityTimeoutSeconds: Math.round(this.inactivityTimeoutMs / 1000),
      maxFailedAttempts: this.maxFailedAttempts,
      lockedOut: bucket.lockedOut,
      retryAfterSeconds: bucket.retryAfterSeconds,
      remainingAttempts: bucket.remainingAttempts,
      sessionExpiresAt: verified ? new Date(verified.expiresAt).toISOString() : null,
    };
  }

  public claimInitialPassword(
    password: string,
    clientKey: string
  ): {
    success: boolean;
    statusCode: number;
    error?: string;
    sessionToken?: string;
    expiresAt?: string;
    inactivityTimeoutSeconds?: number;
  } {
    if (this.isConfigured()) {
      return {
        success: false,
        statusCode: 409,
        error: 'Father Tracking Module access password is already configured.',
      };
    }

    const clean = typeof password === 'string' ? password.trim() : '';
    if (clean.length < 4 || clean.length > 128) {
      return {
        success: false,
        statusCode: 400,
        error: 'Access password must be between 4 and 128 characters.',
      };
    }

    const nowIso = new Date().toISOString();
    const { saltHex, hashHex } = hashPasswordScrypt(clean);
    const record: ScryptCredentialRecord = {
      version: 1,
      saltHex,
      hashHex,
      algorithm: 'scrypt',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    this.claimedMemoryRecord = record;
    try {
      this.saveCredentialRecordToDisk(record);
    } catch {
      // Memory record still active for current process
    }

    const session = this.createSession(clientKey);
    return {
      success: true,
      statusCode: 201,
      sessionToken: session.rawToken,
      expiresAt: new Date(session.record.expiresAt).toISOString(),
      inactivityTimeoutSeconds: Math.round(this.inactivityTimeoutMs / 1000),
    };
  }

  private getActiveLockout(clientKey: string): {
    lockedOut: boolean;
    retryAfterSeconds: number;
    remainingAttempts: number;
  } {
    const now = Date.now();
    const bucket = this.failedAttempts.get(clientKey);
    if (!bucket) {
      return {
        lockedOut: false,
        retryAfterSeconds: 0,
        remainingAttempts: this.maxFailedAttempts,
      };
    }
    if (bucket.lockedUntil > now) {
      return {
        lockedOut: true,
        retryAfterSeconds: Math.max(1, Math.ceil((bucket.lockedUntil - now) / 1000)),
        remainingAttempts: 0,
      };
    }
    // Reset expired lockout / stale attempt window
    if (bucket.lockedUntil > 0 || now - bucket.firstAttemptAt > this.lockoutDurationMs) {
      this.failedAttempts.delete(clientKey);
      return {
        lockedOut: false,
        retryAfterSeconds: 0,
        remainingAttempts: this.maxFailedAttempts,
      };
    }
    return {
      lockedOut: false,
      retryAfterSeconds: 0,
      remainingAttempts: Math.max(0, this.maxFailedAttempts - bucket.count),
    };
  }

  private recordFailure(clientKey: string): {
    lockedOut: boolean;
    retryAfterSeconds: number;
    remainingAttempts: number;
  } {
    const now = Date.now();
    let bucket = this.failedAttempts.get(clientKey);
    if (!bucket || now - bucket.firstAttemptAt > this.lockoutDurationMs) {
      bucket = { count: 0, firstAttemptAt: now, lockedUntil: 0 };
    }
    bucket.count += 1;
    if (bucket.count >= this.maxFailedAttempts) {
      bucket.lockedUntil = now + this.lockoutDurationMs;
      this.failedAttempts.set(clientKey, bucket);
      return {
        lockedOut: true,
        retryAfterSeconds: Math.ceil(this.lockoutDurationMs / 1000),
        remainingAttempts: 0,
      };
    }
    this.failedAttempts.set(clientKey, bucket);
    return {
      lockedOut: false,
      retryAfterSeconds: 0,
      remainingAttempts: Math.max(0, this.maxFailedAttempts - bucket.count),
    };
  }

  private verifyPasswordInternal(candidate: string): boolean {
    const envPass = this.getConfiguredEnvPassword();
    if (envPass.length > 0) {
      if (!this.envHashCache || this.envHashCache.source !== envPass) {
        const computed = hashPasswordScrypt(envPass);
        this.envHashCache = { source: envPass, ...computed };
      }
      const attempt = hashPasswordScrypt(candidate, this.envHashCache.saltHex);
      return timingSafeHexEqual(this.envHashCache.hashHex, attempt.hashHex);
    }

    if (this.claimedMemoryRecord) {
      const attempt = hashPasswordScrypt(candidate, this.claimedMemoryRecord.saltHex);
      return timingSafeHexEqual(this.claimedMemoryRecord.hashHex, attempt.hashHex);
    }

    return false;
  }

  public unlock(
    candidatePassword: string,
    clientKey: string
  ): {
    success: boolean;
    statusCode: number;
    error?: string;
    lockedOut?: boolean;
    retryAfterSeconds?: number;
    remainingAttempts?: number;
    sessionToken?: string;
    expiresAt?: string;
    inactivityTimeoutSeconds?: number;
  } {
    if (!this.isConfigured()) {
      return {
        success: false,
        statusCode: 412,
        error: 'Module access password has not been configured yet. Complete initial setup.',
      };
    }

    const lockout = this.getActiveLockout(clientKey);
    if (lockout.lockedOut) {
      return {
        success: false,
        statusCode: 429,
        lockedOut: true,
        retryAfterSeconds: lockout.retryAfterSeconds,
        remainingAttempts: 0,
        error: `Too many failed attempts. Access temporarily locked for ${lockout.retryAfterSeconds}s.`,
      };
    }

    const clean = typeof candidatePassword === 'string' ? candidatePassword.trim() : '';
    if (!clean || !this.verifyPasswordInternal(clean)) {
      const after = this.recordFailure(clientKey);
      return {
        success: false,
        statusCode: after.lockedOut ? 429 : 401,
        lockedOut: after.lockedOut,
        retryAfterSeconds: after.retryAfterSeconds,
        remainingAttempts: after.remainingAttempts,
        error: after.lockedOut
          ? `Too many failed attempts. Access temporarily locked for ${after.retryAfterSeconds}s.`
          : `Incorrect password. ${after.remainingAttempts} attempt(s) remaining before temporary lockout.`,
      };
    }

    this.failedAttempts.delete(clientKey);
    const session = this.createSession(clientKey);
    return {
      success: true,
      statusCode: 200,
      sessionToken: session.rawToken,
      expiresAt: new Date(session.record.expiresAt).toISOString(),
      inactivityTimeoutSeconds: Math.round(this.inactivityTimeoutMs / 1000),
    };
  }

  private createSession(clientKey: string): { rawToken: string; record: TrackerAccessSession } {
    const now = Date.now();
    const rawToken = `m2ft_${crypto.randomBytes(32).toString('hex')}`;
    const tokenHash = hashSessionToken(rawToken);
    const record: TrackerAccessSession = {
      tokenHash,
      createdAt: now,
      lastActivityAt: now,
      expiresAt: now + this.inactivityTimeoutMs,
      inactivityTimeoutMs: this.inactivityTimeoutMs,
      clientKey,
    };
    this.sessions.set(tokenHash, record);
    this.saveRuntimeStateToDisk();
    return { rawToken, record };
  }

  public verifySession(token: string | undefined | null, touchActivity = true): TrackerAccessSession | null {
    if (!token || typeof token !== 'string' || !token.startsWith('m2ft_')) {
      return null;
    }
    const tokenHash = hashSessionToken(token);
    const session = this.sessions.get(tokenHash);
    if (!session) return null;

    const now = Date.now();
    if (now > session.expiresAt || now - session.lastActivityAt > this.inactivityTimeoutMs) {
      this.sessions.delete(tokenHash);
      this.saveRuntimeStateToDisk();
      return null;
    }

    if (touchActivity) {
      session.lastActivityAt = now;
      session.expiresAt = now + this.inactivityTimeoutMs;
      this.saveRuntimeStateToDisk();
    }
    return session;
  }

  public lock(token?: string | null): boolean {
    if (!token) return false;
    const deleted = this.sessions.delete(hashSessionToken(token));
    if (deleted) {
      this.saveRuntimeStateToDisk();
    }
    return deleted;
  }

  // =========================================================================
  // TRUSTED-SOURCE REGISTRATION CHALLENGE & HMAC-SHA256 VERIFICATION
  // =========================================================================
  public issueRegistrationChallenge(packageHint?: string): TrustedRegistrationChallenge {
    this.purgeExpiredChallenges();
    const now = Date.now();
    const challenge: TrustedRegistrationChallenge = {
      challengeId: `M2-CHL-${crypto.randomBytes(6).toString('hex').toUpperCase()}`,
      nonce: crypto.randomBytes(24).toString('hex'),
      issuedAt: now,
      expiresAt: now + CHALLENGE_TTL_MS,
      consumed: false,
      packageHint:
        typeof packageHint === 'string' && packageHint.trim()
          ? packageHint.trim().toLowerCase().slice(0, 120)
          : null,
    };
    this.challenges.set(challenge.challengeId, challenge);
    this.saveRuntimeStateToDisk();
    return challenge;
  }

  public computeChallengeSignature(challengeId: string, nonce: string, payloadDigestHex: string): string {
    return crypto
      .createHmac('sha256', this.challengeSigningKey)
      .update(`${challengeId}.${nonce}.${payloadDigestHex}`, 'utf8')
      .digest('hex');
  }

  public verifyAndConsumeChallenge(params: {
    challengeId: string;
    nonce: string;
    signatureHex: string;
    rawPayloadString: string;
  }): { valid: boolean; reason?: string } {
    this.purgeExpiredChallenges();
    const challenge = this.challenges.get((params.challengeId || '').trim());
    if (!challenge) {
      return { valid: false, reason: 'Registration challenge not found or expired.' };
    }
    if (challenge.consumed) {
      return { valid: false, reason: 'Registration challenge has already been consumed (replay blocked).' };
    }
    if (Date.now() > challenge.expiresAt) {
      this.challenges.delete(challenge.challengeId);
      return { valid: false, reason: 'Registration challenge expired.' };
    }
    if (challenge.nonce !== (params.nonce || '').trim()) {
      return { valid: false, reason: 'Registration challenge nonce mismatch.' };
    }

    const digestHex = crypto
      .createHash('sha256')
      .update(params.rawPayloadString, 'utf8')
      .digest('hex');
    const expectedSig = this.computeChallengeSignature(challenge.challengeId, challenge.nonce, digestHex);
    if (!timingSafeHexEqual(expectedSig, (params.signatureHex || '').trim())) {
      return { valid: false, reason: 'Manifest source signature verification failed.' };
    }

    challenge.consumed = true;
    this.saveRuntimeStateToDisk();
    return { valid: true };
  }

  private purgeExpiredChallenges(): void {
    const now = Date.now();
    for (const [id, ch] of this.challenges.entries()) {
      if (now > ch.expiresAt) {
        this.challenges.delete(id);
      }
    }
  }
}

export const defaultFatherTrackerAccessService = new M2FatherTrackerAccessService();
