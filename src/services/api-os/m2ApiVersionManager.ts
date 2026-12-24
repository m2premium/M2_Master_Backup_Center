// src/services/api-os/m2ApiVersionManager.ts
/**
 * M2 API-OS COMPONENT 15: API VERSION MANAGER
 * 
 * Manages semantic versions of APIs, capabilities, and contracts (e.g. 1.0.0),
 * enforces backward-compatibility rules, deprecation schedules, and migrations.
 */

import { M2StandardCapabilityKey } from '../../types/m2ApiOsTypes';

export interface M2VersionInfo {
  version: string;
  releaseDate: string;
  status: 'STABLE' | 'ALPHA' | 'DEPRECATED' | 'RETIRED';
  minCompatibleVersion: string;
  changelog: string[];
}

export class M2ApiVersionManager {
  private static instance: M2ApiVersionManager;
  private capabilityVersions: Map<string, M2VersionInfo> = new Map();

  private constructor() {
    this.seedDefaultVersions();
  }

  public static getInstance(): M2ApiVersionManager {
    if (!M2ApiVersionManager.instance) {
      M2ApiVersionManager.instance = new M2ApiVersionManager();
    }
    return M2ApiVersionManager.instance;
  }

  private seedDefaultVersions(): void {
    const defaultInfo: M2VersionInfo = {
      version: '1.0.0-alpha',
      releaseDate: '2026-09-17',
      status: 'STABLE',
      minCompatibleVersion: '1.0.0',
      changelog: ['Initial API-OS foundation contract'],
    };

    const caps = [
      'satellite.position',
      'cyber.threats',
      'cyber.attacks',
      'malware.intelligence',
      'market.data',
      'news.data',
      'weather.data',
      'ai.analysis',
    ];

    caps.forEach((cap) => {
      this.capabilityVersions.set(cap, { ...defaultInfo });
    });
  }

  public getVersion(capability: M2StandardCapabilityKey): M2VersionInfo {
    return (
      this.capabilityVersions.get(capability) || {
        version: '1.0.0',
        releaseDate: '2026-09-17',
        status: 'STABLE',
        minCompatibleVersion: '1.0.0',
        changelog: ['Standard capability definition'],
      }
    );
  }

  public isCompatible(capability: M2StandardCapabilityKey, requestedVersion?: string): boolean {
    if (!requestedVersion) return true;
    const info = this.getVersion(capability);
    // Simple semver major check
    const currentMajor = parseInt(info.version.split('.')[0], 10);
    const requestedMajor = parseInt(requestedVersion.split('.')[0], 10);
    return !isNaN(requestedMajor) && requestedMajor <= currentMajor;
  }

  public getAllVersions(): Array<{ capability: string; version: M2VersionInfo }> {
    return Array.from(this.capabilityVersions.entries()).map(([capability, version]) => ({
      capability,
      version,
    }));
  }
}

export const m2ApiVersionManager = M2ApiVersionManager.getInstance();
