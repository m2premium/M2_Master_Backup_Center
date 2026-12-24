// src/components/crashed-centre/CrashedAuditLedgerSection.tsx
// Authoritative Crashed Centre Audit Ledger

import React, { useState } from 'react';
import {
  FileText,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ShieldCheck,
  Download,
} from 'lucide-react';
import { M2CrashedCentreAuditRecord } from '../../types/m2CrashedCentreTypes';

interface Props {
  auditLogs: M2CrashedCentreAuditRecord[];
}

export const CrashedAuditLedgerSection: React.FC<Props> = ({ auditLogs }) => {
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');

  const filteredLogs = auditLogs.filter((log) => {
    if (actionFilter !== 'ALL' && log.action !== actionFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        log.problemId.toLowerCase().includes(q) ||
        log.componentId.toLowerCase().includes(q) ||
        log.performedBy.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Search & Filter Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search audit records by problem ID, component ID, signer, or action..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
        >
          <option value="ALL">All Audit Actions</option>
          <option value="PROBLEM_CREATED">PROBLEM_CREATED</option>
          <option value="PROBLEM_UPDATED">PROBLEM_UPDATED</option>
          <option value="RECOVERY_ATTEMPTED">RECOVERY_ATTEMPTED</option>
          <option value="RECOVERY_RESULT">RECOVERY_RESULT</option>
          <option value="QUARANTINE_APPLIED">QUARANTINE_APPLIED</option>
          <option value="QUARANTINE_RELEASED">QUARANTINE_RELEASED</option>
          <option value="MANUAL_INTERVENTION">MANUAL_INTERVENTION</option>
          <option value="AI_ANALYSIS_EXECUTED">AI_ANALYSIS_EXECUTED</option>
          <option value="CRASH_LOOP_BLOCKED">CRASH_LOOP_BLOCKED</option>
        </select>
      </div>

      {/* Audit Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        <div className="p-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="font-semibold flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-emerald-400" />
            Immutable Audit Trail ({filteredLogs.length} entries)
          </div>
          <div>Cryptographically Verifiable Ledger</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300 border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <th className="py-2.5 px-4 font-semibold">Timestamp</th>
                <th className="py-2.5 px-4 font-semibold">Action</th>
                <th className="py-2.5 px-4 font-semibold">Problem ID</th>
                <th className="py-2.5 px-4 font-semibold">Component ID</th>
                <th className="py-2.5 px-4 font-semibold">Signed By</th>
                <th className="py-2.5 px-4 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-850/50 transition-colors">
                  <td className="py-2.5 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        log.status === 'CRITICAL'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : log.status === 'WARNING'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold text-indigo-400 whitespace-nowrap">
                    {log.problemId}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-300 whitespace-nowrap">
                    {log.componentId}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {log.performedBy}
                  </td>
                  <td className="py-2.5 px-4 text-slate-300 text-xs">
                    {log.details}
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
