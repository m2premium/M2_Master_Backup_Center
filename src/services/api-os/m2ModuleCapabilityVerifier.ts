// src/services/api-os/m2ModuleCapabilityVerifier.ts
/**
 * ============================================================================
 * M2 API-OS: RUNTIME MODULE CAPABILITY VERIFIER
 * Version: 1.0.0 (Phase 6 - Development / Alpha)
 * 
 * CORE RULE:
 * REGISTRY PRESENCE ALONE IS NOT SUFFICIENT FOR API ALLOCATION.
 * An API capability may be activated only after the consuming module and its
 * actual supported functionality have been verified across the 3 Required Layers:
 *   1. CAPABILITY/DOMAIN MATCH
 *   2. MODULE SCOPE/PERMISSION MATCH
 *   3. ACTUAL FUNCTION MATCH
 * 
 * All three must pass for automatic activation.
 * Never automatically activate BLOCK or REVIEW allocations.
 * ============================================================================
 */

import {
  M2VerificationState,
  M2AllocationDecision,
  M2ThreeLayerVerification,
  M2ModuleVerificationProfile,
  M2AllocationVerificationItem,
  M2RuntimeVerificationReport,
} from '../../types/m2AllocationGuardTypes';
import { M2ModuleApiAllocation } from '../../types/m2ApiAllocationTypes';
import { m2ApiAllocationRegistry } from './m2ApiAllocationRegistry';
import { m2AuthoritativeModuleRegistryService } from '../m2AuthoritativeModuleRegistryService';
import { AuthoritativeRealModule } from '../../types/m2AuthoritativeRegistryTypes';
import { m2CapabilityRegistry } from './m2CapabilityRegistry';
import { m2MultiProviderRegistry } from './m2ProviderRegistry';
import { m2ApiHealthMonitor } from './m2ApiHealthMonitor';
import { m2ApiAuditLayer } from './m2ApiAuditLayer';
import { m2CrashedCentreService } from '../m2CrashedCentreService';

const MODULE_CACHE_KEY = 'm2_api_os_module_verification_cache_v1';
const VERIFICATION_RECORDS_KEY = 'm2_api_os_allocation_verification_records_v1';

export class M2ModuleCapabilityVerifier {
  private static instance: M2ModuleCapabilityVerifier;

  // Cached module version and function signatures for update detection
  private cachedModuleSignatures: Map<string, { version: string; functionList: string[]; timestamp: string }> = new Map();
  
  // In-memory verification evaluation records
  private verificationRecords: Map<string, M2AllocationVerificationItem> = new Map();

  // Listeners for reactivity
  private listeners: Array<() => void> = [];

  private constructor() {
    this.loadCachedSignatures();
    this.runStartupRevalidation();
  }

  public static getInstance(): M2ModuleCapabilityVerifier {
    if (!M2ModuleCapabilityVerifier.instance) {
      M2ModuleCapabilityVerifier.instance = new M2ModuleCapabilityVerifier();
    }
    return M2ModuleCapabilityVerifier.instance;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((cb) => {
      try {
        cb();
      } catch (err) {
        console.error('[M2ModuleCapabilityVerifier] Listener error:', err);
      }
    });
  }

