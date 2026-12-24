// src/services/m2UniversalApiIntegrationEngine.ts
/**
 * M2 UNIVERSAL API INTEGRATION ENGINE
 * Master Infrastructure Service for M2 AI Master
 * 
 * Orchestrates the canonical 9-stage pipeline:
 * MODULE/AI REQUEST
 * → API CAPABILITY MATCHING
 * → PERMISSION CHECK
 * → CREDENTIAL/SECRET CHECK
 * → PROVIDER SELECTION
 * → API REQUEST
 * → RESPONSE VALIDATION
 * → RESULT NORMALIZATION
 * → RESULT DELIVERY
 * → AUDIT
 */

import {
  ApiCapabilityCategory,
  ApiEndpointDefinition,
  ApiRegistryEntry,
  ApiRequestPayload,
  ApiResponseEnvelope,
  ApiResponseValidationResult,
  UniversalApiEngineMetrics,
  ApiAuditRecord,
} from '../types/m2UniversalApiEngineTypes';
import { m2ApiRegistryVault } from './api/m2ApiRegistryVault';
import { m2IntelligentApiRouter, RouteSelectionResult } from './api/m2IntelligentApiRouter';
import { m2ApiSecurityAndPolicyGate } from './api/m2ApiSecurityAndPolicyGate';
import { m2ApiReliabilityAndCircuitBreaker } from './api/m2ApiReliabilityAndCircuitBreaker';
import { m2ApiAdapterRegistry } from './api/m2ApiProtocolAdapters';
import { m2ApiOfflineQueueManager } from './api/m2ApiOfflineQueueManager';
import { m2ApiAuditAndTelemetryLedger } from './api/m2ApiAuditAndTelemetryLedger';
import { m2CrashedCentreService } from './m2CrashedCentreService';
import { m2UniversalApiDiscoveryService } from './api/discovery/m2UniversalApiDiscoveryService';
import { m2UniversalApiOnboardingOrchestrator } from './api/discovery/m2UniversalApiOnboardingOrchestrator';
import {
  AgentApiResolutionRequest,
  AgentApiResolutionResult,
  UniversalApiDiscoveryMetrics,
  OnboardedApiRecord,
} from '../types/m2UniversalApiDiscoveryTypes';
import {
  m2ApiKernel,
  m2ModuleAccessGateway,
  m2CapabilityRegistry,
  m2ProviderRegistry,
  m2ApiDiscoveryVerificationFramework,
  M2StandardCapabilityKey,
  M2CapabilityRequest,
  M2CapabilityResponse,
  M2ApiOsSystemMetrics,
} from './api-os';

export class M2UniversalApiIntegrationEngine {
  private static instance: M2UniversalApiIntegrationEngine;

  private constructor() {}

  public static getInstance(): M2UniversalApiIntegrationEngine {
    if (!M2UniversalApiIntegrationEngine.instance) {
      M2UniversalApiIntegrationEngine.instance = new M2UniversalApiIntegrationEngine();
    }
    return M2UniversalApiIntegrationEngine.instance;
  }

