// src/services/api-os/m2ProviderAdapterInterface.ts
/**
 * M2 API-OS COMPONENT 7: PROVIDER ADAPTER INTERFACE
 * 
 * Defines standard provider adapter contract and stub implementations.
 * PROVIDER RULE:
 * Provider slots and adapter interfaces only.
 * DO NOT CONNECT OSIRIS OR ANY EXTERNAL PROVIDER YET.
 * External provider slots remain cleanly isolated/stubbed in Alpha.
 */

import {
  IM2ProviderAdapter,
  M2AdapterExecutionContext,
  M2RawAdapterResponse,
  M2ProviderSlot,
  M2ProtocolType,
} from '../../types/m2ApiOsTypes';
import { m2OsirisAdapter } from './osiris/m2OsirisAdapter';

/**
 * Standard Stub Simulation Adapter
 * Provides deterministic, schema-compliant simulation responses
 * for provider slots without making external network calls.
 */
export class M2StubSimulationAdapter implements IM2ProviderAdapter {
  public protocol: M2ProtocolType = 'INTERNAL_ADAPTER';

  public async execute(context: M2AdapterExecutionContext): Promise<M2RawAdapterResponse> {
    const t0 = performance.now();
    const { capability, action, parameters, slot } = context;

    // Simulate minor asynchronous compute latency
    await new Promise((resolve) => setTimeout(resolve, 15));

    let mockPayload: any = {};

    switch (capability) {
      case 'satellite.position':
        mockPayload = {
          satelliteId: parameters.satelliteId || 'SAT-M2-SENTINEL-1',
          name: 'M2 Orbital Telemetry Node',
          latitude: 37.7749 + (Math.sin(Date.now() / 10000) * 2),
          longitude: -122.4194 + (Math.cos(Date.now() / 10000) * 2),
          altitudeKm: 408.2,
          velocityKmh: 27580,
          orbitalPeriodMin: 92.68,
          azimuthDeg: 135.2,
          elevationDeg: 42.1,
          timestamp: new Date().toISOString(),
        };
        break;

      case 'cyber.threats':
        mockPayload = {
          threats: [
            {
              threatId: 'THR-M2-8821',
              threatName: 'Distributed Edge Ingress Scan',
              severity: 'HIGH',
              vector: 'PORT_PROBE',
              indicator: '198.51.100.77',
              targetSystem: 'api.m2master.com Ingress WAF',
              cveList: ['CVE-2026-M2SEC-01'],
              confidenceScore: 0.96,
              timestamp: new Date().toISOString(),
            },
            {
              threatId: 'THR-M2-8822',
              threatName: 'Malicious Payload Signature Detected',
              severity: 'CRITICAL',
              vector: 'HTTP_POST_INJECTION',
              indicator: '203.0.113.14',
              targetSystem: 'Zero-Trust Gate',
              cveList: ['CVE-2026-M2SEC-02'],
              confidenceScore: 0.99,
              timestamp: new Date().toISOString(),
            },
          ],
        };
        break;

      case 'cyber.attacks':
        mockPayload = {
          attacks: [
            {
              attackId: 'ATK-M2-401',
              sourceCountry: 'DEFENSIVE_ZONE',
              sourceIp: '192.0.2.105',
              targetPort: 443,
              protocol: 'TLS_1_3',
              attackType: 'SYN_BURST_ATTEMPT',
              packetsPerSec: 15400,
              bandwidthMbps: 45.2,
              timestamp: new Date().toISOString(),
            },
          ],
        };
        break;

      case 'malware.intelligence':
        mockPayload = {
          hashes: [
            {
              sha256: parameters.hash || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
              classification: 'TROJAN_BEACON',
              family: 'ApexStealer.VariantA',
              riskScore: 89,
              behaviorTags: ['C2_COMMUNICATION', 'MEMORY_TAMPERING'],
              detectionEngineCount: 58,
              firstSeen: '2026-08-01T12:00:00Z',
            },
          ],
        };
        break;

      case 'market.data':
        mockPayload = {
          symbol: parameters.symbol || 'M2-EQUITY',
          price: 184.25,
          change: 4.5,
          changePercent: 2.5,
          volume: 2450000,
          high24h: 186.0,
          low24h: 179.8,
          timestamp: new Date().toISOString(),
        };
        break;

      case 'news.data':
        mockPayload = {
          articles: [
            {
              id: 'NEWS-M2-101',
              title: 'M2 Universal API Operating System Foundation Activated',
              source: 'M2 Global Telemetry Dispatch',
              summary: 'Permanent in-place upgrade behind api.m2master.com authoritative gateway.',
              publishedAt: new Date().toISOString(),
              sentimentScore: 0.85,
            },
          ],
        };
        break;

      case 'weather.data':
        mockPayload = {
          location: 'M2 Edge Telemetry Station',
          temperatureC: 22.5,
          humidityPct: 48,
          pressureHpa: 1014.2,
          windSpeedKmh: 14.5,
          condition: 'ATMOSPHERIC_OPTIMAL',
          timestamp: new Date().toISOString(),
        };
        break;

      case 'ai.analysis':
        mockPayload = {
          analysisText: `M2 Autonomous Intelligence: Analyzed capability '${capability}' for action '${action}'. Normalized and verified by API-OS Kernel.`,
          keyInsights: [
            'API-OS Kernel dispatched request behind api.m2master.com gateway',
            'Full Zero-Trust security and authorization applied',
            'Module isolation rule strictly enforced',
          ],
          confidencePct: 99.1,
          tokensUsed: 185,
          modelUsed: slot.providerName,
        };
        break;

      default:
        mockPayload = {
          capability,
          action,
          simulated: true,
          timestamp: new Date().toISOString(),
        };
        break;
    }

    const latencyMs = Math.round(performance.now() - t0);
    return {
      httpStatus: 200,
      rawPayload: mockPayload,
      latencyMs,
    };
  }

  public async probeHealth(slot: M2ProviderSlot): Promise<{
    healthy: boolean;
    latencyMs: number;
    statusDetails: string;
  }> {
    return {
      healthy: true,
      latencyMs: 5,
      statusDetails: `Stub slot ${slot.slotId} is operational in simulation mode.`,
    };
  }
}

/**
 * Adapter Registry / Factory
 */
export class M2ProviderAdapterFactory {
  private static stubAdapter = new M2StubSimulationAdapter();

  public static getAdapter(protocol: M2ProtocolType, slotId?: string): IM2ProviderAdapter {
    if (slotId === 'osiris-provider-01' || slotId?.includes('osiris')) {
      return m2OsirisAdapter;
    }
    // Return standard stub adapter for other simulation slots
    return M2ProviderAdapterFactory.stubAdapter;
  }
}
