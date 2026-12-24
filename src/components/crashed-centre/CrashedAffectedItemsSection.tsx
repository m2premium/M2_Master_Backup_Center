// src/components/crashed-centre/CrashedAffectedItemsSection.tsx
// Affected Items Breakdown across Module, Section, Subsection, Feature, Function, Route, Dependency, API, Service

import React, { useState } from 'react';
import {
  Layers,
  Box,
  FolderTree,
  FileCode,
  Globe,
  Radio,
  Server,
  Zap,
  Filter,
  Search,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ArrowRight,
} from 'lucide-react';
import { M2ProblemRecord, M2ComponentLevel } from '../../types/m2CrashedCentreTypes';

interface Props {
  problems: M2ProblemRecord[];
  onSelectProblem: (problem: M2ProblemRecord) => void;
}

const COMPONENT_LEVELS: Array<{ level: M2ComponentLevel; label: string; icon: any; color: string }> = [
  { level: 'MODULE', label: 'Modules', icon: Box, color: 'text-indigo-400' },
  { level: 'SECTION', label: 'Sections', icon: Layers, color: 'text-blue-400' },
  { level: 'SUBSECTION', label: 'Subsections', icon: FolderTree, color: 'text-cyan-400' },
  { level: 'FEATURE', label: 'Features', icon: Zap, color: 'text-amber-400' },
  { level: 'FUNCTION', label: 'Functions', icon: FileCode, color: 'text-emerald-400' },
  { level: 'ROUTE', label: 'Routes', icon: Globe, color: 'text-violet-400' },
  { level: 'DEPENDENCY', label: 'Dependencies', icon: Radio, color: 'text-rose-400' },
  { level: 'API', label: 'APIs', icon: Server, color: 'text-orange-400' },
  { level: 'SERVICE', label: 'Services', icon: Box, color: 'text-teal-400' },
];

export const CrashedAffectedItemsSection: React.FC<Props> = ({ problems, onSelectProblem }) => {
  const [selectedLevel, setSelectedLevel] = useState<M2ComponentLevel | 'ALL'>('ALL');
  const [searchFilter, setSearchFilter] = useState<string>('');

  const filteredProblems = problems.filter((p) => {
    if (selectedLevel !== 'ALL' && p.componentType !== selectedLevel) return false;
    if (searchFilter) {
      const q = searchFilter.toLowerCase();
      return (
        p.componentName.toLowerCase().includes(q) ||
        p.componentId.toLowerCase().includes(q) ||
        p.parentModule.toLowerCase().includes(q) ||
        p.errorMessage.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Component Type Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        <button
          onClick={() => setSelectedLevel('ALL')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all ${
            selectedLevel === 'ALL'
              ? 'bg-indigo-600 text-white shadow'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          All Affected Levels ({problems.length})
        </button>

        {COMPONENT_LEVELS.map(({ level, label, icon: Icon, color }) => {
          const count = problems.filter((p) => p.componentType === level).length;
          const isSelected = selectedLevel === level;

          return (
            <button
              key={level}
              onClick={() => setSelectedLevel(level)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 flex items-center gap-1.5 transition-all ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : color}`} />
              <span>{label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  count > 0 ? (isSelected ? 'bg-indigo-700 text-white' : 'bg-slate-800 text-slate-300') : 'text-slate-600'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          placeholder="Filter affected items by name, parent module, or failure description..."
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
        />
      </div>

      {/* Affected Item Cards Grid */}
      {filteredProblems.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/50 border border-slate-800 rounded-xl">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-200">No Affected Items in this Category</div>
          <p className="text-xs text-slate-500 mt-1">All components at this hierarchy level are running nominally.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProblems.map((prob) => {
            const Icon = COMPONENT_LEVELS.find((l) => l.level === prob.componentType)?.icon || Box;

            return (
              <div
                key={prob.problemId}
                onClick={() => onSelectProblem(prob)}
                className="cursor-pointer bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition-all flex flex-col justify-between space-y-3 group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5">
                      <Icon className="w-4 h-4 text-indigo-400" />
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {prob.componentType}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        prob.severity === 'CRITICAL' || prob.severity === 'FATAL'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : prob.severity === 'HIGH'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      }`}
                    >
                      {prob.severity}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-100 group-hover:text-indigo-300 transition-colors line-clamp-1">
                    {prob.componentName}
                  </h4>
                  <div className="text-[11px] text-slate-400 mt-0.5">Parent: {prob.parentModule}</div>

                  <div className="mt-3 p-2.5 rounded-lg bg-slate-950/60 border border-slate-850 text-xs text-slate-400 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Section:</span>
                      <span className="text-slate-300 font-mono text-[11px]">{prob.section}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Function:</span>
                      <span className="text-slate-300 font-mono text-[11px]">{prob.functionName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Route:</span>
                      <span className="text-slate-300 font-mono text-[11px]">{prob.route}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <div className="text-slate-400 text-[11px]">
                    Status: <span className="font-semibold text-slate-200">{prob.status}</span>
                  </div>
                  <div className="text-indigo-400 font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    Inspect <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
