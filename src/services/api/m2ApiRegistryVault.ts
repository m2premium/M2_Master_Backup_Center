// src/services/api/m2ApiRegistryVault.ts
/**
 * M2 API REGISTRY VAULT
 * Stores, versions, and manages authoritative API provider definitions,
 * endpoints, rate limits, health states, and capabilities.
 */

import {
  ApiRegistryEntry,
  ApiCapabilityCategory,
  ApiHealthStatus,
} from '../../types/m2UniversalApiEngineTypes';

const REGISTRY_STORAGE_KEY = 'm2_universal_api_registry_vault_v1';

export const DEFAULT_AUTHORITATIVE_APIS: ApiRegistryEntry[] = [
  {
    providerId: 'google-gemini',
    providerName: 'Google Gemini AI',
    apiName: 'Gemini Generative Intelligence API',
    version: 'v1beta-2026',
    protocol: 'REST',
    capabilities: ['AI_MODEL', 'KNOWLEDGE_RESEARCH', 'DEVELOPER_BUILD'],
    baseUrl: 'https://generativelanguage.googleapis.com',
    endpoints: [
      {
        endpointId: 'ep-gemini-generate',
        name: 'Generate Content',
        path: '/v1beta/models/gemini-2.5-flash:generateContent',
        method: 'POST',
        description: 'Generate multi-modal text, reasoning, and token completions',
        requiredPermissions: ['PERM_AI_GENERATE', 'PERM_API_ACCESS'],
        timeoutMs: 15000,
        cacheTtlSeconds: 0,
        isOfflineEligible: false,
      },
      {
        endpointId: 'ep-gemini-embed',
        name: 'Generate Embeddings',
        path: '/v1beta/models/text-embedding-004:embedContent',
        method: 'POST',
        description: 'Generate 768-dimensional dense vector embeddings',
        requiredPermissions: ['PERM_AI_GENERATE', 'PERM_API_ACCESS'],
        timeoutMs: 8000,
        cacheTtlSeconds: 3600,
        isOfflineEligible: false,
      },
    ],
    authMethod: 'API_KEY',
    secretVaultProviderKey: 'google-gemini',
    requiredGlobalPermissions: ['PERM_AI_PLATFORM_GATEWAY'],
    rateLimits: {
      requestsPerMinute: 60,
      requestsPerDay: 5000,
      currentMinuteUsage: 0,
      currentDayUsage: 0,
      quotaResetTimestamp: Date.now() + 60000,
      costPerCallEstimateUsd: 0.0001,
    },
    healthStatus: 'HEALTHY',
    availabilityScore: 0.999,
    averageLatencyMs: 120,
    compatibilityVersion: '>=2.0.0',
    isEnabled: true,
    isSystemProtected: true,
    metadata: { tier: 'PRIMARY', providerGroup: 'AI_TIER_1' },
    errorCount: 0,
    successCount: 0,
  },
  {
    providerId: 'm2-deepseek-local',
    providerName: 'M2 Local DeepSeek Model',
    apiName: 'Offline Autonomous Neural Model',
    version: 'v3.1-local',
    protocol: 'ADAPTER',
    capabilities: ['AI_MODEL', 'DEVELOPER_BUILD'],
    baseUrl: 'http://localhost:11434',
    endpoints: [
      {
        endpointId: 'ep-deepseek-generate',
        name: 'Local In-Process Inference',
        path: '/api/generate',
        method: 'POST',
        description: 'Execute local on-device neural inference without cloud connectivity',
        requiredPermissions: ['PERM_AI_GENERATE'],
        timeoutMs: 30000,
        cacheTtlSeconds: 1800,
        isOfflineEligible: true,
      },
    ],
    authMethod: 'NONE',
    requiredGlobalPermissions: ['PERM_AI_PLATFORM_GATEWAY'],
    rateLimits: {
      requestsPerMinute: 120,
      requestsPerDay: 50000,
      currentMinuteUsage: 0,
      currentDayUsage: 0,
      quotaResetTimestamp: Date.now() + 60000,
      costPerCallEstimateUsd: 0.0,
    },
    healthStatus: 'HEALTHY',
    availabilityScore: 1.0,
    averageLatencyMs: 85,
    compatibilityVersion: '>=2.0.0',
    isEnabled: true,
    isSystemProtected: true,
    metadata: { tier: 'OFFLINE_FALLBACK', onDevice: true },
    errorCount: 0,
    successCount: 0,
  },
  {
    providerId: 'web-search-grounding',
    providerName: 'M2 Global Web Search Grounding',
    apiName: 'Grounding Search Engine API',
    version: 'v2.1',
    protocol: 'REST',
    capabilities: ['SEARCH_ENGINE', 'KNOWLEDGE_RESEARCH'],
    baseUrl: 'https://api.duckduckgo.com',
    endpoints: [
      {
        endpointId: 'ep-search-query',
        name: 'Web Knowledge Search',
        path: '/?format=json&q=',
        method: 'GET',
        description: 'Perform real-time web knowledge extraction and grounding',
        requiredPermissions: ['PERM_KNOWLEDGE_RESEARCH', 'PERM_API_ACCESS'],
        timeoutMs: 6000,
        cacheTtlSeconds: 600,
        isOfflineEligible: true,
      },
    ],
    authMethod: 'NONE',
    requiredGlobalPermissions: ['PERM_KNOWLEDGE_RESEARCH'],
    rateLimits: {
      requestsPerMinute: 60,
      requestsPerDay: 10000,
      currentMinuteUsage: 0,
      currentDayUsage: 0,
      quotaResetTimestamp: Date.now() + 60000,
      costPerCallEstimateUsd: 0.0,
    },
    healthStatus: 'HEALTHY',
    availabilityScore: 0.995,
    averageLatencyMs: 140,
    compatibilityVersion: '>=2.0.0',
    isEnabled: true,
    isSystemProtected: true,
    metadata: { providerGroup: 'SEARCH' },
    errorCount: 0,
    successCount: 0,
  },
  {
    providerId: 'open-street-maps',
    providerName: 'OpenStreetMap Geolocation Engine',
    apiName: 'Nominatim Spatial & Maps Service',
    version: 'v1.0',
    protocol: 'REST',
    capabilities: ['MAPS_LOCATION'],
    baseUrl: 'https://nominatim.openstreetmap.org',
    endpoints: [
      {
        endpointId: 'ep-maps-reverse-geo',
        name: 'Reverse Geocoding',
        path: '/reverse?format=json',
        method: 'GET',
        description: 'Resolve spatial latitude/longitude coordinates to geographic address',
        requiredPermissions: ['PERM_GPS_TELEMETRY', 'PERM_API_ACCESS'],
        timeoutMs: 5000,
        cacheTtlSeconds: 86400,
        isOfflineEligible: true,
      },
    ],
    authMethod: 'NONE',
    requiredGlobalPermissions: ['PERM_GPS_TELEMETRY'],
    rateLimits: {
      requestsPerMinute: 30,
      requestsPerDay: 2000,
      currentMinuteUsage: 0,
      currentDayUsage: 0,
      quotaResetTimestamp: Date.now() + 60000,
      costPerCallEstimateUsd: 0.0,
    },
    healthStatus: 'HEALTHY',
    availabilityScore: 0.99,
    averageLatencyMs: 180,
    compatibilityVersion: '>=2.0.0',
    isEnabled: true,
    isSystemProtected: true,
    metadata: { providerGroup: 'LOCATION' },
    errorCount: 0,
    successCount: 0,
  },
  {
    providerId: 'open-meteo-weather',
    providerName: 'Open-Meteo Global Atmospheric Service',
    apiName: 'Atmospheric Weather Forecast API',
    version: 'v1.0',
    protocol: 'REST',
    capabilities: ['WEATHER'],
    baseUrl: 'https://api.open-meteo.com',
    endpoints: [
      {
        endpointId: 'ep-weather-current',
        name: 'Current Weather Telemetry',
        path: '/v1/forecast?current_weather=true',
        method: 'GET',
        description: 'Fetch real-time atmospheric temperature, humidity, and barometric conditions',
        requiredPermissions: ['PERM_API_ACCESS'],
        timeoutMs: 4000,
        cacheTtlSeconds: 1800,
        isOfflineEligible: true,
      },
    ],
    authMethod: 'NONE',
    requiredGlobalPermissions: ['PERM_API_ACCESS'],
    rateLimits: {
      requestsPerMinute: 60,
      requestsPerDay: 10000,
      currentMinuteUsage: 0,
      currentDayUsage: 0,
      quotaResetTimestamp: Date.now() + 60000,
      costPerCallEstimateUsd: 0.0,
    },
    healthStatus: 'HEALTHY',
    availabilityScore: 0.999,
    averageLatencyMs: 95,
    compatibilityVersion: '>=2.0.0',
    isEnabled: true,
    isSystemProtected: false,
    metadata: { providerGroup: 'ENVIRONMENTAL' },
    errorCount: 0,
    successCount: 0,
  },
  {
    providerId: 'alpha-vantage-finance',
    providerName: 'Alpha Vantage Global Market Data',
    apiName: 'Equities, FX, and Commodities Stream',
    version: 'v1.0',
    protocol: 'REST',
    capabilities: ['FINANCE_DATA'],
    baseUrl: 'https://www.alphavantage.co',
    endpoints: [
      {
        endpointId: 'ep-finance-quote',
        name: 'Global Real-Time Quote',
        path: '/query?function=GLOBAL_QUOTE',
        method: 'GET',
        description: 'Retrieve market price quote, volume, and bid-ask spread',
        requiredPermissions: ['PERM_TRADING_VIEW', 'PERM_API_ACCESS'],
        timeoutMs: 6000,
        cacheTtlSeconds: 60,
        isOfflineEligible: true,
      },
    ],
    authMethod: 'API_KEY',
    secretVaultProviderKey: 'alpha-vantage-finance',
    requiredGlobalPermissions: ['PERM_TRADING_VIEW'],
    rateLimits: {
      requestsPerMinute: 15,
      requestsPerDay: 500,
      currentMinuteUsage: 0,
      currentDayUsage: 0,
      quotaResetTimestamp: Date.now() + 60000,
      costPerCallEstimateUsd: 0.002,
    },
    healthStatus: 'HEALTHY',
    availabilityScore: 0.985,
    averageLatencyMs: 160,
    compatibilityVersion: '>=2.0.0',
    isEnabled: true,
    isSystemProtected: false,
    metadata: { providerGroup: 'FINANCE' },
    errorCount: 0,
    successCount: 0,
  },
  {
    providerId: 'm2-cloud-storage',
    providerName: 'M2 Encrypted Cloud Storage Broker',
    apiName: 'Object Storage & Remote Snapshot Vault',
    version: 'v2.0',
    protocol: 'REST',
    capabilities: ['STORAGE', 'CLOUD_SERVICES'],
    baseUrl: 'https://storage.m2master.enterprise',
    endpoints: [
      {
        endpointId: 'ep-storage-put',
        name: 'Store Encrypted Snapshot',
        path: '/api/vault/objects',
        method: 'PUT',
        description: 'Store encrypted backup archive with digital signature',
        requiredPermissions: ['PERM_RECOVERY_SYSTEM', 'PERM_API_ACCESS'],
        timeoutMs: 15000,
        cacheTtlSeconds: 0,
        isOfflineEligible: false,
      },
    ],
    authMethod: 'BEARER_TOKEN',
    secretVaultProviderKey: 'm2-cloud-storage',
    requiredGlobalPermissions: ['PERM_RECOVERY_SYSTEM'],
    rateLimits: {
      requestsPerMinute: 30,
      requestsPerDay: 1000,
      currentMinuteUsage: 0,
      currentDayUsage: 0,
      quotaResetTimestamp: Date.now() + 60000,
      costPerCallEstimateUsd: 0.001,
    },
    healthStatus: 'HEALTHY',
    availabilityScore: 0.999,
    averageLatencyMs: 110,
    compatibilityVersion: '>=2.0.0',
    isEnabled: true,
    isSystemProtected: true,
    metadata: { providerGroup: 'STORAGE' },
    errorCount: 0,
    successCount: 0,
  },
  {
    providerId: 'm2-comm-gateway',
    providerName: 'M2 Secure Comm Gateway',
    apiName: 'Omnichannel Notification & Webhook Dispatcher',
    version: 'v1.5',
    protocol: 'REST',
    capabilities: ['COMMUNICATION'],
    baseUrl: 'https://comm.m2master.enterprise',
    endpoints: [
      {
        endpointId: 'ep-comm-send-alert',
        name: 'Dispatch Security Alert',
        path: '/api/dispatch/alert',
        method: 'POST',
        description: 'Dispatch high-priority cryptographic security alert to operators',
        requiredPermissions: ['PERM_ALERT_BROADCAST', 'PERM_API_ACCESS'],
        timeoutMs: 5000,
        cacheTtlSeconds: 0,
        isOfflineEligible: true,
      },
    ],
    authMethod: 'BEARER_TOKEN',
    secretVaultProviderKey: 'm2-comm-gateway',
    requiredGlobalPermissions: ['PERM_ALERT_BROADCAST'],
    rateLimits: {
      requestsPerMinute: 60,
      requestsPerDay: 2500,
      currentMinuteUsage: 0,
      currentDayUsage: 0,
      quotaResetTimestamp: Date.now() + 60000,
      costPerCallEstimateUsd: 0.0005,
    },
    healthStatus: 'HEALTHY',
    availabilityScore: 0.998,
    averageLatencyMs: 70,
    compatibilityVersion: '>=2.0.0',
    isEnabled: true,
    isSystemProtected: true,
    metadata: { providerGroup: 'COMMUNICATION' },
    errorCount: 0,
    successCount: 0,
  },
  {
    providerId: 'm2-internal-subsystems',
    providerName: 'M2 Subsystem Cross-Module Bus',
    apiName: 'Inter-Module Microservice Gateway',
    version: 'v2.0-native',
    protocol: 'ADAPTER',
    capabilities: ['M2_INTERNAL_MODULE', 'DEVICE_SERVICES'],
    baseUrl: 'm2://internal.bus',
    endpoints: [
      {
        endpointId: 'ep-internal-dispatch',
        name: 'Direct Internal Module Dispatch',
        path: '/dispatch',
        method: 'POST',
        description: 'Zero-latency direct IPC message transfer across registered M2 modules',
        requiredPermissions: ['PERM_MODULE_ADMIN'],
        timeoutMs: 3000,
        cacheTtlSeconds: 0,
        isOfflineEligible: true,
      },
    ],
    authMethod: 'NONE',
    requiredGlobalPermissions: ['PERM_MODULE_ADMIN'],
    rateLimits: {
      requestsPerMinute: 600,
      requestsPerDay: 1000000,
      currentMinuteUsage: 0,
      currentDayUsage: 0,
      quotaResetTimestamp: Date.now() + 60000,
      costPerCallEstimateUsd: 0.0,
    },
    healthStatus: 'HEALTHY',
    availabilityScore: 1.0,
    averageLatencyMs: 2,
    compatibilityVersion: '>=2.0.0',
    isEnabled: true,
    isSystemProtected: true,
    metadata: { providerGroup: 'IPC', inProcess: true },
    errorCount: 0,
    successCount: 0,
  },
  {
    providerId: 'github-build-services',
    providerName: 'GitHub Developer Build Services',
    apiName: 'GitHub REST & Actions Workflow API',
    version: 'v3-2022-11-28',
    protocol: 'REST',
    capabilities: ['DEVELOPER_BUILD'],
    baseUrl: 'https://api.github.com',
    endpoints: [
      {
        endpointId: 'ep-github-repo-status',
        name: 'Repository Status Check',
        path: '/repos/{owner}/{repo}/commits',
        method: 'GET',
        description: 'Fetch commit and CI build status for project workspace',
        requiredPermissions: ['PERM_DEV_INSPECT', 'PERM_API_ACCESS'],
        timeoutMs: 8000,
        cacheTtlSeconds: 300,
        isOfflineEligible: true,
      },
    ],
    authMethod: 'BEARER_TOKEN',
    secretVaultProviderKey: 'github-build-services',
    requiredGlobalPermissions: ['PERM_DEV_INSPECT'],
    rateLimits: {
      requestsPerMinute: 60,
      requestsPerDay: 5000,
      currentMinuteUsage: 0,
      currentDayUsage: 0,
      quotaResetTimestamp: Date.now() + 60000,
      costPerCallEstimateUsd: 0.0,
    },
    healthStatus: 'HEALTHY',
    availabilityScore: 0.995,
    averageLatencyMs: 130,
    compatibilityVersion: '>=2.0.0',
    isEnabled: true,
    isSystemProtected: false,
    metadata: { providerGroup: 'DEVELOPER' },
    errorCount: 0,
    successCount: 0,
  },
];

