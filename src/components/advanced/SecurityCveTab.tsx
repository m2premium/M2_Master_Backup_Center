// src/components/advanced/SecurityCveTab.tsx
// Security Configuration, RBAC Matrix, Real CVE Vulnerability Registry & GVR Governance

import React, { useState } from 'react';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Key,
  Layers,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Info,
} from 'lucide-react';
import {
  m2SystemDiscoveryService,
  DiscoveredCveRecord,
  DiscoveredGvrRule,
} from '../../services/m2SystemDiscoveryService';

export const SecurityCveTab: React.FC = () => {
  const [subSection, setSubSection] = useState<'CVE' | 'RBAC' | 'GVR'>('CVE');
  const [cveSearch, setCveSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [expandedCveId, setExpandedCveId] = useState<string | null>(null);

  const cveRecords = m2SystemDiscoveryService.getDiscoveredCveRecords();
  const gvrRules = m2SystemDiscoveryService.getDiscoveredGvrRules();

  const filteredCves = cveRecords.filter((c) => {
    const matchesSearch =
      c.cveId.toLowerCase().includes(cveSearch.toLowerCase()) ||
      c.componentName.toLowerCase().includes(cveSearch.toLowerCase()) ||
      c.description.toLowerCase().includes(cveSearch.toLowerCase());
    const matchesSev = severityFilter === 'ALL' || c.severity === severityFilter;
    return matchesSearch && matchesSev;
  });

  return (
    <div className="space-y-6">
      {/* Header & Sub-tabs */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                SECURITY & GOVERNANCE
              </span>
              <span className="text-xs font-mono text-emerald-400">ZERO-TRUST ENFORCED</span>
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">
              Security Governance, RBAC & CVE Vulnerability Matrix
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Authoritative security traceability: verified CVE records, role permissions, and GVR rules.
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
            {[
              { id: 'CVE', label: 'CVE Registry', icon: ShieldAlert },
              { id: 'RBAC', label: 'RBAC Roles', icon: Key },
              { id: 'GVR', label: 'GVR Governance', icon: Shield },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSubSection(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                    subSection === tab.id
                      ? 'bg-indigo-600 text-white shadow-[0_0_12px_rgba(99,102,241,0.5)]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 1. CVE & Vulnerability Records */}
      {subSection === 'CVE' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/40 p-4 rounded-xl border border-slate-800">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={cveSearch}
                onChange={(e) => setCveSearch(e.target.value)}
                placeholder="Search CVE ID, package, or description..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">Severity:</span>
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs font-mono text-slate-300 focus:outline-none"
              >
                <option value="ALL">ALL SEVERITIES</option>
                <option value="CRITICAL">CRITICAL</option>
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {filteredCves.map((cve) => {
              const isExpanded = expandedCveId === cve.recordId;
              return (
                <div
                  key={cve.recordId}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 hover:border-slate-700 transition-colors"
                >
                  <div
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
                    onClick={() => setExpandedCveId(isExpanded ? null : cve.recordId)}
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-xs text-indigo-300 px-2 py-0.5 rounded bg-indigo-950/60 border border-indigo-500/30">
                        {cve.cveId}
                      </span>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        cve.severity === 'CRITICAL' || cve.severity === 'HIGH'
                          ? 'bg-rose-950/60 text-rose-400 border border-rose-500/30'
                          : 'bg-amber-950/60 text-amber-400 border border-amber-500/30'
                      }`}>
                        {cve.severity}
                      </span>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        cve.status === 'RESOLVED' || cve.status === 'MITIGATED'
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-950/60 text-amber-300 border border-amber-500/30'
                      }`}>
                        STATUS: {cve.status}
                      </span>
                      <span className="text-xs font-bold text-white">{cve.componentName}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-500">{cve.reportedDate}</span>
                      {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                    {cve.description}
                  </p>

                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-2 text-xs font-mono">
                      <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-1">
                        <span className="text-emerald-400 font-bold block">REMEDIATION & MITIGATION</span>
                        <p className="text-slate-300">{cve.remediation}</p>
                      </div>

                      <div className="flex justify-between text-[11px] text-slate-400 pt-1">
                        <span>AFFECTED VERSION: {cve.version}</span>
                        <span>SOURCE: {cve.verificationSource}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. RBAC Roles Matrix */}
      {subSection === 'RBAC' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 space-y-4">
          <h4 className="text-sm font-bold text-white">Role-Based Access Control (RBAC) Matrix</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono text-left">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-4">ROLE</th>
                  <th className="py-2 pr-4">CLEARANCE</th>
                  <th className="py-2 pr-4">PERMITTED ACTIONS</th>
                  <th className="py-2">ZERO-TRUST AUDIT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {[
                  { role: 'SUPER_ADMIN', tier: 'Level 0 Root Owner', actions: 'Full micro-kernel write, unlock registry, flash firmware', audit: 'Tamper-Evident SHA256' },
                  { role: 'ARCHITECT', tier: 'Level 1 Platform Lead', actions: 'Register modules, configure provider slots, update routes', audit: 'Required' },
                  { role: 'DEVELOPER', tier: 'Level 2 Dev Workspace', actions: 'Run terminal, edit code, query capabilities, inspect logs', audit: 'Standard' },
                  { role: 'OPERATOR', tier: 'Level 3 Operations', actions: 'Trigger backups, monitor telemetry, restart components', audit: 'Standard' },
                  { role: 'VIEWER', tier: 'Level 4 Read Only', actions: 'View platform overview, stream media, access academy', audit: 'None' },
                ].map((r) => (
                  <tr key={r.role} className="hover:bg-slate-900/50">
                    <td className="py-2 text-indigo-300 font-bold">{r.role}</td>
                    <td className="py-2 text-slate-300">{r.tier}</td>
                    <td className="py-2 text-slate-400">{r.actions}</td>
                    <td className="py-2 text-emerald-400 font-bold">{r.audit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. GVR Rules */}
      {subSection === 'GVR' && (
        <div className="space-y-3">
          {gvrRules.map((rule) => (
            <div key={rule.ruleId} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-indigo-400 px-2 py-0.5 rounded bg-indigo-950 border border-indigo-500/30">
                    {rule.ruleCode}
                  </span>
                  <span className="text-xs font-bold text-white">{rule.title}</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30 font-bold">
                  {rule.enforcementState}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{rule.description}</p>
              <div className="text-[10px] font-mono text-slate-500">Scope: {rule.scope}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
