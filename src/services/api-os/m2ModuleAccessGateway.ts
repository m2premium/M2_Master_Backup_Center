// src/services/api-os/m2ModuleAccessGateway.ts
/**
 * M2 API-OS COMPONENT 5: MODULE ACCESS GATEWAY
 * 
 * Sits directly behind api.m2master.com and the M2 Unified Backend & Gateway.
 * Provides the authoritative, capability-driven interface for all M2 Modules.
 * 
 * MODULE ISOLATION RULE:
 * Modules only call capabilities by canonical name.
 * They never reference provider URLs, credentials, or provider-specific formats.
 */

import {
  M2StandardCapabilityKey,
  M2CapabilityRequest,
  M2CapabilityResponse,
} from '../../types/m2ApiOsTypes';
import { m2ApiKernel } from './m2ApiKernel';

export class M2ModuleAccessGateway {
  private static instance: M2ModuleAccessGateway;

  private constructor() {}

  public static getInstance(): M2ModuleAccessGateway {
    if (!M2ModuleAccessGateway.instance) {
      M2ModuleAccessGateway.instance = new M2ModuleAccessGateway();
    }
    return M2ModuleAccessGateway.instance;
  }

  /**
   * Universal Capability Dispatcher for M2 Modules
   */
  public async requestCapability<T = any>(
    capability: M2StandardCapabilityKey,
    action: string,
    parameters: Record<string, any> = {},
    caller: {
      moduleId: string;
      role?: string;
      permissions?: string[];
    },
    options?: M2CapabilityRequest['options']
  ): Promise<M2CapabilityResponse<T>> {
    const request: M2CapabilityRequest = {
      requestId: `REQ-MOD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      capability,
      action,
      parameters,
      callerModuleId: caller.moduleId,
      callerRole: caller.role || 'M2_MODULE',
      callerPermissions: caller.permissions || ['PERM_API_ACCESS'],
      options,
      timestamp: new Date().toISOString(),
    };

    return await m2ApiKernel.dispatch(request);
  }

  // Typed convenience accessors for standard capabilities
  public async getSatellitePosition(satelliteId?: string, callerModuleId: string = 'MOD-M2-SATELLITE') {
    return this.requestCapability('satellite.position', 'getPosition', { satelliteId }, { moduleId: callerModuleId });
  }

  public async getCyberThreats(minSeverity?: string, callerModuleId: string = 'MOD-M2-CYBER') {
    return this.requestCapability('cyber.threats', 'getThreats', { minSeverity }, { moduleId: callerModuleId, permissions: ['PERM_SECURITY_AUDIT', 'PERM_API_ACCESS'] });
  }

  public async getCyberAttacks(timeframe?: string, callerModuleId: string = 'MOD-M2-CYBER') {
    return this.requestCapability('cyber.attacks', 'getAttacks', { timeframe }, { moduleId: callerModuleId, permissions: ['PERM_SECURITY_AUDIT', 'PERM_API_ACCESS'] });
  }

  public async getMalwareIntelligence(hash?: string, callerModuleId: string = 'MOD-M2-SECURITY') {
    return this.requestCapability('malware.intelligence', 'analyzeHash', { hash }, { moduleId: callerModuleId, permissions: ['PERM_SECURITY_AUDIT', 'PERM_API_ACCESS'] });
  }

  public async getMarketData(symbol: string = 'M2COIN', callerModuleId: string = 'MOD-M2-WALLET') {
    return this.requestCapability('market.data', 'getQuote', { symbol }, { moduleId: callerModuleId, permissions: ['PERM_TRADING_VIEW', 'PERM_API_ACCESS'] });
  }

  public async getNewsData(category?: string, callerModuleId: string = 'MOD-M2-INTEL') {
    return this.requestCapability('news.data', 'getArticles', { category }, { moduleId: callerModuleId, permissions: ['PERM_KNOWLEDGE_RESEARCH', 'PERM_API_ACCESS'] });
  }

  public async getWeatherData(latitude?: number, longitude?: number, callerModuleId: string = 'MOD-M2-WEATHER') {
    return this.requestCapability('weather.data', 'getCurrent', { latitude, longitude }, { moduleId: callerModuleId });
  }

  public async requestAiAnalysis(prompt: string, callerModuleId: string = 'MOD-M2-AI-MASTER') {
    return this.requestCapability('ai.analysis', 'analyze', { prompt }, { moduleId: callerModuleId, permissions: ['PERM_AI_GENERATE', 'PERM_API_ACCESS'] });
  }
}

export const m2ModuleAccessGateway = M2ModuleAccessGateway.getInstance();
