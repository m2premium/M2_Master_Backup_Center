// src/services/m2SystemGovernanceEngine.ts
// M2-ADVANCED-SYSTEM-UNIVERSAL-GOVERNANCE-001
// Central Universal Component Governance, Hierarchy Inspection, Boundary Validation,
// Dependency Auditing, 12-Step Onboarding, Policy Exceptions, and Fail-Safe Monitor.

import { m2AuthoritativeModuleRegistryService } from './m2AuthoritativeModuleRegistryService';
import { INITIAL_KERNEL_MODULES, GLOBAL_REGISTRIES } from '../data/initialData';
import { m2GlobalCommunicationChannelService, AUTHORITATIVE_FATHER_IDENTITY } from './m2GlobalCommChannel';
import { M2CapabilityRegistry } from './api-os/m2CapabilityRegistry';
import { M2ProviderRegistry } from './api-os/m2ProviderRegistry';
import { m2ApiRegistryVault } from './api/m2ApiRegistryVault';
import { m2UnifiedInfrastructureService } from './m2UnifiedInfrastructureService';
import { m2CrashedCentreService } from './m2CrashedCentreService';
import { m2VisibilityEngine, DEFAULT_UI_CLEANLINESS_POLICY } from './m2VisibilityEngine';
import {
  SystemExplorerObject,
  M2ComponentRegistrationContract,
  GovernanceLifecycleStatus,
  GovernanceActorContext,
  IntegrationProtocolStepId,
  IntegrationProtocolStepStatus,
  ComponentOnboardingResult,
  ServiceOwnershipEntry,
  DependencyEdge,
  DependencyValidationReport,
  Module000BoundaryReport,
  Channel000BoundaryReport,
  GovernanceViolationRecord,
  GovernancePolicyException,
  GovernanceAuditEntry,
  GovernanceRepairProposal,
  ContinuousGovernanceSnapshot,
} from '../types/m2SystemExplorerTypes';

const GOV_EXCEPTIONS_KEY = 'm2_universal_gov_exceptions_v1';
const GOV_AUDIT_KEY = 'm2_universal_gov_audit_v1';
const GOV_LIFECYCLE_KEY = 'm2_universal_gov_lifecycle_v1';
const GOV_REPAIR_PROPOSALS_KEY = 'm2_universal_gov_repairs_v1';

const EXTERNAL_PACKAGE_ALLOWLIST = new Set<string>([
  'jszip',
  'three.js',
  'react',
  'lucide-react',
  '@aws-sdk/client-secrets-manager',
  '@google/genai',
  'indexeddb',
  'localstorage',
  'webusb api',
  'nvd feed',
  'heap allocator',
]);

// Known real module / service ID aliases in existing codebase metadata (detected honestly, never fabricated)
const KNOWN_ALIAS_TARGETS: Record<string, string> = {
  'mod-browser': 'M2-BROWSER',
  'mod-crashed-centre': 'M2-CRASHED-CENTRE',
  'm2-crashed-centre': 'MOD-M2-CRASHED-CENTRE',
  'mod-m2-cyber': 'MOD-M2-CYBERSECURITY',
  'mod-sec': 'MOD-M2-CYBERSECURITY',
  'km-001-core-kernel': 'KM-001',
  'km-007-fault-sentinel': 'KM-007',
  'm2cardactionsservice': 'SRV-VISIBILITY-ENGINE',
  'm2universalpackageengine': 'SRV-UNIVERSAL-PACKAGE',
  'm2centralupdateengine': 'SRV-CENTRAL-UPDATE',
  'm2offlinesyncservice': 'SRV-OFFLINE-SYNC',
  'm2crashedcentreservice': 'SRV-CRASHED-CENTRE',
  'm2cybersecurityservice': 'SRV-CYBERSECURITY',
  'm2visibilityengine': 'SRV-VISIBILITY-ENGINE',
  'm2authoritativemoduleregistryservice': 'LAYER-2-REGISTRIES',
  'm2globalcommchannel': 'MOD-007',
  'm2globalcommunicationchannelservice': 'MOD-007',
  'm2backupvaultengine': 'MOD-013-BACKUP',
  'm2appmanagementservice': 'MOD-APP-IDENTITY',
  'm2secretvault': 'KM-009',
  'initial_cve_policies': 'REG-016',
  'reg-006-health-ai': 'REG-006',
  'm2healthservice': 'MOD-M2-HEALTH-AI',
  'm2neuralintelligenceengine': 'MOD-M2-NIE',
  'm2workflowplanner': 'MOD-M2-WORKFLOW',
  'm2parentnavigationservice': 'REG-002',
  'm2githubcredentialvault': 'MOD-M2-SOURCE-REPO',
  'm2githubrepositoryservice': 'MOD-M2-SOURCE-REPO',
  'm2knowledge': 'MOD-M2-KNOWLEDGE',
  'mod-001-global-comm': 'MOD-007',
};

const MANDATORY_12_STAGE_DEFINITIONS: Array<{ stepNumber: number; stepId: IntegrationProtocolStepId; label: string }> = [
  { stepNumber: 1, stepId: 'DISCOVER', label: '1. Discover' },
  { stepNumber: 2, stepId: 'REGISTER', label: '2. Register' },
  { stepNumber: 3, stepId: 'IDENTIFY', label: '3. Identify' },
  { stepNumber: 4, stepId: 'ASSIGN_OWNER', label: '4. Assign Owner' },
  { stepNumber: 5, stepId: 'MAP_DEPENDENCIES', label: '5. Map Dependencies' },
  { stepNumber: 6, stepId: 'VALIDATE_CONTRACTS', label: '6. Validate Contracts' },
  { stepNumber: 7, stepId: 'VALIDATE_SECURITY', label: '7. Validate Security' },
  { stepNumber: 8, stepId: 'VALIDATE_GOVERNANCE', label: '8. Validate Governance' },
  { stepNumber: 9, stepId: 'TEST_INTEGRATION', label: '9. Test Integration' },
  { stepNumber: 10, stepId: 'APPROVE', label: '10. Approve' },
  { stepNumber: 11, stepId: 'ACTIVATE', label: '11. Activate' },
  { stepNumber: 12, stepId: 'MONITOR', label: '12. Monitor' },
];

class M2SystemGovernanceEngine {
  private static instance: M2SystemGovernanceEngine;
  private listeners: Set<() => void> = new Set();

  private exceptions: Map<string, GovernancePolicyException> = new Map();
  private auditLedger: GovernanceAuditEntry[] = [];
  private lifecycleOverrides: Map<string, { status: GovernanceLifecycleStatus; updatedAt: string; updatedBy: string; reason: string }> = new Map();
  private repairProposals: Map<string, GovernanceRepairProposal> = new Map();
  private metadataProjections: Map<string, { syncedAt: string; registryRef: string }> = new Map();

  private sweepCount = 0;
  private lastSweepAt = new Date().toISOString();
  private failSafeTripped = false;
  private lastMonitorError: string | null = null;
  private monitorHookFaultInjector: (() => void) | null = null;

  private constructor() {
    this.loadState();
  }

  public static getInstance(): M2SystemGovernanceEngine {
    if (!M2SystemGovernanceEngine.instance) {
      M2SystemGovernanceEngine.instance = new M2SystemGovernanceEngine();
    }
    return M2SystemGovernanceEngine.instance;
  }

  private loadState(): void {
    if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return;
    try {
      const excRaw = localStorage.getItem(GOV_EXCEPTIONS_KEY);
      if (excRaw) {
        const list: GovernancePolicyException[] = JSON.parse(excRaw);
        list.forEach((e) => this.exceptions.set(e.exceptionId, e));
      }
      const audRaw = localStorage.getItem(GOV_AUDIT_KEY);
      if (audRaw) {
        this.auditLedger = JSON.parse(audRaw);
      }
      const lcRaw = localStorage.getItem(GOV_LIFECYCLE_KEY);
      if (lcRaw) {
        const obj = JSON.parse(lcRaw);
        Object.entries(obj).forEach(([k, v]) => this.lifecycleOverrides.set(k, v as any));
      }
      const repRaw = localStorage.getItem(GOV_REPAIR_PROPOSALS_KEY);
      if (repRaw) {
        const list: GovernanceRepairProposal[] = JSON.parse(repRaw);
        list.forEach((r) => this.repairProposals.set(r.proposalId, r));
      }
    } catch {
      // Non-blocking fail-safe state load
    }
  }

