// src/services/api-os/m2CredentialVaultHook.ts
/**
 * M2 API-OS COMPONENT 9: CREDENTIAL VAULT INTEGRATION HOOK
 * 
 * Secure hook into existing M2SecretVault.
 * DUPLICATION PROTECTION:
 * Reuses existing M2SecretVault (AES-GCM Web Crypto + PBKDF2).
 * Strictly DOES NOT create a secondary credential store.
 * External credentials remain dormant/unactivated in Foundation phase.
 */

import { M2SecretVault, maskApiKey } from '../../utils/m2SecretVault';
import { M2ProviderSlot } from '../../types/m2ApiOsTypes';

export interface M2SecretResolution {
  hasSecret: boolean;
  maskedSecret?: string;
  isExternalActive: boolean;
  statusDetails: string;
}

export class M2CredentialVaultHook {
  private static instance: M2CredentialVaultHook;

  private constructor() {}

  public static getInstance(): M2CredentialVaultHook {
    if (!M2CredentialVaultHook.instance) {
      M2CredentialVaultHook.instance = new M2CredentialVaultHook();
    }
    return M2CredentialVaultHook.instance;
  }

  /**
   * Resolve credential for a provider slot securely from M2SecretVault
   * External providers remain inactive/stubbed without exposing plain text.
   */
  public async resolveProviderCredential(slot: M2ProviderSlot): Promise<{
    secret: string | null;
    meta: M2SecretResolution;
  }> {
    if (slot.authMethod === 'NONE' || slot.authMethod === 'ZERO_TRUST_INTERNAL') {
      return {
        secret: null,
        meta: {
          hasSecret: true,
          isExternalActive: false,
          statusDetails: 'Internal or unauthenticated capability slot. Zero external tokens needed.',
        },
      };
    }

    // External providers are strictly guarded in Foundation phase
    if (slot.isExternal && !slot.externalConnected) {
      return {
        secret: null,
        meta: {
          hasSecret: false,
          isExternalActive: false,
          statusDetails: 'External provider slot registered in dormant/inactive mode. No external credentials activated.',
        },
      };
    }

    const keyRef = slot.secretVaultKeyRef || slot.slotId;
    const resolved = M2SecretVault.getSecret(keyRef);

    if (resolved) {
      return {
        secret: resolved,
        meta: {
          hasSecret: true,
          maskedSecret: maskApiKey(resolved),
          isExternalActive: slot.isExternal,
          statusDetails: 'Credential securely resolved via M2SecretVault hook.',
        },
      };
    }

    return {
      secret: null,
      meta: {
        hasSecret: false,
        isExternalActive: false,
        statusDetails: `No credential found in M2SecretVault for key '${keyRef}'. Slot operating in simulation/stub mode.`,
      },
    };
  }

  /**
   * Verify integration status with M2SecretVault
   */
  public verifyVaultConnection(): {
    connected: boolean;
    encryptionAlgorithm: string;
    vaultType: string;
  } {
    const vault = M2SecretVault.getInstance();
    const logs = vault.getAuditLogs();
    return {
      connected: Array.isArray(logs),
      encryptionAlgorithm: 'AES-256-GCM + PBKDF2 (M2 Secret Vault Engine)',
      vaultType: 'LOCAL_ENCRYPTED_VAULT',
    };
  }
}

export const m2CredentialVaultHook = M2CredentialVaultHook.getInstance();