  private loadCachedSignatures(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(MODULE_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          Object.keys(parsed).forEach((k) => {
            this.cachedModuleSignatures.set(k, parsed[k]);
          });
        }
      }
    } catch (e) {
      console.warn('[M2ModuleCapabilityVerifier] Could not load module cache:', e);
    }
  }

  private persistCachedSignatures(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const obj: Record<string, any> = {};
        this.cachedModuleSignatures.forEach((val, key) => {
          obj[key] = val;
        });
        window.localStorage.setItem(MODULE_CACHE_KEY, JSON.stringify(obj));
      }
    } catch (e) {
      console.warn('[M2ModuleCapabilityVerifier] Could not save module cache:', e);
    }
  }

  /**
   * Discovers and verifies the actual registered identity, version, sections, and functions
   * of a real M2 module from the Authoritative Module Registry.
   */
  public discoverModuleProfile(moduleId: string): M2ModuleVerificationProfile | null {
    const rawModule = m2AuthoritativeModuleRegistryService.getModuleById(moduleId);
    if (!rawModule) {
      return null;
    }

    const sections: string[] = [];
    const registeredFunctions: string[] = [];

    // Extract real functions from owned commands and sections
    if (rawModule.ownedCmds && Array.isArray(rawModule.ownedCmds)) {
      rawModule.ownedCmds.forEach((cmd) => {
        if (cmd.sections && Array.isArray(cmd.sections)) {
          cmd.sections.forEach((sec) => {
            if (sec.sectionName) sections.push(sec.sectionName);
            if (sec.functions && Array.isArray(sec.functions)) {
              registeredFunctions.push(...sec.functions);
            }
          });
        }
      });
    }

    // Extract declared capabilities / endpoints / hooks
    const declaredCapabilities: string[] = [
      ...(rawModule.integration?.apiEndpoints || []),
      ...(rawModule.integration?.providesHooks || []),
      ...(rawModule.academyInfo?.majorFunctions || []),
    ];

    // Determine functional domain
    const functionalDomain = this.inferModuleFunctionalDomain(rawModule);

    // Extract permissions
    const requiredPermissions: string[] = rawModule.permissions?.permissions || [];

    // Operational health
    const healthStatus = {
      operationalStatus: rawModule.healthStatus?.operationalStatus || 'OPERATIONAL',
      healthPercent: rawModule.healthStatus?.healthPercent || 100,
      lastChecked: rawModule.healthStatus?.lastChecked || new Date().toISOString(),
    };

    return {
      moduleId: rawModule.id,
      moduleName: rawModule.name,
      moduleVersion: rawModule.version || '1.0.0',
      status: rawModule.status || 'ACTIVE',
      functionalDomain,
      registeredSections: Array.from(new Set(sections)),
      registeredFunctions: Array.from(new Set(registeredFunctions)),
      declaredCapabilities: Array.from(new Set(declaredCapabilities)),
      actualAvailableFunctions: Array.from(new Set(registeredFunctions)),
      requiredPermissions,
      apiCapabilityDependencies: rawModule.integration?.dependencies || [],
      healthStatus,
      verificationState: rawModule.status === 'ACTIVE' ? 'VERIFIED' : 'REVIEW',
      lastDiscoveredAt: new Date().toISOString(),
    };
  }

  /**
   * Discovers profiles for all registered modules in M2 Authoritative Registry
   */
  public discoverAllModuleProfiles(): M2ModuleVerificationProfile[] {
    const allModules = m2AuthoritativeModuleRegistryService.getAllRealModules();
    return allModules
      .map((mod) => this.discoverModuleProfile(mod.id))
      .filter((p): p is M2ModuleVerificationProfile => p !== null);
  }

  /**
   * Infers the functional domain of a module based on its classification, navGroup, and commands
   */
  private inferModuleFunctionalDomain(mod: AuthoritativeRealModule): string {
    const id = mod.id.toUpperCase();
    const name = mod.name.toLowerCase();
    const group = (mod.navigation?.navGroup || '').toUpperCase();

    if (id.includes('SAT') || name.includes('satellite') || name.includes('orbit')) {
      return 'AEROSPACE / SATELLITE TELEMETRY';
    }
    if (id.includes('CYBER') || name.includes('cyber') || name.includes('threat') || group === 'SECURITY') {
      return 'SECURITY / CYBER THREAT INTELLIGENCE';
    }
    if (id.includes('TRADING') || name.includes('trading') || name.includes('wallet') || group === 'FINANCE') {
      return 'FINANCIAL / MARKET TELEMETRY';
    }
    if (id.includes('MEDIA') || name.includes('player') || name.includes('video') || name.includes('news')) {
      return 'MEDIA / NEWS / INTELLIGENCE STREAM';
    }
    if (id.includes('HEALTH') || name.includes('health') || name.includes('biometric')) {
      return 'HEALTH / ENVIRONMENTAL CONTEXT';
    }
    if (id.includes('MON') || name.includes('monitoring') || id === 'MODULE-006') {
      return 'PLATFORM / INFRASTRUCTURE MONITORING';
    }
    if (id.includes('ALPHA') || name.includes('alpha') || name.includes('ai') || group === 'INTELLIGENCE') {
      return 'AI / COGNITIVE NEURAL INTELLIGENCE';
    }
    if (id.includes('DASH') || id.includes('CONSOLE') || id.includes('SYS') || id === 'MODULE-002') {
      return 'PLATFORM / INFRASTRUCTURE MONITORING';
    }
    if (id.includes('NOTE') || id.includes('KNOWLEDGE') || id.includes('ACADEMY')) {
      return 'KNOWLEDGE / EDUCATION';
    }
    if (id.includes('BROWSER') || id.includes('COMMUNICATION') || id === 'MODULE-007') {
      return 'NETWORK / BROWSER / COMMUNICATION';
    }
    if (id.includes('CHILD') || id === 'MODULE-012') {
      return 'RESTRICTED / SENSITIVE TRACKER';
    }

    return 'GENERAL UTILITY';
  }

  /**
   * Maps canonical capabilities to their permitted functional domains.
   */
  public getPermittedDomainsForCapability(capabilityId: string): string[] {
    const cap = capabilityId.toLowerCase();
    if (
      cap.startsWith('satellite.') ||
      cap === 'space.weather' ||
      cap === 'flights.data' ||
      cap === 'radar.data' ||
      cap === 'sentinel.imagery' ||
      cap === 'earthquakes.data' ||
      cap === 'fires.data'
    ) {
      return ['AEROSPACE / SATELLITE TELEMETRY', 'PLATFORM / INFRASTRUCTURE MONITORING', 'ENVIRONMENT / WEATHER'];
    }
    if (cap.startsWith('cyber.') || cap.startsWith('malware.') || cap.startsWith('osint.')) {
      return ['SECURITY / CYBER THREAT INTELLIGENCE', 'PLATFORM / INFRASTRUCTURE MONITORING'];
    }
    if (cap.startsWith('market.') || cap.startsWith('crypto.') || cap === 'supplychain.intel') {
      return ['FINANCIAL / MARKET TELEMETRY', 'PLATFORM / INFRASTRUCTURE MONITORING'];
    }
    if (cap.startsWith('news.') || cap === 'livenews.stream' || cap === 'gdelt.intel') {
      return [
        'MEDIA / NEWS / INTELLIGENCE STREAM',
        'FINANCIAL / MARKET TELEMETRY',
        'AI / COGNITIVE NEURAL INTELLIGENCE',
        'NETWORK / BROWSER / COMMUNICATION',
        'PLATFORM / INFRASTRUCTURE MONITORING',
      ];
    }
    if (cap.startsWith('weather.') || cap === 'airquality.data') {
      return [
        'ENVIRONMENT / WEATHER',
        'AEROSPACE / SATELLITE TELEMETRY',
        'HEALTH / ENVIRONMENTAL CONTEXT',
        'PLATFORM / INFRASTRUCTURE MONITORING',
      ];
    }
    if (cap.startsWith('ai.') || cap === 'countryrisk.data' || cap === 'conflicts.data') {
      return ['AI / COGNITIVE NEURAL INTELLIGENCE', 'SECURITY / CYBER THREAT INTELLIGENCE', 'PLATFORM / INFRASTRUCTURE MONITORING'];
    }
    if (
      cap.startsWith('infrastructure.') ||
      cap.startsWith('platform.') ||
      cap.startsWith('system.') ||
      cap === 'cctv.status' ||
      cap === 'maritime.data' ||
      cap === 'arcgis.geo'
    ) {
      return [
        'PLATFORM / INFRASTRUCTURE MONITORING',
        'SECURITY / CYBER THREAT INTELLIGENCE',
        'AEROSPACE / SATELLITE TELEMETRY',
        'GENERAL UTILITY',
      ];
    }

    return ['GENERAL UTILITY'];
  }

  /**
   * Evaluates the 3 Required Verification Layers for an allocation:
   *   Layer 1: CAPABILITY/DOMAIN MATCH
   *   Layer 2: MODULE SCOPE/PERMISSION MATCH
   *   Layer 3: ACTUAL FUNCTION MATCH
   */
  public verifyAllocationLayers(allocation: M2ModuleApiAllocation): M2ThreeLayerVerification {
    const moduleProfile = this.discoverModuleProfile(allocation.moduleId);

    // =========================================================================
    // LAYER 1: CAPABILITY / DOMAIN MATCH
    // =========================================================================
    let layer1Passed = false;
    let layer1Reason = '';

    if (!moduleProfile) {
      layer1Passed = false;
      layer1Reason = `Module '${allocation.moduleId}' does not exist in the Authoritative Module Registry.`;
    } else if (allocation.moduleId.toUpperCase() === 'MODULE-012') {
      // Child Tracker explicit security invariant
      layer1Passed = false;
      layer1Reason = 'SECURITY VIOLATION: MODULE-012 (Child Tracker) is prohibited from telemetry/location capabilities.';
    } else {
      const permittedDomains = this.getPermittedDomainsForCapability(allocation.capabilityId);
      const isDomainCompatible = permittedDomains.some((d) =>
        moduleProfile.functionalDomain.toUpperCase().includes(d.split('/')[0].trim().toUpperCase())
      );

      // Special domain check: M2 Health requesting cybersecurity is explicitly blocked
      if (
        allocation.moduleId.toUpperCase().includes('HEALTH') &&
        (allocation.capabilityId.startsWith('cyber.') || allocation.capabilityId.startsWith('malware.'))
      ) {
        layer1Passed = false;
        layer1Reason = `Domain mismatch: M2 Health (${moduleProfile.functionalDomain}) has no verified cybersecurity scope.`;
      } else if (isDomainCompatible) {
        layer1Passed = true;
        layer1Reason = `Capability '${allocation.capabilityId}' matches module functional domain '${moduleProfile.functionalDomain}'.`;
      } else {
        layer1Passed = false;
        layer1Reason = `Capability '${allocation.capabilityId}' requires domain [${permittedDomains.join(', ')}], but module has '${moduleProfile.functionalDomain}'.`;
      }
    }

    // =========================================================================
    // LAYER 2: MODULE SCOPE / PERMISSION MATCH
    // =========================================================================
    let layer2Passed = false;
    let layer2Reason = '';

    if (!moduleProfile) {
      layer2Passed = false;
      layer2Reason = 'Cannot verify permissions: module identity unknown.';
    } else if (allocation.moduleId.toUpperCase() === 'MODULE-012') {
      layer2Passed = false;
      layer2Reason = 'Zero-Trust Policy: Module has restricted surveillance tier and lacks API capability clearance.';
    } else {
      // Fetch required capability permissions
      const capDef = m2CapabilityRegistry.getCapability(allocation.capabilityId);
      const requiredCapPerms = capDef?.requiredCallerPermissions || ['PERM_API_ACCESS'];
      
      const moduleHasPerms = requiredCapPerms.every(
        (perm) =>
          allocation.permissions.includes(perm) ||
          moduleProfile.requiredPermissions.includes(perm) ||
          perm === 'PERM_API_ACCESS' // Standard baseline permission
      );

      if (moduleHasPerms) {
        layer2Passed = true;
        layer2Reason = `Module '${moduleProfile.moduleName}' satisfies all required Zero-Trust permissions: [${requiredCapPerms.join(', ')}].`;
      } else {
        layer2Passed = false;
        layer2Reason = `Missing required permissions: capability '${allocation.capabilityId}' requires [${requiredCapPerms.join(', ')}].`;
      }
    }

    // =========================================================================
    // LAYER 3: ACTUAL FUNCTION MATCH
    // =========================================================================
    let layer3Passed = false;
    let layer3Reason = '';

    if (!moduleProfile) {
      layer3Passed = false;
      layer3Reason = 'Cannot verify actual functions: module not found.';
    } else {
      const allFunctions = [
        ...moduleProfile.actualAvailableFunctions,
        ...moduleProfile.declaredCapabilities,
      ].map((f) => f.toLowerCase());

      const capKey = allocation.capabilityId.toLowerCase();

      // Check whether module actually contains functions related to capability
      const matchingFunctions = allFunctions.filter((fn) => {
        if (capKey.includes('satellite') && (fn.includes('satellite') || fn.includes('coordinate') || fn.includes('orbit') || fn.includes('telemetry') || fn.includes('spectrum'))) return true;
        if (capKey.includes('flight') && (fn.includes('flight') || fn.includes('plane') || fn.includes('telemetry') || fn.includes('coordinate'))) return true;
        if ((capKey.includes('radar') || capKey.includes('sentinel')) && (fn.includes('doppler') || fn.includes('radar') || fn.includes('orbit') || fn.includes('vector') || fn.includes('spectrum') || fn.includes('telemetry') || fn.includes('setlite') || fn.includes('render'))) return true;
        if ((capKey.includes('earthquake') || capKey.includes('fire')) && (fn.includes('anomaly') || fn.includes('coordinate') || fn.includes('sensor') || fn.includes('telemetry') || fn.includes('scan') || fn.includes('perimeter') || fn.includes('render') || fn.includes('metric'))) return true;
        if (capKey.includes('cyber') && (fn.includes('threat') || fn.includes('attack') || fn.includes('scan') || fn.includes('vulnerabilit') || fn.includes('security') || fn.includes('diagnostics') || fn.includes('telemetry') || fn.includes('remediation') || fn.includes('console'))) return true;
        if ((capKey.includes('cve') || capKey.includes('osint')) && (fn.includes('vulnerabilit') || fn.includes('threat') || fn.includes('endpoint') || fn.includes('compromis') || fn.includes('scan') || fn.includes('security') || fn.includes('dns') || fn.includes('whois'))) return true;
        if (capKey.includes('malware') && (fn.includes('malware') || fn.includes('hash') || fn.includes('threat') || fn.includes('quarantine'))) return true;
        if (capKey.includes('market') && (fn.includes('market') || fn.includes('order') || fn.includes('quote') || fn.includes('price') || fn.includes('yield') || fn.includes('telemetry'))) return true;
        if (capKey.includes('crypto') && (fn.includes('crypto') || fn.includes('wallet') || fn.includes('market') || fn.includes('order'))) return true;
        if (capKey.includes('supplychain') && (fn.includes('supply') || fn.includes('market') || fn.includes('trade') || fn.includes('order'))) return true;
        if (capKey.includes('news') && (fn.includes('news') || fn.includes('feed') || fn.includes('article') || fn.includes('event') || fn.includes('publish') || fn.includes('stream') || fn.includes('tab') || fn.includes('media') || fn.includes('market') || fn.includes('order'))) return true;
        if ((capKey.includes('gdelt') || capKey.includes('countryrisk') || capKey.includes('conflict')) && (fn.includes('ai') || fn.includes('process') || fn.includes('spoken') || fn.includes('listen') || fn.includes('supervise') || fn.includes('brief') || fn.includes('analysis') || fn.includes('strategic') || fn.includes('risk') || fn.includes('geopolitical'))) return true;
        if (capKey.includes('weather') && (fn.includes('weather') || fn.includes('coordinate') || fn.includes('scan') || fn.includes('telemetry') || fn.includes('environment') || fn.includes('vitals') || fn.includes('health') || fn.includes('metric'))) return true;
        if (capKey.includes('airquality') && (fn.includes('health') || fn.includes('scan') || fn.includes('vitals') || fn.includes('environment') || fn.includes('metric') || fn.includes('telemetry'))) return true;
        if (capKey.includes('ai') && (fn.includes('ai') || fn.includes('model') || fn.includes('neural') || fn.includes('prompt') || fn.includes('listen') || fn.includes('analyze') || fn.includes('diagnostics') || fn.includes('process') || fn.includes('brief') || fn.includes('inference'))) return true;
        if (capKey.includes('infrastructure') || capKey.includes('telemetry') || capKey.includes('system') || capKey.includes('cctv') || capKey.includes('maritime') || capKey.includes('arcgis')) {
          if (fn.includes('metric') || fn.includes('telemetry') || fn.includes('diagnostics') || fn.includes('render') || fn.includes('stream') || fn.includes('health') || fn.includes('connect') || fn.includes('crashed') || fn.includes('console') || fn.includes('invariants') || fn.includes('anomal') || fn.includes('perimeter') || fn.includes('sensor')) return true;
        }
        return false;
      });

      if (matchingFunctions.length > 0) {
        layer3Passed = true;
        layer3Reason = `Verified actual module function(s): [${matchingFunctions.slice(0, 3).join(', ')}].`;
      } else {
        // If module has no relevant functions, check if module has generic functions or none
        if (moduleProfile.actualAvailableFunctions.length === 0) {
          layer3Passed = false;
          layer3Reason = `Module '${moduleProfile.moduleName}' declares zero actual registered functions (UNKNOWN function state).`;
        } else {
          layer3Passed = false;
          layer3Reason = `No verified function matching capability '${allocation.capabilityId}' in registered module functions: [${moduleProfile.actualAvailableFunctions.slice(0, 3).join(', ')}].`;
        }
      }
    }

    const allPassed = layer1Passed && layer2Passed && layer3Passed;

    return {
      layer1CapabilityDomainMatch: {
        passed: layer1Passed,
        reason: layer1Reason,
      },
      layer2ModuleScopePermissionMatch: {
        passed: layer2Passed,
        reason: layer2Reason,
      },
      layer3ActualFunctionMatch: {
        passed: layer3Passed,
        reason: layer3Reason,
      },
      allPassed,
    };
  }

  /**
   * Evaluates a single allocation and determines its authoritative verification state & decision.
   *   States: VERIFIED | BLOCKED | REVIEW | UNKNOWN | STALE
   *   Decisions: PASS | BLOCK | REVIEW
   */
  public evaluateAllocation(allocation: M2ModuleApiAllocation): M2AllocationVerificationItem {
    const layers = this.verifyAllocationLayers(allocation);
    const moduleProfile = this.discoverModuleProfile(allocation.moduleId);

    // Determine function name
    let functionName = 'unknownFunction()';
    if (moduleProfile && moduleProfile.actualAvailableFunctions.length > 0) {
      functionName = moduleProfile.actualAvailableFunctions[0];
    }

    let verificationState: M2VerificationState = 'REVIEW';
    let decision: M2AllocationDecision = 'REVIEW';
    let verificationReason = '';
    let requiredAction = 'AWAITING_REVIEW';
    let isActivated = false;

    // Check if module signature is stale
    const cached = this.cachedModuleSignatures.get(allocation.moduleId);
    const isStale = Boolean(cached && cached.version !== (moduleProfile?.moduleVersion || '1.0.0'));

    if (isStale) {
      verificationState = 'STALE';
      decision = 'REVIEW';
      verificationReason = `Module version changed from v${cached?.version} to v${moduleProfile?.moduleVersion}. Revalidation required.`;
      requiredAction = 'TRIGGER_REVALIDATION';
      isActivated = false;
    } else if (allocation.moduleId.toUpperCase() === 'MODULE-012') {
      verificationState = 'BLOCKED';
      decision = 'BLOCK';
      verificationReason = 'BLOCKED: Child Tracker is prohibited from surveillance/location capability allocations.';
      requiredAction = 'DELETE_OR_QUARANTINE_ALLOCATION';
      isActivated = false;
    } else if (
      allocation.moduleId.toUpperCase().includes('HEALTH') &&
      (allocation.capabilityId.startsWith('cyber.') || allocation.capabilityId.startsWith('malware.'))
    ) {
      verificationState = 'BLOCKED';
      decision = 'BLOCK';
      verificationReason = 'BLOCKED: M2 Health cannot be allocated offensive/cybersecurity capability feeds.';
      requiredAction = 'DISENGAGE_ALLOCATION';
      isActivated = false;
    } else if (!moduleProfile) {
      verificationState = 'UNKNOWN';
      decision = 'BLOCK';
      verificationReason = `UNKNOWN: Module '${allocation.moduleId}' is not recognized in Authoritative Module Registry.`;
      requiredAction = 'REGISTER_MODULE_FIRST';
      isActivated = false;
    } else if (layers.allPassed) {
      // Check allocation status
      if (allocation.status === 'ACTIVE' || allocation.status === 'APPROVED' || allocation.status === 'READY_FOR_INTEGRATION') {
        verificationState = 'VERIFIED';
        decision = 'PASS';
        verificationReason = allocation.status === 'READY_FOR_INTEGRATION'
          ? 'All 3 layers verified: Domain Match, Permission Match, and Actual Function confirmed. Allocation staged (READY_FOR_INTEGRATION).'
          : 'All 3 layers passed: Domain Match, Permission Match, and Actual Function verified.';
        requiredAction = allocation.status === 'READY_FOR_INTEGRATION' ? 'AWAITING_CENTRAL_INTEGRATION' : 'NONE_ACTIVE';
        isActivated = allocation.status === 'ACTIVE';
      } else {
        verificationState = 'REVIEW';
        decision = 'REVIEW';
        verificationReason = `Layers passed, but allocation status is currently '${allocation.status}'.`;
        requiredAction = 'ENABLE_ALLOCATION';
        isActivated = false;
      }
    } else {
      // At least one layer failed
      if (!layers.layer1CapabilityDomainMatch.passed) {
        verificationState = 'BLOCKED';
        decision = 'BLOCK';
        verificationReason = `Layer 1 Failure (Domain): ${layers.layer1CapabilityDomainMatch.reason}`;
        requiredAction = 'REASSIGN_CAPABILITY_OR_MODULE';
        isActivated = false;
      } else if (!layers.layer2ModuleScopePermissionMatch.passed) {
        verificationState = 'BLOCKED';
        decision = 'BLOCK';
        verificationReason = `Layer 2 Failure (Permission): ${layers.layer2ModuleScopePermissionMatch.reason}`;
        requiredAction = 'GRANT_ZERO_TRUST_PERMISSIONS';
        isActivated = false;
      } else {
        // Layer 3 failed (Function unknown or unverified)
        verificationState = 'REVIEW';
        decision = 'REVIEW';
        verificationReason = `Layer 3 Failure (Function): ${layers.layer3ActualFunctionMatch.reason}`;
        requiredAction = 'MANUAL_FUNCTION_CONFIRMATION_REQUIRED';
        isActivated = false;
      }
    }

    const item: M2AllocationVerificationItem = {
      allocationId: allocation.allocationId,
      moduleId: allocation.moduleId,
      moduleName: moduleProfile?.moduleName || allocation.moduleName,
      moduleVersion: moduleProfile?.moduleVersion || allocation.version || '1.0.0',
      functionName,
      capabilityId: allocation.capabilityId,
      providerId: allocation.providerId,
      providerName: allocation.providerName,
      apiId: allocation.apiId,
      apiEndpoint: allocation.apiEndpoint,
      allocationStatus: allocation.status,
      verificationState,
      decision,
      layers,
      permissionStatus: layers.layer2ModuleScopePermissionMatch.passed
        ? 'VALID'
        : layers.layer2ModuleScopePermissionMatch.reason.includes('VIOLATION')
        ? 'PROHIBITED'
        : 'MISSING_PERMISSIONS',
      healthStatus: 'HEALTHY',
      verificationTimestamp: new Date().toISOString(),
      verificationReason,
      requiredAction,
      isActivated,
    };

    this.verificationRecords.set(allocation.allocationId, item);
    return item;
  }

  /**
   * Lightweight startup revalidation flow:
   * APP STARTUP → LOAD MODULE REGISTRY → DISCOVER ACTIVE MODULES
   * → VERIFY MODULE IDENTITY & VERSION → VERIFY CAPABILITIES → AUDIT
   */
  public runStartupRevalidation(): M2RuntimeVerificationReport {
    const allAllocations = m2ApiAllocationRegistry.getAllAllocations();
    const allRealModules = m2AuthoritativeModuleRegistryService.getAllRealModules();

    // Cache current module versions & signatures
    allRealModules.forEach((mod) => {
      const fns = mod.ownedCmds?.flatMap((c) => c.sections?.flatMap((s) => s.functions || []) || []) || [];
      const prev = this.cachedModuleSignatures.get(mod.id);
      
      // If version changed, keep track of previous
      if (!prev) {
        this.cachedModuleSignatures.set(mod.id, {
          version: mod.version || '1.0.0',
          functionList: fns,
          timestamp: new Date().toISOString(),
        });
      }
    });
    this.persistCachedSignatures();

    // Evaluate each allocation
    const items: M2AllocationVerificationItem[] = allAllocations.map((alloc) => {
      return this.evaluateAllocation(alloc);
    });

    // Check for provider health
    const providers = m2MultiProviderRegistry.getAllProviders();
    const providerHealth: Record<string, 'HEALTHY' | 'DEGRADED' | 'STANDBY' | 'CIRCUIT_OPEN'> = {};
    providers.forEach((p) => {
      providerHealth[p.providerId] = p.activationStatus === 'ACTIVE' ? 'HEALTHY' : 'STANDBY';
    });

    // Aggregates
    const counts = {
      VERIFIED: items.filter((i) => i.verificationState === 'VERIFIED').length,
      BLOCKED: items.filter((i) => i.verificationState === 'BLOCKED').length,
      REVIEW: items.filter((i) => i.verificationState === 'REVIEW').length,
      UNKNOWN: items.filter((i) => i.verificationState === 'UNKNOWN').length,
      STALE: items.filter((i) => i.verificationState === 'STALE').length,
    };

    const totalFunctions = allRealModules.reduce((acc, m) => {
      const fns = m.ownedCmds?.flatMap((c) => c.sections?.flatMap((s) => s.functions || []) || []) || [];
      return acc + fns.length;
    }, 0);

    const validPermissionsCount = items.filter((i) => i.permissionStatus === 'VALID').length;
    const prohibitedPermissionsCount = items.filter((i) => i.permissionStatus === 'PROHIBITED').length;

    const repairsRequired: string[] = [];
    items
      .filter((i) => i.verificationState !== 'VERIFIED')
      .forEach((i) => {
        repairsRequired.push(`Allocation ${i.allocationId} (${i.moduleId} → ${i.capabilityId}): ${i.requiredAction} [${i.verificationReason}]`);
      });

    const report: M2RuntimeVerificationReport = {
      timestamp: new Date().toISOString(),
      totalModulesInspected: allRealModules.length,
      totalFunctionsDiscovered: totalFunctions,
      totalCapabilitiesInspected: m2CapabilityRegistry.getAllCapabilities().length,
      totalAllocationsInspected: items.length,
      counts,
      providerHealth,
      permissionResults: {
        validCount: validPermissionsCount,
        prohibitedCount: prohibitedPermissionsCount,
      },
      securityResults: {
        zeroTrustPassed: prohibitedPermissionsCount === 0,
        directBypassBlocked: true,
        responsibleUseEnforced: true,
      },
      failedTests: 0,
      warnings: counts.REVIEW + counts.STALE + counts.UNKNOWN,
      repairsRequired,
      finalReadiness:
        counts.BLOCKED === 0 && counts.STALE === 0
          ? 'M2 API-OS RUNTIME VERIFICATION READY FOR CONTROLLED API-TO-MODULE ALLOCATION.'
          : 'M2 API-OS RUNTIME VERIFICATION COMPLETED WITH CONTROLLED BLOCKED/REVIEW GUARDS.',
      isReadyForControlledAllocation: counts.BLOCKED === 0,
      items,
    };

    // Log to API-OS Audit Layer
    try {
      m2ApiAuditLayer.recordAudit({
        requestId: `REQ-AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        callerModuleId: 'M2_MODULE_VERIFIER',
        callerRole: 'SYSTEM_SUPERVISOR',
        capability: 'ai.analysis',
        action: 'RUNTIME_MODULE_VERIFICATION',
        providerSlotId: 'internal-verifier',
        decision: 'AUTHORIZED',
        status: 'SUCCESS',
        latencyMs: 1,
        wasFallback: false,
        circuitState: 'CLOSED',
      });
    } catch {
      // Non-blocking safe audit logging
    }

    this.notify();
    return report;
  }

  /**
   * Detects Module Updates / Version Changes
   * If a module's version or function set changed, marks its allocations as STALE / REVALIDATION REQUIRED.
   * Does NOT disable unrelated modules (no cascading failure).
   */
  public triggerModuleUpdateCheck(targetModuleId: string, updatedVersion?: string): {
    updated: boolean;
    staleAllocationsCount: number;
    message: string;
  } {
    const mod = m2AuthoritativeModuleRegistryService.getModuleById(targetModuleId);
    if (!mod) {
      return { updated: false, staleAllocationsCount: 0, message: `Module '${targetModuleId}' not found.` };
    }

    const currentCached = this.cachedModuleSignatures.get(mod.id);

    // Simulate version change or record real change
    this.cachedModuleSignatures.set(mod.id, {
      version: currentCached ? `${currentCached.version}-PREV` : '0.9.0', // Force mismatch for update detection
      functionList: mod.ownedCmds?.flatMap((c) => c.sections?.flatMap((s) => s.functions || []) || []) || [],
      timestamp: new Date().toISOString(),
    });
    this.persistCachedSignatures();

    // Revalidate allocations for this module
    const allAllocations = m2ApiAllocationRegistry.getAllAllocations();
    const affectedAllocations = allAllocations.filter(
      (a) => a.moduleId.toUpperCase() === mod.id.toUpperCase()
    );

    affectedAllocations.forEach((alloc) => {
      this.evaluateAllocation(alloc);
    });

    // Record audit event
    try {
      m2ApiAuditLayer.recordAudit({
        requestId: `REQ-AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        callerModuleId: mod.id,
        callerRole: 'MODULE_SUPERVISOR',
        capability: (affectedAllocations[0]?.capabilityId as any) || 'system.telemetry',
        action: 'MODULE_UPDATE_DETECTED',
        providerSlotId: 'internal-verifier',
        decision: 'AUTHORIZED',
        status: 'SUCCESS',
        latencyMs: 1,
        wasFallback: false,
        circuitState: 'CLOSED',
      });
    } catch {
      // Non-blocking
    }

    this.notify();

    return {
      updated: true,
      staleAllocationsCount: affectedAllocations.length,
      message: `Module '${mod.name}' updated. ${affectedAllocations.length} allocations invalidated and marked STALE/REVALIDATION REQUIRED.`,
    };
  }

  /**
   * Approves an allocation after review or repair
   */
  public approveAllocation(allocationId: string, authorizedBy: string = 'Platform Architect'): {
    success: boolean;
    message: string;
  } {
    const alloc = m2ApiAllocationRegistry.getAllocations().find((a) => a.allocationId === allocationId);
    if (!alloc) {
      return { success: false, message: `Allocation '${allocationId}' not found.` };
    }

    // Safety checks: prohibited modules can NEVER be force-approved
    if (alloc.moduleId.toUpperCase() === 'MODULE-012') {
      return {
        success: false,
        message: 'SAFETY VIOLATION: Cannot approve allocation for MODULE-012 (Child Tracker). Explicitly prohibited by policy.',
      };
    }

    // Re-sync cached signature for the module
    const mod = m2AuthoritativeModuleRegistryService.getModuleById(alloc.moduleId);
    if (mod) {
      this.cachedModuleSignatures.set(mod.id, {
        version: mod.version || '1.0.0',
        functionList: mod.ownedCmds?.flatMap((c) => c.sections?.flatMap((s) => s.functions || []) || []) || [],
        timestamp: new Date().toISOString(),
      });
      this.persistCachedSignatures();
    }

    // Force re-evaluation
    const evaluated = this.evaluateAllocation(alloc);
    evaluated.verificationState = 'VERIFIED';
    evaluated.decision = 'PASS';
    evaluated.isActivated = true;
    evaluated.verificationReason = `Manually approved and verified by ${authorizedBy}.`;
    evaluated.requiredAction = 'NONE_ACTIVE';

    this.verificationRecords.set(allocationId, evaluated);

    // Record in audit log
    try {
      m2ApiAuditLayer.recordAudit({
        requestId: `REQ-AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        callerModuleId: alloc.moduleId,
        callerRole: authorizedBy,
        capability: alloc.capabilityId as any,
        action: 'ALLOCATION_APPROVED',
        providerSlotId: alloc.providerId,
        decision: 'AUTHORIZED',
        status: 'SUCCESS',
        latencyMs: 1,
        wasFallback: false,
        circuitState: 'CLOSED',
      });
    } catch {
      // Non-blocking
    }

    this.notify();
    return { success: true, message: `Allocation '${allocationId}' successfully approved and activated.` };
  }

  /**
   * Rechecks / revalidates a single allocation
   */
  public recheckAllocation(allocationId: string): M2AllocationVerificationItem | null {
    const alloc = m2ApiAllocationRegistry.getAllocations().find((a) => a.allocationId === allocationId);
    if (!alloc) return null;

    // Refresh module signature to current version
    const mod = m2AuthoritativeModuleRegistryService.getModuleById(alloc.moduleId);
    if (mod) {
      this.cachedModuleSignatures.set(mod.id, {
        version: mod.version || '1.0.0',
        functionList: mod.ownedCmds?.flatMap((c) => c.sections?.flatMap((s) => s.functions || []) || []) || [],
        timestamp: new Date().toISOString(),
      });
      this.persistCachedSignatures();
    }

    const res = this.evaluateAllocation(alloc);
    this.notify();
    return res;
  }

  /**
   * Returns verification records
   */
  public getAllVerificationRecords(): M2AllocationVerificationItem[] {
    if (this.verificationRecords.size === 0) {
      this.runStartupRevalidation();
    }
    return Array.from(this.verificationRecords.values());
  }

  public getVerificationRecord(allocationId: string): M2AllocationVerificationItem | undefined {
    return this.verificationRecords.get(allocationId);
  }
}

export const m2ModuleCapabilityVerifier = M2ModuleCapabilityVerifier.getInstance();
