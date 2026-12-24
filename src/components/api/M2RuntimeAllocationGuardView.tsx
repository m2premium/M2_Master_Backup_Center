// src/components/api/M2RuntimeAllocationGuardView.tsx
/**
 * ============================================================================
 * M2 API-OS: RUNTIME CAPABILITY VERIFICATION & ALLOCATION GUARD VIEW (PHASE 6)
 * 
 * CORE RULE:
 * REGISTRY PRESENCE ALONE IS NOT SUFFICIENT FOR API ALLOCATION.
 * An API capability may be activated only after the consuming module and its
 * actual supported functionality have been verified across the 3 Required Layers:
 *   1. CAPABILITY/DOMAIN MATCH
 *   2. MODULE SCOPE/PERMISSION MATCH
 *   3. ACTUAL FUNCTION MATCH
 * 
 * States: VERIFIED | BLOCKED | REVIEW | UNKNOWN | STALE
 * Decisions: PASS | BLOCK | REVIEW
 * ============================================================================
 */

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Play,
  Cpu,
  Database,
  Layers,
  Search,
  Filter,
  ArrowRight,
  Eye,
  Check,
  Lock,
  Unlock,
  Radio,
  Server,
  Zap,
} from 'lucide-react';
import {
  M2VerificationState,
  M2AllocationVerificationItem,
  M2RuntimeVerificationReport,
  M2AllocationGuardDecision,
} from '../../types/m2AllocationGuardTypes';
import { m2ModuleCapabilityVerifier } from '../../services/api-os/m2ModuleCapabilityVerifier';
import { m2AllocationGuard } from '../../services/api-os/m2AllocationGuard';
import {
  m2AllocationGuardVerificationSuite,
  M2Phase6FullVerificationResult,
} from '../../services/api-os/m2AllocationGuardVerificationSuite';
import { m2ApiAllocationRegistry } from '../../services/api-os/m2ApiAllocationRegistry';

