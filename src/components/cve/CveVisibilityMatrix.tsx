import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Search,
  Filter,
  Sliders,
  Shield,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Info,
  Layers,
  FileCode,
  Tag,
  ExternalLink,
} from 'lucide-react';
import { CveComponentRecord, CveComponentType, CveVisibilityStatus } from '../../types';

interface CveVisibilityMatrixProps {
  components: CveComponentRecord[];
  onOpenToggleModal: (component: CveComponentRecord, targetVisibility: 'HIDDEN' | 'VISIBLE') => void;
  onApplyDefaultPolicy: () => void;
  onHideAllCmds: () => void;
  onShowAllRealModules: () => void;
}

export const CveVisibilityMatrix: React.FC<CveVisibilityMatrixProps> = ({
  components,
  onOpenToggleModal,
  onApplyDefaultPolicy,
  onHideAllCmds,
  onShowAllRealModules,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedVisibility, setSelectedVisibility] = useState<string>('ALL');
  const [selectedProtection, setSelectedProtection] = useState<string>('ALL');

  // Filtering
  const filtered = components.filter((comp) => {
    const matchesSearch =
      comp.componentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comp.componentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comp.affectedNavigationLocations?.some((loc) => loc.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesType = selectedType === 'ALL' || comp.componentType === selectedType;
    const matchesVisibility = selectedVisibility === 'ALL' || comp.visibilityStatus === selectedVisibility;
    const matchesProtection = selectedProtection === 'ALL' || comp.protectionStatus === selectedProtection;

    return matchesSearch && matchesType && matchesVisibility && matchesProtection;
  });

  const categories: { label: string; value: string }[] = [
    { label: 'All Categories', value: 'ALL' },
    { label: 'Real Modules (001-010)', value: 'MODULE' },
    { label: 'Sub-Modules', value: 'SUBMODULE' },
    { label: 'CMDs (CMD-001..020)', value: 'CMD' },
    { label: 'GVR Policies', value: 'GVR' },
    { label: 'PBF Foundations', value: 'PBF' },
    { label: 'Internal Engines', value: 'INTERNAL' },
  ];

  return (
    <div className="space-y-4">
      {/* Controls toolbar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left: Search & Filter selectors */}
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          {/* Search bar */}
          <div className="relative min-w-[240px] flex-1 max-w-md">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search component ID, name, or navigation location..."
              className="w-full pl-9 pr-3 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/70 focus:ring-1 focus:ring-cyan-500/50"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/60"
          >
            {categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          {/* Visibility Filter */}
          <select
            value={selectedVisibility}
            onChange={(e) => setSelectedVisibility(e.target.value)}
            className="bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/60"
          >
            <option value="ALL">All Visibility</option>
            <option value="VISIBLE">Visible (SHOW)</option>
            <option value="HIDDEN">Hidden (HIDE)</option>
            <option value="PROTECTED">Protected Only</option>
          </select>
        </div>

        {/* Right: Quick batch enforcement actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onHideAllCmds}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Enforce default rule POL-CVE-001 to hide all CMD components"
          >
            <EyeOff className="h-3.5 w-3.5 text-amber-400" />
            <span>Hide All CMDs</span>
          </button>

          <button
            onClick={onShowAllRealModules}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Enforce rule POL-CVE-004 to show all real application modules"
          >
            <Eye className="h-3.5 w-3.5 text-emerald-400" />
            <span>Show Real Modules</span>
          </button>

          <button
            onClick={onApplyDefaultPolicy}
            className="px-3 py-1.5 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-700/60 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.2)]"
            title="Reset full platform visibility matrix to official default governance policies"
          >
            <RotateCcw className="h-3.5 w-3.5 text-cyan-400" />
            <span>Reset to Default Policy</span>
          </button>
        </div>
      </div>

      {/* Component Matrix Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-4">Component ID & Name</th>
                <th className="py-3.5 px-3">Type</th>
                <th className="py-3.5 px-3">Version</th>
                <th className="py-3.5 px-3">Visibility Status</th>
                <th className="py-3.5 px-3">Permission Level</th>
                <th className="py-3.5 px-3">Protection Lock</th>
                <th className="py-3.5 px-3">Navigation Locations</th>
                <th className="py-3.5 px-4 text-right">Visibility Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 font-sans">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-500 text-xs">
                    No components match your search and filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((comp) => {
                  const isCveSelf = comp.componentId === 'CVE-001' || comp.componentId === 'CVE-MODULE-001';
                  const isVisible = comp.visibilityStatus === 'VISIBLE';
                  const isProtected = comp.protectionStatus === 'PROTECTED';

                  return (
                    <tr
                      key={comp.componentId}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isCveSelf ? 'bg-cyan-950/20 border-l-4 border-l-cyan-400' : ''
                      }`}
                    >
                      {/* Component ID & Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`p-1.5 rounded-lg shrink-0 ${
                              comp.componentType === 'MODULE'
                                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                                : comp.componentType === 'CMD'
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                                : comp.componentType === 'GVR'
                                ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            <Layers className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="font-bold text-white flex items-center gap-2">
                              <span>{comp.componentName}</span>
                              {isCveSelf && (
                                <span className="text-[9px] font-mono uppercase bg-cyan-500/20 text-cyan-300 px-1.5 py-0.2 rounded border border-cyan-500/40 font-black">
                                  CVE ENGINE
                                </span>
                              )}
                            </div>
                            <div className="font-mono text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                              <span>{comp.componentId}</span>
                              {comp.sourcePackage && (
                                <>
                                  <span>•</span>
                                  <span className="text-slate-500">{comp.sourcePackage}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Type */}
                      <td className="py-3.5 px-3">
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${
                            comp.componentType === 'MODULE'
                              ? 'bg-blue-950/60 text-blue-300 border-blue-800/60'
                              : comp.componentType === 'CMD'
                              ? 'bg-amber-950/60 text-amber-300 border-amber-800/60'
                              : comp.componentType === 'GVR'
                              ? 'bg-purple-950/60 text-purple-300 border-purple-800/60'
                              : comp.componentType === 'PBF'
                              ? 'bg-slate-800 text-slate-300 border-slate-700'
                              : 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60'
                          }`}
                        >
                          {comp.componentType}
                        </span>
                      </td>

                      {/* Version */}
                      <td className="py-3.5 px-3 font-mono text-[11px] text-slate-400">
                        V{comp.version}
                      </td>

                      {/* Visibility Status */}
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                            isVisible
                              ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40 shadow-[0_0_8px_rgba(16,185,129,0.2)]'
                              : 'bg-slate-950/80 text-slate-400 border-slate-800'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isVisible ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'
                            }`}
                          />
                          {isVisible ? 'SHOW (Visible)' : 'HIDE (Hidden)'}
                        </span>
                      </td>

                      {/* Permission Level */}
                      <td className="py-3.5 px-3">
                        <span className="text-[11px] text-slate-300 font-medium">
                          {comp.permissionLevel}
                        </span>
                      </td>

                      {/* Protection Lock */}
                      <td className="py-3.5 px-3">
                        {isProtected ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-amber-400 bg-amber-950/50 px-2 py-0.5 rounded border border-amber-600/40">
                            <Lock className="h-3 w-3" />
                            PROTECTED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                            <Unlock className="h-3 w-3" />
                            MUTABLE
                          </span>
                        )}
                      </td>

                      {/* Navigation Locations */}
                      <td className="py-3.5 px-3 text-[11px] text-slate-400">
                        {comp.affectedNavigationLocations && comp.affectedNavigationLocations.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {comp.affectedNavigationLocations.map((loc, idx) => (
                              <span
                                key={idx}
                                className="bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 text-[10px] font-mono text-slate-300"
                              >
                                {loc}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-600 italic">None</span>
                        )}
                      </td>

                      {/* Visibility Action Toggle Button */}
                      <td className="py-3.5 px-4 text-right">
                        {isCveSelf ? (
                          <span
                            className="text-[11px] font-mono text-cyan-400 bg-cyan-950/80 px-2.5 py-1 rounded-lg border border-cyan-800/70 inline-flex items-center gap-1"
                            title="CVE itself is permanently protected and must remain visible under ADMIN → CVE"
                          >
                            <Lock className="h-3 w-3" />
                            ALWAYS VISIBLE
                          </span>
                        ) : (
                          <button
                            onClick={() =>
                              onOpenToggleModal(comp, isVisible ? 'HIDDEN' : 'VISIBLE')
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ml-auto border ${
                              isVisible
                                ? 'bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 border-rose-700/50 hover:border-rose-500'
                                : 'bg-emerald-950/60 hover:bg-emerald-900/70 text-emerald-300 border-emerald-700/50 hover:border-emerald-500'
                            }`}
                          >
                            {isVisible ? (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                <span>Set to HIDE</span>
                              </>
                            ) : (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                <span>Set to SHOW</span>
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