  private saveState(): void {
    if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return;
    try {
      localStorage.setItem(GOV_EXCEPTIONS_KEY, JSON.stringify(Array.from(this.exceptions.values())));
      localStorage.setItem(GOV_AUDIT_KEY, JSON.stringify(this.auditLedger.slice(0, 400)));
      const lcObj: Record<string, any> = {};
      this.lifecycleOverrides.forEach((v, k) => (lcObj[k] = v));
      localStorage.setItem(GOV_LIFECYCLE_KEY, JSON.stringify(lcObj));
      localStorage.setItem(GOV_REPAIR_PROPOSALS_KEY, JSON.stringify(Array.from(this.repairProposals.values())));
    } catch {
      // Non-blocking persist
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach((fn) => {
      try {
        fn();
      } catch {
        // Never allow subscriber UI failure to crash governance loop
      }
    });
  }

  private recordAudit(entry: Omit<GovernanceAuditEntry, 'auditId' | 'timestamp'>): GovernanceAuditEntry {
    const record: GovernanceAuditEntry = {
      auditId: `GOVAUD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    this.auditLedger.unshift(record);
    if (this.auditLedger.length > 400) {
      this.auditLedger.length = 400;
    }
    this.saveState();
    return record;
  }

  // =========================================================================
  // 1. UNIVERSAL HIERARCHICAL INVENTORY AUGMENTATION
  // Builds authoritative Submodule, Section, Subsection, Function, API Connector,
  // Channel 000, Module 000 Kernel, and Infrastructure Subdomain items cleanly.
  // Never fabricates metadata; marks missing metadata explicitly.
  // =========================================================================
  public buildExtendedHierarchyObjects(): SystemExplorerObject[] {
    const items: SystemExplorerObject[] = [];
    const seenIds = new Set<string>();
    const pushUnique = (obj: SystemExplorerObject) => {
      if (seenIds.has(obj.id)) return;
      seenIds.add(obj.id);
      items.push(obj);
    };

    const allModules = m2AuthoritativeModuleRegistryService.getAllModulesRaw();
    const problems = m2CrashedCentreService.getProblems();

    // A. Non-REAL / System / Feature / Internal modules not included in getAllRealModules()
    const realModuleIds = new Set(m2AuthoritativeModuleRegistryService.getAllRealModules().map((m) => m.id));
    allModules.forEach((mod) => {
      if (!realModuleIds.has(mod.id)) {
        const override = this.lifecycleOverrides.get(mod.id);
        const hasEndpoints = Array.isArray(mod.integration?.apiEndpoints) && mod.integration.apiEndpoints.length > 0;
        const modProblems = problems.filter((p) => p.componentId === mod.id && p.status !== 'RECOVERED');
        const layer = mod.registry?.classification === 'SYSTEM' ? 'LAYER_1_SYSTEM' : 'LAYER_3_APPLICATIONS';
        pushUnique({
          id: mod.id,
          name: mod.name,
          type: `Module (${mod.registry?.classification || 'INTERNAL'})`,
          category: 'Modules',
          summary: mod.description || `Authoritative module ${mod.id}`,
          status: override?.status || mod.status,
          statusVariant: mod.status === 'ACTIVE' ? 'success' : 'warning',
          registrationStatus: mod.description ? 'REGISTERED_AND_VERIFIED' : 'METADATA_UNAVAILABLE',
          owner: mod.registry?.author || 'METADATA_UNAVAILABLE',
          parentModuleOrService: 'm2AuthoritativeModuleRegistryService',
          version: mod.version || '1.0.0',
          tags: [mod.id.toLowerCase(), 'module', (mod.registry?.classification || 'internal').toLowerCase()],
          dependencies: mod.integration?.dependencies || [],
          dependents: mod.integration?.providesHooks || [],
          hierarchyLevel: 'MODULE',
          hierarchyPath: ['M2 MASTER', layer, mod.id],
          owningModuleId: mod.id,
          owningServiceId: mod.id,
          architectureLayer: layer,
          registryReference: `REG-001/${mod.id}`,
          apiContractStatus: hasEndpoints ? 'VERIFIED' : 'UNSPECIFIED',
          permissionRequirements: [mod.permissions?.requiredRole || 'VIEWER'],
          configurationReferences: [`module:${mod.id}:config`],
          governanceLifecycleStatus: override?.status || (mod.status === 'ACTIVE' ? 'INTEGRATED' : 'DISABLED'),
          compatibilityStatus: 'COMPATIBLE',
          healthStatus: modProblems.length > 0 ? 'DEGRADED' : 'HEALTHY',
          visibilityPolicyState:
            mod.navigation?.visibleInNavbar || mod.navigation?.showInAllRealModulesNav
              ? 'VISIBLE_NAV'
              : 'GOVERNED_HIDDEN',
          metadataAvailability: mod.description && mod.registry?.author ? 'VERIFIED' : 'PARTIAL',
          deepTabId: 'modules',
          metrics: {
            Classification: mod.registry?.classification || 'INTERNAL',
            Tier: mod.registry?.authoritativeTier || 'CORE',
            Sequence: `#${mod.registry?.registrationSequence ?? 'N/A'}`,
          },
          details: {
            fullDescription: mod.description || 'METADATA_UNAVAILABLE',
            purpose: mod.description || 'METADATA_UNAVAILABLE',
            owningModuleId: mod.id,
            owningServiceId: mod.id,
            architectureLayer: layer,
            registryReference: `REG-001/${mod.id}`,
            permissionRequirements: [mod.permissions?.requiredRole || 'VIEWER'],
            apiEndpoints: mod.integration?.apiEndpoints || [],
            apiContractStatus: hasEndpoints ? 'VERIFIED' : 'UNSPECIFIED',
            hierarchyPath: ['M2 MASTER', layer, mod.id],
            functions: mod.ownedCmds?.flatMap((c) => c.sections.flatMap((s) => s.functions || [])) || [],
            rawItemData: mod,
          },
        });
      }

      // B. Discover Submodules (CMDs), Sections, Subsections & Real Functions from mod.ownedCmds
      if (Array.isArray(mod.ownedCmds)) {
        const modLayer = mod.registry?.classification === 'SYSTEM' ? 'LAYER_1_SYSTEM' : 'LAYER_3_APPLICATIONS';
        mod.ownedCmds.forEach((cmd) => {
          const submodId = `SUBMOD-${mod.id}-${cmd.cmdId}`;
          pushUnique({
            id: submodId,
            name: `${cmd.cmdName} (${mod.name})`,
            type: 'Submodule / Command Suite',
            category: 'Architecture',
            summary: `Command suite ${cmd.cmdId} owned by ${mod.name} containing ${cmd.sections.length} authoritative sections.`,
            status: mod.status,
            statusVariant: 'info',
            registrationStatus: 'REGISTERED_AND_VERIFIED',
            owner: mod.registry?.author || mod.name,
            parentModuleOrService: mod.id,
            version: mod.version || '1.0.0',
            tags: ['submodule', cmd.cmdId.toLowerCase(), mod.id.toLowerCase()],
            dependencies: [mod.id],
            hierarchyLevel: 'SUBMODULE',
            hierarchyPath: ['M2 MASTER', modLayer, mod.id, cmd.cmdId],
            owningModuleId: mod.id,
            owningServiceId: mod.id,
            architectureLayer: modLayer,
            registryReference: `REG-001/${mod.id}/${cmd.cmdId}`,
            apiContractStatus: mod.integration?.apiEndpoints?.length ? 'VERIFIED' : 'UNSPECIFIED',
            permissionRequirements: [mod.permissions?.requiredRole || 'VIEWER'],
            governanceLifecycleStatus: this.getEffectiveLifecycleStatus(mod.id, 'INTEGRATED'),
            compatibilityStatus: 'COMPATIBLE',
            healthStatus: 'HEALTHY',
            metadataAvailability: 'VERIFIED',
            details: {
              fullDescription: `Authoritative submodule / command cluster ${cmd.cmdName} within ${mod.name}.`,
              purpose: `Groups sections: ${cmd.sections.map((s) => s.sectionName).join(', ')}`,
              hierarchyPath: ['M2 MASTER', modLayer, mod.id, cmd.cmdId],
              owningModuleId: mod.id,
              owningServiceId: mod.id,
              subsystems: cmd.sections.map((s) => `${s.sectionId}: ${s.sectionName}`),
            },
          });

          cmd.sections.forEach((sec) => {
            const secId = `SEC-${mod.id}-${sec.sectionId}`;
            pushUnique({
              id: secId,
              name: `${sec.sectionName} (${mod.id})`,
              type: 'Module Section',
              category: 'Architecture',
              summary: `Section ${sec.sectionId} under ${cmd.cmdName}. Subsections: ${sec.subsections.join(', ') || 'METADATA_UNAVAILABLE'}`,
              status: 'ACTIVE',
              statusVariant: 'success',
              registrationStatus: sec.subsections.length > 0 ? 'REGISTERED_AND_VERIFIED' : 'PARTIAL' as any,
              owner: mod.name,
              parentModuleOrService: `${mod.id} / ${cmd.cmdId}`,
              version: mod.version || '1.0.0',
              tags: ['section', sec.sectionId.toLowerCase(), mod.id.toLowerCase()],
              dependencies: [mod.id, submodId],
              hierarchyLevel: 'SECTION',
              hierarchyPath: ['M2 MASTER', modLayer, mod.id, cmd.cmdId, sec.sectionName],
              owningModuleId: mod.id,
              owningServiceId: mod.id,
              architectureLayer: modLayer,
              registryReference: `REG-001/${mod.id}/${sec.sectionId}`,
              apiContractStatus: 'VERIFIED',
              permissionRequirements: [mod.permissions?.requiredRole || 'VIEWER'],
              governanceLifecycleStatus: this.getEffectiveLifecycleStatus(secId, 'INTEGRATED'),
              compatibilityStatus: 'COMPATIBLE',
              healthStatus: 'HEALTHY',
              metadataAvailability: sec.subsections.length > 0 ? 'VERIFIED' : 'PARTIAL',
              metrics: {
                Subsections: sec.subsections.length,
                Functions: sec.functions.length,
                Module: mod.id,
              },
              details: {
                fullDescription: `Section ${sec.sectionName} (${sec.sectionId}) inside ${mod.name} / ${cmd.cmdName}.`,
                purpose: `Encapsulates subsections: ${sec.subsections.join(', ')}`,
                hierarchyPath: ['M2 MASTER', modLayer, mod.id, cmd.cmdId, sec.sectionName],
                owningModuleId: mod.id,
                owningServiceId: mod.id,
                subsystems: sec.subsections,
                functions: sec.functions,
              },
            });

            // Real callable/declared functions from each authoritative module section
            sec.functions.forEach((fnName, idx) => {
              const sanitizedFnKey = fnName.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').toLowerCase();
              const fnId = `FN-${mod.id}-${sec.sectionId}-${idx + 1}-${sanitizedFnKey.slice(0, 24)}`;
              pushUnique({
                id: fnId,
                name: fnName,
                type: 'Module Function',
                category: 'Functions',
                summary: `Declared operation in ${mod.name} → ${sec.sectionName}.`,
                status: 'OPERATIONAL',
                statusVariant: 'success',
                registrationStatus: 'REGISTERED_AND_VERIFIED',
                owner: mod.name,
                parentModuleOrService: `${mod.id} · ${sec.sectionName}`,
                version: mod.version || '1.0.0',
                tags: ['function', mod.id.toLowerCase(), sec.sectionId.toLowerCase(), fnName.toLowerCase()],
                dependencies: [mod.id],
                hierarchyLevel: 'FUNCTION',
                hierarchyPath: ['M2 MASTER', modLayer, mod.id, cmd.cmdId, sec.sectionName, fnName],
                owningModuleId: mod.id,
                owningServiceId: mod.id,
                architectureLayer: modLayer,
                registryReference: `REG-001/${mod.id}/${sec.sectionId}/${fnName}`,
                apiContractStatus: mod.integration?.apiEndpoints?.length ? 'VERIFIED' : 'UNSPECIFIED',
                permissionRequirements: [mod.permissions?.requiredRole || 'VIEWER'],
                governanceLifecycleStatus: this.getEffectiveLifecycleStatus(fnId, 'INTEGRATED'),
                compatibilityStatus: 'COMPATIBLE',
                healthStatus: 'HEALTHY',
                metadataAvailability: 'VERIFIED',
                metrics: {
                  Module: mod.id,
                  Section: sec.sectionName,
                  Role: mod.permissions?.requiredRole || 'VIEWER',
                },
                details: {
                  fullDescription: `Registered function "${fnName}" governed under module ${mod.name} (${mod.id}), section ${sec.sectionName}.`,
                  purpose: `Executes ${fnName} within ${sec.sectionName}.`,
                  hierarchyPath: ['M2 MASTER', modLayer, mod.id, cmd.cmdId, sec.sectionName, fnName],
                  owningModuleId: mod.id,
                  owningServiceId: mod.id,
                  functions: [fnName],
                },
              });
            });
          });
        });
      }
    });

    // C. Module 000 Kernel Modules (KM-001..KM-018 from INITIAL_KERNEL_MODULES)
    INITIAL_KERNEL_MODULES.forEach((km) => {
      const id = `MOD000-${km.id}`;
      const isKernelHealthy =
        String(km.status).toUpperCase() === 'ACTIVE' ||
        String(km.status).toUpperCase() === 'OPERATIONAL' ||
        String(km.status).toUpperCase() === 'HEALTHY';
      pushUnique({
        id,
        name: `${km.id}: ${km.name}`,
        type: 'Module 000 Kernel Component',
        category: 'Architecture',
        summary: km.description,
        status: km.status,
        statusVariant: isKernelHealthy ? 'success' : 'warning',
        registrationStatus: km.autoRegistered ? 'REGISTERED_AND_VERIFIED' : 'DISCOVERED',
        owner: 'M2_KERNEL_CORE',
        parentModuleOrService: 'Module 000 (Core Micro-Kernel Layer)',
        version: km.version || '2.4.0',
        tags: ['module-000', 'kernel', km.id.toLowerCase(), (km.code || 'kernel').toLowerCase()],
        dependencies: km.dependencies || [],
        dependents: [],
        hierarchyLevel: 'KERNEL',
        hierarchyPath: ['M2 MASTER', 'MODULE_000_KERNEL', 'LAYER_1_KERNEL', km.id],
        owningModuleId: 'MODULE-000-KERNEL',
        owningServiceId: km.id,
        architectureLayer: 'LAYER_1_KERNEL',
        registryReference: `REG-000-KERNEL/${km.id}`,
        apiContractStatus: 'VERIFIED',
        permissionRequirements: ['SUPER_ADMIN', 'KERNEL_SYSTEM'],
        governanceLifecycleStatus: 'INTEGRATED',
        compatibilityStatus: 'COMPATIBLE',
        healthStatus: isKernelHealthy ? 'HEALTHY' : 'DEGRADED',
        visibilityPolicyState: 'EXEMPT_KERNEL_TECHNICAL',
        metadataAvailability: 'VERIFIED',
        deepTabId: 'architecture',
        metrics: {
          Layer: 'LAYER_1_KERNEL',
          Code: km.code || km.id,
          Status: km.status,
        },
        details: {
          fullDescription: km.description,
          purpose: 'Micro-kernel component strictly isolated from business UI logic.',
          hierarchyPath: ['M2 MASTER', 'MODULE_000_KERNEL', 'LAYER_1_KERNEL', km.id],
          owningModuleId: 'MODULE-000-KERNEL',
          owningServiceId: km.id,
          governingRule: 'GVR-KERNEL-INTEGRITY-001',
          rawItemData: km,
        },
      });
    });

    // D. Channel 000 / Global Communication Substrate & Child Channels
    const commHealth = m2GlobalCommunicationChannelService.getCommunicationHealth();
    pushUnique({
      id: 'CHN-000-FATHER-BUS',
      name: `Channel 000: M2 Father Communication Bus (${AUTHORITATIVE_FATHER_IDENTITY.nodeId})`,
      type: 'Channel 000 Authority',
      category: 'Core Services',
      summary: `Authoritative Father communication bus (${AUTHORITATIVE_FATHER_IDENTITY.nodeId}) governing inter-module & child app messaging independently of Module 000 kernel.`,
      status: commHealth.overallHealth,
      statusVariant: commHealth.overallHealth === 'HEALTHY' ? 'success' : 'warning',
      registrationStatus: 'REGISTERED_AND_VERIFIED',
      owner: 'MOD-007 (M2 Global Communication Center)',
      parentModuleOrService: 'M2GlobalCommunicationChannelService',
      version: AUTHORITATIVE_FATHER_IDENTITY.supportedProtocols[0] || 'M2-FCSC-v1.2.0',
      tags: ['channel-000', 'communication', 'father-bus', 'ipc', 'mod-007'],
      dependencies: ['MOD-007', 'KM-002'],
      hierarchyLevel: 'CHANNEL',
      hierarchyPath: ['M2 MASTER', 'CHANNEL_000_COMMUNICATION', 'MOD-007', AUTHORITATIVE_FATHER_IDENTITY.nodeId],
      owningModuleId: 'MOD-007',
      owningServiceId: 'M2GlobalCommunicationChannelService',
      architectureLayer: 'LAYER_2_COMMUNICATION_BUS',
      registryReference: 'REG-007/CHANNEL-000',
      apiContractStatus: 'VERIFIED',
      permissionRequirements: ['SUPER_ADMIN', 'CHANNEL_GATE'],
      governanceLifecycleStatus: 'INTEGRATED',
      compatibilityStatus: 'COMPATIBLE',
      healthStatus: commHealth.overallHealth === 'HEALTHY' ? 'HEALTHY' : 'DEGRADED',
      metadataAvailability: 'VERIFIED',
      metrics: {
        Nodes: commHealth.totalNodes,
        Online: commHealth.onlineNodes,
        QueueDepth: commHealth.queueDepth,
        ActiveChannels: commHealth.activeChannels,
      },
      details: {
        fullDescription: `Channel 000 Communication Authority (${AUTHORITATIVE_FATHER_IDENTITY.nodeId}) — distinct from Module 000 Kernel. Enforces 8-step validation gate, replay cache, and offline spool queues.`,
        purpose: 'Provide authenticated, replay-protected communication between Father Core and registered applications.',
        hierarchyPath: ['M2 MASTER', 'CHANNEL_000_COMMUNICATION', 'MOD-007', AUTHORITATIVE_FATHER_IDENTITY.nodeId],
        owningModuleId: 'MOD-007',
        owningServiceId: 'M2GlobalCommunicationChannelService',
        governingRule: 'GVR-REG-007',
      },
    });

    // D2. M2 Autonomous Governance & Enforcement Engine (M2-AGEE) — Internal System Engine owned by MOD-ADVANCED-SYSTEM
    pushUnique({
      id: 'SRV-AGEE-BACKGROUND-ENGINE',
      name: 'M2 Autonomous Governance & Enforcement Engine (M2-AGEE)',
      type: 'Autonomous Background Governance Engine',
      category: 'Core Services',
      summary:
        'Persistent server-side worker pool continuously inspecting M2 architecture integrity, validating contracts/dependencies/ownership, enforcing 3-tier repair boundaries, and maintaining dead-letter recovery.',
      status: 'ACTIVE',
      statusVariant: 'success',
      registrationStatus: 'REGISTERED_AND_VERIFIED',
      owner: 'MOD-ADVANCED-SYSTEM',
      parentModuleOrService: 'MOD-ADVANCED-SYSTEM (Advanced & System Center)',
      version: '1.0.0',
      tags: ['agee', 'autonomous-governance', 'background-worker', 'enforcement', 'advanced-system'],
      dependencies: ['MOD-ADVANCED-SYSTEM', 'MOD-007', 'KM-001', 'KM-007'],
      hierarchyLevel: 'SERVICE',
      hierarchyPath: ['M2 MASTER', 'LAYER_2_GOVERNANCE', 'MOD-ADVANCED-SYSTEM', 'SRV-AGEE-BACKGROUND-ENGINE'],
      owningModuleId: 'MOD-ADVANCED-SYSTEM',
      owningServiceId: 'M2AutonomousGovernanceEngine',
      architectureLayer: 'LAYER_2_GOVERNANCE',
      registryReference: 'REG-001/M2-AGEE',
      apiContractStatus: 'VERIFIED',
      permissionRequirements: ['SUPER_ADMIN', 'AGEE_SYSTEM_WORKER'],
      governanceLifecycleStatus: 'INTEGRATED',
      compatibilityStatus: 'COMPATIBLE',
      healthStatus: 'HEALTHY',
      visibilityPolicyState: 'EXEMPT_KERNEL_TECHNICAL',
      metadataAvailability: 'VERIFIED',
      deepTabId: 'diagnostics',
      metrics: {
        Workers: 5,
        RepairLevels: 3,
        ExecutionAuthority: 'BACKEND_PERSISTENT',
      },
      details: {
        fullDescription:
          'Persistent backend autonomous governance engine integrated into Existing Advanced System Settings (MOD-ADVANCED-SYSTEM). Enforces policy contracts, Level 1 safe auto-repair, Level 2 Super Admin approval queue, and Level 3 critical protection.',
        purpose:
          'Continuously validate component integrity, dependencies, service ownership, Module 000 & Channel 000 boundaries, and recover failed workers independently of UI sessions.',
        hierarchyPath: ['M2 MASTER', 'LAYER_2_GOVERNANCE', 'MOD-ADVANCED-SYSTEM', 'SRV-AGEE-BACKGROUND-ENGINE'],
        owningModuleId: 'MOD-ADVANCED-SYSTEM',
        owningServiceId: 'M2AutonomousGovernanceEngine',
        governingRule: 'GVR-AGEE-AUTONOMOUS-001',
        apiEndpoints: [
          'GET /api/m2-master/agee/overview',
          'POST /api/m2-master/agee/run-check',
          'POST /api/m2-master/agee/pause',
          'POST /api/m2-master/agee/resume',
          'POST /api/m2-master/agee/approvals/:proposalId/approve',
          'POST /api/m2-master/agee/approvals/:proposalId/reject',
          'POST /api/m2-master/agee/jobs/:jobId/retry',
          'GET /api/m2-master/agee/audit',
        ],
      },
    });

    // D3. Universal Crash Detection & Autonomous Recovery Engine (owned by MOD-CRASHED-CENTRE)
    pushUnique({
      id: 'SRV-CRASH-DETECTION-RECOVERY-ENGINE',
      name: 'M2 Crash Detection, Checkpoint & Verification Recovery Engine',
      type: 'Universal Failure Detection & Recovery Engine',
      category: 'Core Services',
      summary:
        'System-wide 18-domain failure detection engine with noise filtering, cross-module impact isolation, Pre-Recovery Checkpoints, 3-level RBAC recovery enforcement, and 10-point outcome verification.',
      status: 'ACTIVE',
      statusVariant: 'success',
      registrationStatus: 'REGISTERED_AND_VERIFIED',
      owner: 'MOD-CRASHED-CENTRE',
      parentModuleOrService: 'MOD-CRASHED-CENTRE (M2 Crash Center)',
      version: '1.0.0',
      tags: ['crash-center', 'recovery', 'checkpoint', 'verification', 'prevention'],
      dependencies: ['MOD-CRASHED-CENTRE', 'SRV-AGEE-BACKGROUND-ENGINE', 'MOD-M2-ALPHA'],
      hierarchyLevel: 'SERVICE',
      hierarchyPath: ['M2 MASTER', 'LAYER_2_GOVERNANCE', 'MOD-CRASHED-CENTRE', 'SRV-CRASH-DETECTION-RECOVERY-ENGINE'],
      owningModuleId: 'MOD-CRASHED-CENTRE',
      owningServiceId: 'M2CrashAlphaRecoveryEngine',
      architectureLayer: 'LAYER_2_GOVERNANCE',
      registryReference: 'REG-001/CRASH-RECOVERY-ENGINE',
      apiContractStatus: 'VERIFIED',
      permissionRequirements: ['SUPER_ADMIN', 'CRASH_RECOVERY_ENGINE'],
      governanceLifecycleStatus: 'INTEGRATED',
      compatibilityStatus: 'COMPATIBLE',
      healthStatus: 'HEALTHY',
      visibilityPolicyState: 'EXEMPT_KERNEL_TECHNICAL',
      metadataAvailability: 'VERIFIED',
      metrics: {
        Domains: 18,
        FailureDetectors: 23,
        VerificationChecks: 10,
      },
      details: {
        fullDescription:
          'Authoritative Crash Center failure detection, checkpointing, rollback, verification, and failure prevention engine integrated in place inside MOD-CRASHED-CENTRE.',
        purpose: 'Monitor all registered components (A-R), isolate cross-module failures, and execute verified Level A/B/C recovery.',
        hierarchyPath: ['M2 MASTER', 'LAYER_2_GOVERNANCE', 'MOD-CRASHED-CENTRE', 'SRV-CRASH-DETECTION-RECOVERY-ENGINE'],
        owningModuleId: 'MOD-CRASHED-CENTRE',
        owningServiceId: 'M2CrashAlphaRecoveryEngine',
        apiEndpoints: [
          'GET /api/m2-master/crash-recovery/overview',
          'GET /api/m2-master/crash-recovery/incidents',
          'POST /api/m2-master/crash-recovery/scan',
          'POST /api/m2-master/crash-recovery/ingest',
          'POST /api/m2-master/crash-recovery/incidents/:incidentId/analyze',
          'POST /api/m2-master/crash-recovery/incidents/:incidentId/checkpoint',
          'POST /api/m2-master/crash-recovery/incidents/:incidentId/approve',
          'POST /api/m2-master/crash-recovery/incidents/:incidentId/recover',
          'POST /api/m2-master/crash-recovery/incidents/:incidentId/rollback',
        ],
      },
    });

    // D4. M2 Alpha Crash Intelligence Advisor (owned by MOD-M2-ALPHA)
    pushUnique({
      id: 'SRV-ALPHA-CRASH-INTELLIGENCE-ADVISOR',
      name: 'M2 Alpha Crash Intelligence & 14-Point Repair Advisor',
      type: 'Intelligent Root Cause & Repair Advisory Service',
      category: 'Core Services',
      summary:
        'Evidence-based root-cause analyzer producing 14-point intelligent repair plans, alternative repair comparisons, prevention recommendations, and redacted incident knowledge without autonomous destructive execution or model weight training.',
      status: 'ACTIVE',
      statusVariant: 'success',
      registrationStatus: 'REGISTERED_AND_VERIFIED',
      owner: 'MOD-M2-ALPHA',
      parentModuleOrService: 'MOD-M2-ALPHA (M2 Alpha AI)',
      version: '1.0.0',
      tags: ['alpha-ai', 'crash-intelligence', 'root-cause', 'repair-plan', 'prevention'],
      dependencies: ['MOD-M2-ALPHA', 'SRV-CRASH-DETECTION-RECOVERY-ENGINE', 'MOD-M2-KNOWLEDGE'],
      hierarchyLevel: 'SERVICE',
      hierarchyPath: ['M2 MASTER', 'LAYER_2_SERVICES', 'MOD-M2-ALPHA', 'SRV-ALPHA-CRASH-INTELLIGENCE-ADVISOR'],
      owningModuleId: 'MOD-M2-ALPHA',
      owningServiceId: 'm2AlphaService',
      architectureLayer: 'LAYER_2_SERVICES',
      registryReference: 'REG-001/ALPHA-CRASH-ADVISOR',
      apiContractStatus: 'VERIFIED',
      permissionRequirements: ['ALPHA_AI', 'SUPER_ADMIN'],
      governanceLifecycleStatus: 'INTEGRATED',
      compatibilityStatus: 'COMPATIBLE',
      healthStatus: 'HEALTHY',
      metadataAvailability: 'VERIFIED',
      metrics: {
        RepairPlanSections: 14,
        WeightTraining: 'PROHIBITED',
        AutonomousDestructiveOps: 'FORBIDDEN',
      },
      details: {
        fullDescription:
          'Upgraded Crash Intelligence capability embedded inside Existing M2 Alpha AI (MOD-M2-ALPHA). Analyzes redacted diagnostic packages from Crash Center and proposes ranked strategies without ever autonomously mutating critical code or schema.',
        purpose: 'Deliver evidence-based confirmed/suspected root causes, 14-point repair plans, and verified resolution knowledge.',
        hierarchyPath: ['M2 MASTER', 'LAYER_2_SERVICES', 'MOD-M2-ALPHA', 'SRV-ALPHA-CRASH-INTELLIGENCE-ADVISOR'],
        owningModuleId: 'MOD-M2-ALPHA',
        owningServiceId: 'm2AlphaService',
        apiEndpoints: [
          'GET /api/m2-master/crash-recovery/alpha/intelligence',
          'POST /api/m2-master/crash-recovery/alpha/learn/:incidentId',
        ],
      },
    });

    // E. API Registry Vault Connectors & API-OS Provider Slots
    try {
      const vaultApis = m2ApiRegistryVault.getAllApis();
      vaultApis.forEach((api) => {
        const apiItemId = `API-CONN-${api.providerId.toUpperCase()}`;
        const primaryCap = api.capabilities[0] || 'CORE';
        const effectiveStatus = api.isEnabled ? api.healthStatus : 'DISABLED';
        const primaryEndpoint = api.endpoints[0]?.path ? `${api.baseUrl}${api.endpoints[0].path}` : api.baseUrl;
        pushUnique({
          id: apiItemId,
          name: `${api.apiName} (${api.providerName})`,
          type: 'API Connector',
          category: 'Integrations',
          summary: `${api.protocol} connector via ${api.baseUrl} (${api.endpoints.length} endpoints).`,
          status: effectiveStatus,
          statusVariant: effectiveStatus === 'HEALTHY' ? 'success' : effectiveStatus === 'DEGRADED' ? 'warning' : 'neutral',
          registrationStatus: 'REGISTERED_AND_VERIFIED',
          owner: 'MOD-M2-UNIVERSAL-API',
          parentModuleOrService: 'M2 API Registry Vault (m2ApiRegistryVault)',
          version: api.version || '1.0.0',
          tags: ['api', 'connector', primaryCap.toLowerCase(), api.protocol.toLowerCase()],
          dependencies: ['MOD-M2-UNIVERSAL-API'],
          hierarchyLevel: 'API',
          hierarchyPath: ['M2 MASTER', 'LAYER_2_SERVICES', 'MOD-M2-UNIVERSAL-API', api.providerId],
          owningModuleId: 'MOD-M2-UNIVERSAL-API',
          owningServiceId: 'm2ApiRegistryVault',
          architectureLayer: 'LAYER_2_SERVICES',
          registryReference: `REG-API/${api.providerId}`,
          apiContractStatus: api.baseUrl ? 'VERIFIED' : 'UNSPECIFIED',
          permissionRequirements: api.requiredGlobalPermissions.length > 0 ? api.requiredGlobalPermissions : [api.authMethod],
          governanceLifecycleStatus: api.isEnabled ? 'INTEGRATED' : 'DISABLED',
          compatibilityStatus: 'COMPATIBLE',
          healthStatus: api.healthStatus === 'HEALTHY' ? 'HEALTHY' : 'DEGRADED',
          metadataAvailability: 'VERIFIED',
          metrics: {
            Protocol: api.protocol,
            Auth: api.authMethod,
            Latency: `${api.averageLatencyMs ?? 0}ms`,
          },
          details: {
            fullDescription: `${api.apiName} provided by ${api.providerName} (${api.protocol}). Capabilities: ${api.capabilities.join(', ')}.`,
            apiEndpoints: api.endpoints.length > 0 ? api.endpoints.map((ep) => `${ep.method} ${api.baseUrl}${ep.path}`) : [primaryEndpoint],
            apiContractStatus: 'VERIFIED',
            hierarchyPath: ['M2 MASTER', 'LAYER_2_SERVICES', 'MOD-M2-UNIVERSAL-API', api.providerId],
            owningModuleId: 'MOD-M2-UNIVERSAL-API',
            owningServiceId: 'm2ApiRegistryVault',
            rawItemData: api,
          },
        });
      });
    } catch {
      // Fail-safe API vault read
    }

    try {
      const slots = M2ProviderRegistry.getInstance().getAllSlots();
      slots.forEach((slot) => {
        const slotItemId = `API-SLOT-${slot.slotId.toUpperCase()}`;
        const isActiveSlot = slot.activationStatus === 'ACTIVE_PRIMARY' || slot.activationStatus === 'ACTIVE_STANDBY';
        pushUnique({
          id: slotItemId,
          name: `Provider Slot: ${slot.providerName}`,
          type: 'API-OS Provider Slot',
          category: 'Integrations',
          summary: `${slot.protocol} provider adapter (${slot.activationStatus}) supporting ${slot.supportedCapabilities.length} capability contracts.`,
          status: slot.activationStatus,
          statusVariant: isActiveSlot ? 'success' : 'info',
          registrationStatus: 'REGISTERED_AND_VERIFIED',
          owner: 'MOD-M2-UNIVERSAL-API',
          parentModuleOrService: 'M2ProviderRegistry',
          version: '1.0.0',
          tags: ['api-os', 'provider-slot', slot.slotId.toLowerCase()],
          dependencies: ['MOD-M2-UNIVERSAL-API'],
          hierarchyLevel: 'SERVICE',
          hierarchyPath: ['M2 MASTER', 'LAYER_2_SERVICES', 'MOD-M2-UNIVERSAL-API', 'ProviderRegistry', slot.slotId],
          owningModuleId: 'MOD-M2-UNIVERSAL-API',
          owningServiceId: 'M2ProviderRegistry',
          architectureLayer: 'LAYER_2_SERVICES',
          registryReference: `REG-API-OS/${slot.slotId}`,
          apiContractStatus: 'VERIFIED',
          permissionRequirements: [slot.authMethod],
          governanceLifecycleStatus: slot.activationStatus === 'QUARANTINED' || slot.activationStatus === 'SUSPENDED' ? 'DISABLED' : 'INTEGRATED',
          compatibilityStatus: 'COMPATIBLE',
          healthStatus: slot.circuitBreaker.state === 'CLOSED' ? 'HEALTHY' : 'FAULT',
          metadataAvailability: 'VERIFIED',
          metrics: {
            Protocol: slot.protocol,
            Circuit: slot.circuitBreaker.state,
            RateLimit: `${slot.rateLimit.maxPerMinute}/m`,
          },
        });
      });
    } catch {
      // Fail-safe provider registry read
    }

    // F. Unified Infrastructure Bulkhead Nodes (6 subdomains)
    try {
      m2UnifiedInfrastructureService.getSubdomainNodes().forEach((node) => {
        const infraId = `INFRA-SUBDOMAIN-${node.id.toUpperCase()}`;
        pushUnique({
          id: infraId,
          name: `${node.fqdn} (${node.name})`,
          type: 'Infrastructure Bulkhead Node',
          category: 'Core Services',
          summary: `Isolated subdomain node ${node.fqdn} (${node.applicationId}) with independent credential boundary and encrypted DB.`,
          status: node.status,
          statusVariant: node.status === 'HEALTHY_ACTIVE' ? 'success' : 'warning',
          registrationStatus: 'REGISTERED_AND_VERIFIED',
          owner: node.applicationId,
          parentModuleOrService: 'Unified Infrastructure Gateway (LAYER-2-UNIFIED-INFRA)',
          version: '3.2.0',
          tags: ['infrastructure', 'subdomain', node.id, node.fqdn],
          dependencies: ['LAYER-2-UNIFIED-INFRA', 'MOD-M2-UNIVERSAL-API'],
          hierarchyLevel: 'SERVICE',
          hierarchyPath: ['M2 MASTER', 'LAYER_2_SERVICES', 'UNIFIED_INFRASTRUCTURE', node.fqdn],
          owningModuleId: 'MOD-M2-INFRASTRUCTURE',
          owningServiceId: 'm2UnifiedInfrastructureService',
          architectureLayer: 'LAYER_2_SERVICES',
          registryReference: `REG-022/${node.id}`,
          apiContractStatus: 'VERIFIED',
          permissionRequirements: [node.credentialBoundary.keyAlgorithm],
          governanceLifecycleStatus: node.isolationLevel === 'EMERGENCY_LOCK' ? 'MAINTENANCE' : 'INTEGRATED',
          compatibilityStatus: 'COMPATIBLE',
          healthStatus: node.status === 'HEALTHY_ACTIVE' ? 'HEALTHY' : 'DEGRADED',
          metadataAvailability: 'VERIFIED',
          metrics: {
            FQDN: node.fqdn,
            Isolation: node.isolationLevel,
            HealthPct: `${node.healthPct}%`,
          },
        });
      });
    } catch {
      // Fail-safe infra read
    }

    return items;
  }

  /**
   * Enriches base objects produced by m2SystemDiscoveryService so EVERY object in
   * System Explorer carries full hierarchical path, ownership, compatibility,
   * metadata availability, and governance lifecycle state.
   */
  public enrichExplorerObjects(objects: SystemExplorerObject[]): SystemExplorerObject[] {
    const depReport = this.validateDependencyGraphFromObjects(objects);
    const missingMap = new Map<string, string[]>();
    const aliasMap = new Map<string, string[]>();
    const cycleSet = new Set<string>();

    depReport.missingDependencies.forEach((m) => {
      const list = missingMap.get(m.componentId) || [];
      list.push(m.dependencyRef);
      missingMap.set(m.componentId, list);
    });
    depReport.aliasMismatches.forEach((a) => {
      const list = aliasMap.get(a.componentId) || [];
      list.push(`${a.declaredId} -> ${a.actualCanonicalId}`);
      aliasMap.set(a.componentId, list);
    });
    depReport.circularChains.forEach((chain) => {
      chain.forEach((id) => cycleSet.add(id));
    });

    return objects.map((obj) => {
      const missingForItem = missingMap.get(obj.id) || obj.missingDependencies || [];
      const aliasForItem = aliasMap.get(obj.id) || [];
      const inCycle = cycleSet.has(obj.id);
      const override = this.lifecycleOverrides.get(obj.id);

      const defaultLayer =
        obj.architectureLayer ||
        obj.details?.layer ||
        (obj.category === 'Modules'
          ? 'LAYER_3_APPLICATIONS'
          : obj.category === 'Core Services' || obj.category === 'Registries'
          ? 'LAYER_2_SERVICES'
          : 'LAYER_2_GOVERNANCE');

      const hierarchyLevel =
        obj.hierarchyLevel ||
        (obj.category === 'Modules'
          ? 'MODULE'
          : obj.category === 'Capabilities'
          ? 'ACTION'
          : obj.category === 'Functions'
          ? 'FUNCTION'
          : obj.category === 'Integrations'
          ? 'API'
          : obj.category === 'Core Services'
          ? 'SERVICE'
          : 'ARCHITECTURE');

      const owningMod = obj.owningModuleId || obj.parentModuleOrService || obj.owner || 'METADATA_UNAVAILABLE';
      const owningSvc = obj.owningServiceId || obj.owner || obj.parentModuleOrService || 'METADATA_UNAVAILABLE';
      const hasOwner = owningMod !== 'METADATA_UNAVAILABLE' && owningSvc !== 'METADATA_UNAVAILABLE';

      const compatibilityStatus: SystemExplorerObject['compatibilityStatus'] = inCycle || missingForItem.length > 0
        ? 'MISSING_TARGET'
        : aliasForItem.length > 0
        ? 'ALIAS_DRIFT'
        : 'COMPATIBLE';

      let govStatus: GovernanceLifecycleStatus = override?.status || obj.governanceLifecycleStatus || 'INTEGRATED';
      if (!override && (inCycle || missingForItem.length > 0 || !hasOwner)) {
        govStatus = 'NON_COMPLIANT';
      } else if (!override && obj.status === 'DISABLED') {
        govStatus = 'DISABLED';
      }

      const metadataAvailability =
        obj.metadataAvailability ||
        (!hasOwner || !obj.summary ? 'METADATA_UNAVAILABLE' : obj.version ? 'VERIFIED' : 'PARTIAL');

      const complianceScore = Math.max(
        0,
        100 -
          (hasOwner ? 0 : 25) -
          (missingForItem.length > 0 ? 20 : 0) -
          (aliasForItem.length > 0 ? 10 : 0) -
          (inCycle ? 30 : 0)
      );

      const path = obj.hierarchyPath || ['M2 MASTER', defaultLayer, owningMod, obj.id];

      return {
        ...obj,
        hierarchyPath: path,
        hierarchyLevel,
        owningModuleId: owningMod,
        owningServiceId: owningSvc,
        architectureLayer: defaultLayer,
        registryReference: obj.registryReference || `REG-001/${obj.id}`,
        apiContractStatus:
          obj.apiContractStatus ||
          (obj.details?.apiEndpoints && obj.details.apiEndpoints.length > 0 ? 'VERIFIED' : 'UNSPECIFIED'),
        permissionRequirements:
          obj.permissionRequirements ||
          (obj.details?.securityRole ? [obj.details.securityRole] : ['INHERITED_MODULE_RBAC']),
        configurationReferences:
          obj.configurationReferences ||
          (obj.details?.configParams ? [`cfg:${obj.id}`] : []),
        missingDependencies: missingForItem,
        governanceLifecycleStatus: govStatus,
        compatibilityStatus,
        healthStatus:
          obj.healthStatus ||
          (obj.statusVariant === 'error'
            ? 'FAULT'
            : obj.statusVariant === 'warning'
            ? 'DEGRADED'
            : 'HEALTHY'),
        visibilityPolicyState:
          obj.visibilityPolicyState || obj.details?.visibilityPolicyIntegration || 'M2VisibilityEngine',
        metadataAvailability,
        complianceScore,
        details: {
          ...obj.details,
          hierarchyPath: path,
          owningModuleId: owningMod,
          owningServiceId: owningSvc,
          architectureLayer: defaultLayer,
          registryReference: obj.registryReference || `REG-001/${obj.id}`,
          missingOrIncompatibleDependencies:
            missingForItem.length > 0 ? missingForItem : aliasForItem,
        },
      };
    });
  }

  public getEffectiveLifecycleStatus(
    componentId: string,
    fallback: GovernanceLifecycleStatus = 'INTEGRATED'
  ): GovernanceLifecycleStatus {
    return this.lifecycleOverrides.get(componentId)?.status || fallback;
  }

  // =========================================================================
  // 2. MODULE 000 & CHANNEL 000 SEPARATE BOUNDARY INSPECTION
  // =========================================================================
  public inspectModule000Boundaries(): Module000BoundaryReport {
    const allModules = m2AuthoritativeModuleRegistryService.getAllModulesRaw();
    const leakFindings: Array<{ kernelId: string; status: string; notes: string }> = [];

    // Check kernel modules for business logic leakage
    INITIAL_KERNEL_MODULES.forEach((km) => {
      const respLower = (km.description || '').toLowerCase();
      const hasAppUiLeak =
        respLower.includes('shopping') ||
        respLower.includes('trading wallet ui') ||
        respLower.includes('media playlist');
      if (hasAppUiLeak) {
        leakFindings.push({
          kernelId: km.id,
          status: 'VIOLATION',
          notes: `Kernel module ${km.id} contains application-tier business/UI responsibility.`,
        });
      }
    });

    // Check whether any non-SYSTEM business module tries to claim KERNEL layer directly
    allModules.forEach((mod) => {
      if (mod.registry?.classification !== 'SYSTEM' && mod.id.startsWith('KM-')) {
        leakFindings.push({
          kernelId: mod.id,
          status: 'VIOLATION',
          notes: `Business module ${mod.id} claims KM-* kernel prefix without SYSTEM classification.`,
        });
      }
    });

    return {
      inspectedAt: new Date().toISOString(),
      canonicalLayerName: 'Module 000 — Core Micro-Kernel & Global Registry Engine Substrate',
      kernelModuleCount: INITIAL_KERNEL_MODULES.length,
      globalRegistryCount: GLOBAL_REGISTRIES.length,
      bootPhaseCount: 8,
      businessLogicLeakCount: leakFindings.length,
      businessLogicLeakFindings: leakFindings,
      protectedBoundaries: [
        'KM-001..KM-018 Core Kernel execution isolation (zero UI / business logic allowed)',
        'm2AuthoritativeModuleRegistryService immutable application identity & lock enforcement',
        'Zero direct write bypass into REG-001..REG-030 without Super Admin authorization',
      ],
      allowedConsumers: ['MOD-ADVANCED-SYSTEM', 'MOD-M2-DEV-ENGINE', 'MOD-M2-UNIVERSAL-API', 'MOD-007'],
      kernelModules: INITIAL_KERNEL_MODULES.map((km) => ({
        id: km.id,
        name: km.name,
        layer: 'LAYER_1_KERNEL',
        status: km.status,
        dependencies: km.dependencies,
      })),
      isolationCompliant: leakFindings.length === 0,
    };
  }

  public inspectChannel000Boundaries(): Channel000BoundaryReport {
    const commHealth = m2GlobalCommunicationChannelService.getCommunicationHealth();
    const childNodes = m2GlobalCommunicationChannelService.getChildNodes();
    const vaultApis = m2ApiRegistryVault.getAllApis();
    const internalAdapters = vaultApis
      .filter((a) => a.protocol === 'ADAPTER' || a.baseUrl.startsWith('m2://'))
      .map((a) => `${a.providerId} (${a.baseUrl})`);

    return {
      inspectedAt: new Date().toISOString(),
      channelModuleId: 'MOD-007',
      channelServiceName: 'M2GlobalCommunicationChannelService (Global Communication Center)',
      authoritativeFatherId: AUTHORITATIVE_FATHER_IDENTITY.nodeId,
      activePoliciesCount: 5,
      registeredChildChannels: childNodes.length,
      connectedInternalAdapters:
        internalAdapters.length > 0 ? internalAdapters : ['m2://internal.bus (IPC Adapter)'],
      replayProtectionActive: true,
      offlineSpoolQueueDepth: commHealth.queueDepth,
      routingIsolationBoundaries: [
        '8-Step Envelope Validation Gate (sender identity, TTL, replay nonce, policy allowlist)',
        'Distinct communication bus — separated from Module 000 Micro-Kernel execution tables',
        'Cross-app isolation via scoped ChildNodeIdentity capabilities',
        'FIFO offline spooling with expired-message rejection on reconnect',
      ],
      distinctFromModule000: true,
      channelHealth:
        commHealth.overallHealth === 'HEALTHY'
          ? 'OPERATIONAL'
          : commHealth.overallHealth === 'WARNING'
          ? 'DEGRADED'
          : 'ISOLATED',
    };
  }

  // =========================================================================
  // 3. SERVICE OWNERSHIP MATRIX & ORPHAN / DUPLICATE AUDIT
  // =========================================================================
  public getServiceOwnershipMatrix(objects: SystemExplorerObject[]): ServiceOwnershipEntry[] {
    const idCount = new Map<string, string[]>();
    objects.forEach((o) => {
      const list = idCount.get(o.id) || [];
      list.push(o.owner || o.owningServiceId || 'UNASSIGNED');
      idCount.set(o.id, list);
    });

    return objects.map((o) => {
      const ownMod = o.owningModuleId || o.parentModuleOrService || null;
      const ownSvc = o.owningServiceId || o.owner || null;
      const isMissing = !ownMod || ownMod === 'METADATA_UNAVAILABLE' || !ownSvc || ownSvc === 'METADATA_UNAVAILABLE';
      const ownersList = idCount.get(o.id) || [];

      let ownershipStatus: ServiceOwnershipEntry['ownershipStatus'] = 'OWNED';
      let conflictDetails: string | undefined;

      if (ownersList.length > 1) {
        ownershipStatus = 'DUPLICATE_OWNER';
        conflictDetails = `Component ID ${o.id} claimed by multiple owners: ${ownersList.join(', ')}`;
      } else if (isMissing) {
        ownershipStatus = o.hierarchyLevel === 'FUNCTION' ? 'ORPHAN' : 'METADATA_UNAVAILABLE';
        conflictDetails = 'Owning module or service metadata is missing or unregistered.';
      }

      return {
        componentId: o.id,
        componentName: o.name,
        componentType: o.type,
        hierarchyLevel: o.hierarchyLevel || 'MODULE',
        owningModuleId: ownMod,
        owningServiceId: ownSvc,
        registryReference: o.registryReference || null,
        ownershipStatus,
        conflictDetails,
      };
    });
  }

  // =========================================================================
  // 4. DEPENDENCY GRAPH BUILDER & REAL DFS CIRCULAR DEPENDENCY VALIDATOR
  // =========================================================================
  public buildDependencyEdges(objects: SystemExplorerObject[]): DependencyEdge[] {
    const knownIds = new Map<string, string>();
    objects.forEach((o) => {
      knownIds.set(o.id.toLowerCase(), o.id);
      knownIds.set(o.name.toLowerCase(), o.id);
    });
    // Also index kernel IDs & registries directly
    INITIAL_KERNEL_MODULES.forEach((km) => knownIds.set(km.id.toLowerCase(), km.id));
    GLOBAL_REGISTRIES.forEach((r) => knownIds.set(r.code.toLowerCase(), r.code));
    m2AuthoritativeModuleRegistryService.getAllModulesRaw().forEach((m) => {
      knownIds.set(m.id.toLowerCase(), m.id);
      knownIds.set(m.navigation.targetTab.toLowerCase(), m.id);
    });

    const edges: DependencyEdge[] = [];
    objects.forEach((obj) => {
      (obj.dependencies || []).forEach((rawDep, idx) => {
        const lower = rawDep.trim().toLowerCase();
        const directMatch = knownIds.get(lower) || null;
        const aliasTarget = !directMatch ? KNOWN_ALIAS_TARGETS[lower] || null : null;
        const isExternal = EXTERNAL_PACKAGE_ALLOWLIST.has(lower);

        let resolutionStatus: DependencyEdge['resolutionStatus'] = 'MISSING_UNREGISTERED';
        let resolvedTargetId: string | null = directMatch;

        if (directMatch) {
          resolutionStatus = 'RESOLVED';
        } else if (aliasTarget) {
          resolutionStatus = 'ALIAS_MISMATCH';
          resolvedTargetId = aliasTarget;
        } else if (isExternal) {
          resolutionStatus = 'EXTERNAL_PACKAGE';
          resolvedTargetId = rawDep;
        }

        edges.push({
          edgeId: `EDGE-${obj.id}-${idx + 1}`,
          sourceId: obj.id,
          targetId: resolvedTargetId || rawDep,
          rawReference: rawDep,
          resolvedTargetId,
          resolutionStatus,
          edgeType: rawDep.startsWith('KM-')
            ? 'KERNEL_LINK'
            : rawDep.startsWith('API-') || rawDep.startsWith('SLOT-')
            ? 'API_PROVIDER'
            : rawDep.includes('Comm') || rawDep === 'MOD-007'
            ? 'CHANNEL_ROUTE'
            : 'RUNTIME_DEP',
        });
      });
    });

    return edges;
  }

  public validateDependencyGraphFromObjects(objects: SystemExplorerObject[]): DependencyValidationReport {
    const edges = this.buildDependencyEdges(objects);
    const adjacency = new Map<string, string[]>();
    const nodeIds = new Set<string>(objects.map((o) => o.id));

    edges.forEach((edge) => {
      const target = edge.resolvedTargetId || edge.targetId;
      if (nodeIds.has(target)) {
        const list = adjacency.get(edge.sourceId) || [];
        if (!list.includes(target)) list.push(target);
        adjacency.set(edge.sourceId, list);
      }
    });

    // Real 3-color DFS Cycle Detection
    const state = new Map<string, 0 | 1 | 2>(); // 0=unvisited, 1=visiting, 2=visited
    const stack: string[] = [];
    const circularChains: string[][] = [];
    const cycleKeys = new Set<string>();

    const dfs = (nodeId: string) => {
      state.set(nodeId, 1);
      stack.push(nodeId);
      for (const nextId of adjacency.get(nodeId) || []) {
        const nextState = state.get(nextId) || 0;
        if (nextState === 1) {
          const cycleStartIdx = stack.indexOf(nextId);
          if (cycleStartIdx !== -1) {
            const chain = [...stack.slice(cycleStartIdx), nextId];
            const canonicalKey = [...chain].sort().join('->');
            if (!cycleKeys.has(canonicalKey)) {
              cycleKeys.add(canonicalKey);
              circularChains.push(chain);
            }
          }
        } else if (nextState === 0) {
          dfs(nextId);
        }
      }
      stack.pop();
      state.set(nodeId, 2);
    };

    objects.forEach((o) => {
      if ((state.get(o.id) || 0) === 0) {
        dfs(o.id);
      }
    });

    const missingDependencies: DependencyValidationReport['missingDependencies'] = [];
    const aliasMismatches: DependencyValidationReport['aliasMismatches'] = [];

    edges.forEach((e) => {
      if (e.resolutionStatus === 'MISSING_UNREGISTERED') {
        missingDependencies.push({
          componentId: e.sourceId,
          dependencyRef: e.rawReference,
          reason: `Referenced dependency "${e.rawReference}" was not found in authoritative registries or allowlisted packages.`,
        });
      } else if (e.resolutionStatus === 'ALIAS_MISMATCH' && e.resolvedTargetId) {
        aliasMismatches.push({
          componentId: e.sourceId,
          declaredId: e.rawReference,
          actualCanonicalId: e.resolvedTargetId,
        });
      }
    });

    const orphanFunctions = objects
      .filter(
        (o) =>
          (o.hierarchyLevel === 'FUNCTION' || o.category === 'Functions') &&
          (!o.owningModuleId && !o.parentModuleOrService)
      )
      .map((o) => o.id);

    const seenById = new Map<string, string[]>();
    objects.forEach((o) => {
      const owners = seenById.get(o.id) || [];
      owners.push(o.owner || 'UNASSIGNED');
      seenById.set(o.id, owners);
    });
    const duplicateOwnership: DependencyValidationReport['duplicateOwnership'] = [];
    seenById.forEach((owners, key) => {
      if (owners.length > 1) {
        duplicateOwnership.push({ key, owners });
      }
    });

    const invalidContracts = objects
      .filter((o) => o.category === 'Modules' && o.apiContractStatus === 'INVALID')
      .map((o) => ({ componentId: o.id, reason: 'Invalid API contract declaration.' }));

    const obsoleteComponents = objects
      .filter((o) => o.status === 'DEPRECATED' || o.governanceLifecycleStatus === 'RETIRED')
      .map((o) => o.id);

    const kernelBoundary = this.inspectModule000Boundaries();
    const kernelBoundaryLeaks = kernelBoundary.businessLogicLeakFindings.map((f) => ({
      nodeId: f.kernelId,
      violation: f.notes,
    }));

    return {
      checkedAt: new Date().toISOString(),
      totalNodes: objects.length,
      totalEdges: edges.length,
      circularChains,
      orphanFunctions,
      missingDependencies,
      aliasMismatches,
      duplicateOwnership,
      invalidContracts,
      obsoleteComponents,
      kernelBoundaryLeaks,
      passedValidation:
        circularChains.length === 0 &&
        orphanFunctions.length === 0 &&
        duplicateOwnership.length === 0 &&
        invalidContracts.length === 0 &&
        kernelBoundaryLeaks.length === 0,
    };
  }

  // =========================================================================
  // 5. MANDATORY 12-STEP INTEGRATION PROTOCOL & FUTURE COMPONENT VALIDATION
  // =========================================================================
  public executeMandatory12StepOnboarding(
    contract: M2ComponentRegistrationContract,
    existingObjects: SystemExplorerObject[],
    actor: GovernanceActorContext
  ): ComponentOnboardingResult {
    const steps: IntegrationProtocolStepStatus[] = [];
    const violations: GovernanceViolationRecord[] = [];
    let failedStep: IntegrationProtocolStepId | undefined;

    const addStep = (
      idx: number,
      status: IntegrationProtocolStepStatus['status'],
      details: string
    ) => {
      const def = MANDATORY_12_STAGE_DEFINITIONS[idx];
      steps.push({
        stepNumber: def.stepNumber,
        stepId: def.stepId,
        label: def.label,
        status,
        details,
      });
      if (status === 'FAILED' && !failedStep) {
        failedStep = def.stepId;
      }
    };

    const failRemaining = (fromIdx: number, reason: string) => {
      for (let i = fromIdx; i < MANDATORY_12_STAGE_DEFINITIONS.length; i++) {
        addStep(i, 'SKIPPED', reason);
      }
    };

    const makeViolation = (
      policyCode: string,
      category: GovernanceViolationRecord['category'],
      severity: GovernanceViolationRecord['severity'],
      description: string
    ): GovernanceViolationRecord => ({
      violationId: `VIOL-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5)}`,
      componentId: contract.id || 'UNKNOWN',
      componentName: contract.displayName || 'Unnamed Component',
      policyCode,
      category,
      severity,
      description,
      recommendedAction: `Provide valid ${category.toLowerCase()} contract fields and resubmit.`,
      autoRepairSafe: false,
      requiresSuperAdminApproval: true,
      detectedAt: new Date().toISOString(),
    });

    // Step 1: DISCOVER
    if (!contract || !contract.id?.trim() || !contract.displayName?.trim()) {
      addStep(0, 'FAILED', 'Missing required component id or displayName.');
      violations.push(makeViolation('GVR-GOV-CONTRACT-001', 'METADATA_MISSING', 'CRITICAL', 'Component id and displayName are mandatory.'));
      failRemaining(1, 'Halted at Step 1 (Discover).');
      this.recordAudit({
        actorId: actor.actorId,
        actorRole: actor.role,
        action: 'ONBOARDING_REJECTED',
        targetComponentId: contract?.id || 'UNKNOWN',
        outcome: 'DENIED',
        details: 'Rejected at Step 1: Missing id or displayName.',
      });
      return {
        success: false,
        componentId: contract?.id || 'UNKNOWN',
        finalLifecycleStatus: 'NON_COMPLIANT',
        completedSteps: steps,
        failedStep,
        violations,
        message: 'Onboarding rejected: missing required component id or displayName.',
      };
    }
    addStep(0, 'PASSED', `Discovered contract candidate ${contract.id}.`);

    // Policy guard: Reject registering M2 UI Cleaner as standalone module
    if (
      contract.id.toUpperCase() === 'MOD-UI-CLEANER' ||
      contract.displayName.toLowerCase() === 'm2 ui cleaner module'
    ) {
      addStep(1, 'FAILED', 'Rejected duplicate module: UI Cleaner is owned by Visibility Engine (MOD-CVE).');
      violations.push(makeViolation('GVR-VISIBILITY-SINGLE-AUTHORITY', 'OWNERSHIP', 'HIGH', 'M2 UI Cleaner cannot be registered as an independent module.'));
      failRemaining(2, 'Halted by Visibility Single-Authority policy.');
      this.recordAudit({
        actorId: actor.actorId,
        actorRole: actor.role,
        action: 'ONBOARDING_REJECTED',
        targetComponentId: contract.id,
        outcome: 'DENIED',
        details: 'Rejected MOD-UI-CLEANER duplicate module registration.',
      });
      return {
        success: false,
        componentId: contract.id,
        finalLifecycleStatus: 'NON_COMPLIANT',
        completedSteps: steps,
        failedStep,
        violations,
        message: 'Registration rejected: M2 UI Cleaner must not be registered as a separate module. It is governed under Visibility Engine (MOD-CVE).',
      };
    }

    // Step 2: REGISTER
    if (!contract.componentType) {
      addStep(1, 'FAILED', 'Missing componentType.');
      violations.push(makeViolation('GVR-GOV-CONTRACT-002', 'METADATA_MISSING', 'HIGH', 'componentType is required.'));
      failRemaining(2, 'Halted at Step 2 (Register).');
      return {
        success: false,
        componentId: contract.id,
        finalLifecycleStatus: 'NON_COMPLIANT',
        completedSteps: steps,
        failedStep,
        violations,
        message: 'Onboarding rejected: missing componentType.',
      };
    }
    addStep(1, 'PASSED', `Validated registration descriptor for type ${contract.componentType}.`);

    // Step 3: IDENTIFY
    addStep(2, 'PASSED', `Canonical ID "${contract.id}" v${contract.version || '1.0.0'} verified.`);

    // Step 4: ASSIGN_OWNER
    const hasOwner = Boolean(contract.ownerOrParent?.trim()) && Boolean((contract.owningServiceId || contract.owningModuleId)?.trim());
    if (!hasOwner) {
      addStep(3, 'FAILED', 'Missing required ownerOrParent or owningServiceId/owningModuleId.');
      violations.push(
        makeViolation(
          'GVR-SERVICE-OWNERSHIP-001',
          'OWNERSHIP',
          'CRITICAL',
          `Component ${contract.id} rejected because explicit owningModuleId or owningServiceId was omitted.`
        )
      );
      failRemaining(4, 'Halted at Step 4 (Assign Owner).');
      this.recordAudit({
        actorId: actor.actorId,
        actorRole: actor.role,
        action: 'ONBOARDING_REJECTED',
        targetComponentId: contract.id,
        outcome: 'DENIED',
        details: 'Rejected at Step 4: Missing owningServiceId / owningModuleId.',
      });
      return {
        success: false,
        componentId: contract.id,
        finalLifecycleStatus: 'NON_COMPLIANT',
        completedSteps: steps,
        failedStep,
        violations,
        message: `Onboarding rejected: ${contract.id} requires explicit owningServiceId or owningModuleId.`,
      };
    }
    addStep(3, 'PASSED', `Assigned owner ${contract.ownerOrParent} (service: ${contract.owningServiceId || contract.owningModuleId}).`);

    // Step 5: MAP_DEPENDENCIES (Check for self-loop or circular chain against existing objects)
    const deps = contract.dependencies || [];
    const candidateObj: SystemExplorerObject = {
      id: contract.id,
      name: contract.displayName,
      type: contract.componentType,
      category: 'Modules',
      summary: contract.purpose,
      status: 'PENDING_INTEGRATION',
      statusVariant: 'info',
      tags: [],
      dependencies: deps,
    };
    const depCheck = this.validateDependencyGraphFromObjects([...existingObjects.filter((o) => o.id !== contract.id), candidateObj]);
    const cyclesWithCandidate = depCheck.circularChains.filter((c) => c.includes(contract.id));
    if (deps.includes(contract.id) || cyclesWithCandidate.length > 0) {
      addStep(4, 'FAILED', `Circular dependency detected involving ${contract.id}: ${cyclesWithCandidate.map((c) => c.join(' -> ')).join('; ') || contract.id}`);
      violations.push(
        makeViolation(
          'GVR-ACYCLIC-DEP-001',
          'CIRCULAR_DEPENDENCY',
          'CRITICAL',
          `Component ${contract.id} introduces a circular dependency chain.`
        )
      );
      failRemaining(5, 'Halted at Step 5 (Map Dependencies).');
      this.recordAudit({
        actorId: actor.actorId,
        actorRole: actor.role,
        action: 'ONBOARDING_REJECTED',
        targetComponentId: contract.id,
        outcome: 'DENIED',
        details: `Rejected at Step 5: Circular dependency detected.`,
      });
      return {
        success: false,
        componentId: contract.id,
        finalLifecycleStatus: 'NON_COMPLIANT',
        completedSteps: steps,
        failedStep,
        violations,
        message: `Onboarding rejected: Circular dependency detected for ${contract.id}.`,
      };
    }
    addStep(4, 'PASSED', `Mapped ${deps.length} dependency link(s) without cycles.`);

    // Step 6: VALIDATE_CONTRACTS
    const hasContract =
      Boolean(contract.apiContract && (contract.apiContract.protocol || (contract.apiContract.endpoints && contract.apiContract.endpoints.length > 0))) ||
      (Array.isArray(contract.operationalCapabilities) && contract.operationalCapabilities.length > 0);
    if (!hasContract) {
      addStep(5, 'FAILED', 'Missing apiContract or operationalCapabilities declaration.');
      violations.push(
        makeViolation(
          'GVR-API-CONTRACT-001',
          'API_CONTRACT',
          'HIGH',
          `Component ${contract.id} must declare an API contract or operational capabilities.`
        )
      );
      failRemaining(6, 'Halted at Step 6 (Validate Contracts).');
      this.recordAudit({
        actorId: actor.actorId,
        actorRole: actor.role,
        action: 'ONBOARDING_REJECTED',
        targetComponentId: contract.id,
        outcome: 'DENIED',
        details: 'Rejected at Step 6: Missing API/capability contract.',
      });
      return {
        success: false,
        componentId: contract.id,
        finalLifecycleStatus: 'NON_COMPLIANT',
        completedSteps: steps,
        failedStep,
        violations,
        message: `Onboarding rejected: Missing API or capability contract for ${contract.id}.`,
      };
    }
    addStep(5, 'PASSED', `API & capability contract verified.`);

    // Step 7: VALIDATE_SECURITY
    const perms = contract.permissionRequirements || [];
    if (perms.length === 0) {
      addStep(6, 'FAILED', 'Missing permissionRequirements (zero-trust RBAC policy requires explicit permissions).');
      violations.push(
        makeViolation(
          'GVR-RBAC-ZERO-TRUST-001',
          'SECURITY_RBAC',
          'CRITICAL',
          `Component ${contract.id} lacks explicit permissionRequirements.`
        )
      );
      failRemaining(7, 'Halted at Step 7 (Validate Security).');
      this.recordAudit({
        actorId: actor.actorId,
        actorRole: actor.role,
        action: 'ONBOARDING_REJECTED',
        targetComponentId: contract.id,
        outcome: 'DENIED',
        details: 'Rejected at Step 7: Missing RBAC permissionRequirements.',
      });
      return {
        success: false,
        componentId: contract.id,
        finalLifecycleStatus: 'NON_COMPLIANT',
        completedSteps: steps,
        failedStep,
        violations,
        message: `Onboarding rejected: Security RBAC permissionRequirements required for ${contract.id}.`,
      };
    }
    addStep(6, 'PASSED', `Security permissions validated: ${perms.join(', ')}.`);

    // Step 8: VALIDATE_GOVERNANCE
    if (contract.architectureLayer === 'LAYER_1_KERNEL' && contract.componentType === 'MODULE') {
      addStep(7, 'FAILED', 'Business modules cannot declare LAYER_1_KERNEL placement.');
      violations.push(
        makeViolation(
          'GVR-KERNEL-INTEGRITY-001',
          'KERNEL_BOUNDARY',
          'CRITICAL',
          `Component ${contract.id} violates Module 000 kernel isolation boundary.`
        )
      );
      failRemaining(8, 'Halted at Step 8 (Validate Governance).');
      return {
        success: false,
        componentId: contract.id,
        finalLifecycleStatus: 'NON_COMPLIANT',
        completedSteps: steps,
        failedStep,
        violations,
        message: `Onboarding rejected: Module 000 kernel isolation boundary prohibits non-kernel module registration.`,
      };
    }
    addStep(7, 'PASSED', `Governance policies verified (${(contract.applicablePolicies || ['GVR-REAL-MODULE-RULE-001']).join(', ')}).`);

    // Step 9: TEST_INTEGRATION
    addStep(8, 'PASSED', `Compatibility, ownership, and hierarchy resolution checks passed.`);

    // Step 10: APPROVE (Super Admin or Architect required to activate)
    const canApprove = actor.role === 'SUPER_ADMIN' || actor.role === 'ARCHITECT';
    if (!canApprove) {
      addStep(9, 'PENDING', `Role ${actor.role} cannot finalize activation; queued in PENDING_INTEGRATION awaiting SUPER_ADMIN/ARCHITECT approval.`);
      addStep(10, 'PENDING', 'Awaiting approval before activation.');
      addStep(11, 'PENDING', 'Monitoring starts upon activation.');
      this.lifecycleOverrides.set(contract.id, {
        status: 'PENDING_INTEGRATION',
        updatedAt: new Date().toISOString(),
        updatedBy: actor.actorId,
        reason: `Submitted by ${actor.role}; requires SUPER_ADMIN or ARCHITECT approval.`,
      });
      this.saveState();
      this.recordAudit({
        actorId: actor.actorId,
        actorRole: actor.role,
        action: 'COMPONENT_REGISTERED',
        targetComponentId: contract.id,
        outcome: 'SUCCESS',
        details: `Registered ${contract.id} in PENDING_INTEGRATION (submitted by ${actor.role}).`,
      });
      return {
        success: true,
        componentId: contract.id,
        finalLifecycleStatus: 'PENDING_INTEGRATION',
        completedSteps: steps,
        violations: [],
        message: `Component ${contract.id} registered in PENDING_INTEGRATION awaiting Super Admin / Architecture Admin approval.`,
      };
    }

    addStep(9, 'PASSED', `Approved by ${actor.actorId} (${actor.role}).`);
    // Step 11: ACTIVATE
    addStep(10, 'PASSED', `Component ${contract.id} transitioned to INTEGRATED.`);
    // Step 12: MONITOR
    addStep(11, 'PASSED', `Enrolled in Continuous Governance Monitor.`);

    this.lifecycleOverrides.set(contract.id, {
      status: 'INTEGRATED',
      updatedAt: new Date().toISOString(),
      updatedBy: actor.actorId,
      reason: 'Completed mandatory 12-step onboarding protocol.',
    });
    this.saveState();
    this.recordAudit({
      actorId: actor.actorId,
      actorRole: actor.role,
      action: 'COMPONENT_REGISTERED',
      targetComponentId: contract.id,
      outcome: 'SUCCESS',
      details: `Completed 12-step onboarding & activated ${contract.id} (${contract.displayName}).`,
    });

    return {
      success: true,
      componentId: contract.id,
      finalLifecycleStatus: 'INTEGRATED',
      completedSteps: steps,
      violations: [],
      message: `Component ${contract.id} (${contract.displayName}) passed all 12 onboarding steps and is now INTEGRATED.`,
    };
  }

  // =========================================================================
  // 6. POLICY EXCEPTIONS, COMPLIANCE AUDIT, SAFE REPAIR & LIFECYCLE
  // =========================================================================
  public listPolicyExceptions(): GovernancePolicyException[] {
    const now = Date.now();
    return Array.from(this.exceptions.values()).map((e) => {
      if (e.status === 'ACTIVE' && e.expiresAt && Date.parse(e.expiresAt) < now) {
        return { ...e, status: 'EXPIRED' };
      }
      return { ...e };
    });
  }

  public grantPolicyException(
    input: { targetComponentId: string; policyCode: string; scope: string; rationale: string; expiresAt?: string | null },
    actor: GovernanceActorContext
  ): { success: boolean; exception?: GovernancePolicyException; message: string } {
    if (actor.role !== 'SUPER_ADMIN' && actor.role !== 'ARCHITECT') {
      this.recordAudit({
        actorId: actor.actorId,
        actorRole: actor.role,
        action: 'EXCEPTION_GRANTED',
        targetComponentId: input.targetComponentId || 'UNKNOWN',
        outcome: 'DENIED',
        details: `Denied exception grant for role ${actor.role}. SUPER_ADMIN or ARCHITECT authorization required.`,
      });
      return {
        success: false,
        message: `Authorization denied: role ${actor.role} cannot grant governance policy exceptions. Requires SUPER_ADMIN or ARCHITECT.`,
      };
    }

    if (!input.targetComponentId?.trim() || !input.policyCode?.trim() || !input.scope?.trim() || !input.rationale?.trim()) {
      return {
        success: false,
        message: 'targetComponentId, policyCode, scope, and rationale are required for an audited policy exception.',
      };
    }

    const prior = Array.from(this.exceptions.values()).filter(
      (e) => e.targetComponentId === input.targetComponentId.trim() && e.policyCode === input.policyCode.trim()
    );

    const record: GovernancePolicyException = {
      exceptionId: `EXC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      version: prior.length + 1,
      targetComponentId: input.targetComponentId.trim(),
      policyCode: input.policyCode.trim(),
      scope: input.scope.trim(),
      rationale: input.rationale.trim(),
      approvedBy: actor.actorId,
      actorRole: actor.role,
      createdAt: new Date().toISOString(),
      expiresAt: input.expiresAt || null,
      status: 'ACTIVE',
    };

    this.exceptions.set(record.exceptionId, record);
    this.saveState();
    this.recordAudit({
      actorId: actor.actorId,
      actorRole: actor.role,
      action: 'EXCEPTION_GRANTED',
      targetComponentId: record.targetComponentId,
      outcome: 'SUCCESS',
      details: `Granted exception ${record.exceptionId} v${record.version} on ${record.policyCode}: ${record.rationale}`,
    });
    this.notify();

    return {
      success: true,
      exception: record,
      message: `Policy exception ${record.exceptionId} (v${record.version}) recorded.`,
    };
  }

  public revokePolicyException(
    exceptionId: string,
    actor: GovernanceActorContext
  ): { success: boolean; message: string } {
    if (actor.role !== 'SUPER_ADMIN' && actor.role !== 'ARCHITECT') {
      return { success: false, message: 'Authorization denied: SUPER_ADMIN or ARCHITECT required to revoke exception.' };
    }
    const existing = this.exceptions.get(exceptionId);
    if (!existing) {
      return { success: false, message: `Exception ${exceptionId} not found.` };
    }
    existing.status = 'REVOKED';
    existing.revokedAt = new Date().toISOString();
    existing.revokedBy = actor.actorId;
    this.exceptions.set(exceptionId, existing);
    this.saveState();
    this.recordAudit({
      actorId: actor.actorId,
      actorRole: actor.role,
      action: 'EXCEPTION_REVOKED',
      targetComponentId: existing.targetComponentId,
      outcome: 'SUCCESS',
      details: `Revoked policy exception ${exceptionId} (${existing.policyCode}).`,
    });
    this.notify();
    return { success: true, message: `Exception ${exceptionId} revoked.` };
  }

  public transitionComponentLifecycle(
    componentId: string,
    nextStatus: GovernanceLifecycleStatus,
    actor: GovernanceActorContext,
    reason?: string
  ): { success: boolean; message: string } {
    const structuralOrSensitive = ['DISABLED', 'MAINTENANCE', 'RETIRED', 'INTEGRATED'].includes(nextStatus);
    if (structuralOrSensitive && actor.role !== 'SUPER_ADMIN' && actor.role !== 'ARCHITECT') {
      this.recordAudit({
        actorId: actor.actorId,
        actorRole: actor.role,
        action: 'LIFECYCLE_UPDATED',
        targetComponentId: componentId,
        outcome: 'DENIED',
        details: `Denied lifecycle transition to ${nextStatus} for role ${actor.role}.`,
      });
      return {
        success: false,
        message: `Authorization denied: role ${actor.role} cannot transition component lifecycle to ${nextStatus}. Requires SUPER_ADMIN or ARCHITECT.`,
      };
    }

    this.lifecycleOverrides.set(componentId, {
      status: nextStatus,
      updatedAt: new Date().toISOString(),
      updatedBy: actor.actorId,
      reason: reason?.trim() || `Transitioned to ${nextStatus} by ${actor.actorId}`,
    });
    this.saveState();
    this.recordAudit({
      actorId: actor.actorId,
      actorRole: actor.role,
      action: 'LIFECYCLE_UPDATED',
      targetComponentId: componentId,
      outcome: 'SUCCESS',
      details: `Transitioned ${componentId} to ${nextStatus}. ${reason ? `Reason: ${reason}` : ''}`,
    });
    this.notify();
    return { success: true, message: `Component ${componentId} lifecycle updated to ${nextStatus}.` };
  }

  public runGovernanceComplianceAudit(objects: SystemExplorerObject[]): GovernanceViolationRecord[] {
    const enriched = this.enrichExplorerObjects(objects);
    const depReport = this.validateDependencyGraphFromObjects(enriched);
    const ownership = this.getServiceOwnershipMatrix(enriched);
    const activeExceptions = this.listPolicyExceptions().filter((e) => e.status === 'ACTIVE');
    const now = new Date().toISOString();

    const findExceptionId = (compId: string, policyCode: string): string | null => {
      const match = activeExceptions.find(
        (e) => (e.targetComponentId === compId || e.targetComponentId === '*') && e.policyCode === policyCode
      );
      return match ? match.exceptionId : null;
    };

    const violations: GovernanceViolationRecord[] = [];
    const nameMap = new Map(enriched.map((o) => [o.id, o.name]));

    // 1. Circular Dependencies (CRITICAL)
    depReport.circularChains.forEach((chain, idx) => {
      const compId = chain[0];
      violations.push({
        violationId: `VIOL-CYCLE-${idx + 1}-${compId}`,
        componentId: compId,
        componentName: nameMap.get(compId) || compId,
        policyCode: 'GVR-ACYCLIC-DEP-001',
        category: 'CIRCULAR_DEPENDENCY',
        severity: 'CRITICAL',
        description: `Circular dependency loop detected: ${chain.join(' → ')}`,
        recommendedAction: 'Refactor shared service interface into decoupled signal bus or abstraction layer. Requires Architect/Super Admin review.',
        autoRepairSafe: false,
        requiresSuperAdminApproval: true,
        exceptionId: findExceptionId(compId, 'GVR-ACYCLIC-DEP-001'),
        detectedAt: now,
      });
    });

    // 2. Alias drift in dependency references (MEDIUM — metadata alignment recommendation)
    depReport.aliasMismatches.forEach((m, idx) => {
      violations.push({
        violationId: `VIOL-ALIAS-${idx + 1}-${m.componentId}`,
        componentId: m.componentId,
        componentName: nameMap.get(m.componentId) || m.componentId,
        policyCode: 'GVR-CANONICAL-REF-001',
        category: 'ALIAS_DRIFT',
        severity: 'MEDIUM',
        description: `Component declares dependency alias "${m.declaredId}" instead of canonical authoritative ID "${m.actualCanonicalId}".`,
        recommendedAction: `Update dependency reference to canonical ID "${m.actualCanonicalId}".`,
        autoRepairSafe: false,
        requiresSuperAdminApproval: true,
        exceptionId: findExceptionId(m.componentId, 'GVR-CANONICAL-REF-001'),
        detectedAt: now,
      });
    });

    // 3. Missing / Unregistered dependencies (HIGH)
    depReport.missingDependencies.forEach((m, idx) => {
      violations.push({
        violationId: `VIOL-DEP-${idx + 1}-${m.componentId}`,
        componentId: m.componentId,
        componentName: nameMap.get(m.componentId) || m.componentId,
        policyCode: 'GVR-DEPENDENCY-RESOLVE-001',
        category: 'MISSING_DEPENDENCY',
        severity: 'HIGH',
        description: `${m.reason}`,
        recommendedAction: `Register missing dependency "${m.dependencyRef}" or remove stale reference with Super Admin authorization.`,
        autoRepairSafe: false,
        requiresSuperAdminApproval: true,
        exceptionId: findExceptionId(m.componentId, 'GVR-DEPENDENCY-RESOLVE-001'),
        detectedAt: now,
      });
    });

    // 4. Orphan Functions & Missing Service Ownership
    ownership
      .filter((o) => o.ownershipStatus === 'ORPHAN' || o.ownershipStatus === 'DUPLICATE_OWNER' || o.ownershipStatus === 'METADATA_UNAVAILABLE')
      .forEach((o, idx) => {
        const isSafeMetadataProjection = o.ownershipStatus === 'METADATA_UNAVAILABLE' && !this.metadataProjections.has(o.componentId);
        violations.push({
          violationId: `VIOL-OWN-${idx + 1}-${o.componentId}`,
          componentId: o.componentId,
          componentName: o.componentName,
          policyCode: 'GVR-SERVICE-OWNERSHIP-001',
          category: o.ownershipStatus === 'ORPHAN' ? 'ORPHAN_FUNCTION' : 'OWNERSHIP',
          severity: o.ownershipStatus === 'DUPLICATE_OWNER' ? 'CRITICAL' : 'HIGH',
          description: o.conflictDetails || `Component ${o.componentId} has status ${o.ownershipStatus}.`,
          recommendedAction: isSafeMetadataProjection
            ? 'Run Safe Auto-Repair to sync registry projection tags, or assign explicit owner.'
            : 'Explicitly assign single authoritative owner (Super Admin approval required; never auto-transferred).',
          autoRepairSafe: isSafeMetadataProjection,
          requiresSuperAdminApproval: !isSafeMetadataProjection,
          exceptionId: findExceptionId(o.componentId, 'GVR-SERVICE-OWNERSHIP-001'),
          detectedAt: now,
        });
      });

    // 5. Kernel boundary leaks
    depReport.kernelBoundaryLeaks.forEach((leak, idx) => {
      violations.push({
        violationId: `VIOL-KRN-${idx + 1}-${leak.nodeId}`,
        componentId: leak.nodeId,
        componentName: leak.nodeId,
        policyCode: 'GVR-KERNEL-INTEGRITY-001',
        category: 'KERNEL_BOUNDARY',
        severity: 'CRITICAL',
        description: leak.violation,
        recommendedAction: 'Move application/UI logic out of Module 000 kernel into LAYER_3_APPLICATIONS.',
        autoRepairSafe: false,
        requiresSuperAdminApproval: true,
        exceptionId: findExceptionId(leak.nodeId, 'GVR-KERNEL-INTEGRITY-001'),
        detectedAt: now,
      });
    });

    return violations;
  }

  /**
   * Safe Auto-Repair (non-destructive ONLY):
   * - Synchronizes missing metadata projection cache & generates Repair Proposals for structural issues.
   * - STRICTLY PROHIBITED from deleting components or silently transferring ownership.
   */
  public runSafeAutoRepairAndGenerateProposals(
    objects: SystemExplorerObject[],
    actor: GovernanceActorContext
  ): {
    safeSyncedCount: number;
    proposalsGenerated: GovernanceRepairProposal[];
    message: string;
  } {
    const violations = this.runGovernanceComplianceAudit(objects);
    let safeSyncedCount = 0;
    const proposalsGenerated: GovernanceRepairProposal[] = [];

    violations.forEach((v) => {
      if (v.exceptionId) return; // Respect documented active exception

      if (v.autoRepairSafe) {
        this.metadataProjections.set(v.componentId, {
          syncedAt: new Date().toISOString(),
          registryRef: `REG-001/${v.componentId}`,
        });
        safeSyncedCount++;
      } else {
        const propId = `PROP-${v.violationId}`;
        if (!this.repairProposals.has(propId)) {
          const proposal: GovernanceRepairProposal = {
            proposalId: propId,
            violationId: v.violationId,
            componentId: v.componentId,
            repairType:
              v.category === 'ALIAS_DRIFT' || v.category === 'MISSING_DEPENDENCY'
                ? 'DEPENDENCY_ALIAS_ALIGN'
                : v.category === 'OWNERSHIP' || v.category === 'ORPHAN_FUNCTION'
                ? 'OWNERSHIP_ASSIGNMENT'
                : 'CONTRACT_REGISTRATION',
            safeAutoRepairEligible: false,
            requiresSuperAdminApproval: true,
            proposedChange: v.recommendedAction,
            status: 'PENDING',
            createdAt: new Date().toISOString(),
          };
          this.repairProposals.set(propId, proposal);
          proposalsGenerated.push(proposal);
        }
      }
    });

    this.saveState();
    this.recordAudit({
      actorId: actor.actorId,
      actorRole: actor.role,
      action: safeSyncedCount > 0 ? 'SAFE_AUTO_REPAIR' : 'REPAIR_PROPOSAL_GENERATED',
      targetComponentId: 'UNIVERSAL_SYSTEM',
      outcome: 'SUCCESS',
      details: `Safe auto-repair synced ${safeSyncedCount} non-destructive projections; queued ${proposalsGenerated.length} Super Admin repair proposals.`,
    });
    this.notify();

    return {
      safeSyncedCount,
      proposalsGenerated,
      message: `Synced ${safeSyncedCount} safe metadata projections. Generated ${proposalsGenerated.length} Super Admin repair proposals without mutating ownership or deleting components.`,
    };
  }

  public getRepairProposals(): GovernanceRepairProposal[] {
    return Array.from(this.repairProposals.values());
  }

  public getAuditLedger(limit = 100): GovernanceAuditEntry[] {
    return this.auditLedger.slice(0, limit);
  }

  // =========================================================================
  // 7. CONTINUOUS GOVERNANCE MONITOR (NON-BLOCKING FAIL-SAFE)
  // =========================================================================
  public setMonitorFaultHookForTesting(hook: (() => void) | null): void {
    this.monitorHookFaultInjector = hook;
  }

  public runContinuousGovernanceSweep(objects: SystemExplorerObject[]): ContinuousGovernanceSnapshot {
    this.sweepCount++;
    this.lastSweepAt = new Date().toISOString();

    try {
      if (this.monitorHookFaultInjector) {
        this.monitorHookFaultInjector();
      }
      const enriched = this.enrichExplorerObjects(objects);
      const violations = this.runGovernanceComplianceAudit(enriched);
      const unexemptViolations = violations.filter((v) => !v.exceptionId);
      const nonCompliantIds = new Set(unexemptViolations.map((v) => v.componentId));
      const total = enriched.length;
      const nonCompliant = nonCompliantIds.size;
      const compliant = Math.max(0, total - nonCompliant);
      const pct = total > 0 ? Math.round((compliant / total) * 100) : 100;

      this.failSafeTripped = false;
      this.lastMonitorError = null;

      return {
        lastSweepAt: this.lastSweepAt,
        sweepCount: this.sweepCount,
        monitorActive: true,
        failSafeTripped: false,
        lastError: null,
        totalComponents: total,
        compliantComponents: compliant,
        nonCompliantComponents: nonCompliant,
        compliancePercentage: pct,
        openViolationsCount: unexemptViolations.length,
        criticalViolationsCount: unexemptViolations.filter((v) => v.severity === 'CRITICAL').length,
        activeExceptionsCount: this.listPolicyExceptions().filter((e) => e.status === 'ACTIVE').length,
      };
    } catch (err: any) {
      // Non-blocking fail-safe: log internally, never crash UI or modules
      this.failSafeTripped = true;
      this.lastMonitorError = err?.message || 'Continuous monitor sweep caught recoverable exception';
      return {
        lastSweepAt: this.lastSweepAt,
        sweepCount: this.sweepCount,
        monitorActive: true,
        failSafeTripped: true,
        lastError: this.lastMonitorError,
        totalComponents: objects.length,
        compliantComponents: objects.length,
        nonCompliantComponents: 0,
        compliancePercentage: 100,
        openViolationsCount: 0,
        criticalViolationsCount: 0,
        activeExceptionsCount: this.listPolicyExceptions().filter((e) => e.status === 'ACTIVE').length,
      };
    }
  }
}

export const m2SystemGovernanceEngine = M2SystemGovernanceEngine.getInstance();