export class M2ApiRegistryVault {
  private static instance: M2ApiRegistryVault;
  private apis: Map<string, ApiRegistryEntry> = new Map();

  private constructor() {
    this.loadFromStorage();
  }

  public static getInstance(): M2ApiRegistryVault {
    if (!M2ApiRegistryVault.instance) {
      M2ApiRegistryVault.instance = new M2ApiRegistryVault();
    }
    return M2ApiRegistryVault.instance;
  }

  private loadFromStorage(): void {
    let loaded = false;
    if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem(REGISTRY_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as ApiRegistryEntry[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            parsed.forEach((api) => this.apis.set(api.providerId, api));
            loaded = true;
          }
        }
      } catch (err) {
        console.warn('[M2-API-REGISTRY] Failed to load cached registry, falling back to defaults:', err);
      }
    }

    if (!loaded || this.apis.size === 0) {
      DEFAULT_AUTHORITATIVE_APIS.forEach((api) => {
        this.apis.set(api.providerId, { ...api });
      });
      this.saveToStorage();
    }
  }

  private saveToStorage(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const arr = Array.from(this.apis.values());
      localStorage.setItem(REGISTRY_STORAGE_KEY, JSON.stringify(arr));
    } catch (err) {
      console.error('[M2-API-REGISTRY] Failed to persist registry storage:', err);
    }
  }

  public getAllApis(): ApiRegistryEntry[] {
    return Array.from(this.apis.values());
  }

  public getApi(providerId: string): ApiRegistryEntry | undefined {
    return this.apis.get(providerId);
  }

  public getApisByCapability(capability: ApiCapabilityCategory): ApiRegistryEntry[] {
    return Array.from(this.apis.values()).filter(
      (api) => api.capabilities.includes(capability) && api.isEnabled
    );
  }

  public registerApi(
    entry: ApiRegistryEntry,
    actorRole: string = 'SUPER_ADMIN'
  ): { success: boolean; message: string } {
    if (!['SUPER_ADMIN', 'Owner Super Admin'].includes(actorRole)) {
      return { success: false, message: 'Permission denied: Super Admin authorization required to register APIs.' };
    }

    if (!entry.providerId || !entry.apiName || !entry.baseUrl) {
      return { success: false, message: 'Invalid API definition: missing providerId, apiName, or baseUrl.' };
    }

    if (this.apis.has(entry.providerId)) {
      return { success: false, message: `API with provider ID '${entry.providerId}' already exists.` };
    }

    this.apis.set(entry.providerId, {
      ...entry,
      errorCount: 0,
      successCount: 0,
      rateLimits: {
        ...entry.rateLimits,
        currentMinuteUsage: 0,
        currentDayUsage: 0,
        quotaResetTimestamp: Date.now() + 60000,
      },
    });

    this.saveToStorage();
    return { success: true, message: `API '${entry.apiName}' [${entry.providerId}] registered successfully.` };
  }

  public updateApiConfig(
    providerId: string,
    updates: Partial<ApiRegistryEntry>,
    actorRole: string = 'SUPER_ADMIN'
  ): { success: boolean; message: string } {
    if (!['SUPER_ADMIN', 'Owner Super Admin'].includes(actorRole)) {
      return { success: false, message: 'Permission denied: Super Admin authorization required to update API configuration.' };
    }

    const existing = this.apis.get(providerId);
    if (!existing) {
      return { success: false, message: `API '${providerId}' not found in registry.` };
    }

    const updated: ApiRegistryEntry = {
      ...existing,
      ...updates,
      providerId: existing.providerId, // Immutable
      isSystemProtected: existing.isSystemProtected, // Protect core flags
    };

    this.apis.set(providerId, updated);
    this.saveToStorage();
    return { success: true, message: `API '${providerId}' updated successfully.` };
  }

  public toggleApiState(
    providerId: string,
    isEnabled: boolean,
    actorRole: string = 'SUPER_ADMIN'
  ): { success: boolean; message: string } {
    if (!['SUPER_ADMIN', 'Owner Super Admin'].includes(actorRole)) {
      return { success: false, message: 'Permission denied: Super Admin authorization required to toggle API status.' };
    }

    const existing = this.apis.get(providerId);
    if (!existing) {
      return { success: false, message: `API '${providerId}' not found in registry.` };
    }

    existing.isEnabled = isEnabled;
    this.apis.set(providerId, existing);
    this.saveToStorage();
    return {
      success: true,
      message: `API '${providerId}' ${isEnabled ? 'enabled' : 'disabled'} successfully.`,
    };
  }

  public removeApi(
    providerId: string,
    actorRole: string = 'SUPER_ADMIN'
  ): { success: boolean; message: string } {
    if (!['SUPER_ADMIN', 'Owner Super Admin'].includes(actorRole)) {
      return { success: false, message: 'Permission denied: Super Admin authorization required to remove APIs.' };
    }

    const existing = this.apis.get(providerId);
    if (!existing) {
      return { success: false, message: `API '${providerId}' not found in registry.` };
    }

    if (existing.isSystemProtected) {
      return { success: false, message: `API '${providerId}' is a system-protected infrastructure API and cannot be removed.` };
    }

    this.apis.delete(providerId);
    this.saveToStorage();
    return { success: true, message: `API '${providerId}' removed from registry.` };
  }

  public updateHealth(
    providerId: string,
    status: ApiHealthStatus,
    latencyMs?: number
  ): void {
    const existing = this.apis.get(providerId);
    if (!existing) return;

    existing.healthStatus = status;
    existing.lastHealthCheckTimestamp = new Date().toISOString();
    if (latencyMs !== undefined) {
      existing.averageLatencyMs = Math.round(
        (existing.averageLatencyMs * 0.7) + (latencyMs * 0.3)
      );
    }
    this.apis.set(providerId, existing);
  }

  public recordUsage(
    providerId: string,
    success: boolean,
    latencyMs: number
  ): void {
    const existing = this.apis.get(providerId);
    if (!existing) return;

    if (success) {
      existing.successCount += 1;
      existing.availabilityScore = Math.min(
        1.0,
        parseFloat(((existing.successCount) / (existing.successCount + existing.errorCount || 1)).toFixed(3))
      );
    } else {
      existing.errorCount += 1;
      existing.availabilityScore = Math.max(
        0.0,
        parseFloat(((existing.successCount) / (existing.successCount + existing.errorCount)).toFixed(3))
      );
    }

    existing.averageLatencyMs = Math.round(
      (existing.averageLatencyMs * 0.8) + (latencyMs * 0.2)
    );

    // Rate limit bookkeeping
    const now = Date.now();
    if (now > existing.rateLimits.quotaResetTimestamp) {
      existing.rateLimits.currentMinuteUsage = 1;
      existing.rateLimits.quotaResetTimestamp = now + 60000;
    } else {
      existing.rateLimits.currentMinuteUsage += 1;
    }
    existing.rateLimits.currentDayUsage += 1;

    this.apis.set(providerId, existing);
  }

  public resetToDefaults(): void {
    this.apis.clear();
    DEFAULT_AUTHORITATIVE_APIS.forEach((api) => {
      this.apis.set(api.providerId, { ...api });
    });
    this.saveToStorage();
  }
}

export const m2ApiRegistryVault = M2ApiRegistryVault.getInstance();