  /**
   * CANONICAL 9-STAGE API PIPELINE EXECUTION
   */
  public async executeApiRequest<T = any>(
    payload: ApiRequestPayload
  ): Promise<ApiResponseEnvelope<T>> {
    const startTime = performance.now();
    const requestId = payload.requestId || `API-REQ-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    payload.requestId = requestId;

    // STEP 0: Sanitize request parameters against injection
    const requestSanity = m2ApiSecurityAndPolicyGate.validateAndSanitizeRequest(payload);
    if (!requestSanity.safe) {
      await this.recordAuditAndTelemetry(payload, null, 'DENIED', 'DENIED', 0, requestSanity.violation);
      return this.buildErrorEnvelope(
        requestId,
        'SECURITY_POLICY_VIOLATION',
        requestSanity.violation || 'Request rejected by Security Policy Gate',
        400,
        Math.round(performance.now() - startTime)
      );
    }

    // STEP 1 & 4: API CAPABILITY MATCHING & PROVIDER SELECTION
    let routeResult: RouteSelectionResult;
    try {
      routeResult = m2IntelligentApiRouter.selectOptimalRoute(
        payload,
        (id) => m2ApiReliabilityAndCircuitBreaker.isCircuitOpen(id)
      );
    } catch (err: any) {
      await this.recordAuditAndTelemetry(payload, null, 'FAILED', 'DENIED', 0, err.message);
      return this.buildErrorEnvelope(
        requestId,
        'NO_PROVIDER_AVAILABLE',
        err.message,
        503,
        Math.round(performance.now() - startTime)
      );
    }

    let currentProvider = routeResult.selectedProvider;
    const fallbackList = [...routeResult.fallbackProviders];
    const fallbackChainApplied: string[] = [];

    // Check Offline status first for external cloud APIs
    const isLocalInProcess =
      currentProvider.protocol === 'ADAPTER' ||
      currentProvider.metadata?.onDevice === true ||
      currentProvider.baseUrl.startsWith('m2://') ||
      currentProvider.baseUrl.includes('localhost');

    if (!isLocalInProcess && !m2ApiOfflineQueueManager.isOnline()) {
      // Check cache first for offline read queries
      const cacheKey = `CACHE-${currentProvider.providerId}-${payload.action}-${JSON.stringify(payload.parameters || {})}`;
      const cachedData = m2ApiOfflineQueueManager.getCachedResponse(cacheKey);

      if (cachedData && !payload.options?.bypassCache) {
        const latency = Math.round(performance.now() - startTime);
        await this.recordAuditAndTelemetry(payload, currentProvider, 'CACHED', 'GRANTED', latency);
        return {
          requestId,
          providerId: currentProvider.providerId,
          providerName: currentProvider.providerName,
          protocol: currentProvider.protocol,
          endpoint: payload.action,
          status: 'CACHED',
          httpStatus: 200,
          data: cachedData,
          latencyMs: latency,
          timestamp: new Date().toISOString(),
          wasFallback: false,
          validation: { isValid: true, containsMaliciousPayload: false, schemaValid: true },
          normalizedResult: cachedData,
        };
      }

      // If offline queue allowed, enqueue for background replay
      if (payload.options?.offlineQueueIfOffline !== false) {
        const queuedItem = m2ApiOfflineQueueManager.enqueueOfflineRequest(payload);
        const latency = Math.round(performance.now() - startTime);
        await this.recordAuditAndTelemetry(payload, currentProvider, 'QUEUED_OFFLINE', 'GRANTED', latency);

        return {
          requestId,
          providerId: currentProvider.providerId,
          providerName: currentProvider.providerName,
          protocol: currentProvider.protocol,
          endpoint: payload.action,
          status: 'QUEUED_OFFLINE',
          httpStatus: 202, // Accepted for background processing
          data: { queueId: queuedItem.queueId, status: 'QUEUED_FOR_RECONNECT' } as any,
          latencyMs: latency,
          timestamp: new Date().toISOString(),
          wasFallback: false,
          validation: { isValid: true, containsMaliciousPayload: false, schemaValid: true },
          normalizedResult: { queued: true, queueId: queuedItem.queueId },
        };
      }
    }

    // Try primary provider, then fallbacks if authorized
    let lastError: any = null;
    const providersToTry = [currentProvider, ...(payload.options?.allowFallback !== false ? fallbackList : [])];

    for (let i = 0; i < providersToTry.length; i++) {
      const activeProvider = providersToTry[i];
      if (i > 0) {
        fallbackChainApplied.push(activeProvider.providerId);
      }

      // Locate appropriate endpoint
      const endpoint =
        activeProvider.endpoints.find((ep) => ep.endpointId === payload.endpointId) ||
        activeProvider.endpoints[0];

      // STEP 2: PERMISSION CHECK
      const permCheck = m2ApiSecurityAndPolicyGate.verifyCallerPermissions(
        payload,
        activeProvider,
        endpoint
      );

      if (!permCheck.granted) {
        lastError = new Error(permCheck.reason || 'Permission denied');
        continue;
      }

      // STEP 3: CREDENTIAL/SECRET CHECK
      const secretResolution = await m2ApiSecurityAndPolicyGate.resolveProviderSecret(
        activeProvider,
        payload.caller.callerModuleId
      );

      if (!secretResolution.hasSecret && activeProvider.authMethod !== 'NONE') {
        lastError = new Error(`Missing secret credential for provider [${activeProvider.providerName}]`);
        continue;
      }

      // STEP 3B: RATE LIMIT CHECK
      const rateLimitCheck = m2ApiReliabilityAndCircuitBreaker.checkRateLimit(activeProvider);
      if (!rateLimitCheck.allowed) {
        lastError = new Error(`Rate limit exceeded for [${activeProvider.providerName}]. Retry after ${rateLimitCheck.retryAfterSeconds}s`);
        continue;
      }

      // STEP 5: API REQUEST (Via Protocol Adapter with timeout & retry)
      try {
        const adapter = m2ApiAdapterRegistry.getAdapter(activeProvider.protocol);
        const timeoutMs = payload.options?.timeoutMs || endpoint?.timeoutMs || 10000;
        const maxRetries = payload.options?.maxRetries !== undefined ? payload.options.maxRetries : 1;

        const { result: rawResult } = await m2ApiReliabilityAndCircuitBreaker.executeWithRetry(
          async () => {
            return await m2ApiReliabilityAndCircuitBreaker.executeWithTimeout(
              async () => {
                return await adapter.execute(
                  activeProvider,
                  endpoint,
                  payload,
                  secretResolution.secret
                );
              },
              timeoutMs
            );
          },
          maxRetries
        );

        // STEP 6: RESPONSE VALIDATION
        const validation: ApiResponseValidationResult =
          m2ApiSecurityAndPolicyGate.validateUntrustedResponse(rawResult.rawResponse, endpoint);

        if (!validation.isValid) {
          throw new Error(validation.error || 'Response validation failed');
        }

        // STEP 7: RESULT NORMALIZATION
        const normalized = this.normalizeApiResponse(rawResult.rawResponse);

        // Record success in Circuit Breaker and Registry Usage
        m2ApiReliabilityAndCircuitBreaker.recordSuccess(activeProvider.providerId);
        m2ApiRegistryVault.recordUsage(activeProvider.providerId, true, rawResult.latencyMs);

        // Cache if endpoint has TTL
        if (endpoint.cacheTtlSeconds && endpoint.cacheTtlSeconds > 0) {
          const cacheKey = `CACHE-${activeProvider.providerId}-${payload.action}-${JSON.stringify(payload.parameters || {})}`;
          m2ApiOfflineQueueManager.cacheResponse(cacheKey, normalized, endpoint.cacheTtlSeconds);
        }

        const totalLatency = Math.round(performance.now() - startTime);

        // STEP 8 & 9: RESULT DELIVERY & AUDIT
        await this.recordAuditAndTelemetry(
          payload,
          activeProvider,
          'SUCCESS',
          'GRANTED',
          totalLatency
        );

        return {
          requestId,
          providerId: activeProvider.providerId,
          providerName: activeProvider.providerName,
          protocol: activeProvider.protocol,
          endpoint: endpoint.name,
          status: 'SUCCESS',
          httpStatus: rawResult.httpStatus,
          data: normalized as T,
          latencyMs: totalLatency,
          timestamp: new Date().toISOString(),
          wasFallback: i > 0,
          fallbackChain: fallbackChainApplied,
          validation,
          normalizedResult: normalized,
        };
      } catch (err: any) {
        lastError = err;
        m2ApiReliabilityAndCircuitBreaker.recordFailure(activeProvider.providerId, err.message);
        m2ApiRegistryVault.recordUsage(activeProvider.providerId, false, 500);
      }
    }

    // If all providers (primary + fallbacks) failed
    const totalDuration = Math.round(performance.now() - startTime);
    const failureReason = lastError?.message || 'API request failed across all candidate providers';

    await this.recordAuditAndTelemetry(
      payload,
      currentProvider,
      'FAILED',
      'GRANTED',
      totalDuration,
      failureReason
    );

    return this.buildErrorEnvelope(
      requestId,
      'REQUEST_EXECUTION_FAILED',
      failureReason,
      502,
      totalDuration
    );
  }

  /**
   * High-Level Helper for AI & Module integrations
   */
  public async requestApi(
    capability: ApiCapabilityCategory,
    action: string,
    params: Record<string, any> = {},
    callerModuleId: string = 'MOD-M2-ALPHA',
    options?: Record<string, any>
  ): Promise<any> {
    const envelope = await this.executeApiRequest({
      requestId: `AI-REQ-${Date.now()}`,
      capability,
      action,
      parameters: params,
      caller: {
        callerModuleId,
        callerRole: 'SUPER_ADMIN',
        actor: callerModuleId,
        grantedPermissions: ['PERM_ALL_APIS'],
      },
      options,
    });

    if (envelope.status === 'SUCCESS' || envelope.status === 'CACHED') {
      return envelope.data;
    }

    throw new Error(envelope.error?.message || `API request for [${capability}/${action}] failed`);
  }

  /**
   * Result Normalization Layer
   */
  private normalizeApiResponse(raw: any): any {
    if (raw === null || raw === undefined) return {};
    if (typeof raw !== 'object') return { value: raw };

    // Standardize common wrapper envelopes (e.g. { data: ... }, { result: ... })
    if (raw.data !== undefined && Object.keys(raw).length <= 3) {
      return raw.data;
    }
    if (raw.result !== undefined && Object.keys(raw).length <= 3) {
      return raw.result;
    }

    return raw;
  }

  /**
   * Helper to write redacted audit logs
   */
  private async recordAuditAndTelemetry(
    payload: ApiRequestPayload,
    provider: ApiRegistryEntry | null,
    status: any,
    permissionDecision: 'GRANTED' | 'DENIED',
    latencyMs: number,
    errorType?: string
  ): Promise<void> {
    const circuitState = provider
      ? m2ApiReliabilityAndCircuitBreaker.getCircuitState(provider.providerId)
      : 'CLOSED';

    await m2ApiAuditAndTelemetryLedger.recordAudit({
      requestId: payload.requestId,
      timestamp: new Date().toISOString(),
      callerModuleId: payload.caller.callerModuleId,
      callerRole: payload.caller.callerRole,
      providerId: provider?.providerId || 'UNKNOWN',
      apiName: provider?.apiName || payload.capability,
      capability: payload.capability,
      action: payload.action,
      endpoint: payload.endpointId || 'DEFAULT',
      status,
      permissionDecision,
      latencyMs,
      errorType,
      retryCount: 0,
      fallbackTriggered: false,
      circuitBreakerState: circuitState,
    });
  }

  private buildErrorEnvelope(
    requestId: string,
    code: string,
    message: string,
    httpStatus: number,
    latencyMs: number
  ): ApiResponseEnvelope {
    return {
      requestId,
      providerId: 'N/A',
      providerName: 'Universal API Integration Engine',
      protocol: 'REST',
      endpoint: 'ERROR',
      status: 'FAILED',
      httpStatus,
      data: null,
      latencyMs,
      timestamp: new Date().toISOString(),
      wasFallback: false,
      validation: { isValid: false, containsMaliciousPayload: false, schemaValid: false, error: message },
      normalizedResult: null,
      error: {
        code,
        message,
        isTransient: httpStatus >= 500,
      },
    };
  }

  // ==========================================
  // ADMIN & DEVELOPER MANAGEMENT CONTROL
  // ==========================================

  public registerApi(
    entry: ApiRegistryEntry,
    actorRole: string = 'SUPER_ADMIN'
  ): { success: boolean; message: string } {
    return m2ApiRegistryVault.registerApi(entry, actorRole);
  }

  public configureApi(
    providerId: string,
    updates: Partial<ApiRegistryEntry>,
    actorRole: string = 'SUPER_ADMIN'
  ): { success: boolean; message: string } {
    return m2ApiRegistryVault.updateApiConfig(providerId, updates, actorRole);
  }

  public toggleApiState(
    providerId: string,
    isEnabled: boolean,
    actorRole: string = 'SUPER_ADMIN'
  ): { success: boolean; message: string } {
    return m2ApiRegistryVault.toggleApiState(providerId, isEnabled, actorRole);
  }

  public removeApi(
    providerId: string,
    actorRole: string = 'SUPER_ADMIN'
  ): { success: boolean; message: string } {
    return m2ApiRegistryVault.removeApi(providerId, actorRole);
  }

  public async checkHealth(providerId: string): Promise<{
    providerId: string;
    status: string;
    latencyMs: number;
    circuitBreaker: string;
  }> {
    const api = m2ApiRegistryVault.getApi(providerId);
    if (!api) {
      throw new Error(`API provider '${providerId}' not found.`);
    }

    const t0 = performance.now();
    const circuit = m2ApiReliabilityAndCircuitBreaker.getCircuitState(providerId);

    // Update status in registry
    const latency = Math.round(performance.now() - t0);
    m2ApiRegistryVault.updateHealth(providerId, api.healthStatus, latency);

    return {
      providerId,
      status: api.healthStatus,
      latencyMs: api.averageLatencyMs,
      circuitBreaker: circuit,
    };
  }

  public getEngineMetrics(): UniversalApiEngineMetrics {
    return m2ApiAuditAndTelemetryLedger.getMetrics();
  }

  public getAuditLogs(limit?: number): ApiAuditRecord[] {
    return m2ApiAuditAndTelemetryLedger.getRecentLogs(limit);
  }

  public getAllApis(): ApiRegistryEntry[] {
    return m2ApiRegistryVault.getAllApis();
  }

  public async replayOfflineQueue(): Promise<{
    processed: number;
    succeeded: number;
    failed: number;
  }> {
    return await m2ApiOfflineQueueManager.processQueueOnReconnect(async (item) => {
      const res = await this.executeApiRequest(item.request);
      return res.status === 'SUCCESS';
    });
  }

  // ==========================================================================
  // UNIVERSAL API DISCOVERY & ONBOARDING LAYER (Shared with M2 AI Master & NIE)
  // ==========================================================================

  public async discoverCandidates(params: {
    userIntent: string;
    requiredCapability: ApiCapabilityCategory;
    authMethodPreference?: string;
  }) {
    return await m2UniversalApiDiscoveryService.discoverCandidates(params);
  }

  public async discoverAndOnboardApi(params: {
    userIntent: string;
    requiredCapability: ApiCapabilityCategory;
    callerModuleId: string;
    callerRole?: string;
    credentials?: Record<string, string>;
  }) {
    return await m2UniversalApiOnboardingOrchestrator.discoverAndOnboardApi(params);
  }

  public async resolveApiForAgent(request: AgentApiResolutionRequest): Promise<AgentApiResolutionResult> {
    return await m2UniversalApiOnboardingOrchestrator.resolveApiForAgent(request);
  }

  public async reverifyAllOnboardedApis() {
    return await m2UniversalApiOnboardingOrchestrator.reverifyAllOnboardedApis();
  }

  public getDiscoveryMetrics(): UniversalApiDiscoveryMetrics {
    return m2UniversalApiOnboardingOrchestrator.getMetrics();
  }

  public getOnboardedRecords(): OnboardedApiRecord[] {
    return m2UniversalApiOnboardingOrchestrator.getAllOnboardedRecords();
  }

  // ==========================================================================
  // M2 UNIVERSAL API OPERATING SYSTEM (API-OS) FOUNDATION INTEGRATION
  // ==========================================================================

  public getApiOsKernel() {
    return m2ApiKernel;
  }

  public getModuleAccessGateway() {
    return m2ModuleAccessGateway;
  }

  public getCapabilityRegistry() {
    return m2CapabilityRegistry;
  }

  public getProviderRegistry() {
    return m2ProviderRegistry;
  }

  public getApiOsMetrics(): M2ApiOsSystemMetrics {
    return m2ApiKernel.getSystemMetrics();
  }

  public async runApiOsVerification() {
    return await m2ApiDiscoveryVerificationFramework.runAllValidations();
  }

  public async executeCapabilityRequest<T = any>(
    capability: M2StandardCapabilityKey,
    action: string,
    parameters: Record<string, any> = {},
    caller: { moduleId: string; role?: string; permissions?: string[] },
    options?: M2CapabilityRequest['options']
  ): Promise<M2CapabilityResponse<T>> {
    return await m2ModuleAccessGateway.requestCapability<T>(
      capability,
      action,
      parameters,
      caller,
      options
    );
  }
}

export const m2UniversalApiIntegrationEngine = M2UniversalApiIntegrationEngine.getInstance();
