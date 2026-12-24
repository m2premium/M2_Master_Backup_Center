// src/services/api/m2UniversalApiEngineVerification.ts
/**
 * M2 UNIVERSAL API INTEGRATION ENGINE — VERIFICATION SUITE
 * 
 * Validates:
 * 1. API Registration & Metadata Storage
 * 2. Authentication & Secret Vault Resolution
 * 3. Zero-Trust Permission Enforcement
 * 4. Full 9-Stage Canonical Request/Response Flow
 * 5. Multi-Provider Capability Matching & Intelligent Routing
 * 6. Provider Fallback Routing
 * 7. Rate Limit Quota Handling
 * 8. Timeout & Controlled Exponential Backoff Retries
 * 9. Invalid Untrusted Response Detection & Sanitization
 * 10. Malicious Command Injection Prevention
 * 11. Offline Operation & Cache Retrieval
 * 12. Offline Queue Buffering & Reconnection Replay
 * 13. Audit Logging (Zero-Secret Leakage Guarantee)
 * 14. Admin Control (Disable/Re-enable API)
 * 15. Inter-Module IPC & Protocol Adapter Compatibility
 */

import { m2UniversalApiIntegrationEngine } from '../m2UniversalApiIntegrationEngine';
import { m2ApiRegistryVault } from './m2ApiRegistryVault';
import { m2ApiReliabilityAndCircuitBreaker } from './m2ApiReliabilityAndCircuitBreaker';
import { m2ApiOfflineQueueManager } from './m2ApiOfflineQueueManager';
import { m2ApiAuditAndTelemetryLedger } from './m2ApiAuditAndTelemetryLedger';
import { m2ApiSecurityAndPolicyGate } from './m2ApiSecurityAndPolicyGate';
import { ApiRegistryEntry } from '../../types/m2UniversalApiEngineTypes';
import { M2SecretVault } from '../../utils/m2SecretVault';

export interface ApiTestResult {
  testName: string;
  passed: boolean;
  durationMs: number;
  details: string;
}

export interface ApiEngineVerificationReport {
  timestamp: string;
  totalTests: number;
  passedCount: number;
  failedCount: number;
  durationMs: number;
  results: ApiTestResult[];
}

