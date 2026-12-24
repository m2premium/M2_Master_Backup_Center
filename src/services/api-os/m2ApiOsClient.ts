// src/services/api-os/m2ApiOsClient.ts
/**
 * ============================================================================
 * M2 UNIVERSAL API OPERATING SYSTEM (API-OS)
 * COMPONENT: M2 API-OS CLIENT (UNIVERSAL CAPABILITY INTERFACE)
 * 
 * CORE ARCHITECTURAL RULE:
 * 1. PROVIDER-AGNOSTIC: OSIRIS is only one registered provider.
 * 2. MODULE ISOLATION: Modules request M2 capabilities only.
 * 3. NO DIRECT CALLS: Modules must never call provider URLs, SDKs, adapters,
 *    or provider-specific credentials.
 * 4. DETERMINISTIC PIPELINE:
 *    M2 MODULE → API-OS CLIENT → ALLOCATION GUARD → CAPABILITY REGISTRY
 *    → PROVIDER SELECTION → UNIVERSAL ADAPTER ENGINE → REGISTERED PROVIDER/API
 *    → NORMALIZATION → M2 MODULE
 * ============================================================================
 */

import {
  M2StandardCapabilityKey,
  M2CapabilityRequest,
  M2CapabilityResponse,
} from '../../types/m2ApiOsTypes';
import { m2AllocationGuard } from './m2AllocationGuard';
import { m2CapabilityRegistry } from './m2CapabilityRegistry';
import { m2ApiKernel } from './m2ApiKernel';
import { m2ResponseNormalizationEngine } from './m2ResponseNormalizationEngine';
import { m2UniversalMultiProviderSelector } from './m2UniversalMultiProviderSelector';
import { m2ApiAuditLayer } from './m2ApiAuditLayer';

export interface M2ClientRequestOptions {
  moduleId?: string;
  callerRole?: string;
  callerPermissions?: string[];
  bypassCache?: boolean;
  timeoutMs?: number;
  forceFallback?: boolean;
  bypassPrimaryForTest?: boolean;
}

export class M2ApiOsClient {
  private static instance: M2ApiOsClient;

  private constructor() {}

  public static getInstance(): M2ApiOsClient {
    if (!M2ApiOsClient.instance) {
      M2ApiOsClient.instance = new M2ApiOsClient();
    }
    return M2ApiOsClient.instance;
  }

