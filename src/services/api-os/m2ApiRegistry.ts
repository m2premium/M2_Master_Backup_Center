// src/services/api-os/m2ApiRegistry.ts
/**
 * M2 API-OS COMPONENT 2: API REGISTRY
 * 
 * Authoritative registry of API endpoint contracts, methods, protocols,
 * and security definitions.
 * DUPLICATION PROTECTION:
 * Bridges and upgrades the existing m2ApiRegistryVault into API-OS.
 */

import { ApiRegistryEntry } from '../../types/m2UniversalApiEngineTypes';
import { m2ApiRegistryVault } from '../api/m2ApiRegistryVault';

export class M2ApiRegistry {
  private static instance: M2ApiRegistry;

  private constructor() {}

  public static getInstance(): M2ApiRegistry {
    if (!M2ApiRegistry.instance) {
      M2ApiRegistry.instance = new M2ApiRegistry();
    }
    return M2ApiRegistry.instance;
  }

  public getApi(providerId: string): ApiRegistryEntry | undefined {
    return m2ApiRegistryVault.getApi(providerId);
  }

  public getAllApis(): ApiRegistryEntry[] {
    return m2ApiRegistryVault.getAllApis();
  }

  public registerApi(
    entry: ApiRegistryEntry,
    callerRole: string = 'SUPER_ADMIN'
  ): { success: boolean; message: string } {
    return m2ApiRegistryVault.registerApi(entry, callerRole);
  }

  public toggleApiState(
    providerId: string,
    enabled: boolean,
    callerRole: string = 'SUPER_ADMIN'
  ): { success: boolean; message: string } {
    return m2ApiRegistryVault.toggleApiState(providerId, enabled, callerRole);
  }

  public getSystemProtectedCount(): number {
    return m2ApiRegistryVault.getAllApis().filter((a) => a.isSystemProtected).length;
  }
}

export const m2ApiRegistry = M2ApiRegistry.getInstance();
