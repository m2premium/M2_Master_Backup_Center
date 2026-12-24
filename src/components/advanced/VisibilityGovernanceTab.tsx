// src/components/advanced/VisibilityGovernanceTab.tsx
// ============================================================================
// M2 MASTER — VISIBILITY ENGINE & UI CLEANLINESS GOVERNANCE TAB (CMD 7)
// Authoritative Advanced & System tab for inspecting and administering UI cleanliness
// ============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  SlidersHorizontal,
  Layers,
  Eye,
  EyeOff,
  Search,
  Filter,
  Check,
  Info,
  Terminal,
  Activity,
  Boxes,
} from 'lucide-react';
import { m2VisibilityEngine } from '../../services/m2VisibilityEngine';
import {
  M2UiCleanlinessPolicy,
  M2UiCleanerProfile,
  M2ModuleCleanlinessAudit,
} from '../../types/m2VisibilityTypes';

export const VisibilityGovernanceTab: React.FC = () => {
  const [policy, setPolicy] = useState<M2UiCleanlinessPolicy>(() =>
    m2VisibilityEngine.getUiCleanlinessPolicy()
  );
  const [auditList, setAuditList] = useState<M2ModuleCleanlinessAudit[]>(() =>
    m2VisibilityEngine.getModuleCleanlinessAudit()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    const unsub = m2VisibilityEngine.subscribe((state) => {
      if (state.cleanlinessPolicy) {
        setPolicy({ ...state.cleanlinessPolicy });
      } else {
        setPolicy(m2VisibilityEngine.getUiCleanlinessPolicy());
      }
      setAuditList(m2VisibilityEngine.getModuleCleanlinessAudit());
    });
    return unsub;
  }, []);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleProfileChange = (profile: M2UiCleanerProfile) => {
    m2VisibilityEngine.setUiCleanerProfile(profile);
    showToast(`Active Profile updated to ${profile}`);
  };

  const handleToggle = (key: keyof M2UiCleanlinessPolicy) => {
    const current = !!policy[key];
    m2VisibilityEngine.updateUiCleanlinessPolicy({ [key]: !current });
    showToast(`Toggled ${String(key)}: ${!current ? 'ENABLED' : 'DISABLED'}`);
  };

  const handleReset = () => {
    m2VisibilityEngine.resetUiCleanlinessPolicy();
    showToast('UI Cleanliness Policy reset to defaults.');
  };

  const filteredAudits = useMemo(() => {
    return auditList.filter((a) => {
      const matchesSearch =
        !searchQuery.trim() ||
        a.moduleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.moduleId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (a.notes && a.notes.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesFilter = filterStatus === 'ALL' || a.status === filterStatus;
      return matchesSearch && matchesFilter;
    });
  }, [auditList, searchQuery, filterStatus]);

  const auditStats = useMemo(() => {
    const compliant = auditList.filter((a) => a.status === 'COMPLIANT').length;
    const exempt = auditList.filter((a) => a.status === 'EXEMPT_TECHNICAL_TOOL').length;
    const needsCleaning = auditList.filter((a) => a.status === 'NEEDS_CLEANING').length;
    return { compliant, exempt, needsCleaning, total: auditList.length };
  }, [auditList]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black font-mono uppercase tracking-widest bg-cyan-500/20 text-cyan-300 px-2.5 py-0.5 rounded border border-cyan-500/40">
              ADVANCED & SYSTEM · UNIVERSAL GOVERNANCE
            </span>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 font-mono">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Policy v{policy.policyVersion} Active
            </span>
          </div>
          <h2 className="text-lg font-black text-white">
            M2 Visibility Engine & UI Cleanliness Governance
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-3xl">
            Authoritative platform-wide governance policy enforcing clean, user-focused normal UI
            while preserving 100% of internal execution logic, technical verification, and diagnostic traces.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Policy</span>
          </button>
        </div>
      </div>

      {notification && (
        <div className="p-3 rounded-xl bg-cyan-950/80 border border-cyan-500/60 text-cyan-200 text-xs font-mono shadow-md flex items-center gap-2">
          <Info className="w-4 h-4 text-cyan-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* Policy Profile Switcher & Global Toggles */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Profile Card */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
              <span>Active UI Profile</span>
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
              {policy.activeProfile}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Select standard presentation mode for all registered modules across the platform.
          </p>
          <div className="space-y-1.5 pt-1">
            {[
              {
                id: 'CLEAN_NORMAL',
                label: 'Clean Normal (Recommended)',
                desc: 'Hides internal steps and raw traces. Shows clean results.',
              },
              {
                id: 'DIAGNOSTIC_ADVANCED',
                label: 'Diagnostic Advanced',
                desc: 'Exposes step details and execution progress for troubleshooting.',
              },
              {
                id: 'DEVELOPER',
                label: 'Developer Unfiltered',
                desc: 'All internal diagnostic details and metadata visible.',
              },
            ].map((p) => {
              const isSelected = policy.activeProfile === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleProfileChange(p.id as M2UiCleanerProfile)}
                  className={`w-full text-left p-2.5 rounded-lg border transition-all text-xs cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-950/60 border-cyan-500 text-white font-semibold'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{p.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 font-normal">{p.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Global Policy Toggles */}
        <div className="lg:col-span-2 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Universal Governance Policy Rules</span>
          </h3>
          <p className="text-xs text-slate-400">
            Granular controls governing what details appear in normal user interfaces.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {[
              {
                key: 'hideDeveloperTools' as const,
                title: 'Hide Developer & Internal Tools',
                desc: 'Conceals dev-only tabs, debug tools, and test tags from normal user screens.',
              },
              {
                key: 'hideDeviceResolutionSelectors' as const,
                title: 'Hide Device Resolution Selectors',
                desc: 'Runs 100% fluid auto-adaptation without requiring manual device presets.',
              },
              {
                key: 'hideDiagnosticOverlays' as const,
                title: 'Hide Diagnostic Overlays',
                desc: 'Conceals layout audit pills and raw diagnostic badges from ordinary users.',
              },
              {
                key: 'autoScreenAdaptationEnabled' as const,
                title: 'Automatic Screen Adaptation',
                desc: 'Automatically detects screen dimensions, safe areas, and breakpoints in the background.',
              },
              {
                key: 'hideInternalExecutionSteps' as const,
                title: 'Hide Internal Execution Steps',
                desc: 'Prevents display of internal Step 1, Step 2 lists in normal views.',
              },
              {
                key: 'hideInternalWorkflowStages' as const,
                title: 'Hide Workflow Pipelines',
                desc: 'Encapsulates multi-stage pipelines behind clean status cards.',
              },
              {
                key: 'hideTechnicalMetadata' as const,
                title: 'Hide Technical Metadata',
                desc: 'Removes non-actionable internal UUIDs and redundant identifiers.',
              },
              {
                key: 'hideRedundantCards' as const,
                title: 'Hide Redundant Cards',
                desc: 'Collapses intermediate helper cards while keeping data active.',
              },
              {
                key: 'hideRawDiagnosticLogs' as const,
                title: 'Hide Raw Diagnostic Logs',
                desc: 'Keeps verbose logs in Advanced & System instead of normal UI.',
              },
              {
                key: 'allowEducationalStepLists' as const,
                title: 'Allow Educational Steps & Guides',
                desc: 'Preserves user-facing tutorials, checklists, and documentation.',
              },
            ].map((rule) => {
              const val = !!policy[rule.key];
              return (
                <div
                  key={rule.key}
                  className="p-3 rounded-lg border border-slate-800 bg-slate-950/60 flex items-start justify-between gap-3"
                >
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-xs font-bold text-slate-200 block truncate">{rule.title}</span>
                    <p className="text-[11px] text-slate-400">{rule.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggle(rule.key)}
                    className={`px-2 py-1 rounded text-[10px] font-mono font-bold uppercase transition-colors shrink-0 cursor-pointer ${
                      val
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {val ? 'ENFORCED' : 'OFF'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Module Cleanliness Audit Matrix */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Boxes className="w-4 h-4 text-cyan-400" />
              <span>Platform-Wide Module Cleanliness Audit</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live inspection of all {auditStats.total} registered modules against the Universal Visibility Contract.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
              {auditStats.compliant} Compliant
            </span>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-800/60">
              {auditStats.exempt} Exempt Tools
            </span>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5">
          <div className="relative flex-1 w-full">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search module name or ID..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {['ALL', 'COMPLIANT', 'EXEMPT_TECHNICAL_TOOL'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-2.5 py-1 text-xs font-mono rounded-lg transition-colors cursor-pointer ${
                  filterStatus === st
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {st === 'ALL' ? 'All' : st === 'COMPLIANT' ? 'Compliant' : 'Exempt'}
              </button>
            ))}
          </div>
        </div>

        {/* Audit List Table */}
        <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/40">
          <div className="grid grid-cols-12 gap-2 p-3 bg-slate-950 border-b border-slate-800 text-[11px] font-mono text-slate-400 uppercase tracking-wider">
            <div className="col-span-3">Module ID</div>
            <div className="col-span-4">Module Name</div>
            <div className="col-span-2 text-center">Status</div>
            <div className="col-span-3">Governance Notes</div>
          </div>

          <div className="divide-y divide-slate-800/80 max-h-96 overflow-y-auto">
            {filteredAudits.map((item) => (
              <div
                key={item.moduleId}
                className="grid grid-cols-12 gap-2 p-3 text-xs items-center hover:bg-slate-900/60 transition-colors"
              >
                <div className="col-span-3 font-mono font-semibold text-cyan-400 truncate">
                  {item.moduleId}
                </div>
                <div className="col-span-4 font-medium text-slate-200 truncate">
                  {item.moduleName}
                </div>
                <div className="col-span-2 text-center">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase ${
                      item.status === 'COMPLIANT'
                        ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60'
                        : item.status === 'EXEMPT_TECHNICAL_TOOL'
                        ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-800/60'
                        : 'bg-amber-950/80 text-amber-300 border border-amber-800/60'
                    }`}
                  >
                    {item.status === 'COMPLIANT'
                      ? 'COMPLIANT'
                      : item.status === 'EXEMPT_TECHNICAL_TOOL'
                      ? 'EXEMPT'
                      : 'REVIEW'}
                  </span>
                </div>
                <div className="col-span-3 text-[11px] text-slate-400 truncate font-mono">
                  {item.notes}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