  /**
   * Primary Provider-Independent Request Interface for all M2 Modules
   * Example:
   *   apiOS.request("satellite.position")
   *   apiOS.request("weather.current")
   *   apiOS.request("cyber.threats")
   *   apiOS.request("market.price")
   *   apiOS.request("news.latest")
   */
  public async request<T = any>(
    capability: string,
    action: string = 'query',
    parameters: Record<string, any> = {},
    options: M2ClientRequestOptions = {}
  ): Promise<M2CapabilityResponse<T>> {
    const t0 = performance.now();
    const requestId = `REQ-CLIENT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    // Resolve canonical alias if applicable
    const resolvedCapabilityKey = m2CapabilityRegistry.resolveCapabilityKey(capability);

    // Resolve caller identity with sensible default domain allocation if omitted
    const callerModuleId = options.moduleId || this.inferDefaultCallerModule(resolvedCapabilityKey);
    const callerRole = options.callerRole || 'M2_AUTHORIZED_MODULE';
    const callerPermissions = options.callerPermissions || this.inferRequiredPermissions(resolvedCapabilityKey);

    // Defensive check: Modules must NEVER provide provider URLs or raw credentials
    if (parameters?.url || parameters?.baseUrl || parameters?.apiKey || parameters?.providerToken) {
      m2AllocationGuard.checkDirectProviderBypass(callerModuleId, 'DIRECT_URL_OR_TOKEN_ATTEMPT');
      return {
        requestId,
        capability: resolvedCapabilityKey as M2StandardCapabilityKey,
        action,
        status: 'FAILED',
        httpStatus: 403,
        data: null as any,
        latencyMs: Math.round(performance.now() - t0),
        providerSlotId: 'none',
        providerName: 'M2 API-OS Allocation Guard',
        protocol: 'INTERNAL_ADAPTER',
        wasFallback: false,
        cached: false,
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        error: {
          code: 'SECURITY_DIRECT_PROVIDER_BYPASS_PROHIBITED',
          message: 'Direct provider URLs, SDKs, or credentials are strictly prohibited. Modules must request canonical M2 capabilities only.',
          isTransient: false,
        },
      };
    }

    // Construct standard API-OS request
    const request: M2CapabilityRequest = {
      requestId,
      capability: resolvedCapabilityKey as M2StandardCapabilityKey,
      action,
      parameters,
      callerModuleId,
      callerRole,
      callerPermissions,
      options: {
        bypassCache: options.bypassCache,
        timeoutMs: options.timeoutMs,
      },
      timestamp: new Date().toISOString(),
    };

    // 1. ALLOCATION GUARD INSPECTION
    const guardDecision = m2AllocationGuard.verifyRequest(request);
    if (!guardDecision.allowed) {
      return {
        requestId,
        capability: resolvedCapabilityKey as M2StandardCapabilityKey,
        action,
        status: 'FAILED',
        httpStatus: guardDecision.code === 'PROHIBITED_CAPABILITY' ? 403 : 422,
        data: null as any,
        latencyMs: Math.round(performance.now() - t0),
        providerSlotId: 'internal-guard',
        providerName: 'M2 Allocation Guard',
        protocol: 'INTERNAL_ADAPTER',
        wasFallback: false,
        cached: false,
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        error: {
          code: guardDecision.code,
          message: guardDecision.reason,
          isTransient: false,
        },
      };
    }

    // 2. PROVIDER SELECTION & AUTONOMOUS FALLBACK EXECUTION
    try {
      if (options.forceFallback || options.bypassPrimaryForTest) {
        // Execute fallback path explicitly
        const fallbackRes = await m2UniversalMultiProviderSelector.executeWithFallback(
          capability,
          async (provider) => {
            // Mock dispatch to provider adapter
            const response = await m2ApiKernel.dispatch({
              ...request,
              options: {
                ...request.options,
                bypassCache: true,
              },
            });
            return response.data;
          },
          { bypassPrimaryForTest: true }
        );

        const latency = Math.round(performance.now() - t0);
        const normalizedData = m2ResponseNormalizationEngine.normalizeResponse(
          resolvedCapabilityKey as M2StandardCapabilityKey,
          fallbackRes.result
        );

        return {
          requestId,
          capability: resolvedCapabilityKey as M2StandardCapabilityKey,
          action,
          status: 'SUCCESS',
          httpStatus: 200,
          data: normalizedData,
          latencyMs: latency,
          providerSlotId: fallbackRes.resolvedByProvider.providerId,
          providerName: fallbackRes.resolvedByProvider.providerName,
          protocol: 'INTERNAL_ADAPTER',
          wasFallback: true,
          cached: false,
          version: '1.0.0',
          timestamp: new Date().toISOString(),
        };
      }

      // Standard dispatch through Kernel
      const kernelResponse = await m2ApiKernel.dispatch(request);

      // 3. UNIVERSAL NORMALIZATION
      if (kernelResponse.status === 'SUCCESS' || kernelResponse.status === 'CACHED') {
        const normalized = m2ResponseNormalizationEngine.normalizeResponse(
          resolvedCapabilityKey as M2StandardCapabilityKey,
          kernelResponse.data
        );
        kernelResponse.data = normalized;
      }

      return kernelResponse;
    } catch (dispatchErr: any) {
      // Failure Isolation: Never crash the module or M2 AI Master
      console.warn(`[M2ApiOsClient] Controlled dispatch failure for capability "${capability}":`, dispatchErr);
      return {
        requestId,
        capability: resolvedCapabilityKey as M2StandardCapabilityKey,
        action,
        status: 'FAILED',
        httpStatus: 500,
        data: null as any,
        latencyMs: Math.round(performance.now() - t0),
        providerSlotId: 'none',
        providerName: 'M2 API-OS Kernel',
        protocol: 'INTERNAL_ADAPTER',
        wasFallback: false,
        cached: false,
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        error: {
          code: 'KERNEL_CONTROLLED_FAILURE',
          message: dispatchErr?.message || 'Controlled API-OS execution error.',
          isTransient: true,
        },
      };
    }
  }

  // =========================================================================
  // TYPED CONVENIENCE ACCESSORS
  // =========================================================================

  public async getSatellitePosition(satelliteId?: string, callerModuleId?: string) {
    return this.request('satellite.position', 'getPosition', { satelliteId }, { moduleId: callerModuleId || 'MODULE-011' });
  }

  public async getCurrentWeather(latitude?: number, longitude?: number, callerModuleId?: string) {
    return this.request('weather.current', 'getCurrent', { latitude, longitude }, { moduleId: callerModuleId || 'MODULE-M2-HEALTH' });
  }

  public async getCyberThreats(minSeverity?: string, callerModuleId?: string) {
    return this.request('cyber.threats', 'getThreats', { minSeverity }, { moduleId: callerModuleId || 'MODULE-007' });
  }

  public async getMarketPrice(symbol: string = 'M2COIN', callerModuleId?: string) {
    return this.request('market.price', 'getQuote', { symbol }, { moduleId: callerModuleId || 'MODULE-M2-WALLET' });
  }

  public async getLatestNews(category?: string, callerModuleId?: string) {
    return this.request('news.latest', 'getArticles', { category }, { moduleId: callerModuleId || 'MODULE-M2-INTEL' });
  }

  public async getAiAnalysis(prompt: string, callerModuleId?: string) {
    return this.request('ai.analysis', 'analyze', { prompt }, { moduleId: callerModuleId || 'MODULE-M2-AI-MASTER' });
  }

  // =========================================================================
  // INTERNAL HELPERS
  // =========================================================================

  public async execute<T = any>(req: {
    callerModuleId?: string;
    capability: string;
    action?: string;
    parameters?: Record<string, any>;
    options?: M2ClientRequestOptions;
  }): Promise<M2CapabilityResponse<T>> {
    const opts: M2ClientRequestOptions = {
      moduleId: req.callerModuleId,
      ...(req.options || {}),
    };
    return this.request<T>(
      req.capability,
      req.action || 'query',
      req.parameters || {},
      opts
    );
  }

  private inferDefaultCallerModule(capability: string): string {
    if (capability.startsWith('satellite.') || capability === 'flights.data' || capability === 'space.weather') {
      return 'MODULE-011'; // Satellite
    }
    if (capability.startsWith('cyber.') || capability.startsWith('malware.')) {
      return 'MODULE-007'; // Cybersecurity
    }
    if (capability.startsWith('market.') || capability.startsWith('crypto.')) {
      return 'MODULE-M2-WALLET'; // Trading
    }
    if (capability.startsWith('news.') || capability.startsWith('gdelt.')) {
      return 'MODULE-M2-INTEL'; // Knowledge
    }
    if (capability.startsWith('weather.') || capability.startsWith('airquality.')) {
      return 'MODULE-M2-HEALTH'; // Health
    }
    if (capability.startsWith('ai.')) {
      return 'MODULE-M2-AI-MASTER'; // AI Console
    }
    return 'MODULE-001';
  }

  private inferRequiredPermissions(capability: string): string[] {
    if (capability.startsWith('cyber.') || capability.startsWith('malware.')) {
      return ['PERM_SECURITY_AUDIT', 'PERM_API_ACCESS', 'PERM_CYBER_THREATS'];
    }
    if (capability.startsWith('satellite.') || capability === 'flights.data') {
      return ['PERM_GPS_TELEMETRY', 'PERM_API_ACCESS', 'PERM_SATELLITE_TRACK'];
    }
    if (capability.startsWith('market.')) {
      return ['PERM_TRADING_VIEW', 'PERM_API_ACCESS'];
    }
    if (capability.startsWith('news.')) {
      return ['PERM_KNOWLEDGE_RESEARCH', 'PERM_API_ACCESS'];
    }
    if (capability.startsWith('ai.')) {
      return ['PERM_AI_GENERATE', 'PERM_API_ACCESS'];
    }
    return ['PERM_API_ACCESS'];
  }
}

export const apiOS = M2ApiOsClient.getInstance();
export const m2ApiOsClient = apiOS;
