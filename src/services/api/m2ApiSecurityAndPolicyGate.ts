// src/services/api/m2ApiSecurityAndPolicyGate.ts
/**
 * M2 API SECURITY & POLICY GATE
 * Enforces Zero-Trust caller authentication, permission authorization,
 * secure secret resolution via M2SecretVault, untrusted response validation,
 * and zero-leakage redaction of keys and tokens.
 */

import {
  ApiRegistryEntry,
  ApiEndpointDefinition,
  ApiRequestPayload,
  ApiResponseValidationResult,
} from '../../types/m2UniversalApiEngineTypes';
import { M2SecretVault, maskApiKey } from '../../utils/m2SecretVault';
import { M2AuthService } from '../m2AuthService';

export class M2ApiSecurityAndPolicyGate {
  private static instance: M2ApiSecurityAndPolicyGate;

  private constructor() {}

  public static getInstance(): M2ApiSecurityAndPolicyGate {
    if (!M2ApiSecurityAndPolicyGate.instance) {
      M2ApiSecurityAndPolicyGate.instance = new M2ApiSecurityAndPolicyGate();
    }
    return M2ApiSecurityAndPolicyGate.instance;
  }

  /**
   * Verify caller has authorization for the API provider and endpoint
   */
  public verifyCallerPermissions(
    payload: ApiRequestPayload,
    entry: ApiRegistryEntry,
    endpoint?: ApiEndpointDefinition
  ): { granted: boolean; reason?: string } {
    const caller = payload.caller;

    // Super Admin / Owner bypass
    if (caller.callerRole === 'Owner Super Admin' || caller.callerRole === 'SUPER_ADMIN') {
      return { granted: true };
    }

    // Check Global API permissions required by the provider
    const requiredGlobal = entry.requiredGlobalPermissions;
    for (const reqPerm of requiredGlobal) {
      if (!caller.grantedPermissions.includes(reqPerm) && !caller.grantedPermissions.includes('PERM_ALL_APIS')) {
        return {
          granted: false,
          reason: `Caller '${caller.callerModuleId}' lacks required provider permission '${reqPerm}'`,
        };
      }
    }

    // Check Endpoint specific permissions
    if (endpoint && endpoint.requiredPermissions.length > 0) {
      for (const endPerm of endpoint.requiredPermissions) {
        if (!caller.grantedPermissions.includes(endPerm) && !caller.grantedPermissions.includes('PERM_ALL_APIS')) {
          return {
            granted: false,
            reason: `Caller '${caller.callerModuleId}' lacks required endpoint permission '${endPerm}'`,
          };
        }
      }
    }

    return { granted: true };
  }

  /**
   * Securely retrieve credential from M2SecretVault without ever leaking it to UI or logs
   */
  public async resolveProviderSecret(
    entry: ApiRegistryEntry,
    callerActor: string = 'M2 Universal API Engine'
  ): Promise<{ secret: string | null; keyMask: string; hasSecret: boolean }> {
    if (entry.authMethod === 'NONE') {
      return { secret: null, keyMask: 'N/A (Public API)', hasSecret: true };
    }

    const providerKey = entry.secretVaultProviderKey || entry.providerId;
    const vault = M2SecretVault.getInstance();

    // Check if secret exists in secure vault
    const secret = await vault.retrieveSecret(providerKey, callerActor);
    if (secret) {
      return {
        secret,
        keyMask: maskApiKey(secret),
        hasSecret: true,
      };
    }

    // Check standard environment variable fallback (e.g. GEMINI_API_KEY)
    if (providerKey === 'google-gemini' && typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) {
      const envKey = process.env.GEMINI_API_KEY;
      return {
        secret: envKey,
        keyMask: maskApiKey(envKey),
        hasSecret: true,
      };
    }

    return {
      secret: null,
      keyMask: 'NOT_CONFIGURED',
      hasSecret: false,
    };
  }

  /**
   * Sanitize incoming parameters and payload to prevent command injection
   */
  public validateAndSanitizeRequest(payload: ApiRequestPayload): {
    safe: boolean;
    violation?: string;
  } {
    const textToCheck = JSON.stringify({
      params: payload.parameters || {},
      body: payload.body || {},
    });

    // Zero-tolerance checks for command injection patterns
    const dangerousPatterns = [
      /eval\s*\(/i,
      /new\s+Function\s*\(/i,
      /rm\s+-rf/i,
      /drop\s+table/i,
      /drop\s+database/i,
      /;\s*shutdown/i,
      /<script\b[^>]*>([\s\S]*?)<\/script>/i,
    ];

    for (const pattern of dangerousPatterns) {
      if (pattern.test(textToCheck)) {
        return {
          safe: false,
          violation: `Potential malicious payload detected matching security rule ${pattern}`,
        };
      }
    }

    return { safe: true };
  }

  /**
   * Validate external untrusted response to prevent rogue command execution
   */
  public validateUntrustedResponse(
    rawResponse: any,
    endpoint?: ApiEndpointDefinition
  ): ApiResponseValidationResult {
    if (rawResponse === null || rawResponse === undefined) {
      return {
        isValid: true,
        containsMaliciousPayload: false,
        schemaValid: true,
        sanitizedData: rawResponse,
      };
    }

    const responseStr = typeof rawResponse === 'string' ? rawResponse : JSON.stringify(rawResponse);

    // Guard against remote response trying to smuggle client-side executable exploits
    const dangerousPayloads = [
      /<script\b/i,
      /javascript:/i,
      /data:text\/html/i,
      /onload\s*=/i,
      /onerror\s*=/i,
    ];

    for (const pattern of dangerousPayloads) {
      if (pattern.test(responseStr)) {
        return {
          isValid: false,
          containsMaliciousPayload: true,
          schemaValid: false,
          error: 'Remote API response contained unsafe script tags or cross-site scripting constructs.',
        };
      }
    }

    return {
      isValid: true,
      containsMaliciousPayload: false,
      schemaValid: true,
      sanitizedData: rawResponse,
    };
  }

  /**
   * Deeply redact secrets, tokens, and authorization headers from logs and UI objects
   */
  public redactSecrets(obj: any): any {
    if (!obj || typeof obj !== 'object') return obj;

    if (Array.isArray(obj)) {
      return obj.map((item) => this.redactSecrets(item));
    }

    const redacted: Record<string, any> = {};
    const sensitiveKeys = [
      'authorization',
      'api_key',
      'apikey',
      'key',
      'token',
      'secret',
      'password',
      'bearer',
      'privatekey',
    ];

    for (const [k, v] of Object.entries(obj)) {
      const lowerKey = k.toLowerCase();
      if (sensitiveKeys.some((s) => lowerKey.includes(s))) {
        redacted[k] = typeof v === 'string' ? maskApiKey(v) : '[REDACTED_SECRET]';
      } else if (typeof v === 'object') {
        redacted[k] = this.redactSecrets(v);
      } else {
        redacted[k] = v;
      }
    }

    return redacted;
  }
}

export const m2ApiSecurityAndPolicyGate = M2ApiSecurityAndPolicyGate.getInstance();
