// src/components/advanced/UniversalGovernanceSections.tsx
// M2-ADVANCED-SYSTEM-UNIVERSAL-GOVERNANCE-001
// Dedicated Governance Dashboard Panels for Sections A-Q inside Advanced System Settings.
// Consumes authoritative registries, dependency validators, Module 000/Channel 000 inspectors,
// and Architecture Lock & Recovery controls without duplicating existing Visibility or Tracking engines.

import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  GitBranch,
  Lock,
  Unlock,
  RefreshCw,
  Layers,
  Radio,
  Cpu,
  Key,
  Activity,
  History,
  Wrench,
  FileCheck,
  PlusCircle,
  Search,
  Server,
  ShieldAlert,
} from 'lucide-react';
import { m2SystemDiscoveryService } from '../../services/m2SystemDiscoveryService';
import { m2AuthoritativeModuleRegistryService } from '../../services/m2AuthoritativeModuleRegistryService';
import { m2CrashedCentreService } from '../../services/m2CrashedCentreService';
import { m2ApiRegistryVault } from '../../services/api/m2ApiRegistryVault';
import {
  SystemExplorerObject,
  UniversalGovernanceSectionId,
  GovernanceLifecycleStatus,
  M2ComponentRegistrationContract,
} from '../../types/m2SystemExplorerTypes';

interface UniversalGovernanceSectionsProps {
  activeSection: UniversalGovernanceSectionId;
  onSelectSection: (section: UniversalGovernanceSectionId) => void;
  onInspectObject: (obj: SystemExplorerObject) => void;
  onOpenDeepTab: (deepTabId: string) => void;
  onNavigateToTab: (tab: string) => void;
}

export const GOVERNANCE_SECTION_CATALOG: Array<{
  id: UniversalGovernanceSectionId;
  code: string;
  label: string;
}> = [
  { id: 'A', code: 'A', label: 'Architecture Overview' },
  { id: 'B', code: 'B', label: 'Module Explorer' },
  { id: 'C', code: 'C', label: 'Function & Capability' },
  { id: 'D', code: 'D', label: 'Section & Subsection' },
  { id: 'E', code: 'E', label: 'Module 000 / Channel 000' },
  { id: 'F', code: 'F', label: 'Service Registry' },
  { id: 'G', code: 'G', label: 'Dependency Graph' },
  { id: 'H', code: 'H', label: 'API & Connectors' },
  { id: 'I', code: 'I', label: 'Configuration' },
  { id: 'J', code: 'J', label: 'Permission & Security' },
  { id: 'K', code: 'K', label: 'Visibility Engine' },
  { id: 'L', code: 'L', label: 'Lifecycle & Version' },
  { id: 'M', code: 'M', label: 'Runtime & Health' },
  { id: 'N', code: 'N', label: 'Compliance Center' },
  { id: 'O', code: 'O', label: 'Diagnostic & Error' },
  { id: 'P', code: 'P', label: 'History & Audit' },
  { id: 'Q', code: 'Q', label: 'Lock & Recovery' },
];

