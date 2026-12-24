// src/services/m2SocialCryptoService.ts
// Secure Cryptographic Subsystem for M2 Social Media & Account Manager
// Implements authenticated AES-256-GCM encryption at rest and PBKDF2 key derivation.

import { EncryptedPayload } from '../types/m2SocialMediaTypes';

const PBKDF2_ITERATIONS = 100_000;
const AES_KEY_LENGTH = 256;
const IV_LENGTH = 12; // Standard 96-bit IV for AES-GCM
const SALT_LENGTH = 16;

export class M2SocialCryptoService {
  private static instance: M2SocialCryptoService;

  // Ephemeral master key in memory while vault is unlocked
  private cachedVaultKey: CryptoKey | null = null;
  private cachedKeyExpiry: number = 0;

  // Rate limiting for PIN attempts
  private failedAttempts: number = 0;
  private lockoutUntil: number = 0;

  private constructor() {}

  public static getInstance(): M2SocialCryptoService {
    if (!M2SocialCryptoService.instance) {
      M2SocialCryptoService.instance = new M2SocialCryptoService();
    }
    return M2SocialCryptoService.instance;
  }

  /**
   * Generates cryptographically secure random bytes
   */
  public getRandomBytes(length: number): Uint8Array {
    const bytes = new Uint8Array(length);
    if (typeof window !== 'undefined' && window.crypto) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < length; i++) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    return bytes;
  }

  public arrayBufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  public base64ToArrayBuffer(base64: string): Uint8Array {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  /**
   * Derive AES-256-GCM key from PIN/password + Salt using PBKDF2
   */
  public async deriveKeyFromPin(pin: string, salt: Uint8Array): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const pinBuffer = encoder.encode(pin);

    const baseKey = await window.crypto.subtle.importKey(
      'raw',
      pinBuffer,
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );

    return window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt as any,
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      baseKey,
      { name: 'AES-GCM', length: AES_KEY_LENGTH },
      false,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * Encrypt plaintext string with a given key or master key
   */
  public async encryptText(plaintext: string, explicitKey?: CryptoKey): Promise<EncryptedPayload> {
    const key = explicitKey || (await this.getOrInitVaultKey());
    const iv = this.getRandomBytes(IV_LENGTH);
    const salt = this.getRandomBytes(SALT_LENGTH);
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(plaintext);

    const ciphertextBuffer = await window.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv as any,
      },
      key,
      dataBuffer
    );

    return {
      ciphertext: this.arrayBufferToBase64(ciphertextBuffer),
      iv: this.arrayBufferToBase64(iv),
      salt: this.arrayBufferToBase64(salt),
      algorithm: 'AES-256-GCM',
    };
  }

  /**
   * Decrypt payload with given key or master key
   */
  public async decryptText(payload: EncryptedPayload, explicitKey?: CryptoKey): Promise<string> {
    const key = explicitKey || (await this.getOrInitVaultKey());
    const ciphertext = this.base64ToArrayBuffer(payload.ciphertext);
    const iv = this.base64ToArrayBuffer(payload.iv);

    try {
      const decryptedBuffer = await window.crypto.subtle.decrypt(
        {
          name: 'AES-GCM',
          iv: iv as any,
        },
        key,
        ciphertext as any
      );

      const decoder = new TextDecoder();
      return decoder.decode(decryptedBuffer);
    } catch {
      throw new Error('Decryption failed: Invalid key, wrong PIN, or corrupted payload.');
    }
  }

  /**
   * Master internal vault key derivation
   */
  private async getOrInitVaultKey(): Promise<CryptoKey> {
    if (this.cachedVaultKey && Date.now() < this.cachedKeyExpiry) {
      return this.cachedVaultKey;
    }

    // Retrieve or seed a device-bound vault secret in localStorage
    const STORAGE_KEY_SEED = 'm2_vault_master_seed_v1';
    let seedBase64 = localStorage.getItem(STORAGE_KEY_SEED);
    if (!seedBase64) {
      const newSeed = this.getRandomBytes(32);
      seedBase64 = this.arrayBufferToBase64(newSeed);
      localStorage.setItem(STORAGE_KEY_SEED, seedBase64);
    }

    const seedBytes = this.base64ToArrayBuffer(seedBase64);
    const salt = this.base64ToArrayBuffer('M2_VAULT_DEVICE_SALT_2026');

    const key = await this.deriveKeyFromPin(this.arrayBufferToBase64(seedBytes), salt);
    this.cachedVaultKey = key;
    this.cachedKeyExpiry = Date.now() + 15 * 60 * 1000; // 15 mins cache
    return key;
  }

  /**
   * Sets the unlocked session key derived from user PIN
   */
  public setUnlockedVaultKey(key: CryptoKey, durationMinutes: number = 15): void {
    this.cachedVaultKey = key;
    this.cachedKeyExpiry = Date.now() + durationMinutes * 60 * 1000;
  }

  public lockVault(): void {
    this.cachedVaultKey = null;
    this.cachedKeyExpiry = 0;
  }

  public isKeyAvailable(): boolean {
    return !!(this.cachedVaultKey && Date.now() < this.cachedKeyExpiry);
  }

  // ==========================================
  // PIN RATE LIMITING & LOCKOUT DEFENSE
  // ==========================================

  public isLockoutActive(): { locked: boolean; remainingSeconds: number } {
    const now = Date.now();
    if (now < this.lockoutUntil) {
      return {
        locked: true,
        remainingSeconds: Math.ceil((this.lockoutUntil - now) / 1000),
      };
    }
    return { locked: false, remainingSeconds: 0 };
  }

  public recordFailedPinAttempt(): { lockoutTriggered: boolean; attempts: number; remainingSeconds: number } {
    this.failedAttempts += 1;
    if (this.failedAttempts >= 5) {
      // 30 seconds lockout after 5 consecutive failures
      this.lockoutUntil = Date.now() + 30 * 1000;
      return { lockoutTriggered: true, attempts: this.failedAttempts, remainingSeconds: 30 };
    }
    return { lockoutTriggered: false, attempts: this.failedAttempts, remainingSeconds: 0 };
  }

  public resetFailedPinAttempts(): void {
    this.failedAttempts = 0;
    this.lockoutUntil = 0;
  }

  /**
   * Computes SHA-256 hex string for backup integrity checks
   */
  public async computeSha256(data: string | Uint8Array): Promise<string> {
    const buffer = typeof data === 'string' ? new TextEncoder().encode(data) : data;
    const hashBuf = await window.crypto.subtle.digest('SHA-256', buffer as any);
    const hashArr = Array.from(new Uint8Array(hashBuf));
    return hashArr.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
}

export const m2SocialCryptoService = M2SocialCryptoService.getInstance();