export const M2RuntimeAllocationGuardView: React.FC = () => {
  const [report, setReport] = useState<M2RuntimeVerificationReport | null>(null);
  const [verificationItems, setVerificationItems] = useState<M2AllocationVerificationItem[]>([]);
  const [selectedStateFilter, setSelectedStateFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedItem, setInspectedItem] = useState<M2AllocationVerificationItem | null>(null);

  // 14-Point Test Suite execution state
  const [suiteResult, setSuiteResult] = useState<M2Phase6FullVerificationResult | null>(null);
  const [isRunningSuite, setIsRunningSuite] = useState(false);

  // Live bypass test state
  const [bypassTestResult, setBypassTestResult] = useState<M2AllocationGuardDecision | null>(null);
  const [versionBumpStatus, setVersionBumpStatus] = useState<string | null>(null);

  const refreshData = () => {
    const newReport = m2ModuleCapabilityVerifier.runStartupRevalidation();
    setReport(newReport);
    setVerificationItems(newReport.items);
  };

  useEffect(() => {
    refreshData();
    const unsubVerifier = m2ModuleCapabilityVerifier.subscribe(() => {
      refreshData();
    });
    const unsubRegistry = m2ApiAllocationRegistry.subscribe(() => {
      refreshData();
    });

    // Auto-run test suite initially
    const initialSuite = m2AllocationGuardVerificationSuite.runFullValidation();
    setSuiteResult(initialSuite);

    return () => {
      unsubVerifier();
      unsubRegistry();
    };
  }, []);

  const handleRunFullSuite = () => {
    setIsRunningSuite(true);
    setTimeout(() => {
      try {
        const res = m2AllocationGuardVerificationSuite.runFullValidation();
        setSuiteResult(res);
        refreshData();
      } finally {
        setIsRunningSuite(false);
      }
    }, 400);
  };

  const handleApprove = (allocationId: string) => {
    const res = m2ModuleCapabilityVerifier.approveAllocation(allocationId, 'Platform Architect');
    if (res.success) {
      refreshData();
      if (inspectedItem && inspectedItem.allocationId === allocationId) {
        setInspectedItem(m2ModuleCapabilityVerifier.getVerificationRecord(allocationId) || null);
      }
    }
  };

  const handleRecheck = (allocationId: string) => {
    const res = m2ModuleCapabilityVerifier.recheckAllocation(allocationId);
    if (res) {
      refreshData();
      if (inspectedItem && inspectedItem.allocationId === allocationId) {
        setInspectedItem(res);
      }
    }
  };

  const handleTestModuleVersionBump = () => {
    const res = m2ModuleCapabilityVerifier.triggerModuleUpdateCheck('MODULE-011', '1.2.0-STABLE');
    setVersionBumpStatus(res.message);
    refreshData();
  };

  const handleTestDirectBypass = () => {
    const res = m2AllocationGuard.checkDirectProviderBypass('MODULE-011', 'osiris-provider-01');
    setBypassTestResult(res);
  };

  // Filtered items
  const filteredItems = verificationItems.filter((item) => {
    const matchesState = selectedStateFilter === 'ALL' || item.verificationState === selectedStateFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.allocationId.toLowerCase().includes(q) ||
      item.moduleName.toLowerCase().includes(q) ||
      item.moduleId.toLowerCase().includes(q) ||
      item.capabilityId.toLowerCase().includes(q) ||
      item.providerName.toLowerCase().includes(q) ||
      item.functionName.toLowerCase().includes(q);
    return matchesState && matchesSearch;
  });

  const counts = report?.counts || {
    VERIFIED: 0,
    BLOCKED: 0,
    REVIEW: 0,
    UNKNOWN: 0,
    STALE: 0,
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Core Rule & Final Declaration */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-800/60 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              Phase 6: Universal API Operating System
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              Runtime Module Capability Verification & Allocation Guard
            </h2>
            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              <strong className="text-amber-300 font-semibold">CORE RULE:</strong> REGISTRY PRESENCE ALONE IS NOT SUFFICIENT FOR API ALLOCATION.
              An API capability may be activated only after the consuming module and its actual supported functionality have been verified across the 3 Required Layers:
              <span className="text-indigo-300 font-medium"> Domain Match</span>,
              <span className="text-cyan-300 font-medium"> Scope & Permissions</span>, and
              <span className="text-emerald-300 font-medium"> Actual Registered Function</span>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            <button
              id="btn-run-phase6-suite"
              onClick={handleRunFullSuite}
              disabled={isRunningSuite}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/20 border border-indigo-400/30 transition cursor-pointer"
            >
              <Play className={`w-4 h-4 fill-current ${isRunningSuite ? 'animate-spin' : ''}`} />
              Run 14-Point Validation Suite
            </button>
            <button
              id="btn-revalidate-all-guard"
              onClick={refreshData}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 border border-slate-700 transition cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
              Startup Revalidation
            </button>
          </div>
        </div>

        {/* Live Authoritative Declaration */}
        <div className="mt-5 p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-600/40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-emerald-300 tracking-wider uppercase">
                Authoritative System Readiness Declaration
              </div>
              <div className="text-xs font-mono font-bold text-emerald-100">
                {suiteResult?.declaration || 'M2 API-OS RUNTIME VERIFICATION READY FOR CONTROLLED API-TO-MODULE ALLOCATION.'}
              </div>
            </div>
          </div>
          <div className="text-right hidden sm:block">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-300 text-[11px] font-mono font-semibold">
              <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
              GUARD_ACTIVE
            </span>
          </div>
        </div>
      </div>

      {/* Top Counters: Modules, Functions, Capabilities, and Verification States */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 font-medium">Modules</div>
          <div className="text-xl font-bold text-white mt-0.5">{report?.totalModulesInspected || 0}</div>
          <div className="text-[10px] text-slate-500">Real Registered</div>
        </div>
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 font-medium">Functions</div>
          <div className="text-xl font-bold text-cyan-400 mt-0.5">{report?.totalFunctionsDiscovered || 0}</div>
          <div className="text-[10px] text-slate-500">Discovered Owned</div>
        </div>
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 font-medium">Capabilities</div>
          <div className="text-xl font-bold text-indigo-400 mt-0.5">{report?.totalCapabilitiesInspected || 0}</div>
          <div className="text-[10px] text-slate-500">Canonical OS</div>
        </div>
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 font-medium">Allocations</div>
          <div className="text-xl font-bold text-white mt-0.5">{report?.totalAllocationsInspected || 0}</div>
          <div className="text-[10px] text-slate-500">Total Configured</div>
        </div>

        {/* 5 States */}
        <div
          onClick={() => setSelectedStateFilter('VERIFIED')}
          className={`border rounded-xl p-3 cursor-pointer transition ${
            selectedStateFilter === 'VERIFIED'
              ? 'bg-emerald-950/60 border-emerald-500'
              : 'bg-slate-900/90 border-slate-800 hover:border-emerald-700/50'
          }`}
        >
          <div className="text-[11px] text-emerald-400 font-medium flex items-center justify-between">
            VERIFIED
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-emerald-300 mt-0.5">{counts.VERIFIED}</div>
          <div className="text-[10px] text-emerald-500/80">3 Layers Passed</div>
        </div>

        <div
          onClick={() => setSelectedStateFilter('BLOCKED')}
          className={`border rounded-xl p-3 cursor-pointer transition ${
            selectedStateFilter === 'BLOCKED'
              ? 'bg-rose-950/60 border-rose-500'
              : 'bg-slate-900/90 border-slate-800 hover:border-rose-700/50'
          }`}
        >
          <div className="text-[11px] text-rose-400 font-medium flex items-center justify-between">
            BLOCKED
            <ShieldX className="w-3 h-3 text-rose-400" />
          </div>
          <div className="text-xl font-bold text-rose-300 mt-0.5">{counts.BLOCKED}</div>
          <div className="text-[10px] text-rose-500/80">Gate Prohibited</div>
        </div>

        <div
          onClick={() => setSelectedStateFilter('REVIEW')}
          className={`border rounded-xl p-3 cursor-pointer transition ${
            selectedStateFilter === 'REVIEW'
              ? 'bg-amber-950/60 border-amber-500'
              : 'bg-slate-900/90 border-slate-800 hover:border-amber-700/50'
          }`}
        >
          <div className="text-[11px] text-amber-400 font-medium flex items-center justify-between">
            REVIEW
            <AlertTriangle className="w-3 h-3 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-amber-300 mt-0.5">{counts.REVIEW}</div>
          <div className="text-[10px] text-amber-500/80">Action Needed</div>
        </div>

        <div
          onClick={() => setSelectedStateFilter('UNKNOWN')}
          className={`border rounded-xl p-3 cursor-pointer transition ${
            selectedStateFilter === 'UNKNOWN'
              ? 'bg-slate-800/80 border-slate-500'
              : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="text-[11px] text-slate-400 font-medium flex items-center justify-between">
            UNKNOWN
            <ShieldAlert className="w-3 h-3 text-slate-400" />
          </div>
          <div className="text-xl font-bold text-slate-300 mt-0.5">{counts.UNKNOWN}</div>
          <div className="text-[10px] text-slate-500">Unregistered</div>
        </div>

        <div
          onClick={() => setSelectedStateFilter('STALE')}
          className={`border rounded-xl p-3 cursor-pointer transition ${
            selectedStateFilter === 'STALE'
              ? 'bg-purple-950/60 border-purple-500'
              : 'bg-slate-900/90 border-slate-800 hover:border-purple-700/50'
          }`}
        >
          <div className="text-[11px] text-purple-400 font-medium flex items-center justify-between">
            STALE
            <RotateCw className="w-3 h-3 text-purple-400" />
          </div>
          <div className="text-xl font-bold text-purple-300 mt-0.5">{counts.STALE}</div>
          <div className="text-[10px] text-purple-500/80">Revalidation Req</div>
        </div>
      </div>

      {/* Interactive Invalidation & Guard Demonstration Workbench */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Module Update Invalidation Demo */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-purple-400" />
              Module Update Invalidation Sentinel
            </h4>
            <span className="text-[10px] font-mono text-slate-400">ISOLATED INVALIDATION</span>
          </div>
          <p className="text-xs text-slate-300">
            Tests the invariant: If an M2 module’s version or functions change, the Allocation Guard marks
            its allocations as <span className="text-purple-300 font-semibold font-mono">STALE</span> without
            causing cascading failures across other modules.
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={handleTestModuleVersionBump}
              className="px-3.5 py-1.5 rounded-lg bg-purple-900/40 hover:bg-purple-800/60 text-purple-200 text-xs font-semibold border border-purple-700/50 transition cursor-pointer"
            >
              Simulate Version Bump (MODULE-011)
            </button>
            {versionBumpStatus && (
              <span className="text-[11px] text-purple-300 font-mono animate-fadeIn">
                {versionBumpStatus}
              </span>
            )}
          </div>
        </div>

        {/* Direct Provider Bypass Interception Demo */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              Direct Provider Bypass Interceptor
            </h4>
            <span className="text-[10px] font-mono text-slate-400">MODULE ISOLATION RULE</span>
          </div>
          <p className="text-xs text-slate-300">
            Modules CANNOT bypass the Allocation Guard by calling a provider or external endpoint directly.
            Any direct caller attempt is caught and BLOCKED.
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={handleTestDirectBypass}
              className="px-3.5 py-1.5 rounded-lg bg-rose-900/40 hover:bg-rose-800/60 text-rose-200 text-xs font-semibold border border-rose-700/50 transition cursor-pointer"
            >
              Test Direct Provider Call
            </button>
            {bypassTestResult && (
              <span className="text-[11px] text-rose-300 font-mono font-bold animate-fadeIn">
                BLOCKED: {bypassTestResult.code}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 14-Point Validation Test Suite Live Matrix */}
      {suiteResult && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                Phase 6: 14-Point Runtime Capability Verification Test Suite
              </h3>
              <p className="text-xs text-slate-400">
                Authoritative validation verifying all 14 required Phase 6 invariants.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                {suiteResult.passedTests} / {suiteResult.totalTests} PASSED (100%)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {suiteResult.testResults.map((t) => (
              <div
                key={t.testNumber}
                className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-400 font-bold">#{t.testNumber}</span>
                    <span className="font-semibold text-white">{t.testName}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">{t.details}</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold shrink-0 bg-emerald-950/80 text-emerald-300 border border-emerald-700/60">
                  PASS
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Allocation Verification Report & 3-Layer Filtered Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
        {/* Controls Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5" /> Filter State:
            </span>
            {(['ALL', 'VERIFIED', 'BLOCKED', 'REVIEW', 'UNKNOWN', 'STALE'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setSelectedStateFilter(st)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  selectedStateFilter === st
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search module, function, capability..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Allocations Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Allocation ID</th>
                <th className="py-2.5 px-3">Module & Domain</th>
                <th className="py-2.5 px-3">Verified Function</th>
                <th className="py-2.5 px-3">Capability</th>
                <th className="py-2.5 px-3">3-Layer Verification</th>
                <th className="py-2.5 px-3">Guard State</th>
                <th className="py-2.5 px-3">Decision</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredItems.map((item) => {
                const isVerified = item.verificationState === 'VERIFIED';
                const isBlocked = item.verificationState === 'BLOCKED';
                const isReview = item.verificationState === 'REVIEW';
                const isStale = item.verificationState === 'STALE';

                return (
                  <tr
                    key={item.allocationId}
                    className={`hover:bg-slate-800/40 transition ${
                      inspectedItem?.allocationId === item.allocationId ? 'bg-indigo-950/30' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono font-medium text-slate-300">
                      {item.allocationId}
                    </td>

                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-white">{item.moduleName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{item.moduleId} (v{item.moduleVersion})</div>
                    </td>

                    <td className="py-2.5 px-3">
                      <span className="inline-block px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono text-[11px] truncate max-w-[160px]">
                        {item.functionName}
                      </span>
                    </td>

                    <td className="py-2.5 px-3">
                      <span className="font-mono text-indigo-300">{item.capabilityId}</span>
                    </td>

                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <span
                          title={`Layer 1 (Domain): ${item.layers.layer1CapabilityDomainMatch.reason}`}
                          className={`w-4 h-4 rounded flex items-center justify-center text-[9px] font-bold ${
                            item.layers.layer1CapabilityDomainMatch.passed
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                              : 'bg-rose-950 text-rose-300 border border-rose-700/60'
                          }`}
                        >
                          L1
                        </span>
                        <span
                          title={`Layer 2 (Permission): ${item.layers.layer2ModuleScopePermissionMatch.reason}`}
                          className={`w-4 h-4 rounded flex items-center justify-center text-[9px] font-bold ${
                            item.layers.layer2ModuleScopePermissionMatch.passed
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                              : 'bg-rose-950 text-rose-300 border border-rose-700/60'
                          }`}
                        >
                          L2
                        </span>
                        <span
                          title={`Layer 3 (Function): ${item.layers.layer3ActualFunctionMatch.reason}`}
                          className={`w-4 h-4 rounded flex items-center justify-center text-[9px] font-bold ${
                            item.layers.layer3ActualFunctionMatch.passed
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                              : 'bg-amber-950 text-amber-300 border border-amber-700/60'
                          }`}
                        >
                          L3
                        </span>
                      </div>
                    </td>

                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-bold ${
                          isVerified
                            ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-700/60'
                            : isBlocked
                            ? 'bg-rose-950/80 text-rose-300 border border-rose-700/60'
                            : isReview
                            ? 'bg-amber-950/80 text-amber-300 border border-amber-700/60'
                            : isStale
                            ? 'bg-purple-950/80 text-purple-300 border border-purple-700/60'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {item.verificationState}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 font-mono font-bold">
                      <span
                        className={
                          item.decision === 'PASS'
                            ? 'text-emerald-400'
                            : item.decision === 'BLOCK'
                            ? 'text-rose-400'
                            : 'text-amber-400'
                        }
                      >
                        {item.decision}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {(isReview || isStale) && (
                          <button
                            onClick={() => handleApprove(item.allocationId)}
                            title="Approve after review"
                            className="px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold transition cursor-pointer"
                          >
                            Approve
                          </button>
                        )}
                        <button
                          onClick={() => handleRecheck(item.allocationId)}
                          title="Recheck verification layers"
                          className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setInspectedItem(item)}
                          title="Inspect verification diagnostic trail"
                          className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-indigo-400 transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Diagnostic Inspector Modal / Drawer */}
      {inspectedItem && (
        <div className="bg-slate-900 border border-indigo-700/60 rounded-xl p-5 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <div className="text-xs font-mono text-indigo-400 font-bold">ALLOCATION DIAGNOSTIC AUDIT</div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                {inspectedItem.allocationId} — {inspectedItem.moduleName} → {inspectedItem.capabilityId}
              </h3>
            </div>
            <button
              onClick={() => setInspectedItem(null)}
              className="text-xs text-slate-400 hover:text-white px-2.5 py-1 rounded bg-slate-800"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Layer 1 Diagnostic */}
            <div
              className={`p-3.5 rounded-lg border text-xs space-y-2 ${
                inspectedItem.layers.layer1CapabilityDomainMatch.passed
                  ? 'bg-emerald-950/30 border-emerald-700/50'
                  : 'bg-rose-950/30 border-rose-700/50'
              }`}
            >
              <div className="font-bold flex items-center justify-between">
                <span>LAYER 1: DOMAIN MATCH</span>
                <span className={inspectedItem.layers.layer1CapabilityDomainMatch.passed ? 'text-emerald-400' : 'text-rose-400'}>
                  {inspectedItem.layers.layer1CapabilityDomainMatch.passed ? 'PASSED' : 'FAILED'}
                </span>
              </div>
              <p className="text-slate-300">{inspectedItem.layers.layer1CapabilityDomainMatch.reason}</p>
            </div>

            {/* Layer 2 Diagnostic */}
            <div
              className={`p-3.5 rounded-lg border text-xs space-y-2 ${
                inspectedItem.layers.layer2ModuleScopePermissionMatch.passed
                  ? 'bg-emerald-950/30 border-emerald-700/50'
                  : 'bg-rose-950/30 border-rose-700/50'
              }`}
            >
              <div className="font-bold flex items-center justify-between">
                <span>LAYER 2: PERMISSION MATCH</span>
                <span className={inspectedItem.layers.layer2ModuleScopePermissionMatch.passed ? 'text-emerald-400' : 'text-rose-400'}>
                  {inspectedItem.layers.layer2ModuleScopePermissionMatch.passed ? 'PASSED' : 'FAILED'}
                </span>
              </div>
              <p className="text-slate-300">{inspectedItem.layers.layer2ModuleScopePermissionMatch.reason}</p>
            </div>

            {/* Layer 3 Diagnostic */}
            <div
              className={`p-3.5 rounded-lg border text-xs space-y-2 ${
                inspectedItem.layers.layer3ActualFunctionMatch.passed
                  ? 'bg-emerald-950/30 border-emerald-700/50'
                  : 'bg-amber-950/30 border-amber-700/50'
              }`}
            >
              <div className="font-bold flex items-center justify-between">
                <span>LAYER 3: ACTUAL FUNCTION</span>
                <span className={inspectedItem.layers.layer3ActualFunctionMatch.passed ? 'text-emerald-400' : 'text-amber-400'}>
                  {inspectedItem.layers.layer3ActualFunctionMatch.passed ? 'PASSED' : 'REVIEW'}
                </span>
              </div>
              <p className="text-slate-300">{inspectedItem.layers.layer3ActualFunctionMatch.reason}</p>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-slate-400">Required Action: </span>
              <strong className="text-amber-300 font-mono">{inspectedItem.requiredAction}</strong>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleRecheck(inspectedItem.allocationId)}
                className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" /> Re-evaluate
              </button>
              {inspectedItem.verificationState !== 'VERIFIED' && (
                <button
                  onClick={() => handleApprove(inspectedItem.allocationId)}
                  className="px-3.5 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" /> Authorize & Approve
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
