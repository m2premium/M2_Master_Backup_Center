// src/services/api/discovery/m2UniversalApiSecurityEngine.ts
/**
 * M2 UNIVERSAL API SECURITY & POLICY ENGINE
 * 
 * Evaluates provider identity, domain authenticity, auth mechanisms, permissions,
 * data flows, privacy implications, network boundaries, and excessive scopes.
 * Classifies risk as LOW, MEDIUM, HIGH, CRITICAL.
 * 
 * MANDATE: HIGH/CRITICAL APIs must never be activated automatically without
 * explicit Super Admin authorization.
 */

import {
  ApiDiscoveryCandidate,
  ApiSecurityEvaluation,
  ApiSecurityRiskLevel,
  ApiPermissionType,
} from '../../../types/m2UniversalApiDiscoveryTypes';

export class M2UniversalApiSecurityEngine {
  private static instance: M2UniversalApiSecurityEngine;

  private constructor() {}

  public static getInstance(): M2UniversalApiSecurityEngine {
    if (!M2UniversalApiSecurityEngine.instance) {
      M2UniversalApiSecurityEngine.instance = new M2UniversalApiSecurityEngine();
    }
    return M2UniversalApiSecurityEngine.instance;
  }

  /**
   * Conduct deep Zero-Trust security evaluation of an API candidate
   */
  public evaluateCandidateSecurity(candidate: ApiDiscoveryCandidate): ApiSecurityEvaluation {
    const dataRequested: string[] = [];
    const dataReturned: string[] = [];
    const privacyImplications: string[] = [];
    const networkRequirements: string[] = [];
    const potentialRisks: string[] = [];

    // Analyze network requirements
    if (candidate.baseUrl.startsWith('https://')) {
      networkRequirements.push('Egress HTTPS (Port 443) outbound');
    } else if (candidate.baseUrl.startsWith('http://localhost') || candidate.baseUrl.startsWith('http://127.0.0.1')) {
      networkRequirements.push('Internal Localhost Loopback');
    } else {
      networkRequirements.push('Unencrypted Egress HTTP');
      potentialRisks.push('Cleartext transport risks packet interception or MITM eavesdropping.');
    }

    // Inspect Permissions
    const perms: ApiPermissionType[] = candidate.requiredPermissions || [];
    const hasAdmin = perms.includes('ADMIN');
    const hasDevice = perms.includes('DEVICE');
    const hasExecute = perms.includes('EXECUTE');
    const hasExport = perms.includes('EXPORT');

    const excessivePermissions = hasAdmin || (hasDevice && hasExecute);
    if (excessivePermissions) {
      potentialRisks.push('Excessive privileged access requested (ADMIN or DEVICE+EXECUTE).');
    }

    // Inspect Endpoints for Data Flow & Privacy
    for (const ep of candidate.endpoints) {
      if (ep.method === 'GET') {
        dataReturned.push(`${ep.name} -> Telemetry/Records payload`);
      } else {
        dataRequested.push(`${ep.name} -> Payload mutation parameters`);
      }

      const pLower = ep.path.toLowerCase();
      if (pLower.includes('user') || pLower.includes('profile') || pLower.includes('email') || pLower.includes('identity')) {
        privacyImplications.push('Transmits or exposes Personally Identifiable Information (PII).');
      }
      if (pLower.includes('wallet') || pLower.includes('payment') || pLower.includes('card') || pLower.includes('crypto')) {
        privacyImplications.push('Financial transactions or asset balances accessed.');
      }
    }

    // Detect Suspicious Redirects or Endpoints
    const suspiciousRedirects =
      candidate.baseUrl.includes('bit.ly') ||
      candidate.baseUrl.includes('tinyurl') ||
      candidate.baseUrl.includes('ngrok') ||
      candidate.endpoints.some((ep) => ep.path.includes('redirect') || ep.path.includes('forward'));

    if (suspiciousRedirects) {
      potentialRisks.push('Suspicious URL shortener or unvalidated redirect target detected.');
    }

    // Domain authenticity
    const isDomainAuthentic =
      candidate.baseUrl.startsWith('https://') &&
      !candidate.baseUrl.includes('.xyz') &&
      !candidate.baseUrl.includes('.top') &&
      !candidate.baseUrl.includes('temp');

    // Risk Classification: LOW, MEDIUM, HIGH, CRITICAL
    let riskLevel: ApiSecurityRiskLevel = 'LOW';

    if (suspiciousRedirects || !candidate.baseUrl.startsWith('https://') && !candidate.baseUrl.includes('localhost')) {
      riskLevel = 'CRITICAL';
    } else if (hasAdmin || hasExecute || excessivePermissions) {
      riskLevel = 'HIGH';
    } else if (privacyImplications.length > 0 || hasDevice || hasExport) {
      riskLevel = 'MEDIUM';
    } else {
      riskLevel = 'LOW';
    }

    const requiresManualSuperAdminApproval = riskLevel === 'HIGH' || riskLevel === 'CRITICAL';

    return {
      candidateId: candidate.candidateId,
      riskLevel,
      evaluatedAt: new Date().toISOString(),
      providerIdentityVerified: isDomainAuthentic,
      domainAuthenticityScore: isDomainAuthentic ? 0.95 : 0.4,
      dataRequested: Array.from(new Set(dataRequested)),
      dataReturned: Array.from(new Set(dataReturned)),
      privacyImplications: Array.from(new Set(privacyImplications)),
      networkRequirements,
      potentialRisks,
      excessivePermissions,
      suspiciousRedirects,
      requiresManualSuperAdminApproval,
      comments:
        requiresManualSuperAdminApproval
          ? `Elevated risk level [${riskLevel}]. Requires explicit Owner Super Admin manual approval before activation.`
          : `Risk level [${riskLevel}] acceptable for standard sandbox onboarding.`,
    };
  }
}

export const m2UniversalApiSecurityEngine = M2UniversalApiSecurityEngine.getInstance();
