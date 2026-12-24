import React, { useState } from 'react';
import {
  History,
  Shield,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  FileCode,
  Tag,
  Lock,
} from 'lucide-react';
import { CveAuditRecord } from '../../types';

interface CveAuditLedgerViewProps {
  audits: CveAuditRecord[];
}

export const CveAuditLedgerView: React.FC<CveAuditLedgerViewProps> = ({ audits }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActor, setFilterActor] = useState<string>('ALL');

  const filtered = audits.filter((aud) => {
    const matchesSearch =
      aud.componentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      aud.componentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      aud.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
      aud.performedBy.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesActor = filterActor === 'ALL' || aud.performedBy === filterActor;
    return matchesSearch && matchesActor;
  });

  const actors = Array.from(new Set(audits.map((a) => a.performedBy)));

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black font-mono uppercase tracking-widest bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/40">
              IMMUTABLE AUDIT LOGS
            </span>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Cryptographically Stamped
            </span>
          </div>
          <h2 className="text-xl font-black text-white">CVE Visibility Audit Ledger</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Append-only verification trail recording every visibility change, operator justification, pre-modification snapshot reference, and AI governance audit validation.
          </p>
        </div>

        <div className="text-right">
          <div className="text-xs text-slate-400 font-mono">Total Recorded Events</div>
          <div className="text-2xl font-black text-cyan-300 font-mono mt-0.5">{audits.length} Records</div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search audit records by ID, component, or reason..."
            className="w-full pl-9 pr-3 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/70"
          />
        </div>

        <select
          value={filterActor}
          onChange={(e) => setFilterActor(e.target.value)}
          className="bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/60 w-full sm:w-auto"
        >
          <option value="ALL">All Operators</option>
          {actors.map((actor) => (
            <option key={actor} value={actor}>
              {actor}
            </option>
          ))}
        </select>
      </div>

      {/* Audit Log Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-4">Audit ID & Timestamp</th>
                <th className="py-3.5 px-3">Target Component</th>
                <th className="py-3.5 px-3">State Transition</th>
                <th className="py-3.5 px-3">Operator / Authority</th>
                <th className="py-3.5 px-4">Justification Reason</th>
                <th className="py-3.5 px-3 text-right">AI Validation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 font-sans">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-500 text-xs">
                    No audit records match your query.
                  </td>
                </tr>
              ) : (
                filtered.map((aud) => (
                  <tr key={aud.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono">
                      <div className="font-bold text-cyan-400 text-[11px]">{aud.id}</div>
                      <div className="text-[10px] text-slate-500">{aud.timestamp}</div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-bold text-white text-xs">{aud.componentName}</div>
                      <div className="font-mono text-[10px] text-slate-400">{aud.componentId}</div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-1.5 font-mono text-[11px]">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] ${
                            aud.previousVisibility === 'VISIBLE'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : 'bg-slate-900 text-slate-400 border border-slate-800'
                          }`}
                        >
                          {aud.previousVisibility}
                        </span>
                        <span className="text-slate-500">→</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            aud.newVisibility === 'VISIBLE'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-600'
                              : 'bg-slate-900 text-slate-300 border border-slate-700'
                          }`}
                        >
                          {aud.newVisibility}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-[11px] text-slate-300 font-medium">
                      {aud.performedBy}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-300 max-w-xs">
                      {aud.reason}
                    </td>

                    <td className="py-3.5 px-3 text-right">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                        {aud.aiValidationResult}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
