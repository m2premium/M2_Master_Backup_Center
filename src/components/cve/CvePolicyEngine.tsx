import React, { useState } from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Unlock,
  Sliders,
  Sparkles,
  Zap,
  Info,
  Scale,
  RotateCcw,
} from 'lucide-react';
import { CveVisibilityPolicy, CveComponentRecord } from '../../types';

interface CvePolicyEngineProps {
  policies: CveVisibilityPolicy[];
  components: CveComponentRecord[];
  onTogglePolicyEnforcement?: (policyId: string) => void;
  onEnforceAllPolicies: () => void;
}

export const CvePolicyEngine: React.FC<CvePolicyEngineProps> = ({
  policies,
  components,
  onTogglePolicyEnforcement,
  onEnforceAllPolicies,
}) => {
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>(policies[0]?.policyId || 'POL-CVE-001');

  // Calculate compliance statistics
  const totalPolicies = policies.length;
  const enforcedPolicies = policies.filter((p) => p.enforcementStatus === 'ENFORCED').length;
  const complianceScore = Math.round((enforcedPolicies / (totalPolicies || 1)) * 100);

  const selectedPolicy = policies.find((p) => p.policyId === selectedPolicyId) || policies[0];

  // Get matching components for selected policy
  const matchingComponents = components.filter((c) => {
    if (selectedPolicy.targetCategory === 'ALL') return true;
    return c.componentType === selectedPolicy.targetCategory;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner: Policy Compliance Overview */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black font-mono uppercase tracking-widest bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/40">
              GOVERNANCE ARCHITECTURE
            </span>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              100% Zero-Trust Rule Verification
            </span>
          </div>
          <h2 className="text-xl font-black text-white">Global Visibility Policy Engine</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Autonomous policy supervisor enforcing default show/hide constraints, system protections, and security boundaries across all 42+ platform artifacts.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-center min-w-[120px]">
            <div className="text-[10px] uppercase font-bold text-slate-400">Compliance Score</div>
            <div className="text-2xl font-black text-cyan-300 font-mono mt-0.5">{complianceScore}%</div>
          </div>

          <button
            onClick={onEnforceAllPolicies}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(34,211,238,0.4)] cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Enforce All Rules</span>
          </button>
        </div>
      </div>

      {/* Grid: Policy List (Left) & Policy Detail Inspector (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Policy List */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            Enforced Visibility Policies ({policies.length})
          </h3>

          <div className="space-y-2.5">
            {policies.map((policy) => {
              const isSelected = policy.policyId === selectedPolicyId;
              const isEnforced = policy.enforcementStatus === 'ENFORCED';

              return (
                <div
                  key={policy.policyId}
                  onClick={() => setSelectedPolicyId(policy.policyId)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-850 border-cyan-500 shadow-[0_0_15px_rgba(34,211,238,0.15)] ring-1 ring-cyan-500/50'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-mono font-black text-cyan-400 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800/60">
                      {policy.policyCode}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                        isEnforced
                          ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                          : 'bg-amber-950/60 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {policy.enforcementStatus}
                    </span>
                  </div>

                  <div className="font-bold text-white text-xs">{policy.name}</div>
                  <div className="text-[11px] text-slate-400 line-clamp-2 mt-1">{policy.description}</div>

                  <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-800/60 text-[10px] text-slate-500 font-mono">
                    <span>Target: {policy.targetCategory}</span>
                    <span>Default: {policy.defaultVisibility}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Policy Detail & Matching Components Inspector */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            Policy Rule Inspector & Enforcement Logic
          </h3>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono font-black text-cyan-400">
                    {selectedPolicy.policyId} • {selectedPolicy.policyCode}
                  </span>
                  {selectedPolicy.isMandatory && (
                    <span className="text-[10px] font-bold font-mono bg-purple-950/60 text-purple-300 px-2 py-0.5 rounded border border-purple-600/40 flex items-center gap-1">
                      <Lock className="h-3 w-3" />
                      MANDATORY CONSTITUTION
                    </span>
                  )}
                </div>
                <h4 className="text-base font-black text-white">{selectedPolicy.name}</h4>
                <p className="text-xs text-slate-300 mt-1">{selectedPolicy.description}</p>
              </div>

              <div className="shrink-0">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/50 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  {selectedPolicy.enforcementStatus}
                </span>
              </div>
            </div>

            {/* Rule Specification details */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                <div className="text-[10px] uppercase font-bold text-slate-400">Target Category</div>
                <div className="text-xs font-mono font-bold text-cyan-300 mt-1">{selectedPolicy.targetCategory}</div>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                <div className="text-[10px] uppercase font-bold text-slate-400">Default Visibility Target</div>
                <div className="text-xs font-mono font-bold text-emerald-300 mt-1">{selectedPolicy.defaultVisibility}</div>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                <div className="text-[10px] uppercase font-bold text-slate-400">Operator Override Permitted</div>
                <div className="text-xs font-mono font-bold text-slate-200 mt-1">
                  {selectedPolicy.canOverride ? 'YES (With Audited Reason)' : 'NO (Permanently Protected Lock)'}
                </div>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                <div className="text-[10px] uppercase font-bold text-slate-400">Target Items Count</div>
                <div className="text-xs font-mono font-bold text-amber-300 mt-1">{matchingComponents.length} Components</div>
              </div>
            </div>

            {/* Rule Condition Expression */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-xs">
              <div className="text-[10px] uppercase font-bold text-slate-500 mb-1">Supervisor Condition Expression</div>
              <code className="text-cyan-400">{selectedPolicy.ruleCondition}</code>
            </div>

            {/* Affected Components Sample */}
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Matching Monitored Items ({matchingComponents.length})
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {matchingComponents.map((c) => (
                  <div
                    key={c.componentId}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-950/70 border border-slate-800 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400 font-bold">{c.componentId}</span>
                      <span className="text-slate-200">{c.componentName}</span>
                    </div>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                        c.visibilityStatus === 'VISIBLE'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-slate-900 text-slate-400 border border-slate-800'
                      }`}
                    >
                      {c.visibilityStatus}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