export const UniversalGovernanceSections: React.FC<UniversalGovernanceSectionsProps> = ({
  activeSection,
  onSelectSection,
  onInspectObject,
  onOpenDeepTab,
  onNavigateToTab,
}) => {
  const [refreshTick, setRefreshTick] = useState(0);
  const [statusNotice, setStatusNotice] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [searchFilter, setSearchFilter] = useState('');

  // Onboarding form state (Section N)
  const [newCompId, setNewCompId] = useState('');
  const [newCompName, setNewCompName] = useState('');
  const [newCompOwner, setNewCompOwner] = useState('');
  const [newCompService, setNewCompService] = useState('');
  const [newCompPurpose, setNewCompPurpose] = useState('');
  const [newCompEndpoint, setNewCompEndpoint] = useState('');
  const [newCompPerm, setNewCompPerm] = useState('SUPER_ADMIN');
  const [lastOnboardingSteps, setLastOnboardingSteps] = useState<Array<{ stepNumber: number; label: string; status: string; details: string }>>([]);

  // Exception form state (Section N)
  const [excTargetId, setExcTargetId] = useState('');
  const [excPolicyCode, setExcPolicyCode] = useState('GVR-CANONICAL-REF-001');
  const [excScope, setExcScope] = useState('TEMPORARY_MIGRATION');
  const [excRationale, setExcRationale] = useState('');

  // Lifecycle state (Section L)
  const [lcTargetId, setLcTargetId] = useState('MOD-DASH');
  const [lcNextStatus, setLcNextStatus] = useState<GovernanceLifecycleStatus>('INTEGRATED');
  const [lcReason, setLcReason] = useState('');

  // Lock & Maintenance state (Section Q)
  const [maintReason, setMaintReason] = useState('');
  const [maintDesc, setMaintDesc] = useState('');
  const [maintImpact, setMaintImpact] = useState('');
  const [checkpointLabel, setCheckpointLabel] = useState('');

  const bump = () => setRefreshTick((t) => t + 1);

  const notify = (type: 'success' | 'error' | 'info', text: string) => {
    setStatusNotice({ type, text });
    setTimeout(() => setStatusNotice(null), 5000);
  };

  const allObjects = useMemo(() => {
    void refreshTick;
    return m2SystemDiscoveryService.getAllSystemExplorerObjects();
  }, [refreshTick]);

  const monitorSnapshot = useMemo(() => {
    void refreshTick;
    return m2SystemDiscoveryService.getContinuousGovernanceSnapshot();
  }, [refreshTick]);

  const module000Report = useMemo(() => {
    void refreshTick;
    return m2SystemDiscoveryService.inspectModule000Boundaries();
  }, [refreshTick]);

  const channel000Report = useMemo(() => {
    void refreshTick;
    return m2SystemDiscoveryService.inspectChannel000Boundaries();
  }, [refreshTick]);

  const depReport = useMemo(() => {
    void refreshTick;
    return m2SystemDiscoveryService.validateDependencyGraph();
  }, [refreshTick]);

  const depEdges = useMemo(() => {
    void refreshTick;
    return m2SystemDiscoveryService.getDependencyEdges();
  }, [refreshTick]);

  const ownershipMatrix = useMemo(() => {
    void refreshTick;
    return m2SystemDiscoveryService.getServiceOwnershipMatrix();
  }, [refreshTick]);

  const violations = useMemo(() => {
    void refreshTick;
    return m2SystemDiscoveryService.runGovernanceComplianceAudit();
  }, [refreshTick]);

  const exceptions = useMemo(() => {
    void refreshTick;
    return m2SystemDiscoveryService.listPolicyExceptions();
  }, [refreshTick]);

  const auditLedger = useMemo(() => {
    void refreshTick;
    return m2SystemDiscoveryService.getGovernanceAuditLedger(100);
  }, [refreshTick]);

  const lockState = m2AuthoritativeModuleRegistryService.getArchitectureLockState();
  const authorityStatus = m2AuthoritativeModuleRegistryService.getRegistryAuthorityStatus();
  const manifestVerify = m2AuthoritativeModuleRegistryService.verifySignedLockManifest();
  const integrityHistory = m2AuthoritativeModuleRegistryService.getIntegrityHistory(8);
  const checkpoints = m2AuthoritativeModuleRegistryService.getRecoveryCheckpoints();
  const lockAuditLogs = m2AuthoritativeModuleRegistryService.getArchitectureLockAuditLogs(15);

  const handleOnboardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const contract: M2ComponentRegistrationContract = {
      id: newCompId.trim(),
      displayName: newCompName.trim(),
      componentType: 'MODULE',
      ownerOrParent: newCompOwner.trim(),
      owningServiceId: newCompService.trim(),
      owningModuleId: newCompOwner.trim(),
      purpose: newCompPurpose.trim(),
      version: '1.0.0',
      dependencies: ['MOD-ADVANCED-SYSTEM'],
      operationalCapabilities: ['governedExecution()'],
      apiContract: newCompEndpoint.trim()
        ? { protocol: 'HTTPS', endpoints: [newCompEndpoint.trim()], authRequired: true }
        : undefined,
      permissionRequirements: newCompPerm.trim() ? [newCompPerm.trim()] : [],
      applicablePolicies: ['GVR-REAL-MODULE-RULE-001', 'GVR-RBAC-ZERO-TRUST-001'],
    };
    const res = m2SystemDiscoveryService.onboardFutureComponent(contract, {
      actorId: 'SUPER_ADMIN_CONSOLE',
      role: 'SUPER_ADMIN',
    });
    setLastOnboardingSteps(res.completedSteps);
    notify(res.success ? 'success' : 'error', res.message);
    if (res.success) {
      setNewCompId('');
      setNewCompName('');
      setNewCompPurpose('');
      bump();
    }
  };

  const handleSafeAutoRepair = () => {
    const res = m2SystemDiscoveryService.runSafeAutoRepairAndGenerateProposals({
      actorId: 'SUPER_ADMIN_CONSOLE',
      role: 'SUPER_ADMIN',
    });
    notify('info', res.message);
    bump();
  };

  const handleGrantException = (e: React.FormEvent) => {
    e.preventDefault();
    const res = m2SystemDiscoveryService.grantPolicyException(
      {
        targetComponentId: excTargetId,
        policyCode: excPolicyCode,
        scope: excScope,
        rationale: excRationale,
      },
      { actorId: 'SUPER_ADMIN_CONSOLE', role: 'SUPER_ADMIN' }
    );
    notify(res.success ? 'success' : 'error', res.message);
    if (res.success) {
      setExcRationale('');
      bump();
    }
  };

  const handleLifecycleChange = (e: React.FormEvent) => {
    e.preventDefault();
    const res = m2SystemDiscoveryService.transitionComponentLifecycle(
      lcTargetId,
      lcNextStatus,
      { actorId: 'SUPER_ADMIN_CONSOLE', role: 'SUPER_ADMIN' },
      lcReason
    );
    notify(res.success ? 'success' : 'error', res.message);
    bump();
  };

  const handleRunIntegrity = () => {
    const res = m2AuthoritativeModuleRegistryService.runRegistryIntegrityCheck('ADVANCED_SYSTEM_GOVERNANCE');
    notify(res.overallHealthy ? 'success' : 'error', `Integrity check: ${res.overallHealthy ? 'PASSED (Healthy)' : 'ISSUES DETECTED'}`);
    bump();
  };

  const handleCreateCheckpoint = () => {
    const res = m2AuthoritativeModuleRegistryService.createArchitectureRecoveryCheckpoint(
      checkpointLabel.trim() || 'Manual Governance Checkpoint',
      { actor: 'SUPER_ADMIN_CONSOLE', role: 'SUPER_ADMIN', sourceModule: 'MOD-ADVANCED-SYSTEM' }
    );
    notify(
      res.success ? 'success' : 'error',
      res.success ? `Checkpoint ${res.checkpoint?.checkpointId || ''} created.` : (res.error || 'Failed to create checkpoint.')
    );
    if (res.success) setCheckpointLabel('');
    bump();
  };

  const handleEnterMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    const res = m2AuthoritativeModuleRegistryService.enterMaintenanceMode(
      {
        reason: maintReason,
        changeDescription: maintDesc,
        impactAssessment: maintImpact,
        confirmUnlock: true,
      },
      { actor: 'SUPER_ADMIN_CONSOLE', role: 'SUPER_ADMIN', sourceModule: 'MOD-ADVANCED-SYSTEM' }
    );
    notify(
      res.success ? 'success' : 'error',
      res.success ? `Entered AUTHORIZED_MAINTENANCE (${res.session?.maintenanceId || res.reasonCode}).` : (res.error || res.reasonCode)
    );
    bump();
  };

  const handleRelock = () => {
    const res = m2AuthoritativeModuleRegistryService.exitMaintenanceAndRelock({
      actor: 'SUPER_ADMIN_CONSOLE',
      role: 'SUPER_ADMIN',
      sourceModule: 'MOD-ADVANCED-SYSTEM',
    });
    notify(
      res.success ? 'success' : 'error',
      res.success ? `Architecture re-locked (${res.reasonCode}).` : (res.error || res.reasonCode)
    );
    bump();
  };

  const queryLower = searchFilter.toLowerCase().trim();

  return (
    <div className="space-y-5" id="universal-governance-sections-root">
      {/* Feedback Banner */}
      {statusNotice && (
        <div
          className={`px-4 py-2.5 rounded-xl border text-xs font-mono flex items-center justify-between ${
            statusNotice.type === 'success'
              ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300'
              : statusNotice.type === 'error'
              ? 'bg-rose-950/70 border-rose-500/40 text-rose-300'
              : 'bg-cyan-950/70 border-cyan-500/40 text-cyan-200'
          }`}
        >
          <span>{statusNotice.text}</span>
          <button type="button" onClick={() => setStatusNotice(null)} className="text-slate-400 hover:text-white cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* A. GLOBAL ARCHITECTURE OVERVIEW */}
      {activeSection === 'A' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 uppercase block">Total Discovered</span>
              <span className="text-2xl font-bold text-white tabular-nums mt-1 block">{monitorSnapshot.totalComponents}</span>
              <span className="text-[11px] text-slate-400">Across 7 hierarchy depths</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 uppercase block">Governance Compliance</span>
              <span className="text-2xl font-bold text-emerald-400 tabular-nums mt-1 block">{monitorSnapshot.compliancePercentage}%</span>
              <span className="text-[11px] text-slate-400">{monitorSnapshot.compliantComponents} compliant</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 uppercase block">Open Violations</span>
              <span className={`text-2xl font-bold tabular-nums mt-1 block ${monitorSnapshot.openViolationsCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {monitorSnapshot.openViolationsCount}
              </span>
              <span className="text-[11px] text-slate-400">{monitorSnapshot.criticalViolationsCount} critical</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 uppercase block">Registry Lock</span>
              <span className="text-lg font-mono font-bold text-cyan-300 mt-1 block">{lockState}</span>
              <span className="text-[11px] text-slate-400">Exceptions: {monitorSnapshot.activeExceptionsCount}</span>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                Universal Governance Architecture Hierarchy
              </h3>
              <button
                type="button"
                onClick={() => onOpenDeepTab('architecture')}
                className="text-xs font-mono px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer"
              >
                Open Kernel Bootstrap View →
              </button>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              M2 MASTER → ARCHITECTURE → MODULE → SUBMODULE → SECTION → SUBSECTION → FUNCTION → ACTION → SERVICE / API / DEPENDENCY
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-semibold text-slate-200">Module 000 Kernel Isolation</div>
                <div className="text-slate-400">
                  {module000Report.kernelModuleCount} kernel units · {module000Report.globalRegistryCount} registries ·{' '}
                  <span className={module000Report.isolationCompliant ? 'text-emerald-400' : 'text-rose-400'}>
                    {module000Report.isolationCompliant ? 'Compliant' : 'Leak Detected'}
                  </span>
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-semibold text-slate-200">Channel 000 Communication Bus</div>
                <div className="text-slate-400">
                  {channel000Report.channelModuleId} · {channel000Report.registeredChildChannels} channels ·{' '}
                  <span className="text-emerald-400">{channel000Report.channelHealth}</span>
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-semibold text-slate-200">Dependency Integrity</div>
                <div className="text-slate-400 tabular-nums">
                  {depReport.totalEdges} edges · {depReport.circularChains.length} cycles · {depReport.aliasMismatches.length} alias drifts
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* B / C / D. HIERARCHICAL COMPONENT TABLES (Modules, Functions/Capabilities, Sections) */}
      {(activeSection === 'B' || activeSection === 'C' || activeSection === 'D') && (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                {activeSection === 'B'
                  ? 'B. Authoritative Module Explorer'
                  : activeSection === 'C'
                  ? 'C. Function & Capability Explorer'
                  : 'D. Submodule, Section & Subsection Explorer'}
              </h3>
              <p className="text-xs text-slate-400">
                Click any component row to open its full hierarchical Universal Component Detail Card.
              </p>
            </div>
            <div className="relative w-64">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filter discovered items..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto max-h-[520px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-950 text-slate-400 font-mono uppercase text-[10px] sticky top-0">
                <tr>
                  <th className="p-2.5 border-b border-slate-800">ID</th>
                  <th className="p-2.5 border-b border-slate-800">Name & Hierarchy</th>
                  <th className="p-2.5 border-b border-slate-800">Owner / Module</th>
                  <th className="p-2.5 border-b border-slate-800">Lifecycle</th>
                  <th className="p-2.5 border-b border-slate-800">Metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {allObjects
                  .filter((obj) => {
                    if (activeSection === 'B') return obj.category === 'Modules';
                    if (activeSection === 'C') return obj.category === 'Functions' || obj.category === 'Capabilities';
                    return obj.hierarchyLevel === 'SUBMODULE' || obj.hierarchyLevel === 'SECTION' || obj.hierarchyLevel === 'SUBSECTION';
                  })
                  .filter(
                    (obj) =>
                      !queryLower ||
                      obj.id.toLowerCase().includes(queryLower) ||
                      obj.name.toLowerCase().includes(queryLower) ||
                      (obj.owningModuleId || '').toLowerCase().includes(queryLower)
                  )
                  .slice(0, 120)
                  .map((obj) => (
                    <tr
                      key={obj.id}
                      onClick={() => onInspectObject(obj)}
                      className="hover:bg-slate-800/60 cursor-pointer transition-colors"
                    >
                      <td className="p-2.5 font-mono text-cyan-400 whitespace-nowrap">{obj.id}</td>
                      <td className="p-2.5">
                        <div className="font-semibold text-slate-100">{obj.name}</div>
                        <div className="text-[11px] font-mono text-slate-500 truncate max-w-md">
                          {obj.hierarchyPath?.join(' → ')}
                        </div>
                      </td>
                      <td className="p-2.5 font-mono text-slate-300">{obj.owningModuleId || obj.owner || 'METADATA_UNAVAILABLE'}</td>
                      <td className="p-2.5 font-mono">
                        <span className="text-emerald-400">{obj.governanceLifecycleStatus || 'INTEGRATED'}</span>
                      </td>
                      <td className="p-2.5 font-mono text-slate-400">{obj.metadataAvailability || 'VERIFIED'}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* E. MODULE 000 / CHANNEL 000 SEPARATE BOUNDARY EXPLORER */}
      {activeSection === 'E' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Module 000 Panel */}
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">Module 000 Boundary Inspection</h3>
                  <p className="text-[11px] text-slate-400 font-mono">{module000Report.canonicalLayerName}</p>
                </div>
              </div>
              <span className={`text-xs font-mono font-semibold ${module000Report.isolationCompliant ? 'text-emerald-400' : 'text-rose-400'}`}>
                {module000Report.isolationCompliant ? '● ISOLATION VERIFIED' : '● LEAK DETECTED'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] font-mono block">KERNEL UNITS</span>
                <span className="font-bold text-white tabular-nums">{module000Report.kernelModuleCount}</span>
              </div>
              <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] font-mono block">REGISTRIES</span>
                <span className="font-bold text-white tabular-nums">{module000Report.globalRegistryCount}</span>
              </div>
              <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] font-mono block">LOGIC LEAKS</span>
                <span className="font-bold text-emerald-400 tabular-nums">{module000Report.businessLogicLeakCount}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase text-slate-400">Protected Architecture Boundaries</div>
              {module000Report.protectedBoundaries.map((b, i) => (
                <div key={i} className="text-xs text-slate-300 bg-slate-950 px-3 py-2 rounded-lg border border-slate-800">
                  {b}
                </div>
              ))}
            </div>

            <div className="max-h-56 overflow-y-auto space-y-1.5">
              <div className="text-[11px] font-mono uppercase text-slate-400">Discovered Kernel Modules (KM-001..KM-018)</div>
              {module000Report.kernelModules.map((km) => (
                <div key={km.id} className="flex items-center justify-between text-xs px-3 py-1.5 bg-slate-950/70 rounded border border-slate-800/80">
                  <span className="font-mono text-cyan-300">{km.id}: {km.name}</span>
                  <span className="text-[11px] font-mono text-slate-400">{km.layer}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Channel 000 Panel */}
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-5 h-5 text-indigo-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">Channel 000 Boundary Inspection</h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {channel000Report.channelModuleId} · {channel000Report.authoritativeFatherId}
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono font-semibold text-emerald-400">
                ● {channel000Report.channelHealth}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] font-mono block">CHILD CHANNELS</span>
                <span className="font-bold text-white tabular-nums">{channel000Report.registeredChildChannels}</span>
              </div>
              <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] font-mono block">SPOOL DEPTH</span>
                <span className="font-bold text-white tabular-nums">{channel000Report.offlineSpoolQueueDepth}</span>
              </div>
              <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] font-mono block">REPLAY GUARD</span>
                <span className="font-bold text-emerald-400">{channel000Report.replayProtectionActive ? 'ACTIVE' : 'OFF'}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase text-slate-400">Routing Isolation Boundaries (Distinct from Module 000)</div>
              {channel000Report.routingIsolationBoundaries.map((r, i) => (
                <div key={i} className="text-xs text-slate-300 bg-slate-950 px-3 py-2 rounded-lg border border-slate-800">
                  {r}
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase text-slate-400">Internal IPC & Bus Adapters</div>
              {channel000Report.connectedInternalAdapters.map((a, i) => (
                <div key={i} className="text-xs font-mono text-indigo-300 bg-slate-950 px-3 py-1.5 rounded border border-slate-800">
                  {a}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* F. SERVICE REGISTRY & OWNERSHIP MATRIX */}
      {activeSection === 'F' && (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">F. Service Registry & Authoritative Ownership Matrix</h3>
              <p className="text-xs text-slate-400">
                Enforces explicit owning module/service traceability and highlights orphan or duplicate ownership claims.
              </p>
            </div>
            <div className="text-xs font-mono text-slate-300 tabular-nums">
              Owned: {ownershipMatrix.filter((o) => o.ownershipStatus === 'OWNED').length} / {ownershipMatrix.length}
            </div>
          </div>

          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-950 text-slate-400 font-mono uppercase text-[10px] sticky top-0">
                <tr>
                  <th className="p-2.5 border-b border-slate-800">Component ID</th>
                  <th className="p-2.5 border-b border-slate-800">Level</th>
                  <th className="p-2.5 border-b border-slate-800">Owning Module</th>
                  <th className="p-2.5 border-b border-slate-800">Owning Service</th>
                  <th className="p-2.5 border-b border-slate-800">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {ownershipMatrix.slice(0, 120).map((entry) => (
                  <tr key={entry.componentId} className="hover:bg-slate-800/40">
                    <td className="p-2.5 font-mono text-cyan-400">{entry.componentId}</td>
                    <td className="p-2.5 font-mono text-slate-400">{entry.hierarchyLevel}</td>
                    <td className="p-2.5 font-mono text-slate-200">{entry.owningModuleId || 'METADATA_UNAVAILABLE'}</td>
                    <td className="p-2.5 font-mono text-slate-300">{entry.owningServiceId || 'METADATA_UNAVAILABLE'}</td>
                    <td className="p-2.5 font-mono">
                      <span className={entry.ownershipStatus === 'OWNED' ? 'text-emerald-400' : 'text-amber-400'}>
                        {entry.ownershipStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* G. DEPENDENCY GRAPH & DFS VALIDATOR */}
      {activeSection === 'G' && (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-cyan-400" />
                G. Dependency Graph & DFS Cycle / Compatibility Validator
              </h3>
              <p className="text-xs text-slate-400">
                Audits circular dependencies, canonical ID alias drift, and missing unregistered targets.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
              <span>Edges: {depReport.totalEdges}</span>
              <span className={depReport.circularChains.length === 0 ? 'text-emerald-400' : 'text-rose-400'}>
                Cycles: {depReport.circularChains.length}
              </span>
              <span className={depReport.aliasMismatches.length === 0 ? 'text-emerald-400' : 'text-amber-400'}>
                Alias Drift: {depReport.aliasMismatches.length}
              </span>
              <span className={depReport.missingDependencies.length === 0 ? 'text-emerald-400' : 'text-amber-400'}>
                Missing: {depReport.missingDependencies.length}
              </span>
            </div>
          </div>

          {depReport.aliasMismatches.length > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-800/50 space-y-2">
              <div className="text-xs font-semibold text-amber-300">
                Detected Dependency Reference Alias Drift ({depReport.aliasMismatches.length})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                {depReport.aliasMismatches.slice(0, 12).map((a, i) => (
                  <div key={i} className="bg-slate-950 px-2.5 py-1.5 rounded border border-slate-800 text-slate-300">
                    {a.componentId}: "{a.declaredId}" → canonical <span className="text-cyan-300">{a.actualCanonicalId}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="overflow-x-auto max-h-[420px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-950 text-slate-400 font-mono uppercase text-[10px] sticky top-0">
                <tr>
                  <th className="p-2.5 border-b border-slate-800">Source</th>
                  <th className="p-2.5 border-b border-slate-800">Declared Target</th>
                  <th className="p-2.5 border-b border-slate-800">Resolved Canonical</th>
                  <th className="p-2.5 border-b border-slate-800">Type</th>
                  <th className="p-2.5 border-b border-slate-800">Resolution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {depEdges.slice(0, 100).map((e) => (
                  <tr key={e.edgeId} className="hover:bg-slate-800/40 font-mono">
                    <td className="p-2 text-cyan-300">{e.sourceId}</td>
                    <td className="p-2 text-slate-300">{e.rawReference}</td>
                    <td className="p-2 text-slate-400">{e.resolvedTargetId || 'UNRESOLVED'}</td>
                    <td className="p-2 text-slate-400">{e.edgeType}</td>
                    <td className="p-2">
                      <span
                        className={
                          e.resolutionStatus === 'RESOLVED' || e.resolutionStatus === 'EXTERNAL_PACKAGE'
                            ? 'text-emerald-400'
                            : e.resolutionStatus === 'ALIAS_MISMATCH'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }
                      >
                        {e.resolutionStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* H. API & CONNECTOR EXPLORER */}
      {activeSection === 'H' && (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-cyan-400" />
            H. Authoritative API & Connector Inventory
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {m2ApiRegistryVault.getAllApis().map((api) => (
              <div key={api.providerId} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-100 text-xs">{api.apiName}</span>
                  <span className="text-[11px] font-mono text-emerald-400">{api.isEnabled ? api.healthStatus : 'DISABLED'}</span>
                </div>
                <div className="text-[11px] font-mono text-cyan-300 truncate">{api.baseUrl}</div>
                <div className="text-xs text-slate-400">
                  {api.providerName} · {api.protocol} · {api.capabilities.join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* J. PERMISSION & SECURITY GOVERNANCE */}
      {activeSection === 'J' && (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Key className="w-4 h-4 text-emerald-400" />
              J. Zero-Trust RBAC & Security Policy Matrix
            </h3>
            <button
              type="button"
              onClick={() => onOpenDeepTab('security-cve')}
              className="text-xs font-mono px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer"
            >
              Open Full CVE & Security Workbench →
            </button>
          </div>
          <div className="overflow-x-auto max-h-[420px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-950 text-slate-400 font-mono uppercase text-[10px]">
                <tr>
                  <th className="p-2.5 border-b border-slate-800">Module / Component</th>
                  <th className="p-2.5 border-b border-slate-800">Required Permissions</th>
                  <th className="p-2.5 border-b border-slate-800">Layer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {allObjects
                  .filter((o) => o.category === 'Modules')
                  .map((m) => (
                    <tr key={m.id} className="hover:bg-slate-800/40">
                      <td className="p-2.5 font-mono text-cyan-300">{m.id} · {m.name}</td>
                      <td className="p-2.5 font-mono text-amber-300">{(m.permissionRequirements || ['VIEWER']).join(', ')}</td>
                      <td className="p-2.5 font-mono text-slate-400">{m.architectureLayer}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* L. LIFECYCLE & VERSION MANAGEMENT */}
      {activeSection === 'L' && (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white">L. Component Lifecycle State Machine (Super Admin Authorized)</h3>
          <form onSubmit={handleLifecycleChange} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs">
            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Component ID</label>
              <input
                type="text"
                value={lcTargetId}
                onChange={(e) => setLcTargetId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Target Lifecycle Status</label>
              <select
                value={lcNextStatus}
                onChange={(e) => setLcNextStatus(e.target.value as GovernanceLifecycleStatus)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 font-mono"
              >
                <option value="REGISTERED">REGISTERED</option>
                <option value="PENDING_INTEGRATION">PENDING_INTEGRATION</option>
                <option value="INTEGRATED">INTEGRATED</option>
                <option value="NON_COMPLIANT">NON_COMPLIANT</option>
                <option value="DEGRADED">DEGRADED</option>
                <option value="DISABLED">DISABLED</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
                <option value="RETIRED">RETIRED</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Audit Reason</label>
              <input
                type="text"
                value={lcReason}
                onChange={(e) => setLcReason(e.target.value)}
                placeholder="Authorized architectural update"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-1.5 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold cursor-pointer"
              >
                Apply Lifecycle State
              </button>
            </div>
          </form>
        </div>
      )}

      {/* N. ARCHITECTURE COMPLIANCE CENTER (Violations, 12-Step Onboarding, Policy Exceptions) */}
      {activeSection === 'N' && (
        <div className="space-y-5">
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  N. Architecture Compliance Violations & Safe Repair
                </h3>
                <p className="text-xs text-slate-400">
                  Safe auto-repair synchronizes metadata projections only; structural/ownership changes generate Super Admin proposals.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSafeAutoRepair}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                Run Safe Metadata Sync & Queue Proposals
              </button>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2">
              {violations.slice(0, 25).map((v) => (
                <div key={v.violationId} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-mono font-semibold text-amber-300">
                      [{v.severity}] {v.componentId} — {v.policyCode}
                    </div>
                    <div className="text-slate-300 mt-0.5">{v.description}</div>
                    <div className="text-slate-500 text-[11px] mt-0.5">Action: {v.recommendedAction}</div>
                  </div>
                  <span className="text-[11px] font-mono shrink-0 text-slate-400">
                    {v.exceptionId ? `EXEMPT (${v.exceptionId})` : v.requiresSuperAdminApproval ? 'ADMIN_APPROVAL_REQ' : 'SAFE_SYNC_ELIGIBLE'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 12-Step Component Onboarding Validator */}
            <form onSubmit={handleOnboardSubmit} className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <PlusCircle className="w-4 h-4 text-cyan-400" />
                Mandatory 12-Step Component Onboarding
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  placeholder="Component ID (e.g. MOD-NEW-LAB)"
                  value={newCompId}
                  onChange={(e) => setNewCompId(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 font-mono"
                />
                <input
                  type="text"
                  placeholder="Display Name"
                  value={newCompName}
                  onChange={(e) => setNewCompName(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200"
                />
                <input
                  type="text"
                  placeholder="Owning Module ID"
                  value={newCompOwner}
                  onChange={(e) => setNewCompOwner(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 font-mono"
                />
                <input
                  type="text"
                  placeholder="Owning Service ID"
                  value={newCompService}
                  onChange={(e) => setNewCompService(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 font-mono"
                />
                <input
                  type="text"
                  placeholder="API Endpoint (e.g. /api/lab)"
                  value={newCompEndpoint}
                  onChange={(e) => setNewCompEndpoint(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 font-mono"
                />
                <input
                  type="text"
                  placeholder="Permission (e.g. SUPER_ADMIN)"
                  value={newCompPerm}
                  onChange={(e) => setNewCompPerm(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 font-mono"
                />
              </div>
              <input
                type="text"
                placeholder="Explicit architectural purpose"
                value={newCompPurpose}
                onChange={(e) => setNewCompPurpose(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold cursor-pointer"
              >
                Execute 12-Step Onboarding Protocol
              </button>
              {lastOnboardingSteps.length > 0 && (
                <div className="pt-2 grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                  {lastOnboardingSteps.map((s) => (
                    <div key={s.stepNumber} className="px-2 py-1 rounded bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <span className="truncate">{s.label}</span>
                      <span className={s.status === 'PASSED' ? 'text-emerald-400' : s.status === 'FAILED' ? 'text-rose-400' : 'text-slate-500'}>
                        {s.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </form>

            {/* Policy Exception Manager */}
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <FileCheck className="w-4 h-4 text-amber-400" />
                Versioned Governance Policy Exceptions
              </div>
              <form onSubmit={handleGrantException} className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Component ID (e.g. MOD-DASH)"
                    value={excTargetId}
                    onChange={(e) => setExcTargetId(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 font-mono"
                  />
                  <input
                    type="text"
                    placeholder="Policy Code"
                    value={excPolicyCode}
                    onChange={(e) => setExcPolicyCode(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 font-mono"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Scope & Rationale (Super Admin documented justification)"
                  value={excRationale}
                  onChange={(e) => setExcRationale(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer"
                >
                  Grant Audited Exception
                </button>
              </form>
              <div className="max-h-40 overflow-y-auto space-y-1.5">
                {exceptions.map((exc) => (
                  <div key={exc.exceptionId} className="p-2 rounded bg-slate-950 border border-slate-800 flex items-center justify-between font-mono">
                    <div>
                      <span className="text-amber-300">{exc.targetComponentId}</span> · {exc.policyCode} (v{exc.version})
                    </div>
                    <span className="text-emerald-400">{exc.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* O. DIAGNOSTIC & ERROR CENTER (Crashed Centre Integration) */}
      {activeSection === 'O' && (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              O. Diagnostic & Error Center (Crashed Centre Integration)
            </h3>
            <button
              type="button"
              onClick={() => onNavigateToTab('crashed-centre')}
              className="text-xs font-mono px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer"
            >
              Open Crashed Centre Module →
            </button>
          </div>
          <div className="space-y-2">
            {m2CrashedCentreService.getProblems().map((p) => (
              <div key={p.problemId} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-semibold text-slate-200">{p.componentName} ({p.componentId})</div>
                  <div className="text-slate-400 mt-0.5">{p.errorMessage}</div>
                </div>
                <span className="font-mono text-amber-300">{p.status} · {p.severity}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* P. CHANGE HISTORY & AUDIT CENTER */}
      {activeSection === 'P' && (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-cyan-400" />
            P. Governance Change History & Architecture Audit Ledger
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2 max-h-96 overflow-y-auto">
              <div className="text-[11px] font-mono uppercase text-slate-400">Universal Governance Events</div>
              {auditLedger.length === 0 ? (
                <div className="text-xs text-slate-500 p-3 bg-slate-950 rounded-lg border border-slate-800">
                  No governance mutations recorded yet in this session.
                </div>
              ) : (
                auditLedger.map((a) => (
                  <div key={a.auditId} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-cyan-300">{a.action} · {a.targetComponentId}</span>
                      <span className={a.outcome === 'SUCCESS' ? 'text-emerald-400' : 'text-rose-400'}>{a.outcome}</span>
                    </div>
                    <div className="text-slate-300 mt-0.5">{a.details}</div>
                    <div className="text-slate-500 text-[10px] font-mono mt-0.5">{a.actorId} ({a.actorRole}) · {a.timestamp}</div>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              <div className="text-[11px] font-mono uppercase text-slate-400">Authoritative Registry Lock Audit Logs</div>
              {lockAuditLogs.map((l) => (
                <div key={l.auditId} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-indigo-300">{l.action}</span>
                    <span className={l.outcome === 'ALLOWED' || l.outcome === 'LOCKED' || l.outcome === 'RECOVERED' ? 'text-emerald-400' : 'text-rose-400'}>
                      {l.outcome}
                    </span>
                  </div>
                  <div className="text-slate-300 mt-0.5">{l.details}</div>
                  <div className="text-slate-500 text-[10px] font-mono mt-0.5">{l.actor} · {l.timestamp}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Q. SYSTEM LOCK & RECOVERY MANAGEMENT */}
      {activeSection === 'Q' && (
        <div className="space-y-5">
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {lockState === 'NORMAL_LOCKED' ? (
                  <Lock className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Unlock className="w-5 h-5 text-amber-400" />
                )}
                <div>
                  <h3 className="text-sm font-bold text-white">Q. Authoritative Architecture Lock & Recovery Center</h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Lock State: {lockState} · Manifest Signature: {manifestVerify.valid ? 'VERIFIED' : 'INVALID'} · Mode: {authorityStatus.architectureVersion}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRunIntegrity}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-mono border border-slate-700 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Run Integrity Check
                </button>
                {lockState !== 'NORMAL_LOCKED' && (
                  <button
                    type="button"
                    onClick={handleRelock}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Re-Lock Architecture
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Recovery Checkpoints */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
                <div className="font-semibold text-slate-200">Architecture Recovery Checkpoints ({checkpoints.length})</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Checkpoint label..."
                    value={checkpointLabel}
                    onChange={(e) => setCheckpointLabel(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200"
                  />
                  <button
                    type="button"
                    onClick={handleCreateCheckpoint}
                    className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold cursor-pointer"
                  >
                    Create Checkpoint
                  </button>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-1.5">
                  {checkpoints.map((cp) => (
                    <div key={cp.checkpointId} className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between font-mono">
                      <div>
                        <div className="text-cyan-300">{cp.reason}</div>
                        <div className="text-[10px] text-slate-500">{cp.checkpointId} · {cp.createdAt}</div>
                      </div>
                      <span className="text-emerald-400">{cp.verified ? 'VERIFIED' : 'UNVERIFIED'}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Controlled Maintenance Unlock */}
              <form onSubmit={handleEnterMaintenance} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5 text-xs">
                <div className="font-semibold text-slate-200">Authorized Maintenance Unlock Gate</div>
                <input
                  type="text"
                  placeholder="Maintenance reason (required)"
                  value={maintReason}
                  onChange={(e) => setMaintReason(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200"
                />
                <input
                  type="text"
                  placeholder="Change description"
                  value={maintDesc}
                  onChange={(e) => setMaintDesc(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200"
                />
                <input
                  type="text"
                  placeholder="Impact assessment"
                  value={maintImpact}
                  onChange={(e) => setMaintImpact(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer"
                >
                  Enter Maintenance Mode
                </button>
              </form>
            </div>

            {integrityHistory.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono uppercase text-slate-400">Recent Integrity Verifications</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                  {integrityHistory.slice(0, 4).map((h) => (
                    <div key={h.checkId} className="p-2.5 rounded bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <span className="text-slate-300 truncate">{h.checkId} · v{h.architectureVersion}</span>
                      <span className={h.overallHealthy ? 'text-emerald-400' : 'text-rose-400'}>
                        {h.overallHealthy ? 'HEALTHY' : 'ALERT'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
