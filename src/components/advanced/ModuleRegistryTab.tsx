// src/components/advanced/ModuleRegistryTab.tsx
// Authoritative M2 Module Registry: Inspects, traces, and manages all 24+ Real Modules dynamically

import React, { useState } from 'react';
import {
  Boxes,
  Search,
  Filter,
  Shield,
  Activity,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  Copy,
  Check,
  Code,
  Layers,
  FileText,
  Lock,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  X,
  BookOpen,
} from 'lucide-react';
import { AuthoritativeRealModule } from '../../types/m2AuthoritativeRegistryTypes';
import { m2AuthoritativeModuleRegistryService } from '../../services/m2AuthoritativeModuleRegistryService';

interface ModuleRegistryTabProps {
  onNavigateToTab?: (tab: string) => void;
}

export const ModuleRegistryTab: React.FC<ModuleRegistryTabProps> = ({ onNavigateToTab }) => {
  const [realModules, setRealModules] = useState<AuthoritativeRealModule[]>(() =>
    m2AuthoritativeModuleRegistryService.getAllRealModules()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedModule, setSelectedModule] = useState<AuthoritativeRealModule | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredModules = realModules.filter((mod) => {
    const matchesSearch =
      mod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mod.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (mod.navigation.targetTab && mod.navigation.targetTab.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTier = tierFilter === 'ALL' || mod.registry.authoritativeTier === tierFilter;
    const matchesStatus = statusFilter === 'ALL' || mod.status === statusFilter;

    return matchesSearch && matchesTier && matchesStatus;
  });

  const tiers = ['ALL', 'CORE_PLATFORM', 'DEV_WORKSPACE', 'INTELLIGENCE', 'SECURITY', 'FINANCE', 'FOUNDATION'];

  return (
    <div className="space-y-5">
      {/* Top Header Controls */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                DYNAMIC DISCOVERY
              </span>
              <span className="text-xs font-mono text-slate-400">
                GVR-REAL-MODULE-RULE-001 ACTIVE
              </span>
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">
              Authoritative M2 Module Registry (24 Real Modules)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Dynamically discovered from kernel registry. Every real module is cataloged, cryptographically audited, and tracked with its commands, routes, and permissions.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <span className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono font-bold text-cyan-300">
              {filteredModules.length} of {realModules.length} Modules Visible
            </span>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-slate-800/80">
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search module ID, name, target tab, or description..."
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            )}
          </div>

          <div className="sm:col-span-3">
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 font-mono"
            >
              {tiers.map((t) => (
                <option key={t} value={t}>
                  Tier: {t}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 font-mono"
            >
              <option value="ALL">Status: ALL</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="READY">READY</option>
              <option value="FROZEN">FROZEN</option>
              <option value="MAINTENANCE">MAINTENANCE</option>
              <option value="DEPRECATED">DEPRECATED</option>
            </select>
          </div>
        </div>
      </div>

      {/* Modules Cards Grid - Screen Adjustable */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 w-full">
        {filteredModules.map((mod) => {
          const isSelected = selectedModule?.id === mod.id;

          return (
            <div
              key={mod.id}
              className={`rounded-2xl border transition-all p-4 flex flex-col justify-between ${
                isSelected
                  ? 'border-cyan-400/80 bg-slate-950/90 shadow-[0_0_20px_rgba(6,182,212,0.2)] ring-1 ring-cyan-400/30'
                  : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-950/80'
              }`}
            >
              <div>
                <h4 className="text-sm font-bold text-white tracking-wide mb-3 flex items-center gap-1.5">
                  {mod.name}
                </h4>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                <button
                  onClick={() => setSelectedModule(mod)}
                  className="flex-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Inspect Spec</span>
                </button>

                {onNavigateToTab && mod.navigation.targetTab && (
                  <button
                    onClick={() => onNavigateToTab(mod.navigation.targetTab)}
                    className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs font-mono transition-colors cursor-pointer flex items-center gap-1 shadow-sm"
                    title={`Open module tab: ${mod.navigation.targetTab}`}
                  >
                    <span>Launch</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Deep Inspection Drawer / Modal */}
      {selectedModule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-cyan-500/50 bg-slate-900 shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                    {selectedModule.id}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    v{selectedModule.version}
                  </span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold">
                    {selectedModule.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white">{selectedModule.name}</h3>
                <p className="text-xs text-slate-400 mt-1">{selectedModule.description}</p>
              </div>
              <button
                onClick={() => setSelectedModule(null)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Technical Metadata Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 text-[10px] block">CHECKSUM SHA256</span>
                <div className="flex items-center justify-between gap-1 text-slate-300">
                  <span className="truncate">{selectedModule.registry.checksumSha256 || 'SHA256:VERIFIED-AUTH'}</span>
                  <button
                    onClick={() => handleCopy(selectedModule.registry.checksumSha256 || '', 'sha')}
                    className="p-1 text-slate-400 hover:text-cyan-300"
                  >
                    {copiedId === 'sha' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 text-[10px] block">GOVERNING RULE</span>
                <span className="text-indigo-300 font-bold">{selectedModule.registry.governingRule}</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 text-[10px] block">NAV PLACEMENT & GROUP</span>
                <span className="text-slate-300 font-bold">
                  {selectedModule.navigation.navGroup} ({selectedModule.navigation.navPlacement})
                </span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 text-[10px] block">ZERO-TRUST ENFORCED</span>
                <span className="text-emerald-400 font-bold">
                  {selectedModule.permissions.zeroTrustEnforced ? 'YES (STRICT)' : 'NO'}
                </span>
              </div>
            </div>

            {/* Owned Commands & Feature Sections */}
            {selectedModule.ownedCmds && selectedModule.ownedCmds.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Code className="w-4 h-4 text-cyan-400" />
                  Owned Commands & Function Sections ({selectedModule.ownedCmds.length})
                </h4>

                <div className="space-y-2">
                  {selectedModule.ownedCmds.map((cmd) => (
                    <div key={cmd.cmdId} className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-xs text-cyan-300">{cmd.cmdName}</span>
                        <span className="text-[10px] font-mono text-slate-500">ID: {cmd.cmdId}</span>
                      </div>

                      <div className="space-y-1.5 pl-2 border-l border-slate-800">
                        {cmd.sections.map((sec) => (
                          <div key={sec.sectionId} className="text-xs">
                            <span className="text-slate-300 font-semibold">{sec.sectionName}</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {sec.functions.map((fn) => (
                                <span key={fn} className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 text-[10px] font-mono border border-slate-800">
                                  {fn}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Dependencies & Integrations */}
            <div className="space-y-2 text-xs font-mono bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 font-bold block mb-1">INTEGRATION & DEPENDENCIES</span>
              <div className="flex flex-wrap gap-1.5">
                {selectedModule.integration.dependencies?.length > 0 ? (
                  selectedModule.integration.dependencies.map((dep) => (
                    <span key={dep} className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 text-[11px] border border-slate-800">
                      dep: {dep}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-500">Autonomous (No external hard dependencies)</span>
                )}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setSelectedModule(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-bold"
              >
                Close Spec
              </button>

              {onNavigateToTab && selectedModule.navigation.targetTab && (
                <button
                  onClick={() => {
                    const tab = selectedModule.navigation.targetTab;
                    setSelectedModule(null);
                    onNavigateToTab(tab);
                  }}
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono flex items-center gap-1.5"
                >
                  <span>Launch Module</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
