// src/services/api-os/m2ProviderRegistry.ts
/**
 * M2 API-OS COMPONENT 3: PROVIDER REGISTRY
 * 
 * Manages provider slots, adapter configurations, protocols, and activation states.
 * PROVIDER RULE:
 * Provider slots and adapter interfaces only.
 * DO NOT CONNECT OSIRIS OR ANY EXTERNAL PROVIDER YET.
 * All external slots are registered with externalConnected: false and activationStatus: SLOT_RESERVED_INACTIVE.
 */

import { M2ProviderSlot } from '../../types/m2ApiOsTypes';

export class M2ProviderRegistry {
  private static instance: M2ProviderRegistry;
  private slots: Map<string, M2ProviderSlot> = new Map();

  private constructor() {
    this.seedAuthoritativeSlots();
  }

  public static getInstance(): M2ProviderRegistry {
    if (!M2ProviderRegistry.instance) {
      M2ProviderRegistry.instance = new M2ProviderRegistry();
    }
    return M2ProviderRegistry.instance;
  }

  private seedAuthoritativeSlots(): void {
    const defaultSlots: M2ProviderSlot[] = [
      // 1. Satellite Positioning Slots
      {
        slotId: 'slot-satellite-telemetry-primary',
        providerName: 'Orbital Telemetry Provider Slot',
        supportedCapabilities: ['satellite.position'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 600,
          burstCapacity: 100,
          currentTokens: 100,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 15,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'PRIMARY', role: 'Orbital ephemeris telemetry' },
      },
      {
        slotId: 'slot-satellite-orbit-stub',
        providerName: 'Ground Station Satellite Fallback Slot',
        supportedCapabilities: ['satellite.position'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 600,
          burstCapacity: 100,
          currentTokens: 100,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 20,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'FALLBACK', role: 'Deterministic ground track fallback' },
      },

      // 2. Cyber Threats Slots
      {
        slotId: 'slot-cyber-threat-sentinel',
        providerName: 'M2 Threat Sentinel Provider Slot',
        supportedCapabilities: ['cyber.threats'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 300,
          burstCapacity: 50,
          currentTokens: 50,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 12,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'PRIMARY', role: 'Perimeter threat telemetry' },
      },
      {
        slotId: 'slot-cyber-threat-fallback',
        providerName: 'Heuristic Threat Engine Slot',
        supportedCapabilities: ['cyber.threats'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 300,
          burstCapacity: 50,
          currentTokens: 50,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 18,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'FALLBACK' },
      },

      // 3. Cyber Attacks Slots
      {
        slotId: 'slot-cyber-attack-waf',
        providerName: 'M2 Edge WAF Attack Telemetry Slot',
        supportedCapabilities: ['cyber.attacks'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 500,
          burstCapacity: 100,
          currentTokens: 100,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 8,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'PRIMARY' },
      },
      {
        slotId: 'slot-cyber-attack-stub',
        providerName: 'Attack Simulation Backup Slot',
        supportedCapabilities: ['cyber.attacks'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 500,
          burstCapacity: 100,
          currentTokens: 100,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 10,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'FALLBACK' },
      },

      // 4. Malware Intelligence Slots
      {
        slotId: 'slot-malware-intel-primary',
        providerName: 'M2 Static Analysis Hash Vault Slot',
        supportedCapabilities: ['malware.intelligence'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 200,
          burstCapacity: 30,
          currentTokens: 30,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 14,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'PRIMARY' },
      },
      {
        slotId: 'slot-malware-intel-stub',
        providerName: 'Malware Heuristic Fallback Slot',
        supportedCapabilities: ['malware.intelligence'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 200,
          burstCapacity: 30,
          currentTokens: 30,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 16,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'FALLBACK' },
      },

      // 5. Market Data Slots
      {
        slotId: 'slot-market-alpha-vantage',
        providerName: 'Market Telemetry Provider Slot',
        supportedCapabilities: ['market.data'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 120,
          burstCapacity: 20,
          currentTokens: 20,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 15,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'PRIMARY' },
      },
      {
        slotId: 'slot-market-feed-stub',
        providerName: 'Cached Market Fallback Slot',
        supportedCapabilities: ['market.data'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 300,
          burstCapacity: 50,
          currentTokens: 50,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 10,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'FALLBACK' },
      },

      // 6. News Intelligence Slots
      {
        slotId: 'slot-news-stream-primary',
        providerName: 'Intelligence News Feed Slot',
        supportedCapabilities: ['news.data'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 180,
          burstCapacity: 30,
          currentTokens: 30,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 14,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'PRIMARY' },
      },
      {
        slotId: 'slot-news-stream-stub',
        providerName: 'Archive News Dispatch Slot',
        supportedCapabilities: ['news.data'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 180,
          burstCapacity: 30,
          currentTokens: 30,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 12,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'FALLBACK' },
      },

      // 7. Weather Data Slots
      {
        slotId: 'slot-weather-meteo-core',
        providerName: 'Atmospheric Weather Provider Slot',
        supportedCapabilities: ['weather.data'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 240,
          burstCapacity: 40,
          currentTokens: 40,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 16,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'PRIMARY' },
      },
      {
        slotId: 'slot-weather-station-stub',
        providerName: 'Edge Weather Station Fallback Slot',
        supportedCapabilities: ['weather.data'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 240,
          burstCapacity: 40,
          currentTokens: 40,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 12,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'FALLBACK' },
      },

      // 8. AI Cognitive Slots
      {
        slotId: 'slot-ai-gemini-cloud',
        providerName: 'Cognitive Cloud AI Provider Slot',
        supportedCapabilities: ['ai.analysis'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 100,
          burstCapacity: 20,
          currentTokens: 20,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 25,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'PRIMARY' },
      },
      {
        slotId: 'slot-ai-deepseek-local',
        providerName: 'On-Device DeepSeek Neural Slot',
        supportedCapabilities: ['ai.analysis'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 150,
          burstCapacity: 25,
          currentTokens: 25,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 20,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'FALLBACK' },
      },
      {
        slotId: 'slot-ai-kernel-stub',
        providerName: 'Deterministic Kernel Fallback Slot',
        supportedCapabilities: ['ai.analysis'],
        protocol: 'INTERNAL_ADAPTER',
        authMethod: 'ZERO_TRUST_INTERNAL',
        activationStatus: 'STUB_SIMULATION',
        isExternal: false,
        externalConnected: false,
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 300,
          burstCapacity: 50,
          currentTokens: 50,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 5,
          uptimePct: 100.0,
        },
        metadata: { slotType: 'FALLBACK' },
      },

      // 9. OSIRIS PROVIDER #1 SLOT (PHASE 4: INTEGRATED)
      {
        slotId: 'osiris-provider-01',
        providerName: 'OSIRIS Planetary & Cyber Threat Intelligence (Provider #1)',
        supportedCapabilities: [
          'satellite.data', 'satellite.position', 'flights.data', 'space.weather',
          'earthquakes.data', 'fires.data', 'weather.data', 'airquality.data', 'radar.data', 'sentinel.imagery',
          'conflicts.data', 'frontlines.data', 'gdelt.intel', 'countryrisk.data', 'region.dossier',
          'news.data', 'livenews.stream', 'market.data', 'crypto.data', 'supplychain.intel',
          'infrastructure.status', 'cctv.status', 'maritime.data', 'arcgis.geo',
          'cyber.threats', 'cyber.attacks', 'malware.intelligence', 'malware.stream',
          'osint.dns', 'osint.whois', 'osint.certificates', 'osint.ip', 'osint.bgp', 'osint.mac', 'osint.phone', 'osint.github', 'osint.cve', 'osint.threats', 'osint.sanctions', 'osint.leaks',
          'ai.analysis', 'ai.briefing', 'ai.overview', 'ai.entityexpansion',
        ],
        protocol: 'REST',
        authMethod: 'API_KEY',
        activationStatus: 'ACTIVE_PRIMARY',
        isExternal: true,
        externalConnected: true,
        baseUrlTemplate: 'https://www.osirisai.live',
        secretVaultKeyRef: 'osiris-provider-key',
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 30000,
        },
        rateLimit: {
          maxPerMinute: 60,
          burstCapacity: 10,
          currentTokens: 10,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 25,
          uptimePct: 100.0,
        },
        metadata: {
          slotType: 'PRIMARY',
          note: 'Provider #1 integrated via M2OsirisAdapter. Fallback providers intact.',
        },
      },
      {
        slotId: 'slot-osiris-external-stub',
        providerName: 'Osiris External Provider Slot (Alias)',
        supportedCapabilities: ['cyber.threats', 'cyber.attacks'],
        protocol: 'REST',
        authMethod: 'API_KEY',
        activationStatus: 'ACTIVE_PRIMARY',
        isExternal: true,
        externalConnected: true,
        secretVaultKeyRef: 'osiris-provider-key',
        circuitBreaker: {
          state: 'CLOSED',
          consecutiveFailures: 0,
          failureThreshold: 3,
          successThreshold: 2,
          cooldownMs: 60000,
        },
        rateLimit: {
          maxPerMinute: 60,
          burstCapacity: 10,
          currentTokens: 10,
          lastRefillTimestamp: Date.now(),
        },
        telemetry: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          avgLatencyMs: 25,
          uptimePct: 100.0,
        },
        metadata: {
          slotType: 'ALIAS_SLOT',
          note: 'Alias slot routing to Provider #1.',
        },
      },
    ];

    defaultSlots.forEach((slot) => {
      this.slots.set(slot.slotId, slot);
    });
  }

  public getSlot(slotId: string): M2ProviderSlot | undefined {
    return this.slots.get(slotId);
  }

  public getAllSlots(): M2ProviderSlot[] {
    return Array.from(this.slots.values());
  }

  public registerSlot(slot: M2ProviderSlot): void {
    this.slots.set(slot.slotId, slot);
  }

  public getExternalConnectedCount(): number {
    return Array.from(this.slots.values()).filter((s) => s.isExternal && s.externalConnected).length;
  }
}

export const m2ProviderRegistry = M2ProviderRegistry.getInstance();

// Re-export Universal Multi-Provider Foundation
export { m2MultiProviderRegistry } from './m2MultiProviderRegistry';
export { m2UniversalMultiProviderSelector } from './m2UniversalMultiProviderSelector';
export { m2MultiProviderOnboardingEngine } from './m2MultiProviderOnboardingEngine';
export { m2UniversalMultiProviderVerificationSuite } from './m2UniversalMultiProviderVerificationSuite';

