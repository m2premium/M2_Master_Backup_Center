// src/components/crashed-centre/CrashedQuarantineSection.tsx
// Quarantined Items Vault & Crash Loop Protection Controller

import React, { useState } from 'react';
import {
  Lock,
  Unlock,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Clock,
  UserCheck,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { M2QuarantineRecord } from '../../types/m2CrashedCentreTypes';

interface Props {
  quarantinedList: M2QuarantineRecord[];
  onReleaseQuarantine: (componentId: string, authorizedBy: string) => void;
  onRunAiAnalysisForComponent?: (componentId: string) => void;
}

export const CrashedQuarantineSection: React.FC<Props> = ({
  quarantinedList,
  onReleaseQuarantine,
  onRunAiAnalysisForComponent,
}) => {
  const [authorizedAdmin, setAuthorizedAdmin] = useState('M2_DEV_MASTER');
  const [selectedCompId, setSelectedCompId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      {/* Informational Banner */}
      <div className="p-4 rounded-xl bg-purple-950/40 border border-purple-500/40 flex items-start gap-3.5 text-purple-200">
        <div className="p-2 rounded-lg bg-purple-500/20 text-purple-300 shrink-0">
          <Lock className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-sm text-purple-100">
            Autonomous Quarantine & Crash Loop Protection
          </h3>
          <p className="text-xs text-purple-300/90 leading-relaxed">
            Components in quarantine have exceeded the failure threshold (≥3 crashes in short intervals) or caused heavy system stalls.
            To protect M2 Core and prevent blank screens, <strong>automatic reopening is strictly blocked</strong>.
            Authorized release requires explicit administrator sign-off.
          </p>
        </div>
      </div>

      {/* Admin Authorization Bar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between gap-4 flex-wrap text-xs">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-slate-300 font-semibold">Active Authorized Signer:</span>
          <input
            type="text"
            value={authorizedAdmin}
            onChange={(e) => setAuthorizedAdmin(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-100 font-mono focus:outline-none focus:border-indigo-500 text-xs"
          />
        </div>
        <span className="text-slate-500 text-[11px]">
          All unquarantine operations are immutably logged to the M2 Audit Ledger.
        </span>
      </div>

      {/* Quarantine Cards List */}
      {quarantinedList.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/50 border border-slate-800 rounded-xl space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
          <div className="text-sm font-semibold text-slate-200">No Components in Quarantine</div>
          <p className="text-xs text-slate-500">All registered M2 modules are running safely within operational thresholds.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quarantinedList.map((item) => (
            <div
              key={item.id}
              className="bg-slate-900 border border-purple-500/30 rounded-xl p-5 shadow-xl space-y-4 relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      {item.componentId}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {item.componentType}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
                      SCOPE: {item.isolationScope}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-100 mt-1">{item.componentName}</h4>
                  <div className="text-xs text-slate-400">Parent Module: {item.parentModule}</div>
                </div>

                <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400 shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
              </div>

              {/* Quarantine Reason & Loop Stats */}
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-850 space-y-2 text-xs">
                <div className="flex justify-between items-center text-slate-400">
                  <span>Crash Loop Count:</span>
                  <span className="font-mono font-bold text-rose-400">{item.crashLoopCount} hits</span>
                </div>
                <div className="flex justify-between items-center text-slate-400">
                  <span>Quarantined At:</span>
                  <span className="font-mono text-[11px] text-slate-300">
                    {new Date(item.quarantinedAt).toLocaleString()}
                  </span>
                </div>
                <div className="pt-1.5 border-t border-slate-900 text-[11px] text-slate-300">
                  <span className="text-purple-400 font-semibold">Reason:</span> {item.reason}
                </div>
              </div>

              {/* Action Controls */}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                {onRunAiAnalysisForComponent && (
                  <button
                    onClick={() => onRunAiAnalysisForComponent(item.componentId)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    AI Triage
                  </button>
                )}

                <button
                  onClick={() => onReleaseQuarantine(item.componentId, authorizedAdmin)}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow transition-colors"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  Authorized Release
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