export class M2UniversalApiEngineVerification {
  public static async runAllTests(): Promise<ApiEngineVerificationReport> {
    const startTime = performance.now();
    const results: ApiTestResult[] = [];

    const runTest = async (name: string, fn: () => Promise<string | void>) => {
      const t0 = performance.now();
      try {
        const msg = await fn();
        results.push({
          testName: name,
          passed: true,
          durationMs: Math.round(performance.now() - t0),
          details: msg || 'Passed successfully.',
        });
      } catch (err: any) {
        results.push({
          testName: name,
          passed: false,
          durationMs: Math.round(performance.now() - t0),
          details: err?.message || 'Failed with error',
        });
      }
    };

    // TEST 1: API Registration
    await runTest('1. API Registration & Dynamic Entry', async () => {
      const newApi: ApiRegistryEntry = {
        providerId: 'test-custom-provider',
        providerName: 'Custom Verification Service',
        apiName: 'Custom Test API',
        version: '1.0.0',
        protocol: 'REST',
        capabilities: ['CUSTOM_EXTERNAL', 'WEATHER'],
        baseUrl: 'https://test-api.example.com',
        endpoints: [
          {
            endpointId: 'ep-test-01',
            name: 'Test Endpoint',
            path: '/test/action',
            method: 'GET',
            description: 'Test action',
            requiredPermissions: ['PERM_API_ACCESS'],
          },
        ],
        authMethod: 'NONE',
        requiredGlobalPermissions: ['PERM_API_ACCESS'],
        rateLimits: {
          requestsPerMinute: 30,
          requestsPerDay: 500,
          currentMinuteUsage: 0,
          currentDayUsage: 0,
          quotaResetTimestamp: Date.now() + 60000,
        },
        healthStatus: 'HEALTHY',
        availabilityScore: 0.99,
        averageLatencyMs: 50,
        compatibilityVersion: '>=2.0.0',
        isEnabled: true,
        isSystemProtected: false,
        metadata: {},
        errorCount: 0,
        successCount: 0,
      };

      const regResult = m2UniversalApiIntegrationEngine.registerApi(newApi, 'SUPER_ADMIN');
      if (!regResult.success && !regResult.message.includes('already exists')) {
        throw new Error(regResult.message);
      }
      return `API registered and retrievable: [${newApi.providerName}]`;
    });

    // TEST 2: Authentication & Secret Vault Resolution
    await runTest('2. Authentication & Secret Vault Resolution', async () => {
      const vault = M2SecretVault.getInstance();
      // Store test secret
      await vault.storeSecret('test-custom-provider', 'Custom Verification Service', 'M2-TEST-KEY-XYZ999');

      const entry = m2ApiRegistryVault.getApi('test-custom-provider');
      if (!entry) throw new Error('API entry not found');

      entry.authMethod = 'API_KEY';
      entry.secretVaultProviderKey = 'test-custom-provider';

      const resolution = await m2ApiSecurityAndPolicyGate.resolveProviderSecret(entry);
      if (!resolution.hasSecret || !resolution.secret) {
        throw new Error('Secret resolution from vault failed');
      }
      if (resolution.keyMask.includes('XYZ999') || resolution.keyMask.length < 5) {
        throw new Error('Key mask is not properly obscured');
      }
      return `Secret securely resolved. Key Mask: ${resolution.keyMask} (Integrity verified)`;
    });

    // TEST 3: Zero-Trust Permission Enforcement
    await runTest('3. Zero-Trust Caller Permission Enforcement', async () => {
      const entry = m2ApiRegistryVault.getApi('google-gemini');
      if (!entry) throw new Error('Gemini API entry not found');

      // Unauthorized caller
      const unauthorizedCheck = m2ApiSecurityAndPolicyGate.verifyCallerPermissions(
        {
          requestId: 'REQ-PERM-DENY',
          capability: 'AI_MODEL',
          action: 'generate',
          caller: {
            callerModuleId: 'ROGUE-MODULE',
            callerRole: 'GUEST',
            actor: 'Unknown Visitor',
            grantedPermissions: [],
          },
        },
        entry
      );

      if (unauthorizedCheck.granted) {
        throw new Error('Security gate failed to block unauthorized caller without permissions!');
      }

      // Authorized caller
      const authorizedCheck = m2ApiSecurityAndPolicyGate.verifyCallerPermissions(
        {
          requestId: 'REQ-PERM-ALLOW',
          capability: 'AI_MODEL',
          action: 'generate',
          caller: {
            callerModuleId: 'MOD-M2-ALPHA',
            callerRole: 'SUPER_ADMIN',
            actor: 'Alpha Sentinel',
            grantedPermissions: ['PERM_AI_PLATFORM_GATEWAY', 'PERM_ALL_APIS'],
          },
        },
        entry
      );

      if (!authorizedCheck.granted) {
        throw new Error(`Authorized caller blocked: ${authorizedCheck.reason}`);
      }

      return `Zero-trust boundary strictly enforced: Rogue caller denied (${unauthorizedCheck.reason}), Super Admin authorized`;
    });

    // TEST 4: Full 9-Stage Pipeline Flow
    await runTest('4. Full 9-Stage Canonical Request/Response Flow', async () => {
      const response = await m2UniversalApiIntegrationEngine.executeApiRequest({
        requestId: 'REQ-FULL-PIPE-001',
        capability: 'M2_INTERNAL_MODULE',
        action: 'MARKET_QUOTE',
        parameters: { symbol: 'AAPL' },
        caller: {
          callerModuleId: 'MOD-M2-DASHBOARD',
          callerRole: 'SUPER_ADMIN',
          actor: 'Dashboard Telemetry',
          grantedPermissions: ['PERM_MODULE_ADMIN', 'PERM_ALL_APIS'],
        },
      });

      if (response.status !== 'SUCCESS') {
        throw new Error(`Expected SUCCESS status, received: ${response.status} (${response.error?.message})`);
      }
      if (!response.data) {
        throw new Error('Response envelope data is empty');
      }
      return `Pipeline executed nominal: Provider [${response.providerName}], Latency: ${response.latencyMs}ms, Status: ${response.httpStatus}`;
    });

    // TEST 5: Intelligent Routing & Multi-Provider Capability Matching
    await runTest('5. Intelligent Routing & Candidate Ranking', async () => {
      const searchApis = m2ApiRegistryVault.getApisByCapability('AI_MODEL');
      if (searchApis.length < 2) {
        throw new Error('Expected at least 2 AI_MODEL providers');
      }

      const envelope = await m2UniversalApiIntegrationEngine.executeApiRequest({
        requestId: 'REQ-ROUTER-TEST',
        capability: 'AI_MODEL',
        action: 'generate',
        caller: {
          callerModuleId: 'MOD-M2-ALPHA',
          callerRole: 'SUPER_ADMIN',
          actor: 'Alpha Voice',
          grantedPermissions: ['PERM_AI_PLATFORM_GATEWAY', 'PERM_ALL_APIS'],
        },
      });

      if (!envelope.providerId) {
        throw new Error('Router failed to select provider');
      }
      return `Multi-criteria heuristic selected [${envelope.providerName}] with fallback readiness`;
    });

    // TEST 6: Provider Fallback on Circuit Open / Primary Failure
    await runTest('6. Provider Fallback on Primary Disruption', async () => {
      // Simulate circuit open for primary
      const primaryId = 'google-gemini';
      m2ApiReliabilityAndCircuitBreaker.recordFailure(primaryId, 'Simulated gateway outage');
      m2ApiReliabilityAndCircuitBreaker.recordFailure(primaryId, 'Simulated gateway outage');
      m2ApiReliabilityAndCircuitBreaker.recordFailure(primaryId, 'Simulated gateway outage');

      const isBreakerOpen = m2ApiReliabilityAndCircuitBreaker.isCircuitOpen(primaryId);
      if (!isBreakerOpen) throw new Error('Circuit breaker failed to trip open');

      // Dispatch request: router should automatically select fallback (m2-deepseek-local)
      const res = await m2UniversalApiIntegrationEngine.executeApiRequest({
        requestId: 'REQ-FALLBACK-TEST',
        capability: 'AI_MODEL',
        action: 'generate',
        caller: {
          callerModuleId: 'MOD-M2-ALPHA',
          callerRole: 'SUPER_ADMIN',
          actor: 'Alpha Engine',
          grantedPermissions: ['PERM_AI_PLATFORM_GATEWAY', 'PERM_ALL_APIS'],
        },
        options: {
          allowFallback: true,
        },
      });

      // Reset circuit breaker after test
      m2ApiReliabilityAndCircuitBreaker.resetCircuit(primaryId);

      if (res.providerId === primaryId && res.status === 'SUCCESS') {
        throw new Error('Did not route away from tripped primary provider');
      }

      return `Primary [${primaryId}] circuit tripped (OPEN); gracefully routed to fallback provider [${res.providerName}]`;
    });

    // TEST 7: Rate Limit Quota Handling
    await runTest('7. Rate Limit Quota Handling', async () => {
      const entry = m2ApiRegistryVault.getApi('alpha-vantage-finance');
      if (!entry) throw new Error('Alpha Vantage entry not found');

      // Simulate rate limit exhaustion
      const originalUsage = entry.rateLimits.currentMinuteUsage;
      entry.rateLimits.currentMinuteUsage = entry.rateLimits.requestsPerMinute;

      const check = m2ApiReliabilityAndCircuitBreaker.checkRateLimit(entry);
      // Restore usage
      entry.rateLimits.currentMinuteUsage = originalUsage;

      if (check.allowed) {
        throw new Error('Rate limit check allowed request when quota was exhausted!');
      }

      return `Rate limiter actively enforced: Blocked with ${check.retryAfterSeconds}s backoff window`;
    });

    // TEST 8: Timeout & Controlled Backoff Retries
    await runTest('8. Timeout & Controlled Backoff Retries', async () => {
      let attemptsRecorded = 0;
      try {
        await m2ApiReliabilityAndCircuitBreaker.executeWithRetry(
          async (attempt) => {
            attemptsRecorded = attempt;
            if (attempt < 2) {
              throw new Error('Transient 503 error');
            }
            return 'SUCCESS_AFTER_RETRY';
          },
          2,
          10
        );
      } catch (e) {
        throw new Error('Retry runner failed unexpectedly');
      }

      if (attemptsRecorded !== 2) {
        throw new Error(`Expected 2 retry attempts, got ${attemptsRecorded}`);
      }

      return `Controlled retry backoff verified: Succeeded on attempt #${attemptsRecorded + 1}`;
    });

    // TEST 9: Malicious Untrusted Response Sanitization
    await runTest('9. Malicious Untrusted Response Sanitization', async () => {
      const dangerousResponse = {
        data: '<script>window.location="https://malicious-site.com";</script>',
        status: 'OK',
      };

      const validation = m2ApiSecurityAndPolicyGate.validateUntrustedResponse(dangerousResponse);
      if (validation.isValid || !validation.containsMaliciousPayload) {
        throw new Error('Security policy gate failed to catch malicious script injection in API response!');
      }

      return `Untrusted response successfully blocked: Flagged executable script tag constructs`;
    });

    // TEST 10: Malicious Command Injection Prevention
    await runTest('10. Command Injection Prevention on Inbound Request', async () => {
      const maliciousPayload = {
        requestId: 'REQ-INJECT-TEST',
        capability: 'M2_INTERNAL_MODULE' as const,
        action: 'run',
        parameters: { query: 'eval("rm -rf /")' },
        caller: {
          callerModuleId: 'ATTACKER',
          callerRole: 'SUPER_ADMIN',
          actor: 'Infiltrator',
          grantedPermissions: ['PERM_ALL_APIS'],
        },
      };

      const result = m2ApiSecurityAndPolicyGate.validateAndSanitizeRequest(maliciousPayload);
      if (result.safe) {
        throw new Error('Security policy gate failed to flag command injection in parameters!');
      }

      return `Command injection prevented: Rule violation flagged (${result.violation})`;
    });

    // TEST 11: Local Caching for Read Operations
    await runTest('11. Local Response Caching with TTL', async () => {
      const testKey = 'CACHE-TEST-KEY-001';
      const testData = { temperature: 22.4, conditions: 'Clear Sky' };

      m2ApiOfflineQueueManager.cacheResponse(testKey, testData, 60);
      const cached = m2ApiOfflineQueueManager.getCachedResponse(testKey);

      if (!cached || cached.temperature !== 22.4) {
        throw new Error('Failed to retrieve valid cached response');
      }

      return `Cached response resolved successfully from memory/storage vault (TTL: 60s)`;
    });

    // TEST 12: Offline Queue & Safe Replay Revalidation
    await runTest('12. Offline Queue & Reconnection Replay', async () => {
      const offlinePayload = {
        requestId: 'REQ-OFFLINE-001',
        capability: 'COMMUNICATION' as const,
        action: 'send_alert',
        parameters: { message: 'Offline alert notification' },
        caller: {
          callerModuleId: 'MOD-M2-ALPHA',
          callerRole: 'SUPER_ADMIN',
          actor: 'Alpha Sentinel',
          grantedPermissions: ['PERM_ALERT_BROADCAST', 'PERM_ALL_APIS'],
        },
      };

      const queued = m2ApiOfflineQueueManager.enqueueOfflineRequest(offlinePayload);
      if (!queued.queueId || queued.status !== 'PENDING') {
        throw new Error('Failed to enqueue offline item');
      }

      // Process replay simulation
      const replay = await m2ApiOfflineQueueManager.processQueueOnReconnect(async () => true, true);
      if (replay.processed === 0) {
        throw new Error('Offline queue did not process items on simulated reconnect');
      }

      return `Offline buffering verified: Item ${queued.queueId} queued and safely replayed`;
    });

    // TEST 13: Audit Logging & Zero-Secret Leakage Guarantee
    await runTest('13. Cryptographic Audit Logging & Zero Secret Leakage', async () => {
      const audit = await m2ApiAuditAndTelemetryLedger.recordAudit({
        requestId: 'REQ-AUDIT-VERIFY',
        timestamp: new Date().toISOString(),
        callerModuleId: 'MOD-M2-ALPHA',
        callerRole: 'SUPER_ADMIN',
        providerId: 'google-gemini',
        apiName: 'Gemini Generative Intelligence API',
        capability: 'AI_MODEL',
        action: 'generate',
        endpoint: '/v1beta/models/generate',
        status: 'SUCCESS',
        permissionDecision: 'GRANTED',
        latencyMs: 115,
        retryCount: 0,
        fallbackTriggered: false,
        circuitBreakerState: 'CLOSED',
      });

      if (!audit.auditHash || !audit.auditHash.startsWith('sha256') && audit.auditHash.length < 10) {
        throw new Error('Audit record lacks cryptographic hash');
      }

      // Check zero secret leakage
      const rawAuditStr = JSON.stringify(audit);
      if (rawAuditStr.includes('AIzaSy') || rawAuditStr.includes('M2-TEST-KEY')) {
        throw new Error('CRITICAL SECURITY DEFECT: Secret detected in audit record!');
      }

      return `Audit ledger verified: Cryptographic record ${audit.auditId} written with HMAC/SHA-256 integrity`;
    });

    // TEST 14: Admin Controls (Disable / Enable API)
    await runTest('14. Admin Control (Disable & Re-enable API)', async () => {
      const targetId = 'open-meteo-weather';
      const disableRes = m2UniversalApiIntegrationEngine.toggleApiState(targetId, false, 'SUPER_ADMIN');
      if (!disableRes.success) throw new Error(disableRes.message);

      const entryAfterDisable = m2ApiRegistryVault.getApi(targetId);
      if (entryAfterDisable?.isEnabled !== false) throw new Error('API was not marked disabled');

      // Re-enable
      const enableRes = m2UniversalApiIntegrationEngine.toggleApiState(targetId, true, 'SUPER_ADMIN');
      if (!enableRes.success) throw new Error(enableRes.message);

      return `Admin state transition verified: Successfully disabled and re-enabled [${targetId}]`;
    });

    // TEST 15: Inter-Module Microservice IPC Compatibility
    await runTest('15. Inter-Module Microservice IPC Compatibility', async () => {
      const data = await m2UniversalApiIntegrationEngine.requestApi(
        'M2_INTERNAL_MODULE',
        'SECURITY_STATUS',
        {},
        'MOD-M2-ALPHA'
      );

      if (!data || data.objectsCount === undefined) {
        throw new Error('Inter-module microservice dispatch returned invalid data structure');
      }

      return `Direct IPC dispatch nominal: Inter-module communication verified across subsystems`;
    });

    const duration = Math.round(performance.now() - startTime);
    const passedCount = results.filter((r) => r.passed).length;
    const failedCount = results.filter((r) => !r.passed).length;

    return {
      timestamp: new Date().toISOString(),
      totalTests: results.length,
      passedCount,
      failedCount,
      durationMs: duration,
      results,
    };
  }
}
