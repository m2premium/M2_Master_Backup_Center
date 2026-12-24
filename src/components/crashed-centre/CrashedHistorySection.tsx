// src/components/crashed-centre/CrashedHistorySection.tsx
// Crash History Event Ledger with Multi-Parameter Filtering and Data Export

import React, { useState } from 'react';
import {
  History,
  Search,
  Filter,
  Download,
  Calendar,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Flame,
  FileJson,
  FileSpreadsheet,
} from 'lucide-react';
import { M2CrashHistoryEvent, M2ComponentLevel, M2ProblemSeverity, M2RecoveryStatus } from '../../types/m2CrashedCentreTypes';

interface Props {
  history: M2CrashHistoryEvent[];
}

export const CrashedHistorySection: React.FC<Props> = ({ history }) => {
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  const uniqueModules = Array.from(new Set(history.map((h) => h.parentModule)));

  const filteredHistory = history.filter((h) => {
    if (moduleFilter !== 'ALL' && h.parentModule !== moduleFilter) return false;
    if (severityFilter !== 'ALL' && h.severity !== severityFilter) return false;
    if (statusFilter !== 'ALL' && h.status !== statusFilter) return false;
    if (typeFilter !== 'ALL' && h.componentType !== typeFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        h.problemId.toLowerCase().includes(q) ||
        h.componentId.toLowerCase().includes(q) ||
        h.details.toLowerCase().includes(q) ||
        h.recoveryResult.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const exportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filteredHistory, null, 2));
    const dl = document.createElement('a');
    dl.setAttribute('href', dataStr);
    dl.setAttribute('download', `m2_crash_history_${Date.now()}.json`);
    dl.click();
  };

  const exportCsv = () => {
    const headers = ['Timestamp', 'ProblemID', 'ComponentID', 'Type', 'ParentModule', 'Severity', 'Status', 'Details', 'RecoveryResult'];
    const rows = filteredHistory.map((h) => [
      `"${h.timestamp}"`,
      `"${h.problemId}"`,
      `"${h.componentId}"`,
      `"${h.componentType}"`,
      `"${h.parentModule}"`,
      `"${h.severity}"`,
      `"${h.status}"`,
      `"${h.details.replace(/"/g, '""')}"`,
      `"${h.recoveryResult.replace(/"/g, '""')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const dl = document.createElement('a');
    dl.setAttribute('href', encodeURI(csvContent));
    dl.setAttribute('download', `m2_crash_history_${Date.now()}.csv`);
    dl.click();
  };

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="bg-slate-900/70 border border-slate-800 p-4 rounded-xl space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search historical events by problem ID, component ID, or details..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportJson}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors"
            >
              <FileJson className="w-3.5 h-3.5 text-indigo-400" /> JSON Export
            </button>

            <button
              onClick={exportCsv}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> CSV Export
            </button>
          </div>
        </div>

        {/* Dropdown Filters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Modules</option>
            {uniqueModules.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Severities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
            <option value="FATAL">Fatal</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="DETECTED">Detected</option>
            <option value="ANALYZING">Analyzing</option>
            <option value="ISOLATED">Isolated</option>
            <option value="RECOVERING">Recovering</option>
            <option value="RECOVERED">Recovered</option>
            <option value="QUARANTINED">Quarantined</option>
            <option value="RECOVERY FAILED">Recovery Failed</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Component Types</option>
            <option value="MODULE">Module</option>
            <option value="SECTION">Section</option>
            <option value="SUBSECTION">Subsection</option>
            <option value="FEATURE">Feature</option>
            <option value="FUNCTION">Function</option>
            <option value="ROUTE">Route</option>
            <option value="DEPENDENCY">Dependency</option>
            <option value="API">API</option>
            <option value="SERVICE">Service</option>
          </select>
        </div>
      </div>

      {/* History Ledger Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        <div className="p-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="font-semibold flex items-center gap-1.5">
            <History className="w-4 h-4 text-indigo-400" />
            Crash Event Log ({filteredHistory.length} events)
          </div>
          <div>Time-Sorted (Latest First)</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300 border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <th className="py-2.5 px-4 font-semibold">Timestamp</th>
                <th className="py-2.5 px-4 font-semibold">Problem ID</th>
                <th className="py-2.5 px-4 font-semibold">Component</th>
                <th className="py-2.5 px-4 font-semibold">Type / Module</th>
                <th className="py-2.5 px-4 font-semibold">Severity</th>
                <th className="py-2.5 px-4 font-semibold">Status</th>
                <th className="py-2.5 px-4 font-semibold">Recovery Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredHistory.map((item) => (
                <tr key={item.id} className="hover:bg-slate-850/50 transition-colors">
                  <td className="py-2.5 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {new Date(item.timestamp).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold text-indigo-400 whitespace-nowrap">
                    {item.problemId}
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-slate-200">
                    <div className="line-clamp-1">{item.componentId}</div>
                    <div className="text-[10px] text-slate-400 line-clamp-1">{item.details}</div>
                  </td>
                  <td className="py-2.5 px-4 text-slate-400 whitespace-nowrap">
                    <div className="font-semibold text-slate-300">{item.componentType}</div>
                    <div className="text-[10px] text-slate-500">{item.parentModule}</div>
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        item.severity === 'CRITICAL' || item.severity === 'FATAL'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : item.severity === 'HIGH'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      }`}
                    >
                      {item.severity}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        item.status === 'RECOVERED'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : item.status === 'QUARANTINED'
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-mono text-[11px] text-emerald-400/90 max-w-xs truncate">
                    {item.recoveryResult}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
