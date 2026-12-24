import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Key,
  ShieldCheck,
  Shield,
  Layers,
  Terminal,
  RefreshCw,
  Plus,
} from 'lucide-react';
import { SdpDeviceRecord, SdpDispatchCommand } from '../../types';

interface SdpParentChildCommViewProps {
  dispatches: SdpDispatchCommand[];
  devices: SdpDeviceRecord[];
  onOpenDispatchModal: () => void;
  onRetryDispatch: (dispatchId: string) => void;
}

export const SdpParentChildCommView: React.FC<SdpParentChildCommViewProps> = ({
  dispatches,
  devices,
  onOpenDispatchModal,
  onRetryDispatch,
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');

  const filtered = dispatches.filter((d) => {
    if (filterType === 'ALL') return true;
    return d.commandType === filterType;
  });

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-500/40">
            CRITICAL
          </span>
        );
      case 'HIGH':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-500/40">
            HIGH
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-400">
            {priority}
          </span>
        );
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'VALIDATED_BY_CHILD':
      case 'APPLIED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            {status}
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/40">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
            PENDING
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-500/40">
            <AlertTriangle className="w-3 h-3 text-rose-400" />
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Communication Protocol Header Banner */}
      <div className="bg-slate-900/90 border border-indigo-500/30 rounded-3xl p-5 md:p-6 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-950/80 border border-indigo-500/50 flex items-center justify-center text-indigo-400 shrink-0 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              <Send className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-black uppercase text-indigo-400 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-500/30">
                  SECURE PARENT → CHILD DISPATCH PROTOCOL
                </span>
                <span className="text-xs font-mono text-slate-400">Section 8 Architecture</span>
              </div>
              <h2 className="text-lg font-black text-white mt-0.5">
                Cryptographically Signed Command Channel & Update Delivery
              </h2>
              <p className="text-xs text-slate-400 max-w-2xl mt-0.5">
                Authorizes over-the-air updates, module upgrades, health inspections, and security notices. Every payload is digitally validated by the child before execution.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenDispatchModal}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-slate-950 font-black text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-500/20"
            >
              <Plus className="w-4 h-4 text-slate-950" />
              <span>New Command Dispatch</span>
            </button>
          </div>
        </div>

        {/* 8 Authorized Command Types Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 pt-3 border-t border-slate-800 text-[10px] font-mono">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2 text-center text-cyan-300">
            UPDATE_AVAILABLE
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2 text-center text-indigo-300">
            MODULE_UPDATE
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2 text-center text-purple-300">
            MODULE_UPGRADE
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2 text-center text-rose-300">
            SECURITY_NOTICE
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2 text-center text-amber-300">
            COMPATIBILITY_NOTICE
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2 text-center text-blue-300">
            CONFIGURATION_NOTICE
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2 text-center text-emerald-300">
            HEALTH_REQUEST
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2 text-center text-teal-300">
            SYNC_REQUEST
          </div>
        </div>
      </div>

      {/* Dispatched Commands Audit Stream */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="text-xs font-mono font-bold text-white uppercase tracking-wider">
            Parent → Child Dispatch Ledger ({filtered.length} Dispatches)
          </div>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 font-mono focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Command Types</option>
            <option value="UPDATE_AVAILABLE">UPDATE_AVAILABLE</option>
            <option value="HEALTH_REQUEST">HEALTH_REQUEST</option>
            <option value="SECURITY_NOTICE">SECURITY_NOTICE</option>
            <option value="MODULE_UPDATE">MODULE_UPDATE</option>
            <option value="SYNC_REQUEST">SYNC_REQUEST</option>
          </select>
        </div>

        <div className="space-y-3">
          {filtered.map((cmd) => (
            <div
              key={cmd.dispatchId}
              className="bg-slate-950/80 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-4 transition-all space-y-3 font-mono text-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-cyan-400 font-bold">{cmd.dispatchId}</span>
                  <span className="bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/30 text-[11px] font-bold">
                    {cmd.commandType}
                  </span>
                  {getPriorityBadge(cmd.priority)}
                </div>

                <div className="flex items-center gap-2">
                  {getStatusBadge(cmd.validationStatus)}
                  <span className="text-slate-500 text-[10px]">{cmd.dispatchedAt}</span>
                </div>
              </div>

              {/* Target Device & Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80">
                <div>
                  <span className="text-slate-500">Target Node:</span>{' '}
                  <span className="text-white font-bold">{cmd.targetDeviceName}</span> ({cmd.targetDeviceId})
                </div>
                <div>
                  <span className="text-slate-500">Dispatched By:</span>{' '}
                  <span className="text-slate-300">{cmd.dispatchedBy}</span>
                </div>
              </div>

              {/* Payload Preview */}
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-[11px] text-slate-300 space-y-1">
                <div className="text-[10px] text-slate-500 uppercase">Payload Data & Child Execution Receipt:</div>
                <div className="text-emerald-300">{cmd.childExecutionResult || 'Waiting for child acknowledgment...'}</div>
                <div className="text-[10px] text-slate-500 truncate pt-1 border-t border-slate-800/60 flex items-center gap-1.5">
                  <Key className="w-3 h-3 text-indigo-400" />
                  <span>Token: {cmd.cryptographicToken}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
