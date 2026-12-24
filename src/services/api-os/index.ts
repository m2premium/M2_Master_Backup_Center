// src/services/api-os/index.ts
/**
 * M2 UNIVERSAL API OPERATING SYSTEM (API-OS)
 * Central entry point for all 18 API-OS components.
 */

// Core Contracts & Types
export * from '../../types/m2ApiOsTypes';

// Component 1: API Kernel
export { m2ApiKernel, M2ApiKernel } from './m2ApiKernel';

// Component 2: API Registry
export { m2ApiRegistry, M2ApiRegistry } from './m2ApiRegistry';

// Component 3: Provider Registry
export { m2ProviderRegistry, M2ProviderRegistry } from './m2ProviderRegistry';

// Component 4: Capability Registry
export { m2CapabilityRegistry, M2CapabilityRegistry } from './m2CapabilityRegistry';

// Component 5: Module Access Gateway
export { m2ModuleAccessGateway, M2ModuleAccessGateway } from './m2ModuleAccessGateway';

// Component 7: Provider Adapter Interface
export {
  M2StubSimulationAdapter,
  M2ProviderAdapterFactory,
} from './m2ProviderAdapterInterface';

// Component 8: Authentication / Authorization Hooks
export { m2ApiAuthHooks, M2ApiAuthHooks } from './m2ApiAuthHooks';

// Component 9: Credential Vault Integration Hook
export { m2CredentialVaultHook, M2CredentialVaultHook } from './m2CredentialVaultHook';

// Component 10: Response Normalization Engine
export {
  m2ResponseNormalizationEngine,
  M2ResponseNormalizationEngine,
} from './m2ResponseNormalizationEngine';

// Component 11: API Cache Layer
export { m2ApiCacheLayer, M2ApiCacheLayer } from './m2ApiCacheLayer';

// Component 12: Rate-Limit Coordination Layer
export {
  m2RateLimitCoordinationLayer,
  M2RateLimitCoordinationLayer,
} from './m2RateLimitCoordinationLayer';

// Component 13: API Health Monitor
export { m2ApiHealthMonitor, M2ApiHealthMonitor } from './m2ApiHealthMonitor';

// Component 14: Provider Failover / Fallback Manager
export {
  m2ProviderFailoverManager,
  M2ProviderFailoverManager,
} from './m2ProviderFailoverManager';

// Component 15: API Version Manager
export { m2ApiVersionManager, M2ApiVersionManager } from './m2ApiVersionManager';

// Component 16: API Audit Layer
export { m2ApiAuditLayer, M2ApiAuditLayer } from './m2ApiAuditLayer';

// Component 17: API Lifecycle Manager
export { m2ApiLifecycleManager, M2ApiLifecycleManager } from './m2ApiLifecycleManager';

// Component 18: API Discovery / Verification Framework
export {
  m2ApiDiscoveryVerificationFramework,
  M2ApiDiscoveryVerificationFramework,
} from './m2ApiDiscoveryVerificationFramework';

// Phase 5 Full Verification Suite
export {
  m2ApiOsFullVerificationSuite,
  M2ApiOsFullVerificationSuite,
} from './m2ApiOsFullVerificationSuite';

// Universal API Allocation Registry
export {
  m2ApiAllocationRegistry,
  M2ApiAllocationRegistry,
  INITIAL_AUTHORITATIVE_ALLOCATIONS,
} from './m2ApiAllocationRegistry';
export * from '../../types/m2ApiAllocationTypes';

// Phase 6: Runtime Module Capability Verification & Allocation Guard
export {
  m2ModuleCapabilityVerifier,
  M2ModuleCapabilityVerifier,
} from './m2ModuleCapabilityVerifier';
export {
  m2AllocationGuard,
  M2AllocationGuard,
} from './m2AllocationGuard';
export {
  m2AllocationGuardVerificationSuite,
  M2AllocationGuardVerificationSuite,
} from './m2AllocationGuardVerificationSuite';
export * from '../../types/m2AllocationGuardTypes';

// Phase 8: Universal Multi-Provider Module Integration & Activation
export {
  apiOS,
  m2ApiOsClient,
  M2ApiOsClient,
} from './m2ApiOsClient';
export {
  m2UniversalMultiProviderSelector,
  M2UniversalMultiProviderSelector,
} from './m2UniversalMultiProviderSelector';
export {
  m2UniversalModuleIntegrationEngine,
  M2UniversalModuleIntegrationEngine,
} from './m2UniversalModuleIntegrationEngine';
export * from '../../types/m2UniversalModuleIntegrationTypes';

// Phase 9: Universal Multi-Provider End-to-End System Testing
export {
  m2ApiOsPhase9VerificationEngine,
  M2ApiOsPhase9VerificationEngine,
} from './m2ApiOsPhase9VerificationEngine';
export * from '../../types/m2ApiOsPhase9Types';

// Phase 10: Universal API-OS Operational Hardening & Reliability
export {
  m2ApiOsPhase10HardeningEngine,
  M2ApiOsPhase10HardeningEngine,
} from './m2ApiOsPhase10HardeningEngine';
export * from '../../types/m2ApiOsPhase10Types';

// Phase 11: Universal API-OS Final Architecture Freeze
export {
  m2ApiOsPhase11FreezeEngine,
  M2ApiOsPhase11FreezeEngine,
} from './m2ApiOsPhase11FreezeEngine';
export * from '../../types/m2ApiOsPhase11Types';



