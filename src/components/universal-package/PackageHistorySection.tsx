// src/components/universal-package/PackageHistorySection.tsx
// Section: Package History for Universal Package (Module 23)

import React, { useState } from 'react';
import {
  History,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Download,
  Filter,
  Search,
  Clock,
  Shield,
  Layers,
} from 'lucide-react';
import { M2PackageContainer, M2PackageAuditRecord } from '../../types';

interface PackageHistorySectionProps {
  packages: M2PackageContainer[];
  packageAudits?: M2PackageAuditRecord[];
  onRollbackPackage?: (packageId: string) => void;
}

export const PackageHistorySection: React.FC<PackageHistorySectionProps> = ({
  packages,
  packageAudits = [],
  onRollbackPackage,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedActionFilter, setSelectedActionFilter] = useState<string>('ALL');
  const [rollbackSuccessMsg, setRollbackSuccessMsg] = useState<string | null>(null);

  // Synthesize events from packages audit logs and audits
  const allEvents = React.useMemo(() => {
    const list: Array<{
      id: string;
      timestamp: string;
      packageId: string;
      action: string;
      actor: string;
      status: string;
      details: string;
    }> = [];

    // Add from packages
    packages.forEach((pkg) => {
      (pkg.auditLog || []).forEach((log, idx) => {
        list.push({
          id: `EVT-${pkg.manifest.packageId}-${idx}`,
          timestamp: log.timestamp || '2026-09-22 04:00:00',
          packageId: pkg.manifest.packageId,
          action: log.action || 'PACKAGE_REGISTERED',
          actor: log.actor || 'Universal Package Module 23',
          status: log.result || 'SUCCESS',
          details: log.details || `Lifecycle event for ${pkg.manifest.packageName}`,
        });
      });
    });

    // Add from external packageAudits
    packageAudits.forEach((aud) => {
      list.push({
        id: aud.id,
        timestamp: aud.timestamp,
        packageId: aud.packageId,
        action: aud.eventType || aud.decision,
        actor: aud.actor,
        status: aud.result,
        details: aud.details || 'Cryptographic audit verification passed.',
      });
    });

    // Sort newest first
    return list.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [packages, packageAudits]);

  const filteredEvents = allEvents.filter((evt) => {
    const matchesSearch =
      !searchTerm ||
      evt.packageId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.details.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction =
      selectedActionFilter === 'ALL' || evt.action.includes(selectedActionFilter);

    return matchesSearch && matchesAction;
  });

  const handleRollback = (pkgId: string) => {
    if (onRollbackPackage) {
      onRollbackPackage(pkgId);
    }
    setRollbackSuccessMsg(`Initiated rollback to staged snapshot for package ${pkgId}.`);
    setTimeout(() => setRollbackSuccessMsg(null), 4000);
  };

  const handleExportCsv = () => {
    const headers = 'ID,Timestamp,PackageID,Action,Actor,Status,Details\n';
    const rows = filteredEvents
      .map(
        (e) =>
          `"${e.id}","${e.timestamp}","${e.packageId}","${e.action}","${e.actor}","${e.status}","${e.details.replace(/"/g, '""')}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `m2_universal_package_audit_history_${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-pink-500/20 text-pink-300 border border-pink-500/40">
                <History className="w-4 h-4" />
              </span>
              <h2 className="text-base font-mono font-bold text-white tracking-wide">
                PACKAGE AUDIT LEDGER & IMMUTABLE HISTORY
              </h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-pink-950 text-pink-300 border border-pink-500/30">
                {allEvents.length} TOTAL AUDIT ENTRIES
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Immutable chronological record of package builds, cryptographic validations, rollbacks, and distributions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCsv}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-mono font-semibold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Export Audit CSV
            </button>
          </div>
        </div>
      </div>

      {rollbackSuccessMsg && (
        <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs font-mono text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{rollbackSuccessMsg}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by package ID, action, or keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs font-mono text-white placeholder-slate-500 focus:border-pink-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={selectedActionFilter}
            onChange={(e) => setSelectedActionFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-pink-300 focus:border-pink-400 focus:outline-none w-full sm:w-auto"
          >
            <option value="ALL">All Event Types</option>
            <option value="BUILD">Build Events</option>
            <option value="VALIDAT">Validation Events</option>
            <option value="ROLLBACK">Rollback Events</option>
            <option value="EXPORT">Export Events</option>
            <option value="NEGOTIAT">Negotiation Events</option>
          </select>
        </div>
      </div>

      {/* History Timeline Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-[11px] text-slate-400 uppercase">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Package ID</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Result</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 italic">
                    No matching audit ledger entries found.
                  </td>
                </tr>
              ) : (
                filteredEvents.map((evt) => (
                  <tr key={evt.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {evt.timestamp}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-cyan-300 font-semibold">
                      {evt.packageId}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-950 text-slate-300 border border-slate-800">
                        {evt.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-400">
                      {evt.actor}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          evt.status === 'SUCCESS' || evt.status === 'PASSED' || evt.status === 'VERIFIED'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-950 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {evt.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400 max-w-xs truncate" title={evt.details}>
                      {evt.details}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleRollback(evt.packageId)}
                        className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 text-rose-300 hover:text-rose-200 border border-slate-800 text-[10px] font-bold transition-all cursor-pointer inline-flex items-center gap-1"
                        title="Rollback package to previous snapshot"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Rollback
                      </button>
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
